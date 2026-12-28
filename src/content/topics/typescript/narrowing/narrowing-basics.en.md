## Control flow analysis

Narrowing is refining the type of a variable inside a branch of code. TypeScript tracks checks, assignments and exits from a function (`return`, `throw`) and at every point of the program knows which union members are still possible. This is called control flow analysis.

```ts
function pad(value: string | number) {
  if (typeof value === 'number') {
    return ' '.repeat(value);   // value: number
  }
  return value;                 // value: string — number is already excluded
}
```

The checks are ordinary JavaScript: at runtime they do the same work, and the compiler simply reads them as hints.

## Ways to narrow

| Check | What it narrows | Caveats |
|---|---|---|
| `typeof x === 'string'` | primitives, `function`, `object` | `typeof null === 'object'` |
| truthiness `if (x)` | removes `null`, `undefined`, `false`, `0`, `''`, `NaN` | drops `0` and `''` as well |
| `===`, `!==`, `==` | literals, `null`, `undefined` | `x != null` removes both `null` and `undefined` |
| `'key' in x` | a union of objects by property presence | accounts for optional properties |
| `x instanceof C` | class instances | walks the prototype chain |
| `Array.isArray(x)` | arrays | declared as a type predicate |
| assignment | the type after `x = ...` | within the declared type |

## Pitfalls

**`typeof null`.** A `typeof x === 'object'` check leaves `null` in the type:

```ts
function keys(x: string[] | null) {
  if (typeof x === 'object') {
    x.length; // Error: 'x' is possibly 'null'
  }
}
```

**Truthiness eats zeros.** `if (count)` drops both `undefined` and `0`. For numbers and strings, `count !== undefined` or `count != null` is safer.

**Narrowing does not survive a callback.** Inside a function created after the check, the narrowing of a mutable variable is lost, because the callback may run later when the value has changed:

```ts
let user: User | undefined = getUser();
if (user) {
  setTimeout(() => user.name); // Error: 'user' is possibly 'undefined'
}
```

With `const` the narrowing is kept: the variable cannot change. Since TypeScript 5.4 it is also kept for `let` when nothing is assigned to the variable after the closure is created.

## The `in` operator

`in` narrows a union of object types by the presence of a key:

```ts
type Fish = { swim(): void };
type Bird = { fly(): void };

function move(animal: Fish | Bird) {
  if ('swim' in animal) {
    animal.swim();  // Fish
  } else {
    animal.fly();   // Bird
  }
}
```

If the property is optional in one member, that member ends up in both branches. Since TypeScript 4.9 `in` also narrows `unknown`/`object`: after `'id' in value` the value gets an `id: unknown` property.

## Assignment and the declared type

A variable has a declared type and a current narrowed type. Assignment narrows to the type of the assigned value, but never beyond the declared type:

```ts
let x: string | number = 'a'; // currently string
x = 1;                         // currently number
x = true;                      // Error: boolean is not in the declared type
```

## Interview questions

- How does TypeScript know that only a string is left in the `else` branch?
- Why doesn't `typeof x === 'object'` remove `null`, and how do you fix it?
- Why is narrowing lost inside a callback, and how do you work around it?
- How does narrowing with `in` differ from `instanceof`?
