## The idea

Middleware is a function that sits **between a request and its final handler**, can inspect or transform it, perform side effects, and decide whether to pass it on. A stack of middleware is the Chain of Responsibility pattern; in most JS frameworks it is also a stack of decorators around the handler.

## Express: linear `next`

```js
app.use((req, res, next) => { req.start = Date.now(); next(); });         // runs, then passes on
app.use((req, res, next) => (req.user ? next() : res.status(401).end())); // may stop the chain
app.get('/orders', (req, res) => res.json(orders));
```

Each middleware calls `next()` to continue or ends the response to stop. Errors go to middleware with four arguments `(err, req, res, next)`.

## Koa: the onion

Koa middleware are `async (ctx, next) => {}`, and `await next()` runs **everything downstream**, then returns control. Code before `await next()` runs on the way in, code after it on the way out:

```js
app.use(async (ctx, next) => {
  const start = Date.now();
  await next();                                  // the rest of the stack runs here
  ctx.set('X-Response-Time', `${Date.now() - start}ms`);
});
```

The core is `koa-compose`: it turns an array of middleware into one function. Its essence:

```js
function compose(middleware) {
  return (ctx) => {
    let index = -1;
    const dispatch = (i) => {
      if (i <= index) return Promise.reject(new Error('next() called multiple times'));
      index = i;
      const fn = middleware[i];
      if (!fn) return Promise.resolve();
      return Promise.resolve(fn(ctx, () => dispatch(i + 1)));
    };
    return dispatch(0);
  };
}
```

With middleware `a`, `b`, `c` that log before and after `next`, the order is `a-in, b-in, c-in, c-out, b-out, a-out`.

## Redux middleware: `store => next => action`

Redux middleware wrap `dispatch`. The curried signature gives each layer access to the store API, the next dispatch in the chain, and the action:

```js
const logger = (store) => (next) => (action) => {
  console.log('dispatching', action.type);
  const result = next(action);                  // pass to the next middleware / reducer
  console.log('next state', store.getState());
  return result;
};

const thunk = (store) => (next) => (action) =>
  typeof action === 'function' ? action(store.dispatch, store.getState) : next(action);
```

`applyMiddleware(...middlewares)` builds the chain: it gives every middleware `{ getState, dispatch }`, where `dispatch` goes through the **whole** chain again (so a thunk can dispatch other actions), and composes the layers so that the first middleware is the outermost:

```js
const applyMiddleware = (...middlewares) => (createStore) => (reducer, initialState) => {
  const store = createStore(reducer, initialState);
  let dispatch = () => { throw new Error('Dispatching while constructing middleware'); };
  const api = { getState: store.getState, dispatch: (action) => dispatch(action) };
  const chain = middlewares.map((mw) => mw(api));
  dispatch = chain.reduceRight((next, mw) => mw(next), store.dispatch);
  return { ...store, dispatch };
};
```

redux-thunk, redux-saga, redux-observable and RTK Query's listener are all middleware: the official place for side effects so that reducers stay pure.

## Other frontend middleware

| Mechanism | Shape |
|---|---|
| axios interceptors | `axios.interceptors.request.use(config => …)`; response interceptors run in reverse order of registration for responses |
| Next.js middleware | a function in `middleware.ts` running before a route: redirects, auth, rewrites |
| GraphQL links (Apollo) | `ApolloLink.from([authLink, errorLink, httpLink])` — a chain with `forward(operation)` |
| fetch wrappers | `withAuth(withRetry(fetch))` — decorators that behave like middleware |

## Ordering matters

- A logger placed first sees every action, including functions that thunk will intercept; placed after thunk it sees only plain actions.
- Authentication must run before handlers that need `req.user`.
- Error-handling middleware must wrap the parts whose errors it should catch (outermost in Koa).

## Interview questions

- What is the difference between Express's linear `next()` and Koa's onion model?
- Implement `compose` for Koa-style middleware. Why reject when `next()` is called twice?
- Explain the `store => next => action` signature and what `applyMiddleware` does.
- Why does the order of Redux middleware matter, for example logger vs thunk?
