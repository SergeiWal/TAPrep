## What an enum is

`enum` is one of the few TypeScript constructs that emits runtime code. A numeric enum compiles to an object with a forward and a reverse mapping:

```ts
enum Direction { Up, Down }
// JavaScript:
// var Direction;
// (function (Direction) {
//   Direction[Direction["Up"] = 0] = "Up";
//   Direction[Direction["Down"] = 1] = "Down";
// })(Direction || (Direction = {}));

Direction.Up;  // 0
Direction[0];  // 'Up' — reverse mapping
```

A string enum (`enum Status { Active = 'active' }`) has no reverse mapping.

## Enum pitfalls

- **Numeric enums are weakly protected.** A numeric literal is assignable to a numeric enum only if it matches a member, but any value of type `number` is assignable without an error: `const d: Direction = someNumber`.
- **String enums are nominal.** You cannot pass the literal `'active'` where `Status` is expected; it must be `Status.Active`. That is awkward for data coming from an API.
- **It is not erasable syntax.** Tools that only strip types (Node.js type stripping, the `erasableSyntaxOnly` flag) do not support enums: they need generated code.
- **`const enum`** inlines values at the use site and leaves no object, but it breaks under per-file compilation (`isolatedModules`) and when publishing libraries.

## The alternative: a literal union

```ts
type Status = 'active' | 'blocked';

function setStatus(s: Status) {}
setStatus('active'); // ok, a string from the API fits directly
```

A union is erased completely, narrows well in a `switch` and supports exhaustiveness checks with `never`.

## When you also need a runtime object

When you need both the type and the values (for a dropdown list or for validating input), use an `as const` object and derive the type from it:

```ts
const Status = {
  Active: 'active',
  Blocked: 'blocked',
} as const;

type Status = (typeof Status)[keyof typeof Status]; // 'active' | 'blocked'

const allStatuses = Object.values(Status); // ('active' | 'blocked')[]

function isStatus(value: string): value is Status {
  return (allStatuses as readonly string[]).includes(value);
}
```

The constant and the type can share a name: values and types live in separate namespaces. `Status.Active` reads like an enum member, and the string literal `'active'` is accepted too.

## Comparison

| Criterion | `enum` | `const enum` | literal union | `as const` object |
|---|---|---|---|---|
| Runtime code | an object | none | none | a plain object |
| Runtime list of values | yes | no | no | yes |
| Accepts a string literal | no (string enum) | no | yes | yes |
| Works with type stripping | no | no | yes | yes |
| Reverse mapping | numeric only | no | no | no |

## When an enum still fits

In existing code where enums are the established convention, and for bit flags (`Read = 1 << 0, Write = 1 << 1`) where the numeric values matter by themselves. New code more often picks a union or an `as const` object.

## Interview questions

- What does a numeric enum compile to, and what is a reverse mapping?
- Why is a string enum less convenient than a union of strings?
- What is risky about `const enum` and how does it relate to `isolatedModules`?
- How do you get both a type and a list of values without an enum?
