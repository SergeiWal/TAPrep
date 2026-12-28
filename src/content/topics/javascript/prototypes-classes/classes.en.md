## Classes are prototypes with stricter rules

A `class` declaration creates a constructor function and fills its `prototype` with methods, the same structure you would build by hand:

```js
class User {
  constructor(name) {
    this.name = name;
  }
  greet() {
    return `Hi, ${this.name}`;
  }
}
typeof User;                                  // "function"
Object.getOwnPropertyNames(User.prototype);   // ["constructor", "greet"]
```

It is not *only* sugar, though. Classes differ from constructor functions in several observable ways:

| Behaviour | `function User` | `class User` |
|---|---|---|
| Call without `new` | runs, `this` is `undefined`/global | `TypeError` |
| Hoisting | declaration hoisted with its body | in TDZ until the declaration runs |
| Strict mode | only with `'use strict'` | always, in the whole body |
| Methods enumerable | yes, if assigned to `prototype` | no |
| Methods constructible | yes | no (`new user.greet()` throws) |
| Private fields, `super`, static blocks | not available | available |

## Fields

Class fields declare per-instance properties outside the constructor:

```js
class Counter {
  count = 0;                 // public instance field
  step;                      // initialized to undefined
  increment = () => { this.count += this.step ?? 1; };
}
```

Fields are created with `Object.defineProperty` semantics (they define own properties, they do not trigger inherited setters). Initialization order matters: in a base class, fields are initialized **before** the constructor body runs; in a derived class, they are initialized **right after `super()` returns**. So a parent constructor that calls an overridden method will not see the child's fields yet.

```js
class Base {
  constructor() { this.init(); }
  init() {}
}
class Child extends Base {
  value = 42;
  init() { console.log(this.value); } // undefined: fields not set yet
}
new Child();
```

## Accessors

`get` and `set` define accessor properties on the prototype:

```js
class Temperature {
  constructor(celsius) { this.celsius = celsius; }
  get fahrenheit() { return this.celsius * 1.8 + 32; }
  set fahrenheit(value) { this.celsius = (value - 32) / 1.8; }
}
```

## Inheritance with `extends` and `super`

`class Admin extends User` sets up two links: `Admin.prototype` inherits from `User.prototype` (instance methods), and `Admin` itself inherits from `User` (static methods).

```js
class Admin extends User {
  constructor(name, level) {
    super(name);          // must come before any use of this
    this.level = level;
  }
  greet() {
    return `${super.greet()} (admin)`;  // call the parent method
  }
}
```

Rules:

- A derived constructor **must** call `super()` before touching `this`, and before returning normally; otherwise a `ReferenceError` is thrown. In a derived class the object is created by the base constructor, not before.
- If you omit the constructor in a derived class, a default one is generated: `constructor(...args) { super(...args); }`.
- `super.method()` looks up the method on the parent's prototype but calls it with the current `this`. `super` is bound to the method's **home object** when the method is defined, so copying a method to another object does not change what `super` refers to.
- `extends` accepts any expression that evaluates to a constructor (or `null`), which enables mixins: `class A extends mixin(Base) {}`.

## Extending built-ins

Classes can subclass built-ins such as `Array`, `Error` and `Map`, and the instances get the proper internal slots:

```js
class ValidationError extends Error {
  constructor(field) {
    super(`Invalid ${field}`);
    this.name = 'ValidationError';
    this.field = field;
  }
}
```

Methods like `map` and `filter` of an `Array` subclass return instances of the subclass, because they use `this.constructor[Symbol.species]`.

## Interview questions

- Is `class` just syntactic sugar? Name the differences from constructor functions.
- Why must `super()` be called before `this` in a derived constructor?
- In what order are fields initialized in base and derived classes?
- How does `super.method()` find the method, and what is `this` inside it?
- Why is a method defined in a class not enumerable, and why does it matter for `for...in`?
