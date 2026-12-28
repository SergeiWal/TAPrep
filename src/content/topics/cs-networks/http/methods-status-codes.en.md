## Request methods and their properties

HTTP semantics (RFC 9110) define methods by what they **mean**, not by how a server implements them. Three properties matter in practice:

- **Safe**: the client does not request a state change. Crawlers, prefetchers and caches may send safe requests freely.
- **Idempotent**: sending the request once or ten times has the same intended effect on the server. Clients and proxies may automatically **retry** idempotent requests after a network failure.
- **Cacheable**: a response may be stored and reused.

| Method | Meaning | Safe | Idempotent | Cacheable | Body |
|---|---|---|---|---|---|
| `GET` | read a representation | yes | yes | yes | not expected |
| `HEAD` | like GET, headers only | yes | yes | yes | no |
| `OPTIONS` | capabilities, CORS preflight | yes | yes | no | rare |
| `POST` | process the enclosed data (create, action) | no | **no** | rarely | yes |
| `PUT` | replace the resource at this URL with this body | no | yes | no | yes |
| `PATCH` | apply a partial modification | no | not guaranteed | no | yes |
| `DELETE` | remove the resource | no | yes | no | rare |

Idempotency is about the **effect**, not the response. `DELETE /items/7` returns `204` the first time and `404` the second, but the state is the same: item 7 is gone. `PUT` replaces the whole resource, so repeating it changes nothing; `PATCH` with `{"op": "increment"}` is not idempotent, while a PATCH that sets fields to fixed values happens to be.

**POST is not idempotent**, so a network error on "Pay" leaves the client unsure whether to retry. The standard fix is an **idempotency key**: the client sends a unique `Idempotency-Key` header, the server stores the result under it and returns the same result for a repeated key instead of charging twice. Stripe-style APIs work this way.

A safe method must not change state on the server side either: a `GET /logout` or `GET /delete?id=7` link can be triggered by prefetching, crawlers or an `<img>` tag on another site.

## Status codes

The first digit gives the class:

| Class | Meaning |
|---|---|
| 1xx | informational (`100 Continue`, `101 Switching Protocols` for WebSocket, `103 Early Hints`) |
| 2xx | success |
| 3xx | redirection or "use your cached copy" |
| 4xx | client error: the request is wrong; repeating it unchanged will not help |
| 5xx | server error: the request may be fine; retrying later can help |

The codes that come up in interviews:

| Code | Meaning and usage |
|---|---|
| `200 OK` | success with a body |
| `201 Created` | a resource was created; `Location` points to it |
| `204 No Content` | success, no body (DELETE, PUT, form autosave) |
| `206 Partial Content` | a `Range` request: video seeking, resumable downloads |
| `301 Moved Permanently` / `308 Permanent Redirect` | permanent; 308 keeps the method and body, 301 lets clients turn POST into GET |
| `302 Found` / `307 Temporary Redirect` | temporary; 307 keeps the method, 302 historically does not |
| `303 See Other` | "go GET this other URL": the Post/Redirect/Get pattern after a form submit |
| `304 Not Modified` | conditional request: your cached copy is still valid |
| `400 Bad Request` | malformed syntax |
| `401 Unauthorized` | **not authenticated**: credentials missing or invalid (comes with `WWW-Authenticate`) |
| `403 Forbidden` | authenticated (or not), but **not allowed** |
| `404 Not Found` | no such resource (also used to hide existence from unauthorised users) |
| `405 Method Not Allowed` | method not supported; `Allow` lists the supported ones |
| `409 Conflict` | conflicts with the current state (duplicate, version conflict) |
| `412 Precondition Failed` | `If-Match`/`If-Unmodified-Since` failed: optimistic locking |
| `415 Unsupported Media Type` | wrong `Content-Type` |
| `422 Unprocessable Content` | well-formed but semantically invalid (validation errors) |
| `429 Too Many Requests` | rate limited; `Retry-After` says when to come back |
| `500 Internal Server Error` | unexpected failure |
| `502 Bad Gateway` | a proxy got an invalid response from upstream |
| `503 Service Unavailable` | overloaded or in maintenance; may include `Retry-After` |
| `504 Gateway Timeout` | a proxy timed out waiting for upstream |

## Retry rules

Retrying is safe only when it cannot duplicate an effect:

- retry **idempotent** methods, or non-idempotent ones carrying an idempotency key;
- retry on network errors, `408`, `429`, `502`, `503`, `504`; respect `Retry-After`;
- do not retry other 4xx: the request itself is wrong;
- use exponential backoff with jitter so thousands of clients do not retry in lockstep.

`fetch` resolves its promise for **any** HTTP status, including 404 and 500; only network failures (and CORS failures) reject. Check `response.ok` (status 200–299).

## Interview questions

- What is the difference between safe and idempotent? Is `DELETE` idempotent if the second call returns 404?
- `PUT` versus `PATCH` versus `POST`: when do you use each?
- How do you make a payment `POST` safe to retry?
- `401` versus `403`; `301` versus `308`; when is `303` used?
- Which errors should a client retry automatically, and how?
