## Syntax

A conditional type picks one of two branches depending on type compatibility:

```ts
type IsString<T> = T extends string ? true : false;

type A = IsString<'hi'>;   // true
type B = IsString<42>;     // false
```

`T extends U` here means "`T` is assignable to `U`", not class inheritance. The check happens at compile time; nothing of a conditional type remains at runtime.

Conditional types are useful together with generics, when the result type depends on the argument:

```ts
type Id = number;
type Name = string;

type Lookup<T extends Id | Name> = T extends Id ? { id: T } : { name: T };

declare function find<T extends Id | Name>(key: T): Lookup<T>;
find(1);      // { id: 1 }
find('ann');  // { name: 'ann' }
```

This is an alternative to overloads: one signature instead of several.

## Distributivity

If the checked type is a "naked" type parameter (not wrapped in anything) and a union is substituted for it, the conditional type is applied to each member separately and the results are unioned:

```ts
type ToArray<T> = T extends unknown ? T[] : never;

type R = ToArray<string | number>;
// = ToArray<string> | ToArray<number>
// = string[] | number[]
```

This is what `Exclude` and `Extract` are built on:

```ts
type Exclude<T, U> = T extends U ? never : T;

type R2 = Exclude<'a' | 'b' | 'c', 'a'>; // 'b' | 'c'
```

For `'a'` the result is `never`, for the others the member itself. `never` vanishes from a union: `'b' | never | 'c'` is `'b' | 'c'`.

## Turning distributivity off

Distribution happens only for a naked parameter. Wrapping both sides in a tuple turns it off:

```ts
type ToArrayNonDist<T> = [T] extends [unknown] ? T[] : never;

type R3 = ToArrayNonDist<string | number>; // (string | number)[]
```

| Notation | For `string \| number` |
|---|---|
| `T extends unknown ? T[] : never` | `string[] \| number[]` |
| `[T] extends [unknown] ? T[] : never` | `(string \| number)[]` |

## `never` is the empty union

For distribution purposes `never` is a union with no members. There is nothing to distribute over, so the result is `never` again, whatever the branches are:

```ts
type IsNever<T> = T extends never ? true : false;
type X = IsNever<never>; // never, not true!

type IsNeverFixed<T> = [T] extends [never] ? true : false;
type Y = IsNeverFixed<never>; // true
```

This is a frequent interview question: a check for `never` is always written with tuples.

## Where distribution happens and where it does not

- Distributes: `T extends ...` where `T` is a type parameter of the conditional type itself.
- Does not distribute: `T[] extends ...`, `[T] extends ...`, `keyof T extends ...`, and when a union is written in place instead of a parameter: `(string | number) extends string ? 1 : 2` gives `2`.
- Deferred evaluation: inside a generic function `T extends string ? A : B` stays unresolved while `T` is unknown. That is why the compiler will not let you return an `A` from a function whose result type is `T extends string ? A : B`, even after a `typeof x === 'string'` check.

## Interview questions

- What is a distributive conditional type and when does it kick in?
- How is `Exclude` implemented, and why does it use `never`?
- Why does `IsNever<never>` give `never`, and how do you fix it?
- How is a conditional type in a signature better or worse than overloads?
