## CommonJS in brief

CommonJS is Node.js's original module system. A module is a file; it gets dependencies by calling `require()` and exposes whatever it puts into `module.exports`.

```js
// math.js
function add(a, b) { return a + b; }
module.exports = { add };

// app.js
const { add } = require('./math');
console.log(add(2, 3)); // 5
```

A file is CommonJS if it has the `.cjs` extension, or the `.js` extension and the nearest `package.json` has no `"type": "module"` (or has `"type": "commonjs"`).

## The module wrapper

Node does not run the file as is: before running it, it wraps the code in a function.

```js
(function (exports, require, module, __filename, __dirname) {
  // your module code
});
```

This is where the module's "global" variables come from: `exports`, `require`, `module`, `__filename` and `__dirname` are wrapper parameters, not real globals. The wrapper also explains why a module's top-level variables do not leak into the global scope: they are local to that function.

## How require works

`require(id)` synchronously goes through several steps:

1. **Path resolution.** Built-in modules (`fs`, `node:fs`) are returned at once. A path starting with `./`, `../` or `/` is looked up as a file (trying the `.js`, `.json`, `.node` extensions), then as a directory (`package.json` → `main`, then `index.js`). A bare name (`lodash`) is looked up in `node_modules` directories from the current one up to the root.
2. **Cache check.** If a module with that full path was already loaded, `require` returns its `module.exports` at once.
3. **Loading and running.** A `module` object is created, put into the cache **first**, and then the module code runs.
4. **Return** of `module.exports`.

Because `require` is synchronous, it can be called anywhere, including inside a condition or a function, and the path can be computed at run time.

## The module cache

A module runs once; every later `require` gets the same object. That makes a module a convenient singleton: a database connection or configuration is created on first load.

```js
// counter.js
let count = 0;
module.exports = { inc: () => ++count };

// a.js and b.js get the same counter
```

The cache lives in `require.cache`, keyed by the file's absolute path. Deleting an entry forces the module to load again, which is how some hot-reload tools work. The cache is keyed by path: the same package installed in two different `node_modules` directories loads twice.

## module.exports and exports

`exports` is a variable that initially points to the same object as `module.exports`. What gets returned is always `module.exports`.

```js
exports.a = 1;              // works: adds a property to the shared object
module.exports = { b: 2 };  // works: replaces the exported object
exports = { c: 3 };         // does not work: the variable now points elsewhere
```

| Statement | Result |
|---|---|
| `exports.x = …` | Adds a property to the export |
| `module.exports.x = …` | The same |
| `module.exports = …` | Replaces the whole export (a function, class, object) |
| `exports = …` | Exports nothing: breaks the link to `module.exports` |

## Circular dependencies

If `a.js` requires `b.js` and `b.js` requires `a.js`, Node does not recurse forever. When `b.js` calls `require('./a')`, module `a` is already in the cache but has not finished running, and `b` gets its **partially filled** `module.exports`.

```js
// a.js
exports.done = false;
const b = require('./b');
console.log('in a, b.done =', b.done);
exports.done = true;

// b.js
exports.done = false;
const a = require('./a');
console.log('in b, a.done =', a.done); // false: a has not reached its end
exports.done = true;
```

If `a.js` replaced `module.exports` with a new object at the end of the file, `b` would keep a reference to the old empty object forever. A cycle is a sign that the shared code belongs in a third module.

## Errors while loading

If the module code throws, Node removes it from the cache, and the next `require` tries to run the module again. If the module is not found, an error with the code `MODULE_NOT_FOUND` is thrown.

## Interview questions

- What is the module wrapper, and where do `__dirname` and `require` come from inside a module?
- How does `exports` differ from `module.exports`? Why does `exports = {…}` export nothing?
- How does the module cache work, and how do you load a module again?
- What does a module in a circular dependency see, and how do you avoid it?
- In what order does `require` look up a relative path and a bare package name?
