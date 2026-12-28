## A new kind of API

`use(resource)` reads the value of a resource during render. In React 19 a resource is either a **promise** or a **context**.

```jsx
import { use } from 'react';

function Comments({ commentsPromise }) {
  const comments = use(commentsPromise); // suspends until resolved
  return comments.map((c) => <p key={c.id}>{c.text}</p>);
}
```

Unlike hooks, `use` **can be called conditionally and in loops** — inside `if`, after an early return, in a `for`. It must still be called from a component or a hook, and not inside `try/catch`.

## Reading a promise

When `use` receives a promise:

- if it is already fulfilled, `use` returns the value synchronously;
- if it is pending, the component **suspends**: the nearest `<Suspense>` shows its fallback, and React retries after the promise settles;
- if it is rejected, `use` throws the reason, and the nearest **error boundary** handles it.

React tracks the promise state by writing `status`, `value` and `reason` fields onto the promise object itself, so a second read of the same promise in a later render returns synchronously.

```js
// a simplified view of what React does internally
function use(promise) {
  if (promise.status === 'fulfilled') return promise.value;
  if (promise.status === 'rejected') throw promise.reason;
  if (promise.status !== 'pending') {
    promise.status = 'pending';
    promise.then(
      (value) => { promise.status = 'fulfilled'; promise.value = value; },
      (reason) => { promise.status = 'rejected'; promise.reason = reason; },
    );
  }
  throw promise; // suspend (React uses a special internal exception)
}
```

## The promise must be stable

A promise created during render in a Client Component is a **new promise every render**: React would suspend, retry, create another promise and suspend again. React warns about "uncached promises". Promises must come from somewhere stable:

- created in a Server Component and passed as a prop to a Client Component (they are serialised across the boundary);
- a Suspense-compatible cache or library (`cache()`, TanStack Query, a router loader);
- created once outside render (a module-level cache keyed by id).

In Server Components prefer plain `async`/`await`; `use` is mainly for Client Components that receive a promise.

## Handling rejection

You cannot wrap `use` in `try/catch`. Either wrap the component in an error boundary, or provide a fallback value with `promise.catch(() => fallbackValue)` before passing the promise down.

## Reading context

`use(Context)` works like `useContext(Context)` but can be called conditionally:

```jsx
function HorizontalRule({ show }) {
  if (show) {
    const theme = use(ThemeContext);
    return <hr className={theme} />;
  }
  return false;
}
```

| | `useContext` | `use(Context)` | `use(promise)` |
|---|---|---|---|
| Conditional call | No | Yes | Yes |
| Suspends | No | No | While pending |
| Errors | — | — | Rejection goes to an error boundary |

## Why `use` breaks the rules of hooks safely

Hooks are matched by call order because each keeps a slot of state on the fiber. `use` for context reads the nearest provider value from the fiber's context stack, and `use` for promises keeps its tracking on the promise object (plus a per-render list of thenables). Neither depends on a fixed position in the hooks list, so calling it conditionally does not shift other hooks.

## Interview questions

- What can be passed to `use` in React 19?
- What happens when `use` receives a pending, fulfilled or rejected promise?
- Why must the promise passed to `use` in a Client Component be cached?
- Why can `use` be called inside `if`, unlike `useContext`?
- How do you handle a rejected promise read with `use`?
