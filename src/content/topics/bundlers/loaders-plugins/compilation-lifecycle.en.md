## Compiler and Compilation

Two objects carry the hooks plugins use, and confusing them is a common source of bugs.

| | `Compiler` | `Compilation` |
|---|---|---|
| Lifetime | the whole process: one per config | one build: created anew on every rebuild in watch mode |
| Holds | options, file system, watcher, caches | the module graph, chunks, assets, errors, warnings |
| Typical hooks | `run`, `watchRun`, `compile`, `make`, `emit`, `done` | `buildModule`, `seal`, `optimizeChunks`, `processAssets` |

A plugin that stores state per build must attach to the `compilation` it receives, not to the compiler — otherwise data from a previous rebuild leaks into the next one.

## The lifecycle of one build

```text
new Compiler(options)
  plugins: apply(compiler) for each plugin
  environment → afterEnvironment → entryOption → afterPlugins → initialize
run() / watch()
  beforeRun | watchRun                 (AsyncSeriesHook)
  run
  beforeCompile → compile
  thisCompilation → compilation        (a new Compilation is ready; tap its hooks here)
  make                                 (AsyncParallelHook: entries are added, modules are built)
    buildModule → succeedModule …      (for every module: resolve, loaders, parse)
    finishModules
  finishMake
  compilation.seal()
    seal → optimizeDependencies (tree shaking analysis)
    optimize → optimizeModules → optimizeChunks (splitChunks) → optimizeTree
    moduleIds → chunkIds → (hashing) → processAssets (stages) → afterSeal
  afterCompile
  shouldEmit → emit                    (last chance to change assets before writing)
  afterEmit
  done                                 (stats are ready)
```

In watch mode the cycle from `watchRun` to `done` repeats on every file change, with a new `Compilation` each time; `invalid` fires when the watcher notices a change, and `watchClose` when watching stops.

## Where to tap

| Goal | Hook |
|---|---|
| Change options or add entries before the build | `compiler.hooks.environment`, `entryOption` |
| Access every module after loaders | `compilation.hooks.succeedModule` / `finishModules` |
| Change chunking | `compilation.hooks.optimizeChunks` |
| Add, minify or rewrite assets | `compilation.hooks.processAssets` with the right stage |
| Write a report, fail the build on budget | `compiler.hooks.done` (or `afterEmit`) |

Tap compilation hooks from inside `thisCompilation` or `compilation`:

```js
class LicenseBannerPlugin {
  apply(compiler) {
    const { Compilation, sources } = compiler.webpack;
    compiler.hooks.thisCompilation.tap('LicenseBannerPlugin', (compilation) => {
      compilation.hooks.processAssets.tap(
        { name: 'LicenseBannerPlugin', stage: Compilation.PROCESS_ASSETS_STAGE_ADDITIONS },
        (assets) => {
          for (const name of Object.keys(assets)) {
            if (!name.endsWith('.js')) continue;
            compilation.updateAsset(name, (old) => new sources.ConcatSource('/*! MIT */\n', old));
          }
        },
      );
    });
  }
}
```

`compiler.webpack` gives the plugin the exact `Compilation` class and `webpack-sources` the running build uses, so the same plugin code works in webpack and Rspack without importing either package. `thisCompilation` is not called for **child compilations** (used by `html-webpack-plugin` or worker builds); `compilation` is, so taps on it may run several times per build.

## Why `processAssets` and not `emit`

Older plugins modified `compilation.assets` in `emit`. Since webpack 5 that is deprecated: assets changed after `processAssets` miss minification, source maps and the real-content hash step that updates `[contenthash]` after optimization. Use `emitAsset`, `updateAsset` and `deleteAsset` in the right stage instead.

## Errors and warnings

A plugin reports problems by pushing to `compilation.errors` or `compilation.warnings` (in webpack, instances of `compiler.webpack.WebpackError`). Throwing from a hook aborts the build; pushing an error lets the build finish and marks it failed, which is friendlier in watch mode.

## Rspack

Rspack implements the compiler lifecycle with the same names and order, including `processAssets` stages, child compilers and `compiler.webpack`. Some module-level and parser hooks are not available or have fewer arguments; the "Plugin API" pages of the Rspack docs list which hooks exist.

## Interview questions

- What is the difference between `Compiler` and `Compilation`? Which one is recreated in watch mode?
- Name the main compiler hooks in order from `run` to `done`.
- In which hook would you add a new asset, and why not in `emit`?
- What is the difference between `thisCompilation` and `compilation`?
