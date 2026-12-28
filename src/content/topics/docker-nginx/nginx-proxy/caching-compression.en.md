## Compression with gzip

Text responses (HTML, CSS, JavaScript, JSON, SVG) shrink several times with gzip. The `ngx_http_gzip_module` compresses responses on the fly for clients that send `Accept-Encoding: gzip`:

```nginx
http {
    gzip on;
    gzip_types text/css application/javascript application/json image/svg+xml;
    gzip_min_length 1024;
    gzip_comp_level 5;
    gzip_vary on;
    gzip_proxied any;
}
```

| Directive | Default | Meaning |
|---|---|---|
| `gzip` | `off` | enables compression |
| `gzip_types` | `text/html` | MIME types to compress; `text/html` is always compressed |
| `gzip_min_length` | `20` | responses shorter than this (by `Content-Length`) are not compressed |
| `gzip_comp_level` | `1` | 1–9; above 5–6 the size barely improves while CPU cost grows |
| `gzip_vary` | `off` | adds `Vary: Accept-Encoding` so that shared caches keep compressed and plain copies apart |
| `gzip_proxied` | `off` | whether to compress responses to requests that came through a proxy (with a `Via` header) |

Do not list already compressed formats (JPEG, PNG, WOFF2, ZIP, video): compressing them wastes CPU and can even make them larger. A very short response gains nothing from compression either, hence `gzip_min_length`.

### Precompressed files: `gzip_static`

On-the-fly compression spends CPU on every request. For static files built once, the build can produce `app.js.gz` next to `app.js`, and `gzip_static on;` (module `ngx_http_gzip_static_module`, included in official packages) makes nginx send the `.gz` file to clients that accept gzip. The files can then be compressed at the maximum level without any runtime cost. Brotli is not part of nginx: it needs the third-party `ngx_brotli` module.

## Proxy cache

Nginx can store backend responses on disk and serve repeated requests without calling the backend. Configuration has two parts: a cache zone in `http` and its use in a location.

```nginx
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=api_cache:10m
                 max_size=1g inactive=60m use_temp_path=off;

server {
    location /api/ {
        proxy_pass http://backend;
        proxy_cache api_cache;
        proxy_cache_valid 200 302 10m;
        proxy_cache_valid 404 1m;
        proxy_cache_use_stale error timeout updating http_500 http_502 http_503 http_504;
        proxy_cache_background_update on;
        proxy_cache_lock on;
        add_header X-Cache-Status $upstream_cache_status;
    }
}
```

- `keys_zone=api_cache:10m` — a shared memory zone for keys and metadata; one megabyte holds about 8 thousand keys. The name links `proxy_cache_path` with `proxy_cache`.
- `levels=1:2` — a two-level directory hierarchy, so that one directory does not hold millions of files.
- `max_size` — the disk limit; the cache manager removes the least recently used entries above it.
- `inactive=60m` — entries not requested for 60 minutes are removed regardless of freshness.
- `proxy_cache_key` defaults to `$scheme$proxy_host$request_uri`.

### Freshness and the backend's headers

`proxy_cache_valid` sets how long responses with given codes stay fresh. If only a time is given, it applies to 200, 301 and 302. But the backend's headers take priority: `X-Accel-Expires`, then `Expires` and `Cache-Control`. A response with `Cache-Control: private`, `no-cache` or `no-store` is not cached, and neither is one with `Set-Cookie` or `Vary: *`. This is why "the cache does not work" usually means the application sends `Set-Cookie` or `Cache-Control: no-cache`. `proxy_ignore_headers` overrides that, but use it carefully: a cached `Set-Cookie` would hand one user's session to everyone.

By default only `GET` and `HEAD` are cached. Requests that must never be cached (for example with an `Authorization` header) are excluded with `proxy_cache_bypass` and `proxy_no_cache`.

### Stale content and the thundering herd

- `proxy_cache_use_stale` serves an expired entry when the backend fails or times out. With `updating` it also serves stale content while the entry is being refreshed.
- `proxy_cache_background_update on` refreshes the entry in a background subrequest while the client gets the stale copy.
- `proxy_cache_lock on` lets only one request populate a missing entry; others wait for it instead of all hitting the backend at once (the "thundering herd" after a cache flush).

### `$upstream_cache_status`

| Value | Meaning |
|---|---|
| `MISS` | not in cache, fetched from the backend |
| `HIT` | served from cache |
| `EXPIRED` | entry expired, fetched again |
| `STALE` | stale entry served because of `proxy_cache_use_stale` |
| `UPDATING` | stale entry served while it is being updated |
| `REVALIDATED` | entry revalidated with the backend (`proxy_cache_revalidate`) |
| `BYPASS` | cache skipped because of `proxy_cache_bypass` |

Expose it as a response header in staging or log it: it is the quickest way to see whether caching works.

## Browser cache vs proxy cache

`proxy_cache` stores responses on the nginx side, shared by all clients. `expires` and `add_header Cache-Control` control the cache in the **browser** and in CDNs. They are independent: a response can be cached in nginx for 10 seconds and in browsers not at all.

## Interview questions

- Which content types should be compressed, and why is there a minimum length?
- What does `gzip_vary on` add, and why does it matter for CDNs?
- How do `gzip` and `gzip_static` differ?
- Why might nginx not cache a backend response even with `proxy_cache_valid` set?
- What do `proxy_cache_use_stale updating` and `proxy_cache_lock` protect against?
