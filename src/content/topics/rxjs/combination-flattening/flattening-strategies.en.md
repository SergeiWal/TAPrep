## Choosing a flattening operator

`mergeMap`, `switchMap`, `concatMap` and `exhaustMap` all map each outer value to an inner Observable and flatten. They differ only in what happens when a new outer value arrives while an inner Observable is still running. Pick by asking: **what should happen to the work already in flight?**

| Operator | In-flight work | Use for | Danger |
|---|---|---|---|
| `switchMap` | cancel it, start the new one | reads where only the latest matters: search, route params, "load details of selected item" | cancelling a write can leave the server in an unknown state |
| `concatMap` | let it finish, queue the new one | ordered writes: saving edits, a sequence of commands | a slow or endless inner blocks the queue; the queue grows |
| `mergeMap` | run both in parallel | independent work: uploading files, logging, fire-and-forget | no ordering; unbounded parallelism unless `concurrent` is set |
| `exhaustMap` | keep it, ignore the new one | actions that must not repeat while running: login, "submit", refresh button | values arriving during work are lost, not queued |

## Marble comparison

Outer values `a` and `b` arrive 2 frames apart; each inner emits once after 3 frames:

```
outer:      a-b-------|
inner(x):   ---x|

mergeMap:   ---A-B----|     both run, results interleave by time
concatMap:  ---A---B--|     b waits until a's inner completes
switchMap:  -----B----|     a's inner is cancelled when b arrives
exhaustMap: ---A------|     b is ignored while a is running
```

## Typical code

```ts
import { switchMap, concatMap, exhaustMap, mergeMap, debounceTime, distinctUntilChanged } from 'rxjs';

// Typeahead: only the latest query matters
const results$ = query$.pipe(
  debounceTime(300),
  distinctUntilChanged(),
  switchMap((q) => api.search(q)),
);

// Auto-save: every change must reach the server, in order
const saved$ = changes$.pipe(concatMap((draft) => api.save(draft)));

// Login button: ignore double clicks while the request runs
const session$ = loginClicks$.pipe(exhaustMap(() => api.login(credentials)));

// Upload up to three files at a time
const uploaded$ = files$.pipe(mergeMap((file) => api.upload(file), 3));
```

## Why `switchMap` for writes is risky

`switchMap` unsubscribes from the previous inner Observable. For an HTTP request that usually means aborting it — but the server may already have processed it. If two "save" requests race and the first is aborted on the client, you do not know whether it was applied. Use `concatMap` (ordered) or `mergeMap` (independent) for writes, and `switchMap` for reads.

## `mergeMap` with a concurrency limit

`mergeMap(project, concurrent)` subscribes to at most `concurrent` inner Observables at once and buffers the rest. `concatMap(fn)` is exactly `mergeMap(fn, 1)`.

## Index and errors

The projection receives `(value, index)`. As with every flattening operator, an error in an inner Observable errors the output — handle it inside the projection with `catchError` when the outer stream must survive.

## Interview questions

- Which operator do you use for a typeahead, an ordered auto-save, a login button and parallel uploads, and why?
- Why is `switchMap` a bad choice for POST requests?
- How is `concatMap` related to `mergeMap`?
- What happens to an outer value that arrives during an active `exhaustMap` inner?
