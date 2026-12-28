## Unused exports are not the whole story

Tree shaking by usage removes unused *exports*, but a module whose exports are all unused can still be kept, because running it might do something: patch a prototype, register a custom element, inject CSS, set a global. The bundler cannot prove a module has no **side effects**, so by default it keeps every imported module and runs it.

The `sideEffects` hint lets a package say "my modules only define things; if nobody uses their exports, skip them entirely".

```json
{
  "name": "ui-kit",
  "sideEffects": false
}
```

```json
{
  "name": "ui-kit",
  "sideEffects": ["*.css", "./src/polyfills.js"]
}
```

`false` declares every module of the package free of side effects. An array lists the files that do have them, as glob patterns relative to the package; a pattern without a `/` matches the file name in any directory. The same flag can be set per rule in the config (`module.rules[].sideEffects`), which is how you fix a third-party package that lacks it.

## What the flag enables: skipping barrels

The flag pays off most with **barrel files** — an `index.js` that re-exports a whole library:

```js
// ui-kit/index.js
export { Button } from './Button.js';
export { DatePicker } from './DatePicker.js';   // pulls in a date library
export { Chart } from './Chart.js';              // pulls in d3
```

```js
import { Button } from 'ui-kit';
```

Without `sideEffects: false`, the bundler must include `index.js` and therefore execute `DatePicker.js` and `Chart.js` and everything they import, even though their exports are unused — any of them could have side effects. With the flag, webpack and Rspack (`optimization.sideEffects`, on in production) see that `index.js` only re-exports, connect the import straight to `Button.js`, and drop `index.js`, `DatePicker.js` and `Chart.js` from the graph.

This is different from usage-based tree shaking: `usedExports` removes dead code *inside* included modules, `sideEffects` removes *whole modules* and stops the traversal into their dependencies. They complement each other.

## The CSS trap

```js
import './global.css';           // side-effect import: no names
import styles from './Button.module.css';
```

A side-effect-only import uses no exports. If the package or the rule says `sideEffects: false` and does not exempt CSS, the bundler drops `global.css` and the styles silently disappear: there is no error, the module is simply not in the graph. That is why the array form usually starts with `"*.css"`.

The same applies to polyfills and registration code:

```js
import 'core-js/stable';        // must run
import './register-elements';   // customElements.define(...)
```

## Declaring it truthfully

`sideEffects: false` is a promise, not a check. Typical things that make a module side-effectful:

- top-level calls that change globals: `window.foo = …`, `Array.prototype.x = …`;
- registrations: `customElements.define`, `i18n.addResources`, a plugin registry;
- imports of CSS or other side-effect files;
- top-level code that throws or logs on purpose.

Defining classes, functions, constants and calling pure factories annotated with `/*#__PURE__*/` is fine.

## Levels of the setting

| Setting | Effect |
|---|---|
| `optimization.sideEffects: true` (production) | read `package.json` flags and also analyse source to detect side-effect-free modules |
| `optimization.sideEffects: 'flag'` (development) | read only the flags |
| `optimization.sideEffects: false` | ignore everything, keep all modules |
| `module.rules[].sideEffects` | override for matching modules |

## Checking

In `stats` (with `optimizationBailout`) or Rsdoctor, a module skipped because of the flag no longer appears in its chunk, and the re-exporting barrel disappears. If a library does not shrink, look at its `package.json`: no `sideEffects`, a CommonJS `main` without a `module`/`exports` ESM entry, or a single pre-bundled file all prevent the optimization.

## Interview questions

- What is a side effect from the bundler's point of view?
- How does `sideEffects: false` help with barrel `index.js` files?
- Why can `sideEffects: false` make global CSS disappear, and how is it fixed?
- How do `usedExports` and `sideEffects` complement each other?
