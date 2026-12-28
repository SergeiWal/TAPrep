## Why chunking decides retrieval quality

A retriever does not search documents; it searches **chunks**: the pieces you cut documents into before embedding and indexing them. Whatever ends up in one chunk is retrieved together, and whatever is split across two chunks can only be answered if both are retrieved. Chunking is therefore the first and most underestimated retrieval decision: no reranker can recover a sentence whose meaning was cut in half at indexing time.

Two forces pull in opposite directions:

- **Small chunks** give precise embeddings (one idea per vector) and leave room for many results in the prompt, but lose surrounding context: "The fee is waived in that case" is useless without knowing which case.
- **Large chunks** keep context but blur the embedding (several topics average into one vector) and spend the context window on irrelevant text.

## Strategies

| Strategy | How it splits | Strengths | Weaknesses |
|---|---|---|---|
| Fixed-size | Every N tokens or characters, with overlap | Trivial, predictable size | Cuts mid-sentence and mid-table, ignores meaning |
| Recursive / sentence-aware | Paragraphs, then sentences, then words until under the limit | Rarely cuts a sentence | Still blind to document structure |
| Semantic | Starts a new chunk where embedding similarity between adjacent sentences drops | Chunks follow topic shifts | Embeds every sentence at index time; unstable boundaries |
| Structure-aware | Follows headings, sections, list items, table rows, code blocks | Chunks match how authors organised meaning; easy metadata | Needs a parser per format; very long sections still need splitting |

In practice, a good default for documents with structure (Markdown, HTML, contracts with numbered clauses, API docs) is **structure-aware first, size-bounded second**: split by headings, and only when a section exceeds the limit fall back to paragraph or sentence splitting inside it.

## Overlap

Overlap repeats the tail of one chunk at the start of the next, so a fact that straddles a boundary appears whole in at least one chunk. Typical values are 10–20% of the chunk size. Overlap is not free: it inflates the index and produces near-duplicate results that waste slots in the top-k, so deduplicate neighbours at query time.

## Carrying context into the chunk

A chunk such as "Revenue grew 3% over the previous quarter" is ambiguous: which company, which quarter? Three techniques restore context:

1. **Heading path as metadata and text.** Prepend `Annual report 2024 > Q2 > Revenue` to the chunk before embedding. Cheap and very effective for structured documents.
2. **Contextual retrieval.** Anthropic's approach asks an LLM to write 50–100 tokens of chunk-specific context from the whole document and prepends it before both embedding and BM25 indexing. In Anthropic's evaluation, contextual embeddings cut the top-20 retrieval failure rate by 35%, adding contextual BM25 by 49%, and adding reranking by 67%. Prompt caching keeps the one-time cost low because the document is the shared prefix for all of its chunks.
3. **Parent-child (small-to-big).** Index small child chunks for precise matching, but hand the model the larger parent section they belong to.

```js
function withHeadingPath(chunk) {
  // embed and index the path together with the text
  return { ...chunk, indexedText: chunk.headingPath.join(' > ') + '\n' + chunk.text };
}
```

## Structure-aware chunking sketch

```js
function sectionsOf(markdown) {
  const sections = [];
  const path = [];
  let current = { headingPath: [], lines: [] };
  for (const line of markdown.split('\n')) {
    const match = /^(#{1,6})\s+(.*)$/.exec(line);
    if (match) {
      if (current.lines.join('').trim()) sections.push(current);
      path.length = match[1].length - 1; // drop deeper or sibling headings
      path[match[1].length - 1] = match[2].trim();
      current = { headingPath: path.filter(Boolean), lines: [] };
    } else {
      current.lines.push(line);
    }
  }
  if (current.lines.join('').trim()) sections.push(current);
  return sections;
}
```

Each section is then split by size with overlap if it is too long, and each piece keeps the section's heading path.

## Choosing parameters

There is no universal chunk size. Pick it with a retrieval evaluation: build a set of questions with known relevant passages, index the corpus with two or three candidate configurations and compare recall@k. Also check what the embedding model was trained on: a model with a 512-token input silently truncates longer chunks, so the end of the chunk never influences its vector.

Don't forget tables and code. A table split by rows loses its header; repeat the header in each piece or index a table as one unit with a text summary. Code is best split by function or class, not by line count.

## Interview questions

- Why can't a better reranker compensate for bad chunking?
- When would you choose structure-aware over semantic chunking, and what do you do with a section that is longer than the limit?
- What does overlap buy you, and what problems does it create at query time?
- How do heading paths, contextual retrieval and parent-child retrieval each restore lost context, and what does each cost?
- How would you pick the chunk size for a new corpus?
