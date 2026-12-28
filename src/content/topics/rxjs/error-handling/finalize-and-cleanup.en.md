## `finalize`: code that runs however the stream ends

`finalize(callback)` calls `callback` once when the subscription ends — on `complete`, on `error` **and** on `unsubscribe`. It is the RxJS counterpart of `finally` and the right place for cleanup that must not depend on how the stream ended: hiding a spinner, releasing a lock, logging the end of an operation.

```ts
import { finalize } from 'rxjs';

loading = true;
api.load().pipe(finalize(() => (loading = false))).subscribe({
  next: render,
  error: showError,
});
```

Compare with the alternatives:

| Approach | `complete` | `error` | `unsubscribe` |
|---|---|---|---|
| `complete` callback | ✓ | — | — |
| `error` callback | — | ✓ | — |
| `tap({ finalize })` | ✓ | ✓ | ✓ |
| `finalize(cb)` | ✓ | ✓ | ✓ |

Only `finalize` (or the equivalent `finalize` callback of `tap`) covers cancellation. A spinner hidden in `complete` stays visible forever when the user navigates away and the component unsubscribes.

## Order of execution

`finalize` runs **after** the terminal notification has been delivered to the subscriber, during teardown. With several `finalize` operators in RxJS 7, the one closer to the source runs first:

```ts
of(1).pipe(
  finalize(() => console.log('first in pipe')),
  finalize(() => console.log('second in pipe')),
).subscribe({ complete: () => console.log('complete') });
// complete, first in pipe, second in pipe
```

Do not build logic that depends on this order; keep each callback independent.

## Starting side effects on subscribe

A `finalize` usually has a partner — something set **at subscribe time**. Setting it when the Observable is *created* is a bug: the Observable may be subscribed later, several times, or never. `defer` runs code per subscription:

```ts
import { defer, finalize } from 'rxjs';

function withLoading<T>(source$: Observable<T>, setLoading: (v: boolean) => void) {
  return defer(() => {
    setLoading(true);
    return source$.pipe(finalize(() => setLoading(false)));
  });
}
```

`tap({ subscribe: () => …, finalize: () => … })` does the same in operator form.

## `timeout`

`timeout` turns silence into an error, which `retry` or `catchError` can then handle:

```ts
import { timeout, of } from 'rxjs';

request$.pipe(timeout({ first: 5000, each: 1000, with: () => of(fallback) }));
```

- `first` — how long to wait for the first value;
- `each` — the maximum gap between values;
- `with` — an Observable factory to switch to instead of erroring with `TimeoutError`.

## Putting it together

A robust request often looks like this:

```ts
const data$ = defer(() => api.load()).pipe(
  timeout({ first: 5000 }),
  retry({ count: 2, delay: 500 }),
  catchError(() => of(fallback)),
  finalize(() => metrics.record('load-finished')),
);
```

Order is meaningful: `timeout` before `retry` makes each attempt time out on its own; `catchError` after `retry` handles only the final failure; `finalize` at the end fires once per subscription, not per attempt.

## Interview questions

- When does `finalize` run, and why is it better than hiding a spinner in `complete`?
- Why should a "set loading to true" side effect be wrapped in `defer`?
- What do the `first`, `each` and `with` options of `timeout` do?
- Why does it matter whether `finalize` is placed before or after `retry`?
