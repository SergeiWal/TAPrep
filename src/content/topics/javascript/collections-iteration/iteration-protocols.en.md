## Two protocols

ES2015 defined two small contracts that let any object take part in `for...of`, spread and destructuring.

**Iterator protocol.** An *iterator* is an object with a `next()` method that returns `{ value, done }`. When `done` is `true`, iteration is over (and `value` is the optional return value). An iterator may also have `return()`, called when the consumer stops early, and `throw()`.

**Iterable protocol.** An *iterable* is an object with a `[Symbol.iterator]()` method that returns a **new iterator**. Arrays, strings, `Map`, `Set`, `arguments`, typed arrays and `NodeList` are built-in iterables. Plain objects are not.

```js
const iterator = [10, 20][Symbol.iterator]();
iterator.next(); // { value: 10, done: false }
iterator.next(); // { value: 20, done: false }
iterator.next(); // { value: undefined, done: true }
```

## Making an object iterable

```js
const range = {
  from: 1,
  to: 3,
  [Symbol.iterator]() {
    let current = this.from;
    const last = this.to;
    return {
      next: () => (current <= last ? { value: current++, done: false } : { value: undefined, done: true }),
    };
  },
};
[...range];             // [1, 2, 3]
for (const n of range) {} // 1, 2, 3
```

Because `[Symbol.iterator]` creates a fresh iterator on each call, `range` can be iterated many times and even in nested loops. If an object returned `this` as its iterator, it could be traversed only once — that is how built-in iterators (and generator objects) behave: they are iterable, but `[Symbol.iterator]()` returns themselves.

## What consumes iterables

| Consumer | Example |
|---|---|
| `for...of` | `for (const x of iterable)` |
| Array spread and `Array.from` | `[...iterable]`, `Array.from(iterable, mapFn)` |
| Array destructuring | `const [first, second] = iterable` |
| Collection constructors | `new Map(entries)`, `new Set(values)` |
| Promise combinators | `Promise.all(iterable)` |
| `yield*` | delegating inside a generator |

Object spread `{ ...x }` and `Object.entries` do **not** use the iteration protocol: they read own enumerable properties.

## `for...of` vs `for...in`

| | `for...of` | `for...in` |
|---|---|---|
| Iterates over | values produced by the iterator | enumerable string **keys**, including inherited ones |
| Works with | iterables only | any object |
| On arrays | elements, in order | indices as strings, plus any extra enumerable properties |
| Use for | arrays, strings, maps, sets, generators | rarely; prefer `Object.keys`/`entries` |

## Early exit and `return()`

When a `for...of` loop ends early — `break`, `return`, a thrown error — the engine calls the iterator's `return()` method if it exists. This lets an iterator release resources (close a file, unsubscribe). Destructuring that takes only a few elements also calls `return()` when it stops.

```js
const tracked = {
  [Symbol.iterator]() {
    let i = 0;
    return {
      next: () => ({ value: i++, done: false }),
      return: () => { console.log('closed'); return { done: true }; },
    };
  },
};
for (const x of tracked) if (x === 2) break; // logs "closed"
const [a, b] = tracked;                      // logs "closed"
```

## Laziness and infinite sequences

Iterators produce values on demand, so they can represent infinite sequences as long as the consumer stops. `[...infinite]` never ends, while `for...of` with `break`, or a `take` helper, is fine. Recent engines add iterator helpers such as `Iterator.prototype.map`, `filter` and `take` that work lazily; until then, generators are the standard way to write such helpers.

## Strings iterate by code points

`for...of` and spread iterate a string by **Unicode code points**, while indexing and `length` work with UTF-16 code units. So `[...'😀'].length` is 1 while `'😀'.length` is 2.

## Interview questions

- What is the difference between an iterable and an iterator?
- Make a plain object iterable with `Symbol.iterator`. Why should it return a new iterator each time?
- How do `for...of` and `for...in` differ on an array?
- When is an iterator's `return()` method called?
- Why is `[...'😀'].length` different from `'😀'.length`?
