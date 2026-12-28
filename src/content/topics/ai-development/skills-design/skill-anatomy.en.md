## A skill is a module of know-how

A **skill** packages procedural knowledge for an agent: instructions, metadata and optional resources (scripts, templates, reference files) that the agent loads when a task needs them. Where a prompt is a one-off instruction, a skill is reusable and lives on the filesystem, like an onboarding guide for a new team member.

In Anthropic's Agent Skills format a skill is a directory with a `SKILL.md` file:

```markdown
---
name: pdf-processing
description: Extract text and tables from PDF files, fill forms, merge documents. Use when working with PDF files or when the user mentions PDFs, forms, or document extraction.
---

# PDF processing

## Quick start
Run `python scripts/extract.py input.pdf` and read its JSON output.

For form filling, see [FORMS.md](FORMS.md).
```

Required frontmatter fields are `name` and `description`. In the Agent Skills docs `name` is at most 64 characters of lowercase letters, digits and hyphens, with no XML tags and no reserved words (`anthropic`, `claude`); `description` is non-empty, at most 1,024 characters, no XML tags, and must say both **what** the skill does and **when** to use it. Claude Code accepts extra fields such as `allowed-tools`, `disable-model-invocation`, `user-invocable` and `context: fork`.

## Progressive disclosure

The key design principle is that a skill enters the context in stages:

| Level | When it loads | Cost (Agent Skills docs) | Content |
|---|---|---|---|
| 1. Metadata | Always, at startup | ~100 tokens per skill | `name` + `description` in the system prompt |
| 2. Instructions | When the skill triggers | under 5k tokens recommended | `SKILL.md` body |
| 3. Resources | Only when referenced | Nothing until read | extra `.md` files, data; scripts are *executed*, only their output enters context |

This is why an agent can have dozens or hundreds of skills installed: until a skill triggers, only its description is paid for. It also explains the authoring rules: keep the `SKILL.md` body under about 500 lines, move detail into reference files, and link those files **one level deep** from `SKILL.md`, because nested references may be only partially read.

## Bundled scripts

A script turns a fragile, repeatable operation into a deterministic one. Instead of asking the model to write validation code each time, the skill ships `scripts/validate.py` and says "run it". The code never enters the context, only its output does, which saves tokens and removes variance. The instructions should make intent explicit: "run `analyze.py`" (execute) versus "see `analyze.py` for the algorithm" (read).

## Isolation

A skill should be self-contained:

- It names its own dependencies and does not assume another skill is loaded.
- It does not override global behaviour ("always answer in French") outside its task.
- Its side effects are bounded: in Claude Code, `allowed-tools` lists the tools it may use without asking, and `context: fork` runs it in a separate subagent context so its exploration does not flood the main conversation.
- Its references use paths relative to the skill directory.

Skills are also a **security boundary**: a skill can direct the agent to run code, so the docs treat installing one like installing software — use trusted sources and audit bundled scripts.

## Versions

A skill changes over time, and its users (people and other skills) depend on its name and behaviour. Treat the skill directory like a package:

- Keep it in version control; on the Claude API, uploaded custom skills are versioned (the Skills API exposes `/v1/skills/{skill_id}/versions/{version}`).
- Changing the description changes **when it triggers** — that is a behavioural change, not a cosmetic one.
- Renaming breaks explicit invocations (`/old-name`) and references from other skills; keep an alias or a deprecation note for a while.
- Put "old patterns" in a collapsed section rather than time-sensitive text like "before August use X".

## Interview questions

- What are the three levels of progressive disclosure, and what does each cost in context?
- Why should scripts be executed rather than read, and when would you ask the model to read one?
- What makes a skill isolated, and what breaks isolation?
- Why is editing a skill description a behavioural change?
- What security checks would you run before installing a third-party skill?
