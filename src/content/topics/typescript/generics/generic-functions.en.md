## Why type parameters

A function `identity(x: any): any` accepts anything but loses information: the result is `any`. A function `identity(x: unknown): unknown` is safe, but its result is useless without checks. A type parameter links input and output:

```ts
function identity<T>(value: T): T {
  return value;
}

const n = identity(42);       // 42
let s = identity('hi');       // string
```

`T` is a type-level variable. On every call the compiler substitutes a concrete type inferred from the arguments.

## Type argument inference

Type arguments are usually not written: the compiler infers them from values.

```ts
function first<T>(items: T[]): T | undefined {
  return items[0];
}

first([1, 2, 3]);        // T = number
first<string>(['a']);    // explicit, when inference does not fit
```

When a type parameter appears in several places, the candidates are combined by the "best common type" rules, and on a conflict the compiler reports an error:

```ts
function pair<T>(a: T, b: T): [T, T] { return [a, b]; }
pair(1, 2);      // T = number
pair(1, 'a');    // Error: 'string' is not assignable to 'number'
```

## Literals and `const` type parameters

In `const n = identity(42)` the type of `n` is the literal `42`: when `T` sits at the top level of the return type, the literal is kept, and only a `let` on the variable widens it. When `T` is nested inside a structure, the literal widens: for `wrap<T>(v: T): T[]` the call `wrap('hi')` gives `string[]`. A constraint with a primitive (`T extends string`) keeps the literal even there: you get `'hi'[]`. Since TypeScript 5.0 you can declare a parameter with the `const` modifier, and inference behaves as if the argument were written with `as const`:

```ts
function routes<const T extends readonly string[]>(paths: T): T {
  return paths;
}

const r = routes(['/home', '/about']); // readonly ['/home', '/about']
```

The modifier affects only literals written directly in the call. A variable declared earlier already has a widened type.

## `NoInfer`

Sometimes a type parameter appears in two places but should be inferred from only one. Since TypeScript 5.4 there is the `NoInfer<T>` utility: a position wrapped in it does not take part in inference.

```ts
function createFsm<S extends string>(states: S[], initial: NoInfer<S>) {}

createFsm(['idle', 'running'], 'idle');    // ok
createFsm(['idle', 'running'], 'stopped'); // Error: 'stopped' is not in 'idle' | 'running'
```

Without `NoInfer` the compiler would add `'stopped'` to the candidates for `S`, and there would be no error.

## Good and bad generics

The TypeScript handbook gives three rules:

| Rule | Bad | Good |
|---|---|---|
| Use the type parameter itself, not its constraint | `<T extends any[]>(a: T) => T[0]` | `<T>(a: T[]) => T` |
| Use fewer type parameters | `<T, F extends (x: T) => boolean>(a: T[], f: F)` | `<T>(a: T[], f: (x: T) => boolean)` |
| A parameter should appear at least twice | `<S extends string>(s: S) => void` | `(s: string) => void` |

A type parameter that appears once links nothing and only complicates the signature. The exception is when it is needed for literal inference of the return value.

## Arrow functions and TSX

An arrow function puts its type parameters before the parentheses: `const wrap = <T,>(x: T) => [x];`. The comma is needed in `.tsx` files so that `<T>` is not parsed as a JSX tag; in plain `.ts` files `<T>` is enough.

## Interview questions

- How is a generic better than `any` and `unknown`?
- How does the compiler infer `T` when it appears in several arguments?
- What does `const` on a type parameter do, and how does it differ from `as const`?
- Why do you need `NoInfer`, and what happens without it?
