## `'use client'` marks a boundary, not a component

The `'use client'` directive at the top of a file declares a **boundary** between the server and client module graphs. The file and everything it imports become part of the client bundle. Components below the boundary do not need their own directive.

```tsx
'use client';
import { useState } from 'react';
import { formatCount } from './format'; // also becomes client code

export function Counter({ initial }: { initial: number }) {
  const [count, setCount] = useState(initial);
  return <button onClick={() => setCount(count + 1)}>{formatCount(count)}</button>;
}
```

Add `'use client'` when a component needs state, effects, event handlers, browser APIs or a library that uses them. Keep the boundary as low as possible in the tree: a client `SearchBar` inside a server `Header` is better than turning the whole layout into client code.

## Props cross a serialization boundary

When a Server Component renders a Client Component, the props travel inside the RSC payload. They must be **serializable by React**:

| Supported | Not supported |
|---|---|
| `string`, `number`, `bigint`, `boolean`, `null`, `undefined` | Functions (event handlers, callbacks) |
| Arrays, `Map`, `Set`, typed arrays, `ArrayBuffer` | Instances of classes, including your own models |
| Plain objects with serializable values | Objects with a `null` prototype |
| `Date` | Symbols not registered with `Symbol.for` |
| JSX elements (Server or Client) | |
| Promises (read with `use()` in the client) | |
| Server Functions (`'use server'`) | |

```tsx
// ❌ a function prop from a Server Component
<Counter initial={1} onChange={(n) => console.log(n)} />

// ✅ a Server Function is a serializable reference
import { saveCount } from './actions'; // 'use server'
<Counter initial={1} onSave={saveCount} />
```

A Server Function crosses the boundary as a reference (an id), not as code: calling it in the browser sends a request to the server.

## Composition: Server Components inside Client Components

A Client Component cannot **import** a Server Component — the import would pull it into the client bundle. But it can **receive** one as `children` or another JSX prop. The Server Component is rendered on the server first, and the client receives its output as an already rendered slot.

```tsx
// modal.tsx
'use client';
export function Modal({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return open ? <dialog open>{children}</dialog> : <button onClick={() => setOpen(true)}>Open</button>;
}

// page.tsx (server)
<Modal>
  <Cart /> {/* async Server Component, rendered on the server */}
</Modal>
```

## Context providers and third-party components

React context does not exist in Server Components. To provide a context, create a client provider component and render it from a server layout, passing the rest of the tree as `children`:

```tsx
'use client';
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return <ThemeContext.Provider value="dark">{children}</ThemeContext.Provider>;
}
```

Render providers as deep as possible so the static parts of the layout stay optimizable. A third-party component that uses hooks but lacks the directive can be re-exported from your own `'use client'` file.

## Interleaving rules in short

- Server → Client: allowed, props must be serializable.
- Client → Server by import: not allowed; the server module would become client code (and break if it uses server-only APIs).
- Client → Server by `children`/props: allowed; the server output is passed in as a slot.
- Server Functions can be imported into Client Components and called like async functions.

## Interview questions

- What exactly does `'use client'` mark, and what happens to the imports of that file?
- Which prop types can cross the server–client boundary, and which cannot?
- How do you render a Server Component inside a Client Component?
- Why can a Server Function be passed as a prop while a regular function cannot?
- How do you use React context in an App Router layout?
