## Syntax over promises

`async` and `await` let you write promise-based code that reads like synchronous code. They add no new runtime machinery: an async function is a promise-returning function, and `await` is a structured way to subscribe to a promise.

- An `async` function **always returns a promise**. A returned value fulfills it; a thrown error rejects it.
- `await expr` pauses the async function until `expr` settles, then resumes with the value or throws the reason. A non-promise value is wrapped with `Promise.resolve`.
- The code before the first `await` runs **synchronously**, as part of the call. Everything after an `await` runs later, as a microtask.

```js
async function load() {
  console.log('2 inside, before await');
  await null;
  console.log('4 after await');
}
console.log('1 before call');
load();
console.log('3 after call');
```

## Error handling

A rejected awaited promise throws at the `await`, so ordinary `try/catch/finally` works:

```js
async function getProfile(id) {
  try {
    const res = await fetch(`/api/users/${id}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (error) {
    reportError(error);
    return null;
  } finally {
    hideSpinner();
  }
}
```

`return await` inside `try` matters: with plain `return res.json()`, a rejection of that promise happens after the function has left the `try`, so the `catch` above would not handle it. Outside `try`, `return await p` and `return p` behave the same for the caller.

## Sequential vs parallel

Every `await` waits. Awaiting independent operations one after another serializes them:

```js
// Sequential: total time = a + b
const user = await fetchUser();
const posts = await fetchPosts();

// Parallel: total time = max(a, b)
const [user2, posts2] = await Promise.all([fetchUser(), fetchPosts()]);
```

Start operations first, await later. Starting promises and awaiting them separately also works, but if the first await throws, the second promise may reject unobserved; `Promise.all` handles both.

## Loops

| Pattern | Behaviour |
|---|---|
| `for (const x of items) await work(x)` | one at a time, in order |
| `await Promise.all(items.map(work))` | all at once, results in order |
| `items.forEach(async (x) => await work(x))` | **broken**: `forEach` ignores the returned promises, nothing waits, errors are unhandled |
| `for await (const x of asyncIterable)` | consumes an async iterator or a stream |

`for await...of` also accepts an iterable of promises and awaits each element in order.

## Common mistakes

- **Forgetting `await`**: `const data = fetchData();` gives a promise, not data; `if (isValid())` on an async function is always truthy because a promise is an object.
- **Not handling rejections** of a promise that is started but never awaited (fire-and-forget). Attach a `catch`.
- **Mixing styles** unnecessarily: `await p.then(...)` works, but splitting logic between `then` callbacks and `await` makes control flow harder to follow.
- **Blocking with async**: `async` does not move work off the main thread. A CPU-heavy loop inside an async function still blocks everything.

## Top-level `await`

In ES modules, `await` can be used at the top level. The module's evaluation pauses, and modules that import it wait until it finishes. Useful for loading configuration or a dynamic dependency; risky when it delays the whole application start.

```js
// config.js (ES module)
export const config = await fetch('/config.json').then((r) => r.json());
```

## Async functions and generators

Conceptually, an async function is a generator that yields promises, driven by a runner that resumes it with each settled value. Async **generators** (`async function*`) combine both: they `await` inside and `yield` values to a `for await...of` consumer.

## Interview questions

- What does an async function return, and what happens with a thrown error inside it?
- Which part of an async function runs synchronously?
- How do you run two independent requests in parallel with `await`?
- Why does `array.forEach(async …)` not wait? What do you use instead?
- When does `return await` differ from `return` in an async function?
