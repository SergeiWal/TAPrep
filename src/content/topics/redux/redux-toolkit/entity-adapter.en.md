## Why normalise state

Storing collections as nested arrays causes problems: the same entity appears in several places and copies drift apart, updating one item means scanning and copying arrays, and deep nesting makes immutable updates verbose. The Redux docs recommend a **normalised** shape, like tables in a database:

```ts
{
  posts: {
    ids: ['p2', 'p1'],                       // order
    entities: {                              // lookup by id
      p1: { id: 'p1', title: 'Hello', authorId: 'u1' },
      p2: { id: 'p2', title: 'Redux', authorId: 'u2' },
    },
  },
  users: { ids: ['u1', 'u2'], entities: { /* … */ } },
}
```

- each entity is stored **once**, other entities reference it by id;
- lookup by id is `O(1)`;
- `ids` keeps the order; updating an entity does not touch the array.

## `createEntityAdapter`

RTK generates the reducers and selectors for this shape:

```ts
import { createEntityAdapter, createSlice } from '@reduxjs/toolkit';

const postsAdapter = createEntityAdapter<Post>({
  // selectId: (post) => post.slug,       // default: entity.id
  sortComparer: (a, b) => b.date.localeCompare(a.date),
});

const postsSlice = createSlice({
  name: 'posts',
  initialState: postsAdapter.getInitialState({ status: 'idle' }), // { ids: [], entities: {}, status }
  reducers: {
    postAdded: postsAdapter.addOne,
    postUpdated: postsAdapter.updateOne,  // payload: { id, changes }
    postRemoved: postsAdapter.removeOne,  // payload: id
    postsReceived(state, action) {
      state.status = 'idle';
      postsAdapter.upsertMany(state, action.payload);
    },
  },
});

export const { selectAll: selectAllPosts, selectById: selectPostById } =
  postsAdapter.getSelectors((state: RootState) => state.posts);
```

## The CRUD methods

| Method | Behaviour |
|---|---|
| `addOne` / `addMany` | add; existing ids are **ignored** |
| `setOne` / `setMany` | add or **replace** the whole entity |
| `setAll` | replace all entities |
| `upsertOne` / `upsertMany` | add, or **shallow-merge** into an existing entity |
| `updateOne` / `updateMany` | `{ id, changes }` shallow-merge into an existing entity; a missing id is ignored |
| `removeOne` / `removeMany` / `removeAll` | remove |

Each method works both as a case reducer (`postAdded: adapter.addOne`) and as a helper inside a reducer (`adapter.addOne(state, entity)`), and also on a plain state outside Immer.

With a `sortComparer` the `ids` array is kept sorted on every change; without it `ids` keep insertion order.

## Selectors

`adapter.getSelectors(selectSliceState)` returns `selectIds`, `selectEntities`, `selectAll`, `selectTotal` and `selectById(state, id)`. `selectAll` is memoised: it returns the same array while `ids` and `entities` are unchanged. Without an argument, `getSelectors()` returns selectors that take the slice state directly.

## Relations

Store references as ids (`authorId`) and join them in selectors: `selectPostsByAuthor = createSelector([selectAllPosts, (s, id) => id], (posts, id) => posts.filter((p) => p.authorId === id))`. Libraries such as `normalizr` convert nested API responses into this shape.

## Interview questions

- Why do the Redux docs recommend normalised state?
- What is the difference between `addOne`, `setOne`, `upsertOne` and `updateOne`?
- What does `sortComparer` change?
- How do you get globalised selectors from an entity adapter?
