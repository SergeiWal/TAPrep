## Memoised selectors

`createSelector` (from Reselect, re-exported by RTK) builds a selector that **remembers** its last results. It takes **input selectors** and a **result function**:

```ts
import { createSelector } from '@reduxjs/toolkit';

const selectTodos = (state: RootState) => state.todos;
const selectFilter = (state: RootState) => state.filter;

const selectVisibleTodos = createSelector(
  [selectTodos, selectFilter],               // input selectors
  (todos, filter) =>                          // result function
    filter === 'all' ? todos : todos.filter((t) => (filter === 'done' ? t.done : !t.done)),
);
```

On every call:

1. All input selectors run with the same arguments.
2. Their results are compared with the results of a previous call **by reference** (`===`).
3. If all are the same, the cached output is returned — the result function does **not** run, and the output reference is the same as before.
4. Otherwise the result function runs and its output is cached.

So `selectVisibleTodos(state)` after an unrelated action (say, a theme toggle) returns the **same array**, and `useSelector` does not re-render.

## Inspecting a selector

| Method | Purpose |
|---|---|
| `recomputations()` | how many times the result function has run |
| `resetRecomputations()` | reset that counter |
| `dependencyRecomputations()` | how many times the arguments memoisation missed |
| `lastResult()` | the last output |
| `resultFunc` | the raw result function, handy for unit tests |

```ts
selectVisibleTodos(state);
selectVisibleTodos({ ...state, theme: 'dark' }); // todos and filter unchanged
selectVisibleTodos.recomputations(); // 1
```

## Input selectors must be cheap and stable

Input selectors run on **every** call, so they should only **extract** values: `(state) => state.todos`, `(state, id) => id`. If an input selector transforms data — `(state) => state.todos.map((t) => t.id)` — it returns a new array each time, the comparison always fails, and the result function recomputes on every call. Put transformations in the result function.

Reselect 5 helps in development with two checks (both on `'once'` by default): **inputStabilityCheck** runs the input selectors twice with the same arguments and warns if the results differ by reference; **identityFunctionCheck** warns when the result function just returns its first input (`(todos) => todos`), which is a useless memoisation.

## Parameters

Extra arguments are passed to every input selector. Pick them out with a small input selector:

```ts
const selectTodosByTag = createSelector(
  [selectTodos, (state: RootState, tag: string) => tag],
  (todos, tag) => todos.filter((t) => t.tags.includes(tag)),
);
selectTodosByTag(state, 'work');
```

## Composition

Memoised selectors can be inputs of other memoised selectors:

```ts
const selectVisibleCount = createSelector([selectVisibleTodos], (todos) => todos.length);
```

A chain recomputes only the links whose inputs changed.

## Options

`createSelector(inputs, resultFn, { memoize, argsMemoize, devModeChecks })` lets you change the memoisation strategy for the result function (`memoize`) and for the arguments (`argsMemoize`). Both default to `weakMapMemoize` in Reselect 5 — covered in the next article. `createSelector.withTypes<RootState>()` pre-types the state argument.

## Interview questions

- How does `createSelector` decide whether to recompute?
- Why must input selectors not use `map` or `filter`?
- How do you pass a parameter such as an id to a memoised selector?
- What do `recomputations()` and the dev-mode checks help you find?
