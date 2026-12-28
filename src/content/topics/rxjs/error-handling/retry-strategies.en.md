## Retry means resubscribe

An errored Observable cannot continue, but a **cold** Observable can be run again. `retry` does exactly that: when the source errors, it unsubscribes and subscribes to the source again. For an HTTP Observable each resubscription is a new request.

```ts
import { retry } from 'rxjs';

http.get('/data').pipe(retry(3)); // up to 4 attempts in total
```

Retrying a hot source (a Subject that has already errored) is pointless: resubscribing gives you the same terminated stream.

## The config form

Since RxJS 7.3 `retry` takes a config object that covers what `retryWhen` used to do:

```ts
retry({
  count: 3,              // maximum number of retries
  delay: 1000,           // wait before each retry: ms, or a function
  resetOnSuccess: true,  // a successful value resets the retry counter
});
```

`delay` as a function receives `(error, retryCount)` and returns a **notifier** Observable: the retry happens when it emits; if it errors, the error goes downstream; if it completes without emitting, the result completes. This is where backoff and conditional retries live:

```ts
import { retry, timer, throwError } from 'rxjs';

const withBackoff = retry({
  count: 5,
  delay: (error, retryCount) =>
    error.status >= 500
      ? timer(Math.min(1000 * 2 ** (retryCount - 1), 30_000)) // 1s, 2s, 4s… capped at 30s
      : throwError(() => error),                              // 4xx: do not retry
});
```

`retryCount` starts at `1` for the first retry. After `count` retries the last error is passed downstream unchanged.

## `resetOnSuccess`

For long-lived streams (a WebSocket, polling) a failure tomorrow should not count against failures today. With `resetOnSuccess: true` a value from the source resets the counter, so `count` limits *consecutive* failures rather than the total.

## `retryWhen` is deprecated

`retryWhen(errors => errors.pipe(...))` gave you a stream of errors to shape into a notifier. It was hard to read and easy to get wrong (forgetting to stop, swallowing the last error). `retry({ delay })` expresses the same strategies more directly.

## Retry vs repeat

| | `retry` | `repeat` |
|---|---|---|
| Resubscribes on | `error` | `complete` |
| Config | `{ count, delay, resetOnSuccess }` | `{ count, delay }` |
| Typical use | transient failures | polling a finite request |

`request$.pipe(repeat({ delay: 5000 }))` re-runs a completed request every five seconds — a simple poll. Combine both for a resilient poll: `repeat` for the schedule, `retry` for failures.

## What to retry

Retry only idempotent operations, or ones the server deduplicates. Retrying a non-idempotent POST can create duplicates. Keep the number of retries small and add jitter for many clients so they do not retry in lockstep.

## Interview questions

- Why can `retry` restart an HTTP request but not a Subject that has errored?
- How does `retry({ delay })` implement exponential backoff, and what does the notifier's completion mean?
- What does `resetOnSuccess` change?
- What is the difference between `retry` and `repeat`?
