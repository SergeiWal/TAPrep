## What a harness is

A model is a function from tokens to tokens. Everything that turns it into a working agent — the loop that calls it, the tools it may use, the history it sees, the rules about what it may touch, the logs you debug with — is the **harness** (also called scaffolding). Two products on the same model can behave very differently purely because of their harnesses.

```js
async function runAgent({ model, tools, system, task, maxSteps = 20, log }) {
  const messages = [{ role: 'user', content: task }];
  for (let step = 0; step < maxSteps; step++) {
    const response = await model({ system, messages, tools: describe(tools) });
    log({ step, stop: response.stop_reason, usage: response.usage });
    messages.push({ role: 'assistant', content: response.content });
    if (response.stop_reason !== 'tool_use') return { status: 'done', messages };
    messages.push({ role: 'user', content: await runCalls(response.content, tools) });
    compactIfNeeded(messages);
  }
  return { status: 'max_steps', messages };
}
```

Twenty lines already contain the main components.

## Components

| Component | Responsibility | Typical failure without it |
|---|---|---|
| Tool-calling loop | Call the model, run requested tools, feed results back, stop | Single-shot answers; or an infinite loop |
| Tool layer | Schemas, argument validation, execution, result formatting | Crashes on malformed arguments |
| Context management | What enters the window: truncation, compaction, retrieval | Context overflow, forgotten instructions |
| Error handling | Timeouts, retries, fallbacks, errors returned to the model | One flaky API kills a 40-minute run |
| Permissions and sandbox | What may run without approval, isolation of fs and network | `rm -rf` or data exfiltration |
| Observability | Traces of every step: prompt, tool calls, tokens, latency, cost | "It worked yesterday" with no way to see why |
| Sessions and state | Persist history, resume, checkpoints, notes outside the window | A crash loses all progress |

### Loop and termination

The loop ends when the model stops asking for tools, or when the harness says so: a step limit, a token or money budget, a deadline, a detected repetition. The model never decides alone whether to stop spending.

### Error handling

Errors are split into two kinds. Transport errors (rate limit, timeout, 5xx) are retried by the harness with backoff. Semantic errors (bad arguments, "file not found") are returned to the model as an error `tool_result`, because only the model can change its plan.

### Observability

Log each step as a structured event: step number, model input size, tool name and arguments, result size, error, latency, tokens and cost. A trace is how you find root causes later and how you build evaluation sets from real failures.

### Sessions and state

A long task needs durable state: the message history, a checkpoint of the working directory (or a git commit), a notes file. With them a harness can resume after a crash, let a human review and continue, or fork a session to try an alternative.

## Harness vs a prompt chain

Anthropic distinguishes **workflows** — LLMs and tools orchestrated through predefined code paths — from **agents**, where the model dynamically directs its own process and tool usage.

| | Prompt chain (workflow) | Agent harness |
|---|---|---|
| Control flow | Fixed in code: step 1 → gate → step 2 | Chosen by the model at runtime |
| Number of steps | Known in advance | Unknown; bounded by budgets |
| Predictability, cost | High, low | Lower, higher |
| Fits | Well-defined tasks that decompose cleanly | Open-ended tasks: coding, research, debugging |
| Main risk | Rigid on unexpected input | Runaway loops, compounding errors |

The practical rule from the same article: start with the simplest thing — a single call with retrieval and good examples; move to a workflow when the steps are known; reach for an agent only when you cannot predict the steps. And keep the agent grounded: at each step it should get "ground truth" from the environment (test results, tool output) rather than relying on its own claims.

## Designing a harness for a coding agent

Main failure points and the component that covers each:

- the model edits files it was not asked to → permissions plus a diff review step;
- a test command hangs → per-tool timeout and an error result;
- a 50k-line log fills the window → result truncation with a pointer to the full file;
- the model claims "tests pass" without running them → the harness runs the tests itself and feeds back the real result;
- the session dies after an hour → checkpoints and resumable history.

## Interview questions

- List the components of a production harness and the failure each one prevents.
- Which errors should the harness retry itself, and which should go back to the model?
- When is a fixed prompt chain a better choice than an agent?
- What would you log for every step, and how would you use those traces?
- Design a harness for a coding agent: where can it fail, and what stops each failure?
