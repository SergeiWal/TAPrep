## Mutations

`build.mutation` endpoints send changes to the server. The generated hook returns a trigger and the request state:

```ts
const [addPost, { isLoading, error, reset }] = useAddPostMutation();
await addPost({ title }).unwrap(); // unwrap throws on error, like createAsyncThunk
```

Unlike queries, mutation results are **not** cached for reuse: each call is a new request, and each component's hook tracks its own last call. With `fixedCacheKey: 'shared'` several components share one mutation's state (for example, a "Saving…" indicator elsewhere in the page).

After a mutation, the cache must reflect the change. Three strategies:

| Strategy | How | Trade-off |
|---|---|---|
| Invalidate tags | `invalidatesTags` → affected queries refetch | simplest and always correct; one extra request and a delay |
| Pessimistic update | wait for the response, then write it into the cache | no extra request; UI updates only after the server answers |
| Optimistic update | write the expected result into the cache first, undo if the request fails | instant UI; needs rollback logic |

## `onQueryStarted` and `updateQueryData`

Manual cache updates live in the endpoint's `onQueryStarted` lifecycle:

```ts
editPost: build.mutation<Post, Pick<Post, 'id'> & Partial<Post>>({
  query: ({ id, ...patch }) => ({ url: `/posts/${id}`, method: 'PATCH', body: patch }),
  async onQueryStarted({ id, ...patch }, { dispatch, queryFulfilled }) {
    // optimistic: update the cached getPost(id) right away
    const patchResult = dispatch(
      api.util.updateQueryData('getPost', id, (draft) => {
        Object.assign(draft, patch);          // Immer draft
      }),
    );
    try {
      await queryFulfilled;                   // resolves or rejects with the request
    } catch {
      patchResult.undo();                     // roll back using the recorded patches
    }
  },
}),
```

- `api.util.updateQueryData(endpoint, arg, recipe)` edits an **existing** cache entry with an Immer recipe and returns a `patchResult` with `patches`, `inversePatches` and `undo()`.
- `api.util.upsertQueryData(endpoint, arg, data)` creates or replaces an entry — handy for a pessimistic update that puts the server response straight into `getPost(id)`.
- `queryFulfilled` is a Promise of `{ data, meta }`; `await` it for the pessimistic flavour and update the cache with `data`.

Optimistic updates fit actions where failure is rare and instant feedback matters — likes, toggles, reordering. For complex writes the docs suggest invalidation, or an optimistic update followed by invalidation to resync with the server.

## RTK Query vs `createAsyncThunk`

| | `createAsyncThunk` + slice | RTK Query |
|---|---|---|
| Loading and error state | written by hand in `extraReducers` | generated per cache entry |
| Caching and deduplication | manual | built in |
| Stale data and refetching | manual | tags, `keepUnusedDataFor`, polling, focus/reconnect |
| Shape of stored data | any; you design the slice | the cache, keyed by endpoint and args |
| Good for | client-side workflows, non-HTTP async, complex orchestration | server state: reading and writing remote data |

They coexist: server state in RTK Query, client state (UI, forms, preferences) in slices. Slices can also react to RTK Query actions with `extraReducers` and the endpoint matchers (`api.endpoints.login.matchFulfilled`), for example to store a token after login.

## Interview questions

- What are the three ways to update the cache after a mutation, and their trade-offs?
- Implement an optimistic update with `onQueryStarted`, `updateQueryData` and `undo`.
- What is `fixedCacheKey` for?
- When would you still use `createAsyncThunk` in an app that uses RTK Query?
