## More than short syntax

`(a, b) => a + b` looks like a shorter `function`, but arrow functions behave differently in several ways that matter more than the saved characters.

| Feature | Regular function | Arrow function |
|---|---|---|
| Own `this` | yes, set by the call | no, taken from the enclosing scope |
| Own `arguments` | yes | no, uses the enclosing function's |
| Can be called with `new` | yes (declarations and expressions) | no, `TypeError` |
| `prototype` property | yes | no |
| `super`, `new.target` | own | from the enclosing scope |
| `call`/`apply`/`bind` change `this` | yes | no |
| Duplicate parameter names in sloppy mode | allowed | `SyntaxError` |
| Can be a generator | yes (`function*`) | no |

## Lexical `this`

An arrow function does not bind `this`; it resolves `this` like any outer variable, through the scope chain, at the moment it is **created**. This makes arrows ideal for callbacks inside methods:

```js
class Timer {
  seconds = 0;
  start() {
    setInterval(() => {
      this.seconds++;          // this is the Timer instance
    }, 1000);
  }
}
```

Before ES2015 the same code needed `const self = this;` or `.bind(this)`.

## Syntax details

```js
const square = x => x * x;              // one parameter: parentheses optional
const add = (a, b) => a + b;            // implicit return of an expression
const makeUser = (name) => ({ name });  // object literal must be wrapped
const log = (...args) => console.log(args); // rest instead of arguments
const run = () => { doWork(); };        // block body: no implicit return
```

Forgetting the parentheses around an object literal is a classic bug: `() => { name }` is a block with a label-like expression and returns `undefined`.

## When not to use an arrow

**Object methods that use `this`.** An arrow defined in an object literal takes `this` from the scope around the literal, not from the object:

```js
const counter = {
  count: 0,
  inc: () => { this.count++; }, // this is the module/global this, not counter
};
```

**Prototype methods and constructors.** Arrows cannot be constructors and have no `prototype`.

**Event handlers that rely on `this` being the element.** `button.addEventListener('click', () => this.classList.toggle('on'))` will not see the button; use `event.currentTarget` or a regular function.

**Functions that need `arguments` or dynamic `this`**, such as generic wrappers that must forward the caller's `this` (`once`, `debounce`). They must be regular functions using `fn.apply(this, args)`.

## Class field arrows

A common React-era pattern is a class field holding an arrow:

```js
class Button {
  label = 'OK';
  handleClick = () => this.label;
}
const { handleClick } = new Button();
handleClick(); // "OK" — this is fixed to the instance
```

The field initializer runs once per instance with `this` set to that instance, so the arrow captures it. The trade-offs: each instance gets its own function (no sharing via the prototype), the method is not on the prototype, so it cannot be overridden with `super.handleClick()` in subclasses, and it is harder to mock on the prototype in tests.

## Arrow functions and `arguments`

Inside an arrow, `arguments` refers to the nearest enclosing regular function's `arguments`. At the top level of a module there is none, so it throws a `ReferenceError`. Use rest parameters instead: they are real arrays and work everywhere.

## Interview questions

- List the differences between arrow and regular functions.
- Why is an arrow function a bad choice for an object method that uses `this`?
- Can `bind` change `this` of an arrow function?
- What are the pros and cons of class field arrow functions for handlers?
- Why does `() => { a: 1 }` return `undefined`?
