## Keep state minimal, derive the rest

The Redux docs recommend storing the **minimal** state and computing everything else from it. A list of todos is state; "the number of open todos", "todos matching the filter" and "is the list empty" are **derived data**. Storing derived values duplicates information, and every update must then keep the copies in sync — a source of bugs.

```ts
// ❌ stored derived data
{ todos: [...], openCount: 3, visibleTodos: [...] }

// ✅ minimal state; derived values come from selectors
{ todos: [...], filter: 'open' }
```

## What a selector is

A **selector** is a function `(state, ...args) => value` that reads or derives data from the Redux state.

```ts
const selectTodos = (state: RootState) => state.todos;
const selectFilter = (state: RootState) => state.filters.status;
const selectTodoById = (state: RootState, id: string) => state.todos.find((t) => t.id === id);
```

Selectors give you:

- **Encapsulation** of the state shape: components ask for "the visible todos", not for `state.todos.items`. When the shape changes, only selectors change.
- **Reuse**: the same derivation in many components and in thunks or listeners (`selectX(getState())`).
- **Testability**: plain functions of state.
- **Performance**, once memoised (next article).

## Where to put them and how to name them

Define selectors next to the slice that owns the state, export them, and name them `selectThing`. RTK's `createSlice` has a `selectors` field: functions receive the slice state, and `slice.selectors.selectThing(rootState)` handles the lookup of the slice in the root state.

```ts
const todosSlice = createSlice({
  name: 'todos',
  initialState,
  reducers: { /* … */ },
  selectors: {
    selectOpenCount: (todos) => todos.filter((t) => !t.done).length,
  },
});
export const { selectOpenCount } = todosSlice.selectors;
```

## Selectors and `useSelector`

`useSelector(selector)` runs the selector after **every** dispatched action and re-renders the component when the result is a **different reference** than last time (`===`). That makes the kind of value the selector returns important:

| Selector returns | Re-render behaviour |
|---|---|
| a primitive (`number`, `string`, `boolean`) | only when the value changes |
| an existing object from state (`state.todos`) | only when that object is replaced |
| a **new** array/object built on each call (`filter`, `map`, `{ a, b }`) | **every** action, even unrelated ones |

```ts
// re-renders on every dispatch: filter() returns a new array each time
const visible = useSelector((state) => state.todos.filter((t) => !t.done));
```

The fixes are: return primitives or existing references where possible, call `useSelector` several times for separate values, pass `shallowEqual` as the equality function for a small object, or **memoise** the selector so the same inputs give the same output reference.

## Selectors as the only reader

A useful rule: components and side-effect code read state **only** through selectors. That keeps knowledge of the state shape in one place and makes refactoring a slice cheap. Combined with normalised state, selectors are also where entities are joined back together for display.

## Interview questions

- Why should derived data not be stored in the Redux state?
- What advantages do selectors give besides convenience?
- Why does `useSelector((s) => s.todos.filter(...))` re-render on every action?
- Where do you define selectors in an RTK code base?
