## Six utilities for objects

All of these types are declared in `lib.es5.d.ts` and written in ordinary TypeScript — mapped types and `keyof`. Their definitions are worth knowing by heart: interviews often ask you to implement them again.

```ts
type Partial<T> = { [P in keyof T]?: T[P] };
type Required<T> = { [P in keyof T]-?: T[P] };
type Readonly<T> = { readonly [P in keyof T]: T[P] };
type Pick<T, K extends keyof T> = { [P in K]: T[P] };
type Record<K extends keyof any, T> = { [P in K]: T };
type Omit<T, K extends keyof any> = Pick<T, Exclude<keyof T, K>>;
```

| Type | What it does | Example |
|---|---|---|
| `Partial<T>` | every property optional | a patch for an update |
| `Required<T>` | every property required | a config after defaults are applied |
| `Readonly<T>` | every property read-only | immutable state |
| `Pick<T, K>` | keep keys `K` | data for a card |
| `Omit<T, K>` | drop keys `K` | data for creation without `id` |
| `Record<K, V>` | an object with keys `K` and values `V` | dictionaries and lookup tables |

## First level only

`Partial` and `Readonly` are not recursive:

```ts
type State = { user: { name: string } };
const s: Readonly<State> = { user: { name: 'Ann' } };
s.user = { name: 'Bob' }; // Error
s.user.name = 'Bob';      // ok: the nested object is not readonly
```

A deep version needs a recursive type (`DeepReadonly`). And remember that `Readonly` is a compiler check, not `Object.freeze`.

## `Pick` and `Omit`: the difference

`Pick` has the constraint `K extends keyof T`: you cannot pass a key that does not exist. `Omit` has a weaker constraint — `K extends keyof any`, i.e. any string, number or symbol:

```ts
type User = { id: number; name: string; email: string };

type A = Pick<User, 'id' | 'nmae'>; // Error: 'nmae' is not in keyof User
type B = Omit<User, 'nmae'>;        // no error, the type is simply unchanged
```

A typo in `Omit` passes silently. If that matters, write a strict version:

```ts
type StrictOmit<T, K extends keyof T> = Omit<T, K>;
```

The second quirk of `Omit` is that it is **not distributive**. For a union it computes `keyof` of the union, i.e. only the shared keys, and merges the members into one object:

```ts
type Shape = { kind: 'circle'; r: number; id: string } | { kind: 'square'; side: number; id: string };

type NoId = Omit<Shape, 'id'>;
// { kind: 'circle' | 'square' } — r and side are gone, the tag no longer separates members

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
type NoId2 = DistributiveOmit<Shape, 'id'>;
// { kind: 'circle'; r: number } | { kind: 'square'; side: number }
```

`Pick` on a union also comes down to the shared keys, because `K extends keyof T`.

## `Record`

`Record<K, V>` with a union of literals requires **every** key:

```ts
type Status = 'idle' | 'loading' | 'done';
const labels: Record<Status, string> = {
  idle: 'Waiting',
  loading: 'Loading',
  // Error: property 'done' is missing
};
```

It is a convenient way to guarantee that a lookup table covers every member of a union. With `K = string` you get a plain dictionary, and reading any key gives `V` without `undefined` — if that is dangerous, turn on `noUncheckedIndexedAccess` or use `Partial<Record<string, V>>`.

## Modifiers are preserved

`Partial`, `Readonly` and `Pick` are homomorphic: `Pick<User, 'id'>` keeps `readonly` and `?` on `id`. `Record` iterates an arbitrary union and carries no modifiers over.

## Interview questions

- Implement `Partial`, `Required`, `Readonly`, `Pick` and `Omit`.
- Why does `Omit<User, 'typo'>` give no error while `Pick<User, 'typo'>` does?
- What happens to a discriminated union after `Omit`, and how do you fix it?
- How do you use `Record` to check that a dictionary covers every member of a union?
