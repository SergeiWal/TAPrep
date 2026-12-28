## Why subscriptions leak

A subscription lives until the source terminates or someone calls `unsubscribe()`. Finite sources (`of`, an HTTP request) end on their own; **infinite** ones (`interval`, `fromEvent`, a store, a WebSocket, a Subject) never do. A forgotten subscription to an infinite source keeps:

- its timers and listeners running;
- its callback alive, and through the callback's closure the component, its DOM nodes and data;
- doing work: requests, state updates on an unmounted component, duplicated handlers after every remount.

The garbage collector cannot help: the source holds a reference to the subscriber, so nothing becomes unreachable.

## Ways to end a subscription

| Technique | How it ends | Good for |
|---|---|---|
| `sub.unsubscribe()` | manually | imperative code with a clear lifecycle |
| `Subscription.add()` | one `unsubscribe()` for a group | several subscriptions in one owner |
| `take(n)`, `first()` | after `n` values | reading a current value once |
| `takeUntil(notifier$)` | when `notifier$` emits | tying a stream to a lifecycle event |
| `takeWhile(pred)` | when a condition fails | stopping on data |
| framework helpers | automatically | Angular `async` pipe and `takeUntilDestroyed`, React `useEffect` cleanup |

## The `takeUntil` pattern

```ts
const destroy$ = new Subject<void>();

source$.pipe(
  switchMap((id) => api.load(id)),
  takeUntil(destroy$),           // last
).subscribe(render);

// on destroy:
destroy$.next();
destroy$.complete();
```

`takeUntil` completes the stream when `destroy$` emits and unsubscribes from everything above it. Its **position** matters: it must be the **last** operator, or at least come after every operator that keeps its own subscriptions.

```ts
// ❌ leak: takeUntil completes the outer stream,
// but switchMap keeps the active inner subscription until it completes
source$.pipe(takeUntil(destroy$), switchMap(() => interval(1000)));

// ✅ takeUntil after switchMap unsubscribes the inner interval too
source$.pipe(switchMap(() => interval(1000)), takeUntil(destroy$));
```

The same applies to `shareReplay`, `combineLatest`, `withLatestFrom` and other operators that subscribe to extra sources: an earlier `takeUntil` only ends the stream above it, not the subscriptions these operators hold. The ESLint rule `rxjs/no-unsafe-takeuntil` catches this mistake.

## React and Angular

In React the subscription belongs in `useEffect`, and the cleanup function unsubscribes:

```ts
useEffect(() => {
  const sub = price$.subscribe(setPrice);
  return () => sub.unsubscribe();
}, [price$]);
```

In Angular the `async` pipe subscribes and unsubscribes with the view; in code, `takeUntilDestroyed()` ties a stream to the component's `DestroyRef`.

## Finite is not always safe

Even a finite stream can cause trouble if the component goes away before it ends: an HTTP response arriving after navigation still runs its callback. Cancelling on destroy also aborts the request (with `ajax` or an `AbortController`-based wrapper), saving bandwidth and avoiding updates to a dead view.

## Interview questions

- Why does a forgotten subscription to `interval` leak memory, and why can the garbage collector not clean it up?
- Why must `takeUntil` come after `switchMap`?
- When is `take(1)` enough, and when do you need `takeUntil`?
- How do you clean up a subscription in a React component?
