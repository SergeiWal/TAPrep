## From a pile of records to a knowledge base

An agent that lives for months — a personal assistant, a support agent, a coding agent on one repository — accumulates thousands of notes. How they are organised decides whether retrieval finds the right one. Two methods from personal knowledge management transfer well to agents: Zettelkasten and PARA.

## Zettelkasten: atomic linked notes

Zettelkasten (Niklas Luhmann's "slip box") rests on three principles:

1. **Atomicity** — one note, one idea. "The billing service uses Postgres 15" and "billing migrations run via Flyway" are two notes, not one paragraph.
2. **Stable identifiers** — each note has an id that does not change when the text is edited.
3. **Explicit links** — notes reference each other ("see `billing-db`"), forming a graph instead of a hierarchy.

Why this suits agents:

- An atomic note is easy to **update or supersede**: changing the Postgres version touches one note, not a long document.
- Retrieval returns **small, precise pieces**, so less of the context is spent on irrelevant text.
- Links allow **expansion**: after retrieving a note, the agent can follow its links to related facts — a lightweight version of graph retrieval.

```js
const note = {
  id: 'billing-db',
  text: 'Billing uses Postgres 15 in the billing namespace',
  links: ['billing-migrations', 'postgres-upgrade-2025'],
  tags: ['billing', 'database'],
  source: 'session-2025-03-12',
  version: 3,
};
```

## PARA: organisation by actionability

PARA (Tiago Forte) sorts information by how soon it is needed:

| Category | Meaning | For an agent |
|---|---|---|
| **Projects** | Active work with a goal and an end | The current task: plan, progress, open questions |
| **Areas** | Ongoing responsibilities without an end | Long-term knowledge of the repository, the user, the domain |
| **Resources** | Topics of interest, reference material | Documentation excerpts, examples, playbooks |
| **Archives** | Inactive items from the other three | Finished projects, outdated facts kept for audit |

The value of PARA for an agent is in **retrieval priority and lifecycle**: Projects are loaded first and in full; Areas are retrieved by relevance; Resources only on demand; Archives are excluded from regular retrieval. When a project ends, its notes move to Archives, and the facts worth keeping are promoted to Areas. This is consolidation with a clear trigger.

## Structured fields or free text?

| | Structured (fields, JSON) | Free text |
|---|---|---|
| Updating one fact | Precise: replace one field | Rewrite or append to a paragraph |
| Filtering | By key, date, project, type | Only by search |
| Versioning | Natural: field + version | Hard: what exactly changed? |
| Expressiveness | Limited by the schema | Any nuance |
| Retrieval by meaning | Needs a text field anyway | Works directly with embeddings |

In practice a hybrid works: structured metadata (id, subject, kind, version, source, createdAt, expiresAt, links) plus a short free-text body. Metadata gives filtering, superseding and audit; text gives semantic search.

## A memory for an agent that lives for months

Putting it together:

- **Write**: at session end and on corrections, as atomic notes with a subject key; update an existing note instead of creating a twin.
- **Organise**: PARA category as a field; active project notes separate from long-term knowledge.
- **Retrieve**: project notes in full; area notes by relevance with recency and importance; follow links one hop when the task needs context.
- **Maintain**: periodic consolidation; superseding by version; TTL for temporary facts; archiving of finished projects.
- **Version**: every change creates a new version with the source; history stays queryable.
- **Protect**: memory written only from trusted channels; procedural notes changed deliberately, never as a side effect.

Claude Code is a concrete example of file-based agent memory organised by scope. `CLAUDE.md` files above the working directory load at launch, files in subdirectories load on demand when Claude works there, and `.claude/rules/` files can be scoped to paths — procedural memory loaded only where it applies. Separately, auto memory holds notes Claude writes itself from corrections and preferences; the first 200 lines or 25KB of its `MEMORY.md` index load into each session.

## Interview questions

- What makes a note "atomic", and why does atomicity help retrieval and updates?
- How would you apply PARA categories to an agent's memory?
- When would you choose structured records over free text?
- Design memory for a support agent that works with the same customers for a year.
- How do links between notes change retrieval?
