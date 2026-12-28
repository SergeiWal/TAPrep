## Utilities built on `infer`

The types for functions, classes and promises are built on `infer`:

```ts
type Parameters<T extends (...args: any) => any> = T extends (...args: infer P) => any ? P : never;
type ReturnType<T extends (...args: any) => any> = T extends (...args: any) => infer R ? R : any;
type ConstructorParameters<T extends abstract new (...args: any) => any> =
  T extends abstract new (...args: infer P) => any ? P : never;
type InstanceType<T extends abstract new (...args: any) => any> =
  T extends abstract new (...args: any) => infer R ? R : any;
```

They all take the **type** of a function or class, so `typeof` is applied to a value:

```ts
function createUser(name: string, age?: number) {
  return { id: crypto.randomUUID(), name, age };
}

type Args = Parameters<typeof createUser>;   // [name: string, age?: number]
type User = ReturnType<typeof createUser>;   // { id: string; name: string; age: number | undefined }
type First = Parameters<typeof createUser>[0]; // string
```

`Parameters` returns a tuple with labels and optional elements. It is handy for wrappers that take the same arguments as the original function:

```ts
function withLogging<F extends (...args: any[]) => any>(fn: F) {
  return (...args: Parameters<F>): ReturnType<F> => {
    console.log('call', args);
    return fn(...args);
  };
}
```

## Classes

```ts
class ApiClient {
  constructor(public baseUrl: string, public timeout = 5000) {}
}

type ClientArgs = ConstructorParameters<typeof ApiClient>; // [baseUrl: string, timeout?: number]
type Client = InstanceType<typeof ApiClient>;              // ApiClient
```

`InstanceType` is needed where a class arrives as a parameter: a factory `create<C extends new (...args: any[]) => any>(ctor: C): InstanceType<C>`.

## `Awaited`

`Awaited<T>` mirrors what `await` does: it recursively unwraps promises and any thenable objects.

```ts
type A = Awaited<Promise<string>>;          // string
type B = Awaited<Promise<Promise<number>>>; // number
type C = Awaited<boolean | Promise<string>>; // boolean | string

async function loadUser() { return { name: 'Ann' }; }
type Loaded = Awaited<ReturnType<typeof loadUser>>; // { name: string }
```

`Awaited<ReturnType<typeof fn>>` is the standard way to get the result type of an async function. A hand-written `T extends Promise<infer V> ? V : T` unwraps only one level.

## `this` and `NoInfer`

| Type | What it does |
|---|---|
| `ThisParameterType<F>` | the type of the function's `this` parameter, or `unknown` |
| `OmitThisParameter<F>` | the same function without the `this` parameter (what `bind` gives) |
| `ThisType<T>` | a marker for the `this` context in object literals (needs `noImplicitThis`) |
| `NoInfer<T>` | excludes a position from type argument inference (TypeScript 5.4) |

```ts
function greet(this: { name: string }, greeting: string) {
  return `${greeting}, ${this.name}`;
}

type Ctx = ThisParameterType<typeof greet>;    // { name: string }
type Plain = OmitThisParameter<typeof greet>;  // (greeting: string) => string
```

## Pitfalls

- For an **overloaded** function `ReturnType` and `Parameters` use the last signature.
- For a generic function the type parameters are replaced by their constraints: `ReturnType<typeof identity>` for `<T>(x: T) => T` gives `unknown`.
- `ReturnType<any>` is `any` and `ReturnType<never>` is `never`; passing a non-function is rejected by the constraint.

## Interview questions

- Implement `ReturnType` and `Parameters` with `infer`.
- How do you get the result type of an async function without the `Promise`?
- How does `Awaited` differ from `T extends Promise<infer V> ? V : T`?
- What does `ReturnType` return for an overloaded function and for a generic one?
