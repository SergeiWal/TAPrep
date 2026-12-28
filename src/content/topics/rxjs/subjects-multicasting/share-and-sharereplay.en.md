## `share`: one execution for many subscribers

`share()` puts a Subject between the source and the subscribers. The first subscriber triggers one subscription to the source; later subscribers join the same execution. It counts references: when the last subscriber unsubscribes, it unsubscribes from the source, and the next subscriber starts a fresh execution.

```ts
import { interval, share, take } from 'rxjs';

const ticks$ = interval(1000).pipe(take(5), share());
ticks$.subscribe((v) => console.log('A', v));
setTimeout(() => ticks$.subscribe((v) => console.log('B', v)), 2500);
// B joins late and starts at 2: one shared timer
```

In RxJS 7 `share` is configurable:

```ts
share({
  connector: () => new ReplaySubject(1), // which Subject to use (default: new Subject())
  resetOnError: true,          // after an error, the next subscriber restarts the source
  resetOnComplete: true,       // after complete, the next subscriber restarts the source
  resetOnRefCountZero: true,   // when subscribers drop to zero, tear down and restart later
});
```

Each `reset*` option also accepts a function returning a notifier, for example `resetOnRefCountZero: () => timer(1000)` to keep the source alive for a second after the last subscriber leaves.

## `shareReplay`: share and remember

`shareReplay({ bufferSize, refCount, windowTime })` is `share` with a `ReplaySubject` connector: late subscribers immediately get the last `bufferSize` values. `shareReplay(1)` is the classic cache for an HTTP call:

```ts
const config$ = http.get('/config').pipe(shareReplay({ bufferSize: 1, refCount: true }));
```

## The pitfalls

| Pitfall | What happens |
|---|---|
| `shareReplay(1)` without `refCount` (default `refCount: false`) on an infinite source | when all subscribers leave, the source **stays subscribed** forever — a leak of timers, sockets and the memory they hold |
| `refCount: true` with a completed source | fine: a completed source has nothing to leak, and the replay buffer serves later subscribers |
| An error | is not cached: the inner `ReplaySubject` is reset, and the next subscriber resubscribes to the source |
| Placing `shareReplay` before per-subscriber operators | each subscriber still runs its own downstream operators; place it after the expensive part |

Rule of thumb: use `shareReplay({ bufferSize: 1, refCount: true })` unless you deliberately want the source to outlive its subscribers — for example, an application-wide cache that must survive the moment when no component is listening.

## `connectable` and manual connection

Sometimes you want to control **when** the shared execution starts — after all subscribers are ready. `connectable(source, { connector, resetOnDisconnect })` returns an Observable that does not subscribe to the source until you call `connect()`:

```ts
import { connectable, Subject } from 'rxjs';

const shared = connectable(source$, { connector: () => new Subject() });
shared.subscribe(a);
shared.subscribe(b);
const connection = shared.connect(); // the source starts now
// later: connection.unsubscribe();
```

The `connect(selector)` operator is a scoped variant: inside `selector` you get a multicast copy of the source and can subscribe to it several times; the connection happens after the selector has set everything up.

## What replaced the old operators

| RxJS 6 | RxJS 7 |
|---|---|
| `multicast(new Subject())`, `publish()` | `connectable(source)` or `share()` |
| `publish(), refCount()` | `share()` |
| `publishReplay(1), refCount()` | `shareReplay({ bufferSize: 1, refCount: true })` |
| `publishBehavior(v)` | `connectable(source, { connector: () => new BehaviorSubject(v) })` |

## Interview questions

- What does `share()` do when the subscriber count drops to zero and then rises again?
- Why can `shareReplay(1)` leak, and which option fixes it?
- Are errors replayed by `shareReplay`?
- When do you need `connectable` instead of `share`?
