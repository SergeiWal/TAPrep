## What scope is

**Scope** is the region of code where a name (a variable, function or class) can be referenced. JavaScript uses **lexical** (static) scope: the scopes are determined by where the code is written, not by how functions are called. The engine can work out every scope before the code runs.

## Kinds of scope

| Scope | Created by | What lives there |
|---|---|---|
| Global | the script itself | top-level `var` and function declarations (also become properties of `globalThis` in classic scripts), top-level `let`/`const`/`class` (do not) |
| Module | each ES module file | all top-level declarations of the module; nothing leaks to `globalThis` |
| Function | each function call | parameters, `var`, `let`, `const`, inner function declarations |
| Block | `{ }`, `if`, `for`, `while`, `switch`, `try/catch` | `let`, `const`, `class` and (in strict mode) function declarations |

`var` ignores blocks: it is scoped to the nearest function (or the global/module scope). `let`, `const` and `class` are block scoped.

```js
function demo() {
  if (true) {
    var a = 1;
    let b = 2;
  }
  console.log(a); // 1
  console.log(b); // ReferenceError: b is not defined
}
```

## The scope chain

Every scope has a link to its **outer** scope. To resolve a name, the engine looks in the current scope, then in the outer one, and so on up to the global scope. If the name is not found anywhere, reading it throws a `ReferenceError`.

```js
const level = 'global';
function outer() {
  const level = 'outer';
  function inner() {
    return level; // found in outer's scope
  }
  return inner();
}
outer(); // "outer"
```

Because the chain is lexical, moving the call site does not change the result: `inner` will always see `outer`'s `level`, wherever `inner` is called from. This is exactly what makes closures possible.

## Shadowing

A declaration in an inner scope with the same name **shadows** the outer one: the outer variable becomes unreachable by that name inside the inner scope. Shadowing is legal, but `let` cannot be redeclared in the same scope, and a `let` in a block cannot coexist with a `var` of the same name hoisted through that block:

```js
let x = 1;
{
  let x = 2;      // shadows, fine
}
let x = 3;        // SyntaxError: x has already been declared
```

## Assignment to an undeclared name

In sloppy mode, assigning to a name that is not declared anywhere creates a **global variable** — a common source of bugs:

```js
function save() {
  result = 42; // forgot let: creates globalThis.result in sloppy mode
}
```

In strict mode (and in every module and class body) this throws a `ReferenceError`. Reading an undeclared name throws in both modes; only `typeof undeclared` is safe.

## Global object vs global scope

In a classic script, top-level `var x` and `function f` become properties of `globalThis` (`window` in browsers). Top-level `let`, `const` and `class` live in a separate declarative record of the global scope: they are global variables, but not properties of `globalThis`. In ES modules nothing becomes a global property, because each module has its own scope.

```js
var a = 1;
let b = 2;
globalThis.a; // 1
globalThis.b; // undefined
```

## Blocks and loops

Each iteration of a `for (let …)` loop gets a **fresh binding** of the loop variable, copied from the previous iteration. That is why closures created in the loop body see different values. A `for (var …)` loop shares one binding across all iterations.

## Interview questions

- What is lexical scope? How is it different from dynamic scope?
- Which constructs create a new scope, and how does `var` differ from `let` there?
- What happens when you assign to an undeclared variable in sloppy and strict mode?
- Why is a top-level `let` not a property of `window`?
- What is shadowing, and when does redeclaration become a `SyntaxError`?
