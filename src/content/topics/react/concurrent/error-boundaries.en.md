## Why error boundaries exist

By default, if a component throws during rendering, React removes the whole UI from the screen: a half-rendered tree is considered worse than none. An **error boundary** catches errors thrown while rendering its subtree and shows a fallback UI instead, so one broken widget does not take down the page.

## Only class components

There is no hook for catching render errors. An error boundary is a class component that implements one or both lifecycle methods:

```jsx
class ErrorBoundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };                 // render phase: switch to the fallback
  }

  componentDidCatch(error, info) {
    logToService(error, info.componentStack); // commit phase: side effects
  }

  render() {
    if (this.state.error) return this.props.fallback;
    return this.props.children;
  }
}
```

| Method | Phase | Purpose |
|---|---|---|
| `static getDerivedStateFromError(error)` | Render | Return state that switches to the fallback; must be pure |
| `componentDidCatch(error, info)` | Commit | Log the error; `info.componentStack` shows where it happened |

Most projects use the `react-error-boundary` package, which wraps this class and adds `onReset`, `resetKeys` and a `useErrorBoundary` hook.

## What a boundary catches and what it doesn't

Caught: errors thrown during rendering, in lifecycle methods, in constructors of the subtree, and in effects (`useEffect`/`useLayoutEffect` setups and cleanups) — React reports them to the nearest boundary. A rejected promise read by `use` or by a Suspense-enabled source is also routed to the nearest error boundary.

**Not caught:**

- errors in **event handlers** — they do not happen during rendering; use `try/catch` and state;
- **asynchronous code** outside React's control (`setTimeout` callbacks, a promise you never pass to React);
- errors during **server rendering** with the classic APIs;
- errors thrown **in the boundary itself** — they go to the boundary above.

To route an error from an event handler or async code into a boundary, store it in state and throw during render:

```jsx
const [error, setError] = useState(null);
if (error) throw error;
// in a handler: fetchData().catch(setError);
```

## Resetting

After showing a fallback, the boundary keeps it until its state is reset. Common approaches:

- give the boundary a `key` that changes on navigation — React remounts it with fresh state;
- a "Try again" button that clears the error state (`resetErrorBoundary` in `react-error-boundary`);
- `resetKeys` that reset automatically when listed values change.

## Placement

Wrap independent regions (a sidebar, a chart, a route) rather than the whole app or every tiny component. A top-level boundary is still useful as a last resort.

## Root-level error handlers (React 19)

`createRoot` and `hydrateRoot` accept options for observing errors centrally:

```js
createRoot(container, {
  onCaughtError(error, errorInfo) {},    // caught by an error boundary
  onUncaughtError(error, errorInfo) {},  // no boundary caught it; the tree unmounts
  onRecoverableError(error, errorInfo) {}, // React recovered automatically, e.g. a hydration mismatch
});
```

React 19 also stopped re-throwing caught errors, so each error is logged once instead of twice.

## Interview questions

- Why can't an error boundary be a function component?
- What is the difference between `getDerivedStateFromError` and `componentDidCatch`?
- Which errors does an error boundary not catch?
- How do you show an error from an async event handler in an error boundary?
- How do you reset an error boundary after the user navigates?
