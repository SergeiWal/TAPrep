## Loaders transform modules, plugins change the build

A loader sees one module at a time. A **plugin** can touch every step of the build: add entries, change how modules are resolved, split chunks, add or rewrite assets, report stats. Most of webpack itself is built from plugins — `mode`, `optimization` and `output` options simply turn internal plugins on.

A plugin is any object with an `apply(compiler)` method:

```js
class BuildTimePlugin {
  apply(compiler) {
    let start = 0;
    compiler.hooks.compile.tap('BuildTimePlugin', () => {
      start = Date.now();
    });
    compiler.hooks.done.tap('BuildTimePlugin', (stats) => {
      console.log(`built in ${Date.now() - start} ms, ${Object.keys(stats.compilation.assets).length} assets`);
    });
  }
}

export default { plugins: [new BuildTimePlugin()] };
```

`apply` is called once, when the compiler is created. It does nothing by itself — it **taps hooks**, registering callbacks that the compiler calls later.

## Tapable

Hooks come from the small `tapable` library. A hook is created with a list of argument names and exposes `tap` methods for plugins and `call` methods for the owner.

```js
import { SyncHook, AsyncSeriesHook } from 'tapable';

const hooks = {
  compile: new SyncHook(['params']),
  emit: new AsyncSeriesHook(['compilation']),
};

hooks.compile.tap('A', (params) => {});
hooks.emit.tapPromise('B', async (compilation) => {});
hooks.emit.tapAsync('C', (compilation, callback) => callback());

hooks.compile.call({});
await hooks.emit.promise(compilation);
```

Hook classes differ in two dimensions: how callbacks are run and what their return value means.

| Hook | Runs taps | Return value of a tap |
|---|---|---|
| `SyncHook` | one after another | ignored |
| `SyncBailHook` | until one returns non-`undefined` | stops the chain and becomes the result |
| `SyncWaterfallHook` | one after another | passed as the first argument to the next tap |
| `SyncLoopHook` | restarts from the first tap while any returns non-`undefined` | loop signal |
| `AsyncSeriesHook` | one after another, waiting for each | ignored |
| `AsyncSeriesBailHook` | in series until one returns a value | result |
| `AsyncSeriesWaterfallHook` | in series, passing the value on | next argument |
| `AsyncParallelHook` | all at once, waits for all | ignored |

Sync hooks accept only `tap`; async hooks accept `tap`, `tapAsync` (callback style) and `tapPromise`.

## Ordering taps

By default taps run in registration order, that is, in plugin order. A tap can pass options instead of a name:

```js
hook.tap({ name: 'MyPlugin', stage: -10 }, fn);   // lower stages run earlier
hook.tap({ name: 'MyPlugin', before: 'Other' }, fn);
```

`compilation.hooks.processAssets` uses named stages (`Compilation.PROCESS_ASSETS_STAGE_ADDITIONAL`, `…_OPTIMIZE`, `…_OPTIMIZE_SIZE`, `…_SUMMARIZE`, `…_REPORT`) so that, for example, a manifest plugin runs after minification.

## Interceptors and HookMap

`hook.intercept({ register, call, tap })` observes every tap and call — that is how profiling tools time each plugin. A `HookMap` creates hooks on demand by key; the JavaScript parser exposes `parser.hooks.call.for('require')` to react to calls of a specific function.

## Why bail hooks matter

Many decisions in webpack are bail hooks: "should this module be emitted?", "can this expression be evaluated?", "should this chunk be split?". The first plugin that knows the answer returns it and the rest are skipped. When you write such a tap, return `undefined` for cases you do not handle — returning `false` by accident overrides every plugin after you.

## Plugins in Rspack

Rspack exposes the same `compiler.hooks` and `compilation.hooks` objects, and many popular plugins (`html-webpack-plugin`, `copy-webpack-plugin`, `webpack-bundle-analyzer`, `DefinePlugin`) work unchanged. Hooks are implemented in Rust and called into JavaScript only when a JavaScript plugin taps them, so an unused hook costs nothing. Not every hook exists yet — a plugin that relies on deep module or parser internals may need a Rust-side built-in instead (`HtmlRspackPlugin`, `CopyRspackPlugin`, `CssExtractRspackPlugin`), which are also faster.

## Interview questions

- What is the difference between a loader and a plugin?
- What does `apply` do, and when do the tapped callbacks run?
- How do `SyncHook`, `SyncBailHook`, `SyncWaterfallHook` and `AsyncSeriesHook` differ?
- How can a plugin run after other plugins on the same hook?
