## From `middleware` to `proxy`

Next.js can run code **before a request is routed**: to redirect, rewrite, set headers or cookies, or answer directly. Until Next.js 15 this file was `middleware.ts`; Next.js 16 renamed it to **`proxy.ts`** and deprecated the old name. The reasons given in the docs: "middleware" was confused with Express middleware and encouraged overuse, while "proxy" describes a network boundary in front of the app. A codemod does the rename:

```bash
npx @next/codemod@canary middleware-to-proxy .
```

```ts
// proxy.ts — at the project root (or in src/), next to app/
import { NextResponse, type NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const session = request.cookies.get('session');
  if (!session && request.nextUrl.pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/account/:path*'],
};
```

The file exports one function, named `proxy` or default, and an optional `config`.

## What Proxy can return

| Return | Effect |
|---|---|
| `NextResponse.next()` or nothing | Continue routing; can carry modified request or response headers |
| `NextResponse.redirect(url)` | Send a 307/308 redirect to the browser; the URL changes |
| `NextResponse.rewrite(url)` | Serve another route under the same URL; the browser does not see it |
| `Response.json(…)` / `new Response(…)` | Answer directly, for example 401 for an API call |

To pass data to the application, set request headers with `NextResponse.next({ request: { headers } })`. Passing `headers` at the top level sends them to the client instead.

## Matcher

Without a matcher, Proxy runs for **every** request, including `_next/static`, `_next/image` and files in `public`. A guard that redirects anonymous users can then block CSS and scripts. Limit it:

```ts
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)'],
};
```

Patterns follow `path-to-regexp`: `:param` is one segment, `:param*` zero or more, `:param+` one or more, `:param?` optional, and parentheses hold a regular expression. The values must be constants, because they are read at build time. Object matchers add `has` and `missing` conditions on headers, cookies and query parameters.

## Where Proxy sits in the request pipeline

1. `headers` from `next.config.js`
2. `redirects` from `next.config.js`
3. **Proxy**
4. `beforeFiles` rewrites
5. File system routes (`public`, `_next/static`, `app`, `pages`)
6. `afterFiles` rewrites
7. Dynamic routes
8. `fallback` rewrites

## Runtime and limits

In Next.js 16 Proxy runs on the **Node.js runtime**, and the `runtime` option cannot be set in a Proxy file. Teams that need the Edge runtime for this logic can keep the deprecated `middleware.ts` for now. Proxy is meant to run separately from rendering code, possibly at the CDN, so do not rely on shared module state.

## Do not put authorization only in Proxy

Proxy is good for optimistic checks: redirecting users without a session cookie before rendering. It is not a complete authorization layer:

- Server Functions are POST requests to the page route; a matcher change or moving an action can silently skip Proxy;
- a cookie being present does not mean the session is valid or the user may access this record.

Verify the session and permissions again in the data access layer and inside every Server Function.

## Interview questions

- Why was `middleware` renamed to `proxy` in Next.js 16?
- What is the difference between `redirect` and `rewrite` in Proxy?
- Why should a matcher exclude `_next/static` and `_next/image`?
- At which step of the request pipeline does Proxy run?
- Why is Proxy alone not enough for authorization?
