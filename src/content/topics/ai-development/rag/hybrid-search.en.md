## Two kinds of relevance

**Lexical search** (BM25) scores documents by the query terms they contain. It is exact: an article number `Art. 12(3)`, a product code `XR-200` or a rare surname is matched literally. It knows nothing about meaning: "terminate the agreement" does not match "cancel the contract".

**Dense search** embeds the query and the chunks into vectors and ranks by cosine similarity. It captures paraphrase and meaning across languages, but it is weak on exact identifiers, numbers and rare terms that the embedding model never learned to separate.

The failure modes are complementary, which is why production systems run both and merge the results: **hybrid search**.

## BM25 in one formula

For a query `q` with terms `t` and a document `d`:

```
score(d, q) = Σ IDF(t) · tf(t, d) · (k1 + 1) / (tf(t, d) + k1 · (1 − b + b · |d| / avgdl))
IDF(t) = ln(1 + (N − n(t) + 0.5) / (n(t) + 0.5))
```

- `tf(t, d)` — how often the term occurs in the document; the contribution **saturates**, controlled by `k1` (usually 1.2–2.0): the tenth occurrence adds far less than the first.
- `b` (usually 0.75) normalises by length: long documents do not win just because they contain more words.
- `IDF` rewards rare terms: a term present in every document contributes almost nothing.

```js
function bm25Term(tf, docLen, avgdl, df, N, k1 = 1.2, b = 0.75) {
  const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
  return idf * (tf * (k1 + 1)) / (tf + k1 * (1 - b + b * docLen / avgdl));
}
```

## Merging rankings: reciprocal rank fusion

BM25 scores and cosine similarities live on different scales, so adding them directly needs careful normalisation. **Reciprocal rank fusion** (RRF, Cormack, Clarke and Büttcher, 2009) ignores raw scores and uses only positions:

```
RRF(d) = Σ over rankings r: 1 / (k + rank_r(d)),   k = 60, rank starts at 1
```

A document that appears near the top of both lists beats one that is first in one list and absent from the other. The constant `k` damps the advantage of the very first positions. RRF needs no tuning and no score calibration, which is why it is the common default; weighted score fusion can win when you have labelled data to tune the weights.

```js
function rrf(rankings, k = 60) {
  const scores = new Map();
  for (const ranking of rankings) {
    ranking.forEach((id, index) => scores.set(id, (scores.get(id) || 0) + 1 / (k + index + 1)));
  }
  return [...scores].sort((a, b) => b[1] - a[1]).map(([id]) => id);
}
```

## Reranking

First-stage retrievers are **bi-encoders**: query and document are embedded separately, so the document vectors can be precomputed. A **cross-encoder reranker** reads the query and a candidate together and outputs a relevance score. It is much more accurate and much slower, so it runs only on the top candidates: retrieve 100–150 with hybrid search, rerank, pass the top 10–20 to the model. Anthropic's contextual retrieval study used exactly this shape (150 candidates, top 20 to the model) and found that reranking cut retrieval failures further.

| Stage | Model | Cost per query | Role |
|---|---|---|---|
| BM25 | Inverted index | Very low | Exact terms, identifiers |
| Dense | Bi-encoder + ANN index | Low | Meaning, paraphrase |
| Fusion | RRF | Negligible | Merge without calibration |
| Rerank | Cross-encoder or LLM | High (per candidate) | Precision at the top |

## Query rewriting and expansion

The user's question is often a bad search query: it is conversational ("and what about the second one?"), mixes several questions, or uses words the corpus does not.

- **Rewriting** turns a follow-up into a standalone query using the conversation history.
- **Decomposition** splits a compound question into sub-queries, each retrieved separately.
- **Expansion** adds synonyms or domain terms ("NDA" → "non-disclosure agreement") — useful for BM25.
- **HyDE** (hypothetical document embeddings) asks the model to write a plausible answer and embeds that instead of the question, because an answer looks more like the documents than a question does. It can drift if the hypothetical answer is wrong, so combine it with the original query.

Every rewrite is an extra model call and a new source of error: log the rewritten query next to the original so a retrieval failure can be traced to the rewrite.

## Interview questions

- Give examples of queries where BM25 beats dense search and the other way round.
- What do `k1` and `b` control in BM25?
- Why is RRF preferred over adding raw scores, and what does the constant `k` do?
- Why is a cross-encoder used only for reranking and not for the first stage?
- When does HyDE help, and how can it hurt?
