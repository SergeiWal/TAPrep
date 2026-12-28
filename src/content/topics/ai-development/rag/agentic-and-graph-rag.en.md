## Single-shot RAG and its limits

Classic RAG is one pass: take the question, retrieve top-k chunks, put them in the prompt, generate. It is cheap, fast and predictable, and it works when one retrieval with the user's words finds the evidence. It breaks on three kinds of questions:

- **Multi-hop**: "Which supplier of our top customer had a data breach last year?" needs the top customer first, then its suppliers, then breach reports. No single query finds all three.
- **Underspecified**: the first results reveal that the question has several readings, and the right next query depends on them.
- **Corpus-wide**: "What are the main themes in these 10,000 support tickets?" has no single passage that answers it; it needs aggregation over the whole corpus.

## Agentic RAG

In agentic RAG, retrieval becomes a **tool** inside an agent loop. The model decides whether to search, with which query and filters, reads the results, and decides whether it has enough evidence or should search again.

```js
const tools = {
  search: ({ query, filters, k = 10 }) => index.hybridSearch(query, { filters, k }),
  readDocument: ({ id, section }) => store.getSection(id, section),
};
// the loop: model → tool call → observation → model … until it answers or hits a budget
```

What it buys:

- **Iterative retrieval**: follow a lead found in the first results (multi-hop).
- **Query planning**: decompose the question and choose filters (jurisdiction, date range, document type).
- **Self-check**: verify that each claim has a supporting passage before answering, and search again when it does not.
- **Abstention**: say "not found" after a bounded search instead of guessing.

What it costs: several model calls instead of one, latency of seconds to minutes, variance between runs, and the usual loop risks (repeating the same search, never stopping). It needs the same guards as any agent: step and token budgets, repeated-call detection, and logging of every query.

| | Single-shot RAG | Agentic RAG |
|---|---|---|
| Model calls | 1 (+ optional rewrite) | Several, decided at runtime |
| Latency | Predictable, low | Variable, higher |
| Multi-hop questions | Poor | Good |
| Debugging | One retrieval to inspect | A trace of decisions |
| Best for | FAQ, lookup, high traffic | Research, analysis, complex questions |

A practical design is a **router**: a cheap classifier sends simple lookups to single-shot RAG and complex questions to the agent.

## Graph RAG

Graph RAG builds a **knowledge graph** from the corpus and retrieves over it. In Microsoft's GraphRAG (Edge et al., 2024), an LLM extracts entities and relationships from all documents, groups closely related entities into communities and writes a summary for each community in advance. A corpus-wide question is answered by generating partial answers from community summaries and combining them. The paper targets **global sensemaking questions** about the whole corpus and reports more comprehensive and diverse answers than a conventional RAG baseline on corpora of about a million tokens.

Other graph approaches are simpler: store entities and typed relations (company — *subsidiary of* — company, contract — *amends* — contract) and let the agent traverse them as a tool.

When a graph is justified:

- the questions are about **relationships** (ownership chains, who reports to whom, which clause amends which);
- the questions **aggregate** over the corpus (themes, trends, "all contracts with X");
- the domain has stable entity types worth modelling.

When it is not:

- questions are mostly local lookups that hybrid search already answers;
- the corpus changes fast: entity extraction over every document is expensive, and keeping the graph and community summaries current is a real maintenance cost;
- extraction quality is low: wrong edges produce confident wrong answers that are hard to trace.

Start with hybrid search plus an evaluation set. Add agentic retrieval when the failures are multi-hop, and a graph when the failures are about relationships or corpus-wide aggregation, and when the evaluation shows the gain is worth the indexing cost.

## Interview questions

- Which kinds of questions break single-shot RAG? Give an example of each.
- What guards does an agentic RAG loop need that single-shot RAG does not?
- How would you route between single-shot and agentic RAG in one product?
- What does GraphRAG precompute, and which class of questions is it designed for?
- Your team wants to add a knowledge graph. What evidence would you ask for first?
