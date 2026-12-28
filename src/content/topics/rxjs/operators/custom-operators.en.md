## Two ways to write an operator

Since an operator is just `(source) => Observable`, you write your own in one of two ways.

**1. Compose existing operators.** Most custom operators are a named `pipe`:

```ts
import { pipe, filter, map, Observable } from 'rxjs';

function filterNil<T>() {
  return filter((v: T): v is NonNullable<T> => v != null);
}

function pluckAmountOfPaid() {
  return pipe(
    filter((o: { paid: boolean }) => o.paid),
    map((o: { amount: number }) => o.amount),
  );
}

orders$.pipe(pluckAmountOfPaid());
```

The standalone `pipe` function (not the method) composes operators into one operator. This is the preferred way: the built-in operators already handle errors, completion and unsubscription correctly.

**2. Write it from scratch with `new Observable`.** Needed when no combination of built-ins expresses the behaviour:

```ts
function takeEveryNth<T>(n: number) {
  return (source: Observable<T>) =>
    new Observable<T>((subscriber) => {
      let index = 0;
      return source.subscribe({
        next(value) {
          if (++index % n === 0) subscriber.next(value);
        },
        error: (err) => subscriber.error(err),
        complete: () => subscriber.complete(),
      });
    });
}
```

## The rules of a hand-written operator

| Rule | Why |
|---|---|
| Return the source subscription (or a teardown that unsubscribes it) | `unsubscribe` must reach the source |
| Forward `error` and `complete` | otherwise consumers hang or miss failures |
| Keep per-subscription state **inside** the subscribe function | every subscriber needs its own state |
| Catch errors thrown by user callbacks and send them to `subscriber.error` | a throw must become an error notification |
| Do not emit after `complete`/`error` | the Observable contract |

## The shared-state bug

The most common mistake is putting state in the factory closure:

```ts
// ❌ index is shared by every subscription of the result
function withIndexBroken<T>() {
  let index = 0;
  return (source: Observable<T>) =>
    source.pipe(map((v) => [index++, v] as const));
}
```

Two subscribers to `source$.pipe(withIndexBroken())` share one counter: the second one starts where the first stopped. Moving `let index = 0` inside `new Observable((subscriber) => { … })` — or using `defer` — gives each subscription a fresh counter. Built-ins like `scan` already keep state per subscription.

## Utility operators worth knowing

- `tap(observer)` — side effects (logging, metrics) without changing values. It also accepts `subscribe`, `unsubscribe` and `finalize` callbacks.
- `startWith(v)` / `endWith(v)` — prepend or append values; `startWith` is how you give a stream an initial state.
- `defaultIfEmpty(v)` — emit `v` if the source completes without values.
- `delay(ms)` — shift every notification in time.

## Typing

A custom operator is typed as `OperatorFunction<T, R>` (input and output types) or `MonoTypeOperatorFunction<T>` when the type is unchanged. Type predicates in `filter` narrow the output type, as in `filterNil` above.

## Interview questions

- When should you compose existing operators and when write one with `new Observable`?
- Why must per-subscription state live inside the subscribe function, not in the factory?
- What must a hand-written operator do with `error`, `complete` and the source subscription?
- What is the difference between the `pipe` function and the `pipe` method?
