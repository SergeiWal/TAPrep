## What middleware is

Middleware is an extension point between `dispatch(action)` and the reducer. Every dispatched value passes through a chain of middleware, and each one can log it, change it, delay it, stop it, dispatch other actions or let something that is not a plain object (a function, a Promise) do async work. Reducers stay pure; side effects live in middleware.

## The signature

```ts
const logger = (storeApi) => (next) => (action) => {
  console.log('dispatching', action);
  const result = next(action);           // pass to the next middleware / the reducer
  console.log('next state', storeApi.getState());
  return result;
};
```

Three nested functions, each called at a different time:

| Level | Called | Receives |
|---|---|---|
| `storeApi => …` | once, when the store is created | `{ getState, dispatch }` |
| `next => …` | once, when the chain is built | the next middleware's dispatch (or the store's original `dispatch` for the last one) |
| `action => …` | on every dispatch | the dispatched value |

## `next` vs `storeApi.dispatch`

- `next(action)` sends the action **onward** — to the next middleware, and finally to the reducer.
- `storeApi.dispatch(action)` starts **from the beginning** of the chain. Use it for new actions, so they pass through every middleware (including those before the current one). Calling it with the same action unconditionally creates an infinite loop.

The value returned from the `action => …` function becomes the return value of `store.dispatch` — that is how a thunk's Promise reaches the caller.

## `compose` and `applyMiddleware`

`compose(f, g, h)` is right-to-left function composition: `(...args) => f(g(h(...args)))`.

```ts
const compose = (...fns) =>
  fns.length === 0 ? (x) => x : fns.reduce((a, b) => (...args) => a(b(...args)));
```

`applyMiddleware(...middlewares)` is a store enhancer:

```ts
const applyMiddleware = (...middlewares) => (createStore) => (reducer, preloadedState) => {
  const store = createStore(reducer, preloadedState);
  let dispatch = () => {
    throw new Error('Dispatching while constructing your middleware is not allowed');
  };
  const storeApi = { getState: store.getState, dispatch: (...args) => dispatch(...args) };
  const chain = middlewares.map((mw) => mw(storeApi));
  dispatch = compose(...chain)(store.dispatch);
  return { ...store, dispatch };
};
```

Note `storeApi.dispatch` is a **wrapper** that calls the final, composed `dispatch` — so a middleware's `dispatch` always re-enters the full chain, even though it captured `storeApi` before the chain existed. Dispatching while the middleware factories run throws, because the chain is not ready.

## Order matters

With `applyMiddleware(a, b, c)`, an action goes through `a`, then `b`, then `c`, then the reducer; the code after `next()` runs in reverse order (`c`, `b`, `a`), like an onion. Put the thunk middleware before a logger if you only want to log plain actions: the thunk swallows functions before they reach the logger, while actions dispatched by thunks re-enter the chain and get logged.

## What to put in middleware

| Good fit | Bad fit |
|---|---|
| logging, analytics, crash reporting | business rules about how state changes (reducers) |
| async workflows (thunk, listener, epics) | data derivation (selectors) |
| intercepting actions (auth redirects, API calls by convention) | mutating actions in place |

## Interview questions

- Explain each level of `storeApi => next => action`.
- What is the difference between calling `next(action)` and `storeApi.dispatch(action)` inside middleware?
- Implement `compose` and `applyMiddleware`.
- In what order do middleware run before and after `next()`?
