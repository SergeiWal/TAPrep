## The `extends` constraint

Without a constraint nothing is known about a type parameter, and its properties cannot be accessed:

```ts
function longest<T>(a: T, b: T) {
  return a.length >= b.length ? a : b; // Error: property 'length' does not exist on type 'T'
}
```

The constraint `T extends { length: number }` says: any type with `length` may be substituted. Inside the function such properties become available, and outside the compiler checks the arguments:

```ts
function longest<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}

longest('abc', 'de');      // string
longest([1, 2], [3]);      // number[]
longest(10, 20);           // Error: number has no length
```

Note that the result has type `T`, not `{ length: number }`. A constraint limits the allowed types but does not erase the concrete type of the argument.

## `K extends keyof T`

The most common constraint links two parameters: the key must belong to the object.

```ts
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const user = { id: 1, name: 'Ann' };
getProperty(user, 'name'); // string
getProperty(user, 'age');  // Error: '"age"' is not assignable to '"id" | "name"'
```

The result type `T[K]` is an indexed access: `string` for `'name'`, `number` for `'id'`. Passing a union of keys gives a union of value types.

## A typical mistake: returning "the same thing"

```ts
function minimum<T extends { length: number }>(obj: T, min: number): T {
  if (obj.length >= min) return obj;
  return { length: min }; // Error
}
```

The message says: `{ length: number }` is assignable to the constraint of `T`, but `T` could be instantiated with a different subtype. The function promises to return exactly `T` — an array, for example — but returns a bare object. A constraint is a lower bound, not the type itself.

## Defaults

A type parameter can have a default, like a function parameter. It is used when the argument is neither given nor inferred:

```ts
interface ApiResponse<TData = unknown, TError = Error> {
  data?: TData;
  error?: TError;
}

const r1: ApiResponse = {};               // TData = unknown
const r2: ApiResponse<string[]> = {};     // TError = Error
```

Rules: parameters with defaults come after required ones; the default must satisfy the constraint (`<T extends string = 'a'>`). In functions a default applies only when nothing can be inferred from the arguments.

## Constraints that are often written wrong

| Task | Weak | Better |
|---|---|---|
| Any object | `T extends Object` | `T extends object` or `Record<string, unknown>` |
| Any function | `T extends Function` | `T extends (...args: any[]) => any` |
| Key for a `Record`/`Map` | `K extends string` | `K extends PropertyKey` (`string \| number \| symbol`) |
| Array element | `T extends any[]` and `T[number]` | `T` and a `T[]` parameter |

Capital `Object` admits primitives too (they have `Object.prototype` methods), and `Function` does not let you call the value with typed arguments.

## A constraint referring to another parameter

A parameter may refer to an earlier one: `<T, U extends T>`. That is how you write, for example, `assign<T extends object, U extends Partial<T>>(target: T, patch: U)`, where the patch cannot add properties the target lacks.

## Interview questions

- Why can't you access `value.length` without a constraint?
- What does `K extends keyof T` mean, and what is the type of `T[K]`?
- Why can't a function returning `T extends { length: number }` return `{ length: min }`?
- How does `T extends object` differ from `T extends Object`?
