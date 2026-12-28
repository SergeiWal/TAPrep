## Promises cannot be cancelled

A promise is a read-only view of a result: whoever holds it can wait, but cannot stop the work behind it. Cancellation therefore needs a separate channel from the caller to the operation. The standard channel is **`AbortController` / `AbortSignal`**, available in browsers and Node.js.

```js
const controller = new AbortController();
fetch('/api/search?q=js', { signal: controller.signal })
  .then((res) => res.json())
  .catch((error) => {
    if (error.name === 'AbortError') return; // cancelled on purpose
    throw error;
  });
controller.abort(); // the fetch rejects with an AbortError DOMException
```

The controller is the writing end (only its owner can abort), the signal is the reading end (passed to any number of operations).

## The `AbortSignal` API

| Member | Meaning |
|---|---|
| `signal.aborted` | `true` after `abort()` |
| `signal.reason` | the value passed to `abort(reason)`, or an `AbortError` `DOMException` by default |
| `signal.throwIfAborted()` | throws `signal.reason` if aborted |
| `'abort'` event | fired once when aborted; use `{ once: true }` |
| `AbortSignal.timeout(ms)` | a signal that aborts itself after `ms` with a `TimeoutError` |
| `AbortSignal.any([s1, s2])` | a signal that aborts when any of the given signals does |
| `AbortSignal.abort(reason)` | an already aborted signal |

`abort()` is idempotent: calling it twice does nothing the second time, and the reason stays the first one.

## Writing an abortable function

Any async function can accept a signal. The contract that built-in APIs follow:

1. If the signal is already aborted, reject immediately with `signal.reason`.
2. Listen for `'abort'`; when it fires, stop the work, clean up and reject with `signal.reason`.
3. When the work finishes normally, remove the listener so it does not leak.

```js
function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}
```

In long async functions, check `signal.throwIfAborted()` between steps and pass the signal down to every nested call (`fetch`, other helpers). Cancellation is cooperative: code that ignores the signal keeps running.

## Timeouts: `race` vs signals

`Promise.race([work(), timeout(1000)])` makes the *caller* stop waiting, but the work continues — the request still downloads, the database query still runs. A signal actually stops it:

```js
// waits at most 5 s and aborts the request itself
const res = await fetch(url, { signal: AbortSignal.timeout(5000) });

// user cancel OR timeout, whichever comes first
const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(5000)]);
```

| Approach | Caller stops waiting | Work is stopped | Resources freed |
|---|---|---|---|
| `Promise.race` with a timer | yes | no | no (and the timer must be cleared) |
| `AbortSignal` passed to the operation | yes | yes, if the operation honours it | yes |

## Typical scenarios

**Search as you type**: abort the previous request before starting a new one, so a slow old response cannot overwrite a newer one.

```js
let current;
async function search(query) {
  current?.abort();
  current = new AbortController();
  const res = await fetch(`/search?q=${encodeURIComponent(query)}`, { signal: current.signal });
  return res.json();
}
```

**Component unmount** (React `useEffect` cleanup): abort the requests started by the component so their callbacks do not touch unmounted state.

**Removing many listeners at once**: `addEventListener(type, handler, { signal })` removes the listener when the signal aborts, which replaces a list of `removeEventListener` calls.

## Distinguishing cancellation from failure

Callers usually ignore cancellation and report real errors. Check `error.name === 'AbortError'` (or `'TimeoutError'` for `AbortSignal.timeout`), or compare with `signal.reason` when you passed a custom reason.

## Interview questions

- Why can't you cancel a promise, and what does `AbortController` add?
- What should an abortable function do when the signal is already aborted?
- Why does `Promise.race` with a timeout not stop a request? What does?
- How do `AbortSignal.timeout` and `AbortSignal.any` work?
- How do you prevent a stale response from overwriting a newer one in a search box?
