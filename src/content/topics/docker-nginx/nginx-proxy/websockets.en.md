## How a WebSocket connection starts

A WebSocket begins as an ordinary HTTP/1.1 request with two special headers:

```http
GET /ws HTTP/1.1
Host: example.com
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==
Sec-WebSocket-Version: 13
```

The server answers `101 Switching Protocols`, and from then on the same TCP connection carries WebSocket frames in both directions. For nginx it becomes a tunnel: it copies bytes between the client and the backend until one side closes the connection.

## Why a plain `proxy_pass` is not enough

`Upgrade` and `Connection` are **hop-by-hop** headers: by the HTTP specification they describe one connection and are not forwarded by a proxy. Nginx follows the rule, so with a plain `proxy_pass` the backend receives a normal request without `Upgrade` and replies with 200 or 400 instead of 101. Besides, by default nginx talks HTTP/1.0 to backends, and protocol switching exists only in HTTP/1.1.

The proxy has to pass the upgrade request explicitly:

```nginx
location /ws/ {
    proxy_pass http://app:3000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
}
```

`$http_upgrade` is the value of the client's `Upgrade` header.

## The `map` for the `Connection` header

A hard-coded `Connection: upgrade` is sent for every request to that location, including ordinary HTTP requests (for example Socket.IO's polling transport). The documented pattern computes the value from the request:

```nginx
map $http_upgrade $connection_upgrade {
    default upgrade;
    ''      close;
}

server {
    listen 80;

    location /ws/ {
        proxy_pass http://app:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade    $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
        proxy_set_header Host       $host;
        proxy_read_timeout 1h;
    }
}
```

If the client sent `Upgrade`, `$connection_upgrade` is `upgrade`; if the header is empty, it is `close`, as for a regular proxied request. `map` is allowed only in the `http` context, so in Docker images it goes at the top of the file in `conf.d/`, outside `server`.

If the location also talks to an `upstream` with `keepalive`, use `''` mapped to an empty string instead of `close`, so that ordinary requests keep the connection open.

## Timeouts for idle sockets

`proxy_read_timeout` (60 seconds by default) applies to WebSocket connections too: if the backend sends nothing for 60 seconds, nginx closes the tunnel. A chat that is quiet for a minute disconnects every client. Two solutions, usually combined:

- raise `proxy_read_timeout` (and `proxy_send_timeout`) for the WebSocket location, e.g. to `1h`;
- send ping frames from the server more often than the timeout. Pings also detect dead clients that disappeared without closing the connection.

## Do not forget the other headers

`proxy_set_header` in a location cancels all `proxy_set_header` directives inherited from `server` and `http`. As soon as the WebSocket location sets `Upgrade` and `Connection`, it loses `Host`, `X-Forwarded-For` and the rest that were declared above. Repeat them in the location or move the shared ones into an included file.

## Load balancing WebSockets

A WebSocket is one long-lived connection, so balancing happens once, when it is opened. With round-robin the connection stays on the server that accepted the handshake. Two consequences:

- if the client library first uses HTTP long polling (Socket.IO does), all its requests must reach the same backend: use `ip_hash` or `hash` by a session key;
- `least_conn` usually fits better than round-robin: the number of open connections is the real load of a WebSocket server.

Broadcasting between clients connected to different backends needs a shared bus such as Redis pub/sub; nginx does not solve that.

## Checking the setup

Request headers can be checked with `curl`:

```bash
curl -i -N \
  -H "Connection: Upgrade" -H "Upgrade: websocket" \
  -H "Sec-WebSocket-Version: 13" -H "Sec-WebSocket-Key: SGVsbG8sIHdvcmxkIQ==" \
  http://localhost/ws/
```

`HTTP/1.1 101 Switching Protocols` means the upgrade passed through nginx. A `400` or `200` from the backend usually means `Upgrade` or HTTP/1.1 is missing.

## Interview questions

- Why does a plain `proxy_pass` break WebSocket connections?
- What does `map $http_upgrade $connection_upgrade` do, and why not hard-code `Connection: upgrade`?
- Why do WebSocket connections drop after exactly one minute of silence?
- How does `proxy_set_header` inheritance affect a WebSocket location?
- How do you load balance WebSocket connections, and why is `least_conn` a good fit?
