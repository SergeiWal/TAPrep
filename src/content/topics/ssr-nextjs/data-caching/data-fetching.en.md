## Fetch where you render

In the App Router a Server Component fetches its own data. There is no `getServerSideProps` and no API layer between the component and the source: the component is `async` and awaits a `fetch`, an ORM query or a file read.

```tsx
export default async function Page() {
  const res = await fetch('https://api.example.com/posts');
  const posts: Post[] = await res.json();
  return <PostList posts={posts} />;
}
```

Do not call your own Route Handler from a Server Component: it adds an HTTP round trip to the same server. Call the data function directly.

## Sequential versus parallel

Each `await` in a component body waits before the next line starts. Two independent requests written one after another form a **waterfall**:

```tsx
// ❌ sequential: total time = a + b
const artist = await getArtist(id);
const albums = await getAlbums(id);

// ✅ parallel: total time = max(a, b)
const [artist, albums] = await Promise.all([getArtist(id), getAlbums(id)]);
```

Sequential fetching is correct only when one request needs the result of another. Nested components create waterfalls too: a child that fetches only after its parent finished fetching. Two ways to break them:

- start the promises early in the parent and pass them down; children read them with `use()` (on the client) or `await` (on the server);
- split slow parts into separate components behind `<Suspense>`, so they stream independently instead of blocking each other.

## Request memoization

The same data is often needed in several places of one render: a layout, a page and `generateMetadata`. Passing it down is impossible because they render in parallel. Instead:

- `fetch` calls with the same URL and options (GET) are **memoized** for the duration of one server render, so repeated calls hit the network once;
- for ORM and other non-`fetch` sources, wrap the function in React `cache`:

```ts
import { cache } from 'react';
import 'server-only';

export const getUser = cache(async (id: string) => {
  return db.user.findUnique({ where: { id } });
});
```

`cache` keys results by arguments (compared by identity for objects) and lives only for one request. It is not a persistent cache: the next request starts empty. Persistent caching is the job of `use cache` (Cache Components) or the Data Cache of the previous model.

## Preloading

Combine `cache` with a fire-and-forget call to start a request before a blocking step:

```ts
export const preload = (id: string) => {
  void getItem(id);
};

// in the page
preload(id);
const allowed = await checkAccess(); // runs while getItem is already loading
```

## Streaming instead of blocking

A slow fetch at the top of a page delays everything. Move it into the component that needs it and wrap that component in `<Suspense>` (or add `loading.tsx`): the rest of the page streams immediately. With Cache Components, uncached data outside of `<Suspense>` is reported by Next.js as a blocking route, because it would prevent a static shell.

## Fetching on the client

Client-side fetching is still valid for data that changes after load or depends on interaction: polling, infinite lists, search-as-you-type. Options:

| Approach | When |
|---|---|
| Promise from a Server Component + `use()` in a Client Component | Initial data known on the server, rendered by an interactive component |
| SWR or TanStack Query | Polling, mutations with optimistic UI, caching across components |
| Route Handler as an API for the client | Third-party consumers, webhooks, non-React clients |

## Interview questions

- Why is calling your own Route Handler from a Server Component an anti-pattern?
- How do you turn a request waterfall into parallel requests?
- What is the difference between React `cache` and a persistent data cache?
- How do a layout and a page share data without prop drilling?
- When is client-side data fetching still the right choice in the App Router?
