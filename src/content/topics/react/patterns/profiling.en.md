## Measure before optimising

Most React performance work goes wrong by guessing. The workflow is: reproduce the slow interaction, record it, find which components render and how long they take, fix the biggest cost, record again. Always profile a **production build** (or the profiling build), because development mode adds checks that make everything slower and StrictMode double-renders.

## React DevTools Profiler

The Profiler tab records commits during an interaction.

| View | Shows |
|---|---|
| Flamegraph | The tree for one commit; bar width is render time, colour shows how slow it was relative to others; grey means it did not render |
| Ranked | Components of one commit sorted by their own render time |
| Commit bar chart | Every commit of the recording; tall bars are slow commits |
| "Why did this render?" (setting) | Props, state, hooks or parent that caused the render |

"Highlight updates when components render" in DevTools settings flashes components as they re-render, which quickly exposes renders caused by a parent or a context.

## The `<Profiler>` component

To measure in code (for example, to send metrics), wrap a subtree:

```jsx
<Profiler id="Sidebar" onRender={onRender}>
  <Sidebar />
</Profiler>

function onRender(id, phase, actualDuration, baseDuration, startTime, commitTime) {
  // phase: "mount" | "update" | "nested-update"
}
```

- `actualDuration` — time spent rendering the subtree in this commit; memoization lowers it;
- `baseDuration` — estimated time to re-render the whole subtree without memoization (the worst case);
- `startTime`, `commitTime` — timestamps of the render start and of the commit.

Comparing `actualDuration` with `baseDuration` tells you how much memoization saves. Profiling adds overhead, so it is disabled in the standard production build; use the `react-dom/profiling` build to measure in production.

## Performance tracks in the browser

Since React 19.2, React adds custom tracks to the Chrome DevTools Performance panel: a **Scheduler** track (what React is working on by priority — blocking, transition, idle) and a **Components** track (which components render and their effects). This connects React's work with layout, paint and long tasks on one timeline.

## Common causes and fixes

| Symptom | Typical cause | Fix |
|---|---|---|
| Whole page re-renders on typing | State too high in the tree | Move state down, split components |
| A memoized child still renders | New object/function props each render | `useMemo`/`useCallback` or the React Compiler |
| Every consumer renders on any change | Large context value | Split context, memoize value, selectors |
| Long list scroll is janky | Thousands of DOM nodes | Virtualisation (`react-window`, TanStack Virtual) |
| Typing lags during heavy updates | Expensive synchronous render | `useDeferredValue` / `useTransition` |
| Slow first load | Large bundle | `lazy` + Suspense, code splitting |

## Beyond React

Not all slowness is React's: layout thrashing, large images, expensive CSS and long tasks from third-party scripts also show up as jank. Use the browser Performance panel and Web Vitals (INP for interaction latency) to see the whole picture; React's Profiler shows only render and commit work.

## Interview questions

- Why should you profile a production build?
- What do `actualDuration` and `baseDuration` mean in `<Profiler onRender>`?
- How do you find out why a component re-rendered?
- Name three common causes of unnecessary re-renders and their fixes.
- When is list virtualisation the right fix?
