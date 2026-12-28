## The improvement loop

A self-improving agent system is not an agent that "gets smarter" by itself. It is an engineering loop around the agent, where every change is justified by evidence:

1. **Failure** — a run fails in production or in an eval: wrong answer, a loop, a user complaint.
2. **Trace** — the full record: inputs, prompts, every model output, tool calls with arguments and results, timings. Without traces you can only guess.
3. **Root-cause analysis** — find the *first* step where the run went wrong, not the step where it visibly crashed. Classify it: missing context, a misleading tool description, a skill that did not trigger, a model reasoning error, a flaky tool.
4. **Proposed change** — the smallest change that addresses the cause: a sentence in a skill, a sharper tool description, a new validation step. A model can draft it from the trace, but it is a proposal, not a deployment.
5. **Test** — add the failure as a new eval case, then run the change against the full suite and a holdout set, and compare with the current version case by case.
6. **Ship or reject** — accept only if the new case passes, the overall rate improves by more than noise, and nothing important regresses.

## Proving the gain is real

An average going up is not proof. Check:

- **Per-case diff.** List cases that flipped from pass to fail (regressions) and from fail to pass (fixes). Five fixes and four regressions is churn, not progress.
- **Critical cases.** Some cases matter more (security, money, data loss). A single regression there blocks the release whatever the average says.
- **Holdout.** The failing case you just fixed is now in the training material of your change. The claim "it generalises" needs cases the change was not designed against.
- **Noise.** LLM runs are stochastic. Run each case several times or at temperature 0, and require a minimum gain larger than the run-to-run spread.
- **Same denominator.** Compare on the same fixed set of case ids. A candidate run that silently skipped cases must not look better.

```js
const verdict = compareRuns(baseline, candidate, { minGain: 0.02 });
// { baselineRate, candidateRate, gain, regressions, fixes, accepted, reason }
if (!verdict.accepted) console.log(verdict.reason, verdict.regressions);
```

## Online and offline improvement

| | Online (in-session) | Offline (between releases) |
|---|---|---|
| What changes | The context: reflections, retrieved lessons, retries with feedback | Prompts, skills, tool descriptions, routing, sometimes the model |
| Speed | Immediate | Hours to days |
| Scope | One user, one task | Everyone |
| Risk | Bounded to the session; may waste budget | A bad change hits all traffic |
| Control | Step and cost caps | Eval suite, holdout, review, staged rollout |

Online improvement helps the current task; offline improvement helps all future tasks. Lessons discovered online are good candidates for offline changes, but only after they pass the same evaluation as any other change.

## Continuous evaluation

Treat agent behaviour like code behaviour: it needs **regression tests**.

- Every fixed production failure becomes an eval case, labelled with what "correct" means.
- The suite runs on every change to prompts, skills, tools or model version, in CI.
- Cases are tagged (domain, criticality, skill) so a report shows where a change helped or hurt.
- Grading uses the strongest check available: exact checks and executed tests first, a calibrated LLM judge only for the rest.
- Production keeps sampling: a share of real traffic is graded offline, so drift appears before users complain.

Typical traps: an eval suite that only contains cases the current prompt already passes (it measures nothing), tests that check the wording rather than the behaviour, and evals that are never re-run after the model is upgraded.

## Interview questions

- Walk through the path from a production failure to a shipped prompt change. Where do people usually cut corners?
- Why look at per-case flips instead of the average pass rate?
- How do you make sure a fix generalises and was not tailored to the one failing trace?
- Compare online and offline improvement: what each can change and how each is controlled.
- What belongs in a regression suite for agent behaviour, and when does it run?
