## Two server runtimes

Next.js has historically offered two runtimes for server code:

| | Node.js runtime | Edge runtime |
|---|---|---|
| Engine | Full Node.js | V8 isolates with a subset of Web APIs |
| APIs | All Node.js modules: `fs`, `net`, `crypto`, native addons | `fetch`, `Request`, `Response`, `URL`, Web Crypto, streams; no `fs`, no native modules |
| npm compatibility | Everything | Only packages that avoid Node.js APIs |
| Cold start | Slower (a process or container) | Very fast (a lightweight isolate) |
| Location | Your server or a regional serverless function | Often on CDN points of presence close to the user |
| Limits | Memory and time of the host | Strict limits on code size, CPU time and memory |

The Edge runtime was attractive for small, latency-sensitive logic: geolocation redirects, A/B test bucketing, auth cookie checks. Its limits made it awkward for anything that talks to a database with a TCP driver or needs Node.js libraries.

## How the picture changed

The history matters in interviews, because many answers on the internet are out of date:

| Version | Change |
|---|---|
| Next.js 12–15.1 | Middleware runs only on the Edge runtime |
| Next.js 15.2 | Middleware can use the Node.js runtime (experimental) |
| Next.js 15.5 | Node.js runtime for Middleware is stable |
| Next.js 16.0 | `middleware` renamed to `proxy`; Proxy always runs on Node.js, `runtime` cannot be configured there |
| Next.js 16 docs (16.5) | `export const runtime = 'edge'` in pages, layouts and route handlers is marked **deprecated**; Cache Components do not support the `runtime` option at all |

So for new code in Next.js 16 the answer is simple: server code runs on Node.js, and you do not export `runtime`. The deprecated `middleware.ts` still allows the Edge runtime for teams that depend on it.

## Choosing the runtime for logic in front of the app

When people asked "edge or node?", they were really asking about **where** code runs and **how fast it starts**. Those concerns remain, but they are addressed differently now:

- static content and the static shell of Partial Prerendering are served from the CDN without running any server code;
- redirects and rewrites that do not depend on the request can live in `next.config.js` (`redirects`, `rewrites`) and be applied by the platform;
- request-dependent logic goes to Proxy on Node.js, which can use any library — including a database client to validate a session.

## Practical consequences of Node.js-only server code

- Libraries that use `fs`, `net` or native modules work in Proxy and route handlers.
- Code must not assume an isolate per request: module-level state is shared between requests on the same instance. Never store per-user data in module variables.
- Long-running work after the response uses `after()` (Next.js) or `event.waitUntil()` in Proxy; both are best-effort, so durable jobs need a queue.

## Web APIs everywhere

Even on Node.js, Next.js server APIs are built on Web standards: route handlers receive `Request` and return `Response`, Proxy uses `NextRequest`/`NextResponse`, and streaming uses `ReadableStream`. Code written against these APIs is portable between platforms; code that reaches for Node.js-specific objects (`req`, `res` of `http`) is not.

## Interview questions

- What are the differences between the Edge and Node.js runtimes?
- Which runtime does Proxy use in Next.js 16, and can you change it?
- Why was the Edge runtime used for middleware in earlier versions?
- What is the status of `runtime = 'edge'` in current Next.js?
- Why is module-level state dangerous in server code?
