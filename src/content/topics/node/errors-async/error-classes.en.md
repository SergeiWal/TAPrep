## Two kinds of errors

The Node.js documentation and operational practice split errors into two groups, and the group decides what to do with an error.

**Operational errors** are a normal part of a program running in the real world: the network is down (`ECONNREFUSED`), a file is missing (`ENOENT`), a request timed out, the database reported a conflict, a user sent invalid JSON. The code is correct; the world simply did not behave as hoped. These errors are handled: retry the request, answer the client with `400` or `503`, log and carry on.

**Programmer errors** are bugs: `TypeError: Cannot read properties of undefined`, a function called with wrong arguments, a forgotten `await`, a broken invariant. They cannot be "handled" at runtime: the program is already in a state its author did not anticipate. The right reaction is to crash, record the stack, restart under a supervisor and then fix the code.

| | Operational error | Programmer error |
|---|---|---|
| Example | `ENOENT`, `ETIMEDOUT`, `ECONNRESET` | `TypeError`, a `RangeError` from a wrong argument |
| Cause | The outside world | The code |
| Reaction | Handle: retry, fall back, answer the client | Crash, restart, fix |
| Does a retry help? | Often | Never |

## The Error object and its fields

Every Node.js error inherits from the built-in `Error`. Besides `message` and `stack`, system errors carry fields you should classify them by:

- `code` — a stable string identifier: `'ENOENT'`, `'ERR_INVALID_ARG_TYPE'`. The `message` text may change between versions, `code` does not, so compare by `code`;
- `errno`, `syscall`, `path`, `address`, `port` — details of the system call;
- `cause` — the original error when this one was created on top of another.

Your own errors are best expressed as subclasses, so they can be told apart with `instanceof` and carry extra fields:

```js
class HttpError extends Error {
  constructor(status, message, options) {
    super(message, options); // options.cause is stored in this.cause
    this.name = 'HttpError';
    this.status = status;
  }
}

try {
  await db.query(sql);
} catch (err) {
  throw new HttpError(503, 'Database unavailable', { cause: err });
}
```

The `cause` option (ES2022) keeps the chain: the log shows both the high-level reason and the original system error. Always set `name`, otherwise the stack still says just `Error`.

## Three ways an error is delivered

In Node.js an error reaches the caller in one of three ways, and each needs its own way of catching it.

**A synchronous `throw`** is caught by a plain `try/catch`. Synchronous APIs work like this: `fs.readFileSync`, `JSON.parse`.

**An error-first callback** is the classic Node.js style: the first callback argument is the error or `null`.

```js
fs.readFile('config.json', 'utf8', (err, data) => {
  if (err) {
    // handle and stop
    return console.error(err.code);
  }
  console.log(data);
});
```

A `try/catch` around `fs.readFile` catches nothing: the function returns immediately and the error arrives later in the callback, on another event loop tick.

**A rejected Promise** is caught with `.catch()` or with `try/catch` around `await`:

```js
try {
  const data = await fs.promises.readFile('config.json', 'utf8');
} catch (err) {
  if (err.code === 'ENOENT') return defaults;
  throw err; // rethrow anything unknown
}
```

One more channel is the `'error'` event of an `EventEmitter` or a stream; with no listener the error is thrown and crashes the process.

## Common handling mistakes

**Throwing inside a callback.** A `throw` in an asynchronous callback lands in nobody's `try/catch`; it becomes an `uncaughtException`. In a callback API you pass the error on: `callback(err)`.

**Calling the callback twice** — for example with both an error and a result when the `return` after `callback(err)` is forgotten.

**Mixing styles.** A function that sometimes throws synchronously and sometimes calls back with an error forces the caller to catch errors two ways. A callback function always reports errors through the callback, an `async` function always through a rejected Promise.

**Swallowing the error.** An empty `catch {}` hides both operational errors and bugs. Handle only what you know how to handle (checking `code` or `instanceof`) and rethrow the rest.

**Forgetting `await`.** `return promise` inside `try` without `await` moves the rejection out from under `catch`: the function returns the rejected Promise and the `catch` block never runs.

```js
async function load() {
  try {
    return await fetchData(); // without await the catch does not fire
  } catch (err) {
    return fallback;
  }
}
```

## Where to decide

Handle an error where there is enough context to decide. The low level (a database driver) knows only that the connection dropped; the HTTP handler knows what to tell the client. So lower layers wrap the error with `cause` and rethrow it, and the top layer — error middleware, a queue job handler — turns it into a response, a metric and a log line.

## Interview questions

- How does an operational error differ from a programmer error, and why is the reaction different?
- Why does `try/catch` around a callback-style `fs.readFile` not catch its error?
- Why compare errors by `code` and not by `message`?
- What does the `cause` option give you, and how do you write your own error class?
- Why does `return promise` without `await` inside `try` skip the `catch`?
