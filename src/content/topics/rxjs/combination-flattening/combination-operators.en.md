## Combining several sources

Combination operators subscribe to several Observables and build one output from them. They differ in **when** the output emits, **what** it emits and **when** it completes — and those differences are a favourite interview topic.

## Waiting for values from everyone

```ts
import { combineLatest, withLatestFrom, zip, forkJoin } from 'rxjs';

combineLatest([a$, b$]);            // [lastA, lastB] whenever any source emits
a$.pipe(withLatestFrom(b$));        // [a, lastB] only when a$ emits
zip([a$, b$]);                      // [a1, b1], [a2, b2] — pairs by index
forkJoin([a$, b$]);                 // [lastA, lastB] once, after all complete
```

| Operator | Emits when | Waits for | Completes when | Typical use |
|---|---|---|---|---|
| `combineLatest` | any source emits, after every source emitted once | first value of each | all sources complete | form fields, filters + data |
| `withLatestFrom` | the **main** source emits, if the others have emitted | first value of the others | the main source completes | a click that reads current state |
| `zip` | each source has a value at the next index | n-th value of each | any source completes with no buffered pair left | pairing requests and responses |
| `forkJoin` | once, at the end | completion of all | right after the emission | parallel HTTP requests |

Pitfalls:

- `combineLatest` stays silent until **every** source has emitted. A source that never emits blocks the output forever — add `startWith` to give it an initial value.
- `forkJoin` with a source that completes **without** a value completes without emitting. With an infinite source it never emits. One error fails the whole result.
- `zip` buffers values of the faster source without limit; with a fast `interval` and a slow source this is a memory leak.
- `withLatestFrom` drops main-source values that arrive before the other sources have emitted.

All of them accept a dictionary as well as an array: `combineLatest({ user: user$, settings: settings$ })` emits `{ user, settings }`.

## Merging streams into one

| Operator | Behaviour |
|---|---|
| `merge(a$, b$)` | subscribes to all at once, passes values as they arrive; completes when all complete |
| `concat(a$, b$)` | subscribes to `b$` only after `a$` completes; preserves order |
| `race(a$, b$)` | mirrors the first source to emit and unsubscribes from the others |

`merge` accepts a concurrency limit as the last numeric argument. `concat` has a trap: it subscribes to the next source *late*, so values a **hot** source emitted meanwhile are lost, while a **cold** source starts from the beginning. If an earlier source never completes, the later ones are never subscribed to.

`race` is handy for timeouts: `race(request$, timer(5000).pipe(map(() => fallback)))`.

## Pipeable twins

Every creation function has an operator form for use inside `pipe`: `mergeWith`, `concatWith`, `raceWith`, `zipWith`, `combineLatestWith`. `startWith(x)` is `concat(of(x), source$)`, and `endWith(x)` is `concat(source$, of(x))`.

```ts
const view$ = combineLatest({
  user: user$,
  filter: filter$.pipe(startWith('all')),
});
```

## Interview questions

- What is the difference between `combineLatest` and `withLatestFrom`?
- When does `forkJoin` never emit?
- Why can `concat` lose values of a hot source?
- What happens with `combineLatest` when one source never emits, and how do you fix it?
