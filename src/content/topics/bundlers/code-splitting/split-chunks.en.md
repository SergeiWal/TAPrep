## What SplitChunksPlugin does

After the chunk graph is built, some modules sit in several chunks (duplication between sibling async chunks or between entries), and big third-party libraries sit next to frequently changing app code. `optimization.splitChunks` (the `SplitChunksPlugin`, built into both webpack 5 and Rspack) moves such modules into **new chunks** and makes every chunk group that needs them load them too.

The plugin groups modules by **the set of chunks they are in**. All modules shared by exactly chunks `a` and `b` form one candidate; modules shared by `a`, `b` and `c` form another. Each candidate is then checked against the conditions below and, if it passes, becomes a chunk.

## The defaults

```js
// webpack 5 defaults (Rspack uses the same shape)
optimization: {
  splitChunks: {
    chunks: 'async',
    minSize: 20000,            // bytes, production
    minRemainingSize: 0,
    minChunks: 1,
    maxAsyncRequests: 30,
    maxInitialRequests: 30,
    enforceSizeThreshold: 50000,
    cacheGroups: {
      defaultVendors: { test: /[\\/]node_modules[\\/]/, priority: -10, reuseExistingChunk: true },
      default: { minChunks: 2, priority: -20, reuseExistingChunk: true },
    },
  },
}
```

In words, a new chunk is created by default when:

- the modules come from `node_modules` **or** are shared by at least two chunks;
- the new chunk would be larger than `minSize` (20 KB before minification and compression);
- loading on demand would not need more than `maxAsyncRequests` parallel requests, and the initial page load not more than `maxInitialRequests`.

`chunks: 'async'` means that **only async chunks are split by default**. Initial chunks are left alone, because splitting them changes which `<script>` tags the HTML needs. Set `chunks: 'all'` to split entries too — with `HtmlWebpackPlugin`/`HtmlRspackPlugin` the tags are injected automatically, so `'all'` is the usual choice for apps.

`enforceSizeThreshold` makes a candidate above that size ignore `minRemainingSize`, `maxAsyncRequests` and `maxInitialRequests`. Rspack 2 sets it to 50 000 bytes in production and 30 000 in other modes.

## Cache groups

`cacheGroups` describe kinds of split chunks. A module can match several groups; the one with the highest `priority` wins.

```js
splitChunks: {
  chunks: 'all',
  cacheGroups: {
    react: {
      test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
      name: 'react',
      priority: 20,
    },
    vendors: { test: /[\\/]node_modules[\\/]/, name: 'vendors', priority: 10 },
    common: { minChunks: 2, priority: 0, reuseExistingChunk: true },
  },
}
```

| Option | Meaning |
|---|---|
| `test` | which modules may go into the group (RegExp, function, string) |
| `name` | fixed name: all matching modules go into one chunk; without it, one chunk per chunk combination |
| `minChunks` | how many chunks must share a module |
| `priority` | which group wins when several match |
| `reuseExistingChunk` | reuse a chunk that already contains exactly these modules instead of creating a new one |
| `enforce: true` | ignore `minSize`, `minChunks`, request limits for this group |

A fixed `name` is convenient but dangerous: one `vendors` chunk for the whole app means every page downloads every library, even ones only the admin page uses. Without a name, webpack creates chunks per combination (`vendors-node_modules_d3…`), which keeps pages lean at the cost of more files.

## `maxSize`

`maxSize` (and `maxAsyncSize`, `maxInitialSize`) asks the plugin to split a chunk that is too large into smaller parts along module boundaries. It is a hint for HTTP/2 parallelism and caching granularity, not a hard limit: one module larger than `maxSize` stays whole, and `minSize` takes precedence.

## Why it matters for caching

Libraries change rarely; app code changes on every deploy. Putting them in separate chunks with `[contenthash]` names lets returning users keep the vendor chunk cached. It only works if the vendor chunk's hash is stable — which also requires deterministic module ids and a separate runtime chunk (see the caching section).

## Reading the result

Use `stats` or a bundle analyzer (Rsdoctor, webpack-bundle-analyzer) to see which chunks were created and why. Typical surprises: a library that every page imports ends up in each entry because `chunks` was left at `'async'`; or a huge `vendors` chunk because of a fixed `name`.

## Interview questions

- What does `chunks: 'async'` mean, and why is it the default?
- Under which default conditions does SplitChunksPlugin create a new chunk?
- How do `priority`, `test` and `name` in cache groups interact?
- What is the downside of putting all of `node_modules` into one named `vendors` chunk?
