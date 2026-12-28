## Why interop is hard

CommonJS loads synchronously and learns a module's exports only by running it. ESM loads asynchronously and knows the exports up front from static parsing. The two models have to fit together somehow, because the npm ecosystem holds packages in both formats.

## Importing CommonJS from ESM

An ES module can import a CommonJS module with a plain `import`. The `module.exports` object becomes the **default export**.

```js
// legacy.cjs
module.exports = { greet: (name) => `Hi, ${name}`, version: 2 };

// app.mjs
import legacy from './legacy.cjs';
legacy.greet('Ann');

import { greet } from './legacy.cjs'; // works too
```

Named imports work because, before running it, Node statically analyses the CommonJS source (with the cjs-module-lexer library) and looks for patterns like `exports.name = …` and `module.exports = { name }`. The analysis is heuristic: if the exports are built dynamically (in a loop, through `Object.assign` with computed keys), a named import fails, and only the default export remains.

Named imports from CommonJS are a snapshot taken when the module runs, not live bindings: a CommonJS module has no way to report changes.

## Loading ESM from CommonJS

Historically, `require()` of an ES module threw `ERR_REQUIRE_ESM`, and the only way out was dynamic `import()`, which returns a promise:

```js
// app.cjs
async function main() {
  const { default: chalk } = await import('chalk');
  console.log(chalk.green('ok'));
}
main();
```

In Node 22.12 and 20.19 (and every version from 23 on) `require()` can load ES modules synchronously: `require(esm)`. Its limits:

- the graph of loaded ES modules **must not contain top-level await**, otherwise it throws `ERR_REQUIRE_ASYNC_MODULE`, because a synchronous `require` cannot wait;
- `require` returns the module's **namespace object**: the default export is in the `default` property, named exports in properties of the same name;
- if the ES module exports the name `"module.exports"`, `require` returns its value, which lets a package author keep the old export shape for CommonJS consumers.

```js
// esm-lib.mjs
export default function hello() {}
export const answer = 42;

// app.cjs (Node 22.12+)
const lib = require('./esm-lib.mjs');
lib.default(); lib.answer; // 42
```

Packages that also support older Node versions still use `import()` or publish two builds.

## createRequire: require inside ESM

An ES module has no `require`, but one can be created. You need it to load JSON without import attributes, a native `.node` addon, or to use `require.resolve`.

```js
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

const pkg = require('./package.json');
const addonPath = require.resolve('native-addon');
```

## The dual package hazard

A package that publishes both a CommonJS and an ESM build through conditional exports risks the **dual package hazard**: in one application some code imports the package with `import`, other code with `require`, and **two different instances** load, with two copies of state.

```js
// inside the application
import { Store } from 'state-lib';         // dist/index.mjs
const { Store: S2 } = require('state-lib'); // dist/index.cjs
Store === S2; // false: instanceof breaks, singletons split in two
```

The consequences: `instanceof` breaks, a cache or plugin registry exists in two copies, and registering in one copy is invisible to the other.

| How to avoid it | How it works |
|---|---|
| An ESM wrapper over CommonJS | One implementation (CommonJS), and the `import` entry is a thin `.mjs` that re-exports it |
| ESM only | One build; consumers on old CommonJS use `import()` |
| State outside the module | Both builds keep shared state, for example in `globalThis` under a unique key |
| The `module-sync` condition | One ESM build is served to both `import` and `require(esm)` where that is supported |

## Practical rules

- A new package is simplest to publish as ESM only, unless it must support old Node versions.
- When publishing both formats, make sure the package has no module-level state, or use a wrapper.
- Every file's type must be unambiguous: `.mjs`/`.cjs` or an explicit `"type"` field.

## Interview questions

- What does an ES module get when it imports a CommonJS module? Why does a named import sometimes fail?
- How do you load an ES module from CommonJS in old and new Node versions? What are the limits of `require(esm)`?
- Why does `createRequire` exist?
- What is the dual package hazard and how do you avoid it?
- Why are named imports from CommonJS not live bindings?
