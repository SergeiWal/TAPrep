## The principle

"Favor object composition over class inheritance" is one of the two core principles stated at the start of the GoF book *Design Patterns* (the other is "program to an interface, not an implementation"). Inheritance is **white-box reuse**: the subclass sees and depends on the parent's internals. Composition is **black-box reuse**: an object delegates to other objects through their public interfaces.

## Why inheritance hurts

- **Fragile base class.** A change in the parent's internals breaks subclasses that relied on them, even though the public API did not change.
- **Rigid taxonomy.** Hierarchies force one classification. A `FlyingSwimmingDuck` does not fit `Bird → FlyingBird` and `Animal → SwimmingAnimal` at the same time; JavaScript has no multiple inheritance.
- **Gorilla and banana.** Joe Armstrong's quip: you wanted a banana, but you got a gorilla holding the banana and the entire jungle. Inheriting one method drags in all state and behaviour of the parent chain.
- **Refused bequest.** Subclasses inherit methods they must disable, which usually violates LSP.

```js
class Component { render() {} }
class Modal extends Component { open() {} close() {} }
class FormModal extends Modal { validate() {} submit() {} }
class WizardFormModal extends FormModal { next() {} prev() {} }
// a confirmation dialog with steps but no form? no place for it in the tree
```

## Composition in JavaScript

**Object composition with behaviour factories:**

```js
const canFly = (state) => ({ fly: () => `${state.name} flies` });
const canSwim = (state) => ({ swim: () => `${state.name} swims` });
const canQuack = (state) => ({ quack: () => 'Quack!' });

function createDuck(name) {
  const state = { name };
  return { ...canFly(state), ...canSwim(state), ...canQuack(state) };
}
```

Each capability is independent and reusable; a penguin is `canSwim` without `canFly`, with no hierarchy to fight.

**Delegation:** keep a collaborator and forward to it.

```js
function createLoggedStorage(storage, log) {
  return {
    get: (key) => storage.get(key),
    set: (key, value) => { log(`set ${key}`); storage.set(key, value); },
  };
}
```

## Composition in React

React's documentation states that they have not found use cases where component inheritance hierarchies are recommended. Instead:

| Need | Composition tool |
|---|---|
| Generic container with arbitrary content | `children` |
| Several holes in a layout | props holding elements: `<Layout sidebar={...} main={...} />` |
| Shared stateful logic | custom hooks |
| Specialisation | a specific component rendering a generic one with preset props: `WelcomeDialog` renders `Dialog` |
| Cross-cutting behaviour | wrappers, higher-order functions, context |

```jsx
function Dialog({ title, children }) {
  return <div className="dialog"><h2>{title}</h2>{children}</div>;
}
function ConfirmDialog({ onConfirm }) {
  return <Dialog title="Are you sure?"><button onClick={onConfirm}>Yes</button></Dialog>;
}
```

## When inheritance is fine

Inheritance is reasonable for a genuine, stable "is a" relationship with a small, deliberately designed extension contract: custom `Error` subclasses (`class ValidationError extends Error`), Web Components extending `HTMLElement` (the platform requires it), or a framework base class designed for extension. The rule is "favor", not "never": choose composition by default and inheritance only when the subtype truly honours the whole contract.

## Interview questions

- What are white-box and black-box reuse?
- Explain the fragile base class problem with an example.
- How does React recommend reusing behaviour and layout instead of inheritance?
- When is inheritance still a reasonable choice in JavaScript?
