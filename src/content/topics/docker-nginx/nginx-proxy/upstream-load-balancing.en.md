## The `upstream` block

`upstream` in the `http` context defines a named group of servers. `proxy_pass` then refers to the group by name instead of one address:

```nginx
upstream backend {
    server app1:3000;
    server app2:3000;
    server app3:3000;
}

server {
    listen 80;
    location / {
        proxy_pass http://backend;
    }
}
```

Each request goes to one of the servers according to the balancing method. If a server fails, nginx tries the next one (see `proxy_next_upstream` below).

## Balancing methods

| Method | Directive | How it chooses | When |
|---|---|---|---|
| Weighted round-robin | default | in turn, proportionally to `weight` | stateless backends of similar cost |
| Least connections | `least_conn;` | the server with the fewest active connections, weights considered | requests of very different duration |
| IP hash | `ip_hash;` | hash of the client address (first three octets of IPv4) | simple stickiness by client |
| Generic hash | `hash $request_uri consistent;` | hash of any key; `consistent` uses ketama | cache sharding, stickiness by a key |
| Random | `random two least_conn;` | two random servers, then the less loaded | many balancers sharing backends |

### Weights and smooth round-robin

```nginx
upstream backend {
    server a:3000 weight=5;
    server b:3000;
    server c:3000;
}
```

Out of 7 requests `a` gets 5, `b` and `c` get one each. Nginx uses **smooth weighted round-robin**: it spreads the heavy server through the cycle instead of sending five requests in a row. Each peer has a current weight. On every choice nginx adds each peer's weight to its current weight, picks the peer with the largest current weight and subtracts the total weight from the chosen one. For weights 5, 1, 1 the sequence is `a a b a c a a`.

### Stickiness

`ip_hash` keeps one client on one server, which helps when sessions are stored in process memory. It breaks when many clients share an address (an office NAT puts everyone on one backend) and when a server is removed. The better fix is to keep sessions outside the process (Redis, a database, a signed cookie) and use plain round-robin. If a server must be temporarily taken out of an `ip_hash` group, mark it `down` instead of deleting it, so the hashes of other clients do not shift.

## Server parameters and passive health checks

```nginx
upstream backend {
    server app1:3000 max_fails=3 fail_timeout=30s;
    server app2:3000 max_fails=3 fail_timeout=30s;
    server app3:3000 backup;
    server app4:3000 down;
}
```

| Parameter | Meaning |
|---|---|
| `weight=N` | share of requests, default 1 |
| `max_fails=N` | failures within `fail_timeout` after which the server is considered unavailable; default 1, `0` disables the accounting |
| `fail_timeout=T` | the window for counting failures and the time the server stays unavailable; default 10s |
| `backup` | receives requests only when all primary servers are unavailable |
| `down` | permanently marked as unavailable |

Open-source nginx performs **passive** checks: it learns that a server is broken from real requests that failed. Active periodic probing (`health_check`) is a feature of the commercial NGINX Plus; with open-source nginx it is done by an orchestrator such as Docker or Kubernetes health checks.

What counts as a failure is set by `proxy_next_upstream`, by default `error timeout`: a connection error or a timeout, but not a 500 response. Add `http_502 http_503` to retry on those statuses. Non-idempotent requests (`POST`, `PATCH`) are not passed to the next server after they were sent, unless `non_idempotent` is listed, because a retry could execute the operation twice.

## Keepalive connections to upstreams

Without keepalive, nginx opens a new TCP connection (and a TLS handshake for `https://` backends) for every request. Under load this wastes CPU and exhausts ephemeral ports. The `keepalive` directive keeps a cache of idle connections in each worker:

```nginx
upstream backend {
    server app1:3000;
    server app2:3000;
    keepalive 32;
}

location / {
    proxy_pass http://backend;
    proxy_http_version 1.1;
    proxy_set_header Connection "";
}
```

All three parts are needed: `keepalive N` (idle connections per worker), HTTP/1.1 to the backend and an empty `Connection` header, because by default nginx sends `Connection: close`.

## Upstreams in Docker

Nginx resolves server names in `upstream` once, at startup or reload. If a container restarts with a new IP, nginx keeps sending traffic to the old address. Options: reload nginx after redeploys; use a variable in `proxy_pass` together with `resolver 127.0.0.11 valid=10s;` (the Docker embedded DNS); or, in recent nginx versions, the `resolve` parameter of `server` inside `upstream` (it needs a `resolver` and a shared memory `zone`).

## Interview questions

- What balancing methods does nginx support, and when would you choose `least_conn`?
- How does smooth weighted round-robin distribute requests for weights 5, 1, 1?
- What are the drawbacks of `ip_hash` for sticky sessions?
- What do `max_fails` and `fail_timeout` do, and why is a POST not retried on another server?
- What three settings are needed for keepalive to upstreams?
