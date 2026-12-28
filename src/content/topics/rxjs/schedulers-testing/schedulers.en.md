## What a scheduler controls

A **scheduler** decides **when** a piece of work runs and provides a clock (`now()`). Every operator that deals with time — `interval`, `timer`, `delay`, `debounceTime` — schedules its work through a scheduler, and accepts one as its last argument. That argument is what makes time-based code testable: pass a virtual-time scheduler and timers no longer wait for the wall clock.

```ts
scheduler.schedule(function (state) {
  // work; `this.schedule(nextState, delay)` reschedules the same action
}, delay, state);
```

## The built-in schedulers

| Scheduler | Runs work | Built on | Typical use |
|---|---|---|---|
| `queueScheduler` | synchronously, but queued: nested work waits until the current task finishes | a trampoline | avoiding deep recursion |
| `asapScheduler` | as a **microtask**, after the current synchronous code | `Promise.resolve().then` | "as soon as possible, but async" |
| `asyncScheduler` | as a **macrotask** after a delay | `setTimeout` / `setInterval` | timers; default of time operators |
| `animationFrameScheduler` | before the next browser repaint | `requestAnimationFrame` | smooth animations |

With a delay greater than zero, `asapScheduler` and `queueScheduler` behave like `asyncScheduler`.

## Execution order

```ts
import { of, scheduled, asapScheduler, asyncScheduler, queueScheduler } from 'rxjs';

scheduled(['async'], asyncScheduler).subscribe(console.log);
scheduled(['asap'], asapScheduler).subscribe(console.log);
Promise.resolve('promise').then(console.log);
scheduled(['queue'], queueScheduler).subscribe(console.log);
of('sync').subscribe(console.log);
// queue, sync, asap, promise, async
```

`queue` and `of` run synchronously in subscription order. `asap` and the Promise are both microtasks, executed in the order they were queued. `async` is a macrotask and runs last.

## Default schedulers

Creation functions that emit a fixed set of values (`of`, `from(array)`, `range`) use no scheduler at all — they emit synchronously. Time-based ones (`interval`, `timer`, `delay`, `debounceTime`, `throttleTime`, `bufferTime`) use `asyncScheduler`. The old form `of(1, 2, asyncScheduler)` is deprecated; use `scheduled([1, 2], asyncScheduler)` instead.

## `observeOn` and `subscribeOn`

- `observeOn(scheduler)` re-schedules every **notification** (`next`, `error`, `complete`) passing through it. Everything downstream runs in the new context.
- `subscribeOn(scheduler)` schedules the **subscription** itself — the moment the source starts producing. It affects where the producer starts, not where its later values are delivered.

```ts
of(1, 2, 3).pipe(observeOn(asapScheduler)).subscribe(console.log);
console.log('after');
// after, 1, 2, 3
```

`observeOn(animationFrameScheduler)` is the classic way to render values from a fast source at most once per frame-aligned moment.

## Schedulers in tests

`TestScheduler` is a `VirtualTimeScheduler`: inside `testScheduler.run(...)` every operator that would use `asyncScheduler` runs on virtual frames instead, so `delay(1000)` takes no real time. Code that accepts an explicit `scheduler` parameter can also be given the `TestScheduler` directly. This is the reason custom time-based operators should take a scheduler argument with `asyncScheduler` as the default.

## Interview questions

- What does a scheduler control, and why do time-based operators accept one?
- In what order do `asapScheduler`, `asyncScheduler`, `queueScheduler` and a resolved Promise run their work?
- What is the difference between `observeOn` and `subscribeOn`?
- Which scheduler do `interval` and `debounceTime` use by default, and which one does `of` use?
