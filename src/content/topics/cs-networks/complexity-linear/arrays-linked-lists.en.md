## Arrays: contiguous memory

A classic array is one contiguous block of memory holding elements of the same size. The address of element `i` is `base + i · size`, so **indexing is O(1)**. The price is paid on changes in the middle: inserting or deleting at position `i` shifts every element after it, which is `O(n)`.

Contiguity has a second, practical benefit: **cache locality**. The CPU loads memory in cache lines (typically 64 bytes), so reading `a[0]` brings `a[1]`, `a[2]`, … along for free. A linear scan over an array is one of the fastest things a computer does.

## Linked lists: nodes and pointers

A linked list stores each element in a separate node that points to the next one.

```js
// singly linked list node
const list = { value: 1, next: { value: 2, next: { value: 3, next: null } } };

function toArray(head) {
  const result = [];
  for (let node = head; node; node = node.next) result.push(node.value);
  return result;
}
```

- **Singly linked**: `next` only. Insert after a known node is `O(1)`, but deleting a node needs its predecessor.
- **Doubly linked**: `next` and `prev`. Any known node can be removed in `O(1)`; this is why an LRU cache pairs a hash map with a doubly linked list.
- A **sentinel** (dummy head/tail) node removes the special cases for an empty list and the ends.

There is no index arithmetic: reaching the `k`-th element means walking `k` pointers, `O(n)`. Nodes are scattered across the heap, so traversal misses the cache much more often than an array scan.

## Comparison

| Operation | Array (dynamic) | Singly linked list | Doubly linked list |
|---|---|---|---|
| Access by index | `O(1)` | `O(n)` | `O(n)` |
| Search by value | `O(n)` | `O(n)` | `O(n)` |
| Insert/delete at end | amortised `O(1)` | `O(1)` with a tail pointer (insert) | `O(1)` |
| Insert/delete at front | `O(n)` | `O(1)` | `O(1)` |
| Insert/delete at a known node | `O(n)` | `O(1)` after it | `O(1)` |
| Memory overhead | low, spare capacity | one pointer per item | two pointers per item |
| Cache locality | excellent | poor | poor |

In practice dynamic arrays win most workloads. A linked list pays off when you hold references to nodes and need `O(1)` removal or reordering, as in an LRU cache, a free list in an allocator, or the task queue of a scheduler.

## Classic linked-list techniques

**In-place reversal** keeps three pointers and turns each `next` around:

```js
function reverseList(head) {
  let prev = null;
  let current = head;
  while (current) {
    const next = current.next;
    current.next = prev;
    prev = current;
    current = next;
  }
  return prev;
}
```

It is `O(n)` time and `O(1)` memory. Other common ones are **fast and slow pointers** (find the middle, detect a cycle with Floyd's algorithm), **merging two sorted lists** with a dummy head, and removing the `k`-th node from the end with two pointers spaced `k` apart.

## Arrays in JavaScript

A JS `Array` is a dynamic array from the language's point of view, but engines pick a representation at runtime. V8 keeps dense arrays of small integers or doubles in fast contiguous "elements"; holes (`arr[1000] = 1` on an empty array), mixed types or deleting elements can push it into a slower dictionary mode. Consequences that matter in interviews:

- `push`/`pop` are amortised `O(1)`; `shift`/`unshift`/`splice` in the middle are `O(n)`, because indexes are renumbered.
- `arr.includes(x)` is a linear search; use a `Set` for repeated membership tests.
- Typed arrays (`Int32Array`, `Float64Array`) are true fixed-size contiguous buffers.

## Interview questions

- Why is array indexing `O(1)` and linked-list indexing `O(n)`?
- When does a linked list beat an array in practice, despite the theory being close?
- How do you reverse a singly linked list in `O(1)` extra memory?
- How do you detect a cycle in a linked list without a hash set?
- Why is `Array.prototype.shift` slow on a large array?
