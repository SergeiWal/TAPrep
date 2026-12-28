## Properties have attributes

A property is more than a key and a value. Each own property is described by a **property descriptor** with attributes. There are two kinds:

| Data descriptor | Accessor descriptor |
|---|---|
| `value` — the stored value | `get` — function called on read |
| `writable` — can the value be changed by assignment | `set` — function called on write |
| `enumerable` — shown by `Object.keys`, `for...in`, spread, `JSON.stringify` | `enumerable` |
| `configurable` — can the property be deleted or its descriptor changed | `configurable` |

A descriptor cannot have both `value`/`writable` and `get`/`set`.

```js
const user = { name: 'Ann' };
Object.getOwnPropertyDescriptor(user, 'name');
// { value: 'Ann', writable: true, enumerable: true, configurable: true }
```

## `defineProperty` defaults are the opposite

Properties created by assignment or an object literal get `true` for all three flags. Properties created with `Object.defineProperty` get **`false`** for every flag you do not mention:

```js
const config = {};
Object.defineProperty(config, 'version', { value: '1.0' });
config.version = '2.0';     // ignored in sloppy mode, TypeError in strict mode
Object.keys(config);        // []
delete config.version;      // false (TypeError in strict mode)
```

`Object.defineProperties(obj, { ... })` and the second argument of `Object.create` use the same defaults.

## What each flag forbids

- **writable: false** — assignment fails. For an inherited non-writable property, assignment on the child also fails instead of creating an own property.
- **enumerable: false** — the property still exists and can be read, but `Object.keys`, `Object.entries`, `for...in`, object spread, `Object.assign` (as a source) and `JSON.stringify` skip it. Built-in methods like `Array.prototype.map` are non-enumerable, which is why `for...in` over an array does not list them.
- **configurable: false** — the property cannot be deleted, cannot change between data and accessor, and its flags cannot be changed. One exception: `writable` can still be changed from `true` to `false` (but never back).

## Getters and setters

Accessor properties run code on access. In literals and classes they use `get`/`set` syntax:

```js
const temperature = {
  celsius: 20,
  get fahrenheit() { return this.celsius * 1.8 + 32; },
  set fahrenheit(f) { this.celsius = (f - 32) / 1.8; },
};
temperature.fahrenheit = 212;
temperature.celsius; // 100
```

Typical uses: computed values, validation on write, lazy initialization, backward-compatible renames. A getter without a setter makes the property read-only (writes are ignored or throw in strict mode). Avoid expensive work or side effects in getters — readers expect property access to be cheap.

A lazy getter can replace itself with a data property after the first computation:

```js
const page = {
  get html() {
    const value = render();
    Object.defineProperty(this, 'html', { value });
    return value;
  },
};
```

## Listing keys

| Method | Own | Inherited | Non-enumerable | Symbols |
|---|---|---|---|---|
| `Object.keys` | yes | no | no | no |
| `for...in` | yes | yes | no | no |
| `Object.getOwnPropertyNames` | yes | no | yes | no |
| `Object.getOwnPropertySymbols` | yes | no | yes | only symbols |
| `Reflect.ownKeys` | yes | no | yes | yes |

## Key order

Own string keys are ordered by a fixed rule: first **integer-like keys** in ascending numeric order, then the other string keys in insertion order; symbols come after strings, in insertion order. So `{ b: 1, 2: 1, a: 1, 1: 1 }` lists keys as `["1", "2", "b", "a"]`.

## Interview questions

- What attributes does a property descriptor have? What is the difference between data and accessor properties?
- What are the default flags for `Object.defineProperty`, and how do they differ from an assignment?
- What can and cannot be done with a non-configurable property?
- How do `Object.keys`, `getOwnPropertyNames` and `Reflect.ownKeys` differ?
- In what order are object keys listed?
