## ES modules in Node

ECMAScript modules (ESM) are the language's standard module system, the same one the browser uses. In Node a file is an ES module if it has the `.mjs` extension, or the `.js` extension and the nearest `package.json` says `"type": "module"`.

```js
// math.mjs
export function add(a, b) { return a + b; }
export default function multiply(a, b) { return a * b; }

// app.mjs
import multiply, { add } from './math.mjs';
console.log(add(2, 3), multiply(2, 3)); // 5 6
```

| Extension | `"type"` in `package.json` | Format |
|---|---|---|
| `.mjs` | any | ESM |
| `.cjs` | any | CommonJS |
| `.js` | `"module"` | ESM |
| `.js` | `"commonjs"` or missing | CommonJS |

Modern Node versions can detect ESM syntax in a `.js` file without a `type` field, but it is better not to rely on that: an explicit `"type"` makes the format obvious to Node and to tools alike.

## Static structure

`import` and `export` are not function calls but declarations. They are allowed only at the module's top level, and the specifier must be a string literal. Thanks to that, the dependency graph is known **before any code runs**. Loading goes through three stages:

1. **Construction**: parse the files and find all `import` declarations recursively;
2. **Linking**: create a binding for each export and connect imports to it;
3. **Evaluation**: run the module code, dependencies before dependents.

Being static lets bundlers drop unused exports (tree shaking) and lets editors check import names. A misspelled import (`import { ad } from './math.mjs'`) is caught at the linking stage, before any code runs.

## Live bindings

An import in ESM is not a copy of a value but a **live binding** to the exporting module's variable. If the exporter changes the variable, the importing module sees the new value. You cannot assign to an import: the binding is read-only.

```js
// counter.mjs
export let count = 0;
export function inc() { count++; }

// app.mjs
import { count, inc } from './counter.mjs';
inc();
console.log(count); // 1: the binding is live
count = 10;         // TypeError: Assignment to constant variable.
```

CommonJS is different: `const { count } = require('./counter')` copies the value at the moment of destructuring, and later changes are not visible.

## What ESM does not have

An ES module always runs in strict mode, and top-level `this` is `undefined`. There are no CommonJS wrapper parameters: `require`, `module`, `exports`, `__filename` and `__dirname` are not defined. Instead:

```js
import { fileURLToPath } from 'node:url';

console.log(import.meta.url);      // file:///home/app/src/app.mjs
console.log(import.meta.filename); // /home/app/src/app.mjs (Node 20.11+)
console.log(import.meta.dirname);  // /home/app/src

// in older versions
const dirname = fileURLToPath(new URL('.', import.meta.url));
```

## Specifiers

ESM in Node looks up files more strictly than `require`:

- relative paths **must include the extension**: `import './utils.js'`, not `'./utils'`;
- importing a directory with `index.js` does not work;
- built-in modules can be imported with the `node:` prefix (`import fs from 'node:fs'`);
- a specifier can be a URL: `file:`, `data:`.

JSON is imported with an import attribute: `import config from './config.json' with { type: 'json' };`.

## Top-level await

`await` is allowed at the top level of an ES module. Modules that import such a module wait until it finishes evaluating.

```js
// db.mjs
export const connection = await connect(process.env.DATABASE_URL);
```

This is convenient for initialization but slows down loading of the whole graph: while the module waits, the modules that depend on it do not run.

## Dynamic import()

`import(specifier)` is an expression that returns a promise of the module namespace object. It can be called anywhere, with a computed path, and works both in ESM and in CommonJS. It is the only way to load ESM from CommonJS in Node versions where `require` cannot load ES modules.

```js
const { default: chalk } = await import('chalk');
```

## Compared with CommonJS

| | CommonJS | ESM |
|---|---|---|
| Syntax | `require` / `module.exports` | `import` / `export` |
| Loading | Synchronous, at run time | Asynchronous, graph built up front |
| Import | A copy of the value | A live binding |
| Strict mode | Only with `'use strict'` | Always |
| `__dirname` | Available | `import.meta.dirname` |
| Top-level await | No | Yes |
| Extension in path | Optional | Required |

## Interview questions

- How does Node decide that a file is an ES module?
- What are live bindings, and how does an ESM import differ from destructuring `require`?
- Why does ESM allow tree shaking while CommonJS does not?
- What replaces `__dirname` and `require` in an ES module?
- How does top-level await work, and how does it affect loading the module graph?
