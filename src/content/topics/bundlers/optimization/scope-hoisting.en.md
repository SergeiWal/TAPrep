## The cost of module wrappers

The bundle runtime wraps every module in a function and connects modules through `__webpack_require__` calls and export getters. For an app with thousands of small modules that means thousands of closures to create at startup, a property lookup for every imported binding, and code the minifier cannot optimize across module boundaries.

**Scope hoisting** (webpack's `ModuleConcatenationPlugin`, enabled by `optimization.concatenateModules`, on in production; Rspack implements the same) merges ES modules into one function scope when it is safe, the way Rollup does:

```js
// before: two wrappers
'./math.js': (m, e, r) => { r.d(e, { add: () => add }); const add = (a, b) => a + b; },
'./index.js': (m, e, r) => { const math = r('./math.js'); console.log((0, math.add)(1, 2)); },

// after: one scope
'./index.js + 1 modules': (m, e, r) => {
  // ./math.js
  const add = (a, b) => a + b;
  // ./index.js
  console.log(add(1, 2));
},
```

Imports become direct references to variables, the wrappers disappear, and the minifier now sees `add` used once with constant arguments — it can inline it.

## How the plugin decides

Concatenation starts from a **root** module and tries to pull its dependencies into the same scope. A dependency can be concatenated only if all of these hold:

| Requirement | Why |
|---|---|
| it is an ES module (`import`/`export`) | CommonJS needs `module` and `exports` objects at run time |
| every module that imports it is inside the same concatenated group | otherwise someone outside still needs a real module object |
| it is in the same chunks as the root | a merged scope cannot be split between files |
| it is imported statically, not through `import()` | a dynamic import needs a separately loadable module |
| it does not use `eval()` | `eval` can reference any name, so renaming variables is unsafe |
| it is not wrapped for HMR (`module.hot`) | HMR replaces individual module functions |

Conflicting top-level names are renamed (`add` from two modules becomes `add` and `math_add`). When a requirement fails, the module stays a separate wrapped module and the bundler records a **bailout reason**, visible in `stats.optimizationBailout`:

```text
ModuleConcatenation bailout: Module is not an ECMAScript module
ModuleConcatenation bailout: Cannot concat with ./src/legacy.js: Module is referenced from these modules with unsupported syntax: ./src/x.js (referenced with cjs require)
```

## Why it is disabled in development

Concatenation needs the final graph and makes HMR impossible at module granularity, so development mode does not use it. That is also why the dev bundle is bigger and slower to start than the production one — not a bug.

## Effects

- **Smaller output**: fewer wrappers, fewer `__webpack_require__` calls, shorter variable names after minification.
- **Faster startup**: fewer functions to create and call; this was the main motivation in webpack 3, where the plugin was introduced.
- **Better dead code elimination**: the minifier sees across former module boundaries.
- **Harder debugging without source maps**: a stack trace points into `index.js + 12 modules`.

## Scope hoisting, tree shaking and side effects together

The three production optimizations reinforce each other:

1. `sideEffects` removes whole unused modules and barrels;
2. `usedExports` + `innerGraph` mark unused exports and the imports only they reference;
3. `concatenateModules` merges the remaining ESM modules into scopes;
4. the minifier deletes everything now unreferenced and inlines small functions.

A single CommonJS module in the middle of an ESM graph breaks steps 2–3 for itself and often for the modules around it, which is a reason to prefer ESM builds of dependencies.

## Library output

For libraries, Rspack 2 provides `output.library.type: 'modern-module'` to emit ES module output (replacing the removed `EsmLibraryPlugin` and `experiments.outputModule`), and concatenation is what keeps such output close to hand-written ESM. Webpack 5 emits ESM libraries with `experiments.outputModule: true` and `output.library.type: 'module'`.

## Interview questions

- What does scope hoisting change in the output, and what are the benefits?
- Name the conditions under which a module cannot be concatenated.
- Why is concatenation disabled in development mode?
- Where do you look to find out why a module was not concatenated?
