## Hooks: deterministic control

A **hook** is a handler that Claude Code runs automatically at a fixed point of its lifecycle: before a tool runs, after a file edit, when Claude tries to stop, when a session starts. The model does not decide whether a hook fires, so a hook is the place for a rule that must hold every time. A `CLAUDE.md` line is a guideline Claude may judge inapplicable; a hook is enforced by the harness.

Common events:

| Event | When | Typical use |
|---|---|---|
| `SessionStart` | session begins or resumes | inject context (branch, ticket) |
| `UserPromptSubmit` | before Claude processes a prompt | add context, block a prompt |
| `PreToolUse` | before a tool call | block, force a prompt, rewrite input |
| `PostToolUse` | after a tool call succeeds | run a formatter, annotate the result |
| `Stop` | Claude tries to end its turn | send it back until a check passes |
| `PreCompact` | before compaction | save state |

Configuration has three levels: event → matcher group → handlers.

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          { "type": "command", "command": "f=$(jq -r '.tool_input.file_path') && npx prettier --write \"$f\"" }
        ]
      }
    ]
  }
}
```

The matcher tests `tool_name` for tool events: `"*"` or empty matches everything, `Edit|Write` is an exact list, and anything with other characters is an unanchored regex (`mcp__memory__.*`). Handler types are `command`, `http`, `mcp_tool`, `prompt` and `agent`; the last two ask another model, so they are not deterministic.

### Input and output

The hook receives JSON on stdin: common fields (`session_id`, `transcript_path`, `cwd`, `permission_mode`, `hook_event_name`) plus event fields; for `PreToolUse` that is `tool_name`, `tool_input` and `tool_use_id`.

| Exit code | Meaning |
|---|---|
| `0` | Success; stdout is parsed if it is a single JSON object. No output means no decision: the normal permission flow applies |
| `2` | Blocking error; for `PreToolUse` the call is blocked and stderr goes to Claude as the reason |
| other | Non-blocking error; the action proceeds unless the hook sets `"onFailure": "block"` |

A `PreToolUse` hook returns its decision inside `hookSpecificOutput`:

```json
{
  "hookSpecificOutput": {
    "hookEventName": "PreToolUse",
    "permissionDecision": "deny",
    "permissionDecisionReason": "Edits to migrations/ need a human"
  }
}
```

`permissionDecision` is `allow` (skip the prompt), `deny` (block; the reason is shown to Claude), `ask` (prompt the user) or `defer` (non-interactive `-p` runs only). With several hooks the precedence is deny > defer > ask > allow. `updatedInput` replaces the whole tool input. Two interactions with permission rules matter: a hook's `allow` does not bypass deny and ask rules, which are still evaluated; and a hook that exits 2 blocks the call even when an allow rule matches. The old top-level `decision: "approve" | "block"` fields are deprecated for `PreToolUse`.

A `Stop` hook that exits 2 sends Claude back to work with stderr as the reason, for example `pnpm tsc --noEmit 1>&2 || exit 2`. After eight blocked stops in a row with no tool call between them, Claude Code ends the turn anyway.

## MCP servers in Claude Code

MCP servers give Claude new tools, resources and prompts. Adding them:

```bash
claude mcp add --transport http github https://api.example.com/mcp
claude mcp add --transport stdio --env API_KEY=... airtable -- npx -y airtable-mcp-server
claude mcp add --transport http shared --scope project https://example.com/mcp
```

HTTP is the recommended transport for remote servers; SSE is deprecated. For stdio, everything after `--` is the server command.

| Scope | Stored in | Shared |
|---|---|---|
| `local` (default) | `~/.claude.json`, for the current project | no |
| `project` | `.mcp.json` in the repo root | yes, via git |
| `user` | `~/.claude.json`, for all projects | no |

When the same server is defined in several places, local beats project, project beats user, then plugin servers and claude.ai connectors; the winning entry is used whole. `.mcp.json` expands `${VAR}` and `${VAR:-default}`, so secrets stay in the environment. Interactive sessions ask before using project-scoped servers from `.mcp.json`. Remote servers that need OAuth are authenticated through `/mcp`.

MCP tools are named `mcp__<server>__<tool>`; rules and hook matchers use that name (`mcp__github__*`). Tool schemas are deferred by default and fetched on demand (MCP Tool Search), so idle servers cost little context.

## Interview questions

- Why is a hook more reliable than a `CLAUDE.md` rule, and when is it overkill?
- What do exit codes 0, 2 and 1 mean for a `PreToolUse` hook?
- If a hook returns `allow` but a deny rule matches, what happens? And if the hook exits 2 while an allow rule matches?
- How do you make Claude keep working until the type check passes?
- Which MCP scope would you use for a server the whole team needs, and where do its secrets go?
