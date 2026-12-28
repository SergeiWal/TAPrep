## Why marble tests

Time-based streams are hard to test with real timers: tests become slow and flaky. `TestScheduler` from `rxjs/testing` runs code in **virtual time** and lets you describe streams as ASCII **marble diagrams**. A test that checks a 300 ms debounce runs in microseconds and gives the same result every time.

```ts
import { TestScheduler } from 'rxjs/testing';
import { debounceTime } from 'rxjs';

const scheduler = new TestScheduler((actual, expected) => {
  expect(actual).toEqual(expected); // any deep-equality assertion
});

it('debounces', () => {
  scheduler.run(({ cold, expectObservable }) => {
    const input = cold('a-b 5ms c|');
    expectObservable(input.pipe(debounceTime(3))).toBe('-----b 3ms (c|)');
  });
});
```

## Marble syntax

| Symbol | Meaning |
|---|---|
| `-` | one frame of virtual time passes (1 ms in `run` mode) |
| `a`, `b`, … | a value emitted at that frame; mapped through the `values` object if given |
| `\|` | complete |
| `#` | error (the `error` argument sets the error value) |
| `( )` | a group: notifications in the same frame, e.g. `(ab\|)` |
| `^` | subscription point (in hot observables and subscription marbles) |
| `!` | unsubscription point |
| `10ms`, `1s` | time progression, surrounded by spaces |
| space | ignored, used for alignment |

A group takes frames for its characters: in `'(ab)-c'` the group sits at frame 0, but the next `-` is at frame 4, so `c` is at frame 5. Time progression avoids this counting: `'(ab) 3ms c'`.

## The helpers inside `run`

- `cold(marbles, values?, error?)` — a cold Observable; it starts when the code under test subscribes.
- `hot(marbles, values?, error?)` — a hot Observable; `^` marks the moment the test subscribes, values before it are not seen.
- `expectObservable(obs$, subscriptionMarbles?).toBe(marbles, values?, error?)` — asserts what `obs$` emits; the optional second argument (`'^--!'`) controls when the test subscribes and unsubscribes.
- `expectSubscriptions(source.subscriptions).toBe('^--!')` — asserts when the code subscribed to and unsubscribed from a cold or hot source. Essential for testing cancellation (`switchMap`, `takeUntil`).
- `flush()` — runs the scheduled work immediately; `run` flushes automatically at the end.
- `time('---|')` — converts a marble into a number of frames, handy for passing durations.

## Virtual time

Inside `run`, operators that would use `asyncScheduler` (`delay`, `debounceTime`, `interval`, `timer`, `timeout`) are switched to virtual time automatically; you do not pass the scheduler. Outside `run` (the old style) you have to pass `testScheduler` explicitly as the scheduler argument and frames are 10 virtual ms each — prefer `run` mode.

Promises and `setTimeout` called directly are **not** virtualised: code that awaits a real Promise inside a marble test will not behave as the diagram says.

## Testing cancellation

```ts
scheduler.run(({ cold, hot, expectObservable, expectSubscriptions }) => {
  const request = cold('---r|');
  const clicks = hot('-a-b----|');
  const result = clicks.pipe(switchMap(() => request));
  expectObservable(result).toBe('------r-|');
  expectSubscriptions(request.subscriptions).toBe(['-^-!', '---^---!']);
});
```

The first request is unsubscribed at frame 3 when `b` arrives; the second one completes at frame 7.

## What to test this way

Marble tests fit operators and pipelines: custom operators, typeahead logic, retry with backoff, epics in redux-observable. For UI wiring or real I/O, integration tests are more useful.

## Interview questions

- Why use `TestScheduler` instead of real timers?
- What do `^`, `!`, `( )` and `10ms` mean in a marble diagram?
- What is the difference between `cold` and `hot` in a marble test?
- How do you check that `switchMap` unsubscribed from the previous inner Observable?
