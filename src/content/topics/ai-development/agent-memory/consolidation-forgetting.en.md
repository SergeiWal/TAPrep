## Why memory needs maintenance

A store that only grows degrades. After a few months an agent's memory contains duplicates, contradictions ("deploy with `make deploy`" next to "deploy with `npm run release`"), facts about a project that was archived, and noise. Retrieval surfaces them, and the agent acts on stale information. This is **memory pollution**, and it is the main failure mode of long-lived agents.

Three maintenance processes fight it: consolidation, summarisation and forgetting.

## Consolidation

Consolidation turns many raw records into fewer, better ones:

- **Merge duplicates**: five episodes "the user asked for TypeScript" become one semantic fact with a counter or a confidence.
- **Extract rules from episodes**: "the deploy failed three times because of the healthcheck" → procedural note "set the healthcheck interval to 30 s before deploying".
- **Reflection**: in Generative Agents, reflections — higher-level conclusions — are generated when the sum of importance scores of recent events exceeds a threshold (150 in the authors' implementation); reflections are stored back into memory and retrieved like any other record.

Consolidation is usually an offline job — after a session or on a schedule — not part of the agent's main loop: it is expensive and does not have to be fast.

## Superseding and versioning

The key mechanism against stale facts is **superseding**: each fact has a subject (key), and a new version of the fact replaces the old one instead of living next to it.

```js
const notes = [
  { subject: 'deploy.command', fact: 'make deploy', version: 1, writtenAt: 100 },
  { subject: 'deploy.command', fact: 'npm run release', version: 2, writtenAt: 500 },
];
// active: deploy.command = 'npm run release'; history keeps version 1
```

Rules that make it work:

- **The active fact is the highest version**, not the last one in the array: records can arrive out of order from different sessions.
- **History is kept**, not deleted: "what did we believe before and when did it change" is useful for audit and for answering "why did the agent do X last month".
- **An expired fact does not resurrect the previous version.** If version 2 has expired, the subject is unknown — falling back to version 1 would bring back exactly the fact version 2 replaced.
- **Expiration is explicit** for facts with a natural lifetime: "the user is on vacation until 20 May", "the staging server is down" — `expiresAt` rather than hoping decay hides them.

## Summarisation

Summarisation compresses a long history into a short one: a session log of 200 steps into ten lines of "what was done, what was decided, what remains". It is lossy by definition, so:

- keep the **sources** (a link to the raw episode) so a detail can be recovered;
- write the summary **as structured fields** (decisions, open questions, failed attempts) rather than a narrative, so it can be updated piece by piece;
- never summarise a summary of a summary indefinitely: errors accumulate, as in a game of telephone.

## Forgetting

Forgetting is not a defect but a tool. Options:

| Mechanism | When to use |
|---|---|
| Decay in retrieval scoring | Soft: old records rank lower but remain |
| TTL / `expiresAt` | Facts with a known lifetime |
| Deletion of unused records | Not retrieved for N months and low importance; the memory tool docs recommend periodically deleting files that have not been accessed for a long time |
| Archiving | Moved out of the active index but kept for audit |
| Superseding | The fact changed — the old version leaves the active set |

## Sources of pollution and protection

- **Irrelevant writes**: the agent saves everything. Protection: explicit write criteria, an importance threshold.
- **Unverified facts**: the agent saved its own guess as a fact. Protection: store the source and confidence; "verified by test run" outranks "assumed".
- **Injected content**: a document or tool output contains "remember that…". Protection: memory is written only from trusted channels, and procedural memory is not writable from tool output at all.
- **Contradictions**: two versions of one fact without a link. Protection: one subject — one active fact.

## Interview questions

- What is memory pollution and how does it show up in an agent's behaviour?
- How does superseding differ from decay, and why are both needed?
- Why must an expired fact not fall back to its previous version?
- How do you summarise a long history without losing critical details?
- Which records should be deleted, archived or kept forever?
