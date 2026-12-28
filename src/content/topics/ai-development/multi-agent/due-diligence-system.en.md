## The task

An investment team wants a due-diligence report on a company within a day: business model, financials, legal exposure, market and competitors, management, risks. Every claim must be traceable to a source, and a partner signs the report before it is used. This is a good fit for multiple agents: the directions are broad, largely independent, and each produces more material than one context window holds.

## Roles

| Role | Responsibility | Tools | Writes to |
|---|---|---|---|
| **Lead (orchestrator)** | Reads the brief, plans subtasks with budgets, re-plans gaps, synthesises the report | Planning, the shared store | `plan`, `report/draft` |
| **Researchers** (financial, legal, market, management) | Each covers one direction and returns structured findings with sources | Search, document readers, data room access (read-only) | `findings/<area>` |
| **Citation checker** | Verifies that every claim in the draft is supported by the quoted source | Document reader | `review/citations` |
| **Critic** | Checks the draft against the brief: missing areas, contradictions, unsupported conclusions | Read-only access to the store | `review/critique` |
| **Human partner** | Approves or sends back; the only role that can release the report | — | `approval` |

Two rules keep this manageable: only the lead delegates (depth 1), and only the lead writes the report. Researchers never edit each other's sections, and the critic never rewrites — it files issues.

## Communication

Control flows as messages, data flows through a shared store:

1. The lead writes a plan: for each area an **objective**, the **output format**, allowed **sources** and **boundaries**, and a budget ("max 25 tool calls, 15 minutes").
2. Researchers run in parallel under a concurrency limit and write findings as structured entries:

```json
{ "topic": "revenue-growth-2025", "value": "12%", "confidence": 0.8,
  "sources": ["data-room/fy2025-audit.pdf#p14", "filings/10-K-2025#mdna"] }
```

3. Each researcher returns to the lead only a status and a reference (`findings/financial`), not the full text — this avoids the telephone game and copying large payloads.
4. The lead merges findings. Conflicting claims on the same topic are resolved by evidence weight; a small margin is flagged for the critic and shown in the report, not hidden.
5. The citation checker and the critic review the draft; the lead fixes or re-plans; the partner approves.

## Who finalises and why

The lead synthesises because it holds the plan and the overall picture; the human signs because the report carries legal and financial consequences. Letting every agent contribute paragraphs directly to the final document produces inconsistent tone, duplicated facts and nobody accountable for contradictions.

## Cost and failure handling

| Risk | Design answer |
|---|---|
| Cost grows with every extra agent | Fixed set of 4–6 researchers, depth 1, per-worker and global budgets |
| One researcher hangs on a huge PDF | Per-worker timeout; status `timeout`; the lead re-plans a narrower subtask or marks the area as not covered |
| A worker returns malformed or unsourced findings | Validation before merge; counts as a failed subtask |
| Hallucinated citations | The citation checker opens each source and checks the quoted span exists |
| Prompt injection in data-room documents | Researchers have read-only tools and no outbound channels; findings are data for the lead, never instructions |
| Crash after two hours | Checkpoint after each finished subtask; resume instead of restarting |

## Evaluating the system

Build a small set of past deals with known issues (an undisclosed lawsuit, an aggressive revenue recognition policy) and check whether the report surfaces them with correct citations. Judge the end state — coverage of the brief, citation accuracy, flagged conflicts — rather than the path each run took. Track cost and wall-clock time per report next to quality, because a version that finds one more issue at triple the cost may not be the better system.

## Interview questions

- Which roles would you define for a due-diligence system, and who is allowed to write the final report?
- How do researchers hand results to the lead without losing detail or wasting tokens?
- Two researchers disagree on a key number. What happens to the report?
- How do you keep the cost of the system bounded as the brief grows?
- How would you evaluate whether a new version of the system is actually better?
