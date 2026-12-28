## From an internal API to an MCP server

Wrapping every REST endpoint as a tool is the usual first attempt and the usual mistake. The model pays for every tool definition in context, and fine-grained endpoints force it to chain many calls and carry IDs between them. Design the server around the **tasks** an agent performs:

| REST API | Better MCP surface |
|---|---|
| `GET /users?email=`, `GET /users/{id}/teams`, `GET /teams/{id}` | one tool `find_user` that returns the user with team names |
| `GET /tickets?…` with 20 query parameters | `search_tickets` with 4 well-described parameters and enums |
| `GET /schema/{table}` | a **resource** `db://schema/{table}` the host can attach |
| `POST /tickets/{id}/close` | `close_ticket`, marked as destructive and gated by confirmation |

Tool vs resource from the model's point of view: the model sees tools in its tool list and decides to call them; it never sees a resource unless the host attached it or a tool returned a `resource_link`. If the model must decide *when* to read the data, make it a tool.

## A minimal server

```js
const tools = {
  search_tickets: {
    description: 'Search support tickets by free text. Returns at most 20 tickets, newest first.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Words to match in title or body' },
        status: { type: 'string', enum: ['open', 'closed', 'any'] },
      },
      required: ['query'],
      additionalProperties: false,
    },
    handler: async ({ query, status = 'open' }) => api.search(query, status),
  },
};

async function handle(msg) {
  if (msg.method === 'tools/list') {
    const list = Object.entries(tools).map(([name, t]) =>
      ({ name, description: t.description, inputSchema: t.inputSchema }));
    return { jsonrpc: '2.0', id: msg.id, result: { tools: list } };
  }
  // tools/call: unknown tool -> JSON-RPC error -32602,
  // failure inside the handler -> result with isError: true
}
```

Rules from the tools spec (revision 2026-07-28, same split in 2025-06-18):

- tool names should be 1–128 characters of `A-Z a-z 0-9 _ - .`, case-sensitive and unique within the server; clients that aggregate servers may need to prefix them;
- `inputSchema` must be a valid JSON Schema object; for a tool without parameters use `{ "type": "object", "additionalProperties": false }`;
- `tools/list` should return tools in a **deterministic order**, which keeps the client cache and the model's prompt cache warm;
- an `outputSchema` obliges the server to return matching `structuredContent`; for compatibility also return the serialized JSON in a text block.

## Two kinds of errors

| Kind | Examples | How it is returned | Who can fix it |
|---|---|---|---|
| Protocol error | Unknown tool, malformed request, server crash | JSON-RPC `error`, for example `-32602` "Unknown tool" | The developer |
| Tool execution error | API returned 404, date in the past, value out of range | `result` with `isError: true` and a readable message | The model, by retrying with other arguments |

The spec says clients should pass tool execution errors to the model so it can self-correct. Write them like a good compiler message: what was wrong and what is valid ("`date` must be in the future; today is 2026-12-25").

## Debugging

**The model does not see the tool.**

1. Did the server start at all? For stdio, look for anything printed to `stdout` other than JSON-RPC, and read `stderr`.
2. Does the server declare the `tools` capability, and does `tools/list` actually return the tool? Check with the MCP Inspector: `npx @modelcontextprotocol/inspector node server.js` lists tools and calls them by hand.
3. Did the tool list change at runtime? Without a `list_changed` notification (and, in 2026-07-28, a client listening for it) the host keeps the old list.
4. Is the host filtering it? Hosts may limit allowed tools, deduplicate colliding names or truncate long lists.

**The model sees the tool but calls it wrongly.**

1. Read the description as if you were a new engineer: does it say when to use the tool, what it returns and its limits?
2. Tighten the schema: enums instead of free strings, `required`, `additionalProperties: false`, units in names (`timeout_ms`).
3. Return actionable execution errors instead of crashing.
4. Collect real transcripts and turn failures into eval cases; Anthropic reported that rewriting flawed tool descriptions cut task completion time by 40% in its research system.

## Interview questions

- How would you turn a 60-endpoint REST API into an MCP server the model uses well?
- When is a resource better than a tool, and when does a resource fail because the model never sees it?
- Which failures are JSON-RPC errors and which are results with `isError: true`, and why does the difference matter for the model?
- A tool works in the Inspector but never shows up in the host. What do you check?
- Why should `tools/list` return tools in a stable order?
