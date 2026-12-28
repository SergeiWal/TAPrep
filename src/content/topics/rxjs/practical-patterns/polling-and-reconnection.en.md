## Polling

Polling repeats a request on a schedule. Two shapes cover most cases.

**Fixed rhythm with `timer` + a flattening operator:**

```ts
import { timer, exhaustMap, switchMap } from 'rxjs';

const status$ = timer(0, 5000).pipe(exhaustMap(() => api.getStatus()));
```

`timer(0, 5000)` ticks immediately and then every five seconds. The flattening operator decides what happens if a request is slower than the interval:

| Operator | Slow request |
|---|---|
| `exhaustMap` | ticks during the request are ignored — no overlap, no pile-up |
| `switchMap` | the slow request is cancelled by the next tick — risky if every request is slow |
| `concatMap` | ticks queue up — requests pile up behind a slow server |
| `mergeMap` | requests overlap and may resolve out of order |

**Fixed pause between requests with `repeat`:**

```ts
const status$ = defer(() => api.getStatus()).pipe(repeat({ delay: 5000 }));
```

`repeat({ delay })` resubscribes five seconds **after** the previous request completed, so requests never overlap and the gap is constant regardless of latency.

### Stopping

- On data: `takeWhile((s) => s.state !== 'done', true)` — `inclusive: true` also emits the final value.
- On an event: `takeUntil(stop$)` as the last operator.
- While the tab is hidden: switch on visibility — `visibility$.pipe(switchMap((visible) => (visible ? poll$ : EMPTY)))`.

## Caching with refresh

`shareReplay` turns a request into a cache; a refresh trigger re-runs it:

```ts
const refresh$ = new BehaviorSubject<void>(undefined);

const users$ = refresh$.pipe(
  switchMap(() => api.getUsers()),
  shareReplay({ bufferSize: 1, refCount: true }),
);

refresh$.next(); // invalidate: refetch and push the new value to all subscribers
```

All subscribers share one request; late subscribers get the cached value; calling `refresh$.next()` refetches. Add a time-to-live by emitting from `timer` into the refresh trigger.

## WebSocket reconnection

`webSocket(url)` from `rxjs/webSocket` returns a `WebSocketSubject`: subscribing opens the socket, `next(msg)` sends (serialised as JSON by default), unsubscribing closes it, and `multiplex(sub, unsub, filter)` creates logical channels over one socket. When the socket closes with an error, the subject errors — and since a socket Observable is cold (each subscription opens a connection), `retry` reconnects:

```ts
const messages$ = webSocket<Message>(url).pipe(
  retry({
    delay: (error, attempt) => timer(Math.min(1000 * 2 ** (attempt - 1), 30_000)),
    resetOnSuccess: true,
  }),
);
```

- Exponential backoff with a cap prevents hammering a server that is down.
- `resetOnSuccess: true` resets the attempt counter once a message arrives, so the next outage starts again from one second.
- A **heartbeat** detects silent disconnects: send a ping on an interval and use `timeout({ each: 30_000 })` on incoming messages so a dead connection errors and triggers `retry`.
- Share the connection with `share()` so several consumers use one socket.

The same retry-with-backoff shape works for Server-Sent Events, long polling and any cold source that represents a connection.

## Interview questions

- What is the difference between `timer(0, n).pipe(exhaustMap(...))` and `repeat({ delay: n })` for polling?
- Which flattening operator prevents overlapping poll requests, and why not `concatMap`?
- How do you build a cache that can be refreshed on demand?
- How do you reconnect a WebSocket with exponential backoff, and why is `resetOnSuccess` important?
