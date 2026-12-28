## useRef: a box that survives renders

`useRef(initial)` returns the same mutable object `{ current: initial }` on every render. Changing `ref.current` does not trigger a render, and React does not track it.

```jsx
function Stopwatch() {
  const intervalRef = useRef(null);
  function start() {
    intervalRef.current = setInterval(tick, 10);
  }
  function stop() {
    clearInterval(intervalRef.current);
  }
}
```

Internally it is the simplest hook: on mount it stores `{ current }` in `hook.memoizedState`, on update it returns the stored object.

| | `useState` | `useRef` |
|---|---|---|
| Change triggers a render | Yes | No |
| Value in the current render | Snapshot | Always the latest `current` |
| Read/write during render | Read | Avoid both (except lazy init) |
| Typical content | Data shown in UI | Timer ids, DOM nodes, previous values, instances |

**Do not read or write `ref.current` during rendering** (except initialising it once when it is `null`). Rendering must be pure, and a ref read in render makes output depend on something React does not know changed.

## Refs to DOM nodes

Passing a ref object to a host element tells React to set `ref.current` to the DOM node in the commit's layout phase and back to `null` when the node is removed.

```jsx
const inputRef = useRef(null);
<input ref={inputRef} />;
// later, in an event handler or effect:
inputRef.current.focus();
```

## Ref callbacks and cleanup (React 19)

Instead of an object you can pass a function. React calls it with the node after mount. Since React 19 a ref callback may **return a cleanup function**; React calls the cleanup when the node is detached, instead of calling the callback with `null`.

```jsx
<div
  ref={(node) => {
    const observer = new ResizeObserver(onResize);
    observer.observe(node);
    return () => observer.disconnect();
  }}
/>
```

An inline callback is a new function every render, so React detaches the old one and attaches the new one on each commit — harmless for cheap work, worth `useCallback` for expensive setup.

## Ref as a prop

Before React 19, function components could not receive `ref` as a prop and had to be wrapped in `forwardRef`. In React 19 `ref` is a regular prop for function components:

```jsx
function MyInput({ placeholder, ref }) {
  return <input placeholder={placeholder} ref={ref} />;
}
<MyInput ref={inputRef} />;
```

`forwardRef` still works but is no longer needed and is planned for deprecation. For class components `ref` still points to the instance.

## useImperativeHandle: exposing a limited API

Sometimes a parent should call methods on a child without getting the whole DOM node. `useImperativeHandle(ref, createHandle, deps)` sets the ref to the object you return:

```jsx
function VideoPlayer({ src, ref }) {
  const videoRef = useRef(null);
  useImperativeHandle(ref, () => ({
    play: () => videoRef.current.play(),
    pause: () => videoRef.current.pause(),
  }), []);
  return <video ref={videoRef} src={src} />;
}
```

The handle is attached in the layout phase, like a DOM ref. Use imperative handles for things props cannot express well — focus, scroll, play, measuring — not to replace data flow.

## Interview questions

- What is the difference between `useRef` and `useState`?
- Why shouldn't you read `ref.current` during render?
- When does React set a DOM ref, and when does it reset it?
- What changed for refs in React 19 (ref as a prop, callback cleanup)?
- When is `useImperativeHandle` appropriate?
