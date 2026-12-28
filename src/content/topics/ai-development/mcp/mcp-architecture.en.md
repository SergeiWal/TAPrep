## What MCP standardises

The Model Context Protocol (MCP) is an open protocol that connects LLM applications to external tools and data. Before MCP, every application wrote its own adapter for every integration: N applications × M integrations. MCP turns this into N + M: an integration is written once as an **MCP server**, and any application that speaks MCP can use it. The idea is borrowed from the Language Server Protocol, which did the same for editors and programming languages.

The protocol is versioned by date. This article names the revision whenever a claim depends on it: **2025-06-18** and **2025-11-25** describe the "handshake era", **2026-07-28** is the current revision at the time of writing and made the protocol stateless.

## Three roles

| Role | What it is | Example |
|---|---|---|
| **Host** | The LLM application the user works with; it owns the model, the conversation and the consent UI | Claude Code, an IDE, a chat app |
| **Client** | A connector inside the host; one client talks to one server | The host's connection object for the GitHub server |
| **Server** | A program that exposes capabilities over MCP | A Jira server, a filesystem server, your internal API |

The host decides what reaches the model. A server never sees the conversation unless the host sends it something, and it never talks to other servers through the host. This isolation is a security property: a compromised server can only lie in its own answers.

## Messages: JSON-RPC 2.0

All messages are JSON-RPC 2.0 encoded in UTF-8:

- a **request** has `id`, `method` and optional `params` and expects exactly one response;
- a **response** carries the same `id` and either `result` or `error` (`code`, `message`, optional `data`);
- a **notification** has a `method` but no `id`, and nobody answers it.

```json
{ "jsonrpc": "2.0", "id": 7, "method": "tools/call",
  "params": { "name": "search_issues", "arguments": { "query": "login bug" } } }
```

Standard JSON-RPC codes are reused: `-32700` parse error, `-32600` invalid request, `-32601` method not found, `-32602` invalid params, `-32603` internal error.

## Server primitives: who controls them

| Primitive | Controlled by | Meaning | Methods |
|---|---|---|---|
| **Tools** | the model | Functions the model decides to call: actions and queries | `tools/list`, `tools/call` |
| **Resources** | the application | Data identified by a URI that the host attaches to context (files, schemas, records) | `resources/list`, `resources/read`, `resources/templates/list` |
| **Prompts** | the user | Templated messages and workflows the user picks, often as slash commands | `prompts/list`, `prompts/get` |

The spec words it exactly so: tools are "model-controlled", resources "application-driven", prompts are meant to be chosen by the user. The practical consequence: if the model must decide when to fetch data, expose it as a tool; if the user or the host chooses what to attach, a resource fits.

Clients can offer features to servers too. In 2025-06-18 these are **sampling** (the server asks the host's model for a completion), **roots** (the client tells the server which directories it may work in) and **elicitation** (the server asks the user for input). Revision 2026-07-28 deprecates roots and sampling and replaces server-initiated requests with *multi round-trip requests*: the server returns `resultType: "input_required"` and the client retries the original request with `inputResponses`.

## Lifecycle: two eras

**Handshake era (2025-06-18, 2025-11-25).** The first exchange must be `initialize`. The client sends its `protocolVersion`, `capabilities` and `clientInfo`; the server answers with the version it will use, its `capabilities` (`tools`, `resources`, `prompts`, `logging`, `completions`) and `serverInfo`; the client then sends the `notifications/initialized` notification. If the server supports the requested version, it echoes it; otherwise it offers the latest version it supports, and the client disconnects if it cannot use it. Both sides may only use capabilities that were negotiated.

```json
{ "jsonrpc": "2.0", "id": 1, "result": {
  "protocolVersion": "2025-06-18",
  "capabilities": { "tools": { "listChanged": true } },
  "serverInfo": { "name": "issues", "version": "1.4.0" } } }
```

**Stateless era (2026-07-28).** The `initialize` handshake and protocol-level sessions are removed. Every request carries its protocol version and client capabilities in `params._meta` (`io.modelcontextprotocol/protocolVersion`, `io.modelcontextprotocol/clientCapabilities`), and servers must implement `server/discover` to advertise supported versions and capabilities. A server that needs state across calls returns an explicit handle (for example `basket_id`) and accepts it as a normal tool argument.

Why the change matters: a stateless server can sit behind an ordinary load balancer without sticky sessions, and `tools/list` no longer varies per connection, so clients can cache it.

## Interview questions

- Which three roles does MCP define, and why does one client connect to exactly one server?
- Explain "model-controlled", "application-driven" and "user-controlled" with an example of each primitive.
- What happens during `initialize` in revision 2025-06-18, and how does version negotiation work?
- What changed in revision 2026-07-28, and what does that give an operator who runs a server behind a load balancer?
- What is the difference between a JSON-RPC request and a notification, and who must answer which?
