## Graph vocabulary

A **graph** is a set of vertices `V` and edges `E`. Edges can be **directed** (a follows b) or **undirected** (a is friends with b), **weighted** (road length) or unweighted. A tree is a connected acyclic undirected graph; a DAG is a directed acyclic graph. Many interview problems are graphs in disguise: a grid (each cell connects to its 4 neighbours), module imports, word ladders, state machines.

## Representations

| | Adjacency list | Adjacency matrix | Edge list |
|---|---|---|---|
| Memory | `O(V + E)` | `O(V²)` | `O(E)` |
| Is there an edge u → v? | `O(deg u)` | `O(1)` | `O(E)` |
| Iterate neighbours of u | `O(deg u)` | `O(V)` | `O(E)` |
| Best for | sparse graphs (most real ones) | dense graphs, small V | Kruskal's MST, input format |

```js
// adjacency list from an edge list
function buildGraph(edges, directed = false) {
  const graph = new Map();
  const add = (u, v) => { if (!graph.has(u)) graph.set(u, []); graph.get(u).push(v); };
  for (const [u, v] of edges) {
    add(u, v);
    if (directed) { if (!graph.has(v)) graph.set(v, []); } else add(v, u);
  }
  return graph;
}
```

## Breadth-first search

BFS explores the graph in **layers**: first the start, then all vertices one edge away, then two edges away. It uses a **queue**. Because layers are processed in order, the first time BFS reaches a vertex it is via a shortest path in edge count, so BFS solves **shortest path in an unweighted graph**.

```js
function bfsDistances(graph, start) {
  const dist = new Map([[start, 0]]);
  const queue = [start];
  for (let head = 0; head < queue.length; head++) {   // head index instead of shift()
    const u = queue[head];
    for (const v of graph.get(u) ?? []) {
      if (!dist.has(v)) {          // mark when enqueued, not when dequeued
        dist.set(v, dist.get(u) + 1);
        queue.push(v);
      }
    }
  }
  return dist;
}
```

Mark a vertex as visited **when you enqueue it**; marking on dequeue lets the same vertex enter the queue many times. To reconstruct the path, store `parent[v] = u` and walk back from the target.

## Depth-first search

DFS goes as deep as possible along one branch before backtracking. It uses a **stack**, either the call stack (recursion) or an explicit array.

```js
function dfs(graph, start, visit) {
  const visited = new Set();
  const stack = [start];
  while (stack.length) {
    const u = stack.pop();
    if (visited.has(u)) continue;
    visited.add(u);
    visit(u);
    for (const v of graph.get(u) ?? []) if (!visited.has(v)) stack.push(v);
  }
}
```

Recursive DFS is shorter but can overflow the stack on deep graphs (a path of 100 000 vertices). DFS does **not** find shortest paths. It is the tool for: connected components, cycle detection, topological order, path existence, flood fill, and backtracking (generating permutations, solving puzzles).

**Cycle detection in a directed graph** uses three colours: white (unvisited), grey (on the current DFS path), black (finished). An edge to a grey vertex is a back edge, which means a cycle. In an undirected graph, an edge to a visited vertex that is not the parent means a cycle.

## BFS or DFS?

| Question | Use |
|---|---|
| Fewest steps / edges between two vertices | BFS |
| Nearest target from many starts (multi-source) | BFS seeded with all starts |
| Any path, connectivity, number of islands | either |
| Cycle detection, topological sort | DFS (or Kahn's BFS for topo sort) |
| All solutions, backtracking | DFS |
| Weighted shortest path | neither: Dijkstra |

Both run in `O(V + E)` time with an adjacency list and `O(V)` memory for the visited set and the queue or stack. On a grid of `R × C` cells this is `O(R · C)`.

## Grid problems

A grid needs no explicit graph: neighbours are computed with direction vectors, and the visited set can be a 2D boolean array or the grid itself (mark cells as you go).

```js
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
for (const [dr, dc] of DIRS) {
  const r = row + dr, c = col + dc;
  if (r < 0 || c < 0 || r >= rows || c >= cols || grid[r][c] === '#') continue;
  // visit (r, c)
}
```

## Interview questions

- Why does BFS find the shortest path in an unweighted graph, but DFS does not?
- When should a vertex be marked visited in BFS, and what goes wrong otherwise?
- Adjacency list or matrix: which do you choose and why?
- How do you detect a cycle in a directed graph?
- What is the complexity of BFS/DFS, and how does recursion depth affect DFS?
