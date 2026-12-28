## Two trees at once

React keeps up to two fiber trees per root:

- **current** — the tree that matches what is on the screen now;
- **workInProgress** — the tree being built by the current render.

Every fiber in one tree points to its counterpart in the other through `alternate`. When React starts working on a fiber, `createWorkInProgress(current, pendingProps)` reuses `current.alternate` if it exists (resetting its flags and copying fields) or creates a new fiber. This is **double buffering**, the same technique graphics engines use: draw the next frame off-screen, then swap.

```
root.current ──► HostRoot (current) ◄──alternate──► HostRoot (workInProgress)
                     │                                   │
                    App                                 App'
```

The benefits:

- the render phase can build an entire new tree without touching what the user sees;
- an abandoned render leaves `current` intact, so interruption is safe;
- fibers are recycled between renders, which reduces allocations.

The swap itself is one assignment in the commit: `root.current = finishedWork`. After it, the old current tree becomes the alternate that the next render will reuse.

## The commit phase

When the render loop finishes, React has a complete `finishedWork` tree with `flags` and `subtreeFlags`. `commitRoot` applies it synchronously; it cannot be interrupted, because a half-applied DOM would be visible. The commit has sub-phases, each a walk over fibers that have relevant flags:

| Sub-phase | What runs |
|---|---|
| Before mutation | `getSnapshotBeforeUpdate` on class components (read DOM before it changes) |
| Mutation | DOM insertions, moves, updates, deletions; detach old refs; cleanup of `useLayoutEffect` for updated or deleted fibers; `useInsertionEffect` |
| Tree swap | `root.current = finishedWork` |
| Layout | `useLayoutEffect` setups, `componentDidMount` / `componentDidUpdate`, attach new refs |
| Passive (scheduled) | `useEffect` cleanups then setups, usually after the browser paints |

The swap happens between mutation and layout so that `componentDidMount` and layout effects observe the new tree as current, while `componentWillUnmount` during mutation still sees the old one.

```js
function Tooltip() {
  const ref = useRef(null);
  useLayoutEffect(() => {
    // DOM is already updated, ref is attached, the browser has not painted
    const { height } = ref.current.getBoundingClientRect();
    setTooltipHeight(height); // re-render happens synchronously before paint
  }, []);
  return <div ref={ref}>…</div>;
}
```

## Passive effects

`useEffect` callbacks are not run inside the commit itself. React schedules `flushPassiveEffects` as a separate task, so the browser can paint first. If a new render starts before they have run, React flushes pending passive effects first, which keeps effects in order. For updates caused by a discrete user input (a click), React may flush passive effects synchronously at the end of the commit so the result is consistent before the next event.

## Interview questions

- What are the `current` and `workInProgress` trees, and how are they linked?
- When and how do the two trees swap?
- Why must the commit phase be synchronous?
- Which commit sub-phase runs `useLayoutEffect`, and which one runs `useEffect`?
- Why does `getSnapshotBeforeUpdate` run before mutation?
