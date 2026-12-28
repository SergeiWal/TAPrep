## Why limit the request rate

Rate limiting protects a service from password brute force, aggressive scrapers and traffic spikes the backend cannot absorb. Doing it in nginx pays off: an excess request is dropped before it takes a connection to the application, a thread or a database query.

The `ngx_http_limit_req_module` module limits the **request rate** per key, and `ngx_http_limit_conn_module` limits the **number of concurrent connections**.

## A zone and a rule

```nginx
http {
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;

    server {
        location /api/ {
            limit_req zone=api burst=20 nodelay;
            limit_req_status 429;
            proxy_pass http://backend;
        }
    }
}
```

- `limit_req_zone` is declared only in the `http` context. The first argument is the key requests are counted by. `$binary_remote_addr` (4 bytes for IPv4, 16 for IPv6) is more compact than the string `$remote_addr`.
- `zone=api:10m` is the name and size of the shared memory used by all worker processes. According to the docs a 1 MB zone holds about 16 thousand states. When memory runs out nginx removes the oldest states, and if there is still no room it responds with an error.
- `rate=10r/s` is the average rate. `r/m` also works: `rate=30r/m` means one request every two seconds. nginx tracks with millisecond granularity, so `10r/s` means "no more than one request per 100 ms", not "10 requests at the start of each second".
- `limit_req` applies the zone in `http`, `server` or `location`. If a `location` has its own `limit_req`, the rules from outer levels are not inherited.

## The leaky bucket and burst

nginx uses the leaky bucket algorithm. For each key it stores `excess`: how many requests above the norm have accumulated. On each new request `excess` decreases by the elapsed time multiplied by the rate (the bucket "leaks") and increases by one. While `excess` does not exceed `burst`, the request is accepted; otherwise it is rejected.

| Configuration | What happens to a burst of 25 simultaneous requests (rate=10r/s) |
|---|---|
| `limit_req zone=api;` | The first passes, the other 24 get an error: `burst` is 0 |
| `limit_req zone=api burst=20;` | The first passes at once, 20 are queued and released every 100 ms (the last waits 2 s), 4 are rejected |
| `limit_req zone=api burst=20 nodelay;` | 21 requests are served at once, 4 are rejected; queue slots free up at 10 per second |
| `limit_req zone=api burst=20 delay=8;` | The first 9 at once, the next 12 delayed, 4 rejected |

Without `nodelay` nginx smooths the traffic: requests within `burst` are delayed so the backend receives exactly `rate`. That suits the backend, but the client waits, and a delayed request holds a connection. With `nodelay`, requests within `burst` pass without waiting; for APIs and pages this is usually the better choice, since users see no artificial pauses while the average rate stays limited. The `delay=N` parameter (nginx 1.15.7 and later) is a middle ground: the first `N` excess requests pass at once, and the rest within `burst` are delayed.

## Response codes and debugging

By default rejected requests get **503 Service Unavailable**. That misleads monitoring and clients, so `limit_req_status 429;` (Too Many Requests) is the usual setting. A rejection is logged at the `error` level and a delay one level lower; `limit_req_log_level` changes the level.

`limit_req_dry_run on;` (nginx 1.17.1 and later) enables a mode where the limit is computed and logged but no request is rejected. That is how a new rule is tested on live traffic before it is switched on.

## Limiting connections

```nginx
limit_conn_zone $binary_remote_addr zone=perip:10m;

location /download/ {
    limit_conn perip 2;
}
```

`limit_conn` counts connections currently being processed, not a rate. It suits large downloads or long requests. In HTTP/2 each concurrent request within one connection counts separately.

## Common mistakes

- **nginx behind a load balancer.** `$binary_remote_addr` is the balancer's address, so the limit becomes shared by all users. Restore the client address with the `realip` module: `set_real_ip_from 10.0.0.0/8; real_ip_header X-Forwarded-For;`, and trust the header only from your own proxies.
- **A key that ignores context.** A login endpoint deserves a stricter per-IP limit than static files; for a token-based API the key can be a header or a client id.
- **Several nginx instances.** Each counts the limit in its own memory, so the effective limit is multiplied by the number of instances.

## Interview questions

- How does the leaky bucket in `limit_req` work, and what does `burst` set?
- How does behavior differ with and without `nodelay`?
- Which status code does nginx return by default, and why is it changed to 429?
- Why does a `$binary_remote_addr` limit stop working behind a load balancer, and how do you fix it?
- How does `limit_conn` differ from `limit_req`?
