## What reconciliation solves

After a render React has two trees: the one currently on screen and the one just produced. Finding the minimal set of operations to turn one tree into another is O(n³) in the general case. React instead uses an O(n) heuristic built on two assumptions:

1. Elements of **different types** produce different trees. React does not try to match their children.
2. Among siblings, the developer can mark stable identity with a **`key`**.

React compares the trees level by level, starting at the root.

## Same type: update in place

If the element at a position has the same type as before (`'div'` and `'div'`, or the same component function), React keeps the existing node:

- for a host element it updates only changed attributes and styles;
- for a component it keeps the instance and its state, passes new props and renders it again.

```jsx
<div className="before" title="x" />
<div className="after" title="x" />   // only className changes
```

## Different type: remount

If the type changes, React destroys the old subtree — runs effect cleanups, removes DOM nodes, **discards state** of every component inside — and builds the new one from scratch.

```jsx
{isEditing ? <EditForm /> : <Preview />}
// switching unmounts one and mounts the other
```

This also happens when a component is **defined inside another component**: every render creates a new function, so the type is new each time and the child loses its state on each parent render. Always declare components at the top level.

```jsx
function Parent() {
  function Input() { return <input />; } // ❌ new type every render
  return <Input />;
}
```

## State belongs to a position in the tree

React associates state with the position of a component in the render tree, not with the JSX variable. The same component at the same position keeps its state:

```jsx
{isFancy ? <Counter isFancy /> : <Counter />}
// same type, same position → state survives the toggle
```

Wrapping the second branch in a `<div>` changes the structure, so the counter is remounted. Two ways to **reset** state deliberately:

| Technique | How | When |
|---|---|---|
| Different positions | `{a && <Counter />}{!a && <Counter />}` | Two fixed variants |
| Different `key` | `<Chat key={contactId} />` | Reset when an entity changes |

A `key` is not only for lists: changing it on any element forces React to treat it as a new element.

## Children comparison

For children React walks the arrays in order. Without keys it matches by index: inserting an element at the start makes every child appear "changed", and their states shift by one. With keys React matches children by key, moves existing nodes and creates only the new ones. The details are in the article on keys.

## Bailouts

React skips re-rendering a component when it receives the same element object as last time (for example, `children` passed from above that did not change) or when `memo` reports equal props and no state or context changed. These bailouts are part of the same reconciliation pass in `beginWork`.

## Interview questions

- What two assumptions make React's diff O(n)?
- What happens to state when a `<div>` is replaced with a `<section>` around a stateful child?
- Why does defining a component inside another component reset its state?
- How do you reset a component's state when a prop like `userId` changes, without an effect?
- Is state tied to the component or to its position in the tree?
