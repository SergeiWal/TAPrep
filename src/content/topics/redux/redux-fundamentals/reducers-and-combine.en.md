## The rules of a reducer

A reducer is `(state, action) => newState`. Redux relies on three rules:

1. It computes the new state **only** from `state` and `action`.
2. It never **mutates** the existing state; it returns a copy with the changes.
3. It has **no side effects**: no requests, no timers, no randomness (`Math.random`, `Date.now`), no logging that matters, no dispatching.

For an action it does not handle it returns the **same** state reference; for `undefined` state it returns its initial value.

```ts
function counter(state = 0, action) {
  switch (action.type) {
    case 'counter/incremented':
      return state + 1;
    default:
      return state;
  }
}
```

## Why immutability matters

Redux and React-Redux detect changes by **reference**: `prev !== next`. If a reducer mutates `state.items.push(x)` and returns the same object, the store saves it, but every comparison says "nothing changed": `useSelector` does not re-render, memoised selectors return stale results, DevTools shows a history where every snapshot is the same mutated object, and time travel breaks.

## Immutable update patterns

```ts
// object field
return { ...state, status: 'loading' };

// nested object: copy every level on the path
return { ...state, user: { ...state.user, address: { ...state.user.address, city } } };

// add to an array
return [...state, newItem];

// update one item
return state.map((t) => (t.id === id ? { ...t, done: !t.done } : t));

// remove
return state.filter((t) => t.id !== id);
```

Only the objects on the path to the change are copied; untouched items keep their references, which is what lets selectors and `React.memo` skip work. Redux Toolkit's Immer writes these copies for you from "mutating" code.

## Splitting reducers

One function for the whole state becomes unmanageable, so the state is split into **slices**, each owned by its own reducer:

```ts
const rootReducer = combineReducers({ todos: todosReducer, filters: filtersReducer });
// state shape: { todos: [...], filters: {...} }
```

`combineReducers` returns a reducer that:

- calls **every** slice reducer with its own slice of the state and the action;
- builds a new root object only if at least one slice changed — otherwise returns the **previous** root object;
- throws if a slice reducer returns `undefined` (for the init action or any other), because `undefined` almost always means a forgotten `return`.

```ts
function combineReducers(reducers) {
  const keys = Object.keys(reducers);
  return function combination(state = {}, action) {
    let changed = false;
    const next = {};
    for (const key of keys) {
      const prevSlice = state[key];
      const nextSlice = reducers[key](prevSlice, action);
      if (nextSlice === undefined) throw new Error(`Reducer "${key}" returned undefined`);
      next[key] = nextSlice;
      changed = changed || nextSlice !== prevSlice;
    }
    return changed ? next : state;
  };
}
```

## Cross-slice logic

`combineReducers` gives each slice reducer only its own slice. When an update needs data from another slice, options are: put the needed data into the action payload (computed in a thunk with `getState`), handle the same action in several slices, or write a custom root reducer that passes extra arguments. Selectors combine slices for reading.

## Interview questions

- What are the rules a reducer must follow, and why?
- What breaks if a reducer mutates state and returns the same reference?
- How do you immutably update an item nested two levels deep?
- What does `combineReducers` return when no slice changed, and why does it throw on `undefined`?
