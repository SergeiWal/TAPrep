## The problem

HTTP is request–response: the client asks, the server answers. Chats, live scores, notifications and collaborative editors need the **server to push** data when something happens. Four techniques exist, in increasing order of capability.

## Short and long polling

**Short polling** asks every few seconds: `setInterval(() => fetch('/api/updates'), 5000)`. Simple, works everywhere, cacheable, but wasteful (most responses are empty) and adds up to one interval of latency.

**Long polling** sends a request that the server **holds open** until there is data or a timeout (say 30 s); the client immediately sends the next request. Latency is close to real time over plain HTTP, but every message costs a full request with headers, servers keep many hanging requests, and ordering and missed messages during the reconnect gap must be handled by hand.

## Server-Sent Events

SSE (HTML Living Standard) is a **one-way** stream from server to client over a normal HTTP response with `Content-Type: text/event-stream`. The browser API is `EventSource`.

```http
HTTP/1.1 200 OK
Content-Type: text/event-stream
Cache-Control: no-cache

: comment lines start with a colon and are ignored (handy as a heartbeat)
id: 41
event: price
data: {"symbol":"ACME","price":12.5}

id: 42
data: first line
data: second line

retry: 5000
```

- Events are separated by a **blank line**. Fields: `data` (several `data` lines are joined with `\n`), `event` (the type; default `message`), `id`, `retry` (reconnection delay in ms).
- `EventSource` **reconnects automatically** and sends the last seen id in the `Last-Event-ID` header, so the server can replay what was missed.
- Text only (UTF-8); binary must be encoded. No custom request headers in the `EventSource` API (a common reason to use `fetch` with a stream reader instead).
- Under HTTP/1.1 each stream occupies one of the browser's ~6 connections per origin; over HTTP/2 it is just one stream on a shared connection.

```js
const source = new EventSource('/api/stream');
source.addEventListener('price', (e) => render(JSON.parse(e.data)));
source.onerror = () => { /* the browser is already reconnecting */ };
```

## WebSocket

WebSocket (RFC 6455) is a **full-duplex**, message-based channel over one TCP connection. It starts as an HTTP/1.1 request that asks to switch protocols:

```http
GET /chat HTTP/1.1
Host: chat.example.com
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==
Sec-WebSocket-Version: 13
Origin: https://app.example.com

HTTP/1.1 101 Switching Protocols
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=
```

`Sec-WebSocket-Accept` is the base64 SHA-1 of the key plus a fixed GUID: it proves the server really speaks WebSocket, not that it is trustworthy. After `101` both sides exchange **frames**: text, binary, ping/pong (keep-alive), close. Frames from the client are masked so that caching proxies cannot be poisoned.

Things the API does **not** do for you:

- **reconnect**: you write it, with exponential backoff and jitter so a server restart is not followed by a thundering herd;
- **resume**: after reconnecting you must re-subscribe and fetch what was missed (sequence numbers or a REST snapshot);
- **heartbeats**: NATs and proxies drop idle connections; send pings and treat missing pongs as a dead connection;
- **backpressure**: `send()` never blocks; check `bufferedAmount` before sending more;
- **authorization and CORS**: browsers do not apply CORS to WebSockets and send cookies; the server must check the `Origin` header, or it is open to cross-site WebSocket hijacking.

## Comparison

| | Short polling | Long polling | SSE | WebSocket |
|---|---|---|---|---|
| Direction | client → server, repeated | server push via held requests | server → client | both ways |
| Transport | HTTP | HTTP | one HTTP response | upgraded TCP connection (also over HTTP/2 via RFC 8441) |
| Latency | up to the interval | low | low | lowest |
| Overhead per message | full request | full request | a few bytes | 2–14 bytes of framing |
| Reconnect and resume | trivial | manual | **built in** (`Last-Event-ID`) | manual |
| Binary data | yes | yes | no (text) | yes |
| Works through proxies, caches, auth middleware | best | good | good | sometimes problematic |
| Good for | dashboards refreshing every minute | legacy fallback | feeds, notifications, AI token streaming | chat, games, collaborative editing |

A practical rule: if the client only **listens**, prefer SSE (or streaming `fetch`); choose WebSocket when the client also sends a high rate of messages or needs binary data. **WebTransport** (over HTTP/3/QUIC) adds unreliable datagrams and multiple streams for latency-sensitive cases.

## Interview questions

- Compare long polling, SSE and WebSocket. When would you choose each?
- How does the WebSocket handshake work, and what does `101 Switching Protocols` mean?
- What does `EventSource` give you for free that WebSocket does not?
- How do you implement reconnection without overloading the server after an outage?
- Why must a WebSocket server check the `Origin` header?
