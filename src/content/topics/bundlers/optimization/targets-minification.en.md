## Who decides what syntax ships

Source code is written in the newest JavaScript and CSS, but users run a range of browsers. Three tools adapt it:

| Tool | Changes | Example |
|---|---|---|
| Syntax transform (SWC, Babel) | rewrites syntax the targets do not support | `a?.b` → `a == null ? void 0 : a.b` |
| Polyfill (core-js) | adds missing built-in APIs at run time | `Array.prototype.findLast`, `Promise.withResolvers` |
| CSS transform (Lightning CSS, PostCSS) | adds prefixes, lowers nesting and new color syntax | `display: flex` → `-webkit-box` for old Safari |

All three need the same input: **the list of target browsers**.

## Browserslist

The common source of targets is a browserslist query, kept in `package.json` or `.browserslistrc`:

```json
{
  "browserslist": {
    "production": ["> 0.5%", "last 2 versions", "not dead"],
    "development": ["last 1 chrome version", "last 1 firefox version"]
  }
}
```

Queries resolve against usage data from caniuse (`npx browserslist` prints the result). Newer queries such as `baseline widely available` follow the Web Platform Baseline instead of usage statistics. Separate environments let development builds skip transforms the developer's browser does not need.

In webpack 5, if a browserslist config is found, `target` defaults to `'browserslist'` (otherwise `'web'`), so the runtime code webpack itself generates respects the same targets; `output.environment` can override individual features (`arrowFunction`, `const`, `optionalChaining`, `dynamicImport`…). In Rspack 2 the top-level `target` is also passed to `builtin:swc-loader`, `builtin:lightningcss-loader` and `LightningCssMinimizerRspackPlugin`, so one setting drives all of them.

## Syntax transforms

```js
// rspack.config.mjs
export default {
  target: ['browserslist'],
  module: {
    rules: [
      {
        test: /\.[jt]sx?$/,
        exclude: /node_modules[\\/]core-js/,
        loader: 'builtin:swc-loader',
        options: { detectSyntax: 'auto', jsc: { transform: { react: { runtime: 'automatic' } } } },
      },
    ],
  },
};
```

Two common mistakes:

- **Excluding all of `node_modules`.** Many packages now publish modern syntax. If targets include older browsers, the dependency must be transpiled too; excluding it ships syntax errors to those browsers.
- **Transpiling too much.** Targeting ES5 in 2026 inflates bundles: classes become functions with helpers, async functions become generator state machines. Pick targets from your real audience.

## Polyfills

SWC and Babel can inject core-js imports automatically:

| Mode | What is injected |
|---|---|
| `entry` | the import of `core-js` in the entry is replaced with every polyfill the targets need |
| `usage` | each file gets imports only for APIs it actually uses and the targets lack |

`usage` is smaller but cannot see APIs used dynamically or inside dependencies that are not transpiled. Polyfills are side effects: they must be exempt from `sideEffects: false`.

## Minification

Minification is the last step of the build: it removes whitespace and comments, shortens local names (mangling), folds constants, inlines small functions and deletes dead code left by tree shaking.

| | webpack 5 default | Rspack default |
|---|---|---|
| JavaScript | `TerserPlugin` (Terser; can switch to SWC or esbuild through `minify`) | `SwcJsMinimizerRspackPlugin` |
| CSS | none built in; add `css-minimizer-webpack-plugin` | `LightningCssMinimizerRspackPlugin` |

```js
optimization: {
  minimize: true,
  minimizer: ['...', new CssMinimizerPlugin()], // '...' keeps the defaults
}
```

Minifier options worth knowing: `compress.drop_console` (removes `console.*`), `compress.passes` (more passes, slower build, slightly smaller output), `format.comments` / `extractComments` (keep license comments in a separate `.LICENSE.txt`), `mangle.keep_classnames` when code relies on `constructor.name`.

## `process.env.NODE_ENV` and dead branches

`mode` sets `process.env.NODE_ENV` through `DefinePlugin`, which replaces the expression with a literal at build time:

```js
if (process.env.NODE_ENV !== 'production') validateProps(props);
// becomes: if ("production" !== 'production') validateProps(props);
// the minifier sees a constant false condition and deletes the branch
```

This is how React and other libraries drop development checks. `DefinePlugin` does text replacement, so values must be JSON: `JSON.stringify('production')`, not `'production'`.

## Interview questions

- What is the difference between a syntax transform and a polyfill? Give an example of each.
- Where do target browsers come from, and how does `target` in Rspack 2 affect built-in loaders?
- Why can excluding `node_modules` from transpilation break older browsers?
- How does a development-only branch disappear from the production bundle?
