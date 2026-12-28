## Tools fail all the time

In a long agent run, some tool call will fail: an API times out, a rate limit hits, the model sends arguments that do not parse, a command throws. A harness that treats every failure as fatal loses work; a harness that retries everything blindly burns money and can repeat a dangerous action. The skill is to **classify** the failure and pick the right response.

## Classify first

| Failure | Example | Who handles it | Response |
|---|---|---|---|
| Transient transport | timeout, HTTP 429, 502/503, connection reset | Harness | Retry with backoff; honour `Retry-After` |
| Invalid arguments | JSON that does not parse, schema violation | Model | Error `tool_result` with the exact problem |
| Domain error | "file not found", "insufficient funds" | Model | Error `tool_result`; the model changes its plan |
| Permanent infra | 401/403, 404 for the endpoint, bug in the tool | Harness → human | Fallback or stop; do not retry |
| Overload of the model API | 529/overloaded | Harness | Backoff, then maybe a fallback model |

The rule of thumb: retry only what can succeed **without changing the request**. Retrying a 400 or a schema error with the same arguments will fail again; that information belongs to the model.

## Exponential backoff with jitter

```js
async function withRetry(op, { retries = 3, base = 200, cap = 5000, delay, isRetryable }) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await op(attempt);
    } catch (error) {
      if (attempt >= retries || !isRetryable(error)) throw error;
      const backoff = Math.min(cap, base * 2 ** attempt);
      await delay(Math.random() * backoff); // "full jitter"
    }
  }
}
```

- **Exponential** growth (200, 400, 800 ms…) gives an overloaded service time to recover.
- **A cap** keeps the worst wait bounded.
- **Jitter** (a random part) prevents a thundering herd: without it, every client that failed together retries together.
- **A retry budget** — attempts per call and total retries per run — stops a flaky dependency from multiplying cost.
- The `delay` is injected so tests do not wait for real time.

## Idempotency

A retry is safe only if repeating the operation cannot do harm. Reads are idempotent. Writes need an **idempotency key**: the harness generates one per logical call and reuses it on every retry, so the server can deduplicate. Without it, a timeout after the server already charged a card leads to a double charge. If an operation is not idempotent and its outcome is unknown, do not retry — report "outcome unknown" to the model or a human.

## Fallbacks

When retries are exhausted, a fallback keeps the run useful:

- a secondary provider or a mirror API;
- a cached or slightly stale result, clearly labelled as such;
- a cheaper or different model for the same step;
- degrading the task ("could not fetch prices; continuing with the rest").

A fallback must be **visible**: the model and the trace should know the answer came from a fallback, otherwise stale data passes as fresh.

## Invalid JSON from the model

Models occasionally produce arguments that do not parse or do not match the schema. Do not throw from the loop. Return an error result that quotes the problem and what is expected:

```js
{ type: 'tool_result', tool_use_id: id, is_error: true,
  content: 'Arguments are not valid JSON: Unexpected token } at position 41. Send an object like {"path": "/abs/file.ts"}.' }
```

The model usually fixes the call on the next step. Count such corrections: if the same tool fails validation three times in a row, stop and escalate — the description or schema is probably the real bug.

## Timeouts

Every tool call needs its own timeout (a hung `npm test` must not freeze the agent), and the run needs an overall deadline. On timeout, cancel the underlying work if possible (`AbortController`) and tell the model what happened and what partial output exists.

## Interview questions

- Which failures should be retried by the harness and which returned to the model? Why?
- Why add jitter to exponential backoff?
- How do you make a retried "create payment" call safe?
- What makes a good fallback, and why must it be visible in the result?
- The model sent malformed JSON arguments three times in a row. What does the harness do?
