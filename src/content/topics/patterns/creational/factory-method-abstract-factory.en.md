## The problem

Code that calls `new ConcreteThing()` is tied to that concrete class. When the set of types grows ("we also need SMS notifications", "and a dark theme"), every place that creates objects must change. Both factory patterns move the decision **which concrete type to create** into one place.

## Factory Method: classic OOP shape

Refactoring.guru describes Factory Method as: provide an interface for creating objects in a superclass, but let subclasses decide which class to instantiate. Participants: **Product** (interface), **Concrete Products**, **Creator** with an abstract `createProduct()` and business logic that uses the product, **Concrete Creators** overriding the factory method.

```ts
interface Notification { send(text: string): string; }
class Toast implements Notification { send(t: string) { return `toast: ${t}`; } }
class Banner implements Notification { send(t: string) { return `banner: ${t}`; } }

abstract class Notifier {
  protected abstract create(): Notification;   // the factory method
  notify(text: string) { return this.create().send(text); }  // logic using it
}
class ToastNotifier extends Notifier { create() { return new Toast(); } }
```

The key point is that the **Creator's logic** (`notify`) works with any product; subclasses only vary the creation step. That is why Factory Method is a specialisation of Template Method.

## Factory Method in JavaScript

Classes and subclasses are not needed. A factory is any function that returns an object, and the variation is a parameter or a lookup map:

```js
const notificationFactories = {
  toast: (text) => ({ kind: 'toast', text, timeout: 3000 }),
  banner: (text) => ({ kind: 'banner', text, dismissible: true }),
};

function createNotification(type, text) {
  const factory = notificationFactories[type];
  if (!factory) throw new Error(`Unknown notification type: ${type}`);
  return factory(text);
}
```

Frontend factories you already use: `document.createElement(tag)`, `React.createElement(type, props)`, `createSlice`, `createStore`, `createBrowserRouter`. Factory functions also give privacy through closures, no `this` binding problems, and no `new`.

## Abstract Factory

Abstract Factory produces **families of related objects** without specifying their concrete classes. The point is consistency: the products of one family are meant to work together.

```ts
interface UiKit { button(label: string): Button; input(placeholder: string): Input; }
class LightKit implements UiKit { /* light Button, light Input */ }
class DarkKit implements UiKit { /* dark Button, dark Input */ }

function renderLogin(kit: UiKit) {
  return [kit.input('Email'), kit.button('Sign in')];  // never mixes themes
}
```

In JavaScript an abstract factory is simply **an object of factory functions** chosen once and passed down — often through React context or DI:

```js
const kits = {
  light: { button: (label) => ({ type: 'button', label, bg: '#fff' }), input: (p) => ({ type: 'input', p, bg: '#fff' }) },
  dark:  { button: (label) => ({ type: 'button', label, bg: '#111' }), input: (p) => ({ type: 'input', p, bg: '#111' }) },
};
const kit = kits[theme];          // one decision
renderLogin(kit);                 // consistent family everywhere
```

Real examples: platform adapters (web vs React Native components), API client families (REST vs mock for tests), design systems that ship a set of themed primitives.

## Comparison

| | Factory Method | Abstract Factory |
|---|---|---|
| Creates | one product | a family of related products |
| Classic OOP | subclass overrides `create()` | object implementing several `createX()` |
| JS idiom | function or map `type → factory` | object of factories chosen once |
| Frontend example | `createNotification('toast')` | `kits[theme].button()` |
| Risk | a huge map nobody owns | adding a product type changes every family |

The main pitfall of Abstract Factory is that adding a new *product kind* (a `checkbox`) requires changing every family. Adding a new *family* is cheap. Choose it when families change more often than product kinds.

## Interview questions

- What does Factory Method let subclasses decide, and how is it related to Template Method?
- How do you express Factory Method in JavaScript without classes?
- What problem does Abstract Factory solve that a single factory does not?
- Why is adding a new product kind expensive in Abstract Factory?
