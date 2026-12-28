## Parallel routes: several pages in one layout

A folder named `@something` is a **slot**. Slots let one layout render several independent pages at the same time — a dashboard with `@analytics` and `@team`, or a page with a `@modal`. A slot is not a URL segment; it is passed to the parent layout as a prop next to `children`:

```
app/dashboard/
├── layout.tsx
├── page.tsx            → children
├── @analytics/page.tsx → analytics
└── @team/page.tsx      → team
```

```tsx
export default function Layout({ children, analytics, team }: LayoutProps<'/dashboard'>) {
  return (
    <>
      {children}
      <div className="grid">{analytics}{team}</div>
    </>
  );
}
```

`children` is an implicit slot: `app/dashboard/page.tsx` is the same as `app/dashboard/@children/page.tsx`.

Each slot can have its own `loading.tsx` and `error.tsx`, so one panel can stream or fail without affecting the others. A slot can also be rendered conditionally, for example by role, without changing the URL.

## Unmatched slots and `default.tsx`

When the URL changes, some slots may have no page for the new path. Next.js behaves differently by navigation type:

| Navigation | Slot without a matching page |
|---|---|
| Soft (client-side, `<Link>`) | Keeps showing its previously active page |
| Hard (full load, refresh) | Renders the slot's `default.tsx` |

Because the state after a refresh cannot be recovered, every slot needs a `default.tsx`. Since Next.js 16 a build fails if a parallel route slot lacks one. A common default returns `null` or calls `notFound()`.

## Intercepting routes: show a route inside the current layout

An intercepting route loads another route **inside the current page** on client-side navigation, while a direct visit or a refresh shows the full page. The classic example is a photo feed: clicking a photo opens it in a modal over the feed, and sharing the URL opens the standalone photo page.

Interception uses a prefix on the folder name:

| Prefix | Intercepts a route |
|---|---|
| `(.)` | At the same level |
| `(..)` | One level above |
| `(..)(..)` | Two levels above |
| `(...)` | From the root `app` directory |

The levels count **route segments**, not file system folders: route groups and slots are ignored. A `@modal/(.)photo` folder inside `app/` intercepts `/photo` because `@modal` is not a segment.

## The modal pattern

```
app/
├── layout.tsx                     → renders {children} and {modal}
├── @modal/default.tsx             → returns null
├── @modal/(.)photo/[id]/page.tsx  → <Modal><Photo id={id} /></Modal>
├── feed/page.tsx                  → links to /photo/1
└── photo/[id]/page.tsx            → the full photo page
```

- Clicking `<Link href="/photo/1">` in the feed renders the intercepted page in the `@modal` slot; the feed stays visible underneath and the URL becomes `/photo/1`.
- Refreshing `/photo/1` skips interception and renders `photo/[id]/page.tsx`; the `@modal` slot falls back to `default.tsx` and shows nothing.
- Closing the modal with `router.back()` returns to the feed; a catch-all `@modal/[...catchAll]/page.tsx` that returns `null` closes it when the user navigates elsewhere.

This gives shareable URLs for modal content, correct back and forward behaviour and no lost context when the modal is closed.

## Interview questions

- What is a slot, and how does a layout receive it?
- What does a slot show after a soft navigation and after a refresh when it has no matching page?
- Why is `default.tsx` required for parallel routes in Next.js 16?
- What does `(..)` count: folders or route segments?
- Describe how the photo modal works on click and on refresh.
