## What self-reflection is

**Self-reflection** is a step in which a model looks at its own output (or at the trace of an attempt) and produces a critique: what is wrong, what is missing, what to do differently. The critique is then fed back as input to the next attempt. Nothing in the model's weights changes: the "learning" lives in the context, as text.

Three common shapes:

- **Self-critique in one call** — "write the answer, then check it against the criteria and fix it". Cheap, but the same pass that made the mistake grades it.
- **Evaluator-optimizer** — Anthropic's "Building effective agents" describes it as one LLM call that generates a response while another evaluates it and gives feedback in a loop. It fits when there are clear evaluation criteria and iteration measurably improves the result: human feedback demonstrably helps, and the model can give that kind of feedback itself.
- **Reflexion-style verbal feedback** — after a failed episode (a failing test, a rejected answer) the agent writes a short lesson ("I edited the wrong file because I did not search for the symbol first") and keeps it in an episodic buffer for the next attempts at the same task.

```js
async function refine(task, { generate, evaluate, maxRounds = 3 }) {
  let draft = await generate(task, []);
  const feedback = [];
  for (let round = 0; round < maxRounds; round++) {
    const verdict = await evaluate(task, draft); // { pass, notes }
    if (verdict.pass) return { draft, rounds: round };
    feedback.push(verdict.notes);
    draft = await generate(task, feedback);
  }
  return { draft, rounds: maxRounds, exhausted: true };
}
```

The loop has a hard cap and returns "exhausted" honestly instead of pretending the last draft passed.

## Where the signal comes from

Reflection is only as good as the signal behind the critique. Ranked from strongest to weakest:

| Signal | Example | Reliability |
|---|---|---|
| External, executable | tests, compiler, schema validator, a SQL query result | High: the model cannot argue with it |
| External, reference-based | comparison with a known answer or rubric with examples | Medium–high |
| Another model as judge | a separate prompt, ideally a different model | Medium: shares some blind spots |
| Same model, same context | "check your answer" | Low: tends to confirm itself |

The practical rule: **ground reflection in something outside the model** whenever it exists. "Run the tests, read the failure, then reflect" beats "reflect on whether your code is correct". A model asked to critique its own work without new information often either approves it or invents problems to look diligent.

## Limits of self-judgement

- **Self-preference.** Models tend to rate their own outputs higher than equivalent outputs from elsewhere.
- **No new information.** If the context holds nothing the first pass did not have, the second pass mostly reshuffles the same reasoning.
- **Over-correction.** A critic that must always find something will push a correct answer into a wrong one. Allow the verdict "no changes needed".
- **Cost.** Each round re-sends the growing context. Cap rounds, and keep feedback short (a lesson, not the whole transcript).
- **Lesson drift.** Reflexion-style memories can encode a wrong lesson. Lessons should be tied to a task type and expire or be re-validated.

## Designing a reflection step

1. Define the pass criteria first; if you cannot write them down, the evaluator cannot apply them.
2. Prefer executable checks; use an LLM judge only for what code cannot check (tone, completeness of an argument).
3. Give the critic a different role and, when possible, a different model or a fresh context.
4. Ask for specific, actionable feedback ("paragraph 2 claims X without a source") rather than a score alone.
5. Stop on pass, on budget, or when two consecutive rounds produce the same feedback.

## Interview questions

- When does an evaluator-optimizer loop pay off, and when is it a waste of tokens?
- Why is "check your own answer" weaker than running tests, and how do you ground reflection?
- How do you stop a critic from turning a correct answer into an incorrect one?
- What is Reflexion-style memory, and what can go wrong with stored lessons?
- How do you cap the cost of a reflection loop?
