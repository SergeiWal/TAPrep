## The problem: state outside React

Some state lives outside React: a Redux or Zustand store, browser APIs (`navigator.onLine`, `matchMedia`), a WebSocket cache. A component must read it during render and re-render when it changes. The naive approach — copy it into state in an effect — renders once with stale data, and in concurrent rendering it can cause **tearing**.

## What tearing is

In concurrent rendering React may pause in the middle of rendering a tree and let the browser and other code run. If an external store changes during the pause, components rendered before the pause saw the old value and components rendered after it see the new one. The committed UI shows two different versions of the same data at once. React's own state never tears, because updates are queued and applied consistently to one render; an external mutable store has no such protection.

## useSyncExternalStore

```js
const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot?);
```

- `subscribe(callback)` — subscribes to the store, calls `callback` on changes, returns an unsubscribe function;
- `getSnapshot()` — returns the current value; React calls it during render and compares results with `Object.is`;
- `getServerSnapshot()` — the value used during server rendering and hydration.

```jsx
function subscribe(callback) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}

function useOnlineStatus() {
  return useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
}
```

React prevents tearing by checking the snapshot again before committing; if it changed during a concurrent render, React re-renders **synchronously** with the new value. That is why updates from an external store cannot be marked as non-blocking transitions.

## getSnapshot must be cached

`getSnapshot` must return the same value when the store has not changed. If it builds a new object on every call, `Object.is` is always false and React reports an infinite loop ("The result of getSnapshot should be cached").

```js
// ❌ new object every call
const getSnapshot = () => ({ todos: store.todos, filter: store.filter });
// ✅ return an existing immutable value
const getSnapshot = () => store.state;
```

`subscribe` should also be stable (declared outside the component or memoized), otherwise React resubscribes on every render.

## Selectors

Libraries build selectors on top: a component subscribes to the whole store but re-renders only when **its slice** changes.

```js
function useStore(store, selector) {
  return useSyncExternalStore(store.subscribe, () => selector(store.getState()));
}
const count = useStore(store, (s) => s.count);
```

This works when the selector returns a primitive or an already existing object. For derived objects, libraries use `useSyncExternalStoreWithSelector` with an equality function (React Redux's `useSelector` is built on it), which memoizes the selected value.

| Approach | Stale render | Tearing-safe | Fine-grained updates |
|---|---|---|---|
| Copy to state in `useEffect` | Yes (first render) | No | Manual |
| Context with the store value | No | Yes | No (all consumers) |
| `useSyncExternalStore` + selector | No | Yes | Yes |

## A minimal store

```js
function createStore(reducer, initial) {
  let state = initial;
  const listeners = new Set();
  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    dispatch(action) {
      state = reducer(state, action);
      listeners.forEach((l) => l());
    },
  };
}
```

## Interview questions

- What is tearing, and why can it happen only with external stores?
- What are the three arguments of `useSyncExternalStore`?
- Why must `getSnapshot` return a cached value?
- How do selector-based hooks avoid re-rendering every subscriber?
- Why are external store updates always synchronous?
