## `T[K]`: the type of a property

An indexed access type works like reading a property, only at the type level:

```ts
type User = { id: number; name: string; tags: string[] };

type Id = User['id'];               // number
type IdOrName = User['id' | 'name']; // number | string
type AllValues = User[keyof User];   // number | string | string[]
```

The index is a type, not a value. You cannot write `User[key]` where `key` is a variable; `User[typeof key]` works if `key` is a `const`. An index missing from the type is an error: `User['age']` does not compile.

## Array and tuple elements

For arrays the `number` index gives the element type:

```ts
type Names = string[];
type Name = Names[number]; // string

type Pair = [id: number, label: string];
type First = Pair[0];       // number
type Any = Pair[number];    // number | string
type Len = Pair['length'];  // 2
```

It is especially useful with an array of constants:

```ts
const ROLES = ['admin', 'editor', 'viewer'] as const;
type Role = (typeof ROLES)[number]; // 'admin' | 'editor' | 'viewer'
```

Without `as const` the array would be inferred as `string[]`, and `Role` would be just `string`. The array stays the single source: both the runtime list for a dropdown and the type the compiler checks against.

## Deep access

Indexes can be chained:

```ts
type Api = {
  user: { profile: { avatar: { url: string; size: number } } };
  orders: { id: string; items: { sku: string; qty: number }[] }[];
};

type Avatar = Api['user']['profile']['avatar']; // { url: string; size: number }
type Item = Api['orders'][number]['items'][number]; // { sku: string; qty: number }
```

This is how you take the type of a nested entity from a generated API response type without duplicating it.

## Indexed access in generics

In generic code `T[K]` links a key to its value type:

```ts
function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {
  return items.map((item) => item[key]);
}

pluck([{ id: 1, name: 'a' }], 'name'); // string[]
```

Note the notation `T[K][]`: it is an array of `T[K]` values, not an index access with `[]`.

## Indexed access and optional properties

If a property is optional, its type includes `undefined`:

```ts
type Config = { port?: number };
type Port = Config['port']; // number | undefined
```

To get the type without `undefined`, use `NonNullable<Config['port']>` or `Required<Config>['port']`.

## Compared with neighbouring operators

| Notation | Gives |
|---|---|
| `keyof T` | the union of keys |
| `T[K]` | the value type for a key (or a union of keys) |
| `T[keyof T]` | the union of all value types |
| `A[number]` | the element type of an array or tuple |
| `typeof v` | the type of the value `v` |

## Interview questions

- How do you get a union of literals from an array of constants?
- How does `T[keyof T]` differ from `keyof T`?
- How do you extract the element type of a nested array from an API response type?
- Why is `User[key]` with a variable `key` an error?
