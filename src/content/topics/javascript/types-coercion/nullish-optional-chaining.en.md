## The problem with `||` for defaults

Before ES2020 the usual way to provide a default was `value || fallback`. `||` returns the first **truthy** operand, so it also replaces legitimate falsy values:

```js
function setVolume(options) {
  const volume = options.volume || 50;
  return volume;
}
setVolume({ volume: 0 });   // 50, but the user asked for 0; '' and false break the same way
```

## Nullish coalescing `??`

`a ?? b` returns `b` only when `a` is **nullish** — `null` or `undefined`. Every other value, including `0`, `''`, `false` and `NaN`, is kept.

| `a` | `a \|\| 'default'` | `a ?? 'default'` |
|---|---|---|
| `0` | `'default'` | `0` |
| `''` | `'default'` | `''` |
| `false` | `'default'` | `false` |
| `NaN` | `'default'` | `NaN` |
| `null` | `'default'` | `'default'` |
| `undefined` | `'default'` | `'default'` |

Both operators **short-circuit**: the right side is evaluated only when needed, so `a ?? expensive()` does not call `expensive` when `a` is defined.

`??` cannot be combined with `||` or `&&` without parentheses — `a || b ?? c` is a `SyntaxError`. The language forces you to state the intended grouping: `(a || b) ?? c`.

## Optional chaining `?.`

`obj?.prop` returns `undefined` instead of throwing when `obj` is `null` or `undefined`. There are three forms:

```js
user?.address?.street;     // property access
user?.['first-name'];      // computed access
user.greet?.();            // call only if greet is not nullish
callbacks?.[i]?.(event);   // combined
```

The check applies only to the value immediately to the left of `?.`. If `user` exists but `user.greet` is a string, `user.greet?.()` still throws a `TypeError`, because a string is not nullish but is not callable either.

### Short-circuiting the whole chain

When the left side is nullish, the **entire rest of the chain** is skipped, including calls and side effects in arguments:

```js
let count = 0;
const a = null;
a?.b.c.d(count++); // undefined, count stays 0
```

`a?.b.c` does not throw even though `.c` has no `?.`: once `a` is nullish, evaluation stops. Parentheses end the chain: `(a?.b).c` throws when `a` is nullish, because `(undefined).c` is evaluated.

### What optional chaining does not do

- It does not check for undeclared variables: `unknownVar?.x` still throws a `ReferenceError`.
- It cannot be used on the left side of an assignment: `obj?.a = 1` is a `SyntaxError`.
- It hides bugs if overused. If an object must exist, access it directly and let the error surface.

## Logical assignment operators

ES2021 added three assignment forms that assign only when needed:

| Operator | Equivalent | Assigns when |
|---|---|---|
| `a ||= b` | `a || (a = b)` | `a` is falsy |
| `a &&= b` | `a && (a = b)` | `a` is truthy |
| `a ??= b` | `a ?? (a = b)` | `a` is nullish |

They also short-circuit, so a setter is not called when no assignment happens:

```js
const config = { retries: 0 };
config.retries ??= 3;   // stays 0
config.timeout ??= 1000; // becomes 1000
```

## Combining them

```js
const city = response?.data?.user?.address?.city ?? 'Unknown';
```

This reads "take the city if the whole path exists and the value is not null/undefined, otherwise use the default". Replacing `??` with `||` would also turn an empty string city into `'Unknown'`, which may or may not be what you want — the choice between them is a choice of which values count as missing.

## Interview questions

- What is the difference between `||` and `??`? Give a case where they return different results.
- Why is `a || b ?? c` a syntax error?
- What does `obj?.a.b` return when `obj` is `null`? And `(obj?.a).b`?
- Does `fn?.()` protect against `fn` being a number?
- How does `x ??= y` differ from `x = x ?? y` when `x` is an accessor property?
