## Three jobs

Handling `import './Button.module.css'` involves three separate jobs:

1. **Understand CSS**: resolve `@import` and `url()` as dependencies, apply CSS Modules scoping, run preprocessors (Sass, Less, PostCSS).
2. **Deliver CSS**: inject it with JavaScript at run time, or emit `.css` files linked from the HTML.
3. **Optimize CSS**: add vendor prefixes, lower new syntax for target browsers, minify.

Webpack does all three with a chain of loaders and a plugin. Rspack 2 can do the same — or do it natively with CSS module types.

## The webpack way: loaders and extraction

```js
// webpack 5
import MiniCssExtractPlugin from 'mini-css-extract-plugin';

const isProd = process.env.NODE_ENV === 'production';
export default {
  module: {
    rules: [
      {
        test: /\.s?css$/,
        use: [
          isProd ? MiniCssExtractPlugin.loader : 'style-loader',
          { loader: 'css-loader', options: { modules: { auto: true, localIdentName: '[name]__[local]--[hash:base64:5]' } } },
          'postcss-loader',
          'sass-loader',
        ],
      },
    ],
  },
  plugins: [new MiniCssExtractPlugin({ filename: '[name].[contenthash:8].css' })],
};
```

| Piece | Job |
|---|---|
| `sass-loader` | compile SCSS to CSS |
| `postcss-loader` | Autoprefixer, nesting and other PostCSS plugins |
| `css-loader` | turn CSS into a JS module: `@import`/`url()` become dependencies, CSS Modules classes become exports |
| `style-loader` | development: inject `<style>` tags at run time, fast HMR |
| `MiniCssExtractPlugin` | production: collect the CSS of each chunk into a `.css` file |

Why extract in production: CSS files download in parallel with JavaScript, are cached separately, apply before any script runs (no flash of unstyled content), and do not cost JavaScript execution time. `style-loader` in production means the page is unstyled until the bundle executes.

## CSS Modules

CSS Modules scope class names to the file:

```css
/* Button.module.css */
.root { padding: 8px; }
.primary { composes: root; background: blue; }
:global(.dark) .root { color: white; }
```

```js
import styles from './Button.module.css';
// styles.root === 'Button-module__root--a1b2c', styles.primary === 'Button-module__primary--d3e4f Button-module__root--a1b2c'
```

- every local class gets a unique generated name from a template such as `[name]__[local]--[hash:base64:5]`;
- `:global(...)` keeps a selector as written;
- `composes` adds another class's name to the export;
- in recent `css-loader` versions classes are **named exports** by default (`import { root } from …`); `namedExport: false` restores the default-object import.

## The Rspack 2 way: native CSS

Rspack 2 removed the `experiments.css` flag. CSS is handled natively once a rule sets a CSS module type:

```js
export default {
  module: {
    rules: [
      { test: /\.css$/, type: 'css/auto' },
      { test: /\.s[ac]ss$/, use: [{ loader: 'sass-loader', options: { api: 'modern-compiler' } }], type: 'css/auto' },
    ],
    parser: { 'css/auto': { namedExports: false } },
  },
};
```

| Type | Behavior |
|---|---|
| `css` | plain global CSS |
| `css/module` | CSS Modules: local scope by default, `:global(...)` to opt out |
| `css/global` | global by default, `:local(...)` to opt in |
| `css/auto` | `*.module.css` / `*.modules.css` as CSS Modules, everything else as plain CSS |

With native types, Rspack emits `.css` files per chunk and loads them through its runtime (`<link>` tags, including for async chunks); `output.cssFilename` and `output.cssChunkFilename` name them. HMR for CSS works out of the box. Preprocessor loaders (`sass-loader`, `less-loader`, `postcss-loader`) still run before the native CSS step.

Native types cannot be combined with `style-loader`, `css-loader` or `CssExtractRspackPlugin`. To keep the webpack-style chain — for example, during a migration — set `type: 'javascript/auto'` on the rule and use `CssExtractRspackPlugin`, the built-in Rust replacement for `mini-css-extract-plugin` with the same API.

## Lightning CSS

Lightning CSS is a Rust CSS parser, transformer and minifier. In Rspack:

- `builtin:lightningcss-loader` adds prefixes and lowers modern syntax (nesting, `oklch()`, media query ranges) for the targets, replacing `postcss-loader` + Autoprefixer for most projects;
- `LightningCssMinimizerRspackPlugin` is the default CSS minimizer in production;
- both take browser targets from the top-level `target` in Rspack 2.

## Ordering pitfalls

Extracted CSS is concatenated in module order. If chunk A imports `a.css` then `b.css`, and chunk B imports them in the opposite order, the extractor warns about **conflicting order**: the cascade may differ between pages. Fix by importing global styles in one place, using CSS Modules (where order rarely matters) or `ignoreOrder` once you have checked the styles do not overlap.

## Interview questions

- Why is CSS extracted into files in production instead of injected by `style-loader`?
- What do `css-loader`, `style-loader` and `mini-css-extract-plugin` each do?
- How do CSS Modules make class names local? What do `:global` and `composes` do?
- How does Rspack 2 handle CSS natively, and what are the `css`, `css/module` and `css/auto` types?
