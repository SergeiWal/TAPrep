## Implicit and explicit conversion

JavaScript converts values between types whenever an operator expects a different type. The specification describes this with a few abstract operations: **ToPrimitive**, **ToNumber**, **ToString** and **ToBoolean**. Explicit conversion calls them directly (`Number(x)`, `String(x)`, `Boolean(x)`); implicit conversion happens inside operators (`+`, `-`, `==`, `if`).

## ToBoolean and the falsy list

Exactly these values are falsy: `false`, `0`, `-0`, `0n`, `''`, `null`, `undefined`, `NaN`. Everything else is truthy, including `'0'`, `'false'`, `[]`, `{}` and `new Boolean(false)`.

## ToNumber and ToString

| Value | ToNumber | ToString |
|---|---|---|
| `undefined` | `NaN` | `"undefined"` |
| `null` | `0` | `"null"` |
| `true` / `false` | `1` / `0` | `"true"` / `"false"` |
| `''`, `'  '` | `0` | — |
| `'12px'` | `NaN` | — |
| `[]` | `0` (via `""`) | `""` |
| `[5]` | `5` | `"5"` |
| `{}` | `NaN` | `"[object Object]"` |
| `Symbol()` | `TypeError` | `TypeError` implicitly, `String(sym)` works |

## ToPrimitive

An object is converted to a primitive with a **hint**: `"number"`, `"string"` or `"default"`.

1. If the object has a `Symbol.toPrimitive` method, it is called with the hint; it must return a primitive, otherwise a `TypeError` is thrown.
2. Otherwise, for the `"string"` hint the engine tries `toString()` then `valueOf()`; for `"number"` and `"default"` it tries `valueOf()` then `toString()`. The first one that returns a primitive wins.

```js
const price = {
  valueOf() { return 42; },
  toString() { return '$42'; },
};
price + 1;      // 43   (hint "default" → valueOf)
`${price}`;     // "$42" (hint "string" → toString)
String(price);  // "$42"
```

Plain objects inherit a `valueOf` that returns the object itself, so the conversion falls through to `toString()`. `Date` is special: its `"default"` hint behaves like `"string"`.

## The `+` operator

Binary `+` first converts both operands with ToPrimitive (hint `"default"`). If either result is a string, it concatenates; otherwise it adds numbers. Other arithmetic operators always convert to numbers.

```js
1 + '2';      // "12"
'3' - 1;      // 2
[] + {};      // "[object Object]"
[] + [];      // ""
true + 1;     // 2
+'';          // 0
```

## Strict and loose equality

`===` (strict equality) never converts: different types are not equal. Its only quirks are `NaN !== NaN` and `+0 === -0`.

`==` (loose equality) follows the **IsLooselyEqual** algorithm:

1. Same type → compare like `===`.
2. `null == undefined` is `true`; `null` and `undefined` are not equal to anything else (no conversion happens!).
3. Number and string → convert the string to a number.
4. Boolean on either side → convert it to a number first.
5. Object and primitive → convert the object with ToPrimitive, then compare again.
6. BigInt and number/string compare by mathematical value.

```js
'' == 0;           // true
'0' == false;      // true: false → 0, '0' → 0
null == 0;         // false: rule 2, no conversion
[] == ![];         // true: ![] is false → 0, [] → '' → 0
NaN == NaN;        // false
```

## `Object.is` and SameValueZero

| Algorithm | `NaN` vs `NaN` | `+0` vs `-0` | Used by |
|---|---|---|---|
| `===` | false | true | `indexOf`, `switch` |
| SameValueZero | true | true | `includes`, `Map`, `Set` |
| SameValue (`Object.is`) | true | false | `Object.is`, `defineProperty` checks |

The practical rule: use `===` by default, `x == null` as a short check for "null or undefined", and `Object.is` when `NaN` or `-0` matters.

## Interview questions

- List all falsy values. Is `[]` truthy?
- Explain ToPrimitive and the order of `valueOf` / `toString` for each hint.
- Walk through `[] == ![]` step by step.
- Why is `null == 0` false while `null >= 0` is true? (Relational comparison uses ToNumber, `==` does not.)
- How do `===`, `Object.is` and SameValueZero differ?
