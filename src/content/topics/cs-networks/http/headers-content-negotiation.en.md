## Message structure

An HTTP/1.1 message is text: a start line, header fields, an empty line, then an optional body.

```http
GET /api/products?page=2 HTTP/1.1
Host: shop.example.com
Accept: application/json
Accept-Encoding: gzip, br
Accept-Language: ru-RU, ru;q=0.9, en;q=0.5
If-None-Match: "a1b2"

```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Content-Encoding: br
Content-Length: 1834
Cache-Control: max-age=60
ETag: "c3d4"
Vary: Accept-Encoding

{"items": [...]}
```

Lines end with CRLF (`\r\n`). Header **names are case-insensitive** (`content-type` = `Content-Type`); HTTP/2 and HTTP/3 send them lower-cased, and the Fetch API's `Headers` normalises them. A field that appears several times is equivalent to one field with the values joined by commas — **except `Set-Cookie`**, whose values can contain commas (in dates) and must be kept separate. HTTP/2 and HTTP/3 keep the same semantics but encode messages as binary frames with compressed headers, and replace the start line with pseudo-headers (`:method`, `:path`, `:status`).

## Header groups

| Group | Examples | Purpose |
|---|---|---|
| Request context | `Host`, `User-Agent`, `Referer`, `Origin` | who is asking and from where (`Host` is mandatory in HTTP/1.1) |
| Content negotiation | `Accept`, `Accept-Encoding`, `Accept-Language` | what the client can handle |
| Representation | `Content-Type`, `Content-Encoding`, `Content-Language`, `Content-Length` | describe the body |
| Caching | `Cache-Control`, `ETag`, `Last-Modified`, `Expires`, `Age`, `Vary` | freshness and validation |
| Conditional | `If-None-Match`, `If-Modified-Since`, `If-Match` | validate or guard updates |
| Auth | `Authorization`, `WWW-Authenticate`, `Cookie`, `Set-Cookie` | credentials and sessions |
| Security | `Strict-Transport-Security`, `Content-Security-Policy`, `X-Content-Type-Options` | browser-enforced policies |
| CORS | `Access-Control-Allow-Origin` and friends | cross-origin access |

Custom headers used to be prefixed `X-`; RFC 6648 deprecated the convention, so new headers just use a descriptive name. Custom request headers from the browser make a cross-origin request "non-simple" and trigger a CORS preflight.

## Content negotiation

A resource can have several **representations** (JSON or HTML, gzip or Brotli, Russian or English). With **proactive negotiation** the client lists preferences and the server picks:

- `Accept: text/html, application/xhtml+xml, application/xml;q=0.9, */*;q=0.8`
- `Accept-Encoding: gzip, deflate, br, zstd`
- `Accept-Language: ru-RU, ru;q=0.9, en;q=0.8`

Each item may carry a **quality value** `q` from 0 to 1 (default 1); `q=0` means "not acceptable". When several ranges match, the **most specific** wins: `text/html` beats `text/*`, which beats `*/*`. Among equally acceptable options the server applies its own preference. If nothing is acceptable it can answer `406 Not Acceptable`, though most servers send a default instead.

```js
// Accept: application/json;q=0.5, text/*;q=0.8, */*;q=0.1
// available: ['application/json', 'text/csv', 'image/png']
// → text/csv (0.8) > application/json (0.5) > image/png (0.1)
```

The server reports what it chose in representation headers, and must add **`Vary`** listing the request headers that influenced the choice: `Vary: Accept-Encoding` tells caches to store gzip and Brotli versions separately. Forgetting `Vary` is a classic CDN bug: one user gets a cached response compressed with an encoding their client does not support, or in another language. `Vary: Cookie` or `Vary: User-Agent` fragment the cache badly.

## Body length and framing

The receiver must know where a body ends:

- `Content-Length: 1834` gives the byte count up front;
- `Transfer-Encoding: chunked` (HTTP/1.1) sends the body in chunks, each prefixed with its size, ending with a zero-size chunk: used for streaming and server-side rendering where the total size is unknown;
- HTTP/2 and HTTP/3 use DATA frames with an end-of-stream flag, and `Transfer-Encoding` is forbidden there.

Inconsistent framing between a proxy and a backend (both `Content-Length` and `Transfer-Encoding`) is the root of **request smuggling** attacks.

`Content-Type` deserves care: send `application/json` for JSON and a correct `charset`, and add `X-Content-Type-Options: nosniff` so browsers do not "sniff" a file uploaded as an image into executable HTML or script.

## Interview questions

- Are header names case-sensitive? How are repeated headers combined, and what is the exception?
- How does the server choose a representation from `Accept: text/*;q=0.8, application/json`?
- What does `Vary` do, and what breaks without it on a CDN?
- `Content-Length` versus `Transfer-Encoding: chunked`: when is each used?
- Why should an API set `X-Content-Type-Options: nosniff`?
