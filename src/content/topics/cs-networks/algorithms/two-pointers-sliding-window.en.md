## Why these patterns exist

Many array and string problems have an obvious `O(n²)` solution: check every pair or every subarray. Two pointers and sliding windows turn them into `O(n)` by moving indexes **monotonically**: each pointer only moves forward, so together they make at most `2n` steps. The key is to argue why skipping the pairs you never examine is safe.

## Two pointers from both ends

On a **sorted** array, find two numbers that sum to a target:

```js
function pairWithSum(sorted, target) {
  let left = 0, right = sorted.length - 1;
  while (left < right) {
    const sum = sorted[left] + sorted[right];
    if (sum === target) return [left, right];
    if (sum < target) left++;   // sorted[left] is too small even with the largest partner
    else right--;               // sorted[right] is too big even with the smallest partner
  }
  return null;
}
```

Each move discards an element that cannot be part of any answer, so nothing is missed. Same pattern: reverse an array in place, check a palindrome, "container with most water", 3Sum (sort, fix one element, two pointers on the rest: `O(n²)` instead of `O(n³)`).

## Fast and slow pointers

Two pointers moving in the same direction at different speeds or roles:

- **Remove duplicates in place** from a sorted array: `slow` marks the end of the unique prefix, `fast` scans; copy when `arr[fast] !== arr[slow - 1]`.
- **Move zeros to the end**, partition by a predicate (the core of quicksort's partition).
- **Linked lists**: the middle node (fast moves 2, slow 1), cycle detection (Floyd).

## Sliding window

A window is a contiguous range `[left, right]`. The right edge extends one step at a time; the left edge moves forward when the window breaks a condition. Each element enters and leaves the window once: `O(n)`.

**Fixed size** (`k`): maximum sum of `k` consecutive elements. Add the incoming element, subtract the outgoing one.

```js
function maxSumOfK(nums, k) {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += nums[i];
  let best = sum;
  for (let i = k; i < nums.length; i++) {
    sum += nums[i] - nums[i - k];
    best = Math.max(best, sum);
  }
  return best;
}
```

**Variable size**: longest substring without repeating characters. Extend `right`; while the window contains a duplicate, shrink from `left`. A faster variant stores the last index of each character and jumps `left` directly.

```js
function lengthOfLongestSubstring(s) {
  const lastIndex = new Map();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    const seen = lastIndex.get(s[right]);
    if (seen !== undefined && seen >= left) left = seen + 1;   // jump past the duplicate
    lastIndex.set(s[right], right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}
```

Variable windows solve "the longest/shortest subarray such that…" when the condition is **monotonic**: if a window is valid, every smaller window inside it is valid too (or vice versa). Sums with negative numbers break this, and need prefix sums with a hash map instead.

The same idea runs in production: a sliding-window **rate limiter** keeps timestamps of recent requests and drops those older than the window from the front of a queue.

## Merge intervals: sort, then sweep

"Merge overlapping intervals" combines sorting with a single pointer sweep. After sorting by start, an interval overlaps the current merged one exactly when its start is ≤ the current end.

```js
function mergeIntervals(intervals) {
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const out = [];
  for (const [start, end] of sorted) {
    const last = out[out.length - 1];
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else out.push([start, end]);
  }
  return out;
}
```

`O(n log n)` for the sort plus `O(n)` for the sweep. Note `Math.max`: an interval can be fully contained in the previous one. Related: insert an interval, meeting rooms (can one person attend all?), the minimum number of rooms (sweep over sorted start and end events).

## Choosing the pattern

| Signal in the problem | Pattern |
|---|---|
| Sorted array, pair/triple with a sum | two pointers from both ends |
| In-place filtering, deduplication, partition | fast/slow pointers |
| Contiguous subarray or substring, "longest/shortest/max with condition" | sliding window |
| Fixed window length `k` | fixed sliding window |
| Overlaps, schedules, ranges | sort + sweep |
| Subarray sum with negative numbers | prefix sums + hash map |

## Interview questions

- Why is the two-pointer pair-sum correct, that is, why can't it skip a valid pair?
- What property must a condition have for a variable sliding window to work?
- Find the longest substring without repeating characters in `O(n)`.
- Merge overlapping intervals and explain the complexity.
- How would you count subarrays with sum `k` when numbers can be negative?
