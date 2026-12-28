## When more than one agent

A multi-agent system splits work between several LLM agents, each with its own prompt, tools and context window. The extra agents are not free: Anthropic measured that agents use about 4× the tokens of a chat and multi-agent systems about 15×. So the first design question is not "which pattern" but "does this task need more than one agent at all". Anthropic's advice in "Building effective agents" is to start with the simplest thing that works — a single call, then a workflow, then an agent — and add complexity only when it measurably helps.

Multi-agent pays off when the work is **broad and parallelisable**: many independent directions to explore, each producing more material than fits one context window. In Anthropic's research system an Opus lead agent with Sonnet subagents beat a single Opus agent by 90.2% on an internal research eval, and token usage alone explained about 80% of the performance variance on BrowseComp. Subagents help largely because they let the system spend more tokens in parallel, each in a clean context.

It fits badly when agents need shared context or depend on each other step by step. Anthropic names most coding tasks as an example: they have fewer truly parallel subtasks than research.

## The main patterns

| Pattern | How it works | Good for | Main risk |
|---|---|---|---|
| **Orchestrator–worker** | A lead agent plans, delegates subtasks to workers, synthesises results | Research, due diligence, broad search | Lead becomes a bottleneck; vague delegation duplicates work |
| **Peer-to-peer (handoff)** | Agents pass control to each other: triage → billing agent → refund agent | Customer support flows with clear domains | Loops between peers, nobody owns the final answer |
| **Supervisor / critic** | One agent produces, another evaluates against criteria and sends feedback (evaluator–optimizer) | Writing, translation, code review | Critic shares the producer's blind spots; endless revise cycles |
| **Hierarchical** | Orchestrators of orchestrators | Very large tasks | Cost and latency multiply with every level |

Orchestrator–worker differs from a fixed parallel workflow in one way: the subtasks are **not known in advance**. The lead decides them from the input, which is exactly why it needs a model rather than code.

```js
async function research(question) {
  const plan = await lead.plan(question);            // e.g. 4 subtasks with objectives
  const findings = await Promise.allSettled(
    plan.subtasks.map((task) => worker.run(task)),    // each in its own context
  );
  return lead.synthesize(question, findings);         // lead writes the answer
}
```

## One strong agent or many specialists

| Choose one agent with good tools when | Choose several agents when |
|---|---|
| Steps depend on each other and share state | Subtasks are independent and can run in parallel |
| Total context fits one window | Each direction produces more than fits one window |
| Latency and cost matter more than breadth | Breadth of coverage drives quality |
| You cannot yet evaluate the single agent well | A single agent is measured and plateaued |

Specialisation by itself is a weak reason. A "SQL agent", a "Python agent" and a "writer agent" for one linear analysis usually add hand-offs that lose context. The same agent with three well-designed tools and a good system prompt is cheaper and easier to debug. Split when you need **separate context windows** (to keep one direction's noise away from another), **separate permissions** (the agent reading untrusted web pages must not hold write access), or **parallelism**.

## Lessons from production systems

- **Teach the orchestrator to delegate.** Every subtask needs an objective, an output format, guidance on tools and sources, and clear boundaries. Short vague instructions made Anthropic's subagents duplicate each other's searches.
- **Scale effort to the query.** A simple fact needs one agent and a handful of tool calls; a broad comparison may need ten or more subagents. Put these rules in the lead's prompt, because models are bad at judging effort by themselves.
- **Evaluate the end state, not the path.** Multi-agent runs take different valid paths; judge the final answer and its sources, starting with about 20 representative queries.
- **Keep a human sign-off where the output has consequences.**

## Interview questions

- Why can a multi-agent system beat a single agent on research, and what does it cost?
- Name a task where one agent with good tools is clearly better than several specialists, and explain why.
- How does orchestrator–worker differ from a fixed parallel workflow?
- What must a lead agent put into a subtask so workers do not duplicate each other?
- What are the risks of peer-to-peer handoffs, and how do you make one agent own the final answer?
