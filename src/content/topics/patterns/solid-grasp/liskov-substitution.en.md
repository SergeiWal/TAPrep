## The principle

The Liskov Substitution Principle (LSP), from Barbara Liskov's 1987 talk: **if S is a subtype of T, objects of type T may be replaced with objects of type S without breaking the program**. It is not about the type checker accepting the substitution — TypeScript will happily accept many broken substitutes. It is about **behaviour**: the subtype must honour the contract the caller relies on.

The contract has three parts:

- **preconditions** cannot be strengthened: a subtype may not demand more from its inputs;
- **postconditions** cannot be weakened: a subtype must deliver at least what was promised;
- **invariants** of the base type must be preserved, and no new exceptions may appear where the caller does not expect them.

## The classic: Square and Rectangle

```ts
class Rectangle {
  constructor(public width: number, public height: number) {}
  setWidth(w: number) { this.width = w; }
  setHeight(h: number) { this.height = h; }
  area() { return this.width * this.height; }
}

class Square extends Rectangle {
  setWidth(w: number) { this.width = w; this.height = w; }
  setHeight(h: number) { this.width = h; this.height = h; }
}

function stretch(r: Rectangle) {
  r.setWidth(5);
  r.setHeight(4);
  return r.area(); // the caller expects 20, a Square returns 16
}
```

Mathematically a square is a rectangle, but a *mutable* square does not behave like a mutable rectangle. Inheritance modelled "is a" in the real world instead of "behaves like" in the program.

## Frontend examples

**Storage that refuses to store.**

```ts
interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

class ReadonlyStorage implements KeyValueStorage {
  getItem(key: string) { return cache[key] ?? null; }
  setItem() { throw new Error('read only'); } // new exception: LSP violation
}
```

Code written against `KeyValueStorage` (a draft autosave, a theme switcher) crashes when given this object. The fix is a separate, narrower `ReadableStorage` interface — the type then tells the truth.

**A button variant that ignores `onClick`.** A `<LinkButton>` that accepts `ButtonProps` but navigates via `href` and silently drops `onClick` breaks every caller that tracks clicks. **A list component** whose `renderItem` contract says "called once per item" but a "virtual" variant calls it only for visible rows: callers that count or collect items in `renderItem` break. Either the contract must say so, or the variant is not a substitute.

## How to check

| Question | Violation sign |
|---|---|
| Does the subtype throw where the base does not? | `throw new Error('not supported')` |
| Does it ignore an input the base honours? | dropped props, no-op methods |
| Does it require more? | "must call `init()` first" |
| Does the caller need `instanceof` checks? | `if (x instanceof Square)` in client code |

The `instanceof` check is the most telling smell: the caller no longer trusts the abstraction. LSP is what makes OCP safe — closed code can accept new extensions only if they really substitute for the old ones. Preferring composition and small interfaces (ISP) reduces the risk, because there is less inherited behaviour to honour.

## Interview questions

- State LSP in terms of preconditions, postconditions and invariants.
- Why does the Square/Rectangle example violate LSP even though the code compiles?
- Give a frontend example of a component or service that breaks substitution.
- How does an `instanceof` check in client code hint at an LSP problem?
