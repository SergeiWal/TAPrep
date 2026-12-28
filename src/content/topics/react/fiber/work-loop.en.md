## The loop that drives rendering

The render phase is a loop over fibers. A module-level pointer `workInProgress` holds the next fiber to process. Each iteration calls `performUnitOfWork`, which processes one fiber and moves the pointer.

```js
function workLoopSync() {
  while (workInProgress !== null) {
    performUnitOfWork(workInProgress);
  }
}

function workLoopConcurrent() {
  while (workInProgress !== null && !shouldYield()) {
    performUnitOfWork(workInProgress);
  }
}
```

The only difference between the two loops is `shouldYield()`. The synchronous loop (used for sync-lane updates such as discrete events wrapped in `flushSync`) never stops. The concurrent loop checks the Scheduler after every fiber and returns control to the browser when its time slice is used up — the slice is a few milliseconds by default. Later the Scheduler calls back into React, and the loop continues from the same `workInProgress`.

## beginWork: going down

```js
function performUnitOfWork(unitOfWork) {
  const current = unitOfWork.alternate;
  const next = beginWork(current, unitOfWork, renderLanes);
  unitOfWork.memoizedProps = unitOfWork.pendingProps;
  if (next === null) {
    completeUnitOfWork(unitOfWork);
  } else {
    workInProgress = next;
  }
}
```

`beginWork` does the component-specific work for one fiber and returns its first child:

- a function component is called (with hooks bound to this fiber), and its returned elements are reconciled into child fibers;
- a class component's instance gets new props and state and its `render` is called;
- a host component (`div`) reconciles its `children` prop;
- if nothing changed for this fiber and its subtree (`lanes` and `childLanes` do not include the render lanes, props are the same object, no context change), `beginWork` **bails out** and either clones the children or returns `null`, skipping the whole subtree.

## completeWork: going up

When a fiber has no child (or its children are done), `completeUnitOfWork` calls `completeWork` on it, then moves to its sibling; if there is no sibling it goes to the parent and completes it as well.

```js
function completeUnitOfWork(unitOfWork) {
  let fiber = unitOfWork;
  do {
    completeWork(fiber.alternate, fiber, renderLanes);
    if (fiber.sibling !== null) {
      workInProgress = fiber.sibling;
      return;
    }
    fiber = fiber.return;
    workInProgress = fiber;
  } while (fiber !== null);
}
```

For host components `completeWork` creates DOM nodes on mount (`createInstance`, appending already created child nodes) or computes the update payload on update. It also bubbles `flags` into the parent's `subtreeFlags`. Nothing is attached to the visible document yet: the new DOM tree is built off-screen and inserted in the commit.

## The resulting order

For the tree `A → (B → (D), C)` the loop produces:

```
begin A, begin B, begin D, complete D, complete B, begin C, complete C, complete A
```

It is a depth-first traversal: a fiber begins before its children and completes after all of them. Siblings start only after the previous sibling's subtree is complete.

| | beginWork | completeWork |
|---|---|---|
| Direction | Down, parent before children | Up, children before parent |
| Function components | Called here (hooks run) | Nothing much |
| Host components | Reconcile children | Create or diff DOM nodes |
| Returns | The first child or `null` | — (loop moves to sibling or parent) |

## Interrupting and restarting

Because the loop's state is one pointer and the render phase has no side effects, React can stop between fibers. If a higher-priority update arrives while a transition render is in progress, React may discard the partially built work-in-progress tree and start again with the urgent update. This is why components may be called more times than commits happen.

## Interview questions

- What does `shouldYield` do, and which loop uses it?
- What does `beginWork` return, and when does it bail out?
- What happens in `completeWork` for a host component?
- In what order are `begin` and `complete` called for a small tree?
- Why can React abandon a render in progress without visible effects?
