## Why a loop needs an external stop

A model decides it is finished only when it believes it is. That belief can be wrong in both directions: the agent stops too early with an unverified answer, or it never stops and keeps "just checking one more source". So the harness owns termination, and the model only proposes it.

Termination conditions fall into two groups:

- **Success criteria** — the task is done: tests pass, the answer cites the required number of sources, the output matches a schema. Ideally the harness checks them in code, not by asking the model "are you done?".
- **Budgets** — the task is not done, but continuing is no longer worth it: steps, tokens, wall-clock time, money.

## Kinds of budgets

| Budget | What it protects | Typical check |
|---|---|---|
| Max iterations (steps) | Endless loops, step-by-step drift | `step >= maxSteps` before each model call |
| Tokens | Cost and the context window | Sum of input+output tokens from `usage` |
| Time / deadline | Latency the user is willing to wait | `now() >= deadline` with an absolute deadline |
| Money | The account balance | Tokens × price + paid tool calls |
| Tool-specific | An expensive or rate-limited API | Counter per tool name |

Two details matter. First, check the deadline **before** starting a step, and give each tool call its own timeout that does not exceed the time left: otherwise one slow call blows through the deadline. Second, use an absolute deadline (`startedAt + limit`), not "N seconds per step": the sum of per-step limits is not a limit on the whole run.

## Example: a research agent with an N-step budget

```js
async function research(model, tools, question, { maxSteps, deadline, now }) {
  const notes = [];
  for (let step = 0; step < maxSteps; step++) {
    if (now() >= deadline) return { status: 'deadline', notes };
    const reply = await model({ question, notes, stepsLeft: maxSteps - step });
    if (reply.type === 'final') return { status: 'done', answer: reply.answer, notes };
    notes.push({ tool: reply.name, result: await tools[reply.name](reply.args) });
  }
  return { status: 'max_steps', notes };
}
```

Note `stepsLeft`: telling the model how much budget remains lets it plan — gather broadly early, then switch to writing the answer. Without it the model learns about the limit only when it is cut off.

## A graceful partial result

Stopping on a budget is not the same as failing. A good harness returns:

- **the reason** (`max_steps`, `token_budget`, `deadline`) so the caller can decide to retry with a larger budget or escalate to a person;
- **what was gathered** — observations, intermediate notes, a draft;
- optionally **a final "wrap-up" call**: one more model call with the instruction "the budget is exhausted, write the best answer from what you have and list what remains unverified". Reserve budget for it in advance, otherwise there is nothing left to pay for it.

Silent truncation — returning `null` or an empty string — is the worst option: the caller cannot tell "nothing found" from "ran out of time".

## Where the checks go

```text
loop:
  if deadline passed      -> stop("deadline")
  if steps exhausted      -> stop("max_steps")
  reply = model(...)      ; tokens += reply.usage
  if reply is final       -> success check -> stop("done")
  if tokens over budget   -> stop("token_budget")   // do not start the tool
  run tool with timeout = min(toolTimeout, deadline - now)
```

The token budget is checked after the model call because only then is `usage` known; the expensive tool is not started if the budget is already exceeded.

## Interview questions

- Why should the harness, not the model, own termination?
- Which budgets would you put on a research agent and how would you check each?
- Why is an absolute deadline better than a per-step time limit?
- What should a loop return when it stops on a budget?
- How does telling the model the remaining budget change its behaviour?
