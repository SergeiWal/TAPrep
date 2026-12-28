## What a code smell is

A code smell (Kent Beck and Martin Fowler, *Refactoring*) is a surface symptom that usually points to a deeper design problem. A smell is not a bug: the code works. It is a hint that the next change will be harder than it should be. Refactoring.guru groups smells into five families, and each smell has a set of typical refactorings — behaviour-preserving transformations done in small steps under tests.

## The five families

| Family | Smells | Frontend example |
|---|---|---|
| **Bloaters** — code grown too big | Long Method, Large Class, Primitive Obsession, Long Parameter List, Data Clumps | a 600-line `Dashboard.tsx`; `formatPrice(amount, currency, locale, showSign, compact)`; `lat`, `lng`, `zoom` passed together everywhere |
| **Object-Orientation Abusers** | Switch Statements, Temporary Field, Refused Bequest, Alternative Classes with Different Interfaces | `switch (widget.type)` repeated in render, validation and serialisation |
| **Change Preventers** — one change forces many edits | Divergent Change, Shotgun Surgery, Parallel Inheritance Hierarchies | adding a currency means editing 14 files |
| **Dispensables** — something unneeded | Comments (explaining unclear code), Duplicate Code, Lazy Class, Data Class, Dead Code, Speculative Generality | commented-out JSX, a `useHelper` hook that only forwards one call |
| **Couplers** — excessive coupling | Feature Envy, Inappropriate Intimacy, Message Chains, Middle Man, Incomplete Library Class | a component computing the cart total from `cart.items` instead of asking the cart |

**Divergent Change** and **Shotgun Surgery** are mirror images: the first is one module changed for many reasons (an SRP violation), the second is one reason that changes many modules (a responsibility scattered around).

## Refactoring techniques

Refactoring.guru groups techniques into six families: Composing Methods, Moving Features between Objects, Organizing Data, Simplifying Conditional Expressions, Simplifying Method Calls, Dealing with Generalization. The ones a frontend engineer uses daily:

| Smell | Refactoring | In practice |
|---|---|---|
| Long Method / Long component | Extract Method (Extract Function), Extract Component, Extract Hook | move fetching into `useOrders`, a row into `OrderRow` |
| Long Parameter List, Data Clumps | Introduce Parameter Object | `formatPrice(amount, { currency, locale })`, `MapViewport { lat, lng, zoom }` |
| Primitive Obsession | Replace Data Value with Object, union types | `type Status = 'idle' \| 'loading'` instead of a free string |
| Magic numbers | Replace Magic Number with Symbolic Constant | `const SESSION_TIMEOUT_MS = 15 * 60 * 1000` |
| Complex condition | Decompose Conditional | `if (isEligibleForFreeShipping(order))` |
| Deep nesting | Replace Nested Conditional with Guard Clauses | early `return` for edge cases |
| Switch Statements | Replace Conditional with Polymorphism (in JS: a lookup map) | `renderers[widget.type](widget)` |
| Feature Envy, Message Chains | Move Method, Hide Delegate | `cart.total()` instead of summing outside |
| Dead Code, Speculative Generality | Remove Dead Code, Collapse Hierarchy, Inline | delete the unused `variant` prop |

## Guard clauses in action

```js
// before: the happy path is buried
function shippingCost(order) {
  let cost;
  if (order.items.length > 0) {
    if (!order.isPickup) {
      if (order.total >= 100) cost = 0;
      else cost = 10;
    } else cost = 0;
  } else cost = null;
  return cost;
}

// after: edge cases leave first
function shippingCost(order) {
  if (order.items.length === 0) return null;
  if (order.isPickup) return 0;
  if (order.total >= FREE_SHIPPING_THRESHOLD) return 0;
  return STANDARD_SHIPPING;
}
```

## How to refactor safely

1. Have tests that pin the current behaviour (write characterization tests if there are none).
2. Make one small transformation at a time; run tests after each.
3. Separate refactoring commits from behaviour changes, so a reviewer can verify "nothing changed".
4. Use the IDE's automated refactorings (rename, extract, move) — they are safer than manual edits.

The "Rule of Three" and "boy scout rule" (leave the code a little cleaner than you found it) set the pace: refactor when you touch code, not in a separate big-bang project.

## Interview questions

- What is a code smell and how does it differ from a bug?
- Explain Divergent Change versus Shotgun Surgery.
- Which refactoring fixes a long parameter list, and which fixes a repeated `switch` on type?
- How do you refactor legacy code that has no tests?
