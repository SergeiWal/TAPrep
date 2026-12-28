## The guiding principle

The Redux docs recommend testing Redux logic the way the app uses it: **integration tests** that render components with a **real store**, real reducers and real selectors, mocking only the network. Tests that check that a specific action creator returns a specific object, or that a component called `dispatch`, are coupled to implementation details and break on refactoring without catching real bugs.

| Test kind | What to cover | Notes |
|---|---|---|
| Integration (component + store) | user-visible behaviour: render, click, see the result | main kind; mock HTTP with MSW, not thunks |
| Reducers | complex update logic | pure functions: `reducer(state, action)` → expected state |
| Selectors | non-trivial derivations, memoisation | pure functions of state |
| Thunks / listeners / epics | async flows with tricky branching | dispatch against a real store with fake dependencies |
| Action creators alone | rarely worth it | RTK generates them |

## A store factory

Tests must not share one global store: each test needs a fresh, isolated store, often with preloaded state. Export a factory alongside the app store:

```ts
const rootReducer = combineReducers({ todos: todosReducer, filters: filtersReducer });

export function setupStore(preloadedState?: Partial<RootState>) {
  return configureStore({ reducer: rootReducer, preloadedState });
}

export type RootState = ReturnType<typeof rootReducer>;
export type AppStore = ReturnType<typeof setupStore>;
```

The app calls `setupStore()` once; every test calls it again. Deriving `RootState` from the root reducer (instead of from a store instance) keeps the type available to the factory itself.

## `renderWithProviders`

```ts
export function renderWithProviders(ui, { preloadedState, store = setupStore(preloadedState), ...options } = {}) {
  const Wrapper = ({ children }) => <Provider store={store}>{children}</Provider>;
  return { store, ...render(ui, { wrapper: Wrapper, ...options }) };
}

test('marks a todo as done', async () => {
  const { store } = renderWithProviders(<TodoList />, {
    preloadedState: { todos: [{ id: '1', text: 'Buy milk', done: false }] },
  });
  await userEvent.click(screen.getByRole('checkbox', { name: 'Buy milk' }));
  expect(screen.getByRole('checkbox', { name: 'Buy milk' })).toBeChecked();
  expect(store.getState().todos[0].done).toBe(true);
});
```

## Testing reducers and selectors

Reducers are pure, so a test is a table of inputs and outputs. Start from the reducer's own initial state (`reducer(undefined, { type: '' })`) and apply real action creators:

```ts
const state = [todoAdded('a'), todoAdded('b'), todoToggled(id)].reduce(todosReducer, undefined);
```

Using the real action creators means the test also catches a renamed action.

## Testing async logic

Dispatch the thunk against a real store whose network is mocked (MSW intercepts `fetch`), or whose extra argument is a fake API, then assert on the **state**: "after `fetchTodos`, the list contains the items and status is `idle`". Asserting the exact sequence of dispatched actions is brittle; asserting the resulting state is what users care about.

## What not to do

- Do not mock `useSelector` or `useDispatch` — you would test that the component calls hooks, not that it works.
- Do not share a store between tests — state leaks and test order starts to matter.
- Do not snapshot the entire state — snapshots change for unrelated reasons.

## Interview questions

- Why do the Redux docs prefer integration tests with a real store?
- Why does each test need its own store, and how do you create one with preloaded state?
- How do you test a thunk that calls an API?
- What kinds of Redux tests are usually not worth writing?
