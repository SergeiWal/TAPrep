## HTTP endpoints in the `app` directory

A `route.ts` file defines a **Route Handler**: a function per HTTP method that receives a Web `Request` and returns a Web `Response`. It replaces the API Routes of the Pages Router.

```ts
// app/api/posts/route.ts
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const posts = await db.post.findMany({ take: Number(searchParams.get('limit') ?? 10) });
  return Response.json(posts);
}

export async function POST(request: Request) {
  const body = await request.json();
  const post = await db.post.create({ data: body });
  return Response.json(post, { status: 201 });
}
```

Supported methods: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD` and `OPTIONS`. A request with a method the file does not export gets `405 Method Not Allowed`. If `OPTIONS` is not exported, Next.js implements it and sets the `Allow` header from the exported methods.

A segment cannot contain both `route.ts` and `page.tsx`: one URL is either UI or an endpoint.

## Dynamic segments and the context argument

```ts
// app/api/posts/[id]/route.ts
export async function GET(request: Request, ctx: RouteContext<'/api/posts/[id]'>) {
  const { id } = await ctx.params; // a promise, like in pages and layouts
  const post = await db.post.findUnique({ where: { id } });
  if (!post) return new Response('Not found', { status: 404 });
  return Response.json(post);
}
```

`NextRequest` extends `Request` with `nextUrl` (a parsed URL) and `cookies`; `cookies()` and `headers()` from `next/headers` also work.

## Caching

| Model | `GET` handler |
|---|---|
| Next.js 14 | Cached by default |
| Next.js 15+, previous model | Not cached by default; opt in with `export const dynamic = 'force-static'` |
| Next.js 16 with Cache Components | Follows the same prerendering model as pages: static if it uses no runtime data, cached parts via `use cache` |

Other methods are never cached.

## When to use a Route Handler

| Need | Better tool |
|---|---|
| Data for a Server Component | Call the data function directly |
| A mutation from your own UI | A Server Action |
| A webhook from Stripe, a CMS or GitHub | **Route Handler** |
| A public or mobile API, CORS | **Route Handler** |
| Non-HTML responses: RSS, `robots.txt`, files, streams | **Route Handler** (or metadata file conventions) |
| OAuth callbacks | **Route Handler** |

## Streaming and other response types

A handler can return any `Response`: a `ReadableStream` for server-sent events or AI token streams, a file with `Content-Disposition`, a redirect with `Response.redirect` or `redirect()`.

```ts
export async function GET() {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      for (const word of ['Hello', ' ', 'world']) {
        controller.enqueue(encoder.encode(word));
        await new Promise((r) => setTimeout(r, 100));
      }
      controller.close();
    },
  });
  return new Response(stream, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
```

## Security notes

A Route Handler is an ordinary public endpoint. Authenticate it, validate the input, verify webhook signatures, and configure CORS explicitly for cross-origin callers — either in the handler or in Proxy. Unlike Server Actions, Route Handlers get no built-in `Origin` check.

## Interview questions

- What does a Route Handler receive and return?
- What happens with a request whose method the `route.ts` does not export?
- How did the caching of `GET` handlers change between Next.js 14, 15 and 16?
- When do you choose a Route Handler over a Server Action?
- Can `route.ts` and `page.tsx` live in the same folder?
