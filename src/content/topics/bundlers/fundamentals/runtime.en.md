## What is inside a bundle

Open a webpack or Rspack bundle built with `mode: 'none'` and you will see three parts: a table of module functions, a module cache, and a `require` function that connects them. This **runtime** replaces the browser's module loader.

```js
(() => {
  var __webpack_modules__ = {
    './src/math.js': (module, exports, __webpack_require__) => {
      __webpack_require__.d(exports, { add: () => add });
      const add = (a, b) => a + b;
    },
    './src/index.js': (module, exports, __webpack_require__) => {
      var _math = __webpack_require__('./src/math.js');
      console.log((0, _math.add)(1, 2));
    },
  };

  var __webpack_module_cache__ = {};

  function __webpack_require__(moduleId) {
    var cached = __webpack_module_cache__[moduleId];
    if (cached !== undefined) return cached.exports;
    var module = (__webpack_module_cache__[moduleId] = { exports: {} });
    __webpack_modules__[moduleId](module, module.exports, __webpack_require__);
    return module.exports;
  }

  __webpack_require__('./src/index.js');
})();
```

## How it works

- Every module's code is wrapped in a function with the parameters `module`, `exports` and `__webpack_require__`. The wrapper gives each module its own scope, which is what the browser's module system would do.
- **The module is put into the cache before its function runs.** That makes cycles terminate: when `a` requires `b` and `b` requires `a` back, the second call finds `a` in the cache and returns its exports, possibly still incomplete.
- A module executes **once**. Every later `require` returns the same `exports` object, so module-level state is shared.
- ESM exports become getters via `__webpack_require__.d`. A getter reads the current value of the binding, which gives ES modules their **live bindings**: if the exporting module reassigns `count`, importers see the new value.
- `(0, _math.add)(1, 2)` calls the function without `this` bound to the namespace object, exactly like a call to an imported function in native ESM.

In production the module ids are short numbers (`optimization.moduleIds: 'deterministic'`) and, with scope hoisting, many ESM modules are merged into one function so the wrappers disappear.

## Runtime helpers

The runtime is assembled from small helpers; only the ones the build needs are included.

| Helper | Job |
|---|---|
| `__webpack_require__.d` | define export getters |
| `__webpack_require__.r` | mark exports as an ES module (`__esModule`, `Symbol.toStringTag`) |
| `__webpack_require__.n` | interop: get the default export of a CommonJS module |
| `__webpack_require__.e` | ensure a chunk is loaded, returns a promise |
| `__webpack_require__.l` | load a script by URL |
| `__webpack_require__.p` | the public path |
| `__webpack_require__.hmrC`, `.hmrM` | Hot Module Replacement |

Rspack generates the same runtime shape, so plugins that inspect or patch runtime modules mostly keep working.

## Loading async chunks

An `import('./chart')` compiles to:

```js
__webpack_require__.e(481).then(__webpack_require__.bind(__webpack_require__, './src/chart.js'));
```

`__webpack_require__.e` looks up the chunk's URL (`publicPath` + the chunk file name from a map in the runtime), adds a `<script>` tag and returns a promise. The chunk file itself does not execute modules; it registers them:

```js
(self.webpackChunkapp = self.webpackChunkapp || []).push([[481], {
  './src/chart.js': (module, exports, __webpack_require__) => { /* … */ },
}]);
```

The runtime has replaced the array's `push` with a callback that copies the new module functions into `__webpack_modules__` and resolves the promise of chunk 481. This is called **JSONP chunk loading**. The global name comes from `output.chunkLoadingGlobal`; Rspack 2 changed its default prefix from `webpackChunk` to `rspackChunk`. Two apps built with the same name on one page will overwrite each other's modules, which is why `output.uniqueName` exists.

## The runtime chunk

By default the runtime is embedded into each entry chunk. It contains the chunk-id-to-file-name map, so its content changes whenever any async chunk changes. `optimization.runtimeChunk: 'single'` moves it into one small file shared by all entries — two entries on one page then share one module cache, and the entry chunks keep their hashes when only an async chunk changes.

## Interview questions

- What does `__webpack_require__` do, and why is a module put into the cache before it runs?
- How do ES module live bindings survive bundling?
- How is an async chunk loaded and how do its modules become available?
- Why would you extract the runtime into its own chunk?
