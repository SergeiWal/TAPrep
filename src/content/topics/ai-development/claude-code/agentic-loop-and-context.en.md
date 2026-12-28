## The agentic loop

Claude Code is an **agentic harness**: the layer around the Claude model that supplies tools, permission gating, memory loading and the loop that chains actions together. The model reasons; the harness acts on its tool calls and feeds the results back.

Every task runs through three phases that blend into each other: **gather context → take action → verify results**, repeated until the task is done. "Fix the failing tests" typically looks like this:

1. run the test suite and read the failure;
2. search for the relevant source files and read them;
3. edit the code;
4. run the tests again to check the fix.

Each tool result informs the next step. You are part of the loop too: `Esc` stops the current turn and keeps everything so far, and a message typed while Claude works is queued and read as soon as the running tool calls finish.

The built-in tools fall into five groups: file operations, search, execution (shell, git, tests), web (search and fetch) and code intelligence. On top of that sit the orchestration tools: spawning subagents, asking you questions.

## What fills the context window

The context window is the session's working memory. It holds:

- the system prompt and Claude Code's own instructions;
- `CLAUDE.md` files and auto memory;
- the list of available skills (descriptions only) and loaded skill bodies;
- conversation history, file contents and command output.

`/context` shows what uses space. MCP tool definitions are deferred by default: only tool names and server instructions take space until Claude actually uses a tool (MCP Tool Search).

## CLAUDE.md: instructions that persist

`CLAUDE.md` is a markdown file of instructions you write; it is loaded at the start of every session. Locations:

| Scope | Path | Who sees it |
|---|---|---|
| Managed policy | OS-level managed path | Everyone in the organization |
| Project | `./CLAUDE.md` or `./.claude/CLAUDE.md` | The team (committed) |
| Local | `./CLAUDE.local.md` | Only you (gitignored) |
| User | `~/.claude/CLAUDE.md` | You, in every project |

Files do not override each other: all discovered files are **concatenated**, from the broadest scope down to the working directory, so the instructions closest to where you started are read last. Files in the directories above the working directory load at launch; a `CLAUDE.md` in a subdirectory loads on demand, when Claude reads or edits a file there.

Useful mechanics:

- `@path/to/file` imports another file; relative paths resolve from the importing file, with at most four hops of nested imports;
- `.claude/rules/*.md` split instructions by topic, and a rule with `paths:` frontmatter loads only when Claude works with matching files;
- the docs recommend keeping each `CLAUDE.md` under 200 lines: every line costs attention on every task;
- `/init` generates a starter file from the codebase.

**Auto memory** is the counterpart Claude writes itself from your corrections, stored per repository under `~/.claude/projects/`; the first 200 lines or 25KB of `MEMORY.md` load at session start.

## Compaction, /clear and sessions

When the conversation approaches the auto-compact window, Claude Code **compacts** it into a summary. The summary keeps your requests and key code, but detailed instructions given early in the conversation may be lost. Project-root `CLAUDE.md` survives compaction and is re-read from disk, so a rule that must persist belongs there, not in chat. You can steer the summary with `/compact focus on the API changes` or a "Compact Instructions" section in `CLAUDE.md`.

```text
/clear                     # new session for an unrelated task
/compact keep the test commands and the API changes
/context                   # what is using space
```

Sessions are independent: a new one starts with a fresh context window. `claude --continue` / `--resume` reopen a session under the same id; `--fork-session` copies the history into a new id. Every prompt creates a **checkpoint** of the files Claude edits; `Esc Esc` or `/rewind` restores code, conversation or both. Checkpoints do not cover changes made by Bash commands or remote side effects (databases, deploys).

## Subagents for context isolation

A subagent runs in its own context window and returns only a summary, so a wide search or a full test log stays out of the main conversation. The current docs are explicit that with 1M-token windows and automatic compaction, running out of context is rare: subagents are worth it for parallel work, noisy output and an independent reviewer, but each costs extra tokens and gives no smarter answer than the main model. `/clear` between unrelated tasks still helps, because every request re-sends the whole conversation and a focused context answers better and costs less.

## Interview questions

- Name the three phases of the agentic loop and give an example of a task that needs only one of them.
- How are several `CLAUDE.md` files combined, and in what order?
- What survives compaction, what may not, and where should a must-follow rule live?
- Why does the docs' advice no longer treat the context window as the main constraint, and why is `/clear` still useful?
- What do checkpoints restore, and what can they never undo?
