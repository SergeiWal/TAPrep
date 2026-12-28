## What Rspack is

**Rspack** is a bundler with webpack's architecture and API, implemented in Rust. It was created at ByteDance to fix the build times of very large webpack projects without forcing them to rewrite configs, loaders and plugins. Version 1.0 came out in 2024; **Rspack 2.0** was released in April 2026, and this article describes the 2.x line.

The design goal is unusual among new bundlers: not a new model, but **the same model, faster**. Entries, loaders, plugins, chunks, `splitChunks`, the runtime, Module Federation and HMR behave like webpack 5, so knowledge and most configs transfer directly.

## Where the speed comes from

| Source | What it changes |
|---|---|
| Native code | Resolution, parsing, the module graph, chunking, tree shaking analysis, code generation and hashing run as compiled Rust instead of JavaScript on V8 |
| Parallelism | Module building, code generation and minification run on all CPU cores; webpack runs most of its work on one Node.js thread |
| Built-in tools | SWC (transpile and minify) and Lightning CSS (transform and minify) run inside the same process without JavaScript in between |
| Incremental passes | After a change, later phases (chunk graph, hashing, codegen) update only affected parts (`incremental`, top-level in Rspack 2) |
| Caching | Memory cache in development, optional persistent cache on disk (`cache: { type: 'persistent' }`) |
| Lazy compilation | The dev server compiles async chunks and entries only when requested |

The Rspack team publishes benchmarks with build times several times shorter than webpack on the same project. The real gain depends on the project: a build dominated by JavaScript loaders such as `babel-loader` with many Babel plugins gains less, because those loaders still run in Node.js.

## The JavaScript boundary

Rspack is a Rust core with a JavaScript API (bindings through N-API). The config is JavaScript, and JavaScript loaders and plugins are supported — but each call between Rust and JavaScript has a cost: arguments are converted, and Rust threads wait for the single JavaScript thread.

That explains the main performance rules:

- prefer **built-in** loaders and plugins (`builtin:swc-loader`, `builtin:lightningcss-loader`, `HtmlRspackPlugin`, `CopyRspackPlugin`, `CssExtractRspackPlugin`, `SwcJsMinimizerRspackPlugin`, `LightningCssMinimizerRspackPlugin`);
- a hook costs nothing until a JavaScript plugin taps it; a plugin that taps a per-module hook pays the boundary cost for every module;
- a slow JavaScript loader limits the whole build, since Rust parallelism waits for it.

## Built-ins you meet in every config

```js
import { rspack } from '@rspack/core';

export default {
  entry: './src/index.tsx',
  target: ['browserslist'],
  module: {
    rules: [
      { test: /\.[jt]sx?$/, exclude: /node_modules/, loader: 'builtin:swc-loader',
        options: { detectSyntax: 'auto', jsc: { transform: { react: { runtime: 'automatic' } } } } },
      { test: /\.css$/, type: 'css/auto' },
      { test: /\.(png|svg|woff2)$/, type: 'asset' },
    ],
  },
  plugins: [new rspack.HtmlRspackPlugin({ template: './index.html' })],
};
```

In production mode, Rspack minifies JavaScript with SWC and CSS with Lightning CSS by default.

## The Rstack ecosystem

Rspack is the base of a family of tools:

| Tool | Role |
|---|---|
| **Rsbuild** | an opinionated build tool on top of Rspack: sensible defaults, React/Vue/Svelte plugins, its own dev server — similar in spirit to what Create React App was for webpack |
| **Rslib** | library builds (ESM, CJS, type declarations) |
| **Rspress** | documentation sites |
| **Rsdoctor** | build analysis: chunks, modules, duplicates, loader and plugin timings (works with webpack too) |
| **Rstest** | a test runner built on Rspack |

Use plain Rspack when you migrate an existing webpack config or need full control; use Rsbuild for a new application that does not want to maintain a bundler config.

## What changed in Rspack 2

The 2.0 release cleaned up the 1.x experiments and aligned defaults:

- packages are pure ESM; Node.js 20.19+ or 22.12+ is required;
- `experiments.cache`, `experiments.incremental` and `experiments.lazyCompilation` moved to top-level `cache`, `incremental` and `lazyCompilation`;
- `experiments.css` was removed: CSS works when a rule sets `type: 'css' | 'css/module' | 'css/auto'`;
- built-in loaders and minimizers take targets from `target`; `builtin:swc-loader` no longer reads `.swcrc`;
- `@rspack/cli` no longer bundles the dev server; the built-in `--analyze` was replaced by Rsdoctor;
- the runtime globals changed their prefix from `webpack` to `rspack` (`output.chunkLoadingGlobal`, `output.hotUpdateGlobal`);
- new features include experimental React Server Components support, `output.library.type: 'modern-module'` for ESM libraries and tree shaking of Module Federation shared dependencies.

## Interview questions

- What is Rspack's design goal compared to other new bundlers?
- Where does Rspack's speed come from, and why can a JavaScript loader limit it?
- Why are built-in plugins and loaders preferred in Rspack?
- Name a few changes between Rspack 1.x and 2.x that affect configs.
