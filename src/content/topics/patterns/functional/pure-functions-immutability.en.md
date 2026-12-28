## Pure functions

The Mostly Adequate Guide defines a pure function as one that, **given the same input, always returns the same output and has no observable side effect**. Both halves matter:

- **Determinism**: the result depends only on the arguments — not on `Date.now()`, `Math.random()`, a global variable, the DOM or a closure over mutable state.
- **No side effects**: it does not mutate its arguments or outer state, write to the network, storage or console, or throw for flow control.

```js
// impure: depends on and changes outer state
let total = 0;
const addToTotal = (x) => (total += x);

// impure: mutates the argument
const addItem = (cart, item) => { cart.items.push(item); return cart; };

// pure
const addItemPure = (cart, item) => ({ ...cart, items: [...cart.items, item] });
```

A pure function is **referentially transparent**: you can replace a call with its result without changing the program. That gives you, almost for free:

| Benefit | Why |
|---|---|
| Testability | input → expected output, no mocks |
| Memoisation / caching | same input, same output, so results can be cached (`useMemo`, `reselect`) |
| Parallelism and reordering | no shared state to race on |
| Reasoning | everything the function depends on is in its signature |
| Portability | it runs on server, client, worker without setup |

Side effects are not evil — a program without effects does nothing. The point is to **isolate** them: keep most logic pure and push effects to a thin outer layer.

## Purity in React and Redux

- React expects components to be pure with respect to props, state and context: rendering the same inputs must return the same JSX. Strict Mode renders components twice in development to surface impurity.
- Redux reducers must be pure: `(state, action) => newState`, no mutation, no API calls, no random IDs. That is what makes time-travel debugging and replay possible.
- Selectors (`reselect`) memoise because they are pure.

## Immutability

Immutability means **never changing data in place; creating a new version instead**. JavaScript objects are mutable by default, so immutability is a discipline:

```js
const user = { name: 'Ann', address: { city: 'Riga' } };

const renamed = { ...user, name: 'Anna' };                                 // shallow update
const moved = { ...user, address: { ...user.address, city: 'Oslo' } };     // nested update copies the path
const withTag = { ...user, tags: [...(user.tags ?? []), 'vip'] };          // arrays: spread, map, filter, concat
```

Unchanged branches are **shared** between versions (`moved.name === user.name`, and in `renamed` the `address` object is the very same reference). This **structural sharing** keeps copies cheap.

Why React and Redux rely on it: change detection uses **reference equality**. `React.memo`, `useMemo` dependency arrays, `useSelector` and `useEffect` compare with `Object.is`. If you mutate `state.items.push(x)` and return the same object, React sees "no change" and does not re-render.

## Tools

| Tool | What it does | Caveat |
|---|---|---|
| spread / `map` / `filter` | manual immutable updates | verbose for deep paths |
| `Object.freeze` | prevents changes to an object | **shallow**: nested objects stay mutable; silent failure outside strict mode |
| `structuredClone` | deep copy | copies everything — no structural sharing |
| Immer (`produce`) | write "mutating" code on a draft, get an immutable result with structural sharing | used inside Redux Toolkit's `createSlice` |
| `readonly` / `as const` in TS | compile-time protection | no runtime effect |

```js
import { produce } from 'immer';
const next = produce(state, (draft) => { draft.user.address.city = 'Oslo'; });
```

## Interview questions

- Define a pure function. Is a function that logs to the console pure?
- What is referential transparency, and why does it enable memoisation?
- Why does mutating state break re-rendering in React?
- Is `Object.freeze` enough to make an object immutable? How does Immer work at a high level?
