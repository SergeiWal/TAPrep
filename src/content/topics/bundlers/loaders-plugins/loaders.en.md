## What a loader is

Out of the box webpack and Rspack understand JavaScript and JSON (and, with asset and CSS module types, a few more). Everything else goes through **loaders**: functions that take the source of a module and return new source.

```js
// uppercase-loader.js
export default function (source) {
  const { suffix = '' } = this.getOptions();
  return source.toUpperCase() + suffix;
}
```

A loader runs in a **loader context** (`this`) that gives it the resource path (`this.resourcePath`), its options (`this.getOptions()`), a way to add file dependencies for watch mode (`this.addDependency`), to emit files (`this.emitFile`) and to work asynchronously:

```js
export default function (source) {
  const callback = this.async();
  transform(source).then((result) => callback(null, result.code, result.map), callback);
}
```

The callback form `callback(error, content, sourceMap, meta)` lets a loader pass a source map and arbitrary metadata (for example a parsed AST) to the next loader. A loader that sets `export const raw = true` receives a `Buffer` instead of a string — that is how loaders for binary files work.

## Rules

Loaders are attached to modules through `module.rules`:

```js
export default {
  module: {
    rules: [
      {
        test: /\.scss$/,
        exclude: /node_modules/,
        use: [
          'style-loader',
          { loader: 'css-loader', options: { modules: true } },
          'sass-loader',
        ],
      },
    ],
  },
};
```

A rule matches by `test`, `include`, `exclude`, `resourceQuery` (`?raw`), `issuer` (the importing module), `mimetype` or `with` (import attributes). Every matching rule contributes its loaders; `oneOf` takes only the first matching sub-rule.

## Order: right to left

Loaders in `use` run **from last to first** (right to left, bottom to top). For `.scss` above:

```text
file.scss → sass-loader → css-loader → style-loader → JavaScript module
```

This mirrors function composition: `use: [a, b, c]` means `a(b(c(source)))`. The last loader must return JavaScript (or the content for the module `type` set on the rule) because that is what the parser receives.

### `enforce` and inline loaders

Loaders come in four groups. In the normal phase they run in this order:

| Order | Group | How it is set |
|---|---|---|
| 1 | pre | `enforce: 'pre'` (linters, source-map-loader) |
| 2 | normal | a rule without `enforce` |
| 3 | inline | in the import: `import x from 'a-loader!b-loader!./file'` |
| 4 | post | `enforce: 'post'` |

Inline requests can switch groups off with a prefix: `!` disables normal loaders, `-!` disables pre and normal, `!!` disables pre, normal and post — only the inline loaders remain. Inline loaders are discouraged in application code, but loaders generate them, for example `style-loader` asks for `!!css-loader!./file.css` (see the pitching article).

## Caching and performance

Loader results are cacheable by default: when neither the file nor its dependencies changed, the module is not rebuilt. A loader that depends on something else (a config file, an environment variable) must register it with `addDependency` or call `this.cacheable(false)`.

Loaders are often the slowest part of a build. Common fixes:

- narrow `include` to `src` so `node_modules` is not transpiled needlessly;
- replace Babel and `ts-loader` with SWC;
- enable the persistent cache so unchanged modules skip loaders entirely.

## Loaders in Rspack

Rspack runs JavaScript loaders written for webpack through a compatible loader runner, so `sass-loader`, `less-loader`, `postcss-loader`, `@svgr/webpack` and most others work unchanged. Each JavaScript loader call crosses the boundary between Rust and Node.js, which costs time; that is why Rspack ships **built-in loaders** implemented in Rust:

```js
{ test: /\.tsx?$/, loader: 'builtin:swc-loader', options: { detectSyntax: 'auto' } }
```

`builtin:swc-loader` replaces `babel-loader`/`ts-loader` and `builtin:lightningcss-loader` replaces `postcss-loader` with Autoprefixer for most uses. In Rspack 2 they inherit browser targets from the top-level `target`, and `builtin:swc-loader` no longer reads `.swcrc` — options live in the config.

## Interview questions

- What does a loader receive and return? How does an asynchronous loader work?
- In what order do loaders in `use: ['style-loader', 'css-loader', 'sass-loader']` run, and why?
- What do `enforce: 'pre'`, `!`, `-!` and `!!` change?
- Why are built-in loaders faster in Rspack than JavaScript loaders?
