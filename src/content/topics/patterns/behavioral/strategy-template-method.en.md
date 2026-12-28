## Strategy

Strategy defines a family of algorithms, puts each into a separate object, and makes them interchangeable. The **context** holds a reference to a strategy and delegates the varying work to it instead of branching.

```ts
interface ShippingStrategy { cost(weightKg: number): number; }
class Courier implements ShippingStrategy { cost(w: number) { return 5 + w * 2; } }
class Pickup implements ShippingStrategy { cost() { return 0; } }

class Checkout {
  constructor(private shipping: ShippingStrategy) {}
  setShipping(s: ShippingStrategy) { this.shipping = s; }   // swap at runtime
  total(subtotal: number, weight: number) { return subtotal + this.shipping.cost(weight); }
}
```

## Strategy in JavaScript: functions

In a language with first-class functions, **a strategy is a function**. Most of the time you do not need the interface or the classes:

```js
const comparators = {
  priceAsc: (a, b) => a.price - b.price,
  priceDesc: (a, b) => b.price - a.price,
  newest: (a, b) => b.createdAt - a.createdAt,
  name: (a, b) => a.name.localeCompare(b.name),
};

function sortProducts(products, strategyName) {
  const compare = comparators[strategyName];
  if (!compare) throw new Error(`Unknown sort: ${strategyName}`);
  return [...products].sort(compare); // do not mutate the input
}
```

`Array.prototype.sort(compareFn)` itself is Strategy: the sorting algorithm is fixed, the comparison is injected. Other frontend strategies: validation rules in form libraries, `select` in React Query, retry policies (`retryDelay: (attempt) => …`), formatters passed to chart axes, `renderItem` props. A map of strategies replaces `switch` and is the usual way to satisfy the Open/Closed Principle.

## Template Method

Template Method defines the **skeleton of an algorithm** in a base class and lets subclasses override specific steps without changing the structure. Steps are abstract (must be implemented), have defaults, or are optional **hooks**.

```ts
abstract class DataExporter {
  export(rows: Row[]) {                 // the template: fixed order
    const data = this.filter(rows);
    const text = this.format(data);
    return this.header() + text;
  }
  protected filter(rows: Row[]) { return rows; }   // hook with default
  protected header() { return ''; }                // hook
  protected abstract format(rows: Row[]): string;  // required step
}
class CsvExporter extends DataExporter {
  format(rows: Row[]) { return rows.map((r) => Object.values(r).join(',')).join('\n'); }
  header() { return 'id,name\n'; }
}
```

React class lifecycles were a template method: React owned the algorithm (mount → render → commit → `componentDidMount`), you filled in steps.

## Template Method in JavaScript: a higher-order function

Instead of inheritance, pass the steps as functions to a function that owns the skeleton:

```js
const createExporter = ({ format, filter = (rows) => rows, header = () => '' }) =>
  (rows) => header() + format(filter(rows));

const exportCsv = createExporter({
  header: () => 'id,name\n',
  format: (rows) => rows.map((r) => `${r.id},${r.name}`).join('\n'),
});
```

This is Template Method implemented with Strategy-style parameters — a direct application of "composition over inheritance".

## Comparison

| | Strategy | Template Method |
|---|---|---|
| Varies | the whole algorithm | some steps of a fixed algorithm |
| Mechanism (OOP) | composition: context holds a strategy | inheritance: subclass overrides steps |
| Switch at runtime | yes | no, fixed per subclass |
| JS idiom | pass a function / map of functions | higher-order function taking step functions |
| Frontend example | `sort(compareFn)`, validation rules | `createExporter({ format })`, a data-fetching hook taking `select` and `onError` |

## Interview questions

- What is the JavaScript-idiomatic form of Strategy?
- How does a map of strategies replace a `switch` and support OCP?
- What is a hook in Template Method, and how do you implement the pattern without inheritance?
- Strategy vs Template Method: what varies and how is it bound?
