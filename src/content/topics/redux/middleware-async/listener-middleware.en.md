## Reacting to actions

Thunks run when you dispatch them. Many workflows are the other way round: **when action X happens, run some logic** — save the draft after an edit, fetch details when an item is selected, track analytics. RTK's **listener middleware** is built for that: a lightweight alternative to sagas and observables that uses plain `async` functions.

```ts
import { createListenerMiddleware, configureStore } from '@reduxjs/toolkit';

const listener = createListenerMiddleware();

listener.startListening({
  actionCreator: todoAdded,
  effect: async (action, listenerApi) => {
    await listenerApi.extra.api.saveTodo(action.payload);
  },
});

const store = configureStore({
  reducer,
  middleware: (getDefault) => getDefault().prepend(listener.middleware),
});
```

## What triggers a listener

`startListening` takes exactly one way to match:

| Option | Matches |
|---|---|
| `actionCreator` | an RTK action creator (`todoAdded`) |
| `type` | an action type string |
| `matcher` | an RTK matcher (`isAnyOf(a, b)`, `fetchUser.fulfilled`) |
| `predicate(action, currentState, previousState)` | arbitrary logic, e.g. "state.filter changed" |

The effect runs **after** the action has reached the reducers, so `getState()` already returns the updated state; `getOriginalState()` returns the state before this action.

## The listener API

| Method | Purpose |
|---|---|
| `dispatch`, `getState`, `getOriginalState`, `extra` | the usual store access and injected dependencies |
| `cancelActiveListeners()` | cancel other running instances of this listener — the basis of debounce and "latest wins" |
| `delay(ms)` | a cancellable sleep; throws if the listener was cancelled |
| `take(predicate, timeout?)` | wait for a future action that matches |
| `condition(predicate, timeout?)` | wait until state satisfies a predicate |
| `fork(executor)` | start a child task that is cancelled with the parent |
| `signal` | an `AbortSignal` to pass to `fetch` |
| `unsubscribe()` / `subscribe()` | stop or resume this listener |

## Debounce in four lines

```ts
listener.startListening({
  actionCreator: draftChanged,
  effect: async (action, api) => {
    api.cancelActiveListeners();   // a newer edit cancels the older pending save
    await api.delay(500);          // throws if cancelled during the wait
    await api.extra.save(api.getState().draft);
  },
});
```

Each edit starts a new effect instance and cancels the previous one; only the instance that survives 500 ms of quiet saves, and it reads the latest state.

## Compared with other tools

| | Thunk | Listener middleware | redux-observable | redux-saga |
|---|---|---|---|---|
| Started by | dispatching a function | a matching action or state change | a matching action in a stream | a matching action |
| Model | async function | async function + cancellation helpers | RxJS operators | generators |
| Debounce / cancel | manual | `cancelActiveListeners` + `delay` | `debounceTime`, `switchMap` | `takeLatest`, `debounce` |
| Size and learning cost | tiny | small, in RTK | needs RxJS | separate library, generators |

The Redux docs recommend thunks for simple async logic and the listener middleware for reactive logic; sagas and observables remain valid when a team already uses them.

## Interview questions

- What problem does the listener middleware solve that thunks do not?
- When does a listener effect run relative to the reducers?
- How do you implement debounce with `cancelActiveListeners` and `delay`?
- Compare the listener middleware with redux-observable.
