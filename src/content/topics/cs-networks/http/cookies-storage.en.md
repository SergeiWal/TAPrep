## Cookies

HTTP is stateless. **Cookies** (RFC 6265, updated by the 6265bis draft) add state: the server sets a small name–value pair with `Set-Cookie`, the browser stores it and sends it back in the `Cookie` header on later matching requests.

```http
HTTP/1.1 200 OK
Set-Cookie: session=8f2a…; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=86400
Set-Cookie: theme=dark; Path=/; Max-Age=31536000

GET /account HTTP/1.1
Cookie: session=8f2a…; theme=dark
```

Each `Set-Cookie` header sets **one** cookie; attributes control where it goes and who can read it.

| Attribute | Effect |
|---|---|
| `Expires=<date>` / `Max-Age=<s>` | persistent cookie; `Max-Age` wins if both are present; `Max-Age=0` deletes. Without either it is a **session cookie** |
| `Domain=example.com` | sent to that domain **and its subdomains**. Without `Domain`, host-only: just the exact host that set it |
| `Path=/app` | sent only for URLs under that path (not a security boundary) |
| `Secure` | sent only over HTTPS |
| `HttpOnly` | not readable by JavaScript (`document.cookie`): limits theft through XSS |
| `SameSite=Strict / Lax / None` | whether it is sent on cross-site requests (CSRF protection); `None` requires `Secure` |
| `Partitioned` | CHIPS: a third-party cookie stored separately per top-level site |

Prefixes harden cookies: a `__Secure-` cookie must have `Secure`; a `__Host-` cookie must have `Secure`, `Path=/` and **no** `Domain`, so a subdomain cannot overwrite it.

**SameSite** in one paragraph: `Strict` never sends the cookie on requests initiated from another site, even when following a link; `Lax` sends it on top-level navigations with safe methods (clicking a link) but not on cross-site subresource requests or POSTs; `None` always sends it (and needs `Secure`). Chrome treats a cookie without `SameSite` as `Lax`. "Site" means scheme plus registrable domain: `app.example.com` and `api.example.com` are the **same site** but different **origins**. CSRF itself is covered in the web security section.

Limits: browsers guarantee at least about 4 KB per cookie and dozens per domain. Every matching request carries all the cookies, including image and script requests, so large cookies cost bandwidth on every request. Third-party cookies (set by a domain other than the page's) are blocked by Safari and Firefox by default and restricted in Chrome.

## Browser storage APIs

| | Cookies | `localStorage` | `sessionStorage` | IndexedDB | Cache API |
|---|---|---|---|---|---|
| Capacity | ~4 KB each | ~5 MB per origin | ~5 MB per origin | large (a share of disk) | large |
| Sent to the server | automatically, on every matching request | no | no | no | no |
| Lifetime | session or until expiry | until cleared | the tab's lifetime | until cleared or evicted | until cleared or evicted |
| Scope | domain + path | origin | origin **and tab** | origin | origin |
| API | string header / `document.cookie` | synchronous, strings only | synchronous, strings only | asynchronous, structured data, indexes, transactions | asynchronous, `Request` → `Response` pairs |
| Readable by JS | unless `HttpOnly` | yes | yes | yes | yes |
| Available in workers | no | no | no | yes | yes |

Notes:

- `localStorage` is **synchronous** and blocks the main thread; large reads and writes cause jank. It stores only strings, so objects go through `JSON.stringify`.
- The `storage` event fires in **other tabs** of the same origin when `localStorage` changes: a simple cross-tab sync mechanism (`BroadcastChannel` is the dedicated one).
- IndexedDB is the right place for offline data and large datasets; wrappers like `idb` make its event-based API bearable.
- The Cache API is what service workers use to build offline-first apps.
- Storage can be evicted under disk pressure; `navigator.storage.persist()` asks for persistence, and private browsing modes use temporary storage.

## Where to keep an auth token

| Option | XSS | CSRF | Notes |
|---|---|---|---|
| `HttpOnly; Secure; SameSite` cookie | script cannot read it (but can still make requests as the user while on the page) | mitigated by `SameSite` and CSRF tokens | sent automatically; best default for same-site apps |
| `localStorage` | any injected script can read and exfiltrate it | not sent automatically, so no CSRF | needs an `Authorization` header in code |
| In memory (JS variable) | readable by scripts on the page while it lives, lost on reload | none | usually combined with an `HttpOnly` refresh cookie |

No storage makes XSS harmless; it only changes what an attacker can take away. Never store secrets in any storage readable by JavaScript if you can avoid it.

## Interview questions

- What do `HttpOnly`, `Secure`, `Domain`, `Path` and `SameSite` do?
- What is the difference between same-site and same-origin? Give an example.
- `localStorage` versus `sessionStorage` versus IndexedDB: when do you use each?
- Where would you store a session token, and what are the trade-offs?
- Why can large cookies slow down a site?
