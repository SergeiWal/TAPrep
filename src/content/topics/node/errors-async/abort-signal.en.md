## Why cancellation

A Promise cannot be cancelled: it only reports the result of work that is already running. Yet a server needs cancellation all the time: the client closed the connection, the request timed out, the user started a new search and the old one is no longer needed. Work that is not cancelled keeps holding sockets, memory and database connections.

Node.js uses the same standard as the browser: **`AbortController`** and **`AbortSignal`**. The controller is the remote you cancel with; the signal is the object you pass to an operation so it learns about the cancellation.

```js
const controller = new AbortController();
const { signal } = controller;

fetch('https://api.example.com/report', { signal })
  .then((res) => res.json())
  .catch((err) => {
    if (err.name === 'AbortError') return; // we cancelled it — not an error
    throw err;
  });

controller.abort(); // fetch rejects
```

## How a signal works

`AbortSignal` is an `EventTarget` with a few members:

- `signal.aborted` — `true` after cancellation;
- `signal.reason` — why it was cancelled; by default a `DOMException` named `'AbortError'`, but `controller.abort(reason)` accepts any value;
- the `'abort'` event — fires once;
- `signal.throwIfAborted()` — throws `reason` if the signal is already aborted. Handy between steps of a long operation.

A controller is single-use: an aborted signal cannot be "un-aborted". A new operation gets a new controller.

## Ready-made signals

**`AbortSignal.timeout(ms)`** returns a signal that aborts by itself after `ms` milliseconds. Its reason is a `DOMException` named `'TimeoutError'`, which lets you tell a timeout from a manual abort:

```js
try {
  const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
} catch (err) {
  if (err.name === 'TimeoutError') return reply(504);
  throw err;
}
```

**`AbortSignal.any([a, b])`** combines signals: the result aborts as soon as any input aborts and takes over its `reason`. The typical case is "cancel when the client leaves *or* the timeout expires":

```js
const signal = AbortSignal.any([req.signal, AbortSignal.timeout(3000)]);
```

## Where Node.js accepts `signal`

Most of the asynchronous API supports a `signal` option:

| API | Example |
|---|---|
| `fetch` | `fetch(url, { signal })` |
| `fs/promises` | `readFile(path, { signal })` |
| `timers/promises` | `setTimeout(1000, value, { signal })` |
| `events` | `once(emitter, 'ready', { signal })` |
| `child_process` | `spawn(cmd, args, { signal })` — the child gets a kill signal |
| `stream` | `pipeline(a, b, { signal })`, `finished(stream, { signal })` |
| `http` | `http.request(url, { signal })` |

On cancellation the built-in Node.js APIs reject with an error whose `name === 'AbortError'` and `code === 'ABORT_ERR'`; the original reason is in its `cause`. Check `name` or `code` rather than `instanceof` of a specific class.

## Your own cancellable API

When you write a long-running function, accept a `signal` and follow three rules:

1. If the signal is already aborted before the start, reject immediately.
2. Listen for `'abort'`, stop the work and reject with an `AbortError`.
3. **Remove** the `'abort'` listener when the work finishes on its own — otherwise every call leaves a listener on a long-lived signal.

```js
function delay(ms, { signal } = {}) {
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

The third rule is the one people forget. A request signal lives as long as the request, an application-wide signal lives forever; hundreds of forgotten listeners mean a memory leak and a `MaxListenersExceededWarning`.

## Cancellation does not undo side effects

Cancellation means "the result is no longer needed", not "pretend nothing happened". If a write request has already reached the database, aborting the client's `fetch` does not roll it back. So operations that may be interrupted are made idempotent or transactional, and cancellation is used mainly for reads and computations whose result can be thrown away.

## Interview questions

- How do you cancel a `fetch` or a file read in Node.js?
- How does the reason of `AbortSignal.timeout()` differ from that of `controller.abort()`?
- How do you cancel an operation on either of two conditions: the client closed the connection or a timeout expired?
- Why must your own function remove its `'abort'` listener after it completes successfully?
- Does cancellation undo side effects that have already happened?
