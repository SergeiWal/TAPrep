## Same semantics, different wire formats

HTTP/1.1, HTTP/2 and HTTP/3 share the same **semantics** (RFC 9110): methods, status codes, headers, caching. They differ in how messages travel on the wire and how many requests one connection can carry at once. That is why switching versions needs no change in application code, only in servers, proxies and CDNs.

## HTTP/1.1

- Text messages over TCP (usually with TLS).
- **Persistent connections** (keep-alive) are the default: one TCP+TLS connection serves many requests, one after another.
- **One request at a time per connection.** The next request waits until the previous response has fully arrived: HTTP-level head-of-line blocking. **Pipelining** (sending several requests without waiting) exists in the spec but responses must come back in order, and buggy proxies made browsers disable it.
- Browsers therefore open **about six connections per origin**. Developers worked around the limit with **domain sharding** (`static1.`, `static2.`), image sprites, concatenated bundles and inlined assets. These tricks are counterproductive with HTTP/2.
- Headers are repeated in full on every request; cookies alone can add kilobytes.

## HTTP/2

HTTP/2 (RFC 9113) keeps one TCP connection per origin and changes the framing:

- **Binary framing**: messages are split into frames (HEADERS, DATA, SETTINGS, …).
- **Streams and multiplexing**: many requests and responses are interleaved on one connection, each in its own stream with an id. No more HTTP-level head-of-line blocking and no need for six connections.
- **HPACK header compression**: a static table of common headers plus a dynamic table of previously sent ones; repeated headers shrink to a few bytes.
- **Prioritisation** hints (the original tree scheme was replaced by the simpler `Priority` header of RFC 9218).
- **Server push** let a server send resources before they were requested. In practice it often pushed what the browser already had cached; Chrome removed support and it is effectively dead. `103 Early Hints` with `Link: rel=preload` is the replacement.

Browsers support HTTP/2 only over TLS; the version is agreed during the TLS handshake via **ALPN** (`h2`).

The remaining problem is **TCP head-of-line blocking**. All streams share one ordered TCP byte stream, so a single lost packet stalls every stream until it is retransmitted. On lossy mobile networks HTTP/2 can perform worse than HTTP/1.1 with six independent connections.

## HTTP/3 and QUIC

HTTP/3 (RFC 9114) maps HTTP onto **QUIC** (RFC 9000), a transport that runs over **UDP**:

- **Streams in the transport**: QUIC knows about streams, so a lost packet blocks only the stream it belongs to.
- **TLS 1.3 built in**: transport and cryptographic handshakes are combined into **one round trip**; on resumption **0-RTT** lets the client send a request in the very first flight (0-RTT data can be replayed, so it should be limited to idempotent requests).
- **Encrypted transport headers**: middleboxes cannot inspect or ossify the protocol, and QUIC can evolve in user space without OS updates.
- **Connection migration**: connections are identified by connection IDs rather than the IP/port 4-tuple, so switching from Wi-Fi to mobile data can keep the connection alive.
- **QPACK** replaces HPACK, because HPACK assumed in-order delivery.

Discovery: a browser first connects over TCP, and the server advertises HTTP/3 with `Alt-Svc: h3=":443"` (or a DNS `HTTPS` record). Later connections try QUIC and fall back to TCP if UDP is blocked by a corporate firewall.

## Comparison

| | HTTP/1.1 | HTTP/2 | HTTP/3 |
|---|---|---|---|
| Transport | TCP | TCP | QUIC over UDP |
| Format | text | binary frames | binary frames |
| Concurrent requests per connection | 1 (pipelining unusable) | many streams | many streams |
| Head-of-line blocking | HTTP level and TCP level | TCP level | none across streams |
| Header compression | none | HPACK | QPACK |
| Handshake before first request (new connection) | TCP + TLS: 2 RTT (TLS 1.3) | same | 1 RTT, 0-RTT on resumption |
| Encryption | optional (`http://`) | required by browsers | always (TLS 1.3) |
| Typical browser connections per origin | ~6 | 1 | 1 |

## What changes for frontend engineers

- With HTTP/2+ many small files are cheap to request; extreme bundling, sprites and domain sharding stop paying off (sharding even hurts: extra DNS, TCP and TLS). Bundling still helps compression and caching granularity, so the answer is "split sensibly", not "never bundle".
- Connection reuse matters more than ever: keep assets on few origins and `preconnect` to the critical ones.
- Check the protocol in DevTools (Network panel, "Protocol" column: `http/1.1`, `h2`, `h3`).
- Long-lived SSE connections no longer eat the six-connection budget on HTTP/2.

## Interview questions

- What problem does HTTP/2 multiplexing solve, and which problem does it leave?
- Why is HTTP/3 built on UDP? What does QUIC do that TCP cannot?
- Why did server push fail, and what replaces it?
- Should you still use domain sharding and sprites with HTTP/2?
- How does a browser find out that a server supports HTTP/3?
