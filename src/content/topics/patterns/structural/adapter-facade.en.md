## Two wrappers with different goals

Adapter and Facade both put an object in front of other code, so they look alike. The difference is the goal:

- **Adapter** converts the interface of an existing object into **another interface that a client already expects**.
- **Facade** gives a **simpler interface** to a complex subsystem; nobody expected that interface before — it is designed for convenience.

## Adapter: classic OOP shape

Participants on refactoring.guru: the **Client**, the **Client Interface** (Target) it works with, the **Service** (Adaptee) with an incompatible interface, and the **Adapter** that implements the target and translates calls to the service.

```ts
interface Logger { log(level: 'info' | 'error', message: string): void; }   // what our code expects

class VendorSdk { track(event: { name: string; severity: number }) { /* ... */ } } // third-party

class VendorLoggerAdapter implements Logger {
  constructor(private sdk: VendorSdk) {}
  log(level: 'info' | 'error', message: string) {
    this.sdk.track({ name: message, severity: level === 'error' ? 3 : 1 });
  }
}
```

There is also a *class adapter* variant that inherits from the adaptee; in JavaScript the object (composition) version is the norm.

## Adapter in JavaScript: mapping functions

On the frontend the most common adapter is a function that maps a backend DTO into the UI model at the boundary:

```js
// backend: { user_id, first_name, last_name, avatar: { url }, created_at: "2024-01-31T..." }
export const adaptUser = (dto) => ({
  id: String(dto.user_id),
  fullName: `${dto.first_name} ${dto.last_name}`.trim(),
  avatarUrl: dto.avatar?.url ?? null,
  createdAt: new Date(dto.created_at),
});
```

Components then depend on the UI model only. When the backend renames a field, one function changes. Other examples: wrapping a callback-based API into promises (`util.promisify`), adapting a legacy client (`getUsers(cb)`) to the port your hooks expect, or adapting `fetch` to an axios-like `{ data, status }` shape.

## Facade

A facade hides orchestration: authentication headers, retries, error normalisation, caching — behind a small API.

```js
// subsystems: httpClient, tokenStore, retry, errorMapper
export const api = {
  async get(path) {
    const token = await tokenStore.getFreshToken();
    const res = await retry(() => httpClient.request(path, { headers: { Authorization: `Bearer ${token}` } }), 3);
    if (!res.ok) throw errorMapper.fromResponse(res);
    return res.json();
  },
};

// callers see one call
const orders = await api.get('/orders');
```

Other facades you know: jQuery over the DOM, a `VideoPlayer` component over the `<video>` element, Media Source Extensions and analytics; the `firebase` SDK over several services. A facade does not forbid direct access to the subsystem — advanced users can still reach it.

## Comparison

| | Adapter | Facade | Decorator |
|---|---|---|---|
| Goal | match an expected interface | simplify a subsystem | add behaviour |
| Interface | changes to the target's | new, smaller | **same** as the wrapped object |
| Wraps | usually one object | many objects | one object |
| Frontend example | `adaptUser(dto)`, SDK → `Logger` port | `api.get()` over fetch + auth + retries | `withRetry(fetchUser)` |

Pitfalls: an adapter that grows business logic stops being an adapter; a facade that exposes every subsystem option becomes a "god facade". In hexagonal architecture, adapters are the outer ring that connects ports to the real world.

## Interview questions

- What is the difference between an Adapter and a Facade?
- Where should DTO-to-model mapping live in a frontend app, and why?
- How does a Decorator differ from an Adapter in terms of the interface?
- Give an example of a facade you have built or used.
