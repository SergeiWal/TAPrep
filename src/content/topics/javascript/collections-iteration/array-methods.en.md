## Arrays are objects with a `length`

A JavaScript array is an object whose keys are indices and whose `length` is always one more than the highest index. Arrays can be **sparse**: `const a = [1, , 3]` has a hole at index 1, and `a.length = 10` adds seven more holes. Assigning a smaller `length` deletes elements. Methods treat holes inconsistently (`forEach` and `map` skip them, `for...of` and `Array.from` see `undefined`), so avoid creating them.

## Mutating vs copying methods

| Mutates the array | Returns a new array instead |
|---|---|
| `push`, `pop`, `shift`, `unshift` | `concat`, spread `[...a, x]` |
| `splice(start, deleteCount, ...items)` | `toSpliced(...)`, `slice(start, end)` |
| `sort(compare)` | `toSorted(compare)` |
| `reverse()` | `toReversed()` |
| `fill`, `copyWithin` | `with(index, value)` |

The copying versions (`toSorted`, `toReversed`, `toSpliced`, `with`) arrived in ES2023 for exactly this reason: code that keeps state immutable (React, Redux) used to write `[...arr].sort()`.

## `sort` pitfalls

Without a comparator `sort` converts elements to **strings** and compares UTF-16 code units:

```js
[10, 9, 1, 100].sort();             // [1, 10, 100, 9]
[10, 9, 1, 100].sort((a, b) => a - b); // [1, 9, 10, 100]
```

The comparator must return a negative number if `a` goes first, a positive number if `b` goes first, and `0` if they are equal. Returning a boolean (`(a, b) => a > b`) is a bug: `false` and `true` become `0` and `1`, so the comparator never says "a goes first". Since ES2019 `sort` is **stable**: equal elements keep their original order, which lets you sort by several keys in passes. For strings use `a.localeCompare(b)`. `undefined` values always go to the end.

## Searching

| Method | Returns | Equality |
|---|---|---|
| `indexOf(x)` / `lastIndexOf(x)` | index or `-1` | `===` (cannot find `NaN`) |
| `includes(x)` | boolean | SameValueZero (finds `NaN`) |
| `find(fn)` / `findLast(fn)` | element or `undefined` | predicate |
| `findIndex(fn)` / `findLastIndex(fn)` | index or `-1` | predicate |
| `some(fn)` / `every(fn)` | boolean, stop early | predicate |

## Functional methods

`map`, `filter`, `reduce`, `flatMap`, `some`, `every` take a callback `(element, index, array)` and do not mutate the array (unless the callback does).

```js
const orders = [{ total: 30, paid: true }, { total: 20, paid: false }, { total: 50, paid: true }];
const revenue = orders.filter((o) => o.paid).map((o) => o.total).reduce((sum, t) => sum + t, 0); // 80
```

**`reduce` without an initial value** uses the first element as the accumulator and starts from index 1. On an empty array it throws a `TypeError`, so always pass the initial value unless you are sure the array is non-empty.

**`forEach` cannot be stopped**: `return` only ends the current callback, and `break` is a syntax error. Use `for...of`, `some`/`every` or `find` when you need early exit. `forEach` also ignores returned promises — `arr.forEach(async ...)` does not wait for anything.

**The callback receives three arguments.** `['1', '2', '3'].map(parseInt)` gives `[1, NaN, NaN]` because the index is passed as the radix. Wrap such functions: `.map((s) => parseInt(s, 10))` or `.map(Number)`.

**`flatMap`** maps and flattens one level, which also lets a callback drop items by returning `[]`. `flat(depth)` flattens nested arrays to the given depth (`Infinity` for all).

Chaining `filter().map()` creates intermediate arrays. For hot paths, one `reduce` or a `for` loop is faster, but readability usually matters more.

## Creating arrays

```js
Array.from({ length: 3 }, (_, i) => i * 2); // [0, 2, 4]
Array.from('abc');                          // ['a', 'b', 'c']
Array.of(7);                                // [7], unlike Array(7) which makes 7 holes
Array.from(new Set([1, 1, 2]));             // [1, 2]
```

`Array.from` accepts any iterable or **array-like** (an object with `length` and indexed keys, such as `arguments` or a `NodeList`).

## Grouping

`Object.groupBy(items, fn)` returns a null-prototype object of arrays keyed by the callback result; `Map.groupBy` does the same with a `Map`, which allows non-string keys.

## Interview questions

- Which array methods mutate, and what are their copying counterparts?
- Why does `[10, 9, 1].sort()` give `[1, 10, 9]`? What must a comparator return?
- What is the difference between `indexOf` and `includes`?
- What happens when `reduce` is called on an empty array without an initial value?
- Why does `['1', '2', '3'].map(parseInt)` not return `[1, 2, 3]`?
