## Four ways to combine promises

The static combinators take an **iterable** of promises (or plain values, which are treated as already fulfilled promises) and return one promise.

| Combinator | Fulfills when | Rejects when | Result | Empty input |
|---|---|---|---|---|
| `Promise.all` | **all** fulfill | the **first** rejection | array of values, in input order | fulfills with `[]` |
| `Promise.allSettled` | **all** settle (never rejects) | — | array of `{ status, value }` / `{ status, reason }` | fulfills with `[]` |
| `Promise.race` | the **first** to settle fulfills | the first to settle rejects | that value or reason | stays **pending forever** |
| `Promise.any` | the **first** fulfillment | **all** reject | the first value, or `AggregateError` with all reasons | rejects with `AggregateError` |

## `Promise.all`: everything or fail fast

```js
const [user, settings] = await Promise.all([fetchUser(id), fetchSettings(id)]);
```

Results are in **input order**, not completion order. On the first rejection the combined promise rejects immediately with that reason. The other operations are **not cancelled** — promises have no cancellation; they keep running and their results are ignored. If you need to stop them, pass an `AbortSignal` (see the cancellation article).

Implementation sketch, the core of a common interview task:

```js
function promiseAll(iterable) {
  return new Promise((resolve, reject) => {
    const items = Array.from(iterable);
    const results = new Array(items.length);
    let remaining = items.length;
    if (remaining === 0) return resolve(results);
    items.forEach((item, index) => {
      Promise.resolve(item).then((value) => {
        results[index] = value;
        if (--remaining === 0) resolve(results);
      }, reject);
    });
  });
}
```

Key details: wrap every item with `Promise.resolve` to accept plain values and thenables; store by index to preserve order; count completions instead of checking `results.length` (an array with holes already has its full length); handle the empty case.

## `Promise.allSettled`: collect every outcome

Use it when partial success is acceptable — sending notifications, loading independent widgets:

```js
const results = await Promise.allSettled(urls.map((url) => fetch(url)));
const failed = results.filter((r) => r.status === 'rejected').map((r) => r.reason);
```

## `Promise.race`: the first to settle

The classic use is a timeout:

```js
const timeout = (ms) => new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), ms));
const data = await Promise.race([fetchData(), timeout(5000)]);
```

`race` settles with whichever promise settles first, success or failure. Remember that the loser keeps running: the fetch continues after the timeout wins, and the timer keeps the process alive after the fetch wins unless you clear it.

## `Promise.any`: the first success

`any` ignores rejections until all inputs have rejected. It fits redundant sources — the fastest mirror, a cache-or-network fallback:

```js
try {
  const fastest = await Promise.any([fetchFrom(mirrorA), fetchFrom(mirrorB)]);
} catch (error) {
  error instanceof AggregateError; // true
  error.errors;                    // all rejection reasons, in input order
}
```

## Sequential vs parallel

Combinators run operations **concurrently** because the promises already exist when passed in — the work started when each function was called. To run things one after another, await them in a loop. To limit concurrency (for example, at most 5 requests at a time), you need a pool that starts a new operation whenever one finishes; none of the built-in combinators does that.

| Need | Tool |
|---|---|
| All results, fail on any error | `Promise.all` |
| All outcomes, never reject | `Promise.allSettled` |
| First settled (timeout) | `Promise.race` |
| First success (fallbacks) | `Promise.any` |
| One by one | `for...of` with `await` |
| N at a time | a concurrency pool |

## Interview questions

- Compare `all`, `allSettled`, `race` and `any`: when does each fulfill and reject?
- Does `Promise.all` cancel the other operations when one fails?
- What does each combinator do with an empty array?
- Implement `Promise.all`. Why count completions instead of checking `results.length`?
- How would you add a timeout to a request, and what keeps running after it fires?
