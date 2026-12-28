## Two different "prototypes"

In JavaScript the word means two things that are easy to confuse in an interview:

- the **GoF Prototype pattern**: create new objects by **copying an existing object** (the prototype) instead of building them from scratch with a class;
- **prototypal inheritance**: every JS object has an internal `[[Prototype]]` link, and property lookups that miss on the object continue up that chain.

They are related — JavaScript was designed around the idea that objects come from other objects — but the pattern is about **cloning**, the language mechanism is about **delegation**.

## Classic OOP shape

Refactoring.guru: Prototype lets you copy existing objects without making your code dependent on their classes. The **Prototype** interface declares `clone()`; each **Concrete Prototype** implements copying itself, including private fields the client cannot reach. A **Prototype Registry** can store preconfigured objects to clone.

```ts
interface Cloneable<T> { clone(): T; }

class ChartWidget implements Cloneable<ChartWidget> {
  constructor(public title: string, public series: number[], public options: { color: string }) {}
  clone() {
    return new ChartWidget(this.title, [...this.series], { ...this.options });
  }
}

const template = new ChartWidget('Revenue', [1, 2, 3], { color: 'green' });
const copy = template.clone();
copy.series.push(4);       // template.series is still [1, 2, 3]
```

The client calls `clone()` without knowing the concrete class: useful when the object was configured at runtime (a dashboard widget the user customised) and you need "duplicate this".

## Cloning in modern JavaScript

| Tool | Depth | Notes |
|---|---|---|
| `{ ...obj }`, `Object.assign({}, obj)` | shallow | nested objects are shared |
| `[...arr]`, `arr.slice()` | shallow | same for arrays |
| `structuredClone(obj)` | deep | handles `Date`, `Map`, `Set`, cycles; not functions, DOM nodes or class prototypes |
| `JSON.parse(JSON.stringify(obj))` | deep | loses `Date`, `undefined`, `Map`, functions; breaks on cycles |
| custom recursive clone | deep | full control, e.g. keep functions by reference |

**Shallow copy is the classic bug**: you "copied" a widget config, changed `copy.options.color`, and the original changed too, because both point to the same `options` object.

A deep clone with overrides — a common frontend need for "duplicate widget":

```js
function deepClone(value) {
  if (Array.isArray(value)) return value.map(deepClone);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, deepClone(v)]));
  }
  return value;
}
const duplicate = { ...deepClone(widget), id: newId(), title: widget.title + ' (copy)' };
```

## Prototypal inheritance and `Object.create`

```js
const baseButton = { size: 'm', render() { return `<button class="${this.size}">`; } };
const smallButton = Object.create(baseButton);
smallButton.size = 's';
smallButton.render();               // uses baseButton.render via the [[Prototype]] chain
Object.getPrototypeOf(smallButton) === baseButton; // true
```

`Object.create` does not copy anything: `smallButton` **delegates** to `baseButton`. Changing `baseButton.render` changes behaviour of every object linked to it. That is memory-efficient (methods live once on the prototype — exactly how classes work under the hood) but it is the opposite of a clone, which is independent.

## On the frontend

- Immutable updates are cloning: `{ ...state, user: { ...state.user, name } }` copies the path that changes and shares the rest (structural sharing).
- "Duplicate" actions in editors (Figma frames, dashboard widgets, form builder fields).
- Test fixtures: clone a base fixture and override fields per test, so tests do not leak mutations into each other.

## Interview questions

- What is the difference between the Prototype pattern and prototypal inheritance?
- Shallow vs deep copy: what goes wrong with a shallow copy of nested state?
- What can `structuredClone` not clone, and why is `JSON.parse(JSON.stringify())` risky?
- Does `Object.create(proto)` copy the prototype's properties?
