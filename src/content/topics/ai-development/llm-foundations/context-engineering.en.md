## From prompt engineering to context engineering

Prompt engineering is about writing one good instruction. An agent, however, runs for many turns: every step adds tool results, file contents and its own reasoning to the window. **Context engineering** is the discipline of deciding which tokens are in the window at each step. Anthropic's guiding principle is to find the smallest set of high-signal tokens that maximises the chance of the desired outcome.

The reason is mechanical. A transformer attends from every token to every other token, so the model has a finite *attention budget*. As the window grows, recall of any particular fact degrades — an effect called **context rot**. A larger window raises the ceiling but does not remove the decline: 200 pages of loosely relevant logs make the one important line harder to use.

## What goes into the window

| Component | Good practice | Typical failure |
|---|---|---|
| System prompt | Clear, direct language at the right altitude | Hard-coded if/else rules or vague slogans |
| Tools | Few, clearly scoped, token-efficient results | Overlapping tools; the model cannot choose |
| Examples | A small set of diverse, canonical examples | A long list of edge-case rules |
| Data | Loaded when needed, by reference | Everything preloaded "just in case" |
| History | Compacted, stale tool output cleared | Raw transcript of 300 steps |

### The right altitude

A system prompt fails in two opposite ways. Too low: brittle hard-coded logic ("if the user says X, answer Y") that breaks on the first unforeseen case. Too high: vague guidance ("be helpful and careful") that assumes context the model does not have. The right altitude names the goal, the constraints and the heuristics, and leaves the model room to apply them. Start with a minimal prompt on the best model, then add instructions only for failures you actually observed.

Structure helps the model find things. Separate sections with Markdown headings or XML tags (`<background>`, `<instructions>`, `<examples>`), so that instructions and data do not blur together.

## Preloading vs just-in-time retrieval

A RAG-style system **preloads**: it retrieves documents before the call and pastes them into the prompt. An agent can instead keep **lightweight references** — file paths, URLs, query names — and load the content at runtime with tools, the way a person uses a file system rather than memorising it. Just-in-time retrieval keeps the window clean and lets the agent discover what matters step by step (file names, folder structure and timestamps are themselves signals), but it is slower and needs good tools and heuristics. Many production agents use a hybrid: a small amount of always-relevant context (for example a project instructions file) is preloaded, the rest is explored on demand.

```js
// Preloading: all 40 files are in context whether needed or not.
const prompt = files.map((f) => `<file path="${f.path}">${f.text}</file>`).join('\n');

// Just-in-time: the model sees the index and asks for what it needs.
const index = files.map((f) => `${f.path} (${f.lines} lines)`).join('\n');
const tools = [{ name: 'read_file', description: 'Read one file by its path from the index.' }];
```

## Long-horizon techniques

When a task outlives one window, three techniques keep it going:

- **Compaction** — when the window nears its limit, summarise the history (decisions, open bugs, current plan) and restart with the summary. The lightest form is *tool result clearing*: once a tool result has been used, its raw content is no longer needed deep in the history.
- **Structured note-taking** — the agent writes notes to persistent storage outside the window (a `NOTES.md`, a to-do list, a progress file) and reads them back later. It survives compaction and restarts.
- **Sub-agents** — a specialised agent explores in its own clean window and returns only a condensed summary (often 1–2 thousand tokens) to the lead agent, which never sees the noisy details.

The choice depends on the task: compaction fits long back-and-forth conversations, note-taking fits iterative work with milestones, sub-agents fit broad research where parallel exploration pays off.

## Interview questions

- What is context rot, and why does a bigger window not solve it?
- Give an example of a system prompt that is too low-altitude and one that is too high-altitude.
- When is just-in-time retrieval better than preloading, and what does it cost?
- Compare compaction, structured notes and sub-agents: which would you use for a multi-hour refactoring?
- Why are a few canonical examples better than a long list of edge-case rules?
