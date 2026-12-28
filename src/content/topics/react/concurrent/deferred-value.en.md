## Deferring a value instead of an update

`useTransition` wraps the code that sets state. Sometimes you do not control that code — the value arrives as a prop, or the input must stay urgent. `useDeferredValue(value)` lets part of the UI lag behind a value:

```jsx
function SearchPage() {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  return (
    <>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      <SlowResults query={deferredQuery} />
    </>
  );
}

const SlowResults = memo(function SlowResults({ query }) {
  /* expensive filtering and rendering */
});
```

## How it works

On an urgent render (a keystroke) `useDeferredValue` returns the **previous** value, so `SlowResults` receives the same prop and `memo` skips it — the input updates immediately. Then React schedules a background re-render in which `useDeferredValue` returns the new value. That background render is interruptible, like a transition: if the user types again, React abandons it and starts over with the newest value.

Two consequences:

- `useDeferredValue` gives a benefit **only together with `memo`** (or the React Compiler) on the slow child. Without it the child re-renders with the old value on every keystroke, doing the same expensive work.
- The deferred value should be a primitive or an object created outside render. Passing a new object each render (`useDeferredValue({ q })`) causes a background re-render every time.

## Showing that content is stale

During the background render you can compare values:

```jsx
const isStale = query !== deferredQuery;
<div style={{ opacity: isStale ? 0.5 : 1 }}>
  <SlowResults query={deferredQuery} />
</div>
```

## Initial value (React 19)

`useDeferredValue(value, initialValue)` returns `initialValue` on the first render and then schedules a background render with `value`. It lets a page show a cheap placeholder first.

## Interaction with Suspense

If the background render with the new value suspends (for example, the search results are not loaded yet), the user keeps seeing the old results instead of a fallback. When the data arrives, React commits the new list. This makes `useDeferredValue` + Suspense a common pattern for search-as-you-type.

## Compared with debounce and throttle

| | Debounce / throttle | `useDeferredValue` |
|---|---|---|
| Delay | Fixed time chosen by you | None: renders as soon as the device can |
| Fast device | Still waits | Updates almost instantly |
| Slow device | May still freeze during the render | Render is interruptible, input stays responsive |
| Network requests | Reduces their number | Does not; combine with debounce if needed |

Debouncing remains useful to limit network requests; deferring is about rendering work.

## useDeferredValue versus useTransition

Both use the same background, interruptible rendering. Use `useTransition` when you own the state update and want `isPending`; use `useDeferredValue` when you only receive the value or must keep the input update urgent while deferring the expensive part.

## Interview questions

- What does `useDeferredValue` return during an urgent render?
- Why does `useDeferredValue` need `memo` on the slow component?
- How do you show that displayed results are stale?
- How does `useDeferredValue` differ from debouncing?
- When would you choose `useDeferredValue` over `useTransition`?
