## Layouts nest by folder

Every `layout.tsx` wraps the pages and layouts below it. For the URL `/dashboard/settings`, Next.js renders the root layout, then the dashboard layout, then the page:

```
app/layout.tsx                  → RootLayout
app/dashboard/layout.tsx        → DashboardLayout
app/dashboard/settings/page.tsx → Page
```

```tsx
// app/dashboard/layout.tsx
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <section>
      <DashboardNav />
      {children}
    </section>
  );
}
```

The result is `<RootLayout><DashboardLayout><Page /></DashboardLayout></RootLayout>`, with the boundaries of each segment in between.

## Layouts persist, templates remount

On a client-side navigation between two routes that share a layout, the shared layout is **not re-rendered**: React keeps its component instance, its state and its DOM. Only the part below the deepest shared layout changes. This is what makes a sidebar keep its scroll position and an input keep its text.

| | `layout` | `template` |
|---|---|---|
| Instance across navigation between siblings | Kept | Remounted (new key) |
| State and effects | Preserved | Reset, effects run again |
| Typical use | Navigation, shells, providers | Enter animations, per-page logging, resetting a form |

## What a layout cannot see

Because a layout is not re-rendered on navigation, it cannot rely on values that change between sibling pages:

- a layout does not receive `searchParams`; reading the query in a layout would make it stale after navigation. Read it in the page, or in a Client Component with `useSearchParams()`;
- a layout receives `params` only for its own and its parent segments, not for child segments;
- the current pathname is not a prop; use `usePathname()` in a Client Component (for example, to highlight the active link).

Since Next.js 15 `params` is a promise, and since Next.js 16 synchronous access is removed:

```tsx
export default async function ShopLayout({ children, params }: LayoutProps<'/shop/[slug]'>) {
  const { slug } = await params;
  return <ShopShell slug={slug}>{children}</ShopShell>;
}
```

With Cache Components, awaiting a dynamic `params` at the top of a layout makes the layout itself request-time; passing the promise down and awaiting it inside a `<Suspense>` keeps the rest of the layout in the static shell.

## Route groups and multiple root layouts

A folder in parentheses, such as `(shop)`, is a **route group**: it is not part of the URL but can have its own layout. This gives different layouts to sections that live at the same URL level:

```
app/
├── (marketing)/layout.tsx   → layout for / and /about
├── (marketing)/about/page.tsx
├── (shop)/layout.tsx        → layout for /cart and /products
└── (shop)/cart/page.tsx
```

If there is no `app/layout.tsx` and each group has its own layout with `<html>` and `<body>`, the app has **multiple root layouts**. Navigating between pages with different root layouts causes a full page load, not a client-side transition.

Two groups must not resolve to the same URL: `(a)/about/page.tsx` and `(b)/about/page.tsx` together are a build error.

## Data in layouts

A layout and its page render in parallel, so a layout cannot pass fetched data down as props to the page. Both can call the same data function; `fetch` requests and functions wrapped in React `cache` are deduplicated within one render, so the request is made once.

## Interview questions

- What happens to a shared layout during client-side navigation?
- When would you use `template.tsx` instead of `layout.tsx`?
- Why does a layout not receive `searchParams`?
- How do you highlight the active link in a server layout?
- What are route groups used for, and what happens when you navigate between two root layouts?
