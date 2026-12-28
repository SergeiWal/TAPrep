## Four reasons a session goes wrong

The Claude Code best-practices page reduces most failed sessions to four causes, and each has its own fix:

| Symptom | Cause | Fix |
|---|---|---|
| Built something different, or rediscovers the same fact every session | Missing information that is not in the repo | A specific prompt, a short `CLAUDE.md` |
| Said "done" when it wasn't | No way to check its own work | Give it a check that returns pass or fail |
| Did something that must never happen, or skipped a mandatory step | A rule left to the model's judgment | Hook, deny rule, managed setting |
| Right result, too many tokens, time or prompts | A default that doesn't fit | Change mode, model, effort, use `/clear` |

## Deterministic vs non-deterministic instructions

Every instruction is either read by the model (prompt, `CLAUDE.md`, skills: Claude decides, usually follows, never guaranteed) or configured in the harness (hooks, deny rules, managed settings: applied every time). Usually let Claude decide; it sees the actual code. Move a rule to the deterministic side only when "almost always" is not good enough, such as "never edit `src/gen/`". If you keep adding emphasis to a `CLAUDE.md` line and it is still missed, it belongs in a hook.

## Tell Claude what it can't see

Write down only what Claude cannot find by reading the repo: a decision from a meeting, a deploy process in someone's head, the environment variable integration tests need. A specific prompt names the file, the symptom and what "fixed" looks like:

> users report login fails after the session times out. look at token refresh in src/auth/, write a failing test that reproduces it, then fix it

When you don't know what you want yet, ask Claude to interview you and write `SPEC.md`, then build from it in a fresh session with a clean context and a written definition of done.

## Explore, plan, implement, verify

For non-trivial changes, separate research from editing. **Plan mode** (`Shift+Tab`, `claude --permission-mode plan`, or `/plan` before one prompt) lets Claude read files and run exploration commands, then present a plan; file-tool edits wait until you approve. At approval you choose how to continue, for example auto mode or approving each edit manually, or "No, keep planning".

Then give Claude a check to run. Without one, "looks done" is all it has, and you become the test suite. In increasing strictness:

1. in the prompt: "run the auth tests after, and keep going until they pass";
2. `/goal all tests in tests/auth pass`: a separate model checks the condition after every turn;
3. a `Stop` hook that exits 2 until the check passes, enforced by the harness;
4. a reviewer that did not write the code, such as `/code-review` or a read-only subagent.

Ask for evidence: the command and its output, not "all tests pass".

## Steer the session

Watch the first minute. `Esc` stops the turn and keeps the work; `/rewind` (or `Esc Esc`) rolls code and conversation back to an earlier prompt; after two failed corrections, `/clear` and write one better prompt instead of a third correction, because the conversation now contains two wrong attempts that Claude keeps re-reading.

## Unattended runs

Before leaving a run alone, answer five questions: does it know what done looks like, can it check its work, what may it touch, what stops it, who signs off the result. `claude -p` runs one prompt and exits:

```bash
claude --bare -p "Migrate $file to the new logger API and commit. Reply OK or FAIL." \
  --allowedTools "Read,Edit,Bash(git add *),Bash(git commit *)" \
  --permission-mode dontAsk \
  --max-turns 20
```

`--bare` skips your hooks, skills, MCP servers and `CLAUDE.md`; `--allowedTools` pre-approves tools; `dontAsk` refuses other calls that would prompt; `--max-turns` (or `--max-budget-usd`) caps the run; `--output-format json` gives one result object.

## The Agent SDK

The **Agent SDK** gives you the same tools, agent loop and context management that power Claude Code as a Python or TypeScript library (`@anthropic-ai/claude-agent-sdk`, `claude-agent-sdk`). It was previously called the Claude Code SDK.

```ts
import { query } from '@anthropic-ai/claude-agent-sdk';

for await (const message of query({
  prompt: 'Review utils.py for bugs that would cause crashes. Fix any issues you find.',
  options: { allowedTools: ['Read', 'Glob'], permissionMode: 'acceptEdits' },
})) {
  if (message.type === 'result') console.log(`Done: ${message.subtype}`);
}
```

`allowedTools` pre-approves tools; to restrict the tool set itself, pass `tools`. Hooks, subagents, MCP servers, sessions and the project's `.claude/` skills and memory are available too.

| You want to | Use |
|---|---|
| Interactive work in a terminal | Claude Code CLI |
| Claude Code's agent inside your own app or CI service | Agent SDK |
| Direct API calls; you write the tool loop (or use the tool runner) | Client SDK |
| An agent hosted by Anthropic | Managed Agents |

## Interview questions

- Which of the four failure causes does a `Stop` hook address, and which does `CLAUDE.md` address?
- When would you move a `CLAUDE.md` rule into a hook or a deny rule?
- What does plan mode allow before approval, and what are the options at approval?
- What do you configure before letting `claude -p` run unattended?
- How does the Agent SDK differ from the Client SDK?
