## A function that can pause

A **generator function** (`function*`) does not run when called. It returns a **generator object**, which is both an iterator and an iterable. Each `next()` call runs the body until the next `yield`, returns `{ value, done: false }` and pauses there, keeping all local variables. When the body finishes, `next()` returns `{ value: <return value>, done: true }`.

```js
function* countdown(n) {
  while (n > 0) yield n--;
  return 'liftoff';
}
const gen = countdown(2);
gen.next(); // { value: 2, done: false }
gen.next(); // { value: 1, done: false }
gen.next(); // { value: 'liftoff', done: true }
gen.next(); // { value: undefined, done: true }
[...countdown(3)]; // [3, 2, 1] — the return value is not included
```

`for...of` and spread ignore the value returned with `done: true`.

## Generators as iterator factories

Writing `[Symbol.iterator]` by hand requires an object with `next` and manual state. A generator method does the same in a few lines:

```js
class Range {
  constructor(from, to) { this.from = from; this.to = to; }
  *[Symbol.iterator]() {
    for (let i = this.from; i <= this.to; i++) yield i;
  }
}
[...new Range(1, 3)]; // [1, 2, 3]
```

Each call of `[Symbol.iterator]()` creates a new generator, so the range is re-iterable. A generator object itself can be consumed only once.

## Lazy and infinite sequences

Because values are produced on demand, generators naturally describe infinite sequences and lazy pipelines:

```js
function* naturals() { let n = 1; while (true) yield n++; }
function* map(iterable, fn) { for (const x of iterable) yield fn(x); }
function* take(iterable, count) {
  if (count <= 0) return;
  for (const x of iterable) {
    yield x;
    if (--count === 0) return;
  }
}
[...take(map(naturals(), (n) => n * n), 3)]; // [1, 4, 9]
```

Only three squares are computed. When `take` returns, the `for...of` inside it exits, which calls `return()` on the upstream generators and closes them.

## Two-way communication

`next(value)` resumes the generator and makes the paused `yield` expression evaluate to `value`. The argument of the first `next()` is ignored, because no `yield` is waiting yet.

```js
function* dialog() {
  const name = yield 'What is your name?';
  const age = yield `Hi, ${name}. Your age?`;
  return `${name} is ${age}`;
}
const d = dialog();
d.next().value;        // "What is your name?"
d.next('Ann').value;   // "Hi, Ann. Your age?"
d.next(30).value;      // "Ann is 30"
```

`gen.throw(error)` resumes by throwing at the paused `yield`, so the generator can catch it with `try/catch`. `gen.return(value)` resumes as if a `return` statement were there: `finally` blocks run and the generator finishes. This pause/resume mechanism is what libraries like co and redux-saga used to write asynchronous code before `async/await`, which is essentially a generator driven by promises.

## Delegation with `yield*`

`yield* iterable` yields every value of another iterable (or generator) and evaluates to that generator's return value:

```js
function* inner() { yield 1; yield 2; return 'inner done'; }
function* outer() {
  const result = yield* inner();
  yield result;
}
[...outer()]; // [1, 2, 'inner done']
```

It is handy for recursive structures, such as walking a tree:

```js
function* walk(node) {
  yield node.value;
  for (const child of node.children ?? []) yield* walk(child);
}
```

## Async generators

`async function*` combines both ideas: it can `await` inside and `yield` values, and it is consumed with `for await...of`. Each `next()` returns a promise. Typical uses are paginated APIs and streams:

```js
async function* pages(url) {
  while (url) {
    const res = await fetch(url).then((r) => r.json());
    yield res.items;
    url = res.next;
  }
}
```

| | Generator | Async generator |
|---|---|---|
| Declared as | `function*` | `async function*` |
| `next()` returns | `{ value, done }` | `Promise<{ value, done }>` |
| Consumed by | `for...of`, spread | `for await...of` |
| Protocol symbol | `Symbol.iterator` | `Symbol.asyncIterator` |

## Interview questions

- What does calling a generator function return? When does the body start running?
- How do you pass a value into a generator, and why is the first `next()` argument ignored?
- What do `return()` and `throw()` do on a generator object?
- What does `yield*` do, and what does it evaluate to?
- Write a lazy `take` over an infinite generator. How do generators relate to `async/await`?
