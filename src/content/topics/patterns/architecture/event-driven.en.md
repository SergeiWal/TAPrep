## Events vs commands

An **event** states a fact that already happened: `OrderPlaced`, `UserLoggedIn`, `CartItemRemoved`. The producer does not know or care who reacts. A **command** asks someone to do something: `PlaceOrder`, `SendEmail`; it has one intended handler and can be refused. The distinction drives the design: events are named in the past tense, can have zero or many listeners, and cannot be "rejected" — they are history.

Event-driven architecture structures a system so that components communicate mainly by **publishing and reacting to events** instead of calling each other directly. That lowers coupling: the checkout module publishes `OrderPlaced`, and analytics, the mini-cart and the recommendations widget subscribe without checkout knowing they exist.

## Fowler's four meanings

Martin Fowler's article "What do you mean by Event-Driven?" warns that the term hides four different patterns:

| Pattern | Idea | Trade-off |
|---|---|---|
| **Event Notification** | send a small event ("order 42 placed"); listeners fetch what they need | very low coupling; the overall flow becomes hard to see |
| **Event-Carried State Transfer** | the event carries the data listeners need, so they keep a local copy | listeners work offline from the source; data is duplicated and eventually consistent |
| **Event Sourcing** | store every change as an event; current state = replay of the log | full history, audit, time travel; schema evolution and replay cost |
| **CQRS** | separate models for writing (commands) and reading (queries) | read models optimised per screen; more moving parts |

Redux is close to event sourcing in miniature: the state is a fold (reduce) over the sequence of actions, and DevTools can replay them. Redux's style guide recommends modelling actions as events ("`todo/added`") rather than setters ("`setTodos`").

## On the frontend

- **DOM events and custom events**: `element.dispatchEvent(new CustomEvent('cart:updated', { detail }))`.
- **An event bus** between independent widgets or micro-frontends (a typed emitter, `BroadcastChannel` between tabs, `postMessage` between iframes).
- **Server events into the store**: WebSocket or SSE messages translated into Redux actions; epics or sagas react to them.
- **Analytics**: features publish domain events; one subscriber maps them to the analytics vendor.

```js
// a typed event bus
const bus = createEmitter();
bus.on('order:placed', ({ id, total }) => analytics.track('purchase', { id, total }));
bus.on('order:placed', () => miniCart.clear());

// checkout knows nothing about its listeners
bus.emit('order:placed', { id: 42, total: 99 });
```

## Pitfalls

- **Implicit flow.** "What happens when an order is placed?" can only be answered by searching for subscribers. Document events as a contract and keep the list discoverable.
- **Ordering.** Listeners run in subscription order on one emitter, but across WebSocket messages, tabs or services order is not guaranteed; use versions or sequence numbers and ignore stale events.
- **Event storms and loops.** A listener that emits an event that triggers itself.
- **Leaks.** Every `on` needs an `off`; in React subscribe in `useEffect` and return the cleanup.
- **Eventual consistency.** With state transfer, different parts of the UI can briefly disagree.
- **Overuse.** Replacing every direct function call with an event turns a simple call stack into a scavenger hunt. Use events across module boundaries, plain calls inside a module.

## Interview questions

- What is the difference between an event and a command? How should each be named?
- Name Fowler's four patterns hidden behind "event-driven" and their trade-offs.
- Why is Redux sometimes compared to event sourcing?
- What problems does an event bus bring to a frontend application, and how do you mitigate them?
