## Declaring a variable inside a check

`infer` introduces a new type variable in the `extends` clause of a conditional type. The compiler matches the checked type against the pattern and, if the match succeeds, binds the variable to the matched part:

```ts
type ElementOf<T> = T extends (infer E)[] ? E : never;

type A = ElementOf<string[]>;          // string
type B = ElementOf<(number | null)[]>; // number | null
type C = ElementOf<string>;            // never
```

The variable `E` is available only in the true branch. It does not exist in the false branch: the match failed.

## Typical positions

`infer` can go in any part of a type:

```ts
type Return<F> = F extends (...args: any[]) => infer R ? R : never;
type Params<F> = F extends (...args: infer P) => any ? P : never;
type Unpromise<T> = T extends Promise<infer V> ? V : T;
type FirstArg<F> = F extends (first: infer A, ...rest: any[]) => any ? A : never;
type Head<T> = T extends [infer H, ...unknown[]] ? H : never;
type Last<T> = T extends [...unknown[], infer L] ? L : never;
```

That is how the built-in `ReturnType`, `Parameters`, `InstanceType` and `ConstructorParameters` work — their definitions in `lib.es5.d.ts` match the lines above almost word for word.

## Several `infer`s and strings

A pattern may contain several variables. With template literal types `infer` parses strings:

```ts
type Split<S> = S extends `${infer Head}.${infer Tail}` ? [Head, Tail] : [S];

type P = Split<'user.name'>;     // ['user', 'name']
type Q = Split<'a.b.c'>;         // ['a', 'b.c'] — the first infer takes the shortest match
```

## The `infer ... extends` constraint

Since TypeScript 4.7 a variable can have a constraint right away. The match succeeds only if the matched part satisfies it:

```ts
type FirstString<T> = T extends [infer S extends string, ...unknown[]] ? S : never;

type A = FirstString<['a', 1]>; // 'a'
type B = FirstString<[1, 'a']>; // never
```

Without the constraint you would need a nested conditional: `T extends [infer S, ...unknown[]] ? (S extends string ? S : never) : never`. The constraint helps with strings too: `` S extends `${infer N extends number}` ? N : never `` turns `'42'` into the number `42`.

## Several candidates: union or intersection

If one variable appears in several places, the compiler collects candidates. In covariant positions (properties, return types) they form a union, in contravariant positions (function parameters) an intersection:

```ts
type Co<T> = T extends { a: infer U; b: infer U } ? U : never;
type X = Co<{ a: string; b: number }>; // string | number

type Contra<T> = T extends { a: (x: infer U) => void; b: (x: infer U) => void } ? U : never;
type Y = Contra<{ a: (x: { id: 1 }) => void; b: (x: { name: 'a' }) => void }>; // { id: 1 } & { name: 'a' }
```

The well-known `UnionToIntersection` trick is built on the second rule.

## Overloaded functions

For an overloaded function `infer` looks at the **last** signature. `ReturnType<typeof parse>` returns the result of the last overload, not a union of all of them.

| What to extract | Pattern |
|---|---|
| Array element | `T extends (infer E)[]` or `readonly (infer E)[]` |
| Function result | `T extends (...args: any) => infer R` |
| Parameters | `T extends (...args: infer P) => any` |
| Promise value | `T extends PromiseLike<infer V>` |
| Part of a string | `` T extends `${infer A}-${infer B}` `` |

## Interview questions

- How is `ReturnType` implemented, and where is `infer` in it?
- Why is an `infer` variable unavailable in the false branch?
- What does `infer U extends string` do?
- What does `ReturnType` return for an overloaded function?
