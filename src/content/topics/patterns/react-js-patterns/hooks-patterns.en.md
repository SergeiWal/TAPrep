## Custom hooks: reusable stateful logic

A custom hook is a function whose name starts with `use` and that calls other hooks. It shares **logic**, not state: every component that calls `useOnlineStatus()` gets its own independent state, exactly as if it had written the code inline.

```jsx
function useOnlineStatus() {
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  return online;
}
```

## Hooks as Observer: subscriptions with cleanup

`useEffect` with a cleanup function is the Observer pattern with a built-in unsubscribe: subscribe when the component appears or a dependency changes, unsubscribe on cleanup. Forgetting the returned cleanup is the classic leak.

For external stores, React 18 added **`useSyncExternalStore(subscribe, getSnapshot)`**, which formalises the contract:

- `subscribe(callback)` registers a listener and **returns an unsubscribe function**;
- `getSnapshot()` returns the current value and must return **the same value (by `Object.is`) if nothing changed** — returning a new object every time causes an infinite re-render loop;
- React calls `getSnapshot` during render and re-renders when a notified snapshot differs.

```js
function createExternalStore(initial) {
  let state = initial;
  const listeners = new Set();
  return {
    getSnapshot: () => state,
    setState(update) {
      const next = typeof update === 'function' ? update(state) : update;
      if (Object.is(next, state)) return;
      state = next;
      listeners.forEach((l) => l());
    },
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
  };
}

const store = createExternalStore({ count: 0 });
const useCount = () => useSyncExternalStore(store.subscribe, () => store.getSnapshot().count);
```

This is how Redux (`useSelector`), Zustand and other stores integrate with concurrent rendering without "tearing" (different components seeing different versions of the state in one render).

## Hooks as Strategy: injecting behaviour

A hook can accept functions that customise its algorithm — the Strategy pattern:

```js
function useSortedList(items, compare = (a, b) => a - b) {
  return useMemo(() => [...items].sort(compare), [items, compare]);
}
// React Query: select is a strategy for shaping data
useQuery({ queryKey: ['todos'], queryFn: fetchTodos, select: (todos) => todos.filter((t) => !t.done) });
```

**Headless hooks** take this further: `useCombobox` (Downshift), TanStack Table's `useReactTable` or React Aria hooks provide state, keyboard handling and accessibility props while you supply all markup — logic and presentation are fully separated.

## Rules of hooks — and why

1. **Call hooks only at the top level** — not inside conditions, loops or nested functions.
2. **Call hooks only from React function components or other custom hooks.**

The reason is implementation: React stores hook state in a list attached to the component's fiber and matches each call **by order**. If a hook is skipped on one render, every following hook reads the wrong slot.

```jsx
if (user) { useEffect(...) }   // breaks the order when user changes
useEffect(() => { if (user) ... }, [user]);   // condition inside the hook instead
```

The `eslint-plugin-react-hooks` rules enforce both rules and check dependency arrays.

## Choosing the right tool

| Need | Pattern |
|---|---|
| Reuse stateful logic | custom hook |
| Subscribe to a browser API or store | `useEffect` with cleanup, or `useSyncExternalStore` |
| Let the caller customise behaviour | pass functions (strategy) into the hook |
| Reuse logic and let the caller own markup | headless hook |
| Share **state** between components | lift state up, context or an external store — not a hook alone |

## Interview questions

- Does a custom hook share state between components? Why not?
- What is the contract of `subscribe` and `getSnapshot` in `useSyncExternalStore`, and why must `getSnapshot` return a stable value?
- Explain the rules of hooks and the implementation reason behind them.
- How do hooks implement the Observer and Strategy patterns?
