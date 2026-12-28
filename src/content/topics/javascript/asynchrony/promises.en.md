## A placeholder for a future value

A **promise** represents the eventual result of an asynchronous operation. It is in one of three states: **pending**, **fulfilled** with a value, or **rejected** with a reason. Once fulfilled or rejected it is **settled**, and its state never changes again.

```js
const delay = (ms, value) => new Promise((resolve) => setTimeout(() => resolve(value), ms));
delay(100, 'done').then((value) => console.log(value)); // "done" after ~100 ms
```

The executor passed to `new Promise` runs synchronously. It receives `resolve` and `reject`; only the first call to either has an effect, and a thrown error inside the executor rejects the promise.

## `then` returns a new promise

`promise.then(onFulfilled, onRejected)` registers reactions and returns a **new** promise whose fate depends on what the handler does:

| Handler | The promise returned by `then` |
|---|---|
| returns a value `v` | fulfills with `v` |
| returns a promise or thenable `p` | adopts `p`'s state (waits for it) |
| throws `e` | rejects with `e` |
| handler missing for this outcome | passes the value or reason through unchanged |

That is what makes chains flat instead of nested:

```js
fetchUser(id)
  .then((user) => fetchOrders(user.id))   // returns a promise: the chain waits
  .then((orders) => orders.length)        // returns a value
  .then((count) => console.log(count))
  .catch((error) => console.error(error)); // any rejection above lands here
```

Handlers always run asynchronously, as microtasks, even if the promise is already settled.

## `catch` and `finally`

`catch(onRejected)` is `then(undefined, onRejected)`. After a `catch` that returns normally, the chain is **fulfilled** again — handling an error recovers from it. To keep the chain rejected, rethrow.

`finally(onFinally)` runs on both outcomes and receives no argument. It **passes the original value or reason through**, unless the `finally` callback itself throws or returns a rejected promise, in which case that new rejection wins. It is the place for cleanup such as hiding a spinner.

```js
Promise.reject(new Error('fail'))
  .catch(() => 'recovered')
  .finally(() => 'ignored')
  .then((value) => console.log(value)); // "recovered"
```

## `then(f, g)` vs `then(f).catch(g)`

They are not equivalent. In `then(f, g)`, `g` handles only rejections of the original promise; an error thrown inside `f` is not caught by `g`. In `then(f).catch(g)`, `g` also catches errors from `f`.

## Thenables and resolution

`resolve(x)` does not simply store `x`. If `x` is a promise or any object with a `then` method (a **thenable**), the promise follows it. This is how promises from different libraries interoperate, and why resolving a promise with itself throws a `TypeError` (it would wait forever). `Promise.resolve(p)` returns `p` itself if `p` is a native promise.

## Unhandled rejections

A rejected promise with no rejection handler attached by the time the microtask queue drains is reported as an **unhandled rejection**: browsers fire the `unhandledrejection` event and log an error; Node.js by default terminates the process. Always end a chain with `catch`, or `await` the promise inside `try/catch`.

A common mistake is forgetting to `return` inside a `then`:

```js
getUser().then((user) => {
  saveAudit(user); // promise is not returned: the chain does not wait, its errors are unhandled
}).then(() => console.log('done too early'));
```

## Creating promises

| Helper | Result |
|---|---|
| `Promise.resolve(v)` | fulfilled with `v` (or adopts `v` if it is a thenable) |
| `Promise.reject(e)` | rejected with `e` |
| `new Promise(executor)` | wraps a callback API |
| `Promise.withResolvers()` | `{ promise, resolve, reject }` without an executor (recent addition) |

Wrapping a Node-style callback API is called **promisification**:

```js
const promisify = (fn) => (...args) =>
  new Promise((resolve, reject) => fn(...args, (err, result) => (err ? reject(err) : resolve(result))));
```

## Interview questions

- What are the states of a promise? Can a settled promise change its state?
- What does `then` return, and how does the handler's return value affect it?
- What is the difference between `then(f, g)` and `then(f).catch(g)`?
- What does `finally` receive and return?
- What is an unhandled rejection, and what causes "forgot to return" bugs?
