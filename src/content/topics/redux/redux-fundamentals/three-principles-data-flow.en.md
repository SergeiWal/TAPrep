## What Redux is

Redux is a pattern and a small library for managing **global application state** with predictable updates. All state lives in one object inside a **store**; the only way to change it is to **dispatch an action** — a plain object that describes what happened — and the new state is computed by a pure function called a **reducer**.

```ts
const action = { type: 'todos/todoAdded', payload: { id: 1, text: 'Buy milk' } };
store.dispatch(action);
```

## The three principles

| Principle | Meaning | What it gives you |
|---|---|---|
| Single source of truth | the whole global state is one object tree in one store | easy inspection, serialization, hydration from the server |
| State is read-only | the only way to change state is to dispatch an action | changes are centralised, ordered and observable |
| Changes are made with pure functions | reducers compute `(state, action) => newState` without side effects | predictability, testing, time-travel debugging |

"Read-only" does not mean JavaScript forbids mutation — it means your code never mutates; it describes an intention, and the store applies it.

## One-way data flow

```
 UI event ──► dispatch(action) ──► reducer(state, action) ──► new state
    ▲                                                            │
    └────────────── subscribers re-render with new state ◄───────┘
```

1. The store is created with a root reducer, which computes the initial state.
2. The UI renders from the current state and subscribes to updates.
3. Something happens (a click, a response); the code dispatches an action.
4. The store calls the reducer with the previous state and the action and saves the result.
5. The store notifies subscribers; each UI part checks whether the data it needs changed and re-renders.

Data always travels in one direction, so for any state you can answer "how did we get here?" by replaying the actions.

## Actions are events, not setters

The Redux style guide recommends modelling actions as **events that happened** (`todos/todoAdded`, `checkout/orderPlaced`) rather than commands to set a field (`SET_TODOS`, `SET_LOADING`). An event can be handled by several slice reducers, the action log reads like a story, and the logic of "what changes" stays in reducers instead of components.

The `type` string is conventionally `domain/eventName`. The payload should contain the minimal information needed to describe what happened.

## When Redux is worth it

Redux pays off when:

- a lot of state is needed in many places of the app;
- the state is updated frequently and by many sources;
- the update logic is complex;
- several people work on the code base and need a predictable structure;
- you want to see how state changed over time (DevTools).

It is overkill for a small app with mostly local UI state, for server data alone (a data-fetching library or RTK Query fits better), or for state that belongs to one component. Not everything must go into the store: form drafts and open/closed toggles usually stay local.

## Interview questions

- Name the three principles of Redux and what each one gives you.
- Walk through the data flow from a click to a re-render.
- Why should actions describe events instead of setting fields?
- When would you choose not to use Redux?
