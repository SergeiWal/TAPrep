## The idea

TypeScript compares types **by shape**, not by name. A value is compatible with a type if it has all the type's required properties with compatible types. What the type is called and where it is declared do not matter. This is called structural typing, as opposed to the nominal typing of Java or C#, where a class is compatible only with its ancestors.

```ts
interface Point {
  x: number;
  y: number;
}

class Vector {
  constructor(public x: number, public y: number, public z = 0) {}
}

function length(p: Point) {
  return Math.hypot(p.x, p.y);
}

length(new Vector(3, 4)); // ok: Vector has x and y
```

`Vector` never says `implements Point`, yet it fits: it has `x: number` and `y: number`. The extra `z` does not get in the way — a type describes the minimum a value must have.

## Why it works this way

JavaScript is duck-typed: functions work with any object of the right shape. A structural system describes that style without ceremony: you do not need to declare hierarchies to pass an object from one library to another. The downside is that two types with the same shape are interchangeable even when they mean different things:

```ts
type UserId = string;
type OrderId = string;

function loadOrder(id: OrderId) {}
const userId: UserId = 'u-1';
loadOrder(userId); // no error: both types are just string
```

To tell such types apart, use branded types (see the assignability section).

## Excess property checks

The "extra does not matter" rule has an exception. When an **object literal** is assigned directly to a variable or passed as an argument, TypeScript checks for excess properties:

```ts
length({ x: 1, y: 2, z: 3 });
// Error: Object literal may only specify known properties, and 'z' does not exist in type 'Point'

const raw = { x: 1, y: 2, z: 3 };
length(raw); // ok: no longer a fresh literal
```

The reasoning: a fresh literal has no other references, so an extra property is almost certainly a typo (`colour` instead of `color`). Once the object is stored in a variable, its full shape may be needed elsewhere, and the check is skipped.

The check can be bypassed with an intermediate variable, an `as Point` assertion or an index signature `[key: string]: unknown`. If you need a bypass, first make sure the type itself is right.

## What else is compared by shape

| What | Rule |
|---|---|
| Objects | the source has every required property of the target |
| Classes | only instance members are compared; `private` and `protected` make the comparison nominal |
| Functions | parameters are compared in reverse, the return type forward; the target may have extra parameters |
| Empty type `{}` | everything except `null` and `undefined` is assignable to it |

An example with `private`:

```ts
class A { private secret = 1; }
class B { private secret = 1; }
const a: A = new B(); // Error: types have separate declarations of a private property
```

A private member is tied to its declaration, so classes with identical private fields are incompatible. This is the one place where TypeScript behaves nominally without special tricks.

A function with fewer parameters is compatible with a type that has more: that is why `[1, 2].forEach((x) => ...)` accepts a one-parameter callback although `forEach` passes three arguments.

## Interview questions

- How does structural typing differ from nominal typing, and why did TypeScript choose the former?
- Why does a literal with an extra property fail while the same object in a variable passes?
- How do you make two `string` types incompatible with each other?
- How does `private` affect class compatibility?
