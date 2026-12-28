## Where the producer lives

The difference between cold and hot Observables is one question: **is the producer created inside the subscription or outside it?**

- **Cold**: the producer is created *by* the subscription. Every subscriber triggers its own producer — its own timer, its own HTTP request, its own iteration over an array. Values start from the beginning for each subscriber.
- **Hot**: the producer exists *independently* of subscriptions. Subscribers tap into something that is already running — DOM events, a WebSocket opened elsewhere, a Subject. A late subscriber misses what happened before it arrived.

```ts
import { Observable, interval, fromEvent } from 'rxjs';

// cold: a new timer per subscriber
const cold$ = interval(1000);

// hot: the socket exists before and regardless of subscribers
const socket = new WebSocket(url);
const hot$ = new Observable((subscriber) => {
  socket.addEventListener('message', (e) => subscriber.next(e.data));
});
```

Ben Lesh's short definition: cold when the Observable **creates** the producer, hot when it **closes over** an existing one.

## Unicast and multicast

Cold Observables are naturally **unicast** — one producer per subscriber. Hot ones are usually **multicast** — one producer shared by all subscribers. A cold source can be made multicast by subscribing a Subject to it once and letting consumers subscribe to the Subject; that is what `share` does for you.

| | Cold | Hot |
|---|---|---|
| Producer created | on every subscribe | outside, once |
| Subscribers share data | no | yes |
| Late subscriber | gets everything from the start | misses past values |
| Examples | `of`, `from(array)`, `interval`, `ajax`, `defer` | `fromEvent` on a DOM node, `Subject`, a shared WebSocket |

`fromEvent` is interesting: it adds a listener per subscriber, but the events come from a producer — the DOM — that exists anyway, so in practice it behaves hot: you only see clicks that happen after you subscribe.

## Why it matters

**Duplicate side effects.** A cold HTTP Observable used by three components sends three requests:

```ts
const user$ = http.get('/me');
header.user$ = user$;    // request 1
sidebar.user$ = user$;   // request 2
profile.user$ = user$;   // request 3
```

**Missed values.** A hot source subscribed to late loses data. `combineLatest` with a hot source may wait forever if the source emitted its only value before the subscription.

**Ordering surprises.** `concat(a$, hot$)` subscribes to `hot$` only after `a$` completes, losing whatever `hot$` emitted in the meantime.

## Warm Observables

Multicasting operators create an in-between state, sometimes called **warm**: the shared producer starts with the first subscriber (lazily, like cold) and is shared by the following ones (like hot). `share()` is warm with reference counting — when the last subscriber leaves, the producer is torn down and the next subscriber starts a new one.

## Choosing

- Data that every consumer should get in full and independently (a calculation, a test fixture): keep it cold.
- One expensive producer that several consumers watch (an HTTP call, a socket, an interval driving several widgets): share it — `share()` or `shareReplay()`.
- Events from the outside world: hot by nature; use a Subject only at the imperative boundary.

## Interview questions

- What makes an Observable cold or hot?
- Why does using the same HTTP Observable in three components send three requests, and how do you fix it?
- What does a late subscriber get from a cold source and from a hot one?
- What is a "warm" Observable?
