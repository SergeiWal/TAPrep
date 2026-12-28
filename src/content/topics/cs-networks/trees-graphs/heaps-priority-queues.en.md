## Priority queue: the abstract type

A **priority queue** stores items with priorities and always hands out the one with the smallest (min-priority queue) or largest key. Operations: `push(item)`, `pop()` the best item, `peek()`. Uses: scheduling, Dijkstra's shortest paths, merging sorted streams, top-k problems, event simulation, and timers (a runtime keeps pending timers ordered by deadline).

A sorted array gives `O(1)` pop but `O(n)` insert; an unsorted array the reverse. A **binary heap** gives `O(log n)` for both.

## Binary heap

A binary min-heap is a **complete** binary tree (all levels full except the last, which fills left to right) with the **heap property**: every parent is ≤ its children. The minimum is always the root. Siblings are not ordered, so a heap is not sorted and not a BST.

Completeness allows storing the tree in a plain array without pointers:

| Node at index `i` | Index |
|---|---|
| parent | `Math.floor((i - 1) / 2)` |
| left child | `2 * i + 1` |
| right child | `2 * i + 2` |

```js
class MinHeap {
  constructor() { this.items = []; }
  get size() { return this.items.length; }
  peek() { return this.items[0]; }
  push(value) {
    const a = this.items;
    a.push(value);
    let i = a.length - 1;
    while (i > 0) {                       // sift up
      const parent = (i - 1) >> 1;
      if (a[parent] <= a[i]) break;
      [a[parent], a[i]] = [a[i], a[parent]];
      i = parent;
    }
  }
  pop() {
    const a = this.items;
    if (a.length === 0) return undefined;
    const top = a[0];
    const last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {                          // sift down
        const l = 2 * i + 1, r = l + 1;
        let smallest = i;
        if (l < a.length && a[l] < a[smallest]) smallest = l;
        if (r < a.length && a[r] < a[smallest]) smallest = r;
        if (smallest === i) break;
        [a[smallest], a[i]] = [a[i], a[smallest]];
        i = smallest;
      }
    }
    return top;
  }
}
```

- **push**: append at the end, then *sift up* while smaller than the parent — `O(log n)`.
- **pop**: take the root, move the last element to the root, *sift down* towards the smaller child — `O(log n)`.
- **peek**: `O(1)`.

## Building a heap in O(n)

Pushing `n` items one by one is `O(n log n)`. **Heapify** does better: sift down every non-leaf node, from the last parent back to the root. Most nodes are near the bottom and move only a few levels, and the sum works out to `O(n)`. Heap sort is heapify followed by `n` pops: `O(n log n)` time, `O(1)` extra memory, not stable.

## Top-k and streaming problems

"Find the k largest of n numbers" is a classic. Sorting costs `O(n log n)`. A min-heap of size `k` is better: push each number, and when the size exceeds `k` pop the smallest. The heap always holds the `k` largest seen so far; total cost `O(n log k)` and memory `O(k)`, which also works on a stream that does not fit in memory.

| Approach | Time | Memory |
|---|---|---|
| Sort and slice | `O(n log n)` | `O(n)` |
| Min-heap of size k | `O(n log k)` | `O(k)` |
| Quickselect | `O(n)` average, `O(n²)` worst | `O(1)` extra |

Other heap patterns: merging `k` sorted lists (a heap of their current heads, `O(N log k)`), the running median (a max-heap of the lower half and a min-heap of the upper half), and "meeting rooms" (a min-heap of end times).

## Heaps in practice

JavaScript has no built-in priority queue, so interview solutions often include a small heap class or accept a comparator: `new MinHeap((a, b) => a.dist - b.dist)`. A frequent bug is comparing objects with `<` instead of using the comparator. Another is forgetting that a heap does not support efficient "find an arbitrary element": Dijkstra implementations therefore push duplicates and skip stale entries instead of calling decrease-key.

## Interview questions

- Why can a binary heap live in an array, and how do you find the children of index `i`?
- What are the costs of push, pop and peek? Why is building a heap `O(n)`?
- How do you find the k largest elements in a stream?
- Is a heap sorted? How does it differ from a BST?
- How do you get a max-heap from a min-heap implementation?
