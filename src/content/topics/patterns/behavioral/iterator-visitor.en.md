## Iterator

Iterator lets you traverse the elements of a collection **without exposing its underlying representation** (list, tree, graph, paginated API). The client asks "next?" and gets values; how they are stored stays hidden.

Classic shape: an **Iterator** interface (`hasNext()`, `next()`), a **Concrete Iterator** that tracks position, and an **Iterable Collection** with `createIterator()`.

## Iterator in JavaScript: the protocol and generators

JavaScript builds the pattern into the language. An object is **iterable** if it has a `[Symbol.iterator]()` method returning an **iterator** — an object with `next()` that returns `{ value, done }`. `for…of`, spread, destructuring, `Array.from`, `Promise.all` and `new Map(iterable)` all consume this protocol.

**Generators** are the easy way to write iterators: `function*` pauses at each `yield`.

```js
function* walk(node) {                 // depth-first traversal of a tree
  yield node.name;
  for (const child of node.children ?? []) yield* walk(child);
}

const tree = { name: 'root', children: [{ name: 'a', children: [{ name: 'a1' }] }, { name: 'b' }] };
[...walk(tree)]; // ['root', 'a', 'a1', 'b']
```

Generators are **lazy**: values are produced on demand, so infinite sequences are fine as long as the consumer stops.

```js
function* naturals() { let n = 1; while (true) yield n++; }
function* take(iterable, n) {
  if (n <= 0) return;
  for (const x of iterable) { yield x; if (--n === 0) return; }
}
[...take(naturals(), 3)]; // [1, 2, 3]
```

**Async iterators** (`Symbol.asyncIterator`, `for await…of`, `async function*`) fit paginated APIs and streams: `for await (const page of fetchPages(url)) render(page)`. The iterator hides the cursor logic.

## Visitor

Visitor separates **operations** from the **object structure** they work on. You can add a new operation over a structure (an AST, a document tree, a scene graph) without changing the node classes.

Classic shape: each **Element** has `accept(visitor)`, which calls the matching method `visitor.visitNumber(this)` — this is **double dispatch**: the operation chosen depends on both the visitor and the element type. Each **Concrete Visitor** implements one operation for all element types.

```ts
interface Visitor<R> { visitNum(n: Num): R; visitAdd(a: Add): R; }
class Num { constructor(public value: number) {} accept<R>(v: Visitor<R>) { return v.visitNum(this); } }
class Add { constructor(public left: Expr, public right: Expr) {} accept<R>(v: Visitor<R>) { return v.visitAdd(this); } }
type Expr = Num | Add;

const evaluate: Visitor<number> = {
  visitNum: (n) => n.value,
  visitAdd: (a) => a.left.accept(evaluate) + a.right.accept(evaluate),
};
```

## Visitor in JavaScript: a handler map by `type`

With plain data nodes tagged by `type`, a visitor is an object of functions keyed by node type, and dispatch is a lookup — the JavaScript version of pattern matching:

```js
const visit = (node, visitor) => visitor[node.type](node, (child) => visit(child, visitor));

const evaluator = {
  num: (n) => n.value,
  add: (n, rec) => rec(n.left) + rec(n.right),
  mul: (n, rec) => rec(n.left) * rec(n.right),
};
const printer = {
  num: (n) => String(n.value),
  add: (n, rec) => `(${rec(n.left)} + ${rec(n.right)})`,
  mul: (n, rec) => `${rec(n.left)} * ${rec(n.right)}`,
};
```

This is how the frontend toolchain works: **Babel plugins** and **ESLint rules** are visitors — objects like `{ CallExpression(path) { … } }` applied to the AST while the tool traverses it. PostCSS plugins, `remark`/`rehype` (markdown) and TypeScript transformers follow the same idea.

## Trade-offs

| | Iterator | Visitor |
|---|---|---|
| Solves | how to walk a structure | what to do at each node |
| Adding | new traversal orders | new operations (cheap); new node types (every visitor changes) |
| JS form | `Symbol.iterator`, generators, `for…of` | handler map by `type`, AST visitors |

The two combine naturally: an iterator walks the tree, a visitor decides the action at each node. Visitor's weakness is the mirror of Abstract Factory's: a new node type forces changes in every visitor.

## Interview questions

- What does an object need to be usable in `for…of`?
- Why are generators lazy, and how do you take the first N items from an infinite generator?
- What is double dispatch in the classic Visitor, and how does a handler map replace it in JS?
- Where does the frontend toolchain use Visitor?
