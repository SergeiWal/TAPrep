## Actions in, actions out

redux-observable is a middleware that runs **epics**. An epic is a function that receives the stream of all actions and returns a stream of new actions:

```ts
import { ofType } from 'redux-observable';
import { map, delay } from 'rxjs';

const pingEpic = (action$) =>
  action$.pipe(
    ofType('ping'),
    delay(1000),
    map(() => ({ type: 'pong' })),
  );
```

Every action emitted by an epic is dispatched to the store. The full signature is `(action$, state$, dependencies) => Observable<Action>`. Epics run **after** the reducers: when an epic sees an action, the reducers have already processed it, so `state$.value` already reflects it. An epic cannot swallow or stop an action — that is what makes them "actions in, actions out" side-effect handlers rather than interceptors.

## Setting up

```ts
import { configureStore } from '@reduxjs/toolkit';
import { createEpicMiddleware, combineEpics } from 'redux-observable';

const epicMiddleware = createEpicMiddleware({ dependencies: { api } });

const store = configureStore({
  reducer,
  middleware: (getDefault) => getDefault().concat(epicMiddleware),
});

epicMiddleware.run(combineEpics(pingEpic, fetchUserEpic, saveDraftEpic)); // after the store exists
```

`combineEpics` merges several epics into one root epic. `run` must be called **after** the store is created; epics added later (code splitting) can be injected through a `BehaviorSubject` of epics and `mergeMap`.

## `ofType` and the infinite loop

`ofType('a', 'b')` filters by `action.type`; with RTK action creators use `filter(todoAdded.match)` or `ofType(todoAdded.type)`. An epic that emits the type it listens to without a condition creates an infinite loop:

```ts
// ❌ every 'refresh' produces another 'refresh'
const bad = (action$) => action$.pipe(ofType('refresh'), map(() => ({ type: 'refresh' })));
```

## Reading state: `state$`

`state$` is a `StateObservable`: it emits the new state whenever it changes (not on every action) and exposes the current state synchronously as `state$.value`.

```ts
const saveDraftEpic = (action$, state$, { api }) =>
  action$.pipe(
    ofType('draft/saveRequested'),
    switchMap(() =>
      api.saveDraft(state$.value.draft).pipe(map((saved) => ({ type: 'draft/saved', payload: saved }))),
    ),
  );
```

Use `state$.value` to read the state at the moment the action is handled; use `withLatestFrom(state$)` when you want the state as part of the stream, or `state$.pipe(map(selectX), distinctUntilChanged())` to react to **state changes** rather than to actions.

## Dependencies

The third argument comes from `createEpicMiddleware({ dependencies })`. Injecting the API client, `fetch`, `localStorage` or a scheduler — instead of importing them — lets tests pass fakes that return controlled Observables. It is the same idea as the thunk extra argument.

## Epics compared

| | Thunk | Listener middleware | Epic |
|---|---|---|---|
| Triggered by | dispatching a function | a matching action / state change | a matching action in a stream |
| Language | async/await | async/await + helpers | RxJS operators |
| Cancellation, debounce, races | manual | `cancelActiveListeners`, `delay`, `take` | `switchMap`, `debounceTime`, `takeUntil`, `race` |
| Best for | simple request flows | reactive logic without RxJS | complex async flows, teams fluent in RxJS |

## Interview questions

- What is the signature of an epic, and when does it see an action relative to the reducers?
- Why must `epicMiddleware.run` be called after the store is created?
- How do you create an infinite loop with an epic, and how do you avoid it?
- What are epic dependencies for?
