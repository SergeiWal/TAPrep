## What Big-O measures

Asymptotic analysis describes how the running time or memory of an algorithm **grows** with the input size `n`, ignoring constant factors and lower-order terms. It answers "what happens when the input becomes ten times larger?", not "how many milliseconds does it take?".

- **O(f(n))** — an upper bound: for large enough `n` the cost is at most `c · f(n)`.
- **Ω(f(n))** — a lower bound: the cost is at least `c · f(n)`.
- **Θ(f(n))** — a tight bound: both at once.

In interviews "Big-O" usually means the tight bound of the worst case. `3n² + 10n + 7` is `O(n²)`: the constants and `10n` stop mattering as `n` grows.

## Common classes

| Class | Name | Example | n = 1 000 → n = 1 000 000 |
|---|---|---|---|
| `O(1)` | constant | array index, `Map.get` (average) | same |
| `O(log n)` | logarithmic | binary search, balanced tree lookup | ×2 |
| `O(n)` | linear | one pass over an array | ×1 000 |
| `O(n log n)` | linearithmic | merge sort, heap sort | ×2 000 |
| `O(n²)` | quadratic | nested loops over the same array | ×1 000 000 |
| `O(2ⁿ)` | exponential | all subsets, naive recursive Fibonacci | infeasible |

Rules for reading code:

- sequential blocks add up, and the larger term wins: `O(n) + O(n²) = O(n²)`;
- nested loops multiply: a loop over `n` inside a loop over `m` is `O(n·m)`;
- a loop that halves the range each step is `O(log n)`;
- **different inputs get different letters**: comparing two arrays is `O(a·b)`, not `O(n²)`.

```js
function hasDuplicate(items) {
  const seen = new Set();          // O(n) extra memory
  for (const item of items) {      // n iterations
    if (seen.has(item)) return true; // O(1) on average
    seen.add(item);
  }
  return false;                    // O(n) time overall
}
```

The nested-loop version needs no memory but is `O(n²)`. Trading memory for time like this is the most common optimisation in interview tasks.

## Best, average and worst case

One algorithm can have different costs on different inputs. Quicksort is `O(n log n)` on average and `O(n²)` in the worst case (already sorted input with a naive pivot). A hash table lookup is `O(1)` on average and `O(n)` when every key collides. Say which case you mean.

## Space complexity

Memory counts too: extra arrays, hash sets, and the **call stack** of recursion. A recursive DFS on a path-shaped tree of depth `n` uses `O(n)` stack frames even though it allocates nothing explicitly. In-place algorithms use `O(1)` extra space.

## Amortised analysis

Amortised cost is the average cost per operation over **any** sequence of operations, in the worst case. It is not an average over random inputs.

The classic example is a dynamic array (a JS array, `ArrayList`, `std::vector`). It stores items in a fixed-size buffer; when the buffer is full, `push` allocates a buffer twice as large and copies everything.

```js
class DynamicArray {
  constructor() { this.buffer = new Array(1); this.length = 0; }
  push(value) {
    if (this.length === this.buffer.length) {
      const bigger = new Array(this.buffer.length * 2); // O(n) copy, rarely
      for (let i = 0; i < this.length; i++) bigger[i] = this.buffer[i];
      this.buffer = bigger;
    }
    this.buffer[this.length++] = value; // O(1), usually
  }
}
```

Copies happen at sizes 1, 2, 4, 8, … so `n` pushes copy at most `1 + 2 + 4 + … + n < 2n` elements. Total work is `O(n)`, so one push is **amortised O(1)**, even though a single push can cost `O(n)`. If the buffer grew by a constant (+10) instead of a factor, the total would be `O(n²)`.

The same argument explains why a queue built from two stacks has amortised `O(1)` dequeue: every element moves between the stacks at most once.

## Pitfalls

- Hidden loops: `array.includes`, `indexOf`, `splice`, `shift`, spreading `[...arr]` and string concatenation in a loop are all `O(n)` each.
- `O(1)` is not "fast" and `O(n)` is not "slow": for small `n` constants dominate, which is why sorting libraries switch to insertion sort for short runs.
- Big-O ignores the memory hierarchy: a linear scan over a contiguous array often beats a "faster" structure that chases pointers.

## Interview questions

- What is the difference between O, Ω and Θ? Which one do people usually mean?
- What is the complexity of this nested loop where the inner loop starts at `i`? (`n(n−1)/2` → `O(n²)`.)
- Why is `push` on a dynamic array amortised `O(1)`, and what breaks if the array grows by a constant?
- How does recursion affect space complexity?
- When would you pick an `O(n log n)` algorithm over an `O(n)` one?
