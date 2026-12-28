## Three filters for unions

```ts
type Exclude<T, U> = T extends U ? never : T;
type Extract<T, U> = T extends U ? T : never;
type NonNullable<T> = T & {};
```

`Exclude` and `Extract` are distributive conditional types: they check each member of the union `T` separately. `Exclude` drops the members that match `U`, and `Extract` keeps them. A `never` result vanishes from the union.

```ts
type Events = 'click' | 'dblclick' | 'keydown' | 'keyup';

type MouseOnly = Extract<Events, 'click' | 'dblclick'>; // 'click' | 'dblclick'
type KeysOnly = Exclude<Events, 'click' | 'dblclick'>;  // 'keydown' | 'keyup'
type KeyEvents = Extract<Events, `key${string}`>;       // 'keydown' | 'keyup'
```

The second argument need not be part of the first: it is a pattern each member is compared with — a literal, a template string or an object type.

## Filtering discriminated unions

The most useful application is picking members by tag:

```ts
type Action =
  | { type: 'add'; text: string }
  | { type: 'remove'; id: number }
  | { type: 'clear' };

type RemoveAction = Extract<Action, { type: 'remove' }>; // { type: 'remove'; id: number }
type WithPayload = Exclude<Action, { type: 'clear' }>;

type ActionOf<T extends Action['type']> = Extract<Action, { type: T }>;
```

`Extract<Action, { type: 'remove' }>` checks which members are assignable to `{ type: 'remove' }`. Only the member with that tag fits — extra properties do not matter thanks to structural typing.

## `NonNullable`

`NonNullable<T>` removes `null` and `undefined`. It is now defined as `T & {}`: intersecting with `{}` drops `null` and `undefined` (they are not assignable to `{}`) and leaves other types unchanged. The definition used to be conditional, `T extends null | undefined ? never : T`, with the same result, but the intersection works better with type parameters.

```ts
type MaybeUser = User | null | undefined;
type DefinitelyUser = NonNullable<MaybeUser>; // User

function compact<T>(items: T[]): NonNullable<T>[] {
  return items.filter((item): item is NonNullable<T> => item != null);
}
```

## Common mistakes

| Mistake | Why | Correct |
|---|---|---|
| `Exclude<User, 'password'>` | `Exclude` works on unions, not object keys | `Omit<User, 'password'>` |
| `Exclude<string, 'a'>` | you cannot subtract a literal from `string`: `string` is not a union | a branded type or a runtime check |
| `Extract<A \| B, C>` with no shared tag | nothing matches, the result is `never` | check that `C` really describes a member |

The first mistake is the most frequent: `Exclude` and `Omit` sound alike but work at different levels. `Exclude` filters union members, `Omit` removes object properties. `Omit` itself is built on `Exclude`: `Pick<T, Exclude<keyof T, K>>` — first the unwanted keys are subtracted from the key union, then the remaining ones are picked.

## Why `never` vanishes

A union is a set of values, and `never` is the empty set. A union with the empty set adds nothing: `A | never` is `A`. That is why a conditional type can "remove" a union member by returning `never` for it.

## Interview questions

- How are `Exclude` and `Extract` implemented, and why do they work on each member separately?
- How does `Exclude` differ from `Omit`?
- How do you pick a member of a discriminated union by its tag value?
- How is `NonNullable` defined, and why does `T & {}` remove `null`?
