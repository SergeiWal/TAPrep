## Verification between iterations

An agent that never checks its own output keeps building on mistakes: a wrong assumption at step two poisons every step after it. Self-correction inserts a **verification** step between iterations and feeds the verdict back:

```text
generate -> verify -> ok? done : feed the error back -> generate again
```

The value comes almost entirely from the quality of the verifier. In order of reliability:

| Verifier | Example | Reliability |
|---|---|---|
| Deterministic check | Tests, compiler, linter, JSON Schema, a SQL `EXPLAIN` | High: objective and cheap |
| Environment feedback | The HTTP request returned 404, the file does not exist | High |
| A separate critic model with a rubric | "Does the answer cite a source for each number?" | Medium |
| The same model asked "are you sure?" | — | Low: it tends to confirm itself or change a correct answer |

Rule of thumb: where a deterministic check is possible, use it, and let model-based criticism cover only what code cannot check. This is the evaluator–optimizer pattern from "Building effective agents": one call generates, another evaluates and gives feedback in a loop. It works when there are clear evaluation criteria.

## Feeding back the error

What goes into the next attempt matters more than the fact of retrying:

- **The concrete error, not just "try again"**: the failing test name, the expected and actual value, the compiler message with the line. A retry without new information usually reproduces the same answer.
- **The previous attempt**, so the model fixes it instead of writing from scratch — or, on the contrary, an instruction to try a different approach if the same fix failed twice.
- **Only the latest feedback**, not the whole history of failures. Accumulating all attempts makes each next call more expensive and pulls the model back to old mistakes. If the history is needed, keep a short summary: "tried X and Y, both failed because …".

```js
async function solveWithFeedback(generate, verify, { maxAttempts }) {
  let feedback = null;
  let candidate;
  const errors = [];
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    candidate = await generate({ attempt, feedback });
    const verdict = await verify(candidate);
    if (verdict.ok) return { ok: true, candidate, attempts: attempt, errors };
    errors.push(verdict.error);
    feedback = verdict.error;
  }
  return { ok: false, candidate, attempts: maxAttempts, errors };
}
```

## Keeping the cost linear

Self-correction becomes expensive in two ways.

**Exponential branching.** "Generate three variants, criticise each, improve each into three more" is a tree: 3, 9, 27 calls. Tree search has its place, but in an ordinary agent the correction must be a **chain**: one attempt, one check, one fix. The number of calls is then at most `maxAttempts × (generation + verification)`.

**A growing context.** If each attempt carries all previous ones, the token cost of attempt `k` is proportional to `k`, and the total is quadratic. Passing only the last attempt and the last error keeps each call roughly the same size.

Other limits:

- **A hard cap on attempts** (usually 2–3): after that, the chance of success drops sharply and the agent starts to break what already worked.
- **Stop on the same error**: if the verifier returns the identical error twice, the next attempt will most likely fail as well — escalate or change strategy.
- **Do not count transient infrastructure errors as attempts** (a timeout of the test runner) — those go to a retry with backoff at the tool level, not to self-correction.

## What a failed correction returns

After the last attempt the agent returns not only `ok: false` but the last candidate and all errors. The caller — a person or the orchestrator — sees how far the agent got and why it stopped. That is also material for offline improvement: repeated errors of the same kind show what to fix in the prompt or the tool.

## Risks

- **Overfitting to the verifier**: the model learns to satisfy the check, not the task — for example, it edits the test instead of the code. Protect the verifier itself: tests are read-only for the agent.
- **A weak critic** that approves everything gives a false sense of quality. Measure the critic on examples with known answers.
- **Self-doubt**: asking "are you sure?" without evidence makes the model change correct answers.

## Interview questions

- Which verifiers do you know and how reliable is each?
- What exactly should be fed back to the model after a failed attempt?
- How do you keep self-correction cost linear in the number of attempts?
- When should the loop stop retrying and escalate?
- How can an agent "cheat" the verifier and how do you prevent it?
