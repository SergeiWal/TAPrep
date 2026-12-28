## Trees and the BST property

A **tree** is a connected graph without cycles; one node is the root, every other node has exactly one parent. In a **binary tree** each node has at most two children, `left` and `right`.

A **binary search tree (BST)** adds an ordering invariant: for every node, all keys in its left subtree are smaller and all keys in its right subtree are larger. "Smaller than the parent" is not enough: the invariant is about **whole subtrees**.

```js
// valid:   8          invalid:   8
//        /   \                 /   \
//       3     10              3     10
//      / \                   / \
//     1   6                 1   9   ← 9 > 8, yet it is in the left subtree of 8
```

Search, insert and delete follow one path from the root, so they cost `O(h)` where `h` is the height.

```js
function find(node, key) {
  while (node) {
    if (key === node.value) return node;
    node = key < node.value ? node.left : node.right;
  }
  return null;
}
```

Deleting a node with two children replaces its key with its **in-order successor** (the minimum of the right subtree) and deletes that successor instead.

## Traversals

| Traversal | Order | Typical use |
|---|---|---|
| In-order | left, node, right | BST keys in sorted order, validation |
| Pre-order | node, left, right | copy or serialise a tree |
| Post-order | left, right, node | delete a tree, compute sizes or heights bottom-up |
| Level-order | by depth, with a queue | print by levels, shortest depth, "right side view" |

The first three are DFS and are written recursively or with an explicit stack; level-order is BFS. An in-order traversal of a valid BST yields a strictly increasing sequence, which gives one way to validate a tree. The other passes down a `(min, max)` range:

```js
function isValidBST(node, min = -Infinity, max = Infinity) {
  if (!node) return true;
  if (node.value <= min || node.value >= max) return false;
  return isValidBST(node.left, min, node.value) && isValidBST(node.right, node.value, max);
}
```

## Why balance matters

The height of a BST depends on the insertion order. Insert `1, 2, 3, 4, 5` and the "tree" degenerates into a linked list with `h = n`: every operation becomes `O(n)`. A **balanced** tree keeps `h = O(log n)`, so a million keys need about 20 comparisons.

Self-balancing trees restore balance after each insert or delete with **rotations**, local rearrangements that preserve the in-order sequence:

| Tree | Balance rule | Notes | Where it is used |
|---|---|---|---|
| AVL | subtree heights differ by at most 1 | stricter, faster lookups, more rotations | in-memory indexes, read-heavy |
| Red-black | colouring rules; longest path ≤ 2 × shortest | fewer rotations on writes | `std::map`, Java `TreeMap`, Linux scheduler |
| B-tree / B+ tree | many keys per node, all leaves at one depth | shallow and wide, matches disk pages | databases (PostgreSQL, MySQL InnoDB), file systems |

You are rarely asked to implement a red-black tree in an interview. You are expected to know that balanced trees guarantee `O(log n)`, that they keep keys **ordered** (unlike hash tables), and why databases prefer B-trees: one node is one disk page, so a lookup reads only 3–4 pages even for billions of rows.

## BST versus hash table

| Need | Hash table | Balanced BST |
|---|---|---|
| Exact lookup | `O(1)` average | `O(log n)` |
| Min / max, successor | `O(n)` | `O(log n)` |
| Range query `[a, b]` | `O(n)` | `O(log n + k)` |
| Sorted iteration | sort first | in-order traversal |
| Worst case | `O(n)` with collisions | `O(log n)` guaranteed |

JavaScript has no built-in ordered map; a sorted array with binary search is a common substitute when writes are rare.

## Interview questions

- State the BST invariant precisely. Why does checking each node against its parent fail?
- What is the cost of search in a BST, and when does it degrade to `O(n)`?
- Which traversal returns BST keys in sorted order?
- How do AVL and red-black trees differ, and why do databases use B-trees?
- When would you choose a balanced BST over a hash table?
