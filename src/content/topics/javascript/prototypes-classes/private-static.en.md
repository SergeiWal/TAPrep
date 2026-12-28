## Private elements

Names starting with `#` declare **private** fields, methods and accessors. They are part of the language, not a naming convention: code outside the class body cannot read, write or even detect them by reflection.

```js
class Account {
  #balance = 0;
  static #count = 0;

  constructor(owner) {
    this.owner = owner;
    Account.#count++;
  }
  deposit(amount) {
    this.#validate(amount);
    this.#balance += amount;
  }
  get balance() { return this.#balance; }
  #validate(amount) {
    if (amount <= 0) throw new RangeError('Amount must be positive');
  }
  static get count() { return Account.#count; }
}

const acc = new Account('Ann');
acc.deposit(100);
acc.balance;            // 100
acc.#balance;           // SyntaxError: outside the class body
Object.keys(acc);       // ["owner"]
JSON.stringify(acc);    // {"owner":"Ann"}
```

Properties of private names:

- They are not properties: `Object.keys`, `Reflect.ownKeys`, `for...in`, spread and `JSON.stringify` do not see them, and a `Proxy` does not intercept them.
- Accessing a private name on an object that does not have it throws a `TypeError` (not `undefined`). This includes calling a method that uses `this.#x` with a foreign `this`, and wrapping an instance in a `Proxy` — the proxy is a different object without the private slot.
- Privacy is **per class, not per instance**: a method can read `other.#balance` of another instance of the same class. That makes `equals(other)` style methods possible.
- Subclasses do not get access to the parent's private names; a child cannot read `this.#balance` declared in the parent, but can use the parent's public methods that do.

## Brand checks with `#x in obj`

`#field in obj` returns `true` if `obj` has that private field, without throwing. It is a reliable way to check that an object was created by this class, unlike `instanceof`, which can be fooled by changing prototypes:

```js
class Point {
  #x;
  constructor(x) { this.#x = x; }
  static isPoint(value) { return #x in value; }
}
Point.isPoint(new Point(1));              // true
Point.isPoint(Object.create(Point.prototype)); // false, though instanceof says true
```

## Static members

`static` members belong to the class itself, not to instances: utility functions, factories, constants, caches.

```js
class Color {
  static WHITE = new Color(255, 255, 255);
  static fromHex(hex) { /* ... */ }
  constructor(r, g, b) { Object.assign(this, { r, g, b }); }
}
Color.WHITE;          // works
new Color(0, 0, 0).fromHex; // undefined: not on instances
```

Inside a static method `this` is the class it was called on, so `static create() { return new this(); }` creates instances of the subclass when called as `SubClass.create()`. Static members are inherited, because `class B extends A` makes `Object.getPrototypeOf(B) === A`.

**Static initialization blocks** run once when the class is evaluated and can access private names, which is useful for complex setup:

```js
class Config {
  static #defaults;
  static {
    Config.#defaults = Object.freeze({ retries: 3 });
  }
}
```

## Ways to hide state compared

| Technique | Truly private | Shared methods | Detectable by reflection | Works with `Proxy` |
|---|---|---|---|---|
| `#private` field | yes | yes | no | no (proxy lacks the slot) |
| Closure in constructor/factory | yes | no, per instance | no | yes |
| `WeakMap` keyed by instance | yes (if the map is hidden) | yes | no | only via the target |
| `Symbol` key | no: `Object.getOwnPropertySymbols` finds it | yes | yes | yes |
| `_underscore` convention | no | yes | yes | yes |

## Interview questions

- How do `#private` fields differ from properties with a `Symbol` or `_` key?
- Can a method access `#field` of another instance of the same class?
- What does `#x in obj` do, and why can it be better than `instanceof`?
- What is `this` inside a static method, and how are static members inherited?
- Why do private fields break when an instance is wrapped in a `Proxy`?
