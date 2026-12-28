## Iterating keys

A mapped type builds an object type by iterating over a union of keys:

```ts
type Flags<T> = {
  [K in keyof T]: boolean;
};

type Features = { darkMode: () => void; beta: () => void };
type FeatureFlags = Flags<Features>; // { darkMode: boolean; beta: boolean }
```

`K in keyof T` is a loop at the type level: for each key `K` a property is created, its type given on the right, which may refer to `K` and `T[K]`. Any union can be iterated, not only `keyof`: `{ [K in 'a' | 'b']: number }` is the same as `Record<'a' | 'b', number>`.

## Modifiers

`readonly` and `?` can be added to or removed from every property:

```ts
type Mutable<T> = { -readonly [K in keyof T]: T[K] };
type Concrete<T> = { [K in keyof T]-?: T[K] };
type Frozen<T> = { +readonly [K in keyof T]: T[K] }; // the + is optional
```

`-` removes a modifier, `+` (or no sign) adds it. Removing `?` with `-?` also removes the `undefined` that optionality added: that is how `Required<T>` works.

## Homomorphic mapped types

If a mapped type iterates exactly `keyof T` (with `T` a type parameter), it is called homomorphic and **preserves the modifiers** of the source type:

```ts
type User = { readonly id: number; name?: string };
type Copy<T> = { [K in keyof T]: T[K] };

type U2 = Copy<User>; // { readonly id: number; name?: string }
```

That is why `Partial`, `Readonly` and `Pick` do not lose `readonly` and `?` on the source properties. If you iterate a ready-made union (`[K in 'id' | 'name']`), modifiers are not carried over.

Another property of homomorphic types: for arrays and tuples they return arrays and tuples, not objects with a `length` key. `Readonly<[number, string]>` is `readonly [number, string]`.

## Key remapping with `as`

Since TypeScript 4.1 you can put `as` after `in` and compute a new key:

```ts
type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};

type G = Getters<{ name: string; age: number }>;
// { getName: () => string; getAge: () => number }
```

`string & K` is needed because a key may be a `number` or a `symbol`, and `Capitalize` accepts only strings.

## Filtering keys

If `as` produces `never`, the key is dropped. That is how you filter properties by value type:

```ts
type PickByValue<T, V> = {
  [K in keyof T as T[K] extends V ? K : never]: T[K];
};

type Model = { id: number; name: string; save(): void; load(): void };
type Methods = PickByValue<Model, (...args: any[]) => any>; // { save(): void; load(): void }
```

This is simpler than the older two-step approach (`Pick<T, { [K in keyof T]: ... }[keyof T]>`), although that one still appears in code.

## Techniques compared

| Technique | Notation | Example result |
|---|---|---|
| Same key set | `[K in keyof T]: X` | `Record<keyof T, X>` with `T`'s modifiers |
| Remove `readonly` | `-readonly [K in keyof T]` | a mutable copy |
| Remove `?` | `[K in keyof T]-?` | `Required<T>` |
| Rename | `[K in keyof T as NewKey]` | getters, `onX` handlers |
| Filter | `as Cond ? K : never` | only methods, only strings |

## Interview questions

- How do you implement `Readonly`, `Partial` and `Required` with mapped types?
- What is a homomorphic mapped type, and why does it keep `?` and `readonly`?
- How do you rename keys, and why is `string & K` there?
- How do you keep only the function-valued properties of a type?
