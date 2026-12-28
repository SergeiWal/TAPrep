## The store in thirty lines

A Redux store is a closure over three things — the reducer, the current state and a list of listeners — exposed through three methods.

```ts
function createStore(reducer, preloadedState) {
  let state = preloadedState;
  let listeners = [];
  let isDispatching = false;

  function getState() {
    return state;
  }

  function subscribe(listener) {
    listeners = [...listeners, listener];
    return function unsubscribe() {
      listeners = listeners.filter((l) => l !== listener);
    };
  }

  function dispatch(action) {
    if (typeof action !== 'object' || action === null || Array.isArray(action)) {
      throw new Error('Actions must be plain objects');
    }
    if (typeof action.type === 'undefined') throw new Error('Actions must have a type');
    if (isDispatching) throw new Error('Reducers may not dispatch actions');
    try {
      isDispatching = true;
      state = reducer(state, action);
    } finally {
      isDispatching = false;
    }
    const current = listeners;            // snapshot
    current.forEach((listener) => listener());
    return action;
  }

  dispatch({ type: '@@redux/INIT' });     // let reducers return their initial state
  return { getState, dispatch, subscribe };
}
```

## Details that interviewers ask about

| Detail | Why |
|---|---|
| Initial `INIT` dispatch | every reducer receives `undefined` state and an unknown action, so it returns its default — this builds the initial state tree |
| `dispatch` returns the action | middleware can replace the return value (a thunk returns a Promise) |
| Listeners get no arguments | they call `getState()`; the store does not tell them what changed |
| Listener snapshot | a listener that subscribes or unsubscribes during dispatch does not affect the current notification round |
| No dispatch inside a reducer | reducers must be pure; dispatching from one would cause re-entrant updates |
| Plain-object check | async values (functions, Promises) are the job of middleware, not of the core store |

Listeners are called after **every** dispatch, even if the state did not change. Deciding whether to re-render is the subscriber's job: React-Redux compares the selected values.

## Enhancers

The real `createStore(reducer, preloadedState, enhancer)` accepts a third argument. An **enhancer** is a higher-order function `createStore => createStore` that can wrap `dispatch`, `getState` or `subscribe`. `applyMiddleware` is an enhancer; so is the DevTools extension. If an enhancer is passed, `createStore` simply returns `enhancer(createStore)(reducer, preloadedState)`.

## `legacy_createStore` vs `configureStore`

The core `createStore` is marked deprecated (it still works; `legacy_createStore` is the same function without the warning). The deprecation is a nudge towards Redux Toolkit's `configureStore`, which calls `createStore` internally and adds what everyone set up by hand: `combineReducers` for a reducer object, the thunk middleware, dev-only checks for mutation and non-serializable values, and DevTools.

## `replaceReducer` and observability

Two more methods exist: `replaceReducer(next)` swaps the root reducer (code splitting, hot reloading) and dispatches an internal action so new slices initialise; `[Symbol.observable]()` makes the store interoperable with RxJS — `from(store)` emits the state on every change.

## Interview questions

- Implement `createStore` with `getState`, `dispatch` and `subscribe`.
- Why does `createStore` dispatch an initial action?
- Why does Redux snapshot the listener array before notifying?
- What is an enhancer, and how does `applyMiddleware` fit in?
