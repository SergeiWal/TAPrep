## Two phases

Before a scope's code runs, the engine **instantiates** its declarations: it creates bindings for every name declared in that scope. Only then does it execute the statements one by one. "Hoisting" is the informal name for the visible effect: a declaration acts as if it were moved to the top of its scope. Nothing is physically moved; the bindings simply exist from the start of the scope, in different states.

| Declaration | Binding created at scope start | Initial state | Access before the line |
|---|---|---|---|
| `function f() {}` | yes | initialized with the function | works |
| `var x` | yes | `undefined` | returns `undefined` |
| `let x`, `const x` | yes | uninitialized (TDZ) | `ReferenceError` |
| `class C {}` | yes | uninitialized (TDZ) | `ReferenceError` |
| `import` | yes (module) | linked before any code runs | works (live binding) |

## Function declarations

A function declaration is hoisted together with its body, so it can be called before its line:

```js
greet(); // "hi"
function greet() { console.log('hi'); }
```

A **function expression** is just a value assigned to a variable; only the variable is hoisted:

```js
sayHi(); // TypeError: sayHi is not a function (it is undefined)
var sayHi = function () { console.log('hi'); };

sayBye(); // ReferenceError: cannot access 'sayBye' before initialization
const sayBye = () => console.log('bye');
```

If a `var` and a function declaration share a name, the function wins during instantiation, and a later assignment overwrites it at runtime.

## `var` hoisting

`var` creates the binding initialized to `undefined`, so reading it early gives `undefined` silently:

```js
console.log(count); // undefined
var count = 5;
```

## The temporal dead zone

For `let`, `const` and `class`, the binding exists from the start of the block but stays **uninitialized** until the declaration line executes. The period between entering the block and that line is the **temporal dead zone (TDZ)**. Any access in the TDZ throws a `ReferenceError`, even `typeof`:

```js
{
  console.log(typeof value); // ReferenceError
  let value = 1;
}
```

The TDZ is about time, not position. A function that references a `let` declared below it is fine as long as it is *called* after the declaration has run:

```js
function read() { return config; }
const config = { debug: true };
read(); // works: called after initialization
```

The existence of the binding also shadows outer names immediately:

```js
const x = 'outer';
{
  console.log(x); // ReferenceError, not "outer": inner x is in its TDZ
  const x = 'inner';
}
```

## Default parameters

Parameters form their own scope and are initialized left to right, so a default may refer to earlier parameters but not later ones:

```js
function f(a = b, b = 1) {} // f() throws: b is in its TDZ
function g(a = 1, b = a + 1) { return b; } // g() → 2
```

## Why the TDZ exists

The TDZ catches the use of a variable before it has a meaningful value, makes `const` behave consistently (a constant should never be observed as `undefined` and then as something else), and gives classes the same safety as other declarations.

## Interview questions

- What is hoisted for `var`, `let`, `const`, function declarations and function expressions?
- What is the temporal dead zone, and why does `typeof` throw inside it?
- Why does calling a `var` function expression before its line give a `TypeError` and not a `ReferenceError`?
- Can a function reference a `const` declared below it?
- What happens when a `var` and a function declaration have the same name?
