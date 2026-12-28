## `import()` as an expression

Static `import` declarations must be at the top level and use string literals. The **`import(specifier)`** expression loads a module at runtime and returns a promise of its **namespace object**:

```js
button.addEventListener('click', async () => {
  const { openEditor } = await import('./editor.js');
  openEditor();
});
```

It works in both ES modules and CommonJS files, accepts any expression as the specifier, and can be used inside functions, conditions and loops.

| | Static `import` | Dynamic `import()` |
|---|---|---|
| Position | top level only | anywhere |
| Specifier | string literal | any expression |
| Timing | before the importing module runs | when the expression is evaluated |
| Result | bindings in scope | promise of the namespace object |
| Failure | the whole graph fails to load | the promise rejects; you can catch it |
| Tree shaking | precise | coarse: the whole module is kept |

## The namespace object

The promise resolves to the same kind of object as `import * as ns`: named exports as properties, the default export under the key `default`.

```js
const module = await import('./chart.js');
module.default; // the default export
module.render;  // a named export
const { default: Chart, render } = await import('./chart.js');
```

## Code splitting and lazy loading

Bundlers (Rspack, webpack, Rollup, esbuild) treat each `import()` with a resolvable specifier as a **split point**: the imported module and its exclusive dependencies go into a separate chunk, downloaded only when the call runs. This is the basis of route-based splitting and of `React.lazy(() => import('./Page'))`.

Patterns:

- **On interaction** — load a rich editor or a chart library when the user opens it.
- **Conditional** — load a polyfill only if a feature is missing: `if (!('IntersectionObserver' in window)) await import('./polyfill.js')`.
- **By locale or platform** — ``await import(`./locales/${lang}.js`)``. Bundlers support template specifiers with a static prefix and create one chunk per matching file.
- **Prefetching** — start the import early (on hover) and await it later; the module is fetched once.

## Caching and identity

A module is evaluated once per realm. Every `import()` of the same resolved URL returns a promise for the **same** namespace object, and a module already loaded statically is not evaluated again. If loading fails (network error), browsers may cache the failure for that URL; retrying usually needs a cache-busting query string or a page reload. Wrapping the loader in a function that caches the promise and clears it on rejection gives control over retries.

## Top-level `await` and its effect on importers

Inside an ES module, `await` at the top level pauses that module's evaluation. Modules that import it — statically or dynamically — do not run until it finishes, while unrelated sibling modules can continue. That makes it convenient to combine with `import()`:

```js
// i18n.js
const lang = navigator.language.startsWith('ru') ? 'ru' : 'en';
export const messages = (await import(`./messages.${lang}.js`)).default;
```

The cost: a slow top-level `await` delays every module that depends on it, so avoid it on the critical path of application start.

## `import.meta`

`import.meta` is an object with metadata about the current module. `import.meta.url` is the module's URL, useful for loading assets relative to the module: `new URL('./data.json', import.meta.url)`. In Node.js there are also `import.meta.dirname`, `import.meta.filename` and `import.meta.resolve()`. Bundlers add their own fields (for example, environment variables).

## Import attributes

Non-JavaScript modules can be imported with **import attributes**, a recent addition: `import data from './data.json' with { type: 'json' }` or `await import('./data.json', { with: { type: 'json' } })`. The attribute tells the host how to interpret the file, which prevents a server from turning an expected JSON file into executable code.

## Interview questions

- What does `import()` return, and how do you get the default export from it?
- How does `import()` enable code splitting? Name typical lazy-loading scenarios.
- How do static and dynamic imports differ in timing, error handling and tree shaking?
- What happens when the same module is imported dynamically twice?
- How does top-level `await` affect the modules that import it?
