## Three related terms

- **Inversion of Control (IoC)** — a broad idea: the framework calls your code. React calls your components, the router calls your loaders, a test runner calls your tests.
- **Dependency Inversion (DIP)** — a principle: high-level policy owns the abstractions it depends on (see the SOLID section).
- **Dependency Injection (DI)** — a technique, one specific form of IoC: a module **receives** its dependencies from outside instead of creating or importing them. Martin Fowler named it in 2004 to distinguish it from the vaguer "IoC container" label.

## Forms of injection

```js
// constructor injection (classes)
class OrderService {
  constructor(api, logger) { this.api = api; this.logger = logger; }
}

// function / factory injection (closures) — the usual JS form
const createOrderService = ({ api, logger }) => ({
  async place(order) { logger.info('placing'); return api.post('/orders', order); },
});

// parameter injection per call
const placeOrder = (order, { api }) => api.post('/orders', order);
```

The **composition root** — one place near the app entry — creates real implementations and wires everything:

```js
const logger = createConsoleLogger();
const api = createHttpClient({ baseUrl: '/api', logger });
const orders = createOrderService({ api, logger });
```

In tests you wire fakes instead. No module needs to know which implementation it got.

## Service locator: the weaker alternative

A service locator is a global registry that code **asks** for dependencies: `const api = locator.get('api')`. It decouples from concrete classes, but the dependency is hidden inside the function body — the signature does not show it, tests must configure global state, and missing registrations fail at runtime far from the cause. Fowler compares both and prefers injection for application code because dependencies stay explicit.

## DI containers and lifetimes

In large apps manual wiring becomes tedious; a **DI container** registers factories and resolves the graph automatically. Each registration has a **lifetime**:

| Lifetime | Instance per | Example |
|---|---|---|
| **Singleton** | container (app) | config, logger, HTTP client |
| **Scoped** | scope (request, page, test) | per-request store in SSR, per-user session cache |
| **Transient** | every `resolve` | stateless helpers, view models |

```js
container.register('logger', () => createLogger(), { lifetime: 'singleton' });
container.register('api', (resolve) => createHttpClient({ logger: resolve('logger') }), { lifetime: 'singleton' });
container.register('cart', () => createCart(), { lifetime: 'scoped' });

const scope = container.createScope();   // e.g. one per SSR request
scope.resolve('cart') === scope.resolve('cart'); // true within the scope
```

A classic bug: a singleton that captures a scoped dependency ("captive dependency") — the singleton keeps the first request's object forever.

Angular has a built-in hierarchical injector (`providedIn: 'root'`, component-level providers); InversifyJS and tsyringe bring containers to TypeScript using decorators and `reflect-metadata`.

## DI in React

React has no container, but **context is a DI mechanism**: a provider near the root injects an implementation, and components resolve it with a hook.

```jsx
const ApiContext = createContext(null);
export const useApi = () => useContext(ApiContext);

// composition root
<ApiContext.Provider value={createHttpClient()}><App /></ApiContext.Provider>
// tests
<ApiContext.Provider value={fakeApi}><OrdersPage /></ApiContext.Provider>
```

Other injection points: props, redux-observable `dependencies`, the `extraArgument` of redux-thunk, and React Query's `QueryClientProvider`.

## When not to bother

Do not inject what never varies (pure helpers, `Math`), and do not build a container for a small app — function parameters and a composition root are enough. Inject what is volatile or must be faked: network, storage, time, randomness, analytics.

## Interview questions

- What is the difference between IoC, DIP and DI?
- Why is a service locator considered weaker than constructor/function injection?
- Explain singleton, scoped and transient lifetimes. What is a captive dependency?
- How does React context work as dependency injection?
