## What Suspense does

`<Suspense fallback={…}>` shows the fallback while any component inside it is not ready to render, then reveals the content when it is.

```jsx
<Suspense fallback={<Spinner />}>
  <Albums artistId={id} />
</Suspense>
```

A component "suspends" when, during render, it needs something that is not available yet: lazily loaded code, data from a Suspense-enabled source, or a promise read with `use`. React then looks for the **nearest Suspense boundary above** and renders its fallback in place of the whole boundary content.

## The mechanism: throwing a promise

Under the hood a suspending component interrupts its render by throwing (internally React uses a special exception for `use`). React catches it in the work loop, attaches a callback to the promise, and unwinds to the nearest boundary, which switches to the fallback. When the promise resolves, React retries rendering the boundary content.

```js
// conceptually, a Suspense-enabled cache
function read(key) {
  const entry = cache.get(key);
  if (entry.status === 'fulfilled') return entry.value;
  if (entry.status === 'rejected') throw entry.reason; // goes to an error boundary
  throw entry.promise;                                  // suspends
}
```

Because rendering is pure, throwing away the partial render is safe. State of components that suspended **on their first mount** is not kept: they are mounted again on retry.

## What can suspend

Only Suspense-enabled sources trigger Suspense:

- `lazy(() => import('./Page.js'))` for code splitting;
- `use(promise)` with a cached promise (React 19);
- frameworks and libraries with Suspense integration (Next.js, Relay, TanStack Query's suspense mode).

Data fetched in `useEffect` does **not** activate Suspense: the effect runs after commit, and the component renders a loading state by itself.

## Boundaries design

- Everything inside one boundary is revealed **together**: if two components suspend, the fallback stays until both are ready.
- Nested boundaries reveal content progressively, outer first.
- Boundaries should match the loading sequence designers want, not wrap every component.

```jsx
<Suspense fallback={<PageSkeleton />}>
  <Header />
  <Suspense fallback={<PostsSkeleton />}>
    <Posts />
  </Suspense>
</Suspense>
```

## Suspense and transitions

If an already visible boundary suspends again because of an update, React would normally replace content with the fallback. When the update is a **transition** (`startTransition`, `useDeferredValue`, router navigation), React instead keeps the old UI on screen and waits for the data. This avoids hiding content the user is reading. To show a fresh fallback deliberately — for example when navigating to a different profile — give the boundary content a different `key`.

## lazy

```jsx
const MarkdownPreview = lazy(() => import('./MarkdownPreview.js'));
```

`lazy` must be called at module level, not inside a component (otherwise a new component type each render resets state). The imported module must have a default export that is a component.

## Server rendering and streaming

With streaming SSR (`renderToPipeableStream`, `renderToReadableStream`) the server sends the shell with fallbacks for suspended boundaries and streams each boundary's HTML when its data is ready; on the client the parts hydrate independently (selective hydration).

| Situation | Result |
|---|---|
| First render suspends | Nearest boundary shows its fallback |
| Update in a transition suspends | Old content stays, `isPending` is `true` |
| Urgent update suspends | Fallback replaces the content |
| Promise rejects | Nearest error boundary catches the error |

## Interview questions

- How does a component tell React it is not ready to render?
- Which data sources activate Suspense, and why doesn't `useEffect` fetching?
- What happens when two components in one boundary suspend?
- Why does a transition keep the old UI instead of showing the fallback?
- Where must `lazy` be called, and why?
