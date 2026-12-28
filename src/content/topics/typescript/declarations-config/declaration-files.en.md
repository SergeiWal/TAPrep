## What a `.d.ts` is

A declaration file describes the types of code without containing the code itself. It holds only declarations: function signatures, interfaces, types, classes without method bodies. The compiler reads a `.d.ts` to check the use of a library written in JavaScript or compiled from TypeScript.

```ts
// math.d.ts
export declare function clamp(value: number, min: number, max: number): number;
export declare const PI: number;
export interface Range { min: number; max: number }
```

The implementation lives next to it, in `math.js`. When a TypeScript library is compiled with `declaration: true`, the compiler generates these files itself.

## `declare`

The `declare` keyword says: "this exists at runtime, but is defined elsewhere". It emits no code:

```ts
declare const __APP_VERSION__: string;          // injected by the bundler
declare function gtag(...args: unknown[]): void; // a global analytics script

console.log(__APP_VERSION__);
```

Inside a `.d.ts` everything is a declaration anyway, so `declare` is needed there only at the top level of script files.

## Script or module

The key distinction: a file with no top-level `import` or `export` is a **script**, and its declarations go into the global scope. A file with at least one `import`/`export` is a **module**, and its declarations are local.

```ts
// globals.d.ts — a script: Window is augmented globally
interface Window { analytics: { track(event: string): void } }
```

Add `import type { X } from './x'` to that file and it becomes a module, and the `Window` augmentation is no longer global. Then you need `declare global { ... }` (see the next article).

## Ambient modules

You can declare types for a whole module that has no declarations of its own with `declare module` and a quoted name:

```ts
// types/legacy-lib.d.ts
declare module 'legacy-lib' {
  export function init(options: { key: string }): void;
}

// any .svg import returns a string
declare module '*.svg' {
  const url: string;
  export default url;
}

// a quick escape hatch: everything from the module is any
declare module 'untyped-package';
```

The last form is a shorthand declaration: the import compiles, but every value from it is `any`. It is a stopgap, not a way of typing.

## Where a library's types come from

| Source | How it is picked up |
|---|---|
| The `types` (or `typings`) and `exports` fields in the package's `package.json` | automatically on import |
| An `@types/name` package from DefinitelyTyped | automatically for imported modules; globals via `types` in tsconfig |
| Your own `.d.ts` files in the project | through `include` in tsconfig |
| Built-in `lib.*.d.ts` | the `lib` and `target` options |

`@types` packages with **global** declarations (`@types/node`, `@types/jest`) used to be included automatically. Since TypeScript 6.0 the `types` option defaults to `[]`, so global types must be listed explicitly: `"types": ["node", "jest"]`. Types of modules you import are not affected.

## Rules for good declarations

The TypeScript handbook gives several rules: do not use capitalised `Number`, `String`, `Object` — only the primitives `number`, `string` and `object`; for callbacks whose result is ignored, write `void`, not `any`; do not make callback parameters optional without need; prefer unions to overloads that differ in a single argument.

## `skipLibCheck`

The `skipLibCheck` flag turns off checking of all `.d.ts` files, third-party ones included. It speeds up builds and saves you from conflicts between `@types` versions, but it also skips errors in the project's own declarations.

## Interview questions

- What does a `.d.ts` contain, and how does `declare` differ from an ordinary declaration?
- Why does adding an `import` to a declaration file break global types?
- How do you type an `.svg` import or a package without types?
- Where does TypeScript look for the types of `import x from 'pkg'`?
