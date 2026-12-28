## What there is to test

A skill can fail in two independent ways, and each needs its own test:

1. **Triggering** — does it load for the requests it is meant for, and stay out of the others?
2. **Behaviour** — once loaded, does the agent do the task correctly and follow the skill's rules?

A third concern is **regression**: a change to this skill, another skill, the model or the harness must not break either of the above.

The Agent Skills best practices put evaluation first: run the agent on representative tasks *without* the skill, write down the failures, build at least three evaluation scenarios that capture them, measure the baseline, then write the minimum instructions that fix the gaps — and test with every model you plan to use, since a skill that is enough for a large model may be too thin for a small one.

## Trigger evals

A trigger eval is a labelled list of queries:

```js
const cases = [
  { query: 'Write a commit message for my staged changes', shouldTrigger: true },
  { query: 'Summarise what changed in this diff for the release notes', shouldTrigger: true },
  { query: 'Explain what git rebase does', shouldTrigger: false },
  { query: 'Write a docstring for this function', shouldTrigger: false },
];
```

Good sets contain **near misses** — queries that share words with the skill but should not trigger it ("explain git rebase" for a commit-message skill). Without them, a description that fires on any mention of git looks perfect.

From the results you compute, for this skill:

| Metric | Formula | Meaning |
|---|---|---|
| Precision | TP / (TP + FP) | Of the times it fired, how often it should have |
| Recall | TP / (TP + FN) | Of the times it should have fired, how often it did |
| False positives | queries with FP | What to exclude in the description |
| False negatives | queries with FN | Which phrasings to add |

Precision and recall pull against each other: adding trigger words raises recall and usually lowers precision. Look at the lists, not just the numbers — they tell you which sentence of the description to change. When a metric's denominator is zero (the skill never fired, or no case should fire it), report it as undefined rather than 0 or 1.

## Behaviour evals in isolation

To test behaviour, load **only** the skill under test (plus the minimal tools it needs) in a fresh context, so other skills cannot mask or cause failures. Each scenario has an input, fixture files and expected behaviour:

```json
{
  "skills": ["pdf-processing"],
  "query": "Extract all text from this PDF and save it to output.txt",
  "files": ["test-files/document.pdf"],
  "expected_behavior": [
    "Reads the PDF with a suitable library or tool",
    "Extracts text from every page",
    "Writes output.txt"
  ]
}
```

Grade with the strongest available check: the file exists and matches, the script exit code, the bundled validator; use a calibrated LLM judge only for qualities code cannot check. Also watch **how** the agent navigates the skill: files it never opens may be unnecessary or poorly signposted; a file it re-reads every time may belong in `SKILL.md`.

Isolation has limits: the final check is the skill **together** with its usual neighbours, because conflicts only appear in combination. Keep a small set of multi-skill scenarios.

## Regression

- Store trigger and behaviour evals next to the skill and run them in CI on any change to the skill, to other skills' descriptions (they compete for the same requests) and to the model version.
- Add every real failure — a missed trigger reported by a user, a wrong output — as a new case.
- Compare per case with the previous version; a description edit that fixes one false negative and creates three false positives is a regression.

## Interview questions

- What is the difference between a trigger eval and a behaviour eval, and why do you need both?
- Why must a trigger eval include near-miss queries?
- How do precision and recall of a skill trade off when you edit its description?
- Why test a skill in isolation, and what does isolation miss?
- Which changes outside a skill should re-run its evals?
