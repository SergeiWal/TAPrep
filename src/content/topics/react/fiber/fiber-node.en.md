## Why React needed Fiber

Before React 16, the reconciler (now called the "stack reconciler") walked the element tree recursively. A recursive call stack cannot be paused: once an update started, React had to finish it, and a large update blocked the main thread for its whole duration. Fiber, introduced in React 16, reimplemented reconciliation so that work is split into small units that can be paused, resumed, prioritised and thrown away. This is the foundation for concurrent features such as transitions and Suspense.

The key idea: instead of using the JavaScript call stack, React keeps its own "virtual stack frames" on the heap. Each frame is a **fiber** — a plain object representing one unit of work for one component or host element.

## What a fiber holds

A fiber is created for every element React renders: function and class components, host elements (`div`), text, fragments, providers, Suspense boundaries and so on. Its main fields, grouped by purpose:

| Group | Fields | Meaning |
|---|---|---|
| Identity | `tag`, `type`, `key`, `elementType` | What kind of node it is (FunctionComponent, HostComponent…) and which component or tag |
| Tree links | `return`, `child`, `sibling`, `index` | Parent, first child, next sibling, position among siblings |
| Inputs and outputs | `pendingProps`, `memoizedProps`, `memoizedState`, `updateQueue` | New props, props of the last render, state (for function components — the hooks list), queued updates |
| Host link | `stateNode` | The DOM node, the class instance or the root container |
| Effects | `flags`, `subtreeFlags`, `deletions` | What must be done in the commit (Placement, Update, Deletion, Passive…) |
| Scheduling | `lanes`, `childLanes` | Pending work priorities on this fiber and in its subtree |
| Double buffering | `alternate` | The counterpart of this fiber in the other tree |

## A tree as a linked list

Fibers do not store an array of children. A parent points to its **first child** only; each child points to its **next sibling** and back to its **parent** through `return`.

```
App
 └─ child → Header ── sibling → Main ── sibling → Footer
              │                    │
            return               child → Article
```

```js
// a simplified shape
const fiber = {
  tag: FunctionComponent,
  type: Main,
  key: null,
  child: articleFiber,
  sibling: footerFiber,
  return: appFiber,
  memoizedState: null,
  flags: NoFlags,
  lanes: NoLanes,
  alternate: null,
};
```

This shape makes traversal iterative: from any fiber React knows where to go next — down to `child`, across to `sibling`, or up through `return` — with no recursion. Because the "where am I" state is just one pointer (`workInProgress`), React can stop after any fiber and later continue from the same pointer.

`return` is called that way because it plays the role of a return address on a call stack: after finishing a fiber, React "returns" to the parent.

## Elements versus fibers

A React element (`{ type, props, key }`) is an immutable description created on every render and thrown away. A fiber is a mutable, long-lived object that survives between renders and carries state, effects and scheduling information. Reconciliation compares new elements with existing fibers and decides whether to reuse (clone) a fiber or create a new one.

## Flags and subtreeFlags

During rendering React marks fibers with `flags` describing side effects to perform: `Placement` (insert or move), `Update` (change props or run layout effects), `ChildDeletion`, `Passive` (has `useEffect`), `Ref`. While completing, each fiber merges its children's flags into `subtreeFlags`, so the commit phase can skip whole subtrees that have nothing to do.

## Interview questions

- What problem did Fiber solve compared with the stack reconciler?
- What is a fiber, and how does it differ from a React element?
- How are children stored on a fiber, and why a linked list instead of an array?
- What are `alternate`, `flags` and `lanes` used for?
- Where do a function component's hooks live?
