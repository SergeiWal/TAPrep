## Memoisation strategies

Reselect 5 ships three memoisers. `createSelector` uses one for the arguments (`argsMemoize`) and one for the input-selector results (`memoize`).

| Memoiser | Cache | Good for |
|---|---|---|
| `weakMapMemoize` (default) | a tree of `WeakMap`/`Map` keyed by each argument — effectively unlimited, garbage-collected with the keys | selectors called with different parameters from several components |
| `lruMemoize` | the last `maxSize` calls (default 1), with configurable `equalityCheck` and `resultEqualityCheck` | the Reselect 4 behaviour; custom equality |
| `unstable_autotrackMemoize` | tracks which fields of the state were actually read | experimental; nested-field access patterns |

### Why the default changed

With Reselect 4's cache of size 1, a selector shared by two components with different arguments **thrashes**:

```ts
const selectByTag = createSelector([selectTodos, (s, tag) => tag], filterByTag);
selectByTag(state, 'work'); // compute
selectByTag(state, 'home'); // compute — cache held 'work'
selectByTag(state, 'work'); // compute again
```

`weakMapMemoize` keeps a cache entry per argument combination, so the third call is a hit. With `lruMemoize` and `maxSize: 1` all three calls recompute.

`resultEqualityCheck` (lruMemoize, and also accepted by weakMapMemoize) is useful when inputs change but the output is often *equal*: pass `shallowEqual` and the previous reference is returned when the new array has the same elements.

## Selector factories

Before Reselect 5, the standard fix for thrashing was a **selector factory** — a function that creates a new memoised selector per component instance:

```ts
const makeSelectItemsByCategory = () =>
  createSelector([selectItems, (state, category) => category], (items, category) =>
    items.filter((i) => i.category === category),
  );

function CategoryList({ category }) {
  const selectItemsByCategory = useMemo(makeSelectItemsByCategory, []);
  const items = useSelector((state) => selectItemsByCategory(state, category));
}
```

Each instance has its own cache, so components do not evict each other. Factories are still the right tool when you use `lruMemoize`, need per-instance `resultEqualityCheck`, or want to bound memory per component.

## Common mistakes

| Mistake | Symptom | Fix |
|---|---|---|
| Input selector transforms data (`map`, `filter`, `Object.values`) | recomputes on every call | extract raw values; transform in the result function |
| Identity result function `(x) => x` | memoisation adds nothing | use the plain input selector |
| Memoising trivial field access | extra code, no benefit | a plain function is fine for `state.user.name` |
| Returning a new object from a non-memoised selector in `useSelector` | re-render on every action | memoise, split into several `useSelector`, or `shallowEqual` |
| Selecting the whole state or a large slice | component re-renders on any change | select only the fields it renders |
| Passing a new object/array as an argument (`select(state, { id })`) | argument memoisation always misses | pass primitives |
| Defining `createSelector` inside a component body | a new selector — and an empty cache — on every render | define at module level or in `useMemo` |

## When to memoise

Memoise when a selector **derives** a new reference (arrays, objects) or does expensive work. Do not memoise selectors that return a primitive or an existing reference — `useSelector` already compares them cheaply.

## Interview questions

- Why did Reselect 5 switch the default memoiser to `weakMapMemoize`?
- What is a selector factory and when is it still needed?
- What does `resultEqualityCheck` change?
- Name three ways to break memoisation by accident.
