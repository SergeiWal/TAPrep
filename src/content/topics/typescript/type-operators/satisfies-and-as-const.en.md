## Four ways to affect a value's type

When a value is declared, TypeScript infers its type. You can affect the result in four ways, and they do different things:

| Notation | Checked against the type | Resulting variable type |
|---|---|---|
| `const x = value` | no | inferred |
| `const x: T = value` (annotation) | yes | `T` |
| `const x = value as T` (assertion) | only rough compatibility | `T` |
| `const x = value satisfies T` | yes | inferred |
| `const x = value as const` | no | inferred, literal and `readonly` |

## An annotation loses detail

```ts
type Theme = Record<string, string | number[]>;

const theme: Theme = {
  primary: '#0af',
  spacing: [4, 8, 16],
};

theme.primary.toUpperCase(); // Error: 'string | number[]' has no toUpperCase
theme.secndary;              // no error: Record allows any key
```

The annotation checked the object but then replaced its type with `Theme`. The compiler forgot that `primary` is a string, and the set of keys became arbitrary.

## An `as` assertion guarantees nothing

`value as T` tells the compiler "trust me". It only checks that the types overlap at all; missing properties are not caught:

```ts
const user = {} as { id: number; name: string }; // compiles
user.name.length; // crashes at runtime
```

Assertions are justified where the programmer really knows more than the compiler (for example, after a check TypeScript does not understand). For declaring constants they are almost always a mistake.

## `satisfies`: check without widening

The `satisfies` operator (TypeScript 4.9) checks a value against a type and keeps the inferred type:

```ts
const theme = {
  primary: '#0af',
  spacing: [4, 8, 16],
} satisfies Theme;

theme.primary.toUpperCase(); // ok: primary is a string
theme.spacing.map((n) => n * 2); // ok: number[]
theme.secndary; // Error: no such property
```

Errors in the value are caught as with an annotation, including excess property checks on the literal:

```ts
const routes = {
  home: '/',
  about: 42, // Error: number is not assignable to string
} satisfies Record<string, string>;
```

## `as const satisfies`

`as const` fixes the literals, `satisfies` checks the shape. Together they give the most precise checked type:

```ts
type Route = { path: string; auth: boolean };

const ROUTES = {
  home: { path: '/', auth: false },
  profile: { path: '/me', auth: true },
} as const satisfies Record<string, Route>;

type RouteName = keyof typeof ROUTES;             // 'home' | 'profile'
type ProfilePath = (typeof ROUTES)['profile']['path']; // '/me'
```

Order matters: `as const` applies to the literal, and the result is checked by `satisfies`. The reverse, `satisfies ... as const`, does not compile: `as const` applies only to literals, not to the result of another expression.

## When to choose what

- **Annotation** — when the variable will be reassigned or passed around as an abstraction, and the value's details do not matter: `let state: State = initial`.
- **`satisfies`** — for configs, dictionaries and lookup tables where both the check and the exact keys and values matter.
- **`as const`** — for arrays of constants, tuples and objects that unions are derived from.
- **`as`** — in the rare places where the programmer knows more than the compiler, and never to stub something with an empty object.

## Limits of `satisfies`

`satisfies` does not change the variable's type, so it does not fit when you need the wide type: `let mode = 'dark' satisfies Mode` gives `string` for the `let` (the literal widens), and assigning `'light'` later is not checked against `Mode`. Mutable variables need an annotation.

## Interview questions

- How does `satisfies` differ from a type annotation?
- Why is `{} as User` dangerous while `{} satisfies User` is not?
- What does the `as const satisfies` combination give?
- When is an annotation still better than `satisfies`?
