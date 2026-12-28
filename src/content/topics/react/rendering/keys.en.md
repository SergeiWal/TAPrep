## Why keys exist

When React reconciles a list of children, it has to decide which new child corresponds to which old one. A `key` is the identity a child keeps between renders: React matches old and new children with the same key, reuses that fiber with its state and DOM node, and moves it if its position changed.

```jsx
<ul>
  {todos.map((todo) => (
    <TodoItem key={todo.id} todo={todo} />
  ))}
</ul>
```

Keys must be **unique among siblings** and **stable** between renders. They do not need to be globally unique, and they are not passed to the component as a prop.

## What goes wrong with the index as a key

Without keys React uses the index, and an explicit `key={index}` behaves the same way. That is fine for a static list that is never reordered, filtered or prepended to. Otherwise state "sticks" to the position:

```jsx
// Each row has an uncontrolled <input>.
// The user types into row "B", then an item is inserted at the top.
['B', 'C'] → ['A', 'B', 'C']
// with key=index: row 0 (formerly B) now shows "A" but keeps B's typed text
```

Random keys (`Math.random()`, `crypto.randomUUID()` in render) are worse: every render produces new keys, so every child is remounted, losing state, focus and paying for DOM recreation.

| Key | Reorder / insert | Cost | Verdict |
|---|---|---|---|
| Stable id from data | Correct | Moves only | ✅ Use |
| Index | State shifts to neighbours | Updates every shifted row | Only for static lists |
| Random per render | Everything remounts | Highest | ❌ Never |

## How React matches keyed children

`reconcileChildrenArray` makes a first pass over old and new children in order while keys match. When a key differs, it puts the remaining old children into a map by key, then for each new child either takes a match from the map (reuse) or creates a new fiber. Old children left in the map are deleted.

To decide which reused children must be **moved**, React keeps `lastPlacedIndex` — the largest old index among the children already placed. If a reused child's old index is less than `lastPlacedIndex`, it is marked for placement (moved); otherwise it stays and `lastPlacedIndex` becomes its old index.

```
old: A B C D      new: D A B C
D: old index 3 → stays, lastPlacedIndex = 3
A: old index 0 < 3 → move
B: old index 1 < 3 → move
C: old index 2 < 3 → move
```

Moving the last element to the front therefore costs three moves in React, while moving the first element to the end costs one. The heuristic favours appends and removals, which are the common cases.

## Keys outside lists

A key on a single element resets its state when the key changes:

```jsx
<Profile key={userId} userId={userId} />
```

A new `userId` means a new key, so React unmounts the old `Profile` and mounts a fresh one. This replaces "reset state in an effect when a prop changes", which renders once with stale state and then again.

## Fragments with keys

The shorthand `<>` cannot take a key. Use `<Fragment key={item.id}>` when a list item returns several elements.

## Interview questions

- What does React use a key for during reconciliation?
- Why is the array index a bad key for a list with inserts, and when is it acceptable?
- What happens if keys are generated with `Math.random()` during render?
- How does React decide that a keyed child has to be moved?
- How do you reset a component's state with a key?
