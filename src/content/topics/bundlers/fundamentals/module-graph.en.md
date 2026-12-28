## Modules and dependencies

To webpack and Rspack, a **module** is any file that takes part in the build: JavaScript, TypeScript, CSS, an image, a JSON file. A **dependency** is a reference from one module to another. The parser recognizes many kinds:

| Syntax | Dependency kind | Edge |
|---|---|---|
| `import x from './a'` | ESM static import | synchronous |
| `export { y } from './b'` | ESM re-export | synchronous |
| `require('./c')` | CommonJS | synchronous |
| `import('./d')` | dynamic import | asynchronous, starts a new chunk |
| `new URL('./e.png', import.meta.url)` | asset URL | asset |
| `@import './f.css'`, `url(./g.svg)` | CSS dependency | synchronous |

Starting from each entry, the compiler resolves a dependency to a file, loads and transforms it, parses it, finds its own dependencies and repeats. The result is the **module graph**: modules are nodes, dependencies are directed edges. A module is identified by its resolved path plus the loaders and query applied to it, so the same file processed by two different loader chains becomes two modules.

## Resolution

Resolution turns a request string into an absolute path. Webpack uses `enhanced-resolve`; Rspack has a Rust port of the same algorithm, so the options are the same.

- **Relative** (`./utils`, `../api`) — resolved against the directory of the importing file.
- **Absolute** (`/src/x.js`) — a filesystem path.
- **Module** (`react`, `lodash/debounce`) — searched in `resolve.modules`, by default the `node_modules` directories walking up from the importer.

For a path without an extension the resolver tries `resolve.extensions` in order; for a directory it reads `package.json` or falls back to `resolve.mainFiles` (`index`).

```js
export default {
  resolve: {
    extensions: ['.ts', '.tsx', '.js'],
    alias: { '@': path.resolve(import.meta.dirname, 'src') },
    conditionNames: ['import', 'browser', 'default'],
  },
};
```

### `package.json` `exports`

When a package declares `exports`, it is the only public surface: deep imports that it does not list fail. Each entry can branch on **conditions**:

```json
{
  "exports": {
    ".": { "import": "./dist/index.mjs", "require": "./dist/index.cjs" },
    "./debounce": "./dist/debounce.mjs"
  }
}
```

The resolver walks the conditions in the object's order and takes the first one present in `resolve.conditionNames`. Without `exports`, the fields in `resolve.mainFields` (`browser`, `module`, `main` for web targets) are used.

## Cycles

ES modules allow circular imports: `a` imports `b` and `b` imports `a`. The bundler includes each module once and the runtime caches a module before executing it, so a cycle does not loop forever. It can still break at run time: during the cycle one module sees the other's bindings before they are initialized, which gives `undefined` with CommonJS or a `ReferenceError` (temporal dead zone) with `let`/`const`/`class` exports. Tools such as `circular-dependency-plugin` report cycles; Rsdoctor shows them in its graph view.

## Why the graph matters

Every later step works on this graph:

- **chunking** walks it from entries and splits at asynchronous edges;
- **tree shaking** follows which exports each edge actually uses;
- **HMR** walks it backwards from a changed module to find who accepts the update;
- **incremental rebuilds** rebuild only changed modules and reuse the rest.

A typical interview exercise is to build the graph yourself: depth-first traversal from an entry, a `visiting` set to detect a cycle and a post-order list that gives a topological order — dependencies before dependents, the order in which the modules must execute.

## Interview questions

- What is a module and what is a dependency to a bundler? Which syntaxes create dependencies?
- How does the resolver find `lodash/debounce`? What changes when the package has an `exports` field?
- What happens with circular imports at build time and at run time?
- Why can the same file appear in the graph as two different modules?
