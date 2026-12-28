## Four words that are easy to mix up

| Term | Meaning |
|---|---|
| **Module** | One source file (or a file plus loaders) in the module graph |
| **Chunk** | A group of modules the bundler decided to ship together; an internal object of the compilation |
| **Asset** | A file the compilation emits: a `.js`, `.css`, `.map`, an image, `index.html` |
| **Bundle** | The informal name for the emitted output, usually the JavaScript of one chunk |

One chunk usually produces one JavaScript asset, but it can produce more: a CSS file extracted from it, a source map, a license file.

## Entry

`entry` names the modules the graph starts from. Each named entry creates an **entry chunk** (an *initial* chunk, loaded by the page directly).

```js
export default {
  entry: {
    main: './src/main.ts',
    admin: { import: './src/admin.ts', dependOn: 'shared' },
    shared: ['react', 'react-dom'],
  },
};
```

- A string or an array creates one entry called `main`; an array puts several modules into it.
- `dependOn` says that `admin` loads after `shared`, so modules of `shared` are not duplicated into `admin`.
- Every `import()` reached from an entry creates an **async chunk** (non-initial), loaded on demand.

## Output

`output` decides where and under which names assets are written.

```js
export default {
  output: {
    path: path.resolve(import.meta.dirname, 'dist'),
    filename: '[name].[contenthash:8].js',
    chunkFilename: 'chunks/[id].[contenthash:8].js',
    assetModuleFilename: 'assets/[hash][ext]',
    publicPath: '/static/',
    clean: true,
  },
};
```

| Placeholder | Value |
|---|---|
| `[name]` | entry or chunk name (`main`, or a name from a magic comment) |
| `[id]` | chunk id |
| `[contenthash]` | hash of this asset's content |
| `[fullhash]` | hash of the whole compilation, changes on any change |
| `[ext]`, `[query]` | for asset modules |

`publicPath` is the URL prefix the runtime uses to fetch async chunks and assets. A wrong `publicPath` is the classic reason for "ChunkLoadError: loading chunk 42 failed" after deploying to a CDN or a sub-path. `'auto'` (the default for web targets) derives it from the URL of the current script.

## Mode

`mode` sets a group of defaults at once:

| | `development` | `production` |
|---|---|---|
| `process.env.NODE_ENV` | `'development'` | `'production'` |
| Minification | off | on |
| Module and chunk ids | readable names | deterministic numbers |
| Tree shaking (`usedExports`, `sideEffects`), scope hoisting | off / partial | on |
| `devtool` | `eval`-based in webpack, `cheap-module-source-map` in Rspack 2 | `false` |
| Cache | memory | off |

`mode: 'none'` disables all of them, which is useful to read the raw output.

## Target

`target` says what environment the code runs in: `'web'`, `'webworker'`, `'node'`, `'electron-renderer'`, or a browserslist query (`'browserslist'`). It affects how chunks are loaded (`<script>` / JSONP for the web, `require` for Node), which built-in Node modules are external and which syntax the runtime itself may use. In Rspack 2 the top-level `target` also sets the default targets of the built-in SWC loader and the Lightning CSS minimizer.

## Putting it together

For `entry: { main: './src/index.js' }` with one `import('./chart')` inside, the output is typically:

```text
dist/main.3f9a1c2e.js         entry chunk: runtime + index.js + its static imports
dist/chunks/481.9b0d77aa.js   async chunk: chart.js and what only it imports
dist/main.3f9a1c2e.js.map     source map
```

Adding `optimization.runtimeChunk: 'single'` moves the runtime into its own `runtime.[contenthash].js`, which matters for caching, and `splitChunks` can move shared `node_modules` into a vendor chunk.

## Interview questions

- What is the difference between a module, a chunk, an asset and a bundle?
- What creates an initial chunk and what creates an async chunk?
- What does `publicPath` do, and what error appears when it is wrong?
- Which defaults does `mode: 'production'` switch on?
