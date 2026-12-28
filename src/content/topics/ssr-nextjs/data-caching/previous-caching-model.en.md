## Why the previous model still matters

Cache Components are opt-in in Next.js 16. Apps without `cacheComponents: true` — and most existing code bases and interview questions — use the **previous caching model**, where Next.js decides per route whether it is static or dynamic and caches several layers implicitly.

## Four layers

| Layer | What it stores | Where | Lifetime |
|---|---|---|---|
| Request memoization | Results of `fetch` GET calls with the same URL and options | Server memory | One render |
| Data Cache | `fetch` responses opted into caching, `unstable_cache` results | Server (persistent, across requests and deployments with a shared handler) | Until revalidated |
| Full Route Cache | Rendered HTML and RSC payload of static routes | Server / CDN | Until revalidated or redeployed |
| Router Cache | RSC payloads of visited and prefetched routes | Browser memory | Session, governed by `staleTimes` |

## Defaults changed in Next.js 15

Next.js 14 cached aggressively; Next.js 15 reversed the most surprising defaults:

| Behaviour | Next.js 14 | Next.js 15 and later |
|---|---|---|
| `fetch` without options | Cached (`force-cache`) | Not cached |
| `GET` Route Handlers | Cached | Not cached |
| Router Cache for dynamic pages | 30 seconds | 0 (re-fetched on navigation) |

Opt in per request:

```ts
await fetch(url, { cache: 'force-cache' });            // cache indefinitely
await fetch(url, { next: { revalidate: 3600 } });      // cache for an hour
await fetch(url, { next: { tags: ['posts'] } });       // tag for on-demand revalidation
await fetch(url, { cache: 'no-store' });               // never cache
```

For non-`fetch` sources, `unstable_cache(fn, keyParts, { tags, revalidate })` puts results in the Data Cache.

## Static or dynamic rendering

At build time Next.js tries to prerender each route. A route becomes **dynamic** (rendered per request) when, during rendering, it:

- calls a Request-time API: `cookies()`, `headers()`, `connection()`, `draftMode()`, or reads `searchParams`;
- uses `fetch` with `cache: 'no-store'` or `revalidate: 0`;
- sets `export const dynamic = 'force-dynamic'` or `export const revalidate = 0`.

Otherwise the route is static and stored in the Full Route Cache. If some data has a time-based `revalidate`, the route is regenerated in the background like ISR; the lowest `revalidate` among the layouts, page and fetches of the route wins.

## Route segment config

```ts
export const dynamic = 'auto';    // 'auto' | 'force-dynamic' | 'error' | 'force-static'
export const revalidate = false;  // false | 0 | number of seconds
export const fetchCache = 'auto'; // advanced override of fetch defaults
```

- `force-dynamic` renders every request and disables caching of `fetch`;
- `force-static` prerenders and makes `cookies()`, `headers()` and `useSearchParams()` return empty values;
- `error` prerenders and fails the build if anything dynamic is used — the App Router equivalent of `getStaticProps`.

The values must be statically analyzable: `revalidate = 600` works, `revalidate = 60 * 10` does not.

## Typical surprises

| Symptom | Cause |
|---|---|
| A page shows old data after a deploy-free data change | Static route in the Full Route Cache without revalidation |
| A route unexpectedly became dynamic | A component deep in the tree reads `cookies()` or `searchParams` |
| Data refreshed on the server, but the open tab shows old content | The Router Cache in the browser; call `router.refresh()` or revalidate from a Server Action |
| `revalidate` seems ignored | A layout or fetch in the same route has a lower value |

## Interview questions

- Name the four caching layers of the previous model and their lifetimes.
- Which caching defaults changed in Next.js 15?
- What makes a route dynamic in the previous model?
- What do `force-static` and `dynamic = 'error'` do?
- How is the revalidation interval of a route computed when several fetches set different values?
