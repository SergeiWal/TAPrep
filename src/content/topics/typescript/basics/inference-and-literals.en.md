## Where a type is inferred

TypeScript infers a type wherever the code makes it visible: a variable from its initializer, a function from its `return`, a callback parameter from the call context.

```ts
let count = 0;                 // number
const names = ['a', 'b'];      // string[]
function double(x: number) {
  return x * 2;                // return type: number
}
names.map((n) => n.length);    // n: string — from the array type
```

The last case is contextual typing: the parameter type comes from the expected function type, not from an annotation. Annotations are usually needed at boundaries — function parameters, exported APIs and places where inference gives a type that is too wide or wrong.

## Literal types and widening

A literal type is a type of exactly one value: `'GET'`, `42`, `true`. A primitive declared with `const` gets a literal type, and one declared with `let` gets a widened type, because it can be reassigned:

```ts
const method = 'GET'; // 'GET'
let verb = 'GET';     // string
```

Object and array members are mutable, so literals widen inside a `const` too:

```ts
const req = { method: 'GET' };   // { method: string }
function send(m: 'GET' | 'POST') {}
send(req.method); // Error: string is not assignable to 'GET' | 'POST'
```

There are three ways to keep the literal: annotate (`const req: { method: 'GET' | 'POST' } = ...`), apply `as const` to the whole object or to the value (`method: 'GET' as const`), or check the literal with `satisfies`.

## `as const`

`as const` does three things: it stops literal widening, marks every property `readonly` and turns arrays into `readonly` tuples.

```ts
const config = { mode: 'dark', sizes: [12, 16] } as const;
// { readonly mode: 'dark'; readonly sizes: readonly [12, 16] }
```

It is a compile-time check only: the object is not frozen at runtime, so you still need `Object.freeze` if protection against mutation matters.

## Tuples and readonly arrays

A tuple is a fixed-length array with a type per position. An array literal on its own is inferred as an array, not a tuple:

```ts
const pair = [1, 'a'];                    // (string | number)[]
const tuple: [number, string] = [1, 'a']; // tuple
const named: [id: number, label?: string] = [1]; // labelled and optional elements
```

`readonly string[]` (or `ReadonlyArray<string>`) forbids `push`, `sort` and index assignment. A mutable array is assignable to a readonly one; the reverse is an error.

| Code | Inferred type | Mutability |
|---|---|---|
| `let x = 'a'` | `string` | can be reassigned |
| `const x = 'a'` | `'a'` | cannot be reassigned |
| `const o = { x: 'a' }` | `{ x: string }` | property is mutable |
| `const o = { x: 'a' } as const` | `{ readonly x: 'a' }` | compile time only |
| `[1, 'a']` | `(string \| number)[]` | array |
| `[1, 'a'] as const` | `readonly [1, 'a']` | tuple |

## Best common type

For an array of different values TypeScript builds a union: `[1, null]` gives `(number | null)[]`. If the expected type is known from context, it wins: `const xs: Animal[] = [new Dog(), new Cat()]` is `Animal[]`, while without the annotation you get `(Dog | Cat)[]`.

## Interview questions

- Why does `const x = 'a'` have type `'a'` while `const o = { x: 'a' }` has `{ x: string }`?
- What does `as const` do, and does it protect the object at runtime?
- How does a tuple differ from an array, and when does TypeScript infer a tuple?
- Where are annotations needed, and where is it better to rely on inference?
