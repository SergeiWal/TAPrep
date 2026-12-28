## Recursion

A recursive function solves a problem by calling itself on smaller instances. It needs a **base case** that stops the recursion and a **recursive step** that makes progress towards it.

```js
function depth(node) {
  if (!node) return 0;                                  // base case
  return 1 + Math.max(depth(node.left), depth(node.right)); // smaller subproblems
}
```

Each call adds a frame to the call stack, so recursion uses `O(depth)` memory. JS engines limit the stack to roughly ten thousand frames (it depends on the engine and frame size), and exceeding it throws `RangeError: Maximum call stack size exceeded`. The ES2015 spec defines proper tail calls, but only Safari ships them, so in practice deep recursion must be rewritten with an explicit stack or a loop.

Recursion is natural for trees, divide and conquer (merge sort, quicksort), and **backtracking**: building a solution step by step and undoing the last choice when it fails (permutations, subsets, N-queens, sudoku).

## When plain recursion explodes

```js
const fib = (n) => (n < 2 ? n : fib(n - 1) + fib(n - 2));
```

`fib(n)` calls `fib(n-1)` and `fib(n-2)`, which both call `fib(n-3)`, and so on. The call tree has about `φⁿ ≈ 1.6ⁿ` nodes: `fib(50)` makes billions of calls even though there are only 51 distinct subproblems. The problem has **overlapping subproblems**.

## Dynamic programming

Dynamic programming (DP) applies when a problem has:

1. **optimal substructure**: the optimal answer is built from optimal answers to subproblems;
2. **overlapping subproblems**: the same subproblems recur many times.

DP solves each subproblem once and stores the result. Two styles:

| | Memoization (top-down) | Tabulation (bottom-up) |
|---|---|---|
| Shape | recursion + cache | loops filling a table |
| Order | natural, driven by the recursion | you must find an order where dependencies come first |
| Computes | only subproblems actually needed | usually all of them |
| Stack depth | can overflow on large inputs | none |
| Space optimisation | hard | easy: keep only the rows you still need |

```js
// memoization
function fibMemo(n, memo = new Map()) {
  if (n < 2) return n;
  if (!memo.has(n)) memo.set(n, fibMemo(n - 1, memo) + fibMemo(n - 2, memo));
  return memo.get(n);
}

// tabulation with O(1) space: only the last two values are needed
function fibIter(n) {
  let [a, b] = [0, 1];
  for (let i = 0; i < n; i++) [a, b] = [b, a + b];
  return a;
}
```

## A recipe for DP problems

1. **Define the state**: what does `dp[i]` (or `dp[i][j]`) mean, in words?
2. **Write the transition**: how is `dp[i]` computed from smaller states?
3. **Set base cases**.
4. **Choose the order** so dependencies are computed first, and where the answer is.
5. **Optimise space** if each row depends only on the previous one.

**Coin change** (fewest coins to make `amount`): `dp[a]` is the minimum number of coins for amount `a`; `dp[0] = 0`; `dp[a] = 1 + min(dp[a - c])` over coins `c ≤ a`. Greedy (take the largest coin first) fails: with coins `[1, 3, 4]` and amount 6, greedy takes `4 + 1 + 1` (3 coins) while the optimum is `3 + 3` (2 coins).

```js
function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}
```

**Longest common subsequence** of strings `a` and `b`: `dp[i][j]` is the LCS length of the prefixes `a[0..i)` and `b[0..j)`. If `a[i-1] === b[j-1]` then `dp[i][j] = dp[i-1][j-1] + 1`, otherwise `max(dp[i-1][j], dp[i][j-1])`. `O(m · n)` time; space drops to `O(min(m, n))` with two rows. Diff tools (and React-like list diffing in theory) build on the same idea; edit distance (Levenshtein) is its cousin.

## Classic DP families

| Family | Examples |
|---|---|
| 1D sequences | climbing stairs, house robber, max subarray (Kadane), longest increasing subsequence |
| Two strings | LCS, edit distance, regex/wildcard matching |
| Knapsack | 0/1 knapsack, subset sum, coin change, partition equal subset |
| Grids | unique paths, minimum path sum |
| Intervals | burst balloons, matrix-chain multiplication |

## Interview questions

- What two properties make a problem suitable for DP?
- Compare memoization and tabulation. When can memoization overflow the stack?
- Why does naive recursive Fibonacci take exponential time, and what does memoization make it?
- Why does greedy fail for coin change with arbitrary denominations?
- How do you reduce LCS from `O(m · n)` to `O(n)` memory?
