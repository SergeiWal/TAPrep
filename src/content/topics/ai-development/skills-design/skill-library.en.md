## When a handful becomes a library

Five skills fit in anyone's head. Fifty do not: descriptions start to overlap, two skills give opposite advice, nobody knows who owns a broken one, and a rename silently breaks a workflow. A skill library needs the same things a code library needs — structure, naming, ownership, composition rules and versioning.

## Structure

Organise by **domain and scope**, and keep each skill self-contained:

```
skills/
  backend/
    db-migrations/          SKILL.md, scripts/check_migration.py
    api-errors/             SKILL.md, reference/error-codes.md
  frontend/
    component-tests/        SKILL.md, templates/
  shared/
    commit-messages/        SKILL.md
    code-review/            SKILL.md, reference/checklist.md
```

Useful conventions:

- **Scope levels.** Claude Code, for example, loads skills from enterprise, personal (`~/.claude/skills/`), project (`.claude/skills/`), nested subdirectories and plugins. On a name collision enterprise overrides personal and personal overrides project, while plugin skills are namespaced (`/plugin-name:skill-name`) and nested ones get a path prefix (`/apps/web:deploy`). Decide deliberately which level a skill belongs to.
- **Naming.** A consistent pattern — the best-practices guide suggests gerunds (`processing-pdfs`) or noun phrases (`pdf-processing`). Avoid vague names (`helper`, `utils`) and overly generic ones (`documents`).
- **One responsibility per skill.** A skill that "does backend" will trigger everywhere. Split by task.
- **An index.** A generated catalogue (name, description, owner, last change) lets humans spot overlaps the model would trip over.

## Ownership

Every skill has an owner who reviews changes to it, keeps its evals green and decides deprecation. Without an owner a skill decays: it references removed scripts, describes old APIs and keeps triggering. A `CODEOWNERS`-style file or a field in the skill's metadata works.

## Composing several active skills

Real tasks activate several skills at once ("write a migration and a commit message"). Conflicts appear when two skills give contradictory instructions or both claim the same situation.

| Problem | Prevention |
|---|---|
| Two skills claim the same trigger | Sharpen descriptions with explicit boundaries ("NOT for…"), or merge them |
| Contradictory rules (tabs vs spaces) | Move shared rules into one place (a base skill or project instructions) and reference it, do not copy |
| One skill overrides global behaviour | A skill's instructions apply to its task only; global policy lives in the system prompt or project rules |
| Too many skills active at once | Cap the active set; prefer the most specific skill |
| Hidden dependency | Declare it; a skill must work when loaded alone |

A routing layer can enforce part of this mechanically — for example a `conflicts` list in metadata so that two mutually exclusive skills are never both active, and a precedence rule (explicit invocation beats inferred, specific beats general).

## Versioning without breaking users

A skill's public surface is its **name**, its **trigger behaviour** (the description) and the **contract of its outputs** (file formats, commands it runs). Changes to any of them can break someone.

- **Additive changes** (new reference file, clearer wording) are safe; still run the trigger and behaviour evals.
- **Description changes** shift routing; run trigger evals over should-trigger and should-not-trigger queries before merging.
- **Renames**: keep the old name as a thin alias pointing to the new skill for a deprecation period, update references, then remove it.
- **Breaking behaviour** (new output format): publish as a new skill or major version, migrate callers, and retire the old one on a date.
- **Pinning**: where the platform supports skill versions (the Claude API stores versions of uploaded skills), production agents should pin a version and upgrade deliberately; filesystem skills are versioned by the repository commit.

```js
// A tiny guard in CI: every skill has an owner, a valid name and a "Use when" clause.
function lintSkill(meta) {
  const problems = [];
  if (!/^[a-z0-9-]{1,64}$/.test(meta.name)) problems.push('name');
  if (!meta.owner) problems.push('owner');
  if (!/use when/i.test(meta.description)) problems.push('description lacks a trigger');
  return problems;
}
```

## Interview questions

- How would you structure a library of 50+ skills for several teams?
- Two skills both trigger on "write tests". How do you resolve it?
- What is the public surface of a skill, and which changes to it are breaking?
- How do you rename a widely used skill without breaking workflows?
- What should CI check for every skill?
