## What HMR is

**Hot Module Replacement** swaps changed modules in a running page without a reload. Application state — a filled form, an open modal, a scroll position — survives, and the feedback loop shrinks to a fraction of a second. Live reload, by contrast, reloads the whole page and loses state.

HMR is not magic in the bundler alone: the runtime knows how to download and execute new module code, but **the application decides whether a module can be replaced** by declaring `accept` handlers. Framework plugins (React Fast Refresh, Vue loader, CSS loaders) write those handlers for you.

## The pieces

1. `HotModuleReplacementPlugin` (added automatically by `devServer.hot`) adds the HMR runtime to the bundle and makes the compiler emit **update files** after each rebuild.
2. The dev server sends the new compilation hash to the page over WebSocket.
3. The HMR runtime downloads the **update manifest** `<runtime>.<oldHash>.hot-update.json`, which lists the updated chunks (`c`), removed chunks (`r`) and removed modules (`m`).
4. For each updated chunk it downloads `<chunk>.<oldHash>.hot-update.js`, which contains the new module functions.
5. It runs the **check → apply** algorithm below.

## The module API

```js
// counter.js
export let count = 0;

if (import.meta.webpackHot) {
  import.meta.webpackHot.dispose((data) => {
    data.count = count;                      // save state before the old module goes away
  });
  import.meta.webpackHot.accept();           // this module can replace itself
  if (import.meta.webpackHot.data) count = import.meta.webpackHot.data.count;
}
```

```js
// app.js — accepts updates of a dependency
import { render } from './view.js';
import.meta.webpackHot?.accept('./view.js', () => {
  render();                                  // the import binding now points to the new module
});
```

`module.hot` is the CommonJS-style spelling of the same API; `import.meta.webpackHot` is the ESM one. Both are `undefined` in production builds, so the code is removed as dead code.

| Method | Meaning |
|---|---|
| `accept()` | self-accept: re-execute this module when it changes |
| `accept(dep, callback)` | accept updates of `dep`: re-execute `dep`, then call `callback` in this module |
| `dispose(callback)` / `addDisposeHandler` | clean up before this module is replaced: remove listeners, stop timers, save state in `data` |
| `decline()` | this module can never be hot-replaced; force a reload |
| `invalidate()` | from inside an accept flow: treat this module as not accepted and bubble further |

## Bubbling: how an update is applied

When module `M` changes, the runtime walks the module graph **upwards** through importers:

1. If `M` self-accepts, it is the boundary: stop.
2. Otherwise look at each importer `P`. If `P` accepts `M`, the boundary is there: `M` is re-executed and `P`'s callback runs. If not, `P` itself becomes outdated and the walk continues from `P`.
3. If the walk reaches an entry module (no importers) without finding an accepting module, the update cannot be applied: the client **reloads the page**.

Then the apply phase:

- run `dispose` handlers of every outdated module;
- delete outdated modules from the module cache and install the new module functions;
- re-execute self-accepted modules and call the accept callbacks of boundary parents, which `require` the new versions.

An error thrown during apply also triggers a reload (or an overlay, depending on settings).

## React Fast Refresh

With `@rspack/plugin-react-refresh` (or `@pmmmwh/react-refresh-webpack-plugin` in webpack) and the `react-refresh` transform in SWC or Babel, every module that **exports only React components** becomes self-accepting. After re-execution, React re-renders the affected components and preserves their `useState` values when the hook order did not change. A module that also exports a non-component (a constant, a helper) is not a safe boundary; the update bubbles up to its importers, and if nothing accepts it the page reloads.

## CSS

`style-loader` makes every CSS module self-accepting: the update replaces the `<style>` tag in place. With `CssExtractRspackPlugin` / `MiniCssExtractPlugin` in development, the runtime reloads the `<link>` of the affected chunk. Rspack's built-in CSS support handles CSS HMR natively.

## Why HMR sometimes "leaks"

A module that sets up a side effect — an event listener, an interval, a subscription — and accepts updates without a `dispose` handler will run its setup again on each update, leaving the old listeners alive. The symptom is a handler firing twice after the first edit, three times after the second. The fix is a `dispose` handler that undoes the setup.

## Interview questions

- Describe the HMR flow from saving a file to updated code running in the page.
- How does the runtime decide between a hot update and a full reload?
- What are `accept` and `dispose` for? Give an example of a bug caused by a missing `dispose`.
- When does React Fast Refresh fall back to a full reload?
