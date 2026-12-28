## When built-in checks are not enough

The compiler understands `typeof`, `in`, `instanceof` and comparisons written directly in a condition. But if you move the check into a function returning `boolean`, the narrowing disappears: to the compiler it is just a `boolean`. For a function to narrow, it needs a special return type.

## Type predicate: `x is T`

```ts
type Cat = { meow(): void };
type Dog = { bark(): void };

function isCat(pet: Cat | Dog): pet is Cat {
  return 'meow' in pet;
}

function speak(pet: Cat | Dog) {
  if (isCat(pet)) pet.meow(); // Cat
  else pet.bark();            // Dog
}
```

`pet is Cat` says: if the function returns `true`, the argument is a `Cat`; if `false`, it is the type without `Cat`. Predicates are especially useful in `filter`:

```ts
const pets: (Cat | Dog)[] = [];
const cats = pets.filter(isCat); // Cat[]
```

**The compiler does not check the predicate body.** You can write `return true` and TypeScript will believe it. A predicate is the author's promise, so keep it simple and cover it with tests.

## Inferred predicates

Since TypeScript 5.5 the compiler infers a predicate for simple functions when the result unambiguously narrows the parameter:

```ts
const values = [1, undefined, 2];
const numbers = values.filter((v) => v !== undefined); // number[]
```

Before 5.5 this gave `(number | undefined)[]`. Inference kicks in when the function has no explicit return type, consists of a single `return`, and `false` really means "not T". A truthiness check (`x => !!x`) yields no predicate: it returns `false` for `0` too, so `false` does not prove the value is not a `number`.

## Assertion functions: `asserts x is T`

An assertion function returns nothing: it either completes normally or throws. After the call the type is narrowed for the rest of the scope.

```ts
function assertIsString(value: unknown, name = 'value'): asserts value is string {
  if (typeof value !== 'string') {
    throw new TypeError(`${name} must be a string`);
  }
}

function greet(input: unknown) {
  assertIsString(input, 'input');
  return input.toUpperCase(); // input: string
}
```

There is also the short form `asserts condition` — narrowing by any condition, like Node.js `assert`:

```ts
function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function first(items: string[] | undefined) {
  assert(items, 'items are required');
  return items[0]; // items: string[]
}
```

A limitation: an assertion function must be called through a name with an explicit type annotation. An arrow function in an unannotated `const` is not accepted as an assertion; the compiler reports that every name in the call target must be declared with an explicit type annotation.

## Comparison

| Form | Returns | Narrowing | Typical use |
|---|---|---|---|
| `(x): boolean` | `boolean` | none | — |
| `(x): x is T` | `boolean` | in the `if` branch, in `filter` | telling union members apart |
| `(x): asserts x is T` | `void` or throws | until the end of the block | validating input |
| `(c): asserts c` | `void` or throws | by condition | invariants, `assert` |

## Interview questions

- How does `x is T` differ from returning `boolean`?
- Does the compiler check that a predicate tells the truth?
- When do you choose an assertion function over a predicate?
- Why don't `filter(Boolean)` and `filter(x => !!x)` always narrow the type?
