## Why Redux Toolkit

Redux Toolkit (RTK) is the official, recommended way to write Redux. It removes the boilerplate of hand-written action types, action creators, switch statements and immutable spreads, and sets up the store with good defaults.

## `configureStore`

```ts
import { configureStore } from '@reduxjs/toolkit';

export const store = configureStore({
  reducer: { todos: todosReducer, filters: filtersReducer }, // passed to combineReducers
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(logger),
  preloadedState,
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
```

| What it sets up | Details |
|---|---|
| Root reducer | an object of slice reducers goes through `combineReducers` |
| Default middleware | thunk; in development also the **immutability** check (throws on state mutation) and the **serializability** check (warns about functions, Promises, class instances in state or actions) |
| DevTools | enabled by default (`devTools: false` turns it off) |
| Enhancers | `enhancers: (getDefaultEnhancers) => getDefaultEnhancers().concat(x)` in RTK 2 |

The `middleware` option is a callback: returning an array replaces the defaults, so you usually extend `getDefaultMiddleware()` with `.concat()` or `.prepend()` instead of listing middleware by hand.

## `createSlice`

A slice bundles the reducer logic and the actions for one feature:

```ts
import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';

const todosSlice = createSlice({
  name: 'todos',
  initialState: [] as Todo[],
  reducers: {
    todoToggled(state, action: PayloadAction<string>) {
      const todo = state.find((t) => t.id === action.payload);
      if (todo) todo.done = !todo.done;     // Immer: "mutation" produces a copy
    },
    todoAdded: {
      reducer(state, action: PayloadAction<Todo>) {
        state.push(action.payload);
      },
      prepare(text: string) {               // runs before dispatch: impure work is fine here
        return { payload: { id: nanoid(), text, done: false } };
      },
    },
  },
  extraReducers: (builder) => {
    builder.addCase(userLoggedOut, () => []);
  },
  selectors: {
    selectOpenCount: (todos) => todos.filter((t) => !t.done).length,
  },
});

export const { todoAdded, todoToggled } = todosSlice.actions; // types 'todos/todoAdded', 'todos/todoToggled'
export default todosSlice.reducer;
```

- Each key in `reducers` generates an action creator with type `` `${name}/${key}` ``.
- A **prepare callback** shapes the payload (and may add `meta` or `error`); it is the place for ids and timestamps, which must not be generated in reducers.
- `extraReducers` handles actions defined **elsewhere** — another slice's events, `createAsyncThunk` lifecycle actions. It generates no action creators.
- `selectors` receive the slice state; `slice.selectors` wraps them to accept the root state (using `reducerPath`, which defaults to `name`).

## `createAction` and `createReducer`

`createSlice` is built on two lower-level helpers that are useful on their own:

```ts
const userLoggedOut = createAction('auth/userLoggedOut');
userLoggedOut.type;                 // 'auth/userLoggedOut'
userLoggedOut.match(action);        // type guard

const counter = createReducer(0, (builder) => {
  builder
    .addCase(increment, (state) => state + 1)
    .addMatcher(isAnyOf(reset, userLoggedOut), () => 0)
    .addDefaultCase((state) => state);
});
```

The builder methods must be called in order: all `addCase`, then `addMatcher`, then at most one `addDefaultCase`. Several matchers can run for one action, in the order they were added. The object notation (`createReducer(0, { [type]: fn })`) was removed in RTK 2 in favour of the builder, which has better TypeScript inference.

## Interview questions

- What does `configureStore` set up that `createStore` does not?
- Why does the `middleware` option take a callback?
- What is the difference between `reducers` and `extraReducers` in `createSlice`?
- What is a prepare callback for?
