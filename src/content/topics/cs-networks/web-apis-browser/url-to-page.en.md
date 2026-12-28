## The classic question

"What happens when you type `shop.example.com` into the address bar and press Enter?" has no single right depth. A strong answer walks the whole path in order, names the protocols at each step, and points out where time is spent and what can be optimised. Here is the path in a modern browser.

## 1. Input and navigation start

- The browser process decides whether the input is a URL or a search query, adds a scheme and normalises it: `https://shop.example.com/`.
- **HSTS**: if the host is on the preload list or sent HSTS before, `http://` becomes `https://` before any request.
- The current page gets a `beforeunload` event; a **service worker** registered for the target scope may intercept the navigation and answer from its cache.
- The **HTTP cache** is checked for a fresh copy of the document (rare for HTML, which is usually `no-cache`).

## 2. DNS

The browser needs an IP address: browser DNS cache → OS cache and `hosts` file → recursive resolver (possibly over DNS-over-HTTPS) → root, TLD and authoritative servers if nothing is cached. The answer may be a CDN edge chosen by geography or anycast. The browser may also learn from an `HTTPS` DNS record that HTTP/3 is available.

## 3. Connection

- **TCP** three-way handshake: 1 RTT.
- **TLS 1.3** handshake: 1 RTT; SNI names the host, ALPN picks `h2`; the certificate chain is validated against the hostname.
- With **HTTP/3** the QUIC handshake combines both into 1 RTT (0-RTT on resumption).
- An existing connection to the same origin (or a coalescable one on HTTP/2) is reused, skipping all of this.

## 4. Request and response

The browser sends `GET /` with headers: `Host`, `User-Agent`, `Accept`, `Accept-Encoding`, `Accept-Language`, cookies for the site, `Sec-Fetch-*` metadata. On the way it may pass a CDN (cache hit or miss), a load balancer, a reverse proxy and finally the application server, which may render HTML on the server.

The response may be a **redirect** (`301`, `302`, `308`), which restarts the process for the new URL — each redirect costs at least one more round trip, cross-origin redirects also DNS, TCP and TLS. A `200` arrives with `Content-Type: text/html`, compression (`br`, `gzip`), caching headers, `Set-Cookie`, security headers (CSP, HSTS). A `103 Early Hints` response may arrive first so the browser can start preloading CSS while the server is still working.

## 5. Renderer and parsing

The browser hands the response to a **renderer process** (site isolation puts each site in its own process). Parsing starts as soon as the first bytes arrive — HTML is streamed:

- The **HTML parser** builds the DOM incrementally.
- The **preload scanner** runs ahead over the raw markup and starts fetching discovered resources (CSS, scripts, images, fonts) early.
- `<link rel="stylesheet">` is **render-blocking**: nothing is painted until the CSSOM is ready.
- A classic `<script>` without `async`/`defer` is **parser-blocking**: parsing stops until it is downloaded and executed, because it could call `document.write`. `defer` and `type="module"` scripts run after parsing, in order; `async` runs as soon as it loads.
- Each subresource repeats steps 2–4 for its origin, which is why third-party origins cost DNS, TCP and TLS of their own.

## 6. Rendering

Style calculation → layout → paint → composite turn the DOM and CSSOM into pixels (see the rendering pipeline article). The first meaningful pixels are **First Contentful Paint**; the largest element in the viewport defines **Largest Contentful Paint**.

## 7. Events

- `DOMContentLoaded`: the HTML is fully parsed and deferred scripts have run.
- `load`: all subresources (images, iframes, stylesheets) are loaded.
- After that, the page runs JavaScript, hydrates if it was server-rendered, fetches data and responds to input.

## Where time goes and what helps

| Phase | Cost | Optimisation |
|---|---|---|
| Redirects | 1+ RTT each | link to the final URL, avoid `http→https→www` chains |
| DNS | 0–100+ ms | fewer origins, `dns-prefetch`, long TTLs |
| TCP + TLS | 2 RTT (1 with HTTP/3) | connection reuse, `preconnect`, HTTP/3, TLS 1.3, CDN close to users |
| Server time (TTFB) | varies | caching at the CDN, streaming HTML, `103 Early Hints` |
| Download | size / bandwidth | compression, smaller HTML and critical CSS within ~14 KB |
| Render-blocking resources | blocks first paint | inline critical CSS, `defer` scripts, `preload` key fonts and images |

## Interview questions

- Walk through everything from pressing Enter to the first paint.
- Where does HSTS act, and where does a service worker get a chance to answer?
- Why does a redirect from `http://example.com` to `https://www.example.com` cost so much?
- What do the preload scanner, render-blocking CSS and parser-blocking scripts mean?
- What is the difference between `DOMContentLoaded` and `load`?
