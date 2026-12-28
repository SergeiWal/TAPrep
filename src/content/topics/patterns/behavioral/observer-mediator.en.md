## Observer

Observer defines a subscription mechanism: a **subject** (publisher) keeps a list of **subscribers** and notifies them when its state changes. Subscribers can join and leave at runtime, and the subject knows them only through a small interface (`update(data)`).

```ts
interface Subscriber<T> { update(value: T): void; }

class PriceTicker<T> {
  private subscribers = new Set<Subscriber<T>>();
  subscribe(s: Subscriber<T>) { this.subscribers.add(s); }
  unsubscribe(s: Subscriber<T>) { this.subscribers.delete(s); }
  protected notify(value: T) { this.subscribers.forEach((s) => s.update(value)); }
}
```

## Observer in JavaScript

Subscribers are just callbacks, and `subscribe` returns an **unsubscribe function** — the idiom used by Redux (`store.subscribe`), RxJS (`subscription.unsubscribe()`), `useSyncExternalStore` and most event libraries:

```js
function createEmitter() {
  const listeners = new Map(); // event -> Set of callbacks
  return {
    on(event, cb) {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event).add(cb);
      return () => listeners.get(event)?.delete(cb);
    },
    emit(event, payload) {
      [...(listeners.get(event) ?? [])].forEach((cb) => cb(payload)); // copy: safe if a cb unsubscribes
    },
  };
}
```

Copying the listener list before iterating matters: a callback that unsubscribes itself (or another listener) during `emit` would otherwise change the collection mid-loop.

The DOM is the observer pattern everywhere: `addEventListener` / `removeEventListener`. RxJS Observables are observers with superpowers: a *stream* of values with completion, errors and operators.

**Memory leaks** are the classic pitfall. A component that subscribes in `useEffect` but forgets to return the cleanup keeps its closure (and the whole component tree it references) alive, and receives updates after unmount:

```js
useEffect(() => store.subscribe(onChange), [store]); // the returned unsubscribe is the cleanup
```

## Mediator

Mediator reduces chaotic dependencies between objects: components stop talking to each other directly and **communicate only through a mediator**. Refactoring.guru's example is a dialog where a checkbox, text fields and a button would otherwise reference each other; with a mediator each component just notifies the dialog, and the dialog decides what changes.

```js
function createCheckoutForm() {
  const state = { delivery: 'courier', address: '', canSubmit: false };
  const listeners = new Set();
  const recompute = () => {
    state.canSubmit = state.delivery === 'pickup' || state.address.trim() !== '';
    listeners.forEach((l) => l(state));
  };
  return {
    notify(sender, value) {        // components report; the mediator coordinates
      if (sender === 'delivery') state.delivery = value;
      if (sender === 'address') state.address = value;
      recompute();
    },
    subscribe: (l) => (listeners.add(l), () => listeners.delete(l)),
  };
}
```

A Redux store is a mediator for the UI: components dispatch actions and read selected state; they never call each other. A React parent that lifts state up is a small mediator for its children. A global event bus between micro-frontends is a mediator too.

## Observer vs Pub/Sub vs Mediator

| | Observer | Pub/Sub | Mediator |
|---|---|---|---|
| Who knows whom | subject holds subscribers directly | publishers and subscribers know only a channel/broker | colleagues know the mediator; mediator knows colleagues |
| Logic in the middle | none | routing by topic | coordination rules |
| Example | `element.addEventListener` | event bus with topics, `postMessage` channels | form controller, Redux store, chat room |

Pitfalls: implicit flow (who reacts to this event?), ordering assumptions between subscribers, and a mediator that grows into a god object.

## Interview questions

- Implement a minimal event emitter with `on`, `off` and `emit`. Why copy the listeners before emitting?
- How do forgotten subscriptions cause memory leaks in React, and how does `useEffect` cleanup fix them?
- What is the difference between Observer and Publish/Subscribe?
- Why can a Redux store be seen as a mediator?
