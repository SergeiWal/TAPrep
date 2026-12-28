## Monads in plain words

A **monad** is a functor that can also **flatten**. It has:

- `of(x)` — put a plain value into the container (`Maybe.of`, `Array.of`, `Promise.resolve`);
- `map(f)` — apply an ordinary function `a → b` inside (it is a functor);
- `chain(f)` (also called `flatMap` or `bind`) — apply a function that **itself returns a container** `a → M b`, without ending up with `M (M b)`.

That is all. "Monad" names the pattern **"map, then flatten"** — chaining steps where each step returns a wrapped value. The Mostly Adequate Guide calls this the "monadic onion": without `chain` you get layers `Maybe(Maybe(Maybe(x)))` that you have to peel.

```js
// Array: flatMap = map + flat
[1, 2, 3].flatMap((n) => [n, n * 10]);   // [1, 10, 2, 20, 3, 30]
[1, 2, 3].map((n) => [n, n * 10]);       // [[1, 10], [2, 20], [3, 30]] — the onion

// Promise: then flattens automatically, so then = map + chain
fetchUser(id).then((user) => fetchOrders(user.id));   // Promise<Orders>, not Promise<Promise<Orders>>
```

The monad laws (left identity, right identity, associativity) guarantee that `chain` steps can be regrouped and that `of` does nothing surprising, just as the functor laws do for `map`.

## Containers for effects: IO and Task

Some containers hold not a value but **a description of an effect**. `IO` wraps a function that would perform a side effect; nothing happens until someone calls `run`:

```js
const IO = (effect) => ({
  map: (f) => IO(() => f(effect())),
  chain: (f) => IO(() => f(effect()).run()),
  run: () => effect(),
});

const readSetting = (key) => IO(() => localStorage.getItem(key));
const theme = readSetting('theme').map((t) => t ?? 'light');   // still pure: nothing was read
theme.run();                                                   // the effect happens here
```

Building `theme` is pure — it returns the same description every time. The impurity is pushed to the single `run()` call. `Task` (or a lazy `() => Promise`) is the async counterpart: unlike a Promise, which starts immediately when created, a Task starts only when forked, so it can be retried, cancelled or composed before anything runs.

## Effects at the edges

The architectural lesson is "**functional core, imperative shell**" (Gary Bernhardt): keep decisions and transformations in pure functions; let a thin outer layer read input, call the core and perform effects.

```js
// core: pure, trivially testable
const nextCart = (cart, action) => { /* returns a new cart */ };
const shouldSaveDraft = (prev, next) => prev.items.length !== next.items.length;

// shell: effects only
store.subscribe(() => {
  const next = store.getState().cart;
  if (shouldSaveDraft(prev, next)) localStorage.setItem('cart', JSON.stringify(next));
  prev = next;
});
```

How frontend tools draw the edge:

| Tool | Pure part | Effect part |
|---|---|---|
| React | render (components return JSX) | `useEffect`, event handlers |
| Redux | reducers, selectors | middleware: thunks, sagas, epics |
| redux-observable | epics map action streams declaratively | subscription by the middleware |
| redux-saga | generators *yield effect descriptions* (`call`, `put`) | the saga middleware executes them — the IO idea |
| React Query | `select`, query keys | fetchers, cache updates |

redux-saga is the closest to IO in everyday code: `yield call(api.fetchUser, id)` does not call the API, it returns a plain object describing the call, which is why sagas can be tested by comparing yielded descriptions.

## Applicatives, briefly

When you have several **independent** wrapped values and a function of several arguments, `chain` forces an unnecessary sequence. Applicative functors (`ap`, `liftA2`) apply a function to several containers at once: `Promise.all([a, b]).then(([x, y]) => f(x, y))` is the everyday example — both requests run in parallel because neither depends on the other.

## Interview questions

- Explain a monad in one sentence. What are `of`, `map` and `chain`?
- Why is `Array.prototype.flatMap` monadic `chain`, and why is `then` both `map` and `chain`?
- What is the difference between IO/Task and a Promise in terms of when effects run?
- What does "functional core, imperative shell" mean in a React/Redux application?
