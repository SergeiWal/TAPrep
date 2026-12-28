## Automated refetching with tags

After a mutation changes data on the server, the cached queries that showed the old data must refetch. RTK Query does this with **tags**: queries declare which tags their data **provides**, mutations declare which tags they **invalidate**, and every subscribed query whose provided tags were invalidated refetches automatically.

```ts
const api = createApi({
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
  tagTypes: ['Post'],
  endpoints: (build) => ({
    getPosts: build.query<Post[], void>({
      query: () => '/posts',
      providesTags: (result = []) => [
        ...result.map(({ id }) => ({ type: 'Post' as const, id })),
        { type: 'Post' as const, id: 'LIST' },
      ],
    }),
    getPost: build.query<Post, string>({
      query: (id) => `/posts/${id}`,
      providesTags: (result, error, id) => [{ type: 'Post', id }],
    }),
    addPost: build.mutation<Post, NewPost>({
      query: (body) => ({ url: '/posts', method: 'POST', body }),
      invalidatesTags: [{ type: 'Post', id: 'LIST' }],
    }),
    editPost: build.mutation<Post, Pick<Post, 'id'> & Partial<Post>>({
      query: ({ id, ...patch }) => ({ url: `/posts/${id}`, method: 'PATCH', body: patch }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Post', id }],
    }),
  }),
});
```

## Tag forms

- `tagTypes` lists the allowed tag names.
- A tag is a string (`'Post'`) or an object (`{ type: 'Post', id: 1 }`). A string is the same as `{ type: 'Post' }` without an id.
- `providesTags` / `invalidatesTags` accept an array or a function `(result, error, arg) => tags`. The function form lets tags depend on the response (ids in the result) or the argument.

## Matching rules

| Invalidated tag | Invalidates queries that provided |
|---|---|
| `'Post'` (no id) | **any** `Post` tag — with or without an id |
| `{ type: 'Post', id: 5 }` | exactly `{ type: 'Post', id: 5 }` |

A specific id does **not** invalidate a query that provided only the general `'Post'` tag. That asymmetry is what the `LIST` pattern builds on.

## The `LIST` pattern

The list query provides a tag per item **and** a special `{ type: 'Post', id: 'LIST' }`:

- **Adding** a post invalidates `LIST`: only the list refetches; individual post queries stay cached.
- **Editing** post 5 invalidates `{ type: 'Post', id: 5 }`: the detail query for 5 and the list (which provided the tag for 5) refetch; other details do not.
- **Deleting** post 5 invalidates the same id tag, so the list refetches and the item disappears.

Without the pattern, invalidating the general `'Post'` refetches every post query in the app after any change.

## Only subscribed queries refetch

Invalidation refetches entries that currently have **subscriptions**. Unused entries (waiting for `keepUnusedDataFor` to expire) are simply marked stale and removed or refetched the next time someone subscribes. So invalidation never triggers requests for data nobody is looking at.

## Errors and manual invalidation

If a query failed, `result` is `undefined` in the `providesTags` function — return a tag anyway (often the `LIST` tag), or a later successful mutation will not trigger a retry. Tags can also be invalidated outside mutations with `dispatch(api.util.invalidateTags([{ type: 'Post', id: 'LIST' }]))`, for example after a WebSocket message says the data changed.

## Interview questions

- How do `providesTags` and `invalidatesTags` work together?
- Does invalidating `{ type: 'Post', id: 5 }` refetch a query that provided only `'Post'`?
- Explain the `LIST` tag pattern.
- Why does invalidation not refetch unused cache entries?
