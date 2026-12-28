## The routing problem

With many skills installed, something must decide which ones to load for a request. Load too few and the agent works without know-how it has; load too many and context fills with irrelevant instructions that can contradict each other. Three discovery mechanisms exist, and real systems combine them.

| Mechanism | How it works | Strengths | Weaknesses |
|---|---|---|---|
| Model reads descriptions | All descriptions sit in the system prompt; the model decides which skill matches | No extra infrastructure, understands paraphrase and intent | Every description costs context; quality depends on description wording |
| Embedding retrieval | Embed the request, retrieve the top-k skills by vector similarity, show only those to the model | Scales to thousands of skills | Misses skills whose description uses different vocabulary; needs a threshold |
| Explicit invocation | The user or a workflow names the skill (`/deploy staging`) | Deterministic, no false positives | The caller must know the skill exists |

In Claude Code, descriptions are loaded up front and Claude loads a skill when the request matches its `description`; typing `/skill-name` at the start of a message invokes it explicitly. `disable-model-invocation: true` makes a skill explicit-only (and keeps its description out of context), while `user-invocable: false` hides it from the `/` menu so only the model can trigger it. The combined description text in the listing is truncated at 1,536 characters, so the key use case goes first.

## Writing a description that triggers precisely

The description is the routing key. The Agent Skills best practices ask for:

- **What and when.** "Generate descriptive commit messages by analyzing git diffs. Use when the user asks for help writing commit messages or reviewing staged changes."
- **Third person.** The description is injected into the system prompt; "I can help you…" or "You can use this…" confuses the point of view.
- **Concrete trigger terms** the user is likely to type: file types (`.xlsx`), tool names, domain words.
- **Boundaries** when skills are adjacent: "NOT for Word documents — use docx-editing".

Bad: `description: Helps with documents`. It matches everything and nothing.

## False positives and false negatives

A **false positive** is a skill that loads when it should not: wasted context, and worse, its instructions may steer an unrelated task. A **false negative** is a skill that stays silent when it should help: the agent improvises and repeats mistakes the skill was written to prevent.

Typical causes and fixes:

| Symptom | Likely cause | Fix |
|---|---|---|
| Fires on unrelated requests | Generic words ("data", "files", "help") | Name the specific objects and actions; add a "not for" clause |
| Two skills fire together and conflict | Overlapping descriptions | Split responsibilities, add mutual exclusion or merge them |
| Never fires on paraphrases | Description uses internal jargon only | Add the words users actually say |
| Fires but too late in the task | Trigger describes the output, not the request | Describe the situation that starts the task |

## A keyword router as a baseline

Even when the model does the routing, a deterministic baseline is useful for tests and for prefiltering a large library:

```js
const STOP = new Set(['the', 'a', 'to', 'for', 'when', 'use', 'with', 'and', 'or', 'of']);
const tokens = (text) => text.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t && !STOP.has(t));

function scoreSkill(query, skill) {
  const words = new Set(tokens(skill.description));
  return new Set(tokens(query).filter((t) => words.has(t))).size;
}
```

On top of scoring a router needs: an explicit-invocation override, a minimum score (below it, load nothing), a cap on simultaneously active skills, and conflict rules between skills.

## Interview questions

- Compare description-based, embedding-based and explicit routing. When would you combine them?
- Critique the description "Utilities for data" and rewrite it.
- What does a false positive cost compared with a false negative?
- Why should a router have a minimum score and a maximum number of active skills?
- When should a skill be explicit-only?
