## A new default: dynamic unless cached

Next.js 16 introduced **Cache Components**, enabled with `cacheComponents: true` in `next.config.ts` (according to the Next.js 16.5 docs, apps created with the recommended `create-next-app` defaults already have it on). The model inverts the old heuristics:

- nothing is cached implicitly — not even `fetch`;
- data that must be fresh per request is wrapped in `<Suspense>` and streams;
- data that may be reused is marked with the `use cache` directive and gets an explicit lifetime;
- everything that completes during prerendering — static markup, cached results, Suspense fallbacks — forms the **static shell** (Partial Prerendering).

If a component awaits uncached data or a runtime API (`cookies()`, `headers()`, `searchParams`, dynamic `params`) outside of `<Suspense>`, Next.js reports a blocking route in development and refuses to build that route without a decision: cache it, stream it, or move the access.

## `use cache`

The directive caches the return value of an async function or component. It can be placed at three levels:

```tsx
'use cache'; // file level: every export is cached

export async function getProducts() {
  'use cache'; // function level
  cacheLife('hours');
  cacheTag('products');
  return db.product.findMany();
}

export default async function Page() {
  'use cache'; // component level: the rendered output is cached
  cacheLife('days');
  return <Catalog products={await getProducts()} />;
}
```

The **cache key** is derived from the function identity (its code) and its arguments, including values captured from outer scopes. Arguments and return values must be serializable. Non-serializable values such as JSX `children` can be passed through, but not read inside.

A cached scope cannot call `cookies()` or `headers()` directly — the result would be shared between users. Read the runtime value outside and pass it as an argument (it becomes part of the key), or use `'use cache: private'`, which caches per user in the browser only.

## `cacheLife` profiles

Each cache entry has three times:

| Property | Meaning |
|---|---|
| `stale` | How long the client may use the entry without asking the server |
| `revalidate` | After this, the next request gets the cached value and triggers a background refresh |
| `expire` | After this with no requests, the next request waits for fresh content |

Built-in profiles (Next.js 16): `default` (stale 5 min, revalidate 15 min, never expires), `seconds`, `minutes`, `hours`, `days`, `weeks`, `max` (revalidate 30 days, expire 1 year). Custom profiles live in `next.config.ts`; an inline object works for one-off cases.

Short lifetimes affect prerendering: `revalidate: 0` or `expire` under 5 minutes turns the scope into a dynamic hole resolved at request time, and `stale` under 30 seconds excludes it from prerenders. Of the presets only `seconds` falls under these thresholds.

When a `use cache` scope without its own `cacheLife` contains a shorter-lived nested cache, the outer lifetime silently shrinks; Next.js throws during prerendering if the inner cache is short-lived enough to become a dynamic hole. Always set `cacheLife` explicitly.

## Where entries live

| Variant | Storage |
|---|---|
| Prerendered output | HTML and RSC payload on disk or in the platform store behind a CDN |
| `'use cache'` at runtime | In-memory, per server instance (ephemeral on serverless) |
| `'use cache: remote'` | A configured cache handler shared across instances |
| `'use cache: private'` | Only the browser, per user |

## Random values and time

`Math.random()`, `Date.now()` and `crypto.randomUUID()` produce different values on every run, so Next.js asks you to decide: call `await connection()` (or the newer `io()`) inside `<Suspense>` for a per-request value, or put the call inside `use cache` to share one value until revalidation.

## Interview questions

- What changes when you enable `cacheComponents`?
- What becomes part of the cache key of a `use cache` function?
- Why can a `use cache` function not read `cookies()`, and what are the alternatives?
- Explain `stale`, `revalidate` and `expire`.
- What ends up in the static shell of a route?
