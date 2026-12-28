## Eight types

The ECMAScript specification defines eight language types. Seven are **primitives** — `undefined`, `null`, `boolean`, `number`, `bigint`, `string`, `symbol` — and the eighth is `object`. Arrays, functions, dates, regular expressions, maps and class instances are all objects.

Primitives are **immutable values**. A string method never changes the string; it returns a new one. Primitives are compared by value, objects by reference:

```js
'abc' === 'abc';           // true
({ a: 1 }) === ({ a: 1 }); // false: two different objects
const s = 'hi';
s.toUpperCase();           // "HI", s is still "hi"
```

## The `typeof` operator

`typeof` returns a string and never throws, even for an undeclared identifier (the exception is a `let`/`const` binding in its temporal dead zone).

| Value | `typeof` |
|---|---|
| `undefined` | `"undefined"` |
| `null` | `"object"` (historical bug) |
| `true` | `"boolean"` |
| `42`, `NaN` | `"number"` |
| `10n` | `"bigint"` |
| `'s'` | `"string"` |
| `Symbol()` | `"symbol"` |
| `function () {}`, `class {}` | `"function"` |
| `{}`, `[]`, `new Date()` | `"object"` |

`typeof null === 'object'` comes from the first implementation, where the type tag of objects was `0` and `null` was the null pointer, also `0`. The fix was rejected because it would break existing sites. So a null check is `value === null`, and "is this a non-null object" is `value !== null && typeof value === 'object'`.

Functions are objects too; `typeof` reports `"function"` for any object that has an internal `[[Call]]` method.

## Telling objects apart

`typeof` cannot distinguish an array from a date. Use the specific tools:

```js
Array.isArray([]);                          // true, works across realms (iframes)
[] instanceof Array;                        // true, but false for an array from another realm
Object.prototype.toString.call(new Date()); // "[object Date]"
Object.prototype.toString.call(null);       // "[object Null]"
```

`Object.prototype.toString` reads the `Symbol.toStringTag` property or the internal kind of the object, which makes it the most precise general-purpose check.

## Wrapper objects

A primitive has no properties, yet `'abc'.length` works. When you access a property on a string, number, boolean, symbol or bigint, the engine temporarily wraps it in an object (`String`, `Number`, …), reads the property from the wrapper's prototype and throws the wrapper away. That is why assigning a property to a primitive has no lasting effect:

```js
const str = 'text';
str.custom = 1;   // silently ignored in sloppy mode, TypeError in strict mode
str.custom;       // undefined
```

Never create wrappers yourself: `new Boolean(false)` is an object and therefore truthy. Calling `String(x)`, `Number(x)` or `Boolean(x)` without `new` is a conversion, not a wrapper.

## `undefined` vs `null`

`undefined` means "no value was assigned": a declared variable without an initializer, a missing property, a missing argument, a function without `return`. `null` is an intentional "empty" value set by the programmer. `null == undefined` is `true`, but `null === undefined` is `false`.

## Symbol and BigInt in one paragraph

A `symbol` is a unique identifier: `Symbol('id') !== Symbol('id')`. It is used as a property key that cannot clash with other keys and is skipped by `Object.keys`, `for...in` and `JSON.stringify`. `Symbol.for('id')` returns the same symbol from a global registry. Well-known symbols (`Symbol.iterator`, `Symbol.toPrimitive`, `Symbol.toStringTag`) let objects customise language behaviour. A `bigint` is an arbitrary-precision integer written with an `n` suffix; it is covered in the numbers article.

## Interview questions

- Name all primitive types. Why does `typeof null` return `"object"`?
- How do you reliably check that a value is an array? Why can `instanceof` fail?
- How can `'abc'.length` work if primitives have no properties?
- What is the difference between `undefined` and `null`, and when does each appear?
- Why is `new Boolean(false)` truthy?
