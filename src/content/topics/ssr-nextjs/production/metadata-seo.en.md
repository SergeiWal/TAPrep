## Two ways to define metadata

In the App Router `<head>` is generated from the **Metadata API**. A `layout` or `page` (Server Components only) exports either a static object or a function:

```tsx
// app/layout.tsx
import type { Metadata } from 'next';

export const metadata: Metadata = {
  metadataBase: new URL('https://acme.com'),
  title: { template: '%s | Acme', default: 'Acme' },
  description: 'The Acme store',
  openGraph: { siteName: 'Acme', images: ['/og.png'] },
};

// app/products/[id]/page.tsx
export async function generateMetadata({ params }: PageProps<'/products/[id]'>): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id); // memoized: the page calls it too
  return {
    title: product.name,                // → "Phone | Acme"
    description: product.summary,
    alternates: { canonical: `/products/${id}` },
    openGraph: { images: [product.image] },
  };
}
```

`next/head` from the Pages Router does not work in `app`. `viewport` and `themeColor` have their own exports, `viewport` and `generateViewport`.

## How metadata merges

Next.js evaluates metadata from the root layout down to the page and merges the objects **shallowly**: a key defined by a deeper segment replaces the same key from above. Nested objects are not deep-merged:

| Root layout | Page | Result |
|---|---|---|
| `openGraph: { siteName: 'Acme', images: ['/og.png'] }` | `openGraph: { images: ['/phone.png'] }` | `openGraph: { images: ['/phone.png'] }` — `siteName` is gone |
| `description: 'Store'` | — | `description: 'Store'` |

To keep shared fields, export them from a module and spread them into the child object.

## Title templates

| Field | Effect |
|---|---|
| `title: 'Phone'` | The title of this segment; the nearest ancestor `template` is applied |
| `title.template: '%s | Acme'` | Applies to titles defined in **child** segments, not in the segment that defines it |
| `title.default: 'Acme'` | Used when a child segment defines no title; required with `template` |
| `title.absolute: 'Checkout'` | Ignores all parent templates |

## Metadata files

File conventions in `app` generate tags and routes without code:

| File | Produces |
|---|---|
| `favicon.ico`, `icon.png`, `apple-icon.png` | `<link rel="icon">` tags |
| `opengraph-image.png` or `.tsx`, `twitter-image` | Open Graph and Twitter images; `.tsx` renders with `ImageResponse` |
| `robots.txt` or `robots.ts` | `/robots.txt` |
| `sitemap.xml` or `sitemap.ts` | `/sitemap.xml`; `generateSitemaps` splits large sitemaps |
| `manifest.json` or `manifest.ts` | The web app manifest |

## Metadata and streaming

`generateMetadata` may need data. With streaming, Next.js can send the page shell first and stream the metadata into `<head>` later. Crawlers that cannot handle streamed metadata are detected by user agent and receive blocking metadata instead (configurable with `htmlLimitedBots`). Data fetched in `generateMetadata` and in the page should go through memoized `fetch` or React `cache`, so it is requested once.

## SEO beyond tags

- Server-rendered or prerendered HTML is the foundation: crawlers see content without running JavaScript.
- Set `alternates.canonical` to avoid duplicate content between URL variants; set `alternates.languages` for localized pages (`hreflang`).
- Return a real 404 with `notFound()` for missing records, not a 200 with an error message.
- Use `permanentRedirect()` (308) for moved content.
- Structured data goes into a `<script type="application/ld+json">` rendered by the page.

## Interview questions

- What is the difference between `metadata` and `generateMetadata`?
- How is metadata merged between a layout and a page, and what happens to nested objects?
- Where does `title.template` apply, and what are `title.default` and `title.absolute` for?
- How do you generate an Open Graph image per page?
- How do you avoid fetching the same data twice in `generateMetadata` and the page?
