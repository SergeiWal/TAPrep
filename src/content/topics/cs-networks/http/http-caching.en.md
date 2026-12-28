## Who caches

A response can be stored by:

- the browser's **private cache** (one user);
- **shared caches**: CDNs, reverse proxies, corporate proxies (many users).

The same headers control both, with some directives aimed at shared caches only. Caching avoids requests entirely (fresh responses) or makes them cheap (revalidation with a `304`). It is defined in RFC 9111.

## Freshness

A stored response is **fresh** while its age is below its **freshness lifetime**; a fresh response is served without contacting the server.

The lifetime comes from, in order of precedence:

1. `Cache-Control: s-maxage=N` — shared caches only;
2. `Cache-Control: max-age=N` — seconds;
3. `Expires: <HTTP-date>` minus the `Date` header; an invalid `Expires` such as `0` means "already expired";
4. otherwise a cache **may** use heuristics (often 10% of the time since `Last-Modified`), which is why responses without caching headers are sometimes cached unexpectedly.

The **age** is how long the response has existed since the origin generated it. A CDN that held a response for 100 seconds sends `Age: 100`. A simplified version of the RFC calculation, for a response received at `receivedAt`:

```
initialAge = max(receivedAt − Date, Age)        // whichever says it is older
currentAge = initialAge + (now − receivedAt)    // plus time spent in our cache
fresh      = lifetime > currentAge
```

## Cache-Control directives

| Directive | Meaning |
|---|---|
| `max-age=600` | fresh for 600 seconds |
| `s-maxage=3600` | lifetime for shared caches, overriding `max-age` there |
| `no-cache` | may be stored, but **must be revalidated** before every use |
| `no-store` | must not be stored at all (sensitive data) |
| `private` | only the browser may store it (personalised pages) |
| `public` | shared caches may store it, even with `Authorization` |
| `must-revalidate` | once stale, never serve without successful revalidation |
| `immutable` | will never change while fresh: do not revalidate even on reload |
| `stale-while-revalidate=60` | for 60 s after expiry, serve stale and revalidate in the background |
| `stale-if-error=86400` | serve stale if the origin is failing |

The most common confusion: **`no-cache` does not mean "do not cache"**. It means "always check with the server first"; `no-store` is the one that forbids storing.

## Validation and conditional requests

When a response is stale, the cache does not have to download it again. It asks the server whether its copy is still valid, using a **validator**:

- `ETag: "v42"` — an opaque version identifier; the cache sends `If-None-Match: "v42"`;
- `Last-Modified: Tue, 03 Dec 2024 10:00:00 GMT` — the cache sends `If-Modified-Since`.

If nothing changed the server answers **`304 Not Modified`** with no body, and the cache refreshes the stored headers and treats the response as fresh again. Otherwise it gets a normal `200` with the new content.

```http
GET /api/profile HTTP/1.1
If-None-Match: "v42", W/"v41"

HTTP/1.1 304 Not Modified
ETag: "v42"
Cache-Control: max-age=60
```

ETags are **strong** (`"v42"`: byte-for-byte identical) or **weak** (`W/"v42"`: semantically equivalent, e.g. the same content compressed differently). `If-None-Match` uses **weak comparison**: `W/"v42"` matches `"v42"`. `If-None-Match: *` matches any existing representation. `If-Match`, used for optimistic locking on writes, requires strong comparison.

## Vary and cache keys

A cache key is normally the method plus the URL. If the response depends on request headers, `Vary` adds them to the key: `Vary: Accept-Encoding` stores gzip and Brotli versions separately. CDNs let you customise the key (ignore tracking query parameters, include a device-type header) and **purge** objects by URL or tag when content changes.

## A practical strategy

| Resource | Headers | Why |
|---|---|---|
| Fingerprinted assets (`app.3f9a1c.js`, fonts) | `Cache-Control: public, max-age=31536000, immutable` | the URL changes when content changes, so cache forever |
| HTML entry point | `Cache-Control: no-cache` + `ETag` | always revalidate so users get new asset URLs after a deploy |
| Personalised API | `Cache-Control: private, no-cache` or `max-age` of a few seconds | do not leak to shared caches |
| Sensitive data (banking pages) | `Cache-Control: no-store` | nothing on disk |
| Public API on a CDN | `public, s-maxage=60, stale-while-revalidate=30` | absorb traffic at the edge |

Typical bugs: caching `index.html` for a long time (users stuck on an old deploy referencing deleted chunks), forgetting `private` on personalised responses behind a CDN (user A sees user B's data), and changing a file without changing its URL while it is cached as `immutable`.

The browser has more caches than the HTTP cache: the in-memory cache for the current page, the **back/forward cache** (whole pages kept on navigation), service worker caches via the Cache API, and the HTTP/2 push cache (now gone).

## Interview questions

- What is the difference between `no-cache` and `no-store`?
- How is the freshness lifetime determined, and how does `Age` affect it?
- Explain ETag revalidation. What is a weak ETag and which comparison does `If-None-Match` use?
- How do you cache fingerprinted assets and the HTML page, and why differently?
- What does `Vary` do for a CDN? What happens if a personalised response is cached as `public`?
