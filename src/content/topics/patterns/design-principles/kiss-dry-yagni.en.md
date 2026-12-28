## Three heuristics against waste

KISS, DRY and YAGNI are not laws; they are heuristics that each fight a specific kind of waste. Each of them also has a failure mode when applied blindly, and interviewers like to ask about that side.

| Principle | Fights | Over-applied, it causes |
|---|---|---|
| **KISS** — Keep It Simple, Stupid | accidental complexity | naive code that ignores real requirements |
| **DRY** — Don't Repeat Yourself | knowledge duplicated in several places | wrong abstractions that couple unrelated code |
| **YAGNI** — You Aren't Gonna Need It | building for imagined futures | painting yourself into a corner on known needs |

## KISS

Prefer the simplest solution that meets the actual requirement. Simple means **few concepts to understand**, not few characters.

```js
// clever
const isEven = (n) => !(n & 1);
const unique = (xs) => xs.filter((x, i, a) => a.indexOf(x) === i);

// simple
const isEven = (n) => n % 2 === 0;
const unique = (xs) => [...new Set(xs)];
```

On the frontend, KISS violations look like a global state library for a form with three fields, a custom hook factory generating hooks, or a generic table component with forty props when the app has two tables. KISS is not an excuse to skip error handling or accessibility: those are requirements, not complexity.

## DRY

In *The Pragmatic Programmer*, Hunt and Thomas define DRY as: **every piece of knowledge must have a single, unambiguous, authoritative representation within a system**. The key word is *knowledge*, not *text*. Two identical lines that encode different business rules are not duplication; two different-looking lines that both encode "VAT is 20%" are.

```js
// real duplication: the same rule in two places
const priceWithVat = (p) => p * 1.2;           // cart
const totalLabel = (t) => `${(t * 1.2).toFixed(2)}`; // checkout

// fix: one authoritative source
export const VAT_RATE = 0.2;
export const withVat = (amount) => amount * (1 + VAT_RATE);
```

The failure mode is **the wrong abstraction** (Sandi Metz): two components look alike, you merge them into one with flags, then requirements diverge and the shared component grows `if (variant === 'admin')` branches. Metz's advice: duplication is far cheaper than the wrong abstraction. A common rule of thumb is the **rule of three**: extract on the third occurrence, when you can actually see what varies.

## YAGNI

From Extreme Programming: do not build a capability until it is needed. Martin Fowler lists the costs of a presumptive feature: the cost of building it, the cost of delay to features you actually need, the cost of carrying it (complexity in every change), and the cost of repair when the guess was wrong — which is often.

```ts
// YAGNI violation: config nobody asked for
interface ButtonProps {
  label: string;
  onClick: () => void;
  // "maybe we will need these some day"
  renderPrefix?: () => ReactNode;
  analyticsAdapter?: AnalyticsAdapter;
  themeOverride?: DeepPartial<Theme>;
}
```

YAGNI applies to presumptive *features*, not to making code easy to change. Fowler stresses that YAGNI is only viable with practices that keep change cheap: tests, refactoring, continuous integration. Writing clean, modular code is not a YAGNI violation.

## How they interact

YAGNI and KISS often argue against premature DRY: extracting a shared abstraction before the third use is both a guess about the future and extra complexity. Together they push toward the same workflow: solve today's problem simply, keep it covered by tests, and refactor toward an abstraction once real repetition shows you its shape.

## Interview questions

- What exactly must not be repeated according to DRY — code or knowledge?
- What is "the wrong abstraction" and why can it be worse than duplication?
- Give a frontend example of a YAGNI violation and explain its costs.
- Is writing modular, testable code a YAGNI violation? Why not?
