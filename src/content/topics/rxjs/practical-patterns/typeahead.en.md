## The problem

A search box that queries the server as the user types is the classic RxJS exercise because it combines five concerns that are painful with callbacks:

1. do not send a request on every keystroke;
2. ignore queries that are too short;
3. do not repeat a request for the same text;
4. show only the response to the **latest** query, even if an older one arrives later;
5. keep working after a failed request.

## The pipeline

```ts
import { fromEvent, map, debounceTime, filter, distinctUntilChanged, switchMap, catchError, of } from 'rxjs';

const results$ = fromEvent<InputEvent>(input, 'input').pipe(
  map((e) => (e.target as HTMLInputElement).value.trim()),
  debounceTime(300),
  filter((q) => q.length >= 2),
  distinctUntilChanged(),
  switchMap((q) =>
    api.search(q).pipe(
      catchError(() => of([])),
    ),
  ),
);
```

| Step | Concern it solves |
|---|---|
| `map(trim)` | normalise input so `"ab "` and `"ab"` are the same query |
| `debounceTime(300)` | wait until the user pauses |
| `filter(length >= 2)` | skip too-short queries |
| `distinctUntilChanged()` | skip a query equal to the previous one (typing and deleting a character) |
| `switchMap` | cancel the previous request when a new query arrives — no race conditions |
| `catchError` **inside** | replace a failed request with an empty result without ending the stream |

## Order matters

- `debounceTime` before `distinctUntilChanged`: otherwise intermediate values reset the comparison, and "abc" → "abcd" → "abc" within the debounce window would trigger a request for the same "abc".
- `filter` before `distinctUntilChanged`: then clearing the input and typing the same query again does not count as a change — whether that is desired is a product decision. Swap them if a re-entered query must refetch.
- `catchError` inside `switchMap`: outside it, the first failure replaces the whole stream with `of([])`, which completes, and the search box goes dead.

## Marble walkthrough

With `debounceTime(3)`, minimum length 2 and a search that answers after 2 frames:

```
input:      ab-----c---c------|    a = "a", b = "ab", c = "abc"
debounced:  ----b-----c---c---|
distinct:   ----b-----c-------|    the repeated "abc" is dropped
result:     ------x-----y-----|    each search answers 2 frames later
```

The second "abc" never reaches the server because `distinctUntilChanged` drops it. A query sent while an older one is still pending unsubscribes the older one — with `ajax` or a fetch wrapper with `AbortController`, the HTTP request is aborted.

## Extras in real apps

- `startWith('')` or an initial `of([])` to render an empty state.
- `tap(() => loading = true)` before `switchMap`, `finalize`/`tap` inside it to reset loading.
- `share()` the results if several parts of the UI read them.
- `retry({ count: 2, delay: 500 })` inside the projection, before `catchError`, for flaky networks.
- Accept a scheduler parameter in the function that builds the pipeline (or rely on `TestScheduler.run`) so it can be marble-tested.

## Interview questions

- Walk through a typeahead pipeline and explain each operator.
- Why `switchMap` and not `mergeMap` here?
- Why must `catchError` be inside the projection?
- What changes if `distinctUntilChanged` comes before `debounceTime`?
