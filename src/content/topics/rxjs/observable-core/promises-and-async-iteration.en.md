## Two models of asynchrony

A Promise represents **one future value** of work that has already started. An Observable represents **a recipe** for zero or more values that starts on subscribe and can be cancelled. Real code mixes both: `fetch` returns a Promise, `async` functions expect Promises, and many libraries expose async iterables. RxJS converts in both directions.

## Promise → Observable

`from(promise)` (and any operator that accepts an `ObservableInput`, such as `switchMap`) turns a Promise into an Observable that emits the resolved value and completes, or errors with the rejection reason.

```ts
import { from, defer, switchMap } from 'rxjs';

from(fetch('/api/a'));                    // request already in flight
defer(() => fetch('/api/a'));             // request per subscription
query$.pipe(switchMap((q) => fetch(`/search?q=${q}`))); // a Promise as the inner source
```

Unsubscribing from such an Observable **does not cancel** the Promise: it keeps running, its result is simply ignored. To really cancel, wrap an API that accepts an `AbortSignal`:

```ts
const request$ = new Observable<Response>((subscriber) => {
  const controller = new AbortController();
  fetch('/api', { signal: controller.signal }).then(
    (res) => { subscriber.next(res); subscriber.complete(); },
    (err) => subscriber.error(err),
  );
  return () => controller.abort();
});
```

## Observable → Promise

`firstValueFrom(source$)` subscribes, resolves with the first value and **unsubscribes immediately**. `lastValueFrom(source$)` waits for completion and resolves with the last value. If the source completes without values, both reject with `EmptyError`, unless a `defaultValue` is given:

```ts
import { firstValueFrom, lastValueFrom, EMPTY, interval } from 'rxjs';

await firstValueFrom(interval(10));                 // 0, interval is torn down
await lastValueFrom(EMPTY, { defaultValue: null }); // null
await lastValueFrom(EMPTY);                         // rejects with EmptyError
```

| | `firstValueFrom` | `lastValueFrom` | `toPromise()` (deprecated) |
|---|---|---|---|
| Resolves with | first value | last value | last value |
| Infinite source | works | never settles | never settles |
| Empty source | `EmptyError` | `EmptyError` | resolves `undefined` |

`toPromise` is deprecated because resolving an empty stream with `undefined` hid bugs and the name did not say which value you get.

## Async iteration

`from` also accepts an **async iterable** (an object with `Symbol.asyncIterator`, e.g. an async generator or a Node stream). Values are pulled one by one and pushed to the subscriber; unsubscribing stops the pulling.

```ts
async function* pages() {
  yield 1;
  yield 2;
}
from(pages()).subscribe(console.log); // 1, 2
```

The opposite direction — consuming an Observable with `for await` — is not built into RxJS 7. You need a buffer between a push source and a pull consumer; libraries such as `rxjs-for-await` provide one, or you write an adapter with a queue.

## Choosing

Keep an Observable while the data is a stream or must be cancellable; convert to a Promise at the boundary where an API demands one (an `async` route handler, a test). Use `firstValueFrom` for "give me the current value" and `lastValueFrom` only for finite sources.

## Interview questions

- Does unsubscribing from `from(fetch(url))` cancel the HTTP request? How do you make it cancellable?
- What is the difference between `firstValueFrom`, `lastValueFrom` and the deprecated `toPromise`?
- What happens when `firstValueFrom` gets a source that completes without values?
- How does `from` handle an async generator?
