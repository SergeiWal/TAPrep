## The problem

Many UI structures are trees: menus with submenus, file explorers, comment threads, nested form groups, organisation charts, the DOM and the React element tree itself. Client code wants to treat a single item and a group of items **the same way**: "render it", "count it", "is anything inside invalid?" — without `if (isFolder)` checks everywhere.

## Classic OOP shape

Composite composes objects into tree structures and lets clients work with them as if they were individual objects. Participants: the **Component** interface, **Leaf** (no children, does the real work), **Container/Composite** (holds children and delegates to them, then aggregates the results), and the **Client**, which only knows the Component interface.

```ts
interface FileNode { size(): number; }

class File implements FileNode {
  constructor(public name: string, private bytes: number) {}
  size() { return this.bytes; }
}

class Folder implements FileNode {
  private children: FileNode[] = [];
  constructor(public name: string) {}
  add(node: FileNode) { this.children.push(node); return this; }
  size() { return this.children.reduce((sum, child) => sum + child.size(), 0); }
}

const root = new Folder('src').add(new File('a.ts', 100)).add(new Folder('ui').add(new File('b.tsx', 50)));
root.size(); // 150 — the client does not care what is a file and what is a folder
```

The recursion is hidden inside `Folder.size()`: each container asks its children, which may be containers themselves.

## Composite in JavaScript: recursive functions over data

In functional style the tree is plain data, and operations are recursive functions. Nodes share a shape, usually with an optional `children` array:

```js
const tree = {
  name: 'src', children: [
    { name: 'a.ts', size: 100 },
    { name: 'ui', children: [{ name: 'b.tsx', size: 50 }] },
  ],
};

const totalSize = (node) =>
  node.children ? node.children.reduce((sum, child) => sum + totalSize(child), 0) : node.size;

const mapTree = (node, fn) =>
  node.children ? { ...fn(node), children: node.children.map((c) => mapTree(c, fn)) } : fn(node);

function findPath(node, name, path = []) {
  const here = [...path, node.name];
  if (node.name === name) return here;
  for (const child of node.children ?? []) {
    const found = findPath(child, name, here);
    if (found) return found;
  }
  return null;
}
```

This keeps data serialisable (it comes straight from JSON) and separates the structure from operations — adding a new operation does not change node classes, which overlaps with the Visitor idea.

## In React

A recursive component is a composite renderer:

```jsx
function TreeItem({ node }) {
  if (!node.children) return <li>{node.name}</li>;
  return (
    <li>
      {node.name}
      <ul>{node.children.map((child) => <TreeItem key={child.name} node={child} />)}</ul>
    </li>
  );
}
```

React's own element tree is a composite: a component renders elements, some of which are host elements (`div`) and some are other components — the reconciler treats them uniformly.

## Trade-offs

| Concern | Note |
|---|---|
| Uniform interface | the leaf may have to implement `add()` meaninglessly (a "safety vs transparency" trade-off in GoF) |
| Deep trees | recursion depth; for huge trees use an explicit stack or flatten (normalised `byId` + `childIds`) |
| Updates | immutable updates of nested trees copy the whole path; normalised state in Redux avoids that |
| Generic constraints | hard to restrict which child types a container accepts |

## Interview questions

- What problem does Composite solve, and what are Leaf and Container?
- Write a function that sums values over a nested tree.
- Why is the React element tree an example of Composite?
- When would you normalise a tree instead of keeping it nested?
