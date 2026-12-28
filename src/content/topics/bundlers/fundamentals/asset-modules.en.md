## Assets are modules too

An `import logo from './logo.svg'` is a dependency like any other: the image becomes a module in the graph. The question is what that module exports and what file, if any, it emits. Webpack 4 answered with loaders (`file-loader`, `url-loader`, `raw-loader`). Webpack 5 and Rspack have **asset modules** built in: a rule sets a module `type` instead of a loader.

| `type` | Emits a file | Module exports | Replaces |
|---|---|---|---|
| `asset/resource` | yes, into `output.path` | the public URL of the file | `file-loader` |
| `asset/inline` | no | a `data:` URI with the content (base64 by default) | `url-loader` |
| `asset/source` | no | the file content as a string | `raw-loader` |
| `asset` | depends on size | URL or `data:` URI | `url-loader` with `limit` |

```js
export default {
  module: {
    rules: [
      { test: /\.(png|jpe?g|webp)$/i, type: 'asset',
        parser: { dataUrlCondition: { maxSize: 4 * 1024 } } },
      { test: /\.svg$/i, resourceQuery: /raw/, type: 'asset/source' },
      { test: /\.(woff2?)$/i, type: 'asset/resource',
        generator: { filename: 'fonts/[name].[contenthash:8][ext]' } },
    ],
  },
};
```

For `type: 'asset'` the decision is made per file: a module smaller than `parser.dataUrlCondition.maxSize` (8 KB by default) is inlined; a larger one is emitted as a separate file. `dataUrlCondition` can also be a function that receives the source and the file name.

## The trade-off of inlining

Inlining removes one HTTP request, but:

- base64 is about 33% larger than the binary;
- the inlined bytes are part of the JavaScript or CSS chunk, so they are downloaded, parsed and cached together with it — a change in the image invalidates the chunk, and a change in the chunk forces the image to be downloaded again;
- the browser cannot load the image in parallel or lazily.

That is why the threshold is small: icons and tiny backgrounds are inlined, photos and fonts are emitted.

## File names and URLs

An emitted asset gets its name from `output.assetModuleFilename` (default `[hash][ext][query][fragment]` in webpack 5) or from the rule's `generator.filename`. The exported URL is `publicPath + filename`, so the same `publicPath` rules apply as for chunks.

Modern code often references assets without importing them:

```js
const worker = new Worker(new URL('./worker.js', import.meta.url));
const img = new URL('./hero.webp', import.meta.url).href;
```

Webpack and Rspack recognize `new URL('…', import.meta.url)` as an asset dependency, emit the file and rewrite the URL — and the same code runs unbundled in the browser, because it is standard JavaScript.

## Other built-in module types

- `json` — `import data from './data.json'` works without a loader; with ESM output only the default export is guaranteed, and unused top-level properties can be tree-shaken.
- `javascript/auto`, `javascript/esm`, `javascript/dynamic` — how a JavaScript file is parsed (mixed, strict ESM, CommonJS only).
- `css`, `css/module`, `css/auto` — native CSS handling: experimental in webpack 5 (`experiments.css`), and in Rspack 2 the `experiments.css` flag is removed and CSS is enabled by setting one of these types on a rule.
- `webassembly/async` — WebAssembly modules; `experiments.asyncWebAssembly` is on by default in Rspack 2.

## Selecting by query

`resourceQuery` lets one file type be handled in several ways: `import svgUrl from './icon.svg'` gives a URL, `import svgText from './icon.svg?raw'` gives the markup. Rules are matched top to bottom and `oneOf` stops at the first match, which keeps such variants from applying twice.

## Interview questions

- Which loaders do asset modules replace, and what does each `type` export?
- How does `type: 'asset'` choose between inlining and emitting a file? What is the default threshold?
- Why is inlining large images a bad idea, even though it saves a request?
- What does `new URL('./file', import.meta.url)` do in a webpack or Rspack build?
