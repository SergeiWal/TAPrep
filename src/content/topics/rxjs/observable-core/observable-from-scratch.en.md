## An Observable is a function with a contract

Strip away the operators and an Observable is one idea: **a function that takes an observer and starts pushing values into it**. The observer is an object with three callbacks — `next`, `error`, `complete`. Calling `subscribe` simply calls that function.

```ts
function interval(ms: number) {
  return {
    subscribe(observer: { next: (n: number) => void }) {
      let n = 0;
      const id = setInterval(() => observer.next(n++), ms);
      return { unsubscribe: () => clearInterval(id) };
    },
  };
}
```

Everything else in RxJS — the `Observable` class, `Subscription`, operators — makes this function safe and composable.

## The Observable contract

The grammar of notifications is `next*(error|complete)?`: any number of values, then at most one terminal notification. After `error` or `complete` nothing else may be delivered. A hand-written producer can break this rule (call `next` after `complete`), so the library wraps the observer in a **safe subscriber** that:

- ignores notifications after a terminal one or after `unsubscribe`;
- accepts a partial observer or just a `next` function;
- runs the teardown exactly once — on `complete`, on `error` or on `unsubscribe`, whichever comes first.

## Teardown and Subscription

The function passed to `new Observable` may return **teardown logic**: a function, a `Subscription` or any object with `unsubscribe`. It releases what the producer acquired — a timer, a socket, a listener.

```ts
import { Observable } from 'rxjs';

const ticks$ = new Observable<number>((subscriber) => {
  let n = 0;
  const id = setInterval(() => subscriber.next(n++), 1000);
  return () => clearInterval(id);
});

const sub = ticks$.subscribe((n) => console.log(n));
sub.unsubscribe(); // clearInterval runs
```

`subscribe` returns a `Subscription`. Its `closed` flag shows whether it has ended; `add(teardown)` attaches more cleanup, so one `unsubscribe()` can release a whole group of resources.

## Why Observables are lazy

Nothing happens when an Observable is created: the producer function is only stored. It runs on `subscribe`, and it runs **again for every subscriber**. Two subscribers to `ticks$` get two independent timers. This is what "cold" means, and it is the main difference from a Promise:

| | Promise | Observable |
|---|---|---|
| Starts work | on creation (eager) | on subscribe (lazy) |
| Values | exactly one | zero, one or many |
| Shared between consumers | yes, one result | no, each subscriber runs the producer |
| Cancellation | none built in | `unsubscribe()` runs teardown |
| Delivery | always async (microtask) | sync or async, as the producer decides |

Laziness makes Observables declarative recipes: you can build, pass around and combine them without side effects, and decide later whether and how many times to execute them.

## A minimal implementation

```ts
class MiniObservable<T> {
  constructor(private producer: (o: Observer<T>) => (() => void) | void) {}
  subscribe(next: (v: T) => void) {
    let closed = false;
    let teardown: (() => void) | void;
    const close = () => {
      if (closed) return;
      closed = true;
      teardown?.();
    };
    teardown = this.producer({
      next: (v) => !closed && next(v),
      error: () => close(),
      complete: () => close(),
    });
    if (closed) teardown?.(); // the producer completed synchronously
    return { unsubscribe: close };
  }
}
```

Note the synchronous case: if the producer completes before returning its teardown, the teardown must still run once it is available.

## Interview questions

- What is the Observable contract, and what happens if a producer calls `next` after `complete`?
- Why is an Observable lazy, and how does that differ from a Promise?
- What can the producer function return, and when does that teardown run?
- Two components subscribe to the same `new Observable(...)` that opens a WebSocket. How many sockets are opened and why?
