## An error ends the stream

In RxJS an error is a **terminal notification**. After `error` the Observable delivers nothing else, the subscription is closed and teardown runs. There is no "skip the failed value and continue": once a source has errored it is done, and every operator downstream is done with it.

Errors enter a stream in three ways:

- the producer calls `subscriber.error(err)` (an HTTP failure, `throwError`);
- a callback inside an operator throws — `map((x) => JSON.parse(x))` on bad input turns the exception into an error notification;
- an inner Observable of a flattening operator errors.

```ts
import { of, map } from 'rxjs';

of('1', 'oops', '3')
  .pipe(map((s) => { if (isNaN(+s)) throw new Error(`bad: ${s}`); return +s; }))
  .subscribe({ next: console.log, error: (e) => console.log(e.message) });
// 1, bad: oops   — '3' is never processed
```

## `catchError`: replacing a failed stream

`catchError((err, caught) => ObservableInput)` subscribes to the Observable you return **instead of** the failed source. What you return decides the outcome:

| Return | Result |
|---|---|
| `of(fallback)` | emit a fallback value, then complete |
| `EMPTY` | complete silently |
| `throwError(() => mapped)` | rethrow a different error |
| `caught` | resubscribe to the source (a crude retry; prefer `retry`) |

```ts
const user$ = http.get('/user').pipe(
  catchError((err) => (err.status === 404 ? of(null) : throwError(() => err))),
);
```

`catchError` does not "resume" the original source. The source has already terminated; you continue with a replacement.

## Position matters

Because an error kills everything above the `catchError`, where you put it decides what survives. In a long-lived stream with a flattening operator, catching **outside** the inner Observable replaces the whole stream:

```ts
// ❌ the first failed search ends the typeahead
query$.pipe(switchMap((q) => api.search(q)), catchError(() => of([])));

// ✅ only that request is replaced; query$ keeps working
query$.pipe(switchMap((q) => api.search(q).pipe(catchError(() => of([])))));
```

The rule: catch at the level whose failure you can tolerate — usually inside the projection.

## Unhandled errors

If a subscriber has no `error` callback, the error is not swallowed: RxJS reports it through `config.onUnhandledError` or, by default, rethrows it **asynchronously** (in a `setTimeout`), so it shows up as an uncaught exception without breaking the code that called `next`. A thrown error inside your own `next` callback is reported the same way. This is why "subscribe without an error handler" in production code is a smell: the stream still dies, you just learn about it from the console.

## Errors are values too

Sometimes you want failures *inside* the stream as data — to render an error message and keep going. Map both outcomes into a result object:

```ts
const result$ = query$.pipe(
  switchMap((q) =>
    api.search(q).pipe(
      map((items) => ({ status: 'ok' as const, items })),
      catchError((error) => of({ status: 'error' as const, error })),
    ),
  ),
);
```

## Interview questions

- What happens to a stream after `error`? Can it emit again?
- What can you return from `catchError`, and what does each choice do?
- Why must `catchError` usually go inside `switchMap` rather than after it?
- What happens to an error when the subscriber has no `error` callback?
