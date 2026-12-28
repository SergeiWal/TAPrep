## Three tools, one idea

All three tools keep something from the previous render when inputs have not changed:

| Tool | Caches | Compared by |
|---|---|---|
| `memo(Component, arePropsEqual?)` | The rendered result of a component | Shallow props comparison (or your function) |
| `useMemo(fn, deps)` | The return value of `fn` | `Object.is` on each dependency |
| `useCallback(fn, deps)` | The function itself (`useMemo(() => fn, deps)`) | `Object.is` on each dependency |

## memo and shallow comparison

`memo` wraps a component so that React skips re-rendering it when its props are equal to the previous props. "Equal" means `shallowEqual`: the same set of keys and `Object.is` for each value.

```js
function shallowEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || a === null || typeof b !== 'object' || b === null) return false;
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((key) => Object.prototype.hasOwnProperty.call(b, key) && Object.is(a[key], b[key]));
}
```

`memo` only looks at props. A memoized component still re-renders when its own state changes or when a context it reads changes.

## Why referential stability matters

Shallow comparison fails as soon as a prop is a new object or function:

```jsx
function Parent({ items }) {
  const [q, setQ] = useState('');
  const visible = items.filter((i) => i.name.includes(q)); // new array each render
  const onSelect = (id) => select(id);                     // new function each render
  return <List items={visible} onSelect={onSelect} />;      // memo(List) is useless
}
```

`useMemo` and `useCallback` give these values a stable identity across renders until their dependencies change:

```jsx
const visible = useMemo(() => items.filter((i) => i.name.includes(q)), [items, q]);
const onSelect = useCallback((id) => select(id), []);
```

Now `memo(List)` can skip renders when the parent re-renders for unrelated reasons.

## When memoization is wasted

- The child is not wrapped in `memo` — stable props do not help it.
- A prop changes on every render anyway (for example inline JSX `children`), so the comparison always fails and only adds cost.
- The computation is cheap; `useMemo` costs a deps comparison and keeps memory.
- The value is used only in an effect — it is often better to create it inside the effect.

Measure first with the Profiler. Typical real wins: large lists, expensive derived data (`filter`/`sort` of thousands of items), components with heavy subtrees, values in context or effect dependencies.

## Structural alternatives

Before memoizing, restructure:

1. **Move state down** into the component that uses it, so fewer components re-render.
2. **Lift content up**: accept `children` and render them, so the parent's state change does not re-render them.
3. **Keep rendering pure** and avoid effects that update state in chains.

## useMemo is a hint, not a guarantee

React may discard cached values (for example, during development hot reload or for offscreen components in the future), so `useMemo` must not be used for correctness — only for performance. For a value that must be created exactly once, use a ref or `useState(() => …)`.

## Custom comparison

`memo(Component, arePropsEqual)` accepts a function that returns `true` when props are equal. It must compare **every** prop, including functions; skipping a callback creates stale closures. A deep comparison can easily be slower than re-rendering.

## Interview questions

- How does `memo` compare props, and what still re-renders a memoized component?
- Why is `useCallback` useless without `memo` on the child?
- What is the difference between `useMemo` and `useCallback`?
- When does memoization make performance worse?
- Can you rely on `useMemo` to run the factory only once?
