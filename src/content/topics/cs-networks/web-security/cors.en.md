## The same-origin policy

An **origin** is the triple *scheme + host + port*: `https://app.example.com:443`. The browser's **same-origin policy** lets a page freely send many kinds of requests to other origins (links, forms, `<img>`, `<script>`), but it does **not** let the page's JavaScript **read** cross-origin responses. Without it, any site you visit could call `fetch('https://mail.example.com/inbox')` with your cookies and read your mail.

| URL compared with `https://app.example.com` | Same origin? | Why |
|---|---|---|
| `https://app.example.com/other/page` | yes | path does not matter |
| `http://app.example.com` | no | scheme differs |
| `https://api.example.com` | no | host differs (same site, though) |
| `https://app.example.com:8443` | no | port differs |

**CORS** (Cross-Origin Resource Sharing, defined in the Fetch Standard) is the controlled relaxation: the **server** says, through response headers, which other origins may read its responses. The browser enforces it.

## Simple requests

A request is "simple" (no preflight) when all of these hold:

- the method is `GET`, `HEAD` or `POST`;
- the only headers set by the page are **CORS-safelisted**: `Accept`, `Accept-Language`, `Content-Language`, `Content-Type` (and a simple `Range`);
- `Content-Type`, if present, is one of `application/x-www-form-urlencoded`, `multipart/form-data`, `text/plain`.

These are exactly the requests an HTML form could already send before CORS existed, so allowing them to be *sent* creates no new risk. The browser sends the request with an `Origin` header, and only checks the response:

```http
GET /api/products HTTP/1.1
Origin: https://shop.example

HTTP/1.1 200 OK
Access-Control-Allow-Origin: https://shop.example
Vary: Origin
```

If `Access-Control-Allow-Origin` does not match, the request **still reached the server** and its side effects happened; the browser just hides the response from JavaScript. That is why CORS is not a protection for your server against CSRF.

## Preflighted requests

Anything else — `PUT`, `DELETE`, `PATCH`, `Content-Type: application/json`, an `Authorization` or `X-Request-Id` header — first triggers a **preflight**: an automatic `OPTIONS` request asking permission.

```http
OPTIONS /api/orders/42 HTTP/1.1
Origin: https://shop.example
Access-Control-Request-Method: DELETE
Access-Control-Request-Headers: authorization, content-type

HTTP/1.1 204 No Content
Access-Control-Allow-Origin: https://shop.example
Access-Control-Allow-Methods: GET, POST, DELETE
Access-Control-Allow-Headers: authorization, content-type
Access-Control-Max-Age: 600
```

Only if the preflight allows the method and headers does the browser send the actual request. `Access-Control-Max-Age` caches the permission (browsers cap it, Chrome at 2 hours), saving a round trip on each call. A JSON API called from another origin therefore pays an extra request unless the preflight is cached.

## Response headers

| Header | Meaning |
|---|---|
| `Access-Control-Allow-Origin` | `*` or exactly one origin; not a list |
| `Access-Control-Allow-Methods` | methods allowed for the actual request (preflight) |
| `Access-Control-Allow-Headers` | request headers allowed (preflight) |
| `Access-Control-Allow-Credentials: true` | the response may be read even though cookies or HTTP auth were sent |
| `Access-Control-Max-Age` | seconds to cache the preflight result |
| `Access-Control-Expose-Headers` | response headers beyond the safelisted ones that JS may read (e.g. `X-Total-Count`) |

## Credentials

By default `fetch` sends cookies only to the same origin. With `fetch(url, { credentials: 'include' })` (or `xhr.withCredentials = true`) cookies go cross-origin too, and the rules become strict:

- `Access-Control-Allow-Origin` must be the **exact origin**, not `*`;
- `Access-Control-Allow-Credentials: true` must be present;
- `*` in `Allow-Headers` or `Allow-Methods` is treated literally, not as a wildcard.

To support several origins, the server checks the `Origin` against an allow-list and echoes it back, adding **`Vary: Origin`** so a cache does not serve one origin's response to another. Reflecting any `Origin` with credentials allowed is a serious vulnerability: any site can then read the user's data.

## Common mistakes

- Treating a CORS error as a frontend bug: the fix is in the server headers (or a dev proxy).
- Thinking CORS protects the server: requests from `curl`, other servers or simple form posts are not affected. Authorisation and CSRF defences are still required.
- Forgetting to answer `OPTIONS` (frameworks that route only GET/POST return 404 on the preflight).
- Expecting to read custom headers without `Access-Control-Expose-Headers`.
- `mode: 'no-cors'` does not bypass CORS; it returns an opaque response JS cannot read.

## Interview questions

- What is an origin, and what exactly does the same-origin policy forbid?
- When does a request need a preflight? Does `Content-Type: application/json` trigger one?
- Why can't you use `Access-Control-Allow-Origin: *` with cookies?
- Does a failed CORS check mean the server did not process the request?
- What does `Vary: Origin` protect against?
