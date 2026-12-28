## Priorities as bits

Not all updates are equally urgent. Typing into an input must respond immediately; re-filtering a large list can wait. React expresses update priority with **lanes**: each lane is one bit in a 31-bit integer, and a set of lanes is a bitmask.

```js
const NoLanes        = 0b0000000000000000000000000000000;
const SyncLane       = 0b0000000000000000000000000000010;
const InputContinuousLane = 0b0000000000000000000000000001000;
const DefaultLane    = 0b0000000000000000000000000100000;
const TransitionLane1 = 0b0000000000000000000000010000000;
// … more transition lanes, retry lanes, IdleLane, OffscreenLane
```

The exact bit positions are an implementation detail and have changed between versions. The stable idea: **a lower bit means a higher priority**, and there are several transition lanes so that independent transitions can be tracked separately.

## Where an update's lane comes from

`requestUpdateLane(fiber)` picks a lane when you call `setState`:

| Source | Lane (conceptually) |
|---|---|
| `flushSync`, discrete events (click, keydown) | Sync |
| Continuous events (mousemove, scroll) | InputContinuous |
| Updates outside events (`setTimeout`, network callbacks) | Default |
| Inside `startTransition` / `useTransition` | one of the Transition lanes |
| Suspense retries | Retry |
| Hidden subtrees (Activity / offscreen) | Offscreen / Idle |

The update object stores its lane; the lane is also merged into `fiber.lanes` and into `childLanes` of every ancestor up to the root, and into `root.pendingLanes`.

## Bitmask operations

Because lanes are bits, scheduling decisions are cheap bitwise operations:

```js
const mergeLanes = (a, b) => a | b;
const removeLanes = (set, subset) => set & ~subset;
const includesSomeLane = (a, b) => (a & b) !== NoLanes;
const isSubsetOfLanes = (set, subset) => (set & subset) === subset;
const getHighestPriorityLane = (lanes) => lanes & -lanes; // lowest set bit
```

`lanes & -lanes` isolates the lowest set bit thanks to two's complement: `-x` is `~x + 1`, so all bits above the lowest one are inverted and cancel out.

## How the root picks what to render

`getNextLanes(root)` looks at `root.pendingLanes`, excludes suspended lanes, and picks the highest-priority group to render (`renderLanes`). During the render, `beginWork` processes only updates whose lane is included in `renderLanes`; updates of lower priority stay in the queue and are **skipped**, while the state is computed from the updates that fit. A fiber whose `lanes` and `childLanes` do not intersect `renderLanes` can bail out entirely.

If a Sync update arrives while a Transition render is in progress, the root now has a higher-priority pending lane. When the concurrent loop yields, React notices it, discards the work-in-progress tree and renders the Sync lane first; the transition is restarted later — on top of the new state.

## Entanglement and expiration

Some lanes must be rendered together (for example, several updates of the same transition), so React "entangles" them. To avoid starvation, each pending lane gets an expiration time; an expired lane is rendered synchronously even if higher-priority work keeps arriving.

## Lanes versus the old expirationTime

Before lanes (React 16–17 early versions), React used a single `expirationTime` number per update, which could not represent "these two unrelated batches" at once. Bitmasks express sets of priorities and make batching of independent transitions possible.

## Interview questions

- What is a lane, and why are lanes represented as bits?
- Which lane does an update inside `startTransition` get compared with one in a click handler?
- How does `lanes & -lanes` find the highest-priority lane?
- What happens to a transition render when a sync update arrives?
- How does React prevent low-priority updates from starving?
