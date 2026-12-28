## Build and run

```bash
next build   # Turbopack by default since Next.js 16 (opt out with --webpack)
next start   # a Node.js server for the production build
```

`next build` compiles the app, prerenders static routes and static shells, and writes the result to `.next`. Since Next.js 16 `next dev` writes to `.next/dev`, so development and production builds can run side by side. Next.js 16 requires Node.js 20.9 or newer.

## Deployment targets

| Target | What works | What does not |
|---|---|---|
| Node.js server (`next start`) | Everything: SSR, streaming, ISR, Cache Components, Server Actions, Proxy, image optimization | — |
| Docker container | Everything; usually built with `output: 'standalone'` | — |
| Static export (`output: 'export'`) | Static pages, client-side navigation, Client Components | Request-time rendering, ISR, Server Actions, Proxy, cookies, default image optimization |
| Platform adapters | Depends on the platform; the Build Adapters API (`adapterPath`, stable since 16.2) lets platforms hook into the build | — |

## `output: 'standalone'`

```js
// next.config.js
module.exports = { output: 'standalone' };
```

The build traces which files the server needs and writes `.next/standalone` with a minimal `server.js` and only the required `node_modules`. Copy `public` and `.next/static` next to it (or serve them from a CDN). A typical Dockerfile has a build stage with full dependencies and a small runtime stage that runs `node server.js`.

## Self-hosting checklist

**Caching and ISR across instances.** By default each instance keeps its cache in memory and on its local disk. With several instances behind a load balancer, one instance can serve fresh data while another serves stale data, and `revalidateTag` reaches only the instance that handled the call. Configure a shared cache handler (`cacheHandler` for ISR and the previous model, `cacheHandlers` for `use cache: remote`) backed by Redis or similar, and coordinate tag invalidation.

**Version skew.** During a rolling deploy, a browser with the old client may request assets or Server Actions from the new server. Set `deploymentId` so Next.js can detect skew and force a hard navigation, and keep old static assets available for a while.

**Server Action encryption key.** Closed-over values of Server Actions are encrypted with a key generated per build. Multiple instances built separately need the same `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY`.

**Streaming through a proxy.** Disable response buffering in nginx or other proxies (for example with `X-Accel-Buffering: no`), or streamed pages arrive all at once.

**Images.** The optimizer runs on the server and caches results on disk; with many instances use a shared cache or a dedicated image CDN via a custom `loader`.

**Environment variables.** `NEXT_PUBLIC_*` values are inlined at build time, so one image cannot be promoted between environments with different public values. Read runtime configuration on the server instead.

**Background work.** `after()` runs code after the response is sent. It is best-effort and ends with the process; durable jobs need a queue.

## Observability

- `instrumentation.ts` with a `register` function runs once at server start: set up OpenTelemetry or error reporting there; `onRequestError` reports server errors.
- `instrumentation-client.ts` runs in the browser before the app becomes interactive, for client monitoring.

## Interview questions

- What does `output: 'standalone'` produce, and what must you copy next to it?
- Which features are unavailable with `output: 'export'`?
- Why does ISR need a shared cache when you run several instances?
- What is version skew, and how does Next.js help with it?
- Why can a Docker image not be reused across environments with different `NEXT_PUBLIC_` values?
