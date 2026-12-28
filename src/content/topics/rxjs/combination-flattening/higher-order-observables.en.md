## An Observable of Observables

When `map` returns an Observable, the result is a **higher-order Observable** — `Observable<Observable<T>>`:

```ts
const results$ = query$.pipe(map((q) => http.get(`/search?q=${q}`)));
// Observable<Observable<Result>> — nothing is requested yet
```

The inner Observables are cold recipes; nobody has subscribed to them. To get the results you must **flatten**: subscribe to each inner Observable and forward its values into one output stream. How the flattening treats overlapping inner streams is the whole difference between the flattening operators.

## The nested-subscribe anti-pattern

The naive fix is to subscribe inside `subscribe`:

```ts
// ❌ do not do this
query$.subscribe((q) => {
  http.get(`/search?q=${q}`).subscribe((result) => render(result));
});
```

Problems:

- **No cancellation.** Unsubscribing from `query$` leaves the inner requests running; the inner subscriptions are not tracked anywhere.
- **Race conditions.** If the response for "ab" arrives after the response for "abc", the stale result is rendered last.
- **Lost errors and completion.** An inner error is not part of the outer stream; nothing composes after `subscribe`.
- **No composition.** You cannot `pipe` further operators onto the results.

Flattening operators solve all four: they manage inner subscriptions, unsubscribe them when the outer subscription ends, forward inner errors and stay composable.

## The four flattening strategies

| Operator | New inner arrives while another is active | Order of results | Completes when |
|---|---|---|---|
| `mergeAll()` | subscribes to both (optionally limited by `concurrent`) | as they arrive | outer and all inners complete |
| `concatAll()` | queues it until the active one completes | strict, by outer order | outer and all inners complete |
| `switchAll()` | unsubscribes the active one, subscribes to the new | only the latest | outer and the latest inner complete |
| `exhaustAll()` | ignores the new one | the active one only | outer and the active inner complete |

`xxxMap(project)` is `map(project)` followed by `xxxAll()`: `switchMap(fn)` ≡ `map(fn), switchAll()`. In practice you almost always use the `Map` forms.

```ts
import { of, interval, take, map, concatAll } from 'rxjs';

of(1, 2).pipe(
  map((n) => interval(10).pipe(take(2), map((i) => `${n}:${i}`))),
  concatAll(),
); // 1:0, 1:1, 2:0, 2:1
```

## What counts as an inner source

The projection may return any `ObservableInput`: an Observable, a Promise, an array, an iterable or an async iterable. `switchMap(() => fetch(url))` works, but remember that a Promise cannot be cancelled — `switchMap` will ignore the stale result, the request itself still runs.

## Errors and completion

An error in any inner Observable errors the whole output and unsubscribes from the outer source and the other inners. To keep the outer stream alive, catch the error **inside** the inner Observable (`switchMap((q) => search(q).pipe(catchError(() => of([]))))`). The output completes only when the outer source has completed **and** the relevant inner streams have completed — an inner `interval` keeps the result open forever.

## Interview questions

- What is a higher-order Observable, and why does `map(() => http.get(...))` send no request?
- What is wrong with subscribing inside `subscribe`?
- How do `mergeAll`, `concatAll`, `switchAll` and `exhaustAll` treat an inner Observable that arrives while another is active?
- When does the result of `switchMap` complete?
