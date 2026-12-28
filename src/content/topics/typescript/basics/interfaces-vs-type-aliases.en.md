## Two ways to name a type

`interface` declares the shape of an object. `type` names any type: an object, a union, a tuple, a function, a primitive, the result of a mapped or conditional type.

```ts
interface User {
  id: number;
  name: string;
}

type Id = number | string;          // a union — type only
type Pair = [number, number];       // a tuple
type Handler = (e: Event) => void;  // a function type
type UserView = Pick<User, 'name'>; // a derived type
```

For an object shape the two are nearly interchangeable. The differences are in extension, merging and error messages.

## Unions and intersections

A union `A | B` is a value of one of the types. An intersection `A & B` is a value that has everything from both.

```ts
type Loading = { status: 'loading' };
type Loaded = { status: 'loaded'; data: string };
type State = Loading | Loaded;  // one of the two

type Timestamped = { createdAt: Date };
type Post = { title: string } & Timestamped; // both
```

On a union only the shared properties are available until the type is narrowed. Intersecting conflicting primitives gives `never`: `string & number` is an empty set of values.

## `extends` versus `&`

An interface is extended with `extends`, an alias with an intersection:

```ts
interface Admin extends User { role: 'admin' }
type Admin2 = User & { role: 'admin' };
```

The difference shows when properties conflict. `extends` reports an error immediately if a property type is incompatible with the base. An intersection silently combines the types and the property becomes `never`:

```ts
interface A { id: string }
interface B extends A { id: number } // Error: property 'id' is incompatible

type C = A & { id: number };          // id: never, no error until it is used
```

The compiler also caches relations between interfaces by name, while intersections are recomputed. In large codebases `extends` checks faster, as the TypeScript performance wiki states.

## Declaration merging

Two interfaces with the same name in the same scope merge into one. An alias cannot do that: a second `type` with the same name is an error.

```ts
interface Window { appVersion: string }
// the global Window now has appVersion
```

Merging is how you extend types you do not own — globals and library modules. The flip side is that an interface can be extended by accident if its name matches an existing one.

## Comparison

| Capability | `interface` | `type` |
|---|---|---|
| Object shape | yes | yes |
| Unions, tuples, primitives | no | yes |
| Mapped and conditional types | no | yes |
| Extension | `extends`, conflict is an error | `&`, conflict becomes `never` |
| Declaration merging | yes | no |
| `implements` in a class | yes | yes, if it is an object type |

## How to choose

A common rule: `type` by default, `interface` when you need `extends` inheritance or merging (for example, when augmenting a library). The TypeScript handbook recommends the opposite: interface by default, type when interface cannot express it. Both positions are reasonable; consistency within a project matters more.

## Interview questions

- What can `type` do that `interface` cannot, and vice versa?
- What happens when you intersect types with a conflicting property?
- What is declaration merging and where is it useful?
- Why is `extends` preferable to `&` for inheriting object types?
