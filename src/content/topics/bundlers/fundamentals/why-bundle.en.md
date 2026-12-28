## The problem a bundler solves

A modern frontend app is hundreds or thousands of modules: your own code, npm packages, styles, images, fonts. The browser can load all of that, but loading it as-is is slow and often impossible: npm packages are frequently published as CommonJS, imports use bare specifiers like `react` that the browser cannot resolve, and the source is TypeScript or JSX that no browser runs.

A **bundler** takes one or more entry points, follows every `import` and `require` to build a **module graph**, transforms each module with loaders, and emits a small number of optimized files (**bundles** or **chunks**) plus a tiny runtime that wires the modules together.

## How we got here

Before bundlers, a page listed scripts in order:

```html
<script src="jquery.js"></script>
<script src="plugin.js"></script>
<script src="app.js"></script>
```

Every file shared the global scope, the order was maintained by hand, and one forgotten tag broke the page. Module formats appeared to fix this:

| Format | Where | Loading | Static analysis |
|---|---|---|---|
| IIFE + globals | browser | `<script>` order | none |
| CommonJS (`require`) | Node.js | synchronous, at run time | hard: `require` is a function call |
| AMD (`define`) | browser | asynchronous | limited |
| UMD | both | wrapper that detects the environment | limited |
| ES modules (`import`) | both, native | asynchronous, linked before execution | full: imports are declarations |

ES modules are the standard now, and every browser supports `<script type="module">`. So why bundle at all?

## Why bundling is still worth it

1. **Request waterfalls.** The browser learns about `b.js` only after it downloads and parses `a.js`. A deep graph means many round trips even over HTTP/2; a bundle flattens the graph.
2. **Bare specifiers and npm.** `import React from 'react'` needs resolution through `node_modules`, `package.json` `exports` and conditions. Import maps help, but a large dependency tree still needs a tool.
3. **Transforms.** TypeScript, JSX, modern syntax for older targets, CSS Modules and imports of images all need a build step.
4. **Optimizations that need the whole graph.** Tree shaking, scope hoisting, minification and deduplication only work when the tool sees every module.
5. **Caching.** Content-hashed file names let a CDN cache files forever and invalidate only what changed.
6. **Code splitting.** The bundler decides what goes into the initial load and what is fetched later through `import()`.

## What a bundler does, step by step

```text
entry → resolve → load + loaders → parse → collect dependencies → repeat
      → module graph → chunk graph → optimize → render runtime + chunks → emit assets
```

In webpack and Rspack this is the **compilation**: the `make` phase builds the module graph, the `seal` phase turns it into chunks, optimizes them and produces assets.

## Bundled and unbundled tools

Some tools serve native ES modules in development and bundle only for production. Webpack and Rspack bundle in both modes: development uses the same graph, chunks and runtime as production, with incremental rebuilds and Hot Module Replacement on top. Rspack keeps webpack's model but implements the core in Rust, which is why its builds are several times faster while most webpack configuration still works.

```js
// rspack.config.mjs — the minimum: one entry, one output directory
export default {
  entry: './src/index.js',
  output: { path: new URL('./dist', import.meta.url).pathname },
};
```

## Interview questions

- Why bundle when every browser supports ES modules natively?
- What is the difference between CommonJS and ES modules, and why does it matter for tree shaking?
- Name the main phases a bundler goes through from entry to emitted files.
- What problems did module formats solve compared to ordered `<script>` tags?
