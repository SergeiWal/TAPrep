## The idea

Binary search finds a target in a **sorted** array by halving the search range each step: compare with the middle element and discard the half that cannot contain the answer. `n = 1 000 000` needs at most 20 comparisons: `O(log n)` time, `O(1)` memory.

The idea is easy; the details are where bugs live. The reliable way to write it is to fix an **invariant** about the range and make every line preserve it.

## Classic search with a closed range

```js
function binarySearch(arr, target) {
  let lo = 0, hi = arr.length - 1;          // invariant: if target exists, it is in [lo, hi]
  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) lo = mid + 1;    // target is right of mid
    else hi = mid - 1;                      // target is left of mid
  }
  return -1;
}
```

`lo + ((hi - lo) >> 1)` avoids integer overflow in languages with fixed-size integers; in JS `(lo + hi) >> 1` is fine for array indexes. The loop condition `lo <= hi` matches the closed range `[lo, hi]`: when `lo > hi` the range is empty.

## Lower bound and upper bound

Often you need a **position**, not a match: the first index where `arr[i] >= x` (lower bound) or `arr[i] > x` (upper bound). These answer "where would `x` be inserted", "first occurrence", "last occurrence" and "how many elements equal `x`" (`upper - lower`).

```js
// first index i with arr[i] >= x; arr.length if none
function lowerBound(arr, x) {
  let lo = 0, hi = arr.length;              // half-open range [lo, hi)
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (arr[mid] < x) lo = mid + 1;         // mid is too small, answer is right of it
    else hi = mid;                          // mid might be the answer, keep it
  }
  return lo;
}
```

The half-open range `[lo, hi)` starting at `hi = arr.length` naturally returns `arr.length` when every element is smaller. Upper bound differs in one character: `arr[mid] <= x`.

| Question | Formula |
|---|---|
| First index of `x` | `i = lowerBound(x)`; valid if `arr[i] === x` |
| Last index of `x` | `upperBound(x) - 1`; valid if that element is `x` |
| Count of `x` | `upperBound(x) - lowerBound(x)` |
| Insert position keeping order | `lowerBound(x)` (or `upperBound` to insert after equals) |
| Largest element `< x` | `arr[lowerBound(x) - 1]` |

## Searching on the answer

Binary search works on any **monotonic predicate**, not just arrays: if `ok(k)` is false for small `k` and true from some point on, binary search finds the first true `k` in `O(log range)` evaluations. Examples: the minimum speed to eat all bananas in `h` hours, the smallest capacity to ship packages in `d` days, the integer square root, the first bad build in a series (`git bisect` is exactly this).

```js
function firstTrue(lo, hi, ok) {           // assumes ok(hi) is true
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (ok(mid)) hi = mid; else lo = mid + 1;
  }
  return lo;
}
```

## Rotated sorted array

`[4, 5, 6, 7, 0, 1, 2]` is sorted and then rotated. At any `mid`, **one half is still sorted**: if `arr[lo] <= arr[mid]` the left half is sorted, otherwise the right half is. Check whether the target lies within the sorted half's bounds; if yes go there, if not go to the other half. Still `O(log n)` (with distinct elements; duplicates can force `O(n)`).

## Common bugs

- `while (lo < hi)` with `hi = mid - 1`, or `lo <= hi` with `hi = mid`: mixing range conventions causes infinite loops or skipped elements.
- `lo = mid` instead of `mid + 1` when `mid` rounds down: two-element ranges loop forever.
- Forgetting that the input must be sorted by the same key and order as the comparison.
- Linear "fix-ups" after the search (`while (arr[i - 1] === x) i--`), which make it `O(n)` on many duplicates; use lower bound instead.

## Interview questions

- What invariant does your binary search maintain, and how does it pick `<` versus `<=`?
- How do you find the first and last occurrence of a value in `O(log n)`?
- What is "binary search on the answer"? Give an example.
- How do you search a rotated sorted array?
- Why does a naive `lo = mid` cause an infinite loop?
