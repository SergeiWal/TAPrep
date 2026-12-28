## The think–act–observe cycle

An agent is a model that uses tools in a loop and decides the next step from what the environment returned. Every iteration has three phases:

1. **Think** — the model reads the goal and everything observed so far and chooses what to do next.
2. **Act** — the harness runs the chosen tool: a search, a file read, a shell command.
3. **Observe** — the tool result goes back into the context as fresh "ground truth" from the environment.

The loop ends when the model answers without requesting a tool, or when the harness stops it. Anthropic's "Building effective agents" puts it the same way: an agent gains ground truth from the environment at each step and needs stopping conditions such as a maximum number of iterations.

```js
async function agentLoop(model, tools, goal, maxSteps = 10) {
  const history = [{ role: 'user', content: goal }];
  for (let step = 0; step < maxSteps; step++) {
    const reply = await model(history);              // think
    if (reply.type === 'final') return reply.answer;
    const result = await tools[reply.name](reply.args); // act
    history.push({ role: 'assistant', call: reply }, { role: 'tool', result }); // observe
  }
  return null; // the harness stopped the loop
}
```

There are two classic ways to organise this cycle.

## ReAct: interleaved reasoning and action

**ReAct** (Reason + Act) makes a decision at every step: a short thought, one action, an observation, and again. The plan exists only implicitly, inside the model's latest reasoning.

Strengths: it adapts instantly. If a search returned nothing, the next thought changes course. It works well for exploratory tasks where the next step depends on the previous result: debugging, research, navigating an unfamiliar codebase.

Weaknesses: a model call per step, so many tokens; the global goal can drift out of focus in a long session; the agent easily gets stuck repeating the same action, because nothing outside the latest thought says "this step is done".

## Plan–execute–reflect

The second scheme separates the roles:

- **Plan** — the model writes an explicit list of steps once, up front;
- **Execute** — the steps run one by one, often by a cheaper model or plain code, without re-planning each time;
- **Reflect** — after a step or the whole plan, the model compares the result with the goal and decides whether to keep going, re-plan or finish.

```js
async function planExecuteReflect(planner, executor, critic, goal) {
  let plan = await planner(goal);
  const done = [];
  while (plan.length > 0) {
    const step = plan.shift();
    done.push({ step, result: await executor(step) });
    const verdict = await critic(goal, done, plan);
    if (verdict.type === 'finish') break;
    if (verdict.type === 'replan') plan = verdict.plan;
  }
  return done;
}
```

The explicit plan is itself an artifact: you can show it to a person for approval, log it, compare it to the actual execution and cap its length. Independent steps can run in parallel.

## Comparison

| Criterion | ReAct | Plan–execute–reflect |
|---|---|---|
| Model calls | One per step | A plan plus reflection; steps can be cheap |
| Adaptivity | High: every step is re-decided | Medium: only during reflection |
| Long-goal stability | Drifts in long sessions | The plan holds the goal |
| Transparency | The plan is implicit | The plan can be reviewed and approved |
| Parallelism | Hard | Natural for independent steps |
| Best for | Exploration, debugging, unknown environment | Predictable multi-step tasks, migrations, reports |

## How to choose

- The environment is unknown and each step reveals new information → ReAct.
- The task decomposes into known steps and an error is expensive → plan first, approve the plan, then execute.
- In practice the two are combined: the agent writes a plan, executes it ReAct-style step by step, and re-plans after each milestone. Claude Code's plan mode is an example of this split: first explore and plan without changes, then implement.

Whatever the scheme, the loop needs an external stop: a step budget, a deadline and a success criterion that the harness checks, not just the model.

## Interview questions

- Describe the think–act–observe cycle and what counts as "ground truth" for an agent.
- When does ReAct lose to plan–execute–reflect, and vice versa?
- Why does an explicit plan make human approval and auditing easier?
- How would you combine both schemes in a coding agent?
- Where does reflection belong and what does it cost?
