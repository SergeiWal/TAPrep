## What hydration is

Server-rendered HTML is visible but inert: there are no event handlers and no React state behind it. **Hydration** makes it interactive. React runs the same components in the browser, builds the same tree in memory, walks it alongside the existing DOM and attaches event listeners instead of creating new nodes.

```js
import { hydrateRoot } from 'react-dom/client';

hydrateRoot(document.getElementById('root'), <App />);
```

Compare with client-only rendering:

| | `createRoot(el).render(<App />)` | `hydrateRoot(el, <App />)` |
|---|---|---|
| Expects existing markup | No, replaces the contents | Yes, must match the server output |
| Creates DOM nodes | All of them | Only where needed after a mismatch |
| Typical use | CSR | SSR, SSG, streaming |

## The rule: the first client render must match the server

React assumes the server HTML is exactly what the first client render would produce. When they differ, it is a **hydration mismatch**. React reports an error in development, and for text it cannot reconcile it discards the server HTML of the nearest Suspense boundary (or the root) and re-renders that part on the client. The user sees a flash, and you pay for both renders.

Typical causes:

| Cause | Example | Fix |
|---|---|---|
| Time or randomness in render | `new Date().toLocaleTimeString()`, `Math.random()` | Render on the client after mount, or pass the value from the server |
| Browser-only APIs | `typeof window !== 'undefined' ? A : B`, `localStorage` | Read in `useEffect`, render a neutral value first |
| Locale and time zone differences | `toLocaleDateString()` on a server in UTC | Format with an explicit locale and time zone |
| Invalid HTML nesting | `<div>` inside `<p>`, `<a>` inside `<a>` | The browser parser rewrites the DOM; fix the markup |
| Browser extensions | Extensions inject attributes into `<html>` or `<body>` | Usually harmless; `suppressHydrationWarning` on that element |

## Two-pass rendering

When a value really exists only in the browser, render a stable placeholder on the server and the first client pass, then switch after mount:

```tsx
'use client';
function LocalTime({ iso }: { iso: string }) {
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    setText(new Date(iso).toLocaleTimeString());
  }, [iso]);
  return <time dateTime={iso}>{text ?? '—'}</time>;
}
```

`useEffect` never runs on the server, so both sides render `—` first. Use this sparingly: everything rendered in the effect appears late and can shift the layout.

`suppressHydrationWarning` silences the warning for the text content and attributes of one element, one level deep. It is an escape hatch for values that are expected to differ, such as a timestamp, not a fix for broken markup.

## The cost of hydration

Hydration is not free. The browser must download the JavaScript of every hydrated component, execute it, and render the whole tree once. A page can look ready but ignore clicks until hydration ends: this gap shows up as poor INP and TBT. Strategies that reduce it:

- **Server Components** do not hydrate at all: their code never ships to the browser;
- **selective hydration** with `<Suspense>` splits the work into independent parts and prioritises the ones the user interacts with;
- **islands** architectures (Astro, for example) hydrate only interactive widgets.

## Hydration in Next.js

In the App Router, Client Components (`'use client'`) are rendered to HTML on the server and hydrated in the browser; Server Components are rendered on the server only and arrive as the RSC payload, which React uses to rebuild the tree without their code. A hydration error in Next.js shows the server and client values in the dev overlay with a diff.

## Interview questions

- What does `hydrateRoot` do differently from `createRoot().render()`?
- Name four causes of hydration mismatches and how to fix each.
- What does React do when the text content does not match during hydration?
- When is `suppressHydrationWarning` appropriate, and what does it not do?
- Why can a server-rendered page look ready but not respond to clicks?
