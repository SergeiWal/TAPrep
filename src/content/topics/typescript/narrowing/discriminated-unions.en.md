## A union with a tag

A discriminated union is a union of object types that all have a shared property with a literal type. That property is called the discriminant or tag.

```ts
type Shape =
  | { kind: 'circle'; radius: number }
  | { kind: 'square'; side: number }
  | { kind: 'rect'; width: number; height: number };
```

Checking the tag narrows the whole union to one member:

```ts
function area(shape: Shape): number {
  switch (shape.kind) {
    case 'circle':
      return Math.PI * shape.radius ** 2; // { kind: 'circle'; radius: number }
    case 'square':
      return shape.side ** 2;
    case 'rect':
      return shape.width * shape.height;
  }
}
```

Compare with a version without a tag, where `radius?` and `side?` are optional properties of one type: every branch then needs `shape.radius!`, and the compiler has no idea which fields actually exist.

## Requirements for the tag

- The tag is a property with a **literal type** (a string, a number, `true`/`false`) or `null`/`undefined`.
- It is present **in every** member of the union.
- Narrowing works through `===`, `!==`, `switch`, and through destructuring: `const { kind } = shape; if (kind === 'circle') ...` narrows `shape` since TypeScript 4.6.

## Exhaustiveness with `never`

`never` is a type with no values. Once every member is handled, the `default` branch is left with `never`. Assigning the value to a `never`-typed parameter makes the compiler check that no members remain:

```ts
function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${JSON.stringify(value)}`);
}

function area(shape: Shape): number {
  switch (shape.kind) {
    case 'circle': return Math.PI * shape.radius ** 2;
    case 'square': return shape.side ** 2;
    case 'rect':   return shape.width * shape.height;
    default:       return assertNever(shape);
  }
}
```

If you add `{ kind: 'triangle'; ... }` to `Shape` and forget the branch, the triangle stays in `default` and `assertNever(shape)` does not compile. The error points at the exact place to update.

`assertNever` also helps at runtime: data from the network may arrive with a tag the type does not know, and the function throws a clear exception instead of silently returning `undefined`.

There are other ways to get an exhaustiveness check:

| Technique | How it catches a gap | Downside |
|---|---|---|
| `assertNever(x)` in `default` | compile error at the call | needs a helper |
| `const _: never = x` | assignment error | no runtime check |
| explicit return type, no `default` | "Function lacks ending return statement" | only when the function returns a value |
| `satisfies never` | `satisfies` error | same, no runtime check |

## Where it is used

- loading states: `{ status: 'idle' } | { status: 'loading' } | { status: 'success'; data: T } | { status: 'error'; error: Error }`;
- Redux actions: `type` is the tag, and the reducer gets the exact `payload` type in each branch;
- operation results: `{ ok: true; value: T } | { ok: false; error: E }`;
- messages between workers, WebSocket events.

Such types make invalid states unrepresentable: you cannot have both `data` and `error` when they live in different members.

## Interview questions

- What is a discriminant and what are its requirements?
- How do you use `never` to make the compiler find a forgotten `switch` branch?
- Why does `assertNever` throw if the compiler has already checked everything?
- Why is a discriminated union better than one type with optional fields?
