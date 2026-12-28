## The goal

A returning visitor should download only what changed since their last visit. The standard setup:

- every JS and CSS file gets a name with a **content hash**: `main.3f9a1c2e.js`;
- those files are served with `Cache-Control: public, max-age=31536000, immutable` — the browser never revalidates them;
- the HTML (or a manifest) that references them is served with `Cache-Control: no-cache`, so it is always checked and points to the newest file names.

A deploy then changes the HTML and the hashed files whose content changed. Everything else stays in the browser cache. This only works if **a file's hash changes exactly when its content changes** — and making that true is the hard part.

## `[contenthash]`

```js
output: {
  filename: '[name].[contenthash:8].js',
  chunkFilename: '[name].[contenthash:8].chunk.js',
},
plugins: [new CssExtractRspackPlugin({ filename: '[name].[contenthash:8].css' })],
```

`[contenthash]` is computed per asset, so the JS and the extracted CSS of one chunk have independent hashes: a style change does not invalidate the script. With `optimization.realContentHash` (on in production) webpack computes the hash from the final bytes after minification, so two builds that produce identical output produce identical names.

## Why hashes change when nothing relevant changed

Three classic causes make a vendor chunk's hash change even though no library was updated.

### 1. Module ids

Every module is referenced by an id: `__webpack_require__(42)`. Webpack 4 assigned incremental numbers in traversal order by default, so adding one import anywhere shifted the ids of many other modules and changed the content of chunks that never changed. Webpack 5 and Rspack default to

```js
optimization: { moduleIds: 'deterministic', chunkIds: 'deterministic' } // production
```

`deterministic` derives a short numeric id from a hash of the module's path relative to the context, so an id depends only on the module itself. `'named'` (development default) uses readable paths, which are stable but long.

### 2. The runtime and its chunk map

The runtime contains a map from async chunk ids to their hashed file names, so it can build `publicPath + "481.9b0d77aa.js"`. If the runtime lives inside the entry chunk, then changing *any* async chunk changes the entry chunk too. Moving the runtime out fixes it:

```js
optimization: { runtimeChunk: 'single' }
```

Now only the tiny `runtime.[contenthash].js` changes; it is often inlined into the HTML to save a request.

### 3. Vendor code mixed with app code

If `react` lives in the same chunk as your components, every app change re-downloads React. A `splitChunks` cache group for stable libraries gives them their own long-lived chunk.

## The recommended production config

```js
export default {
  output: {
    filename: '[name].[contenthash:8].js',
    chunkFilename: '[name].[contenthash:8].js',
  },
  optimization: {
    moduleIds: 'deterministic',
    chunkIds: 'deterministic',
    runtimeChunk: 'single',
    splitChunks: {
      chunks: 'all',
      cacheGroups: {
        framework: { test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/, name: 'framework', priority: 20 },
      },
    },
  },
};
```

The two id options are already production defaults in webpack 5 and Rspack, while `runtimeChunk` is not; they are written out to make the intent explicit.

## Deploy concerns

- **Keep old files.** A tab opened before the deploy still runs the old runtime and will request old chunk names. Deleting them on deploy causes `ChunkLoadError`. Keep at least the previous release's assets.
- **Atomic HTML switch.** Upload hashed assets first, then the HTML. The reverse order serves HTML that points to files not yet uploaded.
- **Hash length.** `[contenthash:8]` (8 hex characters, 32 bits) is plenty for one app; collisions within one build are what matters, and the bundler checks for those.
- **`[fullhash]` is not a content hash.** It changes for every file on every change; avoid it in file names.

## Interview questions

- How should hashed assets and the HTML be cached, and why differently?
- Why could a vendor chunk's hash change when no dependency was updated? Name three causes.
- What do `moduleIds: 'deterministic'` and `runtimeChunk: 'single'` fix?
- Why must old assets stay on the server for a while after a deploy?
