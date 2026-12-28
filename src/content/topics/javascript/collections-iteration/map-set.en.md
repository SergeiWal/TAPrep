## Why not just use objects

Plain objects were used as dictionaries for years, but they were designed as records with a fixed set of known keys. `Map` and `Set` (ES2015) are purpose-built collections.

| | Object | `Map` |
|---|---|---|
| Key types | strings and symbols (numbers become strings) | any value: objects, functions, `NaN`, primitives |
| Inherited keys | `toString`, `constructor`, `__proto__` from the prototype | none |
| Order | integer-like keys first, then insertion order | insertion order |
| Size | `Object.keys(obj).length`, O(n) | `map.size`, O(1) |
| Iteration | `Object.entries(obj)` | directly iterable: `for (const [k, v] of map)` |
| Frequent add/delete | not optimised | optimised |
| JSON | supported | not directly; convert with `Object.fromEntries(map)` |

Use an object for a record with known property names (a user, a config). Use a `Map` for a dictionary keyed by data: IDs, DOM nodes, objects, user input. With user input as keys, an object can be broken by a key such as `"__proto__"`, which is a real risk known as prototype pollution.

## `Map` API

```js
const visits = new Map();
visits.set('/home', 1).set('/about', 3); // set returns the map, so calls chain
visits.get('/home');     // 1
visits.has('/blog');     // false
visits.delete('/about'); // true
visits.size;             // 1
new Map(Object.entries({ a: 1 })); // from an object
Object.fromEntries(visits);        // back to an object
```

Keys are compared with **SameValueZero**: `NaN` equals `NaN`, `+0` equals `-0`, and objects are compared by reference. Two different object literals with the same content are two different keys:

```js
const m = new Map();
m.set({ id: 1 }, 'a');
m.get({ id: 1 }); // undefined: a different object
```

A `Map` iterates in insertion order. Updating an existing key keeps its position; deleting and re-adding moves it to the end — the trick behind a simple LRU cache.

## `Set`

A `Set` stores unique values, using the same SameValueZero equality:

```js
const tags = new Set(['js', 'css', 'js']);
tags.size;          // 2
tags.add('html');
tags.has('css');    // true
[...new Set(array)]; // deduplicate an array, keeping first-seen order
```

`has` on a `Set` is O(1) on average, while `array.includes` is O(n). Converting a lookup array to a `Set` turns an O(n·m) intersection into O(n + m):

```js
const allowed = new Set(allowedIds);
const visible = items.filter((item) => allowed.has(item.id));
```

Set algebra can be written with spreads and filters, and newer engines also ship built-in methods such as `union`, `intersection`, `difference` and `isSubsetOf`:

```js
const union = new Set([...a, ...b]);
const intersection = new Set([...a].filter((x) => b.has(x)));
const difference = new Set([...a].filter((x) => !b.has(x)));
```

## Iteration

Both collections provide `keys()`, `values()`, `entries()` and `forEach`. For a `Set`, `keys()` and `values()` are the same, and `entries()` yields `[value, value]` pairs for API symmetry. Adding elements during iteration is allowed: new elements are visited if they are added before the iterator reaches the end.

## Weak versions

`WeakMap` and `WeakSet` accept only objects (and non-registered symbols) as keys, hold them weakly so they can be garbage-collected, and are not iterable and have no `size`. They are used for metadata attached to objects you do not own; the memory section covers them in detail.

## Interview questions

- When would you choose a `Map` over a plain object? Name at least four differences.
- How are keys compared in `Map` and `Set`? Why does `map.get({ id: 1 })` return `undefined`?
- How do you remove duplicates from an array, and what is the complexity?
- How do you compute the intersection of two arrays efficiently?
- How do you convert between objects and maps?
