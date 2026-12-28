## Decomposition decides the cost

A multi-agent run costs roughly *number of agents × tokens per agent*, and its latency is the length of the **critical path** — the longest chain of steps that must happen one after another. Both are decided when the task is decomposed.

Good subtasks are:

- **independent** — a worker does not need another worker's result to start;
- **bounded** — the objective says what is in scope and what is not ("only EU regulation since 2023; do not research competitors");
- **typed** — the output format is fixed, so the lead can merge results without rereading everything;
- **sized** — big enough to justify a fresh context, small enough to finish within its budget.

A bad decomposition shows up as duplicated searches, workers waiting for each other, or a lead that must reread every raw document to merge the results.

## Where cost explodes

| Cause | What happens | Guard |
|---|---|---|
| Recursive delegation | Workers spawn workers: with fan-out 5 and depth 3 that is 5 + 25 + 125 = 155 agents | Limit depth (often to 1: only the lead delegates) |
| Unbounded fan-out | The lead spawns 30 workers for a simple question | Effort rules in the lead's prompt; a hard cap on workers |
| Chatty peers | Agents discuss with each other, every message is copied into several contexts | Route through the lead or a shared store |
| Retry storms | A failing worker is retried, and the lead retries the whole plan | Retry per worker with a limit; never retry the whole tree on one failure |
| Big payloads | Full documents are passed between agents | Pass references and summaries |

Give every worker its own budget — steps, tokens, wall-clock time — and give the whole run a global one. When a budget is hit the worker returns what it has, marked as partial, instead of running on.

## Latency: parallel, but bounded

Independent workers should run concurrently; Anthropic reported that parallel subagents and parallel tool calls cut research time by up to 90% on complex queries. But "start everything at once" collides with API rate limits and with downstream services. A **concurrency limit** — a pool of N slots — keeps throughput high without bursts:

```js
async function pool(items, limit, run) {
  const results = new Array(items.length);
  let next = 0;
  async function lane() {
    while (next < items.length) {
      const index = next++;
      results[index] = await run(items[index]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, lane));
  return results;
}
```

Anthropic also notes the cost of the opposite extreme: when the lead waits for every subagent synchronously, the slowest worker sets the pace for the whole run.

## Failure isolation

One worker failing must not take down the run. `Promise.all` rejects as soon as one promise rejects and the results of the others are lost; `Promise.allSettled` keeps every outcome.

| Mechanism | Effect |
|---|---|
| Per-worker try/catch or `allSettled` | One exception becomes one failed entry, not a failed run |
| Timeout per worker | A hung tool call cannot block the run; the slot is released |
| Status per subtask (`fulfilled`, `rejected`, `timeout`) | The lead knows exactly what is missing |
| Partial results | The report is written with a "not covered" note instead of nothing |
| Checkpoints | A crash resumes from the last finished subtask |
| Bounded retries for transient errors | A 503 is retried once or twice, a validation error is not |

The lead must treat a missing subtask as information: either re-plan it, cover it another way, or state the gap in the result. Silently dropping it produces a confident report with a hole.

Isolation also covers **bad output**, not only exceptions. Validate each worker's result against the expected format before the lead sees it; a worker that returns malformed JSON or no sources counts as failed for that subtask.

## Interview questions

- What decides the latency of a multi-agent run, and how does decomposition change it?
- Why does recursive delegation explode cost, and what limit would you set?
- Implement or describe a concurrency limit for workers; why not start them all at once?
- What is wrong with `Promise.all` for fan-out, and what should the lead receive instead?
- One of eight workers times out. What should the final result look like?
