## Topological sort

A **topological order** of a directed graph lists the vertices so that every edge `u → v` goes from an earlier vertex to a later one. It exists **only for a DAG** (directed acyclic graph); a cycle makes it impossible. Typical uses: build systems and bundlers (compile dependencies first), task schedulers, package managers installing dependencies, spreadsheet cell recalculation, course prerequisites.

A DAG can have many valid orders. For `a → c, b → c` both `a, b, c` and `b, a, c` are correct, so tests should check the order's validity, not compare with one answer.

### Kahn's algorithm (BFS)

1. Count the **in-degree** (number of incoming edges) of every vertex.
2. Put every vertex with in-degree 0 into a queue.
3. Repeatedly take a vertex, append it to the result and decrement the in-degree of its neighbours; a neighbour that reaches 0 joins the queue.
4. If the result has fewer vertices than the graph, the rest are on a cycle.

```js
function topoSort(nodes, edges) {
  const indegree = new Map(nodes.map((n) => [n, 0]));
  const next = new Map(nodes.map((n) => [n, []]));
  for (const [u, v] of edges) { next.get(u).push(v); indegree.set(v, indegree.get(v) + 1); }
  const queue = nodes.filter((n) => indegree.get(n) === 0);
  const order = [];
  for (let head = 0; head < queue.length; head++) {
    const u = queue[head];
    order.push(u);
    for (const v of next.get(u)) {
      indegree.set(v, indegree.get(v) - 1);
      if (indegree.get(v) === 0) queue.push(v);
    }
  }
  if (order.length !== nodes.length) throw new Error('Graph has a cycle');
  return order;
}
```

### DFS variant

Run DFS and append a vertex to a list **after** all its descendants are finished (post-order); the reversed list is a topological order. Cycle detection uses the grey/black colouring: meeting a grey vertex means a back edge. Both variants are `O(V + E)`.

## Dijkstra's algorithm

BFS finds shortest paths when every edge costs 1. With **non-negative weights** use Dijkstra. It keeps a tentative distance for every vertex and repeatedly **settles** the unsettled vertex with the smallest distance, relaxing its outgoing edges:

```
relax(u, v, w): if dist[u] + w < dist[v] then dist[v] = dist[u] + w
```

The "smallest distance" vertex comes from a **min-priority queue**. JavaScript has none, so implementations either use a binary heap or, for small graphs, a linear scan.

```js
function dijkstra(graph, source) {           // graph: { a: [['b', 4], ['c', 1]], ... }
  const dist = Object.fromEntries(Object.keys(graph).map((v) => [v, Infinity]));
  dist[source] = 0;
  const heap = new MinHeap((x, y) => x[0] - y[0]);
  heap.push([0, source]);
  while (heap.size) {
    const [d, u] = heap.pop();
    if (d > dist[u]) continue;               // stale entry: u was already settled cheaper
    for (const [v, w] of graph[u]) {
      if (d + w < dist[v]) {
        dist[v] = d + w;
        heap.push([dist[v], v]);             // lazy insert instead of decrease-key
      }
    }
  }
  return dist;
}
```

With a binary heap it runs in `O((V + E) log V)`; with a linear scan instead of a heap, `O(V²)`, which is fine for dense graphs. Keep a `prev` map during relaxation to reconstruct the path.

### Why negative edges break it

Dijkstra assumes that once a vertex is settled, no later path can be shorter, because extending a path never makes it cheaper. A negative edge violates that. Example: `s → a` costs 2, `s → b` costs 3, `b → a` costs −2. Dijkstra settles `a` at 2, but the real distance is 1.

## Choosing a shortest-path algorithm

| Graph | Algorithm | Complexity |
|---|---|---|
| Unweighted | BFS | `O(V + E)` |
| Weights 0 or 1 | 0-1 BFS with a deque | `O(V + E)` |
| Non-negative weights | Dijkstra with a heap | `O((V + E) log V)` |
| Negative weights, detect negative cycles | Bellman-Ford | `O(V · E)` |
| DAG, any weights | relax in topological order | `O(V + E)` |
| All pairs, small V | Floyd-Warshall | `O(V³)` |
| Good heuristic available (maps, games) | A* | depends on the heuristic |

Network routing uses the same ideas: link-state protocols such as OSPF run Dijkstra over the network map, while distance-vector protocols are close to Bellman-Ford.

## Interview questions

- Which graphs have a topological order, and how do you detect when one does not exist?
- Explain Kahn's algorithm. Why can there be several correct answers?
- Why does Dijkstra need non-negative weights? Give a counterexample.
- What is the complexity of Dijkstra with a binary heap, and why skip stale heap entries?
- When is BFS enough instead of Dijkstra?
