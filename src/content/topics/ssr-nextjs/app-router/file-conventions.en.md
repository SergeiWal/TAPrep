## Folders are routes, files are UI

The App Router maps the `app` directory to URLs. A **folder** defines a route segment; a **special file** inside it defines the UI for that segment. A folder becomes publicly reachable only when it contains `page.tsx` (or `route.ts` for an HTTP endpoint).

```
app/
├── layout.tsx          → wraps every page (root layout, required)
├── page.tsx            → /
└── dashboard/
    ├── layout.tsx      → wraps /dashboard and below
    ├── loading.tsx     → Suspense fallback for the segment
    ├── error.tsx       → error boundary for the segment
    └── page.tsx        → /dashboard
```

## Special files

| File | Purpose | Server or client |
|---|---|---|
| `layout` | Shared UI that wraps children and keeps its state across navigation | Server by default |
| `page` | The unique UI of a route; makes the segment public | Server by default |
| `loading` | Fallback of a `<Suspense>` boundary around the page | Server by default |
| `error` | React error boundary for unexpected errors in the segment | **Must be client** |
| `global-error` | Error boundary for the root layout; renders its own `<html>` and `<body>` | Must be client |
| `not-found` | UI for `notFound()` calls and unmatched URLs | Server by default |
| `template` | Like a layout, but remounts on every navigation | Server by default |
| `default` | Fallback for a parallel route slot that has no match | Server by default |
| `route` | An HTTP handler (`GET`, `POST`, …) instead of UI | Server only |
| `forbidden`, `unauthorized` | UI for `forbidden()` and `unauthorized()` | Server by default |

The root layout must render `<html>` and `<body>`. A segment cannot contain both `page` and `route`.

## The component hierarchy

Next.js composes the special files of one segment in a fixed order:

```tsx
<Layout>
  <Template>
    <ErrorBoundary fallback={<Error />}>
      <Suspense fallback={<Loading />}>
        <ErrorBoundary fallback={<NotFound />}>
          <Page />
        </ErrorBoundary>
      </Suspense>
    </ErrorBoundary>
  </Template>
</Layout>
```

A nested segment is rendered in the place of `Page`, so its layout sits inside the parent error boundary and Suspense boundary. Two consequences follow:

- `error.tsx` does **not** catch errors thrown in the `layout` or `template` of the same segment; the error goes to the boundary of the parent segment. Errors in the root layout reach `global-error.tsx`.
- `loading.tsx` does not cover the layout of the same segment: the layout renders immediately and stays interactive while the page loads.

## Error recovery

```tsx
'use client';
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <div>
      <p>Something went wrong.</p>
      <button onClick={() => retry()}>Try again</button>
    </div>
  );
}
```

`retry` (stable since Next.js 16.3) re-fetches and re-renders the segment; the older `reset` only clears the error state without re-fetching. In production, errors from Server Components reach the client with a generic message and a `digest` that matches the server logs, so secrets in error messages do not leak.

## Colocation and private folders

Only `page` and `route` are routable, so components, styles and tests can live next to them safely. Two conventions help organise the tree:

- `_components/` — a folder starting with `_` is private and excluded from routing;
- `(marketing)/` — a route group organises files and can hold its own layout without adding a URL segment.

## Interview questions

- Which file makes a folder publicly accessible?
- Write down the component hierarchy of one segment.
- Why does `error.tsx` not catch errors from the layout of the same segment, and what does?
- How does `template.tsx` differ from `layout.tsx`?
- Why must `error.tsx` be a Client Component?
