## Recursive aliases

A type alias can refer to itself when the reference sits inside an object, an array, a tuple or a conditional type. The classic example is JSON:

```ts
type Json =
  | string
  | number
  | boolean
  | null
  | Json[]
  | { [key: string]: Json };

const data: Json = { users: [{ name: 'Ann', tags: ['admin'] }] }; // ok
const bad: Json = { date: new Date() };                           // Error
```

Trees, linked lists and nested menus are described the same way.

## Deep versions of utility types

The built-in `Partial` and `Readonly` act on the first level only. Deep versions come from recursion inside a mapped type:

```ts
type DeepReadonly<T> = T extends (...args: any[]) => any
  ? T
  : T extends object
    ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
    : T;

type DeepPartial<T> = T extends object
  ? { [K in keyof T]?: DeepPartial<T[K]> }
  : T;

type Config = { db: { host: string; ports: number[] } };
type RO = DeepReadonly<Config>;
// { readonly db: { readonly host: string; readonly ports: readonly number[] } }
```

Note the branch for functions: without it a function would turn into an object of its properties. Arrays are handled correctly by themselves: a homomorphic mapped type over an array gives a `readonly` array.

## Recursion over tuples

Tuples are taken apart one element at a time with `infer` and rest elements:

```ts
type Reverse<T extends unknown[]> = T extends [infer Head, ...infer Tail]
  ? [...Reverse<Tail>, Head]
  : [];

type R = Reverse<[1, 2, 3]>; // [3, 2, 1]

type Length<T extends unknown[]> = T['length'];
type Push<T extends unknown[], V> = [...T, V];
```

"Tuple arithmetic" is built on this: a number is represented by a tuple's length, which is grown until it reaches the target.

## Property paths

A common task is the type of every dot-notation path of an object:

```ts
type Paths<T> = T extends object
  ? {
      [K in keyof T & string]: T[K] extends object ? K | `${K}.${Paths<T[K]>}` : K;
    }[keyof T & string]
  : never;

type User = { name: string; address: { city: string; geo: { lat: number } } };
type P = Paths<User>;
// 'name' | 'address' | 'address.city' | 'address.geo' | 'address.geo.lat'
```

Two techniques work together here: the mapped type builds an object "key → paths inside it", and the indexed access `[keyof T & string]` collects the values into a union. The companion type `PathValue<T, P>` parses the string with `infer` and walks down the keys.

## Limits and tail recursion

The compiler limits instantiation depth. Exceeding it gives the error "Type instantiation is excessively deep and possibly infinite". Since TypeScript 4.5 conditional types with **tail recursion** — where the recursive reference is directly in a branch rather than inside another type — are evaluated without growing the stack, and the allowed depth rises to 1000 iterations.

```ts
type TrimLeft<S extends string> = S extends ` ${infer R}` ? TrimLeft<R> : S; // tail-recursive

type ToUnion<T extends unknown[], Acc = never> = T extends [infer H, ...infer R]
  ? ToUnion<R, Acc | H>   // tail-recursive: an accumulator instead of a wrapper
  : Acc;
```

The accumulator technique is the same as in functional programming: the intermediate result is passed as a parameter.

| Risk | What to do |
|---|---|
| Infinite recursion on `any` | check for `any` separately or limit depth with a counter tuple |
| Slow checking | simplify types, cache intermediate aliases |
| Depth error | rewrite in tail form with an accumulator |

## When recursion fits

Recursive types shine in libraries (forms, routers, ORMs), where they are written once and used thousands of times. In application code simple explicit types are better: they are easier to read and do not slow the editor down.

## Interview questions

- How do you describe the type of a JSON value?
- How do you implement `DeepReadonly`, and why does it need a separate branch for functions?
- How do you get the union of all dot-notation paths of an object?
- What is tail recursion in conditional types, and why use an accumulator?
