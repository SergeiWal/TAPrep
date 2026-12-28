## Cancellation comes from operators

Epics are RxJS pipelines, so cancelling work is a matter of choosing the right operator — there is no special API.

```ts
const fetchUserEpic = (action$, state$, { api }) =>
  action$.pipe(
    ofType('users/fetchRequested'),
    switchMap(({ payload: id }) =>
      api.getUser(id).pipe(
        map((user) => ({ type: 'users/fetchSucceeded', payload: user })),
        takeUntil(action$.pipe(ofType('users/fetchCancelled'))),
        catchError((error) => of({ type: 'users/fetchFailed', payload: error.message })),
      ),
    ),
  );
```

| Need | Operator |
|---|---|
| A new request replaces the old one (search, select item) | `switchMap` — unsubscribes the previous inner Observable; with `ajax` the HTTP request is aborted |
| Cancel on a specific action (a "Cancel" button, route leave) | `takeUntil(action$.pipe(ofType('cancel')))` inside the inner Observable |
| Ignore triggers while busy (submit button) | `exhaustMap` |
| Keep order (sequential saves) | `concatMap` |
| Wait for a pause in a stream of actions | `debounceTime` before `switchMap` |
| First of several outcomes wins (response vs timeout vs cancel) | `race` |

`takeUntil` belongs **inside** the projection: placed on the outer stream it would complete the whole epic after the first cancellation, and the epic would never react again.

## Errors kill epics

An epic is a long-lived stream. If an error reaches its outer level, the epic's Observable errors and stops — it will not react to any future action. Because `combineEpics` merges epics, the error also tears down the **root epic**, so every other epic stops too, and the app silently loses its side effects.

The rule is the same as in plain RxJS: catch errors **inside** the inner Observable and turn them into actions.

```ts
// ❌ the first failed request ends the epic
action$.pipe(ofType('load'), switchMap(() => api.load()), map(loaded), catchError(() => of(failed())));

// ✅ only that request fails; the epic keeps listening
action$.pipe(
  ofType('load'),
  switchMap(() => api.load().pipe(map(loaded), catchError((e) => of(failed(e))))),
);
```

Note that `catchError` returning an Observable completes the inner stream — fine, because the outer `action$` is still alive.

## A safety net in the root epic

The redux-observable docs show a global error handler that logs and resubscribes an epic that died:

```ts
const rootEpic = (action$, state$, deps) =>
  combineEpics(...epics)(action$, state$, deps).pipe(
    catchError((error, source) => {
      console.error(error);
      return source; // resubscribe
    }),
  );
```

Resubscribing restarts all epics, losing in-flight work, so it is a last line of defence, not a replacement for local `catchError`.

## Debouncing actions

```ts
const searchEpic = (action$, state$, { api }) =>
  action$.pipe(
    ofType('search/queryChanged'),
    debounceTime(300),
    map((action) => action.payload.trim()),
    filter((query) => query.length > 1),
    distinctUntilChanged(),
    switchMap((query) =>
      api.search(query).pipe(
        map((results) => ({ type: 'search/resultsReceived', payload: results })),
        catchError(() => of({ type: 'search/failed' })),
      ),
    ),
  );
```

This is the typeahead pipeline from RxJS, driven by actions instead of DOM events — and testable with marbles.

## Interview questions

- How do you cancel an in-flight request in an epic when the user presses "Cancel"?
- Why must `takeUntil` and `catchError` be inside the inner Observable?
- What happens to other epics when one epic errors without `catchError`?
- When would you use `exhaustMap` in an epic?
