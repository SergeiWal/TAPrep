## Two ways to extend Claude

A **skill** adds knowledge or a procedure to the main conversation. A **subagent** is a separate worker with its own context window, system prompt and tool set that returns only a summary. Choosing between them is mostly a question of where the work's context should live.

## Skills

A skill is a directory with a `SKILL.md` file: YAML frontmatter, then markdown instructions. Skills follow the open Agent Skills standard; Claude Code adds invocation control and subagent execution. Custom commands (`.claude/commands/deploy.md`) have been merged into skills: `.claude/skills/deploy/SKILL.md` creates the same `/deploy`, and old command files keep working.

```markdown
---
name: summarize-changes
description: Summarizes uncommitted changes and flags anything risky. Use when the user asks what changed, wants a commit message, or asks to review their diff.
---

## Current changes

!`git diff HEAD`

## Instructions

Summarize the changes above in two or three bullet points, then list any risks.
```

How loading works (progressive disclosure):

- at session start only the **descriptions** are in context, so Claude knows what exists; the combined `description` and `when_to_use` text is truncated at 1,536 characters in that listing, so the key use case goes first;
- the **full body** loads only when the skill is invoked, by Claude or by you as `/skill-name`, and then stays in context;
- supporting files (`reference.md`, `scripts/helper.py`) load or run only when `SKILL.md` points Claude to them; the docs advise keeping `SKILL.md` under 500 lines.

Frontmatter that changes behaviour:

| Field | Effect |
|---|---|
| `disable-model-invocation: true` | Only you can start it; its description is not in context |
| `user-invocable: false` | Hidden from the `/` menu; only Claude invokes it |
| `allowed-tools` | Tools usable without a prompt while the skill is active |
| `context: fork` + `agent` | Runs the skill as a subagent that does not see the conversation |
| `paths` | Globs that activate the skill |

`` !`command` `` runs a shell command **before** Claude sees the skill and replaces the placeholder with its output; `$ARGUMENTS` receives what you typed after the command name. Locations: enterprise (managed), personal `~/.claude/skills/`, project `.claude/skills/`, plugins (namespaced `plugin:skill`). On a name clash enterprise beats personal and personal beats project.

## Subagents

A subagent is a markdown file whose frontmatter configures it and whose body becomes its system prompt:

```markdown
---
name: reviewer
description: Reviews changed files against the spec they were built from. Use after implementing a feature, before opening the PR.
tools: Read, Grep, Glob
model: haiku
---
You're reviewing code you didn't write. Report only gaps that affect correctness. Skip style.
```

- Only `name` and `description` are required. Claude decides to delegate from the task and the `description`; "use proactively" in it encourages delegation. You can also ask by name, @-mention it, or run a whole session as it with `claude --agent reviewer`.
- `tools` is an allowlist (all tools if omitted), `disallowedTools` a denylist; `model` (`sonnet`, `opus`, `haiku`, `inherit`…), `permissionMode`, `maxTurns`, `skills` (preloaded), `mcpServers`, `isolation: worktree` are optional.
- Locations by priority: managed settings, the `--agents` CLI flag, `.claude/agents/`, `~/.claude/agents/`, plugins.
- Built-ins: **Explore** (fast read-only codebase search), **Plan** (research for plan mode), **general-purpose** (all tools).

A subagent starts with a fresh context: its system prompt, the delegation message Claude writes, `CLAUDE.md` (unless omitted) and preloaded skills, but not your conversation history. Only its final summary returns. Subagents can spawn their own subagents up to three levels below the main conversation by default. A **fork** is the exception that inherits the parent conversation instead of starting fresh.

## Which one when

| Need | Use |
|---|---|
| A fact Claude needs in every task | `CLAUDE.md` |
| A procedure you keep pasting, needed sometimes | Skill |
| A procedure only a human should start (deploy) | Skill with `disable-model-invocation: true` |
| Noisy work whose details you don't need (wide search, full test run) | Subagent |
| A reviewer that has not seen how the code was written, limited to reading | Subagent with `tools: Read, Grep, Glob` |
| Independent pieces of work in parallel | Several subagents |

The limit is cost. Each subagent sends its own requests against the same usage, often re-gathers context the main conversation already had, and by default is the same or a smaller model: you get parallelism or fresh eyes, not a smarter answer. Ask for short summaries, and use `model: haiku` for simple jobs.

## Interview questions

- What is in context from a skill before it is invoked, and what loads after?
- When would you set `disable-model-invocation: true`, and when `user-invocable: false`?
- What does a subagent see at startup, and what does the main conversation get back?
- Why does a reviewer subagent with `tools: Read, Grep, Glob` give a stronger guarantee than "do not edit" in a prompt?
- When is a subagent slower or more expensive than doing the work in the main session?
