## From one string to a stream

The classic React SSR API `renderToString` returns the whole page as one string. It cannot wait for data: everything must be loaded before rendering starts, and nothing is sent until the last byte is ready. Since React 18 the server APIs are **streaming**:

| API | Environment | Output |
|---|---|---|
| `renderToString` | Any | A string; does not wait for Suspense data, renders fallbacks |
| `renderToPipeableStream` | Node.js | A Node.js stream you `pipe` into the response |
| `renderToReadableStream` | Web Streams (Deno, edge runtimes, modern Node) | A promise of a `ReadableStream` |
| `prerender` / `prerenderToNodeStream` | Static generation | Waits for all data, then returns the full HTML |

## How `renderToPipeableStream` works

```js
import { renderToPipeableStream } from 'react-dom/server';

app.get('/', (req, res) => {
  const { pipe, abort } = renderToPipeableStream(<App />, {
    bootstrapScripts: ['/client.js'],
    onShellReady() {
      res.statusCode = 200;
      res.setHeader('Content-Type', 'text/html');
      pipe(res);
    },
    onShellError() {
      res.statusCode = 500;
      res.end('<h1>Something went wrong</h1>');
    },
    onError(error) {
      console.error(error);
    },
  });
  setTimeout(abort, 10_000);
});
```

The **shell** is everything outside of any `<Suspense>` boundary, with the fallbacks of the boundaries in place. When the shell is ready, `onShellReady` fires and the response starts. Each suspended boundary continues rendering on the server; when it resolves, React writes its HTML at the end of the stream inside a hidden element, together with a tiny inline script that moves the content into the place of the fallback. The page fills in without waiting for JavaScript bundles.

`onAllReady` fires when everything has rendered. Use it instead of `onShellReady` for crawlers and static generation, where you want the complete HTML in one go.

## Status codes and errors

Once the shell is sent, the status code and headers are already on the wire. That is why the status is decided in `onShellReady`/`onShellError`. An error inside a Suspense boundary after the shell does not break the response: React streams the fallback for that boundary and retries rendering it on the client. An error in the shell itself means there is nothing to show, so you send an error page.

`abort()` stops waiting: unresolved boundaries keep their fallbacks and will be rendered on the client.

## What the browser receives

Simplified, a streamed response looks like this:

```html
<main>
  <h1>Product</h1>
  <!--$?--><template id="B:0"></template><p>Loading reviews…</p><!--/$-->
</main>
<!-- …later in the same response… -->
<div hidden id="S:0"><ul><li>Great!</li></ul></div>
<script>$RC("B:0", "S:0")</script>
```

The exact markers are React internals and change between versions; the idea is stable: a placeholder, late content, and an inline swap script.

## Streaming in Next.js

The App Router streams by default. Two tools define the chunks:

- `loading.tsx` in a route segment wraps the segment page in a `<Suspense>` boundary with that file as the fallback;
- an explicit `<Suspense>` around a slow async Server Component streams only that component.

```tsx
export default function Page() {
  return (
    <>
      <ProductInfo />
      <Suspense fallback={<ReviewsSkeleton />}>
        <Reviews />  {/* async, slow API */}
      </Suspense>
    </>
  );
}
```

Streaming requires that nothing in between buffers the response. A reverse proxy such as nginx buffers responses by default, so the self-hosting guide of Next.js recommends turning buffering off, for example with the `X-Accel-Buffering: no` header; other proxies and CDNs need their own configuration.

## Trade-offs

| Benefit | Cost |
|---|---|
| TTFB does not depend on the slowest query | Status and headers are fixed after the shell |
| The user sees layout and fallbacks early | Fallbacks can cause layout shifts (CLS) if sized badly |
| Parts hydrate independently | Buffering proxies silently disable streaming |

## Interview questions

- What is the shell in streaming SSR, and when does `onShellReady` fire?
- Why can you not change the HTTP status after the shell is sent?
- What happens when a component inside a Suspense boundary throws on the server?
- When would you wait for `onAllReady` instead of `onShellReady`?
- How do `loading.tsx` and `<Suspense>` relate in the App Router?
