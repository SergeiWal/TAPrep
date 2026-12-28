## How Immer works

RTK's `createSlice` and `createReducer` run case reducers through **Immer**. Your reducer receives a **draft** — a Proxy around the current state. Immer records every assignment, `push` or `delete` you make on the draft, and when the reducer returns it produces a new immutable state: changed objects are copied, untouched branches keep their references.

```ts
todoToggled(state, action) {
  const todo = state.find((t) => t.id === action.payload);
  todo.done = !todo.done; // looks like mutation, produces a copy of the array and of this todo
}
```

## The rules

| Rule | Example | Why |
|---|---|---|
| Mutate the draft **or** return a new value — never both | `state.items.push(x); return state.items;` ❌ | Immer cannot tell which result you meant and throws |
| Returning `undefined` means "use the draft" | `(state) => { state.x = 1; }` ✅ | so to replace the state with `undefined` you must return `nothing` |
| Reassigning the parameter does nothing | `state = initialState;` ❌ | it changes a local variable, not the draft — `return initialState` instead |
| Arrow shorthand returns the assignment | `(state) => state.x = 1` ❌ | returns `1` *and* mutates — use braces: `(state) => { state.x = 1; }` |
| Primitive state is replaced by returning | `(count) => count + 1` ✅ | a number has nothing to mutate |
| Do not leak drafts | storing `state.items` in a variable outside the reducer ❌ | the Proxy is revoked after the reducer ends |

Returning a new value is still allowed and often clearer for full replacements:

```ts
cleared: () => [],
received: (_state, action) => action.payload,
```

## Debugging drafts

`console.log(state)` inside a reducer prints a Proxy. Use `current(state)` to get a plain snapshot of the draft as it is now, and `original(state)` to get the value before the reducer started. Both come from `@reduxjs/toolkit`.

## What Immer does not change

- Reducers must still be **pure**: Immer only handles immutability, not side effects.
- Code **outside** `createSlice`/`createReducer` (selectors, components, thunks) does not get drafts — mutating state there is a real mutation, and in development the immutability middleware throws.
- Immer freezes the state it produces (auto-freeze is on by default), so an accidental mutation later fails loudly.

## Performance

Immer adds a small overhead per update and is not a concern for typical UI state. For very large arrays updated in tight loops, consider writing an explicit immutable update or normalising the data (an entity adapter turns many array scans into keyed lookups).

## Interview questions

- What does Immer pass to a case reducer, and how does it produce the next state?
- Why does `(state) => state.value = 5` throw in `createSlice`?
- How do you reset a slice to its initial state?
- How do you log the current value of a draft?
