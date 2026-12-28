## Function types

A function type is written as an arrow: `(a: number, b: number) => number`. You can put it in an alias or describe it with a call signature inside an object type — that way the function can have properties too:

```ts
type Compare = (a: number, b: number) => number;

type Counter = {
  (): number;      // call signature
  reset(): void;   // plus a method
};
```

## Parameters

- An **optional** parameter `x?: number` has type `number | undefined` and must come after required ones.
- A **default value** `x = 10` makes the parameter optional and infers its type from the value.
- A **rest parameter** `...items: string[]` collects the remaining arguments; its type is an array or a tuple.

```ts
function log(message: string, level: 'info' | 'warn' = 'info', ...tags: string[]) {}
log('ok');
log('slow', 'warn', 'db', 'cache');
```

## `this` as a parameter

A first parameter named `this` is fake: it only tells the compiler the type of the context and disappears after compilation.

```ts
function onClick(this: HTMLButtonElement, e: MouseEvent) {
  this.disabled = true;
}
```

Arrow functions take `this` lexically, so they cannot have a `this` parameter.

## `void` and `never` as results

`void` means "the result is not used". The type `() => void` accepts a function that does return something — that is why `forEach` happily takes `(x) => arr.push(x)`. But a function declared with a `: void` annotation cannot return a value. `never` as a result means the function does not complete normally: it always throws or loops forever.

## Overloads

Overloads describe a function whose result type depends on its argument types in a way a single signature cannot express. You write several overload signatures and one implementation signature:

```ts
function parse(value: string): number;
function parse(value: string[]): number[];
function parse(value: string | string[]): number | number[] {
  return Array.isArray(value) ? value.map(Number) : Number(value);
}

const one = parse('1');        // number
const many = parse(['1', '2']); // number[]
```

Rules that interviews often ask about:

1. **The implementation signature is not visible from outside.** Calling `parse(x)` with `x: string | string[]` does not compile, even though the implementation accepts that type: no overload matches.
2. **The implementation must be compatible with every overload**, but its body is checked only against its own signature. The compiler does not check that `string[]` really yields `number[]`.
3. **Order matters:** overloads are tried top to bottom and the first match wins. Put the more specific ones first.
4. At runtime there is one function: overloads are erased.

## Overload, union or generic

| Situation | Choose |
|---|---|
| The result does not depend on the argument type | a union parameter: `(x: string \| number) => string` |
| The result mirrors the argument type | a generic: `<T>(x: T) => T` |
| The argument → result mapping is irregular | overloads |
| Behaviour depends on the number of arguments | overloads or tuples in a rest parameter |

The handbook advises preferring unions to overloads when possible: with a union the function can be called with a `string | string[]` value, with overloads it cannot.

## Interview questions

- Why can't the implementation signature be called directly?
- Why is a function that returns a number assignable to `() => void`?
- How are overloads worse than a union parameter, and when are they unavoidable?
- What is the `this` parameter and what remains of it in JavaScript?
