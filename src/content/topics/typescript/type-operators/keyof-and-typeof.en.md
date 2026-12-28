## `keyof`: a type's keys as a union

`keyof T` returns the union of the literal types of `T`'s keys:

```ts
type Point = { x: number; y: number };
type P = keyof Point; // 'x' | 'y'
```

For types with an index signature the result is wider:

```ts
type Dict = { [key: string]: boolean };
type K1 = keyof Dict;  // string | number

type List = { [index: number]: string };
type K2 = keyof List;  // number
```

Why `string | number`: in JavaScript object keys are converted to strings, `obj[1]` and `obj['1']` are the same thing, so a string signature accepts numbers too. The reverse does not hold: a numeric signature does not accept strings.

Other useful cases:

| Expression | Result |
|---|---|
| `keyof { a: 1; b?: 2 }` | `'a' \| 'b'` (optional keys too) |
| `keyof string[]` | `number \| 'length' \| 'push' \| ...` |
| `keyof any` | `string \| number \| symbol` |
| `keyof unknown`, `keyof null` | `never` |
| `keyof (A \| B)` | only the shared keys |
| `keyof (A & B)` | the keys of both |

The last two rows are often confused. A value of type `A | B` is guaranteed to have only the shared properties, so `keyof` of a union is the intersection of the key sets. `A & B` has everything, so `keyof` of an intersection is the union of the keys.

`keyof` appears most often in constraints (`K extends keyof T`) and in mapped types (`[K in keyof T]`).

## `typeof` in a type position

In JavaScript `typeof` is a runtime operator that returns a string. TypeScript gives it a second meaning: in a type position `typeof x` gives the type of the variable or property `x`.

```ts
const defaults = { theme: 'dark', fontSize: 14 };
type Settings = typeof defaults; // { theme: string; fontSize: number }

function createUser(name: string) {
  return { name, createdAt: new Date() };
}
type User = ReturnType<typeof createUser>; // { name: string; createdAt: Date }
```

This is the main way to make a value the single source of truth: the type is derived from a config object, a function or an array of constants and cannot drift from them.

Limitations: the operand of a type-position `typeof` is only an identifier or a property chain (`typeof config.db.host`). You cannot write a call: `typeof createUser()` is a syntax error; `ReturnType<typeof createUser>` exists for that.

## The `keyof typeof` pair

To get the keys of an object value, the operators are combined:

```ts
const handlers = {
  click: (e: MouseEvent) => {},
  keydown: (e: KeyboardEvent) => {},
};

type HandlerName = keyof typeof handlers; // 'click' | 'keydown'

function run(name: HandlerName) {}
run('click');
run('scroll'); // Error
```

Add a handler to the object and the type updates by itself.

## Values and types live apart

A name can mean both a value and a type: the class `Date` is both a constructor and an instance type; a constant and a type alias can share a name. `typeof` moves from the world of values to the world of types. There is no way back: you cannot get a value from a type, because types are erased at compile time.

```ts
class Point { x = 0 }
type Instance = Point;          // the instance type
type Ctor = typeof Point;       // the type of the class itself: new () => Point
```

## Interview questions

- Why does `keyof { [k: string]: X }` give `string | number`?
- How does `keyof (A | B)` differ from `keyof (A & B)`?
- How does `typeof` in an expression differ from `typeof` in a type position?
- How do you get a function's return type without calling it?
