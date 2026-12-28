## The Redux style guide

The official style guide sorts its rules by priority. **Priority A** rules are essential — breaking them causes bugs. **Priority B** rules are strongly recommended — they make code easier to read and change. Interviewers often ask for a few rules *with their reasons*.

## Priority A: essential

| Rule | Reason |
|---|---|
| Do not mutate state | mutation breaks change detection, re-renders, selectors and time travel; RTK's immutability check catches it in development |
| Reducers must not have side effects | reducers may be re-run (DevTools replay, tests); side effects belong in thunks, listeners or epics |
| Do not put non-serializable values in state or actions | Promises, functions, class instances, Maps break DevTools, persistence and hydration; RTK warns in development |
| Only one Redux store per app | several stores lose the single source of truth and make cross-feature logic and tooling hard |

## Priority B: strongly recommended

| Rule | Reason |
|---|---|
| Use Redux Toolkit | it removes boilerplate and encodes the other rules (Immer, checks, good defaults) |
| Use Immer for immutable updates | reducers become short and correct |
| Structure files as feature folders with single-file slices | code that changes together lives together |
| Put as much logic as possible in reducers | reducers are pure and testable; components and thunks stay thin |
| Reducers should own the state shape | do not let action payloads blindly overwrite state (`return action.payload` everywhere) |
| Name state slices by the data they hold | `state.todos`, not `state.todosReducer` |
| Model actions as events, not setters | `orderPlaced` handled by `cart` and `orders`, instead of `clearCart` + `addOrder` dispatched together |
| Write meaningful action names | the action log reads as a history of what happened |
| Allow many reducers to respond to the same action | that is what events are for |
| Avoid dispatching many actions in sequence | each dispatch is a separate update and render; one event action is atomic |
| Evaluate where each piece of state should live | form drafts and open/closed flags usually stay local |
| Use React-Redux hooks, call `useSelector` many times | small selections re-render less than one big object |
| Connect more components to read data | list items reading their own data re-render independently |
| Normalise complex nested or relational state | single copy of each entity, keyed lookups |
| Keep state minimal and derive additional values | no stale duplicates |
| Use static typing (TypeScript) with typed hooks | `useAppSelector`, `useAppDispatch` know `RootState` and `AppDispatch` |

## Events instead of setters

```ts
// ❌ setters dispatched by the component, logic lives in the UI
dispatch(cartCleared());
dispatch(orderAdded(order));

// ✅ one event; each slice decides what it means for its state
dispatch(orderPlaced(order));

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: { itemAdded /* … */ },
  extraReducers: (builder) => builder.addCase(orderPlaced, () => initialState),
});
```

With the event, the state update is a single atomic step, DevTools show one meaningful entry, and adding a third reaction (say, `analytics`) does not touch the component.

## Priority C

Recommended but lower-priority rules include: write action types in the `domain/eventName` format, use the Flux Standard Action shape (`type`, `payload`, `meta`, `error`), use action creators, use RTK Query for data fetching, use thunks and listeners for other async logic, read state through selector functions named `selectThing`, and keep form state out of Redux. Redux Toolkit already follows most of them.

## Interview questions

- Name the Priority A rules of the Redux style guide and explain why each exists.
- Why model actions as events rather than setters?
- Why is dispatching several actions in a row discouraged?
- Which state should not go into Redux?
