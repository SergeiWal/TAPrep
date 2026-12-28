## One question behind every strategy

Every rendering strategy answers the same question: **where and when is the HTML produced?** The browser can build it from JavaScript, a server can build it on each request, or a build step can produce it in advance. The answer decides how fast the first byte arrives (TTFB), how fast content appears (FCP, LCP), how fresh the data is and how much each request costs.

| Strategy | HTML is produced | First content | Data freshness | Server cost per request |
|---|---|---|---|---|
| CSR (client-side rendering) | In the browser after JS loads | Late: empty shell, then JS, then data | Always fresh | None (static files) |
| SSR (server-side rendering) | On the server for every request | After the server finishes rendering | Fresh per request | Full render |
| SSG (static generation) | Once, at build time | Fast: a file from the CDN | As old as the last build | None |
| ISR (incremental static regeneration) | At build time, then regenerated in the background | Fast | Bounded staleness | Occasional regeneration |
| Streaming SSR | On the server, sent in chunks | The shell arrives early, slow parts follow | Fresh per request | Full render, spread over time |

## CSR

The server returns almost empty HTML and a script. The script fetches data and renders the UI.

```html
<body>
  <div id="root"></div>
  <script src="/app.js"></script>
</body>
```

Nothing meaningful is painted until the bundle is downloaded, parsed and executed and the data request returns. Search engines and link previews see an empty page unless they execute JavaScript. CSR is still a sound choice behind a login, where SEO does not matter and the app shell is cached.

## SSR

The server renders the component tree to HTML for each request, so the browser paints content before any JavaScript runs. The page becomes interactive only after **hydration**: React loads the same components in the browser and attaches event handlers to the existing markup. SSR improves FCP and LCP but adds server work, and a slow data source delays the whole response, which raises TTFB.

## SSG and ISR

With static generation the HTML is produced once by the build and served as a file, usually from a CDN. This is the fastest and cheapest option, but the content is only as fresh as the last build.

ISR keeps the static file and refreshes it after a time window or on demand. It uses **stale-while-revalidate** semantics: the first request after the window still receives the old page immediately and triggers regeneration in the background; later requests receive the new page.

## Streaming and partial prerendering

Streaming SSR sends HTML in chunks. The server flushes the parts that are ready (layout, navigation, `<Suspense>` fallbacks) and streams the slow parts later in the same response. TTFB no longer depends on the slowest query.

Next.js 16 with Cache Components (`cacheComponents: true`) combines these ideas into **Partial Prerendering (PPR)**: at build time it renders a static shell from everything that does not depend on the request, and the request-dependent parts stream into `<Suspense>` holes at request time.

```tsx
// app/blog/page.tsx — Next.js 16, cacheComponents enabled
export default function Page() {
  return (
    <>
      <Header />                       {/* static: in the shell */}
      <Suspense fallback={<p>Loading…</p>}>
        <UserGreeting />               {/* reads cookies(): streams per request */}
      </Suspense>
    </>
  );
}
```

## How to choose

- Content is the same for everyone and changes rarely: SSG.
- Content is the same for everyone and changes often: ISR or cached data with revalidation.
- Content depends on the user or the request: SSR, preferably streamed, with a static shell where possible.
- An app behind a login with rich interactivity: CSR is acceptable; SSR still helps the first paint.

A real application mixes strategies per route, and in the App Router even per component.

## Interview questions

- Compare CSR, SSR, SSG and ISR by TTFB, LCP, freshness and server cost.
- Why can SSR make TTFB worse while making LCP better?
- What does a user see in ISR on the first request after the revalidation window?
- What problem does streaming solve that plain SSR does not?
- What is Partial Prerendering and which parts of a page end up in the static shell?
