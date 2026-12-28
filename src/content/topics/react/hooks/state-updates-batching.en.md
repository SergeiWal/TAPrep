## setState queues an update

Calling a state setter does not change the variable you read in this render. It creates an update object and appends it to the hook's queue, then schedules a render of the root with the update's lane.

```js
// conceptually
function dispatchSetState(fiber, queue, action) {
  const update = { lane: requestUpdateLane(fiber), action, next: null };
  enqueueUpdate(queue, update);       // circular linked list
  scheduleUpdateOnFiber(root, fiber, update.lane);
}
```

On the next render `updateReducer` walks the queue starting from the base state and applies each action in order: a value replaces the state, a function receives the previous result.

```jsx
setCount(count + 1);       // action = 1 (count is 0 in this render)
setCount((c) => c + 1);    // action = c => c + 1
setCount((c) => c + 1);
// next render: 0 → 1 → 2 → 3
```

| Form | Reads | Use when |
|---|---|---|
| `setX(value)` | The value captured in this render | The new state does not depend on the old one |
| `setX(prev => next)` | The latest queued result | Several updates in a row, or in async callbacks |

## Eager bailout

If the queue is empty and the new value is `Object.is`-equal to the current state, `dispatchSetState` may compute the result eagerly and skip scheduling a render. Even when React does schedule it, rendering with an equal state bails out before rendering children. That is why setting the same object does nothing — and why mutating state and passing the same reference is a bug.

## Batching

React groups several state updates into one render. Since React 18 with `createRoot`, batching is **automatic everywhere**: in event handlers, promises, `setTimeout`, native event listeners.

```js
setTimeout(() => {
  setCount((c) => c + 1);
  setFlag((f) => !f);
  // React 17: two renders; React 18+: one render
}, 0);
```

Batching works because `setState` only schedules: the render runs later as one task (a microtask for sync-lane updates, a Scheduler task otherwise), by which time all updates from the same tick are queued. Updates with different lanes may still render separately — a transition update waits while an urgent one is rendered first.

## Opting out with flushSync

`flushSync` from `react-dom` forces React to render and commit the updates inside the callback synchronously:

```js
import { flushSync } from 'react-dom';

flushSync(() => setItems([...items, item]));
listRef.current.lastChild.scrollIntoView(); // the DOM already contains the item
```

It is a performance escape hatch for code that must read the DOM immediately; overuse removes the benefits of batching.

## Reading state after setting it

Because state is a snapshot, `console.log(count)` right after `setCount` prints the old value. Either compute the next value in a variable and use it, or read it in the next render. In async code, a closure created by an old render keeps old values — use the updater form or a ref when you need the latest value.

## useReducer uses the same queue

`useState` is implemented as `useReducer` with a built-in `basicStateReducer(state, action)` that calls `action(state)` for functions and returns `action` otherwise. A reducer receives the same queue semantics.

## Interview questions

- What happens when you call `setState`, and when does the variable change?
- Why do three `setCount(count + 1)` calls give `+1`, and three updater calls give `+3`?
- What changed about batching in React 18?
- When would you use `flushSync`, and what does it cost?
- Why does setting state to the same value not cause a re-render?
