## Operators

| Operator | Name | Rule | Example (4-bit) |
|---|---|---|---|
| `a & b` | AND | 1 where both are 1 | `1100 & 1010 = 1000` |
| `a \| b` | OR | 1 where either is 1 | `1100 \| 1010 = 1110` |
| `a ^ b` | XOR | 1 where they differ | `1100 ^ 1010 = 0110` |
| `~a` | NOT | flips every bit | `~0101 = 1010` |
| `a << n` | left shift | multiply by `2ⁿ`, zeros enter from the right | `0011 << 2 = 1100` |
| `a >> n` | arithmetic right shift | divide by `2ⁿ` rounding down, sign bit copied | `-8 >> 1 = -4` |
| `a >>> n` | logical right shift | zeros enter from the left | `-1 >>> 0 = 4294967295` |

## Numbers in JavaScript

JS numbers are 64-bit floats, but bitwise operators convert their operands to **32-bit signed integers** (two's complement), operate, and convert back. Consequences:

- Values above `2³¹ - 1` wrap: `2 ** 31 | 0 === -2147483648`, and bits above 32 are lost: `2 ** 32 | 0 === 0`.
- `x | 0` and `~~x` truncate towards zero for values that fit 32 bits; for larger values use `Math.trunc`.
- `>>> 0` reinterprets the 32 bits as **unsigned**, which is how IPv4 addresses and hashes are kept positive.
- For 64-bit masks use `BigInt`: `1n << 40n`.

In **two's complement** `-x === ~x + 1`. Therefore `x & -x` isolates the lowest set bit: for `12 = 1100`, `-12 = …0100`, and `12 & -12 = 0100 = 4`.

## Essential tricks

| Goal | Expression |
|---|---|
| Is bit `i` set? | `(x >> i) & 1` or `(x & (1 << i)) !== 0` |
| Set bit `i` | `x \| (1 << i)` |
| Clear bit `i` | `x & ~(1 << i)` |
| Toggle bit `i` | `x ^ (1 << i)` |
| Lowest set bit | `x & -x` |
| Clear the lowest set bit | `x & (x - 1)` |
| Is a power of two? | `x > 0 && (x & (x - 1)) === 0` |
| Even? | `(x & 1) === 0` |

**Counting set bits** (popcount) with Kernighan's trick loops once per set bit: each `x & (x - 1)` removes one.

```js
function countBits(x) {
  let count = 0;
  while (x !== 0) {
    x &= x - 1;
    count++;
  }
  return count;
}
```

**XOR tricks**: `a ^ a === 0` and `a ^ 0 === a`, and XOR is commutative and associative. So XOR-ing all numbers of an array where every number appears twice except one leaves that one: `O(n)` time, `O(1)` memory. Swapping without a temporary (`a ^= b; b ^= a; a ^= b`) is a curiosity, not good code.

## Bit masks as sets and flags

An integer can represent a set of up to 32 small items: bit `i` means "item `i` is in the set". Union is `|`, intersection `&`, difference `a & ~b`, membership a single AND. Iterating over all `2ⁿ` masks enumerates every subset, which is the basis of bitmask DP for small `n` (travelling salesman for `n ≤ 20`).

Flags are the everyday use. Permissions, feature toggles, file modes (`chmod 755` is three 3-bit groups: `rwx = 4 + 2 + 1`), and many browser APIs work this way: `MouseEvent.buttons` (`1` primary, `2` secondary, `4` auxiliary) and `Node.compareDocumentPosition` return bit masks. React's internal fiber flags and lanes are bit masks too.

```js
const READ = 1 << 0;   // 0b001
const WRITE = 1 << 1;  // 0b010
const DELETE = 1 << 2; // 0b100

let perms = READ | WRITE;            // 0b011
const canWrite = (perms & WRITE) !== 0;
perms &= ~WRITE;                     // revoke WRITE -> 0b001
```

| | Bit mask | `Set` of strings | Object of booleans |
|---|---|---|---|
| Memory | one number | a hash table | an object |
| Union/intersection | one operation | a loop | a loop |
| Readability | needs named constants | clear | clear |
| Limit | 32 flags (53 with care, unlimited with `BigInt`) | none | none |

## Where it appears in interviews

- Single number, missing number (XOR of `0..n` with the array).
- Power of two / power of four checks.
- Counting bits for every number `0..n` in `O(n)`: `bits[i] = bits[i >> 1] + (i & 1)`.
- Reverse bits, Hamming distance (`countBits(a ^ b)`).
- Subsets via masks.

## Interview questions

- What does `x & (x - 1)` do, and how does it test for a power of two?
- Why does `2 ** 31 | 0` give a negative number in JavaScript?
- What is the difference between `>>` and `>>>`?
- How do you find the only non-duplicated number in an array in `O(1)` memory?
- How would you store and check user permissions with a bit mask?
