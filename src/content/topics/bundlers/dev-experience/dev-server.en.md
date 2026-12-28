## What the dev server does

In development nobody wants to run a full build and refresh the page by hand. The **dev server** combines four things:

1. the compiler in **watch mode**: it keeps the module graph in memory and rebuilds only what changed;
2. an HTTP server that serves the build output **from memory** (through `webpack-dev-middleware`), never writing to disk;
3. a WebSocket channel to the page, announcing every new build;
4. a small client script injected into the bundle, which either reloads the page (**live reload**) or applies the change in place (**Hot Module Replacement**).

Webpack uses `webpack-dev-server`; Rspack uses `@rspack/dev-server`, built on it with the same options. In Rspack 2, `@rspack/cli` no longer depends on the dev server — install `@rspack/dev-server` explicitly to use `rspack dev`. Rsbuild, the higher-level tool of the Rspack ecosystem, ships its own server with similar features.

## Typical configuration

```js
export default {
  devServer: {
    port: 3000,
    hot: true,
    historyApiFallback: true,
    proxy: [{ context: ['/api'], target: 'http://localhost:8080', changeOrigin: true }],
    static: { directory: 'public' },
    client: { overlay: { errors: true, warnings: false } },
    headers: { 'Cross-Origin-Opener-Policy': 'same-origin' },
  },
};
```

| Option | Why you need it |
|---|---|
| `hot` | enable HMR; when an update cannot be applied, the client falls back to a full reload (`liveReload`) |
| `historyApiFallback` | a single-page app with client-side routing: `/settings/profile` has no file, so serve `index.html` instead of 404 |
| `proxy` | forward `/api` to the backend: same origin for the browser, no CORS setup in development |
| `static` | serve files that are not part of the build (`public/`) |
| `client.overlay` | show compile errors as a full-screen overlay in the page |
| `server: 'https'` | test features that need a secure context |

In webpack-dev-server 5 `proxy` is an array of rules; the object form of version 4 was removed. `changeOrigin: true` rewrites the `Host` header of the proxied request to the target's host, which backends behind virtual hosting or a gateway usually require.

## How a request is answered

For each request the server checks, roughly in this order:

1. proxy rules — matching paths go to the backend;
2. the in-memory build output — `main.js`, chunks, hot update files;
3. static directories;
4. the history fallback — a `GET` request that looks like a page (accepts HTML, no file extension) gets `index.html`;
5. otherwise 404.

A common bug is a fallback that swallows a missing chunk: the browser requests `/chunks/481.js`, gets `index.html` with status 200, and fails with "Unexpected token '<'". Requests with a file extension should not fall back.

## Watching files

The watcher listens for filesystem events. Two settings matter in practice:

- `watchOptions.ignored: /node_modules/` reduces the number of watched files and CPU use;
- `watchOptions.poll: 1000` is needed when events do not arrive — for example, sources mounted into a Docker container or a network drive.

Editors that write through a temporary file and rename it can trigger two rebuilds; `aggregateTimeout` (default 20 ms in webpack) batches changes that arrive together.

## Making dev builds fast

- A cheap `devtool` (`eval-cheap-module-source-map` or the Rspack 2 default `cheap-module-source-map`).
- **Lazy compilation**: compile async chunks and entries only when the browser asks for them (`lazyCompilation` in Rspack 2, on by default for dynamic imports in web apps since Rspack 1.7; `experiments.lazyCompilation` in webpack).
- No minification, no `contenthash`, `moduleIds: 'named'` — the development defaults.
- The memory cache stays warm as long as the server runs; restarting it costs a cold build unless a persistent cache is enabled.

## Dev server versus production server

The dev server is not a production server: it holds the build in memory, injects the client, runs without compression tuning or security hardening. In production, built files are served by a CDN or a web server like nginx, with the caching headers from the long-term caching article.

## Interview questions

- What are the parts of the dev server, and why is the output kept in memory?
- What does `historyApiFallback` solve, and how can it break chunk loading?
- Why use `proxy` in development, and what does `changeOrigin` change?
- What is the difference between live reload and Hot Module Replacement?
