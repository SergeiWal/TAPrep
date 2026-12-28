## How navigation works in the App Router

The first visit to a page is a normal document request: the server returns HTML and the RSC payload. After hydration, navigation is **client-side**: the router fetches the RSC payload of the next route and merges it into the current tree. Shared layouts are not re-rendered, client state is preserved and the browser does not reload the page.

Four tools trigger navigation:

| Tool | Where | Use |
|---|---|---|
| `<Link href>` | Server or client | Default way; prefetches the target |
| `useRouter()` from `next/navigation` | Client | `push`, `replace`, `back`, `refresh`, `prefetch` after an event |
| `redirect()` / `permanentRedirect()` | Server Components, Server Functions, Route Handlers | Redirect during rendering or after a mutation |
| Native `history.pushState` | Client | Updating the URL without a server round trip, for example filters |

```tsx
'use client';
import { useRouter } from 'next/navigation';

export function SaveButton() {
  const router = useRouter();
  return <button onClick={async () => { await save(); router.push('/done'); }}>Save</button>;
}
```

`useRouter` from `next/router` belongs to the Pages Router and does not work in `app`.

## Prefetching

`<Link>` prefetches routes in production when the link enters the viewport (in development prefetching is disabled). What is prefetched depends on the route:

- a fully static route is prefetched completely;
- a dynamic route is prefetched up to its loading state, so the click shows the layout and `loading.tsx` instantly while the rest streams;
- in Next.js 16 with Cache Components and Partial Prefetching, the router prefetches the **App Shell** of each route by default, and `prefetch={true}` on a link also prefetches cached content that depends on the link URL.

`prefetch={false}` turns it off for a link. Next.js 16 also deduplicates shared layouts across prefetches and fetches only parts that are not cached yet.

## The client cache

Visited and prefetched RSC payloads are kept in an in-memory **client cache** (also called the router cache). Back and forward navigation reuse it instantly. How long an entry stays fresh is governed by the `stale` time of `cacheLife` (with Cache Components) or by the `staleTimes` config. The cache is invalidated by:

- `router.refresh()` — re-fetches the current route from the server, keeping client state;
- `revalidatePath`, `updateTag` or `refresh()` called from a Server Action;
- a hard reload.

## Reading the URL in components

| Hook | Returns |
|---|---|
| `usePathname()` | The current path, for example `/blog/hello` |
| `useSearchParams()` | A read-only `URLSearchParams` |
| `useParams()` | The dynamic params of the current route |
| `useSelectedLayoutSegment()` | The active child segment below a layout |

These are client hooks. In a statically prerendered route, a component that calls `useSearchParams()` should be inside `<Suspense>`, because the query is unknown at build time; otherwise the client rendering of everything up to the nearest boundary is deferred.

## Soft versus hard navigation

| | Soft | Hard |
|---|---|---|
| Trigger | `<Link>`, `router.push` within the same root layout | First load, refresh, different root layout, external URL |
| What is fetched | RSC payload | HTML document |
| Client state | Preserved in shared layouts | Lost |
| Parallel route slots without a match | Keep their last page | Render `default.tsx` |

## Interview questions

- What does the router fetch on a client-side navigation?
- When and what does `<Link>` prefetch?
- How do you make the router re-fetch the current page after data changed?
- Why should a component with `useSearchParams()` be wrapped in `<Suspense>`?
- What is the difference between soft and hard navigation?
