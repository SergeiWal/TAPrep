## A Subject is an Observable and an Observer at once

A plain Observable is **unicast**: each subscriber gets its own execution. A **Subject** is **multicast**: it keeps a list of subscribers and forwards every notification it receives to all of them. It is also an Observer, so you can push into it with `next`, `error` and `complete`, or pass it to `source$.subscribe(subject)` to fan one execution out to many subscribers.

```ts
import { Subject } from 'rxjs';

const subject = new Subject<number>();
subject.subscribe((v) => console.log('A', v));
subject.next(1);                                 // A 1
subject.subscribe((v) => console.log('B', v));
subject.next(2);                                 // A 2, B 2
```

`B` never sees `1`: a plain Subject has no memory, late subscribers miss earlier values.

## The four kinds

| Type | What a new subscriber gets | Typical use |
|---|---|---|
| `Subject` | only future values | event bus, `destroy$` notifier |
| `BehaviorSubject(initial)` | the current value at once, then future ones | state that always has a value |
| `ReplaySubject(n, windowMs?)` | the last `n` values (optionally only those younger than `windowMs`), then future ones | caching a history, late subscribers |
| `AsyncSubject` | only the last value, and only after `complete` | a single result, like a Promise |

`BehaviorSubject` requires an initial value and exposes the current one synchronously through `getValue()` or the `value` getter. That makes it the building block of simple stores. `ReplaySubject(1)` looks similar but has no initial value and no `value` getter: before the first `next` a subscriber gets nothing.

```ts
const state = new BehaviorSubject({ count: 0 });
state.subscribe(console.log);                     // { count: 0 } immediately
state.next({ ...state.value, count: state.value.count + 1 });
```

## After termination

Once a Subject completes or errors it is stopped for good:

- a later `next` is ignored;
- a new subscriber to a completed `Subject` or `BehaviorSubject` receives only `complete` — a `BehaviorSubject` does not replay its last value after `complete`;
- a `ReplaySubject` still replays its buffer, then `complete`;
- an `AsyncSubject` emits its last value, then `complete`;
- a new subscriber to an errored Subject immediately receives the error.

## Encapsulation with `asObservable`

Exposing a Subject lets any consumer call `next` and corrupt the state. Keep the Subject private and expose a read-only view:

```ts
class CartService {
  private readonly items$$ = new BehaviorSubject<Item[]>([]);
  readonly items$ = this.items$$.asObservable();

  add(item: Item) {
    this.items$$.next([...this.items$$.value, item]);
  }
}
```

`asObservable()` returns an Observable without `next`, so writes go only through the service methods.

## When not to use a Subject

A Subject is imperative: you push values by hand. If the values come from an existing source — events, HTTP, a timer — prefer creation functions and operators. Reaching for a Subject to "convert" a source is often a sign that `share` or `shareReplay` is what you need. Subjects shine at the boundary between imperative code (a click handler, a callback API) and reactive streams.

## Interview questions

- What is the difference between a Subject and a plain Observable?
- What does a late subscriber get from `Subject`, `BehaviorSubject`, `ReplaySubject` and `AsyncSubject`?
- How does `BehaviorSubject` differ from `ReplaySubject(1)`?
- Why expose `asObservable()` instead of the Subject itself?
