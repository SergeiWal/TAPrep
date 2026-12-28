## The pattern

Singleton ensures a class has **only one instance** and provides a **global access point** to it. Typical candidates: a configuration object, a logger, an API client with shared auth state, a WebSocket connection, a cache.

## Classic OOP shape

```ts
class ApiClient {
  private static instance: ApiClient | null = null;
  private constructor(private baseUrl: string) {}   // nobody else can call `new`

  static getInstance() {
    if (!ApiClient.instance) ApiClient.instance = new ApiClient('/api');  // lazy init
    return ApiClient.instance;
  }
  get(path: string) { return fetch(this.baseUrl + path); }
}

ApiClient.getInstance() === ApiClient.getInstance(); // true
```

Refactoring.guru notes that Singleton solves two problems at once — a single instance and global access — and therefore violates the Single Responsibility Principle. In multithreaded languages it also needs locking; JavaScript's single-threaded event loop avoids that.

## Why it is often called an anti-pattern

| Problem | Why |
|---|---|
| Hidden dependency | `ApiClient.getInstance()` inside a function is a dependency the signature does not show |
| Global mutable state | anyone can change it; order of tests starts to matter |
| Hard to test | you cannot pass a fake; you have to reset or monkey-patch the static field |
| SSR leaks | on a Node server one instance is shared by **all requests**: user A's token or cache leaks into user B's response |
| Tight coupling | callers depend on the concrete class, against DIP |

## ES modules already are singletons

A module is evaluated **once**, and every `import` receives the same live bindings from the module cache. So in JavaScript the idiomatic singleton is just a module-level value:

```js
// api.js
const client = createApiClient({ baseUrl: '/api' });
export default client;

// anywhere
import client from './api.js'; // always the same object
```

No private constructor, no `getInstance`. Patterns.dev makes the same point: because modules are singletons, the class-based Singleton is mostly unnecessary in JS — and it carries the same downsides (global state).

Caveats: two copies of a package in `node_modules` (different versions) give two "singletons"; module federation and micro-frontends can load a module twice; tests often need `jest.resetModules()` to get a fresh instance.

## Lazy singletons with closures

When creation is expensive (opening a WebSocket), create on first use:

```js
function once(factory) {
  let created = false;
  let value;
  return () => {
    if (!created) { value = factory(); created = true; }
    return value;
  };
}

export const getSocket = once(() => new WebSocket(url));
```

## Better alternatives on the frontend

- **Dependency injection**: create one instance at the app root and pass it down (function parameters, React context, a DI container with a *singleton lifetime*). You still get one instance, but dependencies are explicit and replaceable in tests.
- **Per-request instances in SSR**: create the store / query client inside the request handler (Next.js, Redux docs recommend a store per request).
- **React context** for app-wide services: `<ApiProvider client={client}>`.

The useful idea of Singleton — "exactly one instance for the app" — is a **lifetime decision**, and it belongs to the composition root, not to the class itself.

## Interview questions

- What two problems does Singleton solve, and why does that conflict with SRP?
- Why are ES modules effectively singletons, and when can a module be instantiated twice?
- Why is a module-level store dangerous with server-side rendering?
- How do you keep "one instance" but make it testable?
