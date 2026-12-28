## What and when to write

Writing everything is as bad as writing nothing: a store full of "the user said hi" drowns the useful facts. Practical write triggers:

- **An explicit request** — "remember that we deploy on Thursdays".
- **A correction** — the user fixed the agent's mistake; the rule behind the fix is the most valuable memory there is.
- **A decision with a reason** — "chose Postgres over Mongo because of transactions".
- **A discovered fact about the environment** that took effort to find: a non-obvious command, a configuration location.
- **The end of a session** — a short summary: what was done, what remains, what was tried and did not work.

Do not write what is cheap to re-derive (file contents, git history), secrets, or one-off details. Before writing, check for an existing record on the same subject: update it instead of adding a near-duplicate.

## Three retrieval signals

Retrieval picks the few records that go into the context. The Generative Agents paper (Park et al., 2023) combines three signals into one score:

- **Relevance** — how close the record is to the current query. In the paper, the cosine similarity of embeddings; in simple systems, keyword overlap or BM25.
- **Recency** — how long ago the record was created or last accessed. In the paper, exponential decay with a factor of 0.995 per game hour since the last retrieval.
- **Importance** — how significant the record is regardless of the query. In the paper, the model rates it from 1 (mundane) to 10 (poignant) when the memory is created.

Each signal is min-max scaled to [0, 1], and the score is a weighted sum; the paper sets all weights to 1. The top records that fit in the context go into the prompt.

```js
function score(memory, query, { now, halfLifeHours, weights }) {
  const ageHours = (now - (memory.lastAccessedAt ?? memory.createdAt)) / 3_600_000;
  const recency = 0.5 ** (ageHours / halfLifeHours);       // 1 now, 0.5 after one half-life
  const relevance = keywordOverlap(query, memory.text);     // 0..1
  const importance = (memory.importance - 1) / 9;           // 1..10 -> 0..1
  return weights.recency * recency + weights.relevance * relevance + weights.importance * importance;
}
```

A half-life is easier to tune than a raw decay factor: "after 24 hours a record weighs half as much" is an understandable setting.

## The recency vs relevance conflict

The signals pull in different directions:

- The query "what is the deploy command?" finds a two-year-old record (very relevant, old) and yesterday's chat about deploys (less relevant, fresh). If recency dominates, the agent answers from the chat; if relevance dominates, it may answer with an outdated command.
- A fresh but irrelevant record ("the user is going on vacation") can outrank an old relevant fact if the recency weight is too high.

How to resolve it:

| Technique | Effect |
|---|---|
| Weights per query type | "What did we do yesterday?" → more recency; "how is X configured?" → more relevance |
| Relevance threshold | A record below the threshold is not retrieved however fresh it is |
| Decay by last access, not creation | A fact that is used regularly stays "fresh" |
| Superseding instead of decay | When a fact changes, the old record is marked outdated, not merely aged (see consolidation) |
| Two-stage retrieval | Pick candidates by relevance, then rerank with recency and importance |

The last two points matter most. Decay is a soft signal: an outdated command with high relevance will still surface. Correctness requires an explicit version link — "this record replaces that one".

## Deterministic retrieval

Retrieval feeds the context, so it should be reproducible: with equal scores, order by a stable key (fresher first, then by id). Otherwise the same request gives different contexts and different answers, and debugging becomes guesswork.

Log what was retrieved for each step. When an agent gives a wrong answer, the first question is "was the right memory retrieved?" — the same split as retrieval failure vs generation failure in RAG.

## Interview questions

- What triggers writing to long-term memory, and what should never be written?
- Describe the recency, relevance and importance signals and how to combine them.
- How would you resolve the conflict between a fresh irrelevant record and an old relevant one?
- Why is decay by last access often better than decay by creation time?
- How do you debug an agent that "forgot" a fact it had stored?
