## An epic is a function of Observables

Because an epic is `(action$, state$, dependencies) => Observable`, testing it needs no store: build the inputs, call the function, assert on the output. Three approaches cover most needs.

## 1. Marble tests with `TestScheduler`

Marble tests give exact control over timing — essential for debounce, cancellation and races.

```ts
import { TestScheduler } from 'rxjs/testing';
import { StateObservable } from 'redux-observable';
import { Subject } from 'rxjs';

const scheduler = new TestScheduler((actual, expected) => expect(actual).toEqual(expected));

test('fetchUserEpic cancels on fetchCancelled', () => {
  scheduler.run(({ hot, cold, expectObservable }) => {
    const action$ = hot('-a--c', {
      a: { type: 'users/fetchRequested', payload: '1' },
      c: { type: 'users/fetchCancelled' },
    });
    const state$ = new StateObservable(new Subject(), {});
    const api = { getUser: () => cold('-----u', { u: { id: '1' } }) };

    expectObservable(fetchUserEpic(action$, state$, { api })).toBe('');
  });
});
```

- **`action$` is `hot`**: actions are events that happen whether or not the epic listens.
- **Dependencies return `cold`** Observables: each call starts its own timeline at the moment the epic subscribes, so `cold('---r')` means "the response arrives 3 frames after the request".
- **`state$`** is a `new StateObservable(stateSubject, initialState)`; push new states through the Subject if the epic reacts to state changes.
- `debounceTime`, `delay` and `timer` inside `run` use virtual time automatically.

## 2. Subscribing and collecting

For epics without timing logic, plain Observables are enough:

```ts
const action$ = of({ type: 'draft/saveRequested' });
const state$ = new StateObservable(new Subject(), { draft: 'hello' });
const api = { saveDraft: (text) => of({ id: 1, text }) };

const actions = [];
saveDraftEpic(action$, state$, { api }).subscribe((a) => actions.push(a));
expect(actions).toEqual([{ type: 'draft/saved', payload: { id: 1, text: 'hello' } }]);
```

`toArray()` with `lastValueFrom` works when `action$` completes; with `of`, it does.

## 3. Integration through a real store

The Redux testing guidance prefers tests that exercise the real wiring. Create the store with the epic middleware and fake dependencies, dispatch, and assert on the **state**:

```ts
const epicMiddleware = createEpicMiddleware({ dependencies: { api: fakeApi } });
const store = configureStore({ reducer, middleware: (g) => g().concat(epicMiddleware) });
epicMiddleware.run(rootEpic);

store.dispatch({ type: 'users/fetchRequested', payload: '1' });
await sleep(0);
expect(store.getState().users.entity).toEqual({ id: '1' });
```

This catches mistakes the unit tests cannot: wrong action types between epics and reducers, a missing `run`, an epic that died.

## What to assert

| Assert | Why |
|---|---|
| the actions the epic emits, with payloads | that is the epic's contract |
| when they are emitted (marbles) | debounce, delays, cancellation |
| the calls to dependencies (`fn()` mocks) | that requests are sent, not duplicated, cancelled |
| subscriptions to dependency Observables (`expectSubscriptions`) | that cancellation really unsubscribed |

Avoid asserting which operators the epic uses: that is an implementation detail; the observable behaviour is what matters.

## Interview questions

- Why is `action$` hot and the API response cold in a marble test of an epic?
- How do you provide `state$` to an epic under test?
- How do you test that a request was cancelled?
- When is an integration test with a real store more useful than a marble test?
