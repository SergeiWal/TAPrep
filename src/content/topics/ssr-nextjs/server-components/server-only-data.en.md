## The boundary is also a security boundary

With Server Components the same file tree contains code for two environments. A mistake moves server code or data to the browser: a secret in a prop, a database module imported by a Client Component, an environment variable inlined into a bundle. Next.js and React give several tools to keep the line explicit.

## Environment variables

| Variable | Where it is available |
|---|---|
| `DATABASE_URL` (no prefix) | Only in the Node.js server environment |
| `NEXT_PUBLIC_API_URL` | Inlined into the JavaScript bundle at **build time**, visible to everyone |

```ts
// Replaced with the literal string at build time
const api = process.env.NEXT_PUBLIC_API_URL;

// Dynamic lookups are NOT inlined
const name = 'NEXT_PUBLIC_API_URL';
const value = process.env[name];
```

Because public variables are inlined at build time, changing them later requires a rebuild; the same image cannot be promoted between environments with different public values. Server-only values are read at runtime; with Cache Components you call `await connection()` first so the value is read per request rather than prerendered.

## The `server-only` package

Mark modules that must never be imported into client code:

```ts
// lib/data.ts
import 'server-only';

export async function getUser(id: string) {
  return db.user.findUnique({ where: { id } });
}
```

If a Client Component imports this module, the **build fails** with a clear error instead of shipping database code to the browser. The opposite marker, `client-only`, protects modules that touch `window`.

## A data access layer and DTOs

Fetching inside components is convenient, but authorization checks scattered over components are easy to forget. The recommended pattern is a **data access layer**: server-only functions that check the session and return only the fields the UI needs (a DTO).

```ts
import 'server-only';

export async function getProfileDTO(userId: string) {
  const session = await verifySession();
  const user = await db.user.findUnique({ where: { id: userId } });
  return {
    name: user.name,
    email: session.userId === userId ? user.email : null,
  }; // no passwordHash, no internal flags
}
```

Passing the whole database row to a Client Component sends every field to the browser, even if the UI renders one.

## Taint APIs

React provides experimental `taintObjectReference` and `taintUniqueValue`; in Next.js they are enabled with `experimental.taint`. They make React throw if a marked object or value is passed to a Client Component — a last line of defence, not a replacement for DTOs.

## Server Functions are public endpoints

A function marked `'use server'` gets an id and can be called with a POST request by anyone who has that id. Treat every Server Function like a public API route:

- validate the arguments (they come from the network);
- check authentication and authorization **inside** the function, not only in the page or in Proxy;
- return only what the client needs.

Next.js generates unguessable ids, encrypts closed-over values of inline Server Functions and removes unused actions from the client bundle, but these are hardening measures, not access control.

## Checklist

| Risk | Defence |
|---|---|
| Secret in client code | No `NEXT_PUBLIC_` prefix; read only on the server |
| Database module imported by a Client Component | `import 'server-only'` |
| Too much data in props | DTOs from a data access layer |
| Unauthenticated mutation | Session and permission checks inside every Server Function |

## Interview questions

- How does Next.js handle `NEXT_PUBLIC_` variables, and why does changing one require a rebuild?
- What does the `server-only` package do?
- Why is passing an ORM row to a Client Component a security risk?
- Why must a Server Function check authorization itself?
- What is a data access layer?
