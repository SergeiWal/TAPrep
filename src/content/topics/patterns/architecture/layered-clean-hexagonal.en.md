## Layered architecture

The oldest structuring idea splits code into horizontal layers with a fixed dependency direction. Martin Fowler's "Presentation Domain Data Layering" names the three classic ones:

- **Presentation** — UI, input handling, formatting;
- **Domain** — business rules: what an order is, when it can be cancelled;
- **Data** — persistence and communication: HTTP, storage, caches.

Each layer depends only on the layer below. In a **strict** variant a layer may call only the next one; in a **relaxed** variant it may skip layers. The benefit is that you can change the UI without touching rules, and swap the API client without touching the UI. The weakness: the domain still depends on the data layer, so business rules import HTTP and storage details.

## Clean Architecture

Robert Martin's Clean Architecture (2012) draws concentric circles: **Entities** (enterprise rules) in the centre, **Use Cases** (application rules) around them, **Interface Adapters** (controllers, presenters, gateways), and **Frameworks & Drivers** (UI framework, DB, web) on the outside. Its one rule is the **Dependency Rule**: *source code dependencies can only point inwards*. Nothing in an inner circle knows the name of anything in an outer one.

The trick that makes this possible is DIP: a use case that needs data declares an interface (a gateway) and the outer layer implements it.

## Hexagonal architecture (ports and adapters)

Alistair Cockburn's hexagonal architecture says the same thing with different vocabulary. The application core sits inside a hexagon and talks to the world only through **ports** — interfaces defined by the core. **Adapters** plug into ports:

- **driving (primary) adapters** call the application: UI, CLI, tests, a message consumer;
- **driven (secondary) adapters** are called by the application: HTTP client, database, payment gateway, clock.

```ts
// port, owned by the core
interface OrdersRepository { save(order: Order): Promise<void>; }
interface Clock { now(): number; }

// use case: depends only on ports
export const createPlaceOrder = ({ orders, clock }: { orders: OrdersRepository; clock: Clock }) =>
  async (items: Item[]) => {
    const order = { id: crypto.randomUUID(), items, createdAt: clock.now() };
    await orders.save(order);
    return order;
  };

// driven adapters
const httpOrders: OrdersRepository = { save: (o) => api.post('/orders', o) };
const memoryOrders = (): OrdersRepository & { all: Order[] } => {
  const all: Order[] = [];
  return { all, save: async (o) => { all.push(o); } };
};
```

Tests use the in-memory adapter; production uses HTTP. The use case never changes.

## Mapping to a frontend

| Layer / ring | Frontend example |
|---|---|
| Entities / domain | pure functions and types: `canCancel(order)`, price calculation |
| Use cases | hooks or services orchestrating a scenario: `usePlaceOrder`, an epic, a thunk |
| Adapters | API clients, DTO mappers, `localStorage` wrappers, presenters/selectors |
| Frameworks & drivers | React, the router, the browser, `fetch` |

React components are a driving adapter: they translate clicks into use-case calls and use-case results into JSX.

## Comparison

| | Layered | Clean | Hexagonal |
|---|---|---|---|
| Shape | horizontal stack | concentric circles | core + ports + adapters |
| Domain depends on data? | yes (downwards) | no (dependency rule) | no (ports) |
| Key mechanism | layer order | dependency inversion | ports owned by the core |
| Cost | lowest | more interfaces and mapping | same as Clean |

For a small frontend, full Clean Architecture is often overkill: interfaces and mappers for every call cost more than they save. Keep the **idea** — business rules pure and independent from React and HTTP — and add ports where you really need substitution (tests, multiple backends, SSR vs client).

## Interview questions

- What is the Dependency Rule in Clean Architecture, and how does DIP make it possible?
- Explain ports, driving adapters and driven adapters with a frontend example.
- What is the main weakness of a classic layered architecture?
- When is Clean or Hexagonal architecture overkill for a frontend app?
