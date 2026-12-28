## `this` is decided by the call

Unlike variables, `this` is not lexical (except in arrow functions). For a regular function, `this` is determined **at call time** by how the function is called. The same function can see different `this` values in different calls.

```js
function whoAmI() { return this?.name; }
const a = { name: 'A', whoAmI };
const b = { name: 'B', whoAmI };
a.whoAmI(); // "A"
b.whoAmI(); // "B"
```

## The four binding rules

| Rule | Call form | `this` |
|---|---|---|
| `new` binding | `new Fn()` | the newly created object |
| Explicit binding | `fn.call(obj)`, `fn.apply(obj)`, `fn.bind(obj)()` | `obj` |
| Implicit binding | `obj.fn()` | `obj` (the object before the dot) |
| Default binding | `fn()` | `undefined` in strict mode, `globalThis` in sloppy mode |

The rules have a priority: `new` > explicit (`bind`) > implicit > default. A bound function called with `new` ignores the bound `this` and gets the new object; a bound function called as a method keeps its bound `this`.

## Default binding and strict mode

A plain call `fn()` has no receiver. In strict mode (modules, classes, `'use strict'`) `this` is `undefined`; in sloppy mode it is replaced by the global object. That difference turns many bugs into either a silent global write or a loud `TypeError`:

```js
'use strict';
function show() { return this; }
show(); // undefined
```

## Losing `this`

Implicit binding exists only for the duration of the `obj.fn()` call expression. As soon as the method is extracted into a variable or passed as a callback, the connection is gone:

```js
const user = {
  name: 'Ann',
  hello() { return `Hi, ${this.name}`; },
};
const hello = user.hello;
hello();                     // TypeError in strict mode: this is undefined
setTimeout(user.hello, 0);   // the timer calls it as a plain function
[1].map(user.hello);         // same
```

Ways to keep `this`:

```js
setTimeout(() => user.hello(), 0);  // call it as a method inside a wrapper
setTimeout(user.hello.bind(user), 0); // hard-bind
[1].map(user.hello, user);          // many array methods accept thisArg
```

## Tricky call forms

- `(obj.fn)()` keeps implicit binding: grouping parentheses do not change the reference.
- `(0, obj.fn)()` or `(obj.fn = obj.fn)()` lose it: the comma and assignment operators produce a plain value.
- Optional call `obj.fn?.()` keeps `this` like a normal method call.
- A method borrowed via destructuring, `const { fn } = obj`, is a plain function.

## `this` in other contexts

| Context | `this` |
|---|---|
| Top level of a classic script | `globalThis` |
| Top level of an ES module | `undefined` |
| Arrow function | `this` of the enclosing scope, fixed forever |
| Class method called on an instance | the instance |
| Class field initializer | the instance under construction |
| DOM event handler (`addEventListener` with a regular function) | the element (`event.currentTarget`) |
| Getter/setter | the object the property is accessed on |

## Interview questions

- List the four rules that determine `this` and their priority.
- Why does `setTimeout(obj.method, 0)` lose `this`? Give three fixes.
- What is `this` in a plain function call in strict and sloppy mode?
- What is the difference between `(obj.fn)()` and `(0, obj.fn)()`?
- What is `this` at the top level of a module?
