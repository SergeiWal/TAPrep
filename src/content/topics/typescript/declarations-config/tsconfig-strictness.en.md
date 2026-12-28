## The `strict` flag

`strict` is an umbrella flag: it turns on a family of strict checks. According to the TSConfig reference they are:

| Flag | What it checks |
|---|---|
| `strictNullChecks` | `null` and `undefined` are separate types, not part of every type |
| `noImplicitAny` | an error when a parameter or variable type is inferred as `any` |
| `strictFunctionTypes` | contravariant checking of parameters in function types |
| `strictBindCallApply` | typed `bind`, `call`, `apply` |
| `strictPropertyInitialization` | class fields are initialised in the constructor |
| `noImplicitThis` | an error when `this` implicitly has type `any` |
| `useUnknownInCatchVariables` | the `catch` variable has type `unknown` |
| `strictBuiltinIteratorReturn` | built-in iterators return `undefined`, not `any` |

New strict flags join the family over time, so upgrading TypeScript with `strict: true` can bring new errors. Any flag can be turned off individually: `"strict": true, "strictPropertyInitialization": false`.

Since TypeScript 6.0 `strict` is on by default; to restore the old behaviour you have to write `"strict": false` explicitly.

## The most important one: `strictNullChecks`

Without it `null` and `undefined` are assignable to every type, and the compiler misses the main source of runtime errors:

```ts
function len(s: string) { return s.length; }
len(null); // without strictNullChecks — fine, then a TypeError at runtime
```

With it `string` means only strings, and a possibly missing value is written explicitly: `string | null`, `name?: string`.

## Flags beyond `strict`

Several useful checks are not part of `strict` and are enabled separately:

**`noUncheckedIndexedAccess`** adds `undefined` to the result of access through an index signature and by array index:

```ts
const scores: Record<string, number> = {};
const items: number[] = [1, 2];

const s = scores['ann'];  // number | undefined
const first = items[0];   // number | undefined
const [a] = items;        // number | undefined
for (const x of items) {} // x: number — iteration is not affected
```

Without the flag `scores['ann']` has type `number`, although the key may be missing.

**`exactOptionalPropertyTypes`** distinguishes "the property is absent" from "the property is `undefined`":

```ts
interface Settings { theme?: 'dark' | 'light' }
const s: Settings = { theme: undefined }; // Error with the flag
```

This matters when code checks for a key with `in` or `Object.keys`: an explicit `undefined` and absence behave differently. If `undefined` is allowed, write it explicitly: `theme?: 'dark' | 'light' | undefined`.

A few more flags:

| Flag | What it gives |
|---|---|
| `noImplicitOverride` | a method overriding a parent one must be marked `override` |
| `noFallthroughCasesInSwitch` | an error on falling through into the next non-empty `case` |
| `noImplicitReturns` | every branch of a function must return a value |
| `noPropertyAccessFromIndexSignature` | index-signature keys can be read only as `obj['key']` |
| `noUnusedLocals`, `noUnusedParameters` | errors about unused code (often left to the linter) |

## Migrating a project to strict mode

Turning on `strict` in a large project at once means thousands of errors. Strategies that work:

1. **Flag by flag:** set `strict: true` and temporarily disable the noisiest flags, then enable them one at a time. People usually start with `noImplicitAny`, then `strictNullChecks`.
2. **File by file:** a separate `tsconfig.strict.json` with `strict: true` and `include` covering only the folders already fixed, checked in CI.
3. **No bulk suppression:** `// @ts-expect-error` with a reason beats `// @ts-ignore` — it tells you when the error is gone.

| Suppression | Behaviour |
|---|---|
| `// @ts-ignore` | hides the error on the next line, even if there is none |
| `// @ts-expect-error` | hides the error but becomes an error itself if there is none |
| `// @ts-nocheck` | turns off checking for the whole file |

## Interview questions

- Which flags does `strict` enable, and why can a TypeScript upgrade add errors?
- What does `noUncheckedIndexedAccess` change, and why is it not part of `strict`?
- How does `exactOptionalPropertyTypes` differ from a plain `?`?
- How do you migrate a large project to `strict` gradually?
