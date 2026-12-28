## How components reach the store

`<Provider store={store}>` puts the store into React context. Components then use two hooks:

- `useDispatch()` returns `store.dispatch`;
- `useSelector(selector, equalityFn?)` reads a value from the state and keeps the component updated.

The context carries the **store**, not the state, so a state change does not re-render the whole tree through context. Each `useSelector` subscribes to the store on its own (through React's `useSyncExternalStore`).

## When `useSelector` re-renders

After **every** dispatched action, each mounted `useSelector`:

1. runs its selector against the new state;
2. compares the result with the previous one — by **reference** (`===`) by default;
3. forces a re-render only if they differ.

```ts
const count = useSelector((s) => s.todos.length);          // number: re-renders when it changes
const todos = useSelector((s) => s.todos);                  // existing reference: when todos change
const view = useSelector((s) => ({ a: s.a, b: s.b }));      // new object: re-renders on EVERY action
```

Fixes for the last line:

| Approach | Code |
|---|---|
| several calls | `const a = useSelector((s) => s.a); const b = useSelector((s) => s.b);` |
| shallow comparison | `useSelector((s) => ({ a: s.a, b: s.b }), shallowEqual)` |
| memoised selector | `useSelector(selectView)` with `createSelector` |

`shallowEqual` compares the own keys of two objects with `===` — one level deep. React-Redux 9 also has dev-mode checks: `stabilityCheck` runs your selector twice and warns if it returns different references for the same state, `identityFunctionCheck` warns when the selector returns the whole state.

Since selectors run after every action, they must be **cheap**: expensive derivations belong in memoised selectors.

## Batching

React 18 batches state updates from any source — event handlers, timeouts, promises — into one render. Several dispatches in a row therefore produce one re-render of a component, not one per dispatch. React-Redux's old `batch()` API is no longer needed: in React-Redux 9 it simply calls its callback.

## Rendering order, stale props and zombie children

React-Redux guarantees that subscriptions are notified **top-down**: a parent's selectors run before its children's, so a child is never asked to render with props from an older state than the store. The classic "zombie child" problem — a child selecting an item that the parent has just removed — is handled by running selectors during render with the latest props, but selectors should still be defensive: `state.todos.entities[id]?.title`.

## Performance patterns

- **Select ids in lists, data in items.** A list component selects `selectTodoIds`; each `TodoItem` selects its own todo by id. Changing one todo re-renders only that item.
- **Keep references stable.** Normalised state and immutable updates with structural sharing mean untouched items keep their references, so `React.memo` and selectors skip work.
- **`React.memo`** on list items prevents re-renders caused by the parent rendering, which `useSelector` does not cover.
- **Do not select more than you render.** Selecting a whole slice re-renders on any change in it.

## `connect`

The legacy higher-order component `connect(mapState, mapDispatch)(Component)` still works and is equivalent in behaviour; the docs recommend hooks for new code. `connect` compares the `mapState` result shallowly by default, which is why old code returning objects from `mapState` did not have the re-render problem that `useSelector` has.

## Interview questions

- What does `useSelector` do after each dispatch, and when does it re-render?
- Why does returning an object literal from a selector re-render on every action, and how do you fix it?
- What does React 18 batching change for multiple dispatches?
- How do you structure a large list so that editing one item re-renders only that item?
