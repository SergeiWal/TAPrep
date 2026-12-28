## Two systems, two sets of metrics

A RAG pipeline is a retriever followed by a generator. When an answer is wrong, the first question is **which half failed**. Measuring only the final answer ("was it correct?") mixes the two: a perfect generator cannot answer from missing passages, and perfect passages do not stop a generator from ignoring them. So retrieval and generation are evaluated separately.

To evaluate retrieval you need a labelled set: queries, each with the ids of the chunks or documents that are relevant. It can be built from real user questions labelled by experts, from questions an LLM generates from a known passage (that passage is then relevant by construction), or from click and citation logs.

## Retrieval metrics

For a query with the relevant set `R` and a ranked result list:

| Metric | Definition | What it answers |
|---|---|---|
| recall@k | `|R ∩ top-k| / |R|` | Did the needed evidence make it into what the model sees? |
| precision@k | `|R ∩ top-k| / k` | How much of the context is noise? |
| MRR | mean over queries of `1 / rank of the first relevant result` (0 if none) | How high is the first useful hit? |
| nDCG@k | discounted gain by position, normalised by the ideal ordering; supports graded relevance | Is the ordering good, not only the set? |
| hit rate@k | share of queries with at least one relevant result in top-k | Simplest "did we find anything" |

For RAG, **recall@k at the k you actually put in the prompt** is usually the main metric: the generator can only use what is in its context. Precision matters second, because noise distracts the model and costs tokens. MRR matters when the UI or the model weighs the first results most.

```js
function recallAtK(ranked, relevant, k) {
  const top = new Set(ranked.slice(0, k));
  let found = 0;
  for (const id of relevant) if (top.has(id)) found++;
  return relevant.size === 0 ? null : found / relevant.size;
}

function reciprocalRank(ranked, relevant) {
  const index = ranked.findIndex((id) => relevant.has(id));
  return index === -1 ? 0 : 1 / (index + 1);
}
```

Edge cases matter: a query with no relevant documents has undefined recall and should be excluded from the average (or evaluated as a "should abstain" case), and duplicate ids in a ranking must not be counted twice.

## Generation metrics

Given the retrieved context, the generator is judged on:

- **Faithfulness / groundedness** — every claim in the answer is supported by the provided context. Usually checked by an LLM judge that splits the answer into claims and verifies each against the passages.
- **Answer relevance** — the answer addresses the question.
- **Correctness** — matches a reference answer, when one exists.
- **Citation accuracy** — each cited source actually contains the supporting text.

LLM judges need their own calibration: compare their verdicts to human labels on a sample before trusting them.

## Retrieval failure or hallucination?

When an answer is wrong, look at the trace — the query, the rewritten query, the retrieved chunks and the answer:

| Observation | Diagnosis | Where to fix |
|---|---|---|
| The correct passage is not in the retrieved set | Retrieval failure | Chunking, query rewriting, hybrid search, k, filters |
| The passage is retrieved but ranked below the cut | Ranking failure | Reranker, larger candidate pool |
| The passage is in context, the answer contradicts or ignores it | Generation failure | Prompt, model, context ordering, less noise |
| The answer states facts found in no retrieved passage | Hallucination (unfaithful) | Grounding instructions, citations, abstention |
| The corpus has no answer at all | Coverage gap | Content, or teach the system to say "not found" |

The order of checks matters: first ask "was the evidence retrieved?" (recall on labelled data, or a manual look at the trace), only then "was it used?". Teams that skip the first check spend weeks tuning prompts for a retrieval problem.

## Running evaluation continuously

Treat the labelled set as a regression suite. Every change to chunking, embedding model, filters or prompts runs the suite and reports retrieval and generation metrics side by side. Keep the set versioned, add every production failure you diagnose, and keep a holdout part that is never used for tuning, so the numbers do not overfit.

## Interview questions

- Why evaluate retrieval separately from generation?
- Define recall@k and MRR. Which one is closer to what matters for RAG, and why?
- How do you build a labelled retrieval set when you have no user data yet?
- A user reports a wrong answer. Walk through how you decide whether retrieval or generation failed.
- How do you handle queries that have no relevant documents in the metrics?
