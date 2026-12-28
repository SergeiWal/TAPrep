## The problem

Some objects need many optional parts: an HTTP request (method, headers, query, body, timeout, retries), a URL, a SQL query, a form schema. A constructor with ten parameters ("telescoping constructor") is unreadable, and creating the object in many small mutable steps leaves it half-initialised in between. Builder constructs a complex object **step by step** and hands out the result only when it is complete.

## Classic OOP shape

Refactoring.guru lists the participants: **Builder** interface declaring construction steps, **Concrete Builders** implementing them (possibly producing different representations), the **Product**, and an optional **Director** that knows the order of steps for common configurations.

```ts
class RequestBuilder {
  private method = 'GET';
  private headers: Record<string, string> = {};
  private body?: string;
  constructor(private url: string) {}

  setMethod(m: string) { this.method = m; return this; }
  header(k: string, v: string) { this.headers[k] = v; return this; }
  json(data: unknown) { this.body = JSON.stringify(data); return this.header('Content-Type', 'application/json'); }
  build() { return { url: this.url, method: this.method, headers: { ...this.headers }, body: this.body }; }
}

// Director: a named recipe
const createUserRequest = (user: unknown) =>
  new RequestBuilder('/api/users').setMethod('POST').json(user).build();
```

Returning `this` from each step gives a **fluent API**. `build()` can validate the whole object at once ("a GET request cannot have a body").

## Frontend builders you know

| Library | Builder |
|---|---|
| yup / zod | `z.string().min(3).email().optional()` |
| Knex, Kysely | `db.select('*').from('users').where('id', 1)` |
| `URL` / `URLSearchParams` | `url.searchParams.append('q', 'x')` |
| Testing | test data builders: `aUser().withRole('admin').build()` |
| RTK | `builder.addCase(...).addMatcher(...)` in `extraReducers` |

## Mutable vs immutable builders

The mutable builder above has a trap: steps change shared state, so a partially configured builder cannot be reused as a template.

```js
const base = new RequestBuilder('/api').header('Auth', token);
const a = base.setMethod('POST').build();
const b = base.build();  // also POST — base was mutated
```

An **immutable builder** returns a new builder from every step, so any prefix can be branched safely. This is how zod schemas work: `z.string().min(3)` does not modify `z.string()`.

```js
function urlBuilder(base, parts = [], query = []) {
  return {
    path: (segment) => urlBuilder(base, [...parts, segment], query),
    query: (key, value) => urlBuilder(base, parts, [...query, [key, value]]),
    build() {
      const path = parts.map(encodeURIComponent).join('/');
      const qs = query.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&');
      return base + (path ? '/' + path : '') + (qs ? '?' + qs : '');
    },
  };
}

const api = urlBuilder('https://x.dev').path('api');
api.path('users').query('page', 2).build(); // https://x.dev/api/users?page=2
api.path('posts').build();                  // https://x.dev/api/posts — api is untouched
```

## The functional alternative

In JavaScript an **options object with defaults** often replaces a builder entirely:

```js
function createRequest({ url, method = 'GET', headers = {}, body, timeout = 5000 }) {
  return { url, method, headers, body, timeout };
}
```

Named fields solve the readability problem of a long parameter list. Prefer a builder when construction has **order, validation across steps, or reusable partial configurations**; prefer an options object when it is just "many optional fields". A pipeline of transforms (`pipe(withAuth, withJson(data))(baseRequest)`) is the FP version of a director.

## Interview questions

- What problem does Builder solve compared to a constructor with many parameters?
- What is the role of the Director?
- Why can a mutable fluent builder be dangerous to reuse, and how does an immutable one fix it?
- When is an options object with defaults a better choice than a builder?
