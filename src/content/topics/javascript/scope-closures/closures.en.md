## Definition

A **closure** is a function together with the lexical environment it was declared in. The function "remembers" the variables of outer scopes and can read and change them even after the outer function has returned.

```js
function makeGreeter(greeting) {
  return function (name) {
    return `${greeting}, ${name}!`;
  };
}

const hello = makeGreeter('Hello');
hello('Ann'); // "Hello, Ann!"
```

`makeGreeter` has already returned, yet `greeting` is alive: the returned function references its environment.

## How it works

When a function is called, the engine creates a **lexical environment** (Environment Record) with its local variables and a reference to the outer environment. Every function gets a hidden `[[Environment]]` slot on creation — a reference to the environment *where it was declared*. A variable lookup walks the chain of environments from the innermost to the global one.

Three important properties follow:

- the function captures a **reference to the environment**, not a copy of values, so it sees later changes;
- scope is **lexical**: the place of declaration matters, not the call site;
- the environment lives as long as something references it, so a closure can retain memory.

## The classic trap: `var` in a loop

```js
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i)); // 3 3 3
}
```

`var` creates one variable per function and every callback references it. `let` in the loop head creates a new binding per iteration, so `for (let i = …)` prints `0 1 2`.

## Where it is used

| Task | How a closure helps |
|---|---|
| Private state | A factory variable is unreachable from outside |
| Memoization | The cache lives between calls |
| Currying, partial application | Arguments are remembered one at a time |
| Callbacks and handlers | A handler sees the component's data |
| `debounce` / `throttle` | The timer is kept between calls |

## Interview questions

- Explain the difference between capturing a value and capturing a variable.
- Why does `var` in a loop with `setTimeout` give the same values, and how do you fix it three ways (`let`, an IIFE, the `setTimeout` argument)?
- How do closures relate to memory leaks (subscriptions, timers, large objects in the environment)?
