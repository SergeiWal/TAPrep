## Constructor functions

Before classes, objects of the same "type" were created by **constructor functions** called with `new`. By convention their names start with a capital letter:

```js
function User(name) {
  this.name = name;
}
User.prototype.greet = function () {
  return `Hi, ${this.name}`;
};
const ann = new User('Ann');
ann.greet(); // "Hi, Ann"
```

Methods go on `User.prototype` so that all instances share one function instead of each getting a copy.

## What `new` does

`new Fn(...args)` performs these steps:

1. Create a new empty object.
2. Set its `[[Prototype]]` to `Fn.prototype` (or to `Object.prototype` if `Fn.prototype` is not an object).
3. Call `Fn` with `this` bound to the new object and the given arguments.
4. If `Fn` returns an **object** (including a function or array), that object is the result of `new`; otherwise (no return, or a primitive) the new object is the result.

Rule 4 surprises people:

```js
function A() { this.x = 1; return { y: 2 }; }
function B() { this.x = 1; return 42; }
new A(); // { y: 2 } — the explicit object wins
new B(); // { x: 1 } — the primitive is ignored
```

Not every function can be used with `new`: arrow functions, methods defined with shorthand syntax, async functions and generators have no `[[Construct]]` and throw a `TypeError`.

## `new.target`

Inside a function, `new.target` is the constructor `new` was applied to, or `undefined` for a plain call. It lets a function detect a missing `new`:

```js
function Point(x, y) {
  if (!new.target) return new Point(x, y);
  this.x = x;
  this.y = y;
}
```

## The `constructor` property

Each function's default `prototype` object has a non-enumerable `constructor` property pointing back to the function: `User.prototype.constructor === User`. Instances inherit it, so `ann.constructor === User`. If you overwrite `User.prototype = { ... }` entirely, the link is lost unless you restore it — which is one reason `constructor` is not a reliable type check.

## How `instanceof` works

`obj instanceof Fn` does not look at `constructor`. It walks `obj`'s prototype chain and checks whether any link is `Fn.prototype`:

```js
function myInstanceOf(obj, Fn) {
  if (obj === null || (typeof obj !== 'object' && typeof obj !== 'function')) return false;
  let proto = Object.getPrototypeOf(obj);
  while (proto !== null) {
    if (proto === Fn.prototype) return true;
    proto = Object.getPrototypeOf(proto);
  }
  return false;
}
```

Consequences: primitives are never instances (`5 instanceof Number` is false); changing `Fn.prototype` after creating objects breaks `instanceof` for them; objects from another realm fail the check. A class can customise the operator with a static `Symbol.hasInstance` method. `Fn.prototype.isPrototypeOf(obj)` is the same check written the other way round.

## Inheritance without classes

To make `Admin` inherit from `User`, two links are needed — one for instances and one for the constructor call:

```js
function Admin(name, level) {
  User.call(this, name);         // run the parent constructor on this
  this.level = level;
}
Admin.prototype = Object.create(User.prototype); // instances inherit User methods
Admin.prototype.constructor = Admin;             // restore the link
Admin.prototype.promote = function () { this.level++; };
```

| Step | Without it |
|---|---|
| `User.call(this, name)` | instances miss `name` |
| `Object.create(User.prototype)` | instances miss `greet`; using `Admin.prototype = User.prototype` instead would make both share one object |
| restore `constructor` | `admin.constructor` points to `User` |

`class Admin extends User` does all of this, plus links `Admin`'s own `[[Prototype]]` to `User` so static methods are inherited too.

## Interview questions

- Describe step by step what `new` does.
- What happens when a constructor returns an object? A primitive?
- How does `instanceof` work? Implement it.
- Why is `obj.constructor` not a reliable type check?
- Implement inheritance between two constructor functions without `class`.
