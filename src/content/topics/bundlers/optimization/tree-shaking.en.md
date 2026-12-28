## The idea

**Tree shaking** removes exports that no module uses. If `utils.js` exports `formatDate` and `parseCsv` and the app imports only `formatDate`, `parseCsv` should not ship. The name comes from shaking a tree so that dead leaves fall off.

It is not one step but a cooperation of several:

1. **Export analysis** — the bundler learns which exports each module provides (`optimization.providedExports`).
2. **Usage analysis** — starting from entries, it records which exports are actually imported (`optimization.usedExports`), including through re-exports.
3. **Code generation** — unused exports are no longer exported; webpack marks them with a comment like `/* unused harmony export parseCsv */`.
4. **Dead code elimination** — the minifier (Terser or SWC) deletes the now unreferenced function.

Steps 1–3 are done by webpack or Rspack, step 4 by the minifier. That is why tree shaking "does not work" in development: `mode: 'development'` neither minifies nor, by default, enables `usedExports`.

## Why ES modules

Tree shaking depends on static structure. ESM imports and exports are declarations at the top level with literal names:

```js
import { formatDate } from './utils.js';   // the bundler knows exactly what is used
```

CommonJS is dynamic: `require` can be called conditionally, with a computed name, and `module.exports` can be reassigned:

```js
const utils = require('./utils');
const fn = utils[process.env.FORMATTER]; // which export? unknown
```

Webpack 5 and Rspack analyse common CommonJS patterns (`exports.x = …`, `const { x } = require(…)`; Rspack 2 extends this to property access and destructuring of `require` results), but anything dynamic makes the whole module "used". A classic mistake is a Babel or TypeScript config that compiles ESM to CommonJS before the bundler sees it — set `modules: false` (Babel) or `"module": "esnext"` / `"preserve"` (TypeScript) so the bundler gets real `import`/`export`.

## Inner graph

Webpack 5 added `optimization.innerGraph` (on in production; Rspack has the same): it tracks which top-level symbols each export depends on.

```js
import { heavy } from './heavy';
function used() { return 1; }
function unused() { return heavy(); }
export { used, unused };
```

If only `used` is imported, the inner graph sees that `heavy` is referenced only from `unused`, so the import of `heavy` is unused too, and — if `./heavy` has no side effects — the whole module can be dropped.

## What blocks tree shaking

| Pattern | Why it blocks |
|---|---|
| `import * as utils` passed around as a value | the bundler cannot see which properties are read |
| `export default { a, b }` (an object) | the object is one export; its properties are not separate exports |
| Top-level code with side effects | the module must run even if no export is used |
| Class with static properties or decorators | the transpiled output may look like it has side effects |
| A library shipped as one CommonJS bundle | no static structure to analyse |

Namespace imports are fine when used statically (`utils.formatDate(…)`): webpack tracks property access on a namespace object.

## `/*#__PURE__*/`

The minifier removes an unused variable only if computing its value has no side effects. A function call might have them, so

```js
const Button = /*#__PURE__*/ createComponent('button');
```

tells the minifier the call is safe to drop if `Button` is unused. Compilers insert this annotation for JSX and class transforms; library authors add it manually. Rspack 2 also supports the `#__NO_SIDE_EFFECTS__` annotation on function declarations behind `experiments.pureFunctions`.

## Export mangling

With `optimization.mangleExports` (production default `'deterministic'`), used export names are shortened (`formatDate` → `a3`) inside the bundle, which saves bytes on every access. It applies only when all uses are known statically.

## Checking it worked

- Build with `mode: 'production'` and `optimization.minimize: false` to read the output with `unused harmony export` comments.
- Use `stats` with `usedExports: true` or Rsdoctor's module view to see used and unused exports per module.
- Watch for a library that does not shrink: it is usually CommonJS or lacks `sideEffects` information (next article).

## Interview questions

- Which steps make up tree shaking, and which of them does the minifier perform?
- Why does tree shaking rely on ES modules? What can webpack 5 and Rspack do with CommonJS?
- Why is `export default { a, b }` worse for tree shaking than named exports?
- What does `/*#__PURE__*/` tell the minifier?
