## One number type: IEEE-754 double

Every `number` in JavaScript is a 64-bit IEEE-754 floating-point value: 1 sign bit, 11 exponent bits and 52 fraction bits. There is no separate integer type for `number`; `1` and `1.0` are the same value. Bitwise operators temporarily convert to 32-bit integers, which is why `2 ** 32 | 0` is `0`.

Binary fractions cannot represent most decimal fractions exactly:

```js
0.1 + 0.2;                 // 0.30000000000000004
0.1 + 0.2 === 0.3;         // false
Math.abs(0.1 + 0.2 - 0.3) < Number.EPSILON; // true
```

For money, store integers of the smallest unit (cents) or use a decimal library. `toFixed` only formats; it does not fix the arithmetic.

## Safe integers

Integers are exact only up to `Number.MAX_SAFE_INTEGER` = 2^53 − 1 = `9007199254740991`. Above that, neighbouring integers collapse:

```js
2 ** 53 === 2 ** 53 + 1;          // true
Number.isSafeInteger(2 ** 53);    // false
```

IDs from databases (64-bit) must therefore be transferred as strings or BigInt.

## Special values: `NaN`, `Infinity`, `-0`

`NaN` ("not a number") is the result of an invalid numeric operation: `0 / 0`, `Number('abc')`, `Math.sqrt(-1)`. It is the only value not equal to itself, and it propagates through arithmetic.

| Check | `NaN` | `'abc'` | `undefined` |
|---|---|---|---|
| `isNaN(x)` (global, converts first) | true | true | true |
| `Number.isNaN(x)` (no conversion) | true | false | false |
| `x !== x` | true | false | false |

Prefer `Number.isNaN`. The global `isNaN` answers "would this become NaN after `Number(x)`", which is rarely the question.

Division by zero is not an error: `1 / 0` is `Infinity`, `-1 / 0` is `-Infinity`. `-0` exists because of the sign bit; `-0 === 0` is true, but `Object.is(-0, 0)` is false and `1 / -0` is `-Infinity`.

## Parsing numbers

| Expression | Result | Why |
|---|---|---|
| `Number('42px')` | `NaN` | the whole string must be numeric |
| `parseInt('42px')` | `42` | reads digits until the first non-digit |
| `parseInt(0.0000005)` | `5` | the number is first converted to the string `"5e-7"` |
| `parseInt('08')` | `8` | modern engines default to radix 10 |
| `Number('')` | `0` | empty string converts to zero |
| `parseFloat('3.14abc')` | `3.14` | |

Always pass the radix to `parseInt`: `parseInt(str, 10)`.

## BigInt

`bigint` represents integers of arbitrary size. Create one with the `n` suffix or `BigInt(value)`:

```js
const big = 2n ** 64n;     // 18446744073709551616n
BigInt('9007199254740993'); // exact
BigInt(1.5);                // RangeError: not an integer
typeof 10n;                 // "bigint"
```

Rules to remember:

- Arithmetic cannot mix `bigint` and `number`: `1n + 1` throws a `TypeError`. Convert explicitly with `BigInt(n)` or `Number(b)` (the latter may lose precision).
- Division truncates toward zero: `7n / 2n === 3n`.
- Unary plus is not allowed: `+1n` throws, because asm.js-style code relies on `+x` always producing a number.
- Comparisons work across types: `1n < 2`, `2n > 1`, `1n == 1` are all true; `1n === 1` is false because the types differ.
- `Math` methods do not accept BigInt, and `JSON.stringify` throws on it unless you define `toJSON`.
- `0n` is falsy.

BigInt operations are slower than numbers and are not constant-time, so they are not meant for cryptography.

## Interview questions

- Why is `0.1 + 0.2 !== 0.3`, and how do you compare floating-point numbers or store money?
- What is `Number.MAX_SAFE_INTEGER` and what happens above it?
- What is the difference between `isNaN` and `Number.isNaN`?
- Why does `parseInt(0.0000005)` return `5`?
- What happens with `1n + 1`, and how do BigInt and number compare?
