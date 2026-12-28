## Why sorting is still asked

You will rarely write a sort in production: `Array.prototype.sort` exists. Interviews ask about sorting because it exercises divide and conquer, recursion, in-place manipulation, complexity bounds and stability, and because "sort first" is the opening move of many solutions (intervals, two pointers, deduplication).

## The comparison sorts that matter

| Algorithm | Average | Worst | Extra memory | Stable | Notes |
|---|---|---|---|---|---|
| Insertion sort | `O(n²)` | `O(n²)` | `O(1)` | yes | `O(n)` on nearly sorted input; used for short runs |
| Merge sort | `O(n log n)` | `O(n log n)` | `O(n)` | yes | predictable; good for linked lists and external sorting |
| Quicksort | `O(n log n)` | `O(n²)` | `O(log n)` stack | no | fastest in practice on arrays; pivot choice is everything |
| Heap sort | `O(n log n)` | `O(n log n)` | `O(1)` | no | in place with a guaranteed bound; poor cache behaviour |
| Timsort | `O(n log n)` | `O(n log n)` | `O(n)` | yes | merge + insertion over natural runs; V8, Python, Java objects |

**Merge sort** splits the array in half, sorts each half recursively and merges two sorted halves in linear time. The recursion tree has `log n` levels with `O(n)` work per level.

```js
function mergeSort(arr, compare = (a, b) => a - b) {
  if (arr.length <= 1) return arr.slice();
  const mid = arr.length >> 1;
  const left = mergeSort(arr.slice(0, mid), compare);
  const right = mergeSort(arr.slice(mid), compare);
  const out = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    // "<= 0" takes from the left on ties: that is what makes it stable
    out.push(compare(left[i], right[j]) <= 0 ? left[i++] : right[j++]);
  }
  return out.concat(left.slice(i), right.slice(j));
}
```

**Quicksort** picks a pivot, partitions the array into "less than pivot" and "greater than pivot" and recurses into both parts. If the pivot always splits evenly, the cost is `O(n log n)`; if it is always the smallest or largest element (a naive "first element" pivot on sorted input), one side is empty and the cost becomes `O(n²)`. Random pivots or median-of-three make the worst case very unlikely; introsort switches to heap sort when recursion gets too deep. Three-way partitioning (`<`, `=`, `>`) handles many duplicates.

**Heap sort** builds a max-heap in `O(n)` and repeatedly swaps the maximum to the end: guaranteed `O(n log n)` with no extra memory, but it jumps around the array and is not stable.

## The Ω(n log n) lower bound

Any algorithm that sorts by **comparing** elements needs `Ω(n log n)` comparisons in the worst case: there are `n!` possible orders, each comparison has two outcomes, and a decision tree with `n!` leaves has height `log₂(n!) ≈ n log₂ n`. Merge sort and heap sort are therefore asymptotically optimal.

Non-comparison sorts escape the bound by exploiting the key structure. **Counting sort** sorts integers in a small range `[0, k)` in `O(n + k)`; **radix sort** sorts fixed-width keys digit by digit in `O(d · (n + k))`.

## Stability

A sort is **stable** if elements with equal keys keep their original relative order. It matters when you sort by several keys in sequence: sort by name, then stably by department, and people inside each department remain alphabetical.

```js
const people = [
  { name: 'Ann', dept: 'QA' }, { name: 'Bob', dept: 'Dev' }, { name: 'Cid', dept: 'QA' },
];
people.sort((a, b) => a.dept.localeCompare(b.dept));
// stable: Bob (Dev), Ann (QA), Cid (QA) — Ann stays before Cid
```

## `Array.prototype.sort` gotchas

- Since ES2019 the specification **requires** `sort` to be stable; V8 uses Timsort.
- Without a comparator, elements are converted to **strings** and compared by UTF-16 code units: `[10, 9, 1].sort()` gives `[1, 10, 9]`. Always pass `(a, b) => a - b` for numbers.
- The comparator must be consistent (return negative, zero or positive, and the same for the same pair). Returning a boolean (`a > b`) is a common bug that produces an unpredictable order.
- `sort` mutates the array; `toSorted()` (ES2023) returns a new one.
- Use `localeCompare` or `Intl.Collator` for human-facing strings.

## Interview questions

- Compare quicksort and merge sort: complexity, memory, stability, when each wins.
- What makes quicksort degrade to `O(n²)`, and how do implementations avoid it?
- Why can no comparison sort beat `O(n log n)`? How does counting sort get around it?
- What is a stable sort, and when does stability change the result?
- What does `[10, 9, 1].sort()` return and why?
