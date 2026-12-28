## The case: RAG over millions of legal documents

Take a legal research assistant over several million documents: statutes, court decisions, contracts, internal memos. Lawyers ask questions and need answers with exact references they can open and check. The requirements that shape the design:

- **Precision of references**: an invented case citation is worse than no answer.
- **Access control**: a memo from one client matter must never reach a user from another.
- **Versions and dates**: a statute has consolidated versions; the answer depends on which version was in force at a date.
- **Freshness**: new decisions arrive daily; amendments change existing texts.
- **Exact terms**: article numbers, case numbers and defined terms ("the Effective Date") must match literally.

## Indexing

- **Structure-aware chunking** by article, clause and paragraph, keeping the heading path (`Civil Code > Part 2 > Art. 450 > (2)`) in the chunk text and as metadata.
- **Metadata on every chunk**: document id, version, jurisdiction, document type, effective-from / effective-to dates, client matter, ACL groups.
- **Hybrid search**: BM25 catches article and case numbers, dense search catches paraphrase ("terminate" vs "rescind"). Fuse with RRF, rerank the top candidates.
- **Contextual chunk text** so that "this period" in a clause knows which contract and which period it belongs to.

## Filters before similarity

Access control and validity dates are **hard filters applied inside the search**, not after it. Filtering after retrieval has two problems: the top-k may be filled entirely with documents the user cannot see (recall drops to zero), and a bug in post-filtering leaks content into the prompt. Most vector databases and search engines support metadata pre-filtering; ACL groups are matched against the user's groups on every query.

```js
const results = await index.search(query, {
  k: 150,
  filter: {
    aclGroups: { anyOf: user.groups },
    jurisdiction: 'DE',
    effectiveFrom: { lte: asOfDate },
    effectiveTo: { gt: asOfDate },
  },
});
```

## Freshness without full reindexing

Reindexing millions of documents for every change is slow and expensive. Instead:

| Change | Technique |
|---|---|
| New document | Chunk, embed and **upsert** only its chunks |
| Edited document | Stable chunk ids (`docId#version#chunkNo`); embed only chunks whose content hash changed; delete chunks that no longer exist |
| Deleted or revoked | **Tombstone** — mark deleted immediately so queries filter it out; compact physically later |
| New version of a statute | Keep both versions with validity dates instead of overwriting |
| Changed ACL | Update metadata only; no re-embedding needed |

Content hashes make updates idempotent: re-running the ingestion over an unchanged document does nothing. A full rebuild is needed only when the **embedding model** changes, because vectors from different models are not comparable; run it as a background build of a new index, evaluate it, then switch traffic.

## Citations the model cannot invent

The model must answer from the retrieved passages and cite them. Make citations **checkable by code**:

1. Give each passage a short id in the prompt (`[doc-17]`) and instruct the model to cite ids and quote the supporting text.
2. After generation, **verify**: every cited id must be one of the passages actually provided, and every quoted span must occur in the cited passage (after whitespace normalisation).
3. On a failed check, regenerate, drop the unsupported sentence, or show a warning — never pass an unchecked reference to the user.

The Claude API has built-in citations: with `citations: { enabled: true }` on document blocks, the response carries `cited_text` and a location (character range for plain text, page numbers for PDFs, block indices for custom content). Because the API extracts the cited text itself, citations are guaranteed to point to valid locations in the provided documents. That guarantees *where* the quote is from, not that the claim follows from it, so faithfulness evaluation is still needed.

## Monitoring

Log for every query: the user's question, rewritten queries, filters, retrieved ids with scores, the answer and the citation check result. Track the citation-check failure rate, "not found" rate and retrieval recall on a labelled regression set after every index or model change.

## Interview questions

- Why must ACL filtering happen inside the search, not after it?
- How do you keep the index fresh when thousands of documents change daily?
- When is a full reindex unavoidable?
- How do you verify that the model did not invent a reference? What does the Claude citations feature guarantee and what does it not?
- How would you answer "what did the law say on 1 March 2022" with a versioned corpus?
