## What an effect is for

An effect synchronises a component with an **external system** — a subscription, a timer, a non-React widget, a network connection, the document title. It runs after React commits, so the DOM is up to date, and it can return a cleanup function that undoes what the setup did.

```jsx
function ChatRoom({ roomId }) {
  useEffect(() => {
    const connection = createConnection(roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);
}
```

## Dependencies decide when it re-runs

React compares each dependency with the previous render using `Object.is`:

| Deps | Setup runs |
|---|---|
| omitted | After every commit of this component |
| `[]` | Once after mount (plus the StrictMode dev re-run) |
| `[a, b]` | After mount and after any commit where `a` or `b` changed |

When deps change, React first runs the **previous** cleanup (with the old values captured in its closure) and then the new setup. On unmount it runs the last cleanup. Objects and functions created during render are new every time, so putting them in deps re-runs the effect on every render — move them inside the effect or stabilise them.

## Three effect hooks, three moments

| Hook | When setup runs | Blocks paint | Typical use |
|---|---|---|---|
| `useInsertionEffect` | During the commit's mutation phase, before layout effects | Yes | CSS-in-JS libraries injecting `<style>` before anyone reads layout |
| `useLayoutEffect` | After DOM mutations, before the browser paints | Yes | Measuring layout, positioning tooltips, synchronous DOM fixes |
| `useEffect` | After paint, as a separate task (sync for discrete input updates) | No | Subscriptions, fetching, logging, everything else |

`useInsertionEffect` cannot update state and has no access to refs. `useLayoutEffect` that sets state causes a synchronous re-render before paint — correct for avoiding flicker, expensive if overused. Neither runs during server rendering.

## Cleanup order

Within a commit, React runs all cleanups of changed effects before any new setups of the same kind, children before parents. For layout effects that happens in the mutation and layout sub-phases; for passive effects in `flushPassiveEffects`.

## StrictMode: setup → cleanup → setup

In development, `<StrictMode>` mounts every component, immediately simulates an unmount and mounts it again. Each effect runs setup, cleanup, setup. If the UI breaks, the cleanup is missing or incomplete. The answer is never "use a ref to run it once"; it is "write a cleanup that undoes the setup".

```jsx
useEffect(() => {
  let ignore = false;
  fetchUser(id).then((user) => { if (!ignore) setUser(user); });
  return () => { ignore = true; }; // prevents a stale response from winning
}, [id]);
```

## You might not need an effect

Effects are an escape hatch. Common misuses and their replacements:

- deriving data from props or state → compute it during render (with `useMemo` if expensive);
- resetting state when a prop changes → pass a `key`;
- reacting to a user action → do it in the event handler;
- notifying a parent about a state change → call its callback in the same handler;
- subscribing to an external store → `useSyncExternalStore`.

## Reading latest values without re-running: useEffectEvent

Sometimes an effect must read a value without reacting to it (for example, the current theme when logging a connection). `useEffectEvent` (stable since React 19.2) wraps such logic in an "effect event" function that always sees the latest props and state and is not a dependency.

```jsx
const onConnected = useEffectEvent(() => showNotification('Connected', theme));
useEffect(() => {
  const c = createConnection(roomId);
  c.on('connected', onConnected);
  c.connect();
  return () => c.disconnect();
}, [roomId]); // theme changes do not reconnect
```

## Interview questions

- What is the difference between `useEffect`, `useLayoutEffect` and `useInsertionEffect`?
- In what order do cleanup and setup run when dependencies change?
- Why does StrictMode run effects twice, and how do you fix an effect that breaks?
- Why does an object in the dependency array cause an effect to run on every render?
- Name three cases where an effect is the wrong tool.
