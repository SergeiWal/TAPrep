## Types as sets

It helps to think of a type as a set of values. `string` is all strings, `'a' | 'b'` is two strings, an object type is all objects with the required properties. `A` being assignable to `B` means the set `A` is contained in the set `B`. This picture has two extremes:

- the **top type** — the set of all values: everything is assignable to it;
- the **bottom type** — the empty set: it is assignable to everything, and nothing is assignable to it.

TypeScript has two top types — `unknown` and `any` — and one bottom type, `never`.

## `unknown`: the safe top type

`unknown` accepts any value but allows nothing to be done with it until the type is narrowed:

```ts
function parse(text: string): unknown {
  return JSON.parse(text);
}

const data = parse('{"name":"Ann"}');
data.name;            // Error: 'data' is of type 'unknown'

if (typeof data === 'object' && data !== null && 'name' in data) {
  data.name;          // ok: unknown
}
```

`unknown` is the right type for anything coming from outside: API responses, `JSON.parse`, `localStorage`, `postMessage`, the value in `catch` (under `useUnknownInCatchVariables`, which is part of `strict`).

## `any`: the off switch

`any` also accepts everything, but unlike `unknown` it is also assignable to anything and allows any operation:

```ts
const value: any = 'text';
const n: number = value;   // ok, although it is a string
value.foo.bar();            // ok, crashes at runtime
```

The main danger of `any` is that it spreads. An `any` value passed along turns the results of operations on it into `any`, and checks disappear along the whole chain. `noImplicitAny` forbids an *implicit* `any` on parameters, but an explicit one is still possible.

| | `unknown` | `any` |
|---|---|---|
| Any value can be assigned to it | yes | yes |
| Assignable to any type | only `unknown` and `any` | yes |
| Operations without narrowing | none | any |
| Narrowing with `typeof`, `in`, predicates | works | unnecessary and unhelpful |

## `never`: the empty set

`never` is the type of a value that cannot exist. It appears:

- as the result of a function that always throws or never finishes: `function fail(msg: string): never`;
- in a branch where every member of a union has been excluded (exhaustiveness checks);
- in impossible intersections: `string & number`;
- as the result of conditional types that "remove" a union member.

Properties of `never`:

```ts
type A = string | never;  // string — the empty set adds nothing
type B = string & never;  // never — intersecting with the empty set is empty
type C = keyof never;     // string | number | symbol
```

`never` is assignable to every type, so `fail()` can be used in any expression: `const port: number = env.PORT ? Number(env.PORT) : fail('PORT required')`.

## Assignability table

| Source → target | `unknown` | `any` | `never` | `string` |
|---|---|---|---|---|
| `unknown` | yes | yes | no | no |
| `any` | yes | yes | no | yes |
| `never` | yes | yes | yes | yes |
| `string` | yes | yes | no | yes |

The `any` row shows its peculiarity: `any` is assignable to everything except `never`.

## `void`, `object`, `{}`

Three more types sit nearby and are often confused with the extremes: `void` — "the result is not used" (`undefined` is assignable to it); `object` — any non-primitive value; `{}` — any value except `null` and `undefined`, strings and numbers included.

## Interview questions

- How does `unknown` differ from `any`, and why is `unknown` chosen for external data?
- What is `never`, and where does it appear by itself?
- Why is `string | never` just `string`, while `string & never` is `never`?
- Why is `any` said to be contagious?
