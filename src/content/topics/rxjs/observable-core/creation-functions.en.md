## What a creation function is

A **creation function** builds a new Observable from something that is not one yet: values, an array, a Promise, a DOM event, a timer. It is called directly (`of(1, 2)`), unlike a pipeable operator that is passed to `pipe`. Each of them is a ready-made `new Observable(...)` with correct teardown, so in application code you rarely write `new Observable` by hand.

## The main functions

```ts
import { of, from, fromEvent, interval, timer, range, defer, EMPTY, NEVER, throwError, iif } from 'rxjs';

of(1, 2, 3);                          // 1, 2, 3, complete — synchronously
from([1, 2, 3]);                      // the same from an array or any iterable
from(fetch('/api'));                  // a Promise: one value or an error
fromEvent(button, 'click');           // DOM/EventEmitter events; removeEventListener on unsubscribe
interval(1000);                       // 0, 1, 2… every second, never completes
timer(500);                           // 0 after 500 ms, then complete
timer(0, 1000);                       // 0 at once, then every second
range(1, 3);                          // 1, 2, 3
EMPTY;                                // completes at once, no values
NEVER;                                // emits nothing and never completes
throwError(() => new Error('boom'));  // errors at subscribe time
```

| Function | Values | Completes | Sync/async |
|---|---|---|---|
| `of`, `from(array)`, `range` | given ones | yes | sync |
| `from(promise)` | one | yes | async |
| `interval`, `timer(a, b)` | infinite counter | no | async |
| `timer(a)` | `0` | yes | async |
| `fromEvent` | events | no | async |
| `EMPTY` / `NEVER` | none | yes / no | sync / — |

## Synchronous emission matters

`of` and `from(array)` deliver everything **inside the `subscribe` call**. Code after `subscribe` runs only after the source has already completed:

```ts
of(1, 2).subscribe((v) => console.log(v));
console.log('after');
// 1, 2, after
```

`from(promise)` is asynchronous because a Promise always resolves in a microtask.

## `defer`: laziness for eager sources

A Promise starts working the moment it is created. `from(fetch(url))` therefore sends the request when the line runs, not on subscribe, and every subscriber shares that single response. `defer` takes a **factory** and calls it on every subscription:

```ts
const user$ = defer(() => fetch('/api/user'));
// no request yet
user$.subscribe(); // request #1
user$.subscribe(); // request #2
```

`defer` is also the way to read a value at subscribe time instead of at creation time — `defer(() => of(Date.now()))`. The factory may return an Observable, a Promise, an array or any other `ObservableInput`.

## `throwError` and `iif`

Since RxJS 7, `throwError` takes a factory: `throwError(() => new Error('x'))`. The error object is created when someone subscribes, so its stack trace points to the right place. `iif(condition, trueResult$, falseResult$)` picks a source at subscribe time; it is essentially `defer(() => condition() ? a$ : b$)`.

## `generate` and `fromEventPattern`

`generate({ initialState: 0, condition: (x) => x < 3, iterate: (x) => x + 1 })` is a `for` loop as an Observable. `fromEventPattern(add, remove)` adapts any callback-based API that has "subscribe" and "unsubscribe" functions.

## Interview questions

- Why does `from(fetch(url))` send the request before anyone subscribes, and how does `defer` fix it?
- Which creation functions emit synchronously, and why does it matter for code after `subscribe`?
- What is the difference between `EMPTY`, `NEVER` and `throwError`?
- Why does `throwError` take a factory in RxJS 7?
