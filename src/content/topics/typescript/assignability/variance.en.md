## What variance is

Variance answers the question: if `Dog` is assignable to `Animal`, is `Box<Dog>` assignable to `Box<Animal>`? The answer depends on how `Box` uses its parameter:

| Kind | Rule | Where it appears |
|---|---|---|
| Covariance | `Box<Dog>` → `Box<Animal>` | the value is only read: `readonly` properties, return types |
| Contravariance | `Box<Animal>` → `Box<Dog>` | the value is only accepted: function parameters |
| Invariance | neither way | the value is both read and written |
| Bivariance | both ways | method parameters (unsound) |

```ts
class Animal { name = '' }
class Dog extends Animal { bark() {} }
```

## Covariant results

A function returning a `Dog` fits where a function returning an `Animal` is expected: the caller gets a dog, and a dog is an animal.

```ts
let makeAnimal: () => Animal = () => new Dog(); // ok
```

## Contravariant parameters

Parameters work the other way round. A handler that can deal with any animal fits where dogs are passed. But a dogs-only handler must not be called with a cat:

```ts
let handleDog: (d: Dog) => void;
let handleAnimal: (a: Animal) => void = (a) => console.log(a.name);

handleDog = handleAnimal;  // ok: it can do more than required
handleAnimal = handleDog;  // Error under strictFunctionTypes: called with a cat, it would call bark()
```

The `strictFunctionTypes` flag (part of `strict`) turns this check on for **function types**.

## Method bivariance

There is an exception: parameters declared with **method syntax** are checked bivariantly — both ways — even under `strictFunctionTypes`.

```ts
interface WithMethod { handle(a: Animal): void }       // a method
interface WithProperty { handle: (a: Animal) => void } // a function-typed property

const dogOnly = { handle: (d: Dog) => d.bark() };

const m: WithMethod = dogOnly;   // ok: the method is bivariant
const p: WithProperty = dogOnly; // Error: the property is checked strictly
```

This keeps built-in types compatible: otherwise `Array<Dog>` would not be assignable to `Array<Animal>`, because arrays have methods such as `push(item: T)` and `indexOf(item: T)` that accept `T`. That is also the source of **unsound array covariance**:

```ts
const dogs: Dog[] = [];
const animals: Animal[] = dogs; // ok
animals.push(new Animal());     // ok for the compiler
dogs[0].bark();                 // crashes at runtime
```

The safe alternative is `readonly Dog[]`: it has no `push`, so covariance becomes honest. If strictness of your own interfaces matters, declare callbacks as properties (`onChange: (v: T) => void`) rather than methods.

## `in` and `out` annotations

Normally the compiler computes a parameter's variance itself by analysing where it is used. Since TypeScript 4.7 you can state it explicitly:

```ts
interface Producer<out T> { get: () => T }             // covariant
interface Consumer<in T> { accept: (value: T) => void } // contravariant
interface Cell<in out T> { get: () => T; set: (v: T) => void } // invariant
```

Annotations help in two cases: to speed up checking of complex recursive types (the compiler need not compute the variance) and to pin down the intended behaviour — if the implementation contradicts the annotation, the compiler reports an error. You do not need them everywhere: they change results only when the computed variance is imprecise.

## Invariance of mutable containers

If a parameter is both read and written, only an exact match is sound. TypeScript infers invariance, for example, for `Cell<T>` above, whose members are function-typed properties: `Cell<Dog>` is not assignable to `Cell<Animal>` or vice versa. Had `set(v: T): void` been declared as a method, method bivariance would make `Cell<Dog>` assignable to `Cell<Animal>` — the same reason arrays are covariant.

## Interview questions

- Why are function parameters contravariant, and what does `strictFunctionTypes` check?
- How does a method `handle(a: A): void` differ from a property `handle: (a: A) => void` in checking?
- Why is assigning `Dog[]` to `Animal[]` unsound, and how do you fix it?
- What are the `in` and `out` annotations for?
