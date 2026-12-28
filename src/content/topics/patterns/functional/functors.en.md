## A value in a box

Chapter 8 of the Mostly Adequate Guide ("Tupperware") starts with a container: a box holding a value, which we never touch directly. Instead we give the box a function, and the box applies it and returns a new box.

```js
const Box = (x) => ({
  map: (f) => Box(f(x)),
  fold: (f) => f(x),          // take the value out at the end
  toString: () => `Box(${x})`,
});

Box('  42 ')
  .map((s) => s.trim())
  .map(Number)
  .map((n) => n + 1)
  .fold((n) => n);            // 43
```

A **functor** is a type that implements `map` and obeys two laws. Informally: `map` changes the values inside but **never the shape** of the container.

## The functor laws

```js
// identity: mapping the identity function changes nothing
F.map((x) => x)            ≡ F

// composition: mapping twice equals mapping once with the composed function
F.map(f).map(g)            ≡ F.map((x) => g(f(x)))
```

The laws are what make refactoring safe: you can fuse two `map` passes into one, or split one into two, and the result is guaranteed to be the same.

## Functors you already use

| Container | `map` | Shape that is preserved |
|---|---|---|
| `Array` | `[1, 2, 3].map(f)` | length and order |
| `Box` / `Identity` | applies `f` to one value | one value |
| `Maybe` | applies `f` only if there is a value | "present / absent" |
| `Either` | applies `f` only to `Right` | "success / failure" |
| RxJS `Observable` | `obs.pipe(map(f))` | timing of emissions |
| `Promise` | `p.then(f)` — almost | pending / fulfilled / rejected |

`Array.prototype.map` is the canonical example: it returns a new array of the same length, never mutating the original, and it obeys both laws.

## Why `Promise.then` is not a lawful functor

`then` looks like `map`, but it **auto-flattens**: if `f` returns a promise, `then` waits for it instead of producing a promise of a promise. And it treats any object with a `then` method (a "thenable") as a promise.

```js
Promise.resolve(1).then((x) => Promise.resolve(x + 1)); // Promise<2>, not Promise<Promise<2>>
```

That makes `then` both `map` and `chain` (flatMap) at once, depending on what the callback returns. In practice this is convenient, but you cannot reason about it purely through the functor laws — for example, mapping to a value that happens to have a `then` method changes behaviour. Libraries like `fp-ts` `Task` or Fluture keep `map` and `chain` separate for this reason.

## Why bother on the frontend

- **Uniform API.** Once you know `map`, you know how to transform values inside arrays, optional values, results of validation, streams and async values — the shape (missing, failed, later) is handled by the container.
- **No defensive code at every step.** With `Maybe`, `map` skips work when the value is missing, replacing chains of `if (x != null)`.
- **Safe refactoring.** Laws guarantee that `list.map(f).map(g)` can be rewritten to one pass.

Functors only let you apply **ordinary** functions `a → b`. When the function itself returns a container (`a → Maybe b`, `a → Promise b`) you get nesting — `Maybe(Maybe(x))` — and you need `chain`; that is the monad story. When the function is itself inside a container you need `ap` — applicative functors (chapter 10).

## Interview questions

- What is a functor? State the two functor laws.
- Why is `Array.prototype.map` a functor, and what does "preserves the shape" mean?
- Why is `Promise.then` not a lawful `map`?
- What problem appears when the mapped function returns a container?
