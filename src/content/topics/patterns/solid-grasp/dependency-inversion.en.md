## The principle

The Dependency Inversion Principle (DIP) has two parts in Robert Martin's wording:

1. **High-level modules should not depend on low-level modules. Both should depend on abstractions.**
2. **Abstractions should not depend on details. Details should depend on abstractions.**

"High-level" means policy: the business rules of checkout, the logic of a search page. "Low-level" means mechanism: `fetch`, `localStorage`, a specific analytics SDK. Without DIP the arrow of source-code dependency points from policy to mechanism, so replacing the mechanism means editing the policy. DIP **inverts** that arrow: the policy declares the interface it needs, and the mechanism implements it.

## A violation

```js
import { track } from 'some-analytics-sdk';

export async function placeOrder(cart) {
  const res = await fetch('/api/orders', { method: 'POST', body: JSON.stringify(cart) });
  const order = await res.json();
  localStorage.removeItem('cart');
  track('order_placed', { id: order.id });
  return order;
}
```

The checkout rule — "send the cart, clear it, report the event" — is welded to three concrete technologies. You cannot test it without mocking globals, cannot reuse it in React Native (no `localStorage`) and cannot switch analytics vendors without editing checkout.

## Inverted

```js
// the policy owns the abstraction it needs
export function createPlaceOrder({ ordersApi, cartStorage, analytics }) {
  return async function placeOrder(cart) {
    const order = await ordersApi.create(cart);
    cartStorage.clear();
    analytics.track('order_placed', { id: order.id });
    return order;
  };
}

// details implement it, wired at the edge of the app
const placeOrder = createPlaceOrder({
  ordersApi: { create: (cart) => http.post('/api/orders', cart) },
  cartStorage: { clear: () => localStorage.removeItem('cart') },
  analytics: { track },
});
```

In a test you pass plain objects with `fn()` mocks. On React Native you pass a different `cartStorage`. The checkout code does not change.

## DIP, DI and IoC are different things

| Term | What it is |
|---|---|
| Dependency Inversion (DIP) | A design **principle** about the direction of dependencies: policy owns abstractions |
| Dependency Injection (DI) | A **technique**: give a module its dependencies from outside (arguments, constructor, context) |
| Inversion of Control (IoC) | A broader **idea**: a framework calls your code, not the other way round ("don't call us, we'll call you") |
| DI container | A **tool** that builds the object graph and injects dependencies automatically |

You can inject dependencies and still violate DIP — for example, inject a concrete `AxiosInstance` whose type is defined by the library. And you can follow DIP with no container at all, using plain function parameters as above.

## On the frontend

- React context is a common injection mechanism: `<ApiProvider value={api}>` and `useApi()` in components.
- Redux middleware and redux-observable epics receive dependencies (`epicMiddleware({ dependencies })`).
- Ports and adapters (hexagonal architecture) are DIP applied at the architecture level.

Do not wrap everything: depending directly on stable, ubiquitous details (`Array`, `Math`, the React API itself) is fine. Invert the dependencies that are volatile or that you need to replace in tests.

## Interview questions

- State both parts of DIP and explain what is "inverted".
- What is the difference between DIP, dependency injection and inversion of control?
- How would you make a function that uses `fetch` and `localStorage` testable without global mocks?
- Which dependencies are not worth abstracting?
