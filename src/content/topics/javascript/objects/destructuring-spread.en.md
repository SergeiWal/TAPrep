## Destructuring

Destructuring assignment unpacks values from arrays (by position) and objects (by key) into variables.

```js
const [first, second = 'none', ...rest] = ['a', undefined, 'c', 'd'];
// first = 'a', second = 'none', rest = ['c', 'd']

const { name, age: years = 18, ...others } = { name: 'Ann', city: 'Oslo' };
// name = 'Ann', years = 18, others = { city: 'Oslo' }
```

Key rules:

- **Defaults apply only to `undefined`**, not to `null` or other falsy values: `const { x = 1 } = { x: null }` gives `x = null`.
- Defaults are evaluated lazily, only when needed, and may refer to earlier variables: `const [a = 1, b = a * 2] = []`.
- `age: years` renames: the property `age` goes into the variable `years`.
- A rest element must be last. Object rest collects own enumerable properties not already picked, into a new plain object.
- Destructuring `null` or `undefined` throws a `TypeError`: `const { a } = null`. In function parameters, add a default for the whole pattern: `function f({ a } = {}) {}`.

### Nested patterns and parameters

```js
const { user: { address: { city } } } = response; // throws if user is missing
function connect({ host = 'localhost', port = 5432, ...options } = {}) {}
```

Object parameter destructuring gives named, order-independent arguments with defaults — a common API style.

### Array destructuring works on any iterable

Array patterns use the iteration protocol, so they work with strings, `Map`, `Set` and generators:

```js
const [x, y] = new Set([1, 2]);
for (const [key, value] of map) {}
const [a, b] = 'hi';           // 'h', 'i'
[left, right] = [right, left]; // swap without a temporary variable
```

Object patterns read properties, so `const { length } = 'abc'` gives `3`.

Assigning to existing variables with an object pattern requires parentheses: `({ a, b } = obj);`, otherwise `{` starts a block.

## Spread syntax

`...` in an expression position **expands** an iterable or an object:

| Context | Requires | Example |
|---|---|---|
| Function call | iterable | `Math.max(...numbers)` |
| Array literal | iterable | `[...a, ...b]`, `[...'abc']`, `[...new Set(arr)]` |
| Object literal | any value | `{ ...defaults, ...options }` |

In object spread, later properties **override** earlier ones, so order expresses priority:

```js
const settings = { ...defaults, ...userSettings };   // user wins
const forced = { ...userSettings, theme: 'dark' };    // theme is always dark
```

Object spread copies own enumerable properties, including symbol keys; it calls getters and stores their values; it ignores `null` and `undefined` (`{ ...null }` is `{}`); and spreading a string into an object gives index keys (`{ ...'hi' }` is `{ 0: 'h', 1: 'i' }`). Spreading a non-iterable into an array or call throws a `TypeError`: `[...{}]`.

## Rest vs spread

The same `...` token means **rest** in a binding position (collects many values into one) and **spread** in an expression position (expands one value into many):

```js
function sum(...numbers) {            // rest parameter: a real array
  return numbers.reduce((a, b) => a + b, 0);
}
sum(...[1, 2, 3]);                   // spread argument
```

Rest parameters replace the old `arguments` object: they are real arrays, they exist in arrow functions, and they contain only the extra arguments.

## Common patterns

```js
const { password, ...publicUser } = user;          // omit a key
const pick = (obj, keys) => Object.fromEntries(keys.filter((k) => k in obj).map((k) => [k, obj[k]]));
const clone = { ...obj };                          // shallow copy
const merged = [...new Set([...a, ...b])];         // union without duplicates
const withItem = { ...state, items: [...state.items, item] }; // immutable update
```

## Interview questions

- When does a default value in destructuring apply? What about `null`?
- What happens when you destructure `undefined`, and how do you guard function parameters?
- What is the difference between rest and spread?
- In `{ ...a, ...b }`, which value wins for a shared key? Does spread copy getters or their values?
- Why does `[...{ a: 1 }]` throw while `{ ...'ab' }` works?
