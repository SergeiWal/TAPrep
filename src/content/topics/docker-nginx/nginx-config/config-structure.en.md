## Processes: master and workers

Nginx starts one **master process** and several **worker processes**. The master runs as root (when it needs ports below 1024), reads and validates the configuration, opens the listening sockets and manages the workers. Workers accept connections and process requests. Each worker is single-threaded and handles thousands of connections through an event loop on top of `epoll`/`kqueue`, so a worker never blocks waiting for one slow client.

```nginx
user nginx;
worker_processes auto;        # one worker per CPU core

events {
    worker_connections 1024;  # simultaneous connections per worker
}
```

`worker_processes auto` matches the number of CPU cores. The rough connection limit is `worker_processes × worker_connections`, and a proxied request uses two connections: one to the client and one to the upstream.

## Directives and contexts

The configuration consists of **directives**. A **simple directive** is a name and parameters ending with `;`. A **block directive** has the same structure, but instead of `;` it has a block of instructions in braces. A block directive that can contain other directives is called a **context**.

| Context | Where | What goes there |
|---|---|---|
| main | top level of `nginx.conf` | `user`, `worker_processes`, `error_log`, `pid` |
| `events` | main | connection processing: `worker_connections` |
| `http` | main | everything about HTTP: `include mime.types`, logs, `gzip`, `upstream`, `map` |
| `server` | `http` | one virtual server: `listen`, `server_name`, `root` |
| `location` | `server` or another `location` | rules for a group of URIs |
| `upstream` | `http` | a group of backend servers |

Every directive is allowed only in specific contexts; the documentation lists them in the `Context:` line. `proxy_pass` in `http` is an error, and `worker_connections` outside `events` is too.

## Inheritance

Most directives declared in an outer context are inherited by inner ones, and an inner context can override them. For a directive with a single value (`root`, `gzip`, `client_max_body_size`) this is intuitive: the nearest level wins.

The trap is in directives that can be repeated: `add_header`, `proxy_set_header`, `fastcgi_param`. They are inherited **only if the current level defines none of them**. As soon as a `location` declares one `add_header`, every `add_header` from `server` and `http` disappears for that location.

```nginx
server {
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;

    location /assets/ {
        add_header Cache-Control "public, max-age=31536000";
        # X-Frame-Options and X-Content-Type-Options are NOT sent here
    }
}
```

The fix is to repeat the shared headers inside the location or move them into a file and `include` it in every place.

## Splitting the configuration: `include`

`include` inserts another file or a glob of files in place. The standard layout of official packages and Docker images is:

```nginx
http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;
    include       /etc/nginx/conf.d/*.conf;   # one file per site
}
```

The included file is parsed in the context where `include` stands. A file from `conf.d/` lands inside `http`, so it can contain `server`, `upstream` and `map`, but not `events`.

## Testing and reloading

```bash
nginx -t            # syntax check and validation of the whole configuration
nginx -T            # the same, plus print the full merged config
nginx -s reload     # graceful reload
```

On `reload` (the `HUP` signal) the master reads the new configuration. If it is valid, the master starts new workers with it and asks the old workers to stop accepting connections and finish the requests they already serve. If the configuration is broken, the master logs the error and keeps working with the old one. So a reload does not drop active connections, while `nginx -s stop` (`TERM`) terminates them at once and `nginx -s quit` (`QUIT`) stops gracefully.

In Docker the image runs `nginx -g 'daemon off;'` so that nginx stays in the foreground as PID 1; a reload is done with `docker exec <container> nginx -s reload`.

## Variables

Nginx has built-in variables: `$host`, `$uri`, `$request_uri`, `$remote_addr`, `$scheme`, `$http_<header>` for any request header. Variables are evaluated per request, lazily. The `map` directive in the `http` context creates a new variable whose value depends on another one, which is the idiomatic replacement for `if`.

## Interview questions

- What do the master and worker processes do, and why can a worker serve thousands of connections in one thread?
- What is a context? Name the main contexts and what goes into each.
- Why did security headers disappear after adding `add_header` to a location?
- What happens on `nginx -s reload` if the new configuration has an error?
- How does `include` interact with the context it is placed in?
