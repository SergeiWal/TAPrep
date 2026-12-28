## Three ways to set `this` explicitly

Every function inherits three methods from `Function.prototype` that let you choose `this`:

| Method | Calls the function? | Arguments | Returns |
|---|---|---|---|
| `fn.call(thisArg, a, b)` | yes, now | listed one by one | the function's result |
| `fn.apply(thisArg, [a, b])` | yes, now | an array (or array-like) | the function's result |
| `fn.bind(thisArg, a)` | no | partially applied, rest added later | a new bound function |

```js
function introduce(greeting, punctuation) {
  return `${greeting}, I am ${this.name}${punctuation}`;
}
const ann = { name: 'Ann' };
introduce.call(ann, 'Hi', '!');        // "Hi, I am Ann!"
introduce.apply(ann, ['Hello', '.']);  // "Hello, I am Ann."
const annIntro = introduce.bind(ann, 'Hey');
annIntro('?');                         // "Hey, I am Ann?"
```

In strict code `thisArg` is passed as is, including `null`, `undefined` and primitives. In sloppy mode `null`/`undefined` become `globalThis` and primitives are boxed into wrapper objects.

## `apply` and spread

`apply` used to be the way to pass an array as separate arguments: `Math.max.apply(null, numbers)`. Spread syntax does the same more readably: `Math.max(...numbers)`. `apply` is still useful when you need both an explicit `this` and an array of arguments, for example inside wrappers like `once` or `debounce`: `fn.apply(this, args)`.

## Borrowing methods

`call` lets one object use another object's method, which is common with array-likes such as `arguments` or a `NodeList`:

```js
function joinArgs() {
  return Array.prototype.join.call(arguments, '-');
}
joinArgs(1, 2, 3); // "1-2-3"
```

Today `Array.from(arguments)` or rest parameters usually replace this trick.

## How `bind` works

`bind` returns a **bound function exotic object**. It stores the target function, the bound `this` and the bound arguments. When called:

- as a plain function or method — the target is called with the bound `this` and `boundArgs` followed by the call's arguments;
- with `new` — the bound `this` is ignored, a new object is created from the **target's** `prototype`, and the bound arguments are still prepended.

Other properties:

- binding is permanent: `fn.bind(a).bind(b)` still uses `a`, and `call`/`apply` on a bound function cannot change `this`;
- the bound function's `name` is `"bound " + target.name`, and its `length` is the target's length minus the number of bound arguments (not below zero);
- a bound function has no `prototype` property of its own.

```js
function Point(x, y) { this.x = x; this.y = y; }
const AtOrigin = Point.bind({ ignored: true }, 0);
const p = new AtOrigin(5);
p;                     // Point { x: 0, y: 5 }
p instanceof Point;    // true
```

## Writing your own `bind`

An interview classic. The essential parts: capture the target, `thisArg` and the first arguments; return a function that concatenates arguments; detect `new` with `new.target` and, in that case, construct an instance of the target instead of using `thisArg`.

```js
function myBind(fn, thisArg, ...bound) {
  return function boundFn(...args) {
    if (new.target) return new fn(...bound, ...args);
    return fn.apply(thisArg, [...bound, ...args]);
  };
}
```

## Arrow functions ignore all three

An arrow function has no own `this`, so `call`, `apply` and `bind` cannot change it; their `thisArg` is silently ignored, though the arguments are still passed.

## Interview questions

- What is the difference between `call`, `apply` and `bind`?
- What happens to a bound function's `this` when it is called with `new`?
- Can you re-bind a bound function? Why not?
- Implement your own `bind` that supports partial application and `new`.
- What does `call` do with `thisArg = null` in strict and sloppy mode?
