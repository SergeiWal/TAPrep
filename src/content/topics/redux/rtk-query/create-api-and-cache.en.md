## What RTK Query solves

Fetching server data with thunks means writing the same code again and again: loading and error flags, storing results, avoiding duplicate requests, deciding when data is stale, refetching after a change. **RTK Query** is a data-fetching and caching layer built into Redux Toolkit that generates all of it from a declarative description of your endpoints. Server data lives in a cache managed by RTK Query rather than in hand-written slices.

## `createApi`

```ts
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const api = createApi({
  reducerPath: 'api',                                   // where the cache lives in the store (default 'api')
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),       // a thin fetch wrapper
  endpoints: (build) => ({
    getPosts: build.query<Post[], void>({ query: () => '/posts' }),
    getPost: build.query<Post, string>({
      query: (id) => `/posts/${id}`,
      transformResponse: (response: { data: Post }) => response.data,
    }),
    addPost: build.mutation<Post, NewPost>({
      query: (body) => ({ url: '/posts', method: 'POST', body }),
    }),
  }),
});

export const { useGetPostsQuery, useGetPostQuery, useAddPostMutation } = api;
```

Add the cache reducer and the middleware to the store:

```ts
const store = configureStore({
  reducer: { [api.reducerPath]: api.reducer },
  middleware: (getDefault) => getDefault().concat(api.middleware),
});
```

The middleware manages subscriptions, cache lifetimes, polling and invalidation; without it nothing expires or refetches.

| Piece | Role |
|---|---|
| `build.query` | reads data; results are cached per argument |
| `build.mutation` | changes data on the server; not cached as queries are |
| `baseQuery` | how requests are sent; `fetchBaseQuery` or a custom function |
| `queryFn` | replaces `query` + `baseQuery` for one endpoint (local data, a SDK, several calls) |
| `fakeBaseQuery()` | a base query for APIs where every endpoint uses `queryFn` |
| `api.endpoints.getPost.initiate(arg)` / `.select(arg)` | the same machinery without React hooks |

The docs recommend **one API slice per base URL**: all endpoints of one server in one `createApi`, so tags can invalidate across them.

## How the cache works

Every query result is a **cache entry** keyed by the endpoint name plus the **serialized arguments**: `getPost("1")` and `getPost("2")` are separate entries; two components calling `useGetPostQuery("1")` share one.

- **Deduplication**: if a request for the same entry is in flight, a second subscriber waits for it instead of sending another.
- **Subscriptions as reference counting**: each component using the hook adds a subscription to the entry. While at least one exists, the data stays.
- **`keepUnusedDataFor`** (default **60 seconds**): after the last subscription is removed, the entry is kept for this time; if a new subscriber comes, it gets the cached data immediately; otherwise the entry is removed.

## Controlling refetching

| Option | Effect |
|---|---|
| `refetchOnMountOrArgChange` | refetch when a component mounts (or after N seconds) even if cached data exists |
| `refetchOnFocus` / `refetchOnReconnect` | refetch when the window regains focus / the network comes back — requires `setupListeners(store.dispatch)` |
| `pollingInterval` | refetch every N ms while subscribed |
| `skip: true` or `skipToken` | do not run the query yet (for example, until an id is known) |

The hook returns `{ data, error, isLoading, isFetching, isSuccess, refetch }`: `isLoading` is true only for the first load of an entry, `isFetching` for any request including refetches.

## Interview questions

- What does RTK Query replace in a thunk-based code base?
- How is a cache entry identified, and when are two components served by one request?
- What happens to cached data after the last component unsubscribes?
- What is the difference between `isLoading` and `isFetching`?
