## A transport is only a binding

MCP messages mean the same thing on every transport. A transport only defines how messages are framed and delivered, how cancellation is signalled and how a connection ends. The spec defines two standard transports, **stdio** and **Streamable HTTP**, and allows custom ones that keep the JSON-RPC format.

## stdio

The client launches the server as a **subprocess** and talks to it over the standard streams:

- messages are JSON-RPC objects separated by newlines and must not contain embedded newlines;
- the server writes **only** valid MCP messages to `stdout`, and the client writes only MCP messages to the server's `stdin`;
- the server may write logs to `stderr`, and the client may show or ignore them.

```js
// A stdio server must keep stdout clean.
console.error('starting issues server');            // fine: goes to stderr
process.stdout.write(JSON.stringify(response) + '\n'); // the only thing on stdout
```

The most common stdio bug follows directly: a stray `console.log` in the server or in a library it imports writes text to `stdout`, the client fails to parse it, and the server "does not start" or its tools never appear.

Credentials for a stdio server come from its environment (variables in the host's server configuration), not from OAuth: the authorization spec says stdio implementations should not follow it. Only the host process can talk to the server, which makes stdio the safest default for local tools.

## Streamable HTTP

The server runs as an independent process that serves many clients through **one HTTP endpoint**, for example `https://example.com/mcp`:

- every client message is a separate HTTP `POST` with `Accept: application/json, text/event-stream`;
- for a request, the server answers either with one JSON object (`Content-Type: application/json`) or with a **Server-Sent Events stream scoped to that request**, which can carry progress notifications before the final response;
- an accepted notification gets `202 Accepted` with no body.

Security rules from the spec: the server **must** validate the `Origin` header to block DNS rebinding and answer `403` for an invalid one; a local server should bind to `127.0.0.1`, not `0.0.0.0`; and every connection should be authenticated.

### What differs between revisions

| Feature | 2025-03-26 … 2025-11-25 | 2026-07-28 |
|---|---|---|
| Sessions | Server may assign `Mcp-Session-Id`; client ends it with `DELETE` | No protocol sessions; state lives in explicit handles |
| Server-initiated messages | Standalone SSE stream opened by `GET`; server may send requests on SSE | No `GET` endpoint; change notifications via `subscriptions/listen`; input requests embedded in results |
| Resumability | `Last-Event-ID` redelivery | Removed: a broken stream loses the request, the client re-issues it |
| Headers | `MCP-Protocol-Version` (from 2025-06-18) | `MCP-Protocol-Version`, `Mcp-Method`, `Mcp-Name`; a mismatch with the body is rejected with `HeaderMismatch` (`-32020`) |

Mirroring the method and tool name into headers lets a gateway or WAF route and rate-limit by tool without parsing the body; the server checks that the headers match the body so the two layers cannot disagree.

### The deprecated HTTP+SSE transport

Revision 2024-11-05 used two endpoints: a `GET` that opened a long-lived SSE stream and sent an `endpoint` event, and a separate `POST` URL for client messages. It has been deprecated since 2025-03-26. A client that must support old servers first tries `POST` to the URL and falls back to `GET` and the `endpoint` event when it gets `400`, `404` or `405` without a recognised modern JSON-RPC error body.

## When to use which

| Situation | Transport | Why |
|---|---|---|
| Local developer tool: filesystem, git, a CLI wrapper | stdio | No network surface, credentials from env, lifecycle tied to the host |
| Shared internal API used by many people and agents | Streamable HTTP | One deployment, OAuth per user, central logging and rate limits |
| SaaS integration offered to customers | Streamable HTTP | Remote by nature; needs OAuth and audience-bound tokens |
| In-process tests | custom in-memory transport | Same JSON-RPC messages, no processes or sockets |

A local HTTP server is the risky middle ground: any web page in the user's browser can try to reach `localhost`. If you must run one, validate `Origin`, bind to the loopback address and require a token.

## Interview questions

- Why must a stdio server never print to `stdout`, and how does that bug show up in a client?
- How does a Streamable HTTP server answer a request, and when would it choose an SSE stream over plain JSON?
- What protects a local HTTP MCP server from DNS rebinding?
- What changed for sessions and server-to-client messages in revision 2026-07-28, and why does that help horizontal scaling?
- You must expose an internal API to 300 engineers and several CI agents. Which transport and why?
