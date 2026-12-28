## The problem with all-or-nothing hydration

Before React 18, SSR worked as a chain of waterfalls: fetch **all** data on the server, render **all** HTML, load **all** JavaScript, hydrate **everything** at once. One slow component delayed the whole page at every step, and once hydration started it ran to the end, blocking the main thread.

React 18 broke the chain with two features built on `<Suspense>`:

| Feature | Where | What it does |
|---|---|---|
| Streaming HTML | Server | Sends the shell first and each boundary when its data is ready |
| Selective hydration | Client | Hydrates each boundary independently, as soon as its code and HTML are present |

## How selective hydration works

Every `<Suspense>` boundary is a unit of hydration. React starts hydrating the root; when it reaches a boundary whose HTML has not streamed in yet, or whose code (for example a `lazy` component) has not loaded, it skips the boundary and continues with the rest. Each skipped boundary is hydrated later, independently.

```tsx
<Layout>
  <NavBar />
  <Suspense fallback={<Spinner />}>
    <Sidebar />
  </Suspense>
  <Suspense fallback={<Spinner />}>
    <Comments />      {/* heavy, lazy-loaded */}
  </Suspense>
</Layout>
```

Here `NavBar` becomes interactive without waiting for `Comments` to load its code.

## Interaction changes priorities

Hydration runs in small slices and yields to the browser between them, so the main thread stays responsive. If the user clicks inside a boundary that is not hydrated yet, React:

1. records the event;
2. raises the priority of that boundary and hydrates it, together with its not-yet-hydrated parents, synchronously before other pending boundaries;
3. replays the discrete event (a click, a key press) on the now-hydrated tree, so the click is not lost.

Boundaries that are not involved keep waiting for their turn in document order. Continuous events such as `mousemove` are not replayed; for them hovering only raises priority.

## Nesting rules

A boundary can only be hydrated after its parent boundary: the parent provides the context and the DOM position. That is why the interaction path is hydrated from the outermost unhydrated ancestor down to the boundary the user touched.

| Situation | Result |
|---|---|
| A boundary's HTML has not arrived | It is skipped; the fallback stays; it hydrates when the HTML streams in |
| A boundary's code has not loaded | It is skipped and hydrated after the chunk loads |
| The user clicks inside an unhydrated boundary | That boundary and its ancestors jump the queue; the click is replayed |
| A mismatch inside a boundary | Only that boundary is re-rendered on the client |

## Designing boundaries

- Put boundaries around parts that are slow (data) or heavy (code), not around every component: each boundary adds a fallback and a separate commit.
- Keep the shell small and fast so the main navigation hydrates first.
- Size fallbacks like the final content to avoid layout shifts.
- A boundary is also an error-recovery unit: a hydration mismatch inside it does not force the whole root to re-render.

In Next.js the same mechanism applies: `loading.tsx` and explicit `<Suspense>` boundaries define both the streaming chunks and the hydration units of Client Components.

## Interview questions

- What were the waterfalls of SSR before React 18?
- What unit does selective hydration operate on?
- What happens when the user clicks a component that is not hydrated yet?
- Why must a parent boundary hydrate before a child?
- How should you choose where to put Suspense boundaries?
