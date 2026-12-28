## Declaration merging

The compiler combines some declarations with the same name into one. This is called declaration merging:

| What merges | Result |
|---|---|
| `interface` + `interface` | one interface with all members |
| `namespace` + `namespace` | one namespace |
| `namespace` + `function` / `class` / `enum` | a function or class with static members |
| `type` + anything | an error: aliases do not merge |
| `class` + `class` | an error |

```ts
interface Box { width: number }
interface Box { height: number }
// Box = { width: number; height: number }
```

If two declarations contain the same property with different types, it is an error. Method overloads from different declarations are combined, and later declarations end up higher in the overload list.

Merging a `namespace` with a function lets you describe a function with properties, like jQuery or Express:

```ts
function format(value: number): string { return value.toFixed(format.precision); }
namespace format { export let precision = 2; }
```

## Module augmentation

Module augmentation is merging an interface declared in someone else's module with your own declaration. Typical examples are adding a field to the Express request object, to a styled-components theme or to a third-party library's state:

```ts
// express.d.ts
import 'express';

declare module 'express-serve-static-core' {
  interface Request {
    user?: { id: string; roles: string[] };
  }
}
```

Requirements:

1. **The file must be a module** — contain at least one `import` or `export`. In a script file `declare module 'x' { ... }` is not an augmentation but the declaration of a new ambient module that **replaces** the real types.
2. The name in `declare module` must match how the module resolves (sometimes it is an internal package, like `express-serve-static-core`).
3. Only existing declarations that can merge may be extended: interfaces and namespaces. You cannot add new top-level exports (a new function in the module).

Many libraries deliberately leave an empty interface to be augmented:

```ts
// in the library
export interface Register {}
export type Router = Register extends { router: infer R } ? R : DefaultRouter;

// in the application
declare module 'some-router' {
  interface Register { router: typeof appRouter }
}
```

That is how TanStack Router and i18next work, for example: the application's types reach the library without generics on every call.

## Global augmentation

From a module file, the global scope is extended with `declare global`:

```ts
// env.d.ts
export {};

declare global {
  interface Window {
    __INITIAL_STATE__: unknown;
  }

  interface Array<T> {
    last(): T | undefined;
  }

  var __DEV__: boolean;
}
```

`export {}` is there to make the file a module: `declare global` is allowed only in a module. Global variables use `var`, not `let`/`const`: only `var` becomes a property of `globalThis`.

Augmenting built-in prototypes in types (`Array<T>`) adds nothing at runtime — you still have to implement the method, and it is usually a bad idea because of clashes with future standards and other libraries.

## Checking that an augmentation is picked up

- the file with the augmentation is in the tsconfig `include` (or is imported);
- hovering in the editor shows the property type;
- if it still does not work, check whether the file turned into a script (no `import`/`export`) or, conversely, into a module when a script was needed.

## Interview questions

- Which declarations merge and which do not?
- How do you add a `user` property to the Express `Request`?
- Why must a module augmentation live in a module file?
- Why does a file with `declare global` need `export {}`?
