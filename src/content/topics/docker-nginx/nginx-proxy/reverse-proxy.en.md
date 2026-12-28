## What a reverse proxy does

A **reverse proxy** accepts client requests and forwards them to backend servers, then returns their responses. The client talks only to nginx and does not know how many backends there are or where they live. Nginx in front of an application terminates TLS, serves static files, buffers slow clients, balances load and adds headers, while the application only handles business logic.

```nginx
server {
    listen 80;
    server_name api.example.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
    }
}
```

## `proxy_pass` with and without a URI

The most common surprise is whether `proxy_pass` has a **URI part** — anything after the host and port, even a single `/`.

| Config | Request | Goes to the backend as |
|---|---|---|
| `location /api/ { proxy_pass http://app:3000; }` | `/api/users` | `/api/users` |
| `location /api/ { proxy_pass http://app:3000/; }` | `/api/users` | `/users` |
| `location /api/ { proxy_pass http://app:3000/v2/; }` | `/api/users` | `/v2/users` |

- **Without a URI** the request URI is passed as is (in the form the client sent it, or as changed by `rewrite`).
- **With a URI** the part of the normalized URI that matched the location is replaced by the URI from the directive.

Mismatched slashes produce broken paths: `location /api/` with `proxy_pass http://app:3000/v2` turns `/api/users` into `/v2users`. Inside a regex location or a named location `proxy_pass` must not have a URI, because nginx cannot know which part to replace.

## Headers the backend needs

By default nginx changes two request headers: `Host` becomes `$proxy_host` (the name and port from `proxy_pass`, e.g. `app:3000`), and `Connection` becomes `close`. The application therefore loses the original host, the client IP and the scheme. They are passed explicitly:

```nginx
location / {
    proxy_pass http://app:3000;
    proxy_set_header Host              $host;
    proxy_set_header X-Real-IP         $remote_addr;
    proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

| Header | Value | Why |
|---|---|---|
| `Host` | `$host` | virtual hosting, absolute URLs and redirects in the app |
| `X-Real-IP` | `$remote_addr` | the address of the immediate client |
| `X-Forwarded-For` | `$proxy_add_x_forwarded_for` | the chain of addresses: the incoming header plus `$remote_addr` |
| `X-Forwarded-Proto` | `$scheme` | the app knows the request came over HTTPS (secure cookies, redirects) |

`X-Forwarded-For` comes from the client and can be forged; trust only the entries added by your own proxies. When nginx itself stands behind a load balancer, the `real_ip` module (`set_real_ip_from`, `real_ip_header`) restores the client address from a trusted header.

Remember the inheritance rule: `proxy_set_header` in a location cancels all `proxy_set_header` directives from `server` and `http` for that location.

## Buffering

With `proxy_buffering on` (the default) nginx reads the backend response as fast as possible into memory buffers and, if needed, a temporary file, then sends it to the client at the client's pace. A slow mobile client does not hold a backend worker or connection.

Buffering gets in the way of streaming: Server-Sent Events, long polling, progressive output. For such locations use `proxy_buffering off;`, or let the application send the `X-Accel-Buffering: no` response header. Request bodies are buffered too (`proxy_request_buffering`), and `client_max_body_size` (1 MB by default) limits their size: a larger upload gets `413`.

## Timeouts and errors

| Directive | Default | Meaning |
|---|---|---|
| `proxy_connect_timeout` | 60s | establishing a connection to the backend |
| `proxy_send_timeout` | 60s | between two successive writes to the backend |
| `proxy_read_timeout` | 60s | between two successive reads from the backend, not the whole response |

If the backend refuses the connection or resets it, the client gets **502 Bad Gateway**; if a timeout expires, **504 Gateway Timeout**. A long report that sends nothing for 60 seconds ends with 504 even though the backend is still working.

## HTTP version to the backend

By default nginx talks to backends over HTTP/1.0 and closes the connection after each request. `proxy_http_version 1.1;` is required for keepalive connections to an `upstream` and for WebSocket, and is a good default for any modern backend.

## Interview questions

- What is the difference between `proxy_pass http://app;` and `proxy_pass http://app/;` in `location /api/`?
- Which headers does nginx change by default, and which do you add so that the app sees the client?
- Why can `X-Forwarded-For` not be trusted blindly?
- What does proxy buffering give you, and when must it be disabled?
- When does a client get 502 and when 504?
