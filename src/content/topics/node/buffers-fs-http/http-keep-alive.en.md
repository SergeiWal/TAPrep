## Why reuse connections

Every new TCP connection costs a round trip for the handshake, and with TLS one or two more, plus CPU for the key exchange. A page or a microservice that makes dozens of requests to the same host pays this price each time unless connections are reused. **Persistent connections** (keep-alive) let several HTTP requests go one after another over the same TCP connection.

In HTTP/1.1 connections are persistent by default: the connection stays open after the response unless one side sends `Connection: close`. In HTTP/1.0 the client must ask for it with `Connection: keep-alive`. HTTP/1.1 still processes requests on one connection one at a time (head-of-line blocking), so clients open several connections in parallel; HTTP/2 multiplexes many requests over one connection.

## The server side: keepAliveTimeout

After sending a response, a Node server keeps the idle connection open for `server.keepAliveTimeout` milliseconds (5 seconds by default) waiting for the next request, then closes it. Node also announces the value in the `Keep-Alive: timeout=5` response header.

The classic production problem appears behind a load balancer or reverse proxy that keeps its own pool of connections to Node:

1. The proxy keeps idle upstream connections for 60 seconds (a typical idle timeout of cloud load balancers).
2. Node closes an idle connection after 5 seconds.
3. Exactly at that moment the proxy sends a new request over the connection it believes is alive.
4. The request hits a closed socket, and the client gets a `502 Bad Gateway` — rarely, randomly, and only under real traffic.

The rule: **the server's idle timeout must be longer than the client's (the proxy's)**, so that the side reusing the connection is always the one to close it. For Node behind a proxy with a 60-second idle timeout:

```js
server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000; // keep it above keepAliveTimeout
```

`headersTimeout` limits how long the server waits for the complete headers of a request. Older Node versions measured it in a way that could cut a reused keep-alive connection when it was not larger than `keepAliveTimeout`, so the common recommendation is to keep it slightly above.

## The client side: http.Agent

Outgoing requests from `http.request` and `http.get` go through an `http.Agent`, which manages a pool of sockets per host and port.

| Option | Meaning |
|---|---|
| `keepAlive` | Keep sockets open after a response and reuse them |
| `maxSockets` | Maximum concurrent sockets per host (default: unlimited) |
| `maxFreeSockets` | Maximum idle sockets kept per host (with `keepAlive`) |
| `timeout` | Socket inactivity timeout |
| `scheduling` | Which free socket to reuse first: `'lifo'` or `'fifo'` |

Since Node 19 the global agent has `keepAlive: true`. For older versions, or for a dedicated client, create an agent explicitly: `new http.Agent({ keepAlive: true, maxSockets: 50 })`. Limiting `maxSockets` protects a downstream service from a flood of parallel connections; requests above the limit wait in the agent's queue. The built-in `fetch` is implemented by undici and has its own connection pool with keep-alive enabled.

The same race exists on the client side: the agent reuses an idle socket at the moment the server closes it, and the request fails with `ECONNRESET`. Keep the client's idle timeout below the server's, and retry idempotent requests (`GET`, `PUT`, `DELETE`) on such errors.

## Graceful shutdown

When a process receives `SIGTERM` (a deploy, autoscaling), it should finish the requests in progress instead of cutting them off:

```js
process.on('SIGTERM', () => {
  server.close(() => process.exit(0));      // stop accepting, wait for active requests
  setTimeout(() => process.exit(1), 10_000).unref(); // hard deadline
});
```

`server.close()` stops accepting new connections and calls the callback when all existing ones have closed. Keep-alive is what makes this tricky: an idle persistent connection can stay open for the whole `keepAliveTimeout` and delay the shutdown. Since Node 19 `server.close()` also closes idle connections; `server.closeIdleConnections()` and `server.closeAllConnections()` give explicit control. While draining, responses can include `Connection: close`, so clients do not send further requests over the old connection. Behind a load balancer, first make the instance fail its readiness check so that new traffic goes elsewhere, then close the server.

## Keep-alive in different layers

| Layer | Setting | Typical default |
|---|---|---|
| Node server | `server.keepAliveTimeout` | 5 s |
| Node client | `http.Agent({ keepAlive })` | On in the global agent since Node 19 |
| nginx → upstream | `keepalive` in `upstream`, `proxy_http_version 1.1` | Off unless configured |
| Cloud load balancer | Idle timeout | Often 60 s |
| TCP | `socket.setKeepAlive()` | Off; this is TCP probes, not HTTP reuse |

Do not confuse HTTP keep-alive (reusing a connection for several requests) with TCP keep-alive (periodic probe packets that detect a dead peer). `keepAliveMsecs` of an agent configures the latter.

## Interview questions

- What is a persistent connection, and how do HTTP/1.0 and HTTP/1.1 differ here?
- Why do random `502` errors appear behind a load balancer, and which Node setting fixes them?
- What does `http.Agent` do, and what do `keepAlive` and `maxSockets` change?
- How do you shut down an HTTP server without breaking requests in progress? How does keep-alive complicate it?
- How does HTTP keep-alive differ from TCP keep-alive?
