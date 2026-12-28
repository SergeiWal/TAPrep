## Two kinds of components

React Server Components (RSC) split the component tree by **where the code runs**:

| | Server Component | Client Component |
|---|---|---|
| Marked by | Default in the App Router | `'use client'` at the top of the module |
| Runs | On the server (at build time or per request) | On the server for the initial HTML, then in the browser |
| Code shipped to the browser | No | Yes |
| Can be `async` and `await` data | Yes | No (use `use()` with a promise passed from the server) |
| State, effects, event handlers | No | Yes |
| Direct access to the database, file system, secrets | Yes | No |

A Server Component is not "SSR of a component". SSR produces HTML from any component; a Server Component is a component whose code **never runs in the browser at all**, not even during hydration.

```tsx
// app/posts/page.tsx — a Server Component
import { db } from '@/lib/db';
import { LikeButton } from './like-button'; // a Client Component

export default async function Page() {
  const posts = await db.post.findMany();
  return posts.map((post) => (
    <article key={post.id}>
      <h2>{post.title}</h2>
      <LikeButton postId={post.id} initialLikes={post.likes} />
    </article>
  ));
}
```

The database client and the query stay on the server; only `LikeButton` and its dependencies go to the browser.

## The RSC payload

Server Components render to a compact serialized format, the **RSC payload** (also called the Flight format). It contains:

- the rendered output of Server Components: elements, text and props;
- placeholders for Client Components with a reference to their JavaScript module, plus the props to pass to them;
- data for promises that are still pending, streamed when they resolve.

The payload is not HTML. React in the browser uses it to build or update the tree, and it can be streamed and merged into an existing page without losing client state.

## What happens on a request in Next.js

On the server:

1. React renders Server Components into the RSC payload.
2. Next.js uses the payload and the Client Component code to render HTML for the initial page load.

In the browser, on the first load:

1. The HTML shows a fast, non-interactive preview.
2. The RSC payload reconciles the Client and Server Component trees.
3. JavaScript hydrates the Client Components.

On a client-side navigation only the RSC payload of the new route is fetched (and prefetched), not HTML. Shared layouts keep their state because React merges the new payload into the existing tree.

## Why this model

- **Less JavaScript.** Large dependencies used only for rendering (a markdown parser, a date library) stay on the server.
- **Data next to the UI.** A component can `await` its own data without an API layer or a client-side waterfall.
- **Security.** Tokens and queries never reach the browser — as long as you do not pass them as props.
- **Streaming.** Async Server Components suspend, and their payload streams into Suspense boundaries.

## Common misconceptions

| Statement | Reality |
|---|---|
| Server Components replace SSR | They complement it: Client Components are still rendered to HTML on the server |
| `'use client'` means "rendered only in the browser" | It marks the client boundary; the component still renders on the server for HTML |
| Every component in a client module needs `'use client'` | Only the entry module of the boundary needs it; its imports become client code automatically |
| Server Components re-render on state changes | They have no state; they re-render on navigation, refresh or revalidation |

## Interview questions

- What is the difference between SSR and React Server Components?
- What is in the RSC payload and how does the browser use it?
- What happens during a client-side navigation in the App Router?
- Why can a Server Component be `async` while a Client Component cannot?
- Which code ends up in the client bundle when a Server Component renders a Client Component?
