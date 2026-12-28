## Composition

Function composition builds a new function by feeding the output of one function into the next. In the Mostly Adequate Guide, `compose(f, g)(x)` is `f(g(x))` — it reads **right to left**, like the mathematical `f ∘ g`. `pipe` is the same thing reading **left to right**, which most people find easier for data pipelines.

```js
const compose = (...fns) => (x) => fns.reduceRight((acc, fn) => fn(acc), x);
const pipe = (...fns) => (x) => fns.reduce((acc, fn) => fn(acc), x);

const trim = (s) => s.trim();
const toLower = (s) => s.toLowerCase();
const slugify = (s) => s.replace(/\s+/g, '-');

const toSlug = pipe(trim, toLower, slugify);
toSlug('  Hello World ');   // 'hello-world'
compose(slugify, toLower, trim)('  Hello World ');   // the same
```

Composition is **associative**: `compose(f, compose(g, h))` equals `compose(compose(f, g), h)`, so you can group steps freely and extract any sub-pipeline into a named function. With no functions, `pipe()` should be the identity `x => x`.

Debugging a pipeline: insert a tap that logs and passes the value through:

```js
const trace = (label) => (x) => { console.log(label, x); return x; };
pipe(trim, trace('after trim'), toLower)(input);
```

You already compose on the frontend: RxJS `source$.pipe(map(...), filter(...))`, Redux `compose(applyMiddleware(...), devTools)`, chained array methods, and wrapping HOCs `withRouter(withTheme(Component))`.

## Currying and partial application

**Currying** turns a function of N arguments into a chain of N unary functions: `add(a, b)` becomes `add(a)(b)`. **Partial application** fixes some arguments and returns a function waiting for the rest — currying makes it trivial, but `Function.prototype.bind` and wrappers also do it.

```js
const curry = (fn) => {
  const curried = (...args) =>
    args.length >= fn.length ? fn(...args) : (...more) => curried(...args, ...more);
  return curried;
};

const replace = curry((pattern, replacement, str) => str.replace(pattern, replacement));
const dashify = replace(/\s+/g, '-');          // partially applied
dashify('a b c');                              // 'a-b-c'
replace(/x/g)('y')('xox');                     // 'yoy' — any grouping works
```

`fn.length` is the number of declared parameters — default and rest parameters are not counted, a gotcha for generic `curry`.

| | Currying | Partial application | `bind` |
|---|---|---|---|
| Result | unary chain `f(a)(b)(c)` | function of the remaining args | function with fixed `this` and leading args |
| Flexibility | any number of steps | one step | one step, also sets `this` |

## Data last

Curried helpers put **the data last** and configuration first (`map(fn)(list)`, `replace(pattern, repl)(str)`). Then partially applied functions are ready-made pipeline steps. Lodash/fp and Ramda follow this order; plain Lodash (`_.map(list, fn)`) does not, which is why it does not compose as nicely.

## Point-free style

Point-free (tacit) style defines functions without naming their arguments — only by composing other functions:

```js
// pointed
const getActiveEmails = (users) => users.filter((u) => u.active).map((u) => u.email);
// point-free
const getActiveEmails = pipe(filter(prop('active')), map(prop('email')));
```

It removes noise and makes the data flow visible, but it can hurt: stack traces become anonymous, and chains of combinators (`converge`, `useWith`) can be harder to read than a short arrow function. Use it where steps are well named; stop when readers need to decode it.

Gotcha: passing a function point-free to `map` can break with optional parameters — `['1', '2', '3'].map(parseInt)` gives `[1, NaN, NaN]` because `map` passes the index as the radix.

## Interview questions

- Implement `compose` and `pipe`. What is the difference in order?
- What is the difference between currying and partial application?
- Why do functional libraries put the data argument last?
- What is point-free style, and why does `['1','2','3'].map(parseInt)` misbehave?
