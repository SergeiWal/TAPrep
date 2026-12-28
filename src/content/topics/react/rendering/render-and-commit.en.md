## Three steps of every screen update

React describes any UI change with the same three steps:

1. **Trigger** — something requests a render: the initial `root.render(<App />)` or a state update (`setState`, `dispatch`, a context value change from a state update above).
2. **Render** — React calls your components to find out what the UI should look like. On the initial render it calls the root component; on re-renders it calls the component whose state changed and, recursively, everything it returns.
3. **Commit** — React applies the difference to the host environment (the DOM in `react-dom`). Only nodes that actually changed are touched.

After the commit the browser paints. Browser painting is not a React step, but it is why `useLayoutEffect` exists (it runs after the commit and before paint).

```jsx
function Clock({ time }) {
  return (
    <>
      <h1>{time}</h1>
      <input />
    </>
  );
}
```

When `time` changes every second, React re-renders `Clock`, but in the commit it updates only the text of `<h1>`. The `<input>` keeps its typed value and focus because its DOM node is not recreated.

## "Rendering" does not mean "updating the DOM"

This distinction is the most common interview trap. Rendering is calling functions and building a new tree of React elements. It is pure computation and may be repeated, paused or thrown away. The commit is the only phase with side effects on the host.

| | Render phase | Commit phase |
|---|---|---|
| What happens | Components are called, a new tree is computed and diffed | DOM mutations, refs attached, layout effects run |
| Can be interrupted | Yes, in concurrent rendering | No, it is synchronous |
| Can run twice | Yes (StrictMode, discarded concurrent work) | No, once per committed update |
| Side effects allowed | No | Yes (through effects, refs) |

Because the render phase may run several times for one committed result, components must be pure: the same props, state and context produce the same JSX, and nothing outside the component is mutated during rendering.

## Rendering is recursive

When a component's state changes, React re-renders that component and every component in the subtree it returns, unless a child is skipped by `memo` with equal props or by the bailout on an identical element. A parent re-render does not re-render siblings or ancestors. Re-rendering a large subtree is usually cheap because the commit only applies the diff, but the render work itself can become measurable — that is what memoization addresses.

```jsx
function Parent() {
  const [n, setN] = useState(0);
  return (
    <div onClick={() => setN(n + 1)}>
      <Child /> {/* re-renders on every click */}
    </div>
  );
}
```

## When the commit applies changes

The commit runs in a fixed order: DOM mutations (insertions, updates, deletions), then the new tree becomes current, refs are attached, `useLayoutEffect` setups run synchronously, then the browser paints, and later `useEffect` setups run. If a layout effect sets state, React re-renders synchronously before the paint, so the user never sees the intermediate frame.

## State as a snapshot

During one render, state values are constants. Calling `setCount(count + 1)` does not change `count` in the current render; it queues an update for the next one. Event handlers created in a render see that render's values — this is why three calls of `setCount(count + 1)` in one handler only add one.

## Interview questions

- Name the three steps of a React update and what happens in each one.
- What is the difference between rendering and committing? Which phase can be interrupted or repeated?
- Why must components be pure, and what breaks if a component mutates a global during render?
- Does a parent re-render re-render its children? How can a child avoid it?
- When does the browser paint relative to `useLayoutEffect` and `useEffect`?
