## Two module systems

JavaScript has two module systems in wide use. **CommonJS** (CJS) was created for Node.js before the language had modules. **ES modules** (ESM) are the standard defined by ECMAScript in 2015, supported natively by browsers and by Node.js.

```js
// CommonJS
const { readFile } = require('node:fs');
function parse(text) { /* ... */ }
module.exports = { parse };

// ES module
import { readFile } from 'node:fs';
export function parse(text) { /* ... */ }
```

## The main differences

| | CommonJS | ES modules |
|---|---|---|
| Syntax | `require()`, `module.exports`, `exports.x` | `import`, `export` |
| Structure | dynamic: `require` is a function call, anywhere in code | static: `import`/`export` only at the top level, analysable without running code |
| Loading | synchronous, file read on the spot | asynchronous: parse → link the whole graph → evaluate |
| Exports | a **copy** of the value assigned to `module.exports` at the time of reading | **live bindings** to the exporter's variables |
| Strict mode | only with `'use strict'` | always |
| Top-level `this` | `module.exports` | `undefined` |
| Top-level `await` | no | yes |
| File context | `__filename`, `__dirname`, `require`, `module` (function wrapper parameters) | `import.meta.url`, `import.meta.dirname`/`filename` in Node.js, `import.meta.resolve` |
| Browser support | only through a bundler | native, `<script type="module">` |

## How CommonJS works

Node.js wraps every CJS file in a function:

```js
(function (exports, require, module, __filename, __dirname) {
  // your module code
});
```

`require(id)` resolves the path, checks the **module cache**, and if the module is not there, creates `module = { exports: {} }`, stores it in the cache, runs the wrapper and returns `module.exports`. Consequences:

- A module's code runs **once**; later `require` calls return the cached `module.exports`.
- Reassigning `exports = {...}` does nothing useful, because it only rebinds the local parameter; `module.exports = {...}` replaces the exported object.
- Because the module is cached *before* it runs, a circular `require` returns a **partially filled** `exports` object rather than looping forever.

## How ES modules work

An ES module graph is processed in three phases:

1. **Construction** — fetch and parse every module reachable from the entry, using the static `import` declarations. Syntax errors anywhere stop the whole graph before any code runs.
2. **Linking** — create the module environments and connect each import to the exporting module's binding. A missing named export is an error at this stage (`SyntaxError: does not provide an export named …`).
3. **Evaluation** — run module bodies, dependencies first (depth-first, post-order), each module exactly once.

Static structure is what enables **tree shaking**: a bundler can see which exports are never imported and drop them. With CJS, `require(someVariable)` and `module.exports[name] = …` make that analysis unreliable.

## Interop in Node.js

Node.js decides the format by the file extension (`.mjs` is ESM, `.cjs` is CJS) or, for `.js`, by the `"type"` field of the nearest `package.json`.

- ESM can `import` a CJS module: its `module.exports` becomes the **default** export, and Node.js tries to detect named exports statically.
- CJS cannot use `import` statements, but it can call `import()` (asynchronous). Recent Node.js versions also allow `require()` of an ES module as long as that module (and its graph) does not use top-level `await`.

For libraries, `package.json` `"exports"` with `"import"` and `"require"` conditions lets one package ship both formats.

## Interview questions

- What are the main differences between CommonJS and ES modules?
- Why are ES module imports and exports required to be static, and what does that enable?
- What does Node.js wrap a CommonJS module in, and why does `exports = {}` not work?
- What are the three phases of loading an ES module graph?
- How does Node.js decide whether a `.js` file is CommonJS or ESM?
