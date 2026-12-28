## Why interviews still ask about the Pages Router

The `pages` directory is still supported, many production apps use it, and comparing it with the App Router is a common interview topic. Its data fetching is page-level: special exported functions run on the server and pass props to the page component.

## Data fetching functions

| Function | Runs | Use |
|---|---|---|
| `getStaticProps` | At build time (and on revalidation) | Static pages; `revalidate` turns on ISR |
| `getStaticPaths` | At build time | Lists dynamic paths to prerender with `getStaticProps` |
| `getServerSideProps` | On every request | Request-dependent pages (cookies, query, personalization) |

```tsx
// pages/posts/[slug].tsx
export async function getStaticPaths() {
  const posts = await getPosts();
  return { paths: posts.map((p) => ({ params: { slug: p.slug } })), fallback: 'blocking' };
}

export async function getStaticProps({ params }) {
  const post = await getPost(params.slug);
  if (!post) return { notFound: true };
  return { props: { post }, revalidate: 60 };
}

export default function PostPage({ post }) {
  return <article>{post.title}</article>;
}
```

`getStaticProps` and `getServerSideProps` can also return `{ redirect: { destination, permanent } }`. Props must be JSON-serializable: a `Date` must be converted to a string.

## `fallback` in `getStaticPaths`

| Value | Request for a path not generated at build |
|---|---|
| `false` | 404 |
| `true` | Instantly serves a fallback version of the page (`router.isFallback` is `true`), generates the page in the background, then swaps in the data; later requests get the generated page |
| `'blocking'` | Renders on the server on the first request like SSR, caches the result; later requests get the static page |

## The rest of the Pages Router

- `pages/_app.tsx` wraps every page (global styles, providers); `pages/_document.tsx` customizes `<html>` and `<body>`.
- `next/head` sets `<title>` and meta tags per page.
- `next/router` provides `useRouter()` with `query`, `push`, `isFallback`.
- `pages/api/*.ts` defines API Routes with Node.js-style `req` and `res`.
- All components are Client Components: the whole page hydrates.

## Mapping to the App Router

| Pages Router | App Router |
|---|---|
| `getServerSideProps` | An async Server Component reading request data (`cookies()`, `headers()`), streamed with `<Suspense>` |
| `getStaticProps` | An async Server Component with cached data (`use cache` or cached `fetch`) |
| `getStaticProps` + `revalidate` | `cacheLife` or `next.revalidate`, plus `revalidateTag`/`updateTag` |
| `getStaticPaths` | `generateStaticParams` |
| `fallback: false` | `dynamicParams = false` |
| `_app`, `_document` | Root `app/layout.tsx` |
| `next/head` | `metadata` / `generateMetadata` |
| API Routes | Route Handlers (`route.ts`) and Server Actions |
| `next/router` | `next/navigation` (`useRouter`, `usePathname`, `useSearchParams`) |

Key conceptual differences: data fetching moves from the page boundary into any Server Component; layouts nest and persist; and only Client Components ship JavaScript. Both routers can coexist in one app during migration, but navigation between them is a full page load.

## Interview questions

- When does `getStaticProps` run, and what does `revalidate` change?
- Compare `fallback: false`, `true` and `'blocking'`.
- What replaces `getServerSideProps` in the App Router?
- What do `_app` and `_document` do, and what replaces them?
- Can the Pages Router and the App Router live in one project?
