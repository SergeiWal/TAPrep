## Imports are bindings, not copies

An ES module import is a **live, read-only view** of a variable in the exporting module. When the exporter changes the variable, every importer sees the new value.

```js
// counter.mjs
export let count = 0;
export function increment() { count++; }

// main.mjs
import { count, increment } from './counter.mjs';
console.log(count); // 0
increment();
console.log(count); // 1 — the import follows the variable
count = 5;          // TypeError: assignment to constant variable
```

Importers cannot assign to an imported binding, even if it was declared with `let`. Only the exporting module can change it. Mutating an imported **object** is allowed, though — the binding is read-only, the object it points to is not.

## CommonJS exports values

In CommonJS, `require` returns the `module.exports` object. Destructuring it copies the current values into local variables:

```js
// counter.cjs
let count = 0;
module.exports = { count, increment() { count++; } };

// main.cjs
const { count, increment } = require('./counter.cjs');
increment();
console.log(count);                       // 0 — a copy taken at require time
console.log(require('./counter.cjs').count); // 0 — the exported property was never updated
```

To expose changing state in CJS, export a getter or a function (`getCount()`), or mutate a property of `module.exports` and read it through the object each time.

## Default exports: expression vs binding

`export default` takes an **expression**, and its value is captured once:

```js
let value = 1;
export default value;   // exports the value 1, not the variable
value = 2;              // importers still see 1
```

But `export { value as default }` exports the **binding**, so it stays live. Default-exported function and class declarations (`export default function f() {}`) are bindings too.

## Namespace imports

`import * as utils from './utils.mjs'` creates a **module namespace object**: a frozen-like exotic object with one property per export, each one live. You cannot add, delete or assign properties on it, and its prototype is `null`. Dynamic `import()` resolves to the same kind of object.

## Evaluation order

Each module is evaluated **once**, after all of its dependencies have been evaluated (depth-first, post-order traversal from the entry, in the order of the `import` declarations). For this graph:

```
main → a → c
main → b → c
```

the order is `c`, `a`, `b`, `main`. `c` runs only once even though two modules import it.

## Cycles

Both systems allow circular dependencies, with different failure modes:

| | CommonJS | ES modules |
|---|---|---|
| What the second module sees | the **partial** `module.exports` of the first, as filled so far | bindings that exist but may still be **uninitialized** |
| Accessing a not-yet-set export | `undefined` (silent) | `ReferenceError` for `let`/`const`/`class` in the TDZ |
| Function declarations | available only if already assigned to `exports` | available, because function declarations are initialized during linking |

```js
// a.mjs
import { b } from './b.mjs';
export const a = 'A';
console.log('a sees', b);

// b.mjs
import { a } from './a.mjs';
export const b = 'B';
console.log('b sees', a); // ReferenceError: a is in the TDZ, a.mjs has not run yet
```

Live bindings make cycles workable as long as the values are used **later** (inside functions called after loading), not at the top level during evaluation. The robust fix for a cycle is usually to move the shared code into a third module.

## Interview questions

- What is a live binding? What happens when an importer assigns to an import?
- Why does destructuring a CommonJS export not reflect later changes?
- What is the difference between `export default value` and `export { value as default }`?
- In what order are modules evaluated, and how many times does a shared dependency run?
- How do circular dependencies behave in CommonJS and in ES modules?
