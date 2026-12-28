## Why Flux appeared

Facebook introduced Flux in 2014 after their chat notification counter kept showing wrong numbers: several models and views updated each other through two-way bindings, and a change could cascade unpredictably. Their answer was to make data flow **in one direction only**.

## The Flux cycle

```
Action → Dispatcher → Store(s) → View → (user event) → Action …
```

- **Action** — a plain object describing what happened: `{ type: 'message/received', payload }`.
- **Dispatcher** — a single hub that sends every action to every store, one action at a time (no cascading dispatches mid-update).
- **Store** — holds state and the logic to update it in response to actions; emits a change event.
- **View** — subscribes to stores, renders their state, and turns user input into new actions.

Views never mutate stores directly, and stores never call views. Every change enters through the same door, so you can log, replay and reason about it.

## Redux: Flux with a single store and pure reducers

Redux keeps the idea and simplifies it into three principles:

1. **Single source of truth** — the whole app state lives in one store.
2. **State is read-only** — the only way to change it is to dispatch an action.
3. **Changes are made with pure functions** — reducers `(state, action) => newState`.

```js
function createStore(reducer, initialState) {
  let state = initialState;
  const listeners = new Set();
  return {
    getState: () => state,
    dispatch(action) {
      state = reducer(state, action);
      listeners.forEach((l) => l());
      return action;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
```

There is no separate dispatcher: the store's `dispatch` plays that role, and reducer composition (`combineReducers`) replaces multiple stores. Side effects move to middleware (thunks, sagas, epics), so reducers stay pure.

## What one-way flow buys you

| Benefit | Why |
|---|---|
| Predictability | state changes only through actions processed by pure reducers |
| Debugging | every change is an action you can log; Redux DevTools shows the sequence |
| Time travel | replaying actions from the initial state reproduces any moment |
| Testing | reducers and selectors are pure functions |
| Collaboration | features add actions and reducers without touching others' views |

The price: boilerplate (actions, reducers, selectors) and indirection for simple local state. Redux Toolkit reduces the boilerplate; for local UI state `useState` is usually enough.

## "Data down, events up" in React

React itself is unidirectional at the component level: **props flow down** from parent to child, **events flow up** through callbacks. A child never changes a parent's state directly — it calls `onChange`, and the parent decides.

```jsx
function Parent() {
  const [value, setValue] = useState('');
  return <SearchInput value={value} onChange={setValue} />;   // data down, events up
}
```

`useReducer` is Flux in miniature inside a component: `dispatch(action)` → reducer → new state → render.

## Two-way binding vs one-way flow

| | Two-way binding (classic MVVM) | One-way flow (Flux) |
|---|---|---|
| How the view updates state | directly via binding | by dispatching an action / calling a callback |
| Who can change state | any bound view | only reducers / the owner |
| Tracing a change | hard in large graphs | follow the action log |
| Boilerplate | low | higher |

Modern frameworks blur the line: Vue's `v-model` and Angular's `[(ngModel)]` are sugar over "value down, event up", and signals-based libraries track dependencies but still recommend a single owner for each piece of state.

## Interview questions

- Describe the Flux cycle and the role of the dispatcher.
- What are the three principles of Redux?
- Why are one-way data flow apps easier to debug than two-way binding apps?
- How does "data down, events up" in React relate to Flux?
