## Measure before you cut

"The bundle is too big" is not actionable. Bundle analysis answers: which chunks load on the first page, what is inside them, why each module is there, and what changed since the last release.

## Three sizes

Every tool shows sizes, and they mean different things:

| Size | What it is | Use it for |
|---|---|---|
| Stat (source) | module size before minification | finding what to remove |
| Parsed | size in the emitted file after minification | JavaScript parse and execute cost |
| Gzip / Brotli | compressed transfer size | network time |

A 200 KB parsed chunk may be 60 KB over the network, but the browser still parses and executes 200 KB on the main thread — on a slow phone that matters more than the download.

## Tools

- **Stats JSON** — the raw data: `webpack --json > stats.json` (or `rspack build --json`). It lists every module, chunk, asset, reason and bailout. Everything else reads this.
- **Rsdoctor** — the analyzer of the Rspack ecosystem; it also works with webpack. It shows the chunk and module tree, duplicate packages, the reason chain for every module ("who imported this"), loader and plugin timings, and tree shaking results. Rspack 2 removed the built-in `--analyze` flag and bundle analyzer in favour of Rsdoctor.
- **webpack-bundle-analyzer** — the classic treemap of chunks and modules; works with Rspack's stats as well.
- **source-map-explorer** — analyses the final files through their source maps, so it shows what really shipped after minification.
- **Statoscope** — compares two stats files, handy for "what grew in this merge request".

## What to look for

1. **Initial chunks first.** Only code on the critical path delays the first render. A huge async chunk loaded after interaction is a smaller problem than a medium entry chunk.
2. **Duplicate packages.** Two versions of the same library (`node_modules/lodash` and `node_modules/some-lib/node_modules/lodash`) because version ranges do not overlap. Fix with the package manager's dedupe or `overrides`/`resolutions`, or a `resolve.alias` when the versions are compatible.
3. **Libraries that did not shrink.** A package imported for one function but present whole is usually CommonJS, lacks `sideEffects`, or is imported through a namespace used dynamically.
4. **Accidental inclusions.** Locales of a date library pulled in by a dynamic `require` (`IgnorePlugin` or `ContextReplacementPlugin` fixes it), polyfills for browsers you do not target, a server-only module bundled for the client, test utilities.
5. **Why is this here?** Follow the reason chain: one static import from a shared module can drag a heavy dependency into the entry chunk.

## Guarding size in CI

```js
export default {
  performance: {
    hints: 'error',
    maxEntrypointSize: 250000,  // bytes, the default limit
    maxAssetSize: 250000,
  },
};
```

`performance.hints` makes the build warn or fail when an asset or the sum of an entry point's initial assets exceeds the limit (250 000 bytes by default, uncompressed). Tools such as `size-limit` check compressed size and the actual execution time per entry and comment on merge requests. A budget that fails the build is what keeps a bundle small over time — one-off cleanups regress within months.

## A typical investigation

```text
1. Build with --json, open in Rsdoctor.
2. Sort initial chunks by parsed size; note the top modules.
3. For each big module: open its reason chain.
   - Static import from a shared component? → make it a dynamic import.
   - Duplicate version? → dedupe.
   - Whole library for one function? → import the ESM subpath, check sideEffects.
4. Rebuild, compare stats, add a budget so it stays fixed.
```

## Interview questions

- What is the difference between stat, parsed and gzip size, and which one matters for what?
- How do you find out why a module ended up in the entry chunk?
- What causes duplicate packages in a bundle, and how do you fix them?
- How do you prevent the bundle from growing again after a cleanup?
