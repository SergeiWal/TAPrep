## Closures as a design tool

A closure lets a function keep private state between calls without classes or global variables. Most classic JavaScript patterns — modules, factories, memoization, `once`, debouncing — are closures with a specific shape.

## IIFE

An **immediately invoked function expression** creates a scope, runs once and returns a value:

```js
const counter = (function () {
  let count = 0;            // private
  return { next: () => ++count };
})();
counter.next(); // 1
```

Before `let` and ES modules, an IIFE was the only way to avoid leaking variables into the global scope and to fix the `var`-in-a-loop bug. Today a block `{ }` with `let` or a module file covers most of those cases.

## Module pattern

The revealing module pattern returns an object whose methods close over private variables:

```js
function createWallet(initial) {
  let balance = initial;
  const log = [];
  function record(type, amount) { log.push({ type, amount }); }
  return {
    deposit(amount) { balance += amount; record('deposit', amount); },
    balance: () => balance,
    history: () => log.slice(),
  };
}
```

`balance` and `log` cannot be reached from outside; `history` returns a copy so callers cannot mutate the internal array. Each call to `createWallet` creates an independent environment.

## `once`

```js
function once(fn) {
  let called = false;
  let result;
  return function (...args) {
    if (!called) {
      called = true;
      result = fn.apply(this, args);
    }
    return result;
  };
}
```

The flags live in the closure. Using `function` (not an arrow) and `fn.apply(this, args)` keeps `this` and the arguments of the original call, so `once` also works for methods.

## Memoization

```js
function memoize(fn) {
  const cache = new Map();
  return function (arg) {
    if (!cache.has(arg)) cache.set(arg, fn.call(this, arg));
    return cache.get(arg);
  };
}
```

`cache.has` instead of `cache.get(arg) !== undefined` matters: a function may legitimately return `undefined`. For several arguments you need a key function (a *resolver*) or nested maps; `JSON.stringify(args)` works only for serializable arguments.

## Comparison of private-state techniques

| Technique | Privacy | Per-instance memory | Notes |
|---|---|---|---|
| Closure (factory) | real | methods are recreated per instance | simple, no `this` |
| Class `#private` fields | real | methods shared on the prototype | needs `class` |
| `WeakMap` keyed by instance | real | shared methods | pre-`#private` approach |
| `_underscore` convention | none | shared | only a hint to readers |

## Stale closures

A closure sees the *current* value of a captured variable, but if the variable is re-created (for example, each React render creates new variables), an old callback keeps pointing to the old environment:

```js
function setup() {
  let value = 1;
  const read = () => value;
  value = 2;
  return read;
}
setup()(); // 2: same variable, updated value
```

```js
let handlers = [];
for (let render = 1; render <= 2; render++) {
  const state = render;               // a new binding each time
  if (render === 1) handlers.push(() => state);
}
handlers[0](); // 1: the handler is tied to the first binding
```

The fix is to read from a stable place (an object, a ref) or to recreate the callback when its inputs change.

## Memory considerations

The environment stays alive while any closure references it. A long-lived callback (a timer, an event listener, a cache entry) that captures a large object keeps that object in memory. Remove listeners and clear timers when they are no longer needed, and avoid capturing more than the function uses.

## Interview questions

- Implement `once` and `memoize`. Why should `memoize` use `has` rather than checking for `undefined`?
- What is an IIFE and what problems did it solve before ES2015?
- Compare closures, `#private` fields and `WeakMap` for private state.
- What is a stale closure, and how do you avoid it?
- How can a closure cause a memory leak?
