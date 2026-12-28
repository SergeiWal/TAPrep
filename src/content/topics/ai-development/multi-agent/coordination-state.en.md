## How agents share what they know

Agents never share memory implicitly: each one sees only its own context window. Every bit of coordination is a design decision about **where information lives** and **who may change it**. There are two basic models.

### Message passing

Agents send each other messages: the lead sends a task, the worker returns a result. Everything a recipient knows arrives in its messages.

- Simple to reason about and to log: the conversation is the audit trail.
- Information degrades through hops — the "telephone game". A worker summarises 40 pages into one paragraph, the lead summarises five paragraphs into one, and the detail a reviewer needs is gone.
- Payloads are copied into every recipient's context, so large results are expensive.

### Shared state (blackboard)

Agents read and write a common store: a document, a database table, files. A coordinator or the agents themselves watch the board and pick up work.

- Large artifacts stay in one place; agents pass **references** (`findings/legal.md`, a row id) instead of content. Anthropic's research system lets subagents write outputs to external storage and return lightweight references to the lead for exactly this reason: less information loss and fewer tokens spent copying.
- Concurrency becomes your problem: two agents can overwrite each other, or read a half-written entry.

| Concern | Message passing | Blackboard |
|---|---|---|
| Large outputs | Copied into every context | Stored once, referenced |
| Consistency | Each message is immutable | Needs ownership rules or versioning |
| Debugging | Read the message log | Read the board history (keep one) |
| Coupling | Sender must know recipient | Agents know only the board schema |

In practice systems mix them: messages carry **control** (task, status, reference), the store carries **data**.

### Rules that keep shared state sane

1. **Single writer per key.** The legal researcher owns `sections.legal`; others may read it, not write it.
2. **Append, do not overwrite.** Write a new version with author and timestamp; the editor picks the version to use.
3. **Structured entries.** A claim is `{ topic, value, confidence, sources }`, not a paragraph, so code can compare and validate it.
4. **Checkpoint.** Long runs resume from the last saved state instead of restarting; Anthropic notes that errors compound in stateful agents, so restarts are costly.

## Conflicts between agents

Two agents will disagree: the financial analyst says revenue grew 12%, the market analyst says 8%. Options, from cheapest to most careful:

| Strategy | How | When |
|---|---|---|
| Majority vote | Count agents per answer | Many independent samples of the same question |
| Evidence-weighted vote | Weight each claim by confidence and number of distinct sources | Claims come with citations |
| Critic / judge agent | A separate agent compares the claims and the sources | High stakes, few claims |
| Escalate to a human | Flag and stop | Margin is small and the decision matters |

Voting only helps when the voters are **independent**. Three copies of the same model with the same context and the same search results agree for the same wrong reason. Diversity comes from different sources, different prompts or different models.

```js
function weight(claim) {
  const distinctSources = new Set(claim.sources).size;
  return claim.confidence * distinctSources; // an unsourced claim weighs 0
}
```

Weight by evidence rather than by the confidence an agent states about itself: model confidence is poorly calibrated, and a claim with no source should not win just because it sounds sure. When the margin between the top two answers is small, do not pick a winner silently — send the topic to a critic or a human with both claims and their sources. The final report should show the disagreement rather than hide it.

## Interview questions

- What is the "telephone game" in multi-agent systems and how do references to shared storage reduce it?
- Compare message passing and a blackboard on consistency, cost and debugging.
- Which rules prevent two agents from corrupting shared state?
- Why can majority voting between three copies of the same agent be worse than useless?
- Two agents report different revenue figures. Design the resolution procedure and what the final report shows.
