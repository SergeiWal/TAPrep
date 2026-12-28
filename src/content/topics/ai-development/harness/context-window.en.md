## The window always fills up

Every agent step appends to the history: the assistant turn, tool calls, tool results. A coding agent that reads ten files and runs tests twice can produce 100k tokens in a few minutes. When the history approaches the limit, the harness must shrink it — and the hard part is shrinking it **without losing the information the task depends on**: the original request, constraints, decisions made, the current plan.

## Strategies

| Strategy | How it works | Keeps | Loses | Cost |
|---|---|---|---|---|
| Truncation | Drop the oldest messages | Recent detail | Early instructions and decisions | Free |
| Sliding window | Keep the last N tokens, plus pinned items | Recent detail and pinned facts | Middle of the history | Free |
| Tool-result clearing | Replace old tool outputs with a stub | The reasoning and calls | Raw outputs that were already used | Free |
| Summarisation (compaction) | A model summarises older history into a short note | Decisions, state, open issues | Exact wording, details the summary skipped | One extra model call |
| External memory | Facts go to notes or a store, retrieved on demand | Anything written down | Things nobody wrote down | Storage + retrieval |

Real harnesses combine them: clear old tool results first (cheap, rarely harmful), summarise when that is not enough, and keep a set of **pinned** messages that are never removed.

## What must never be dropped

- the system prompt;
- the user's original task and any explicit constraints ("do not touch the public API");
- decisions and their reasons ("we chose approach B because A breaks the migration");
- the current plan and progress;
- unresolved errors.

Pin them explicitly instead of hoping they survive. A common bug is a sliding window that silently drops the first user message — after which the agent continues working diligently on a task it no longer remembers.

## Sliding window with pinned messages

```js
function fitContext(messages, budget, estimate) {
  const fixed = messages.filter((m) => m.role === 'system' || m.pinned);
  let used = fixed.reduce((sum, m) => sum + estimate(m), 0);
  const keep = new Set(fixed);
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (keep.has(m)) continue;
    const cost = estimate(m);
    if (used + cost > budget) break;
    keep.add(m);
    used += cost;
  }
  return messages.filter((m) => keep.has(m));
}
```

The walk goes from the newest message backwards and stops at the first message that does not fit, so the kept tail is contiguous — skipping a big message and keeping an older small one would produce a history with a hole in it. The final `filter` restores the original order.

## Keeping the protocol valid

Truncation must respect the tool-use pairing: a `tool_result` without its `tool_use` (or the reverse) makes the API reject the request. Drop a call and its result together, or replace the result content with a stub like `[output cleared: 12,400 tokens; re-run read_file if needed]` while keeping both blocks.

## Token estimates

Exact counts need the provider's tokenizer or a token-counting endpoint. A harness usually uses a cheap estimate (for example `characters / 4` for English text) with a safety margin, and checks the real `usage` returned by the API to recalibrate. Leave headroom for the model's output: a request that fills the whole window leaves no room for the answer.

## Summarisation done right

A compaction prompt should ask for a structured summary, not a retelling: goal, constraints, decisions with reasons, files changed, current state, next steps, open problems. Keep the most recent messages verbatim after the summary, because the model needs exact recent context to continue. And save the full transcript outside the window — a summary is lossy, and the trace is what you debug with.

## Interview questions

- Compare truncation, sliding window, tool-result clearing and summarisation: what does each lose?
- Which messages would you pin, and why is the first user message the classic casualty?
- Why must truncation remove `tool_use` and `tool_result` blocks together?
- What should a compaction summary contain to be useful for continuing the task?
- How do you estimate tokens cheaply, and how do you keep room for the output?
