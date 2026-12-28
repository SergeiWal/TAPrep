## How compatible is "compatible"

Rspack aims to accept most webpack configuration options and to run most webpack loaders and plugins. In practice compatibility has three levels:

| Level | Status in Rspack 2 |
|---|---|
| Configuration schema | most options have the same names and meaning; a few were renamed or removed (`cache.type: 'filesystem'` → `'persistent'`, `resolve.plugins` unsupported) |
| Loaders | the loader API (`this.async`, `pitch`, `this.data`, `getOptions`, source maps) is implemented; most loaders work unchanged |
| Plugins | the main compiler and compilation hooks exist, including `processAssets` stages and `compiler.webpack`; plugins that reach into internal webpack classes or rare hooks may not work |

The Rspack docs keep compatibility tables for webpack's built-in plugins and for popular community plugins. Check them before migrating a config with unusual plugins.

## A migration, step by step

1. **Node and packages.** `@rspack/core@2` needs Node.js `^20.19.0 || >=22.12.0`. Install `@rspack/core`, `@rspack/cli` (same version) and `@rspack/dev-server` if you use the dev server; remove `webpack`, `webpack-cli`, `webpack-dev-server` once nothing imports them.
2. **Scripts and config file.** `webpack serve` → `rspack dev`, `webpack build` → `rspack build`; rename `webpack.config.js` to `rspack.config.js`. CLI flags such as `--progress`, `--color`, `--bail` are not supported; use config options instead.
3. **Built-in plugins.** `webpack.DefinePlugin` becomes `rspack.DefinePlugin`, and so on — most keep their names and options.
4. **Replace plugins with built-ins.**

| webpack | Rspack |
|---|---|
| `html-webpack-plugin` | `rspack.HtmlRspackPlugin` (or `html-rspack-plugin`) |
| `copy-webpack-plugin` | `rspack.CopyRspackPlugin` |
| `mini-css-extract-plugin` | `rspack.CssExtractRspackPlugin` (and its `.loader`) |
| `terser-webpack-plugin` | `rspack.SwcJsMinimizerRspackPlugin` |
| `css-minimizer-webpack-plugin` | `rspack.LightningCssMinimizerRspackPlugin` |
| `tsconfig-paths-webpack-plugin` | `resolve.tsConfig` |
| `fork-ts-checker-webpack-plugin` | `ts-checker-rspack-plugin` |

5. **Replace loaders.**

| webpack | Rspack |
|---|---|
| `babel-loader`, `swc-loader` | `builtin:swc-loader` with `detectSyntax: 'auto'`; keep `babel-loader` only for files that need Babel plugins |
| `file-loader` | `type: 'asset/resource'` |
| `url-loader` with `limit` | `type: 'asset'` + `parser.dataUrlCondition.maxSize` |
| `url-loader` without `limit` | `type: 'asset/inline'` |
| `raw-loader` | `type: 'asset/source'` |

6. **Cache.** `cache: { type: 'filesystem', buildDependencies: { config: [file] }, cacheDirectory }` becomes `cache: { type: 'persistent', buildDependencies: [file], storage: { type: 'filesystem', directory } }`; `name` and `version` stay. `snapshot` moves into `cache.snapshot`.
7. **Helpers.** `webpack-merge` → `rspack-merge`, `webpack-chain` → `rspack-chain`, `webpack-dev-middleware` → `@rspack/dev-middleware`.
8. **Search for leftovers**: imports of `webpack` or `webpack/lib/*` in plugins and scripts.

If you set `optimization.minimizer` yourself, Rspack's default minimizers are replaced: list both the JavaScript and the CSS minimizer.

## Behavior differences to expect

- **Output is not byte-identical.** Chunk ids, module order inside chunks and the runtime may differ; hashes will change once after migration, so returning users download everything again one time.
- **Different defaults in Rspack 2**: `devtool` in development is `cheap-module-source-map`; `module.parser.javascript.exportsPresence` is `'error'` (a missing named import fails the build); runtime globals use the `rspack` prefix.
- **Babel-specific transforms**: SWC covers TypeScript, JSX, decorators and env targets, but not arbitrary Babel plugins (some CSS-in-JS or i18n macros). Keep `babel-loader` for those files or use SWC plugins (WebAssembly).
- **Type checking**: neither SWC nor `builtin:swc-loader` checks types; run `tsc --noEmit` or `ts-checker-rspack-plugin` separately — the same as with `babel-loader` or `transpileOnly` in webpack.

## When migration pays off and when it does not

| Good fit | Weak fit |
|---|---|
| Large apps with slow builds and HMR | Small apps where builds already take seconds |
| Configs built from mainstream loaders and plugins | Configs relying on obscure plugins that patch webpack internals |
| Teams that want to keep webpack knowledge | Projects already happy on another toolchain |

Measure before and after: time of a cold build, a warm build with persistent cache, and an HMR update on a typical file. Compare the bundles with Rsdoctor to catch size regressions.

## Interview questions

- What does "webpack-compatible" mean for Rspack at the level of config, loaders and plugins?
- Which webpack plugins and loaders would you replace with built-ins during a migration, and why?
- How does the cache configuration change between webpack 5 and Rspack 2?
- What differences in output and defaults should a team expect after migrating?
