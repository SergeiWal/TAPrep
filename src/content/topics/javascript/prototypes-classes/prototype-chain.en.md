## Objects delegate to other objects

Every object has an internal slot `[[Prototype]]` that points to another object or to `null`. When you read a property that the object does not have, the engine follows `[[Prototype]]` and looks there, then in that object's prototype, and so on until it reaches `null`. This sequence is the **prototype chain**.

```js
const animal = { eats: true, describe() { return `eats: ${this.eats}`; } };
const rabbit = Object.create(animal);
rabbit.jumps = true;

rabbit.jumps;      // true, own property
rabbit.eats;       // true, found on animal
rabbit.describe(); // "eats: true", this is rabbit
rabbit.toString;   // found on Object.prototype
```

Methods found on the prototype still receive the original object as `this`: lookup and `this` binding are independent.

## `__proto__`, `prototype` and `getPrototypeOf`

Three names are easy to confuse:

| Name | What it is |
|---|---|
| `[[Prototype]]` | the internal link every object has |
| `Object.getPrototypeOf(obj)` / `Object.setPrototypeOf(obj, p)` | the standard way to read and change it |
| `obj.__proto__` | a legacy accessor on `Object.prototype` for the same link; missing on objects created with `Object.create(null)` |
| `Fn.prototype` | an ordinary property of **functions**: the object that becomes `[[Prototype]]` of instances created by `new Fn()` |

So `rabbit.__proto__ === animal`, while `animal.prototype` is `undefined`: plain objects do not have a `prototype` property.

## Reading vs writing

Lookup walks the chain, but **assignment does not**. `obj.x = 1` creates or updates an own property on `obj`, shadowing any `x` further up the chain:

```js
const base = { count: 0 };
const child = Object.create(base);
child.count++;        // reads 0 from base, writes 1 on child
base.count;           // 0
child.count;          // 1
```

Two exceptions: if an inherited property is an **accessor** with a setter, the setter is called instead of creating an own property; if it is an inherited **non-writable** data property, the assignment fails (silently in sloppy mode, with a `TypeError` in strict mode).

A classic trap: putting a mutable array on a prototype. `child.items.push(x)` does not assign anything, it mutates the shared array, so every object that inherits from that prototype sees the change.

## Own vs inherited properties

| Check | Own only | Includes inherited |
|---|---|---|
| `Object.hasOwn(obj, key)` / `obj.hasOwnProperty(key)` | yes | — |
| `key in obj` | — | yes |
| `Object.keys`, `Object.entries` | yes (enumerable, string keys) | — |
| `for...in` | — | yes (enumerable, string keys) |

Prefer `Object.hasOwn` over `obj.hasOwnProperty`: the latter is missing on null-prototype objects and can be shadowed by an own property named `hasOwnProperty`.

## `Object.create` and null-prototype objects

`Object.create(proto, descriptors?)` creates an object with the given prototype. `Object.create(null)` creates an object with no prototype at all — no `toString`, no `hasOwnProperty`, no `__proto__` accessor. Such objects are safe dictionaries: a key like `"__proto__"` or `"constructor"` is just a key. For dictionaries with arbitrary keys, a `Map` is usually even better.

## Performance notes

Engines optimise property access by assuming object shapes and prototype chains stay stable. `Object.setPrototypeOf` on an existing object invalidates those assumptions and can slow down every access to it; set the prototype at creation time with `Object.create` or `class extends` instead. Very long chains also make misses more expensive, because a missing property is searched all the way to `null`.

## Interview questions

- What is the prototype chain and how does property lookup work?
- What is the difference between `__proto__`, `prototype` and `Object.getPrototypeOf`?
- Why does `child.count++` not change the prototype's `count`, while `child.items.push()` changes the shared array?
- How do `in`, `Object.hasOwn` and `for...in` differ?
- When would you use `Object.create(null)`?
