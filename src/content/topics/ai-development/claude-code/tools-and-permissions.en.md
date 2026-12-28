## Two layers of control

Claude Code separates **what the model tries to do** from **what the harness lets it do**. Your prompt, `CLAUDE.md` and skills shape intent; permission modes, permission rules, hooks and the sandbox are enforced by Claude Code itself, whatever the model decided. The docs say it directly: permission rules are enforced by Claude Code, not by the model, so a line in `CLAUDE.md` cannot grant or revoke access.

## Permission modes

A permission mode is the session's baseline approval behaviour. `Shift+Tab` cycles through the modes in the CLI.

| Mode | Behaviour |
|---|---|
| `default` (Manual) | Asks before most edits, shell commands and network requests |
| `acceptEdits` | Accepts file edits and common filesystem commands (`mkdir`, `mv`, `cp`…) inside the working directories |
| `plan` | Explores (reads, runs exploration commands) and proposes a plan; file-tool edits wait for approval |
| `auto` | No routine prompts; a background classifier reviews actions such as shell commands and network requests |
| `dontAsk` | Denies every call that would prompt; pre-approved tools still run |
| `bypassPermissions` | Skips prompts, apart from actions no mode auto-approves; only for isolated containers or VMs |

Since Claude Code v2.1.283, interactive terminal and VS Code sessions start in `auto`; `claude -p` and the Agent SDK start in `default` unless you set a mode. A few actions are never auto-approved in any mode, for example tools matched by an explicit `ask` rule and `AskUserQuestion`.

## Permission rules

Rules live under `permissions.allow`, `permissions.ask` and `permissions.deny` and have the form `Tool` or `Tool(specifier)`.

```json
{
  "permissions": {
    "allow": ["Bash(npm run *)", "Bash(git commit *)"],
    "ask": ["Bash(git push *)"],
    "deny": ["Read(./.env)", "Read(./secrets/**)", "Bash(aws *)"]
  }
}
```

**Evaluation order is deny → ask → allow, the first match wins, and specificity does not matter.** A broad `Bash(aws *)` deny blocks `aws s3 ls` even if `Bash(aws s3 ls)` is allowed; an allow rule can never carve an exception out of a deny. A bare tool name in `deny` (`"Bash"`) removes the tool from Claude's context entirely; a scoped rule (`Bash(rm *)`) keeps the tool and blocks matching calls.

### Bash rules

- `Bash(npm run build)` matches exactly that command.
- `*` matches any text, spaces included, and can stand anywhere: `Bash(* --version)` matches `node --version`.
- A trailing ` *` that is the rule's only wildcard also matches the bare command: `Bash(ls *)` matches `ls` and `ls -la`, but not `lsof`, because the space is part of the rule. `Bash(ls*)` matches `lsof` too.
- `:*` at the end is the same as ` *`: `Bash(git log:*)` equals `Bash(git log *)`.
- Compound commands are split on `&&`, `||`, `;`, `|`, `|&`, `&` and newlines. Every subcommand must be allowed (by a rule or as a built-in read-only command such as `ls` or `cat`) for the whole command to run without a prompt; a deny or ask rule applies if **any** subcommand matches.
- Deny and ask rules match past leading `VAR=value` assignments; allow rules match past only known-safe variables.

Bash rules match command text, so they are not a security boundary: `Bash(curl *)` in deny does not stop `/usr/bin/curl …` or `sh -c 'curl …'`. For enforcement independent of the text, use the sandbox or a PreToolUse hook.

### File and other rules

`Read` and `Edit` rules use gitignore patterns with four anchors: `//path` (filesystem root), `~/path` (home), `/path` (relative to the settings file's source, **not** the filesystem root) and `path` or `./path` (current directory). `WebFetch(domain:example.com)` gates fetches; `mcp__github__*` covers every tool of the `github` MCP server; `Agent(Explore)` controls subagents.

## Settings layers

| Precedence (high → low) | File |
|---|---|
| Managed policy | admin console, MDM or `managed-settings.json` |
| CLI | `--settings` and other flags |
| Local project | `.claude/settings.local.json` (yours, not committed) |
| Shared project | `.claude/settings.json` (committed) |
| User | `~/.claude/settings.json` |

Most lists, `permissions.allow` included, merge across files instead of overriding. "Yes, and don't ask again" on a Bash prompt saves the rule to `.claude/settings.local.json`. Project `allow` rules wait until each person accepts the workspace trust dialog; project `deny` rules apply at once.

## Sandboxing

The sandbox is OS-level filesystem and network isolation for Bash, separate from rules. It confines what a command can touch even when the command text slipped past every pattern, and it picks up `Read` deny rules and `WebFetch(domain:…)` rules.

## Interview questions

- In what order are allow, ask and deny evaluated, and can a specific allow override a broad deny?
- What is the difference between denying `Bash` and denying `Bash(rm *)`?
- Why does `Bash(ls *)` not match `lsof`, and how are compound commands checked?
- Where does `Read(/secrets/**)` in user settings point, and how do you write an absolute path?
- Why is a Bash deny rule not a security boundary, and what is?
