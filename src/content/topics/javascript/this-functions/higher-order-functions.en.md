## Functions are values

In JavaScript functions are first-class objects: they can be stored in variables, passed as arguments, returned from other functions and given properties. A **higher-order function** (HOF) is a function that takes a function, returns one, or both. `map`, `filter`, `addEventListener`, `setTimeout` and `Promise.prototype.then` are all higher-order.

HOFs are built on closures: the returned function remembers the arguments and state of the outer call.

## Partial application and currying

**Partial application** fixes some arguments of a function and returns a function of the rest:

```js
const multiply = (a, b) => a * b;
const double = multiply.bind(null, 2);
double(21); // 42
```

**Currying** transforms a function of N arguments into a chain of functions that take them one (or several) at a time, and calls the original only when enough arguments have arrived:

```js
function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) return fn.apply(this, args);
    return (...more) => curried.apply(this, [...args, ...more]);
  };
}
const add3 = curry((a, b, c) => a + b + c);
add3(1)(2)(3); // 6
add3(1, 2)(3); // 6
```

`fn.length` counts parameters before the first one with a default value or a rest parameter, so currying functions with optional parameters needs an explicit arity argument.

## Composition

`compose(f, g)(x)` is `f(g(x))`: functions are applied right to left. `pipe` applies them left to right, which reads in execution order:

```js
const pipe = (...fns) => (input) => fns.reduce((value, fn) => fn(value), input);
const slugify = pipe(
  (s) => s.trim(),
  (s) => s.toLowerCase(),
  (s) => s.replace(/\s+/g, '-'),
);
slugify('  Hello World '); // "hello-world"
```

## Decorators: wrapping behaviour

A wrapper (decorator) takes a function and returns a new one with extra behaviour, keeping the original call contract: same arguments, same `this`, same return value.

```js
function logged(fn) {
  return function (...args) {
    console.log('call', fn.name, args);
    return fn.apply(this, args);
  };
}
```

Use a regular `function` and `apply(this, args)`: an arrow wrapper would lose the caller's `this`.

## Debounce and throttle

Both limit how often a function runs in response to frequent events (input, scroll, resize).

| | Debounce | Throttle |
|---|---|---|
| Runs | after the calls stop for `ms` | at most once per `ms` |
| Typical use | search-as-you-type, autosave | scroll position, resize, drag |
| Arguments used | of the last call | of the first call in the window (leading) and/or the last (trailing) |

```js
function debounce(fn, ms) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), ms);
  };
}
```

The arrow inside `setTimeout` is intentional: it keeps the wrapper's `this`, which in turn is the caller's `this`. Production versions add `cancel()`, `flush()`, `leading`/`trailing` options and a `maxWait`.

## Interview questions

- What is a higher-order function? Name built-in examples.
- What is the difference between currying and partial application?
- Implement `curry`, `compose` and `pipe`.
- Implement `debounce` and `throttle`. How do they differ, and how do you preserve `this`?
- Why is `fn.length` unreliable for functions with default parameters?
