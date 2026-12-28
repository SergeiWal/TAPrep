## The problem modules solve

Before ES2015, every `<script>` shared one global scope. Two libraries declaring `utils` overwrote each other, and any code could change any variable. The **module pattern** gave JavaScript what it lacked: private state, a public API and a namespace.

## IIFE and the revealing module pattern

An immediately invoked function expression creates a scope; the returned object is the public API, and everything else stays private in the closure.

```js
const counterModule = (function () {
  let count = 0;                          // private
  function log(msg) { console.log(msg); } // private helper

  function increment() { count += 1; log(`count=${count}`); return count; }
  function reset() { count = 0; }

  return { increment, reset, get value() { return count; } };   // "revealed" public API
})();

counterModule.increment();  // 1
counterModule.count;        // undefined — not reachable
```

The **revealing** variant (Christian Heilmann) defines all functions privately and returns an object literal that maps public names to them, so the API is visible in one place at the bottom. jQuery, Lodash and early app code were built this way; CommonJS (`module.exports`) and AMD formalised the idea.

## ES modules

ES modules make the pattern part of the language:

```js
// counter.js
let count = 0;                       // module-private: not exported
export function increment() { return ++count; }
export function reset() { count = 0; }
export { count };                    // a live, read-only binding
```

Key properties:

| Property | Meaning |
|---|---|
| Module scope | top-level variables are private unless exported |
| Evaluated once | every importer shares one instance — a module is a natural singleton |
| Live bindings | importers see the current value of `count`, not a copy; they cannot assign to it |
| Static structure | `import`/`export` are analysable at build time, which enables tree shaking |
| Strict mode by default | no accidental globals |
| Async/dynamic | `import('./heavy.js')` for code splitting |

Because modules are evaluated once and cached, module-level state is shared app-wide. That is convenient for a configured API client and dangerous for request-specific data on the server (SSR), where the same module instance serves all users.

## Privacy options compared

| Technique | Privacy | Notes |
|---|---|---|
| Closure (factory or IIFE) | real | one copy of methods per instance unless shared |
| Unexported module variable | real | one per module, shared by all importers |
| `#private` class fields | real, enforced by the engine | `obj.#x` outside the class is a syntax error |
| `_underscore` convention | none | documentation only |
| TypeScript `private` | compile time only | visible at runtime |

## The module as a facade

A feature folder with an `index.ts` that re-exports a few things is the module pattern at the package level: the public API is the facade, internal files are private by convention (and by lint rules such as FSD's public API rule or `no-restricted-imports`). Keep barrels small: re-exporting everything defeats the purpose and can hurt tree shaking and build times.

## Interview questions

- How does the IIFE/revealing module pattern create private state?
- What are live bindings in ES modules, and how do they differ from CommonJS exports?
- Why is a module effectively a singleton, and when is that a problem?
- Compare closures, `#private` fields and the underscore convention for privacy.
