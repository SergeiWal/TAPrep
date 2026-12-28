## What a trie is

A **trie** (prefix tree, from re*trie*val) stores a set of strings character by character. Each edge is labelled with a character; the path from the root to a node spells a prefix, and a flag marks nodes where a complete word ends. Words with a common prefix share the path for it.

```
insert: car, cart, cat, dog

(root)
 ├─ c ─ a ─ r*─ t*
 │        └─ t*
 └─ d ─ o ─ g*          (* = end of word)
```

```js
class Trie {
  constructor() { this.root = { children: new Map(), end: false }; }
  insert(word) {
    let node = this.root;
    for (const char of word) {
      if (!node.children.has(char)) node.children.set(char, { children: new Map(), end: false });
      node = node.children.get(char);
    }
    node.end = true;
  }
  #walk(prefix) {
    let node = this.root;
    for (const char of prefix) {
      node = node.children.get(char);
      if (!node) return null;
    }
    return node;
  }
  has(word) { return this.#walk(word)?.end === true; }
  startsWith(prefix) { return this.#walk(prefix) !== null; }
}
```

## Costs

All operations cost `O(L)`, where `L` is the length of the word or prefix, **independent of how many words are stored**. A hash set also checks a word in `O(L)` (it must hash every character), so the trie's advantage is not exact lookup but **prefix queries**:

| Operation | Hash set of words | Sorted array | Trie |
|---|---|---|---|
| Exact lookup | `O(L)` average | `O(L log n)` | `O(L)` |
| Has any word with prefix | `O(n · L)` | `O(L log n)` | `O(L)` |
| List all words with prefix | `O(n · L)` | `O(L log n + k)` | `O(L + size of subtree)` |
| Memory | compact | compact | a node per character, high overhead |

## Autocomplete

Autocomplete walks down to the prefix node and then runs a DFS below it, collecting words. Visiting children in sorted character order yields the results in lexicographic order, and the DFS can stop as soon as it has `limit` results.

```js
autocomplete(prefix, limit = 10) {
  const start = this.#walk(prefix);
  const result = [];
  const dfs = (node, path) => {
    if (result.length >= limit) return;
    if (node.end) result.push(path);
    for (const char of [...node.children.keys()].sort()) dfs(node.children.get(char), path + char);
  };
  if (start) dfs(start, prefix);
  return result;
}
```

Real search boxes rank by popularity rather than alphabetically. A common extension stores in each node the top-k completions of its subtree, precomputed, so a keystroke answers in `O(L)` without a DFS.

## Memory trade-offs and variants

A node per character is expensive: in JS every node is an object with a `Map`. Options:

- **Fixed arrays** of 26 children for lowercase Latin letters: fast indexing, wasteful when sparse.
- **Radix tree** (compressed trie, Patricia tree): chains of single-child nodes are merged into one edge labelled with a string. Routers in web frameworks (find-my-way in Fastify, httprouter in Go) match URL paths this way.
- **Ternary search tree**: a BST per character position, lower memory, slower.
- A **binary trie** over the bits of an IP address implements **longest-prefix match** in IP routing tables: walk the address bits and remember the last node that ended a route prefix.

## Where tries show up

- Autocomplete and spell-check suggestions.
- Word games: Boggle and word-search solving prune the search as soon as the current path is not a prefix of any word.
- URL routers and IP routing (longest-prefix match).
- Counting distinct substrings (suffix tries and suffix trees).

For the frontend: a client-side search box with a few thousand entries can use a trie for instant prefix suggestions; with tens of thousands it is often enough to keep a sorted array and binary search for the prefix range.

## Interview questions

- What is the complexity of insert and lookup in a trie, and what does it depend on?
- Why use a trie instead of a hash set for autocomplete?
- How do you return completions in lexicographic order and stop after `k`?
- What is a radix tree and why does it save memory?
- How would you implement "delete a word" without breaking other words with the same prefix?
