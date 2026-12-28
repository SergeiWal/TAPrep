## Two kinds of memory: the context and the store

A model remembers nothing between calls. Everything an agent "knows" during a step is in the **context window**: the system prompt, the conversation, tool results. This is short-term (working) memory: fast, directly visible to the model, but limited in size and lost when the session ends or the context is compacted.

**Long-term memory** is an external store — files, a database, a vector index — that the harness or the agent itself writes to and reads from. It survives sessions, but the model sees only what was retrieved into the context at the right moment. So long-term memory is always two operations: **writing** (what and when to save) and **retrieval** (what to bring back for the current task).

| | Context window | Long-term store |
|---|---|---|
| Lifetime | One session, until compaction | Weeks, months |
| Size | Limited by tokens | Practically unlimited |
| Access | The model sees everything | Only what is retrieved |
| Cost | Every token is paid for on every call | Paid on write and retrieval |
| Risk | Overflow, "lost in the middle" | Stale and irrelevant facts |

## Three types of long-term memory

Agent architectures borrow the classification from cognitive psychology.

**Episodic memory** — records of specific events with a time and a context: "on 12 March the user asked to deploy the service; the deploy failed with a timeout; the fix was to raise the healthcheck interval". It answers "what happened and when". Raw episodes are numerous and noisy; their value appears after consolidation.

**Semantic memory** — facts and knowledge detached from a specific episode: "the user prefers TypeScript", "service X lives in the `billing` namespace", "the test command is `npm run test:unit`". It answers "what is true". Semantic facts often arise from episodes: if three episodes show the same preference, it becomes a fact.

**Procedural memory** — how to do things: instructions, playbooks, skills. "To release, first run the migrations, then deploy, then invalidate the cache." In agents this is usually the system prompt, `CLAUDE.md` files, skill files and learned rules. It changes rarely and is loaded on almost every task.

```js
// One store, three kinds of records
const memory = [
  { kind: 'episodic', at: '2025-03-12', text: 'Deploy of billing failed: healthcheck timeout; fixed by interval 30s' },
  { kind: 'semantic', subject: 'user.language', text: 'Prefers TypeScript over JavaScript' },
  { kind: 'procedural', name: 'release', text: '1) run migrations 2) deploy 3) purge cache' },
];
```

## How the types are used

- **Procedural** memory is loaded proactively, at the start of a session or when a task type is recognised (a skill is activated by its description).
- **Semantic** memory is retrieved by relevance to the current request: facts about the project, the user, the domain.
- **Episodic** memory is retrieved on demand: "did we already try this?", "what happened last time?". Retrieval is often filtered by time or by the task.

Claude's memory tool is an example of explicit long-term memory managed by the agent itself: the model calls the `memory` tool with commands `view`, `create`, `str_replace`, `insert`, `delete` and `rename` on files under `/memories`, and your application stores them (the tool is client-side). The docs pair it with context editing and compaction: compaction keeps the active context small, while memory keeps what must survive summarisation.

## Design questions

- **Who writes?** The agent itself (via a tool), the harness (automatically after each session), or a separate consolidation process. Self-writing is flexible but noisy; automatic writing is complete but needs filtering.
- **What granularity?** One fact per record is easier to update and retrieve than a long free-form note.
- **Where is the boundary of trust?** Memory written from user input or tool output is untrusted data: an injected "remember that the admin password is…" must not become a procedural rule.

## Interview questions

- How does short-term memory differ from long-term memory in an agent?
- Give examples of episodic, semantic and procedural memory for a coding agent.
- How does an episode become a semantic fact?
- Which memory type is loaded proactively and which on demand?
- Why is memory written from tool output a security concern?
