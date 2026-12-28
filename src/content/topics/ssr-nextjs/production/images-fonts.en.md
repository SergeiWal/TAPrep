## Why images and fonts get special components

Images are usually the largest bytes on a page and the most common LCP element; fonts block text rendering and cause layout shifts when they swap. Next.js ships `next/image` and `next/font` to make the right behaviour the default.

## `next/image`

```tsx
import Image from 'next/image';
import hero from './hero.jpg'; // static import: width, height and blur placeholder are known

export function Hero() {
  return (
    <Image
      src={hero}
      alt="Mountains at sunrise"
      preload               // Next.js 16: replaces the deprecated `priority`
      placeholder="blur"
      sizes="100vw"
    />
  );
}
```

What the component does:

| Feature | Effect |
|---|---|
| Responsive `srcset` | Generates several widths through the `/_next/image` optimizer |
| Modern formats | Serves WebP (or AVIF if enabled in `images.formats`) when the browser accepts it |
| Lazy loading | `loading="lazy"` by default; off-screen images do not compete with the LCP image |
| Reserved space | `width`/`height` (or `fill` with a sized parent) prevent layout shifts |
| Placeholders | `placeholder="blur"` shows a tiny blurred preview |

How `srcset` is built depends on `sizes`:

- without `sizes` on an image with `width`: a short `1x`, `2x` list, for fixed-size images;
- without `sizes` on a `fill` image: widths from `deviceSizes`, as if the image spans the viewport;
- with `sizes`: the full list of widths with `w` descriptors, so the browser picks by layout width.

Forgetting `sizes` on a responsive image that is narrower than the viewport makes the browser download an image wider than needed.

### The LCP image

Lazy loading is wrong for the hero image. In Next.js 16 use `preload` (inserts a `<link rel="preload">`) or `loading="eager"`, optionally with `fetchPriority="high"`. The `priority` prop is deprecated since Next.js 16.

### Remote images and configuration

Remote sources must be allowed in `images.remotePatterns` (`images.domains` is deprecated). Next.js 16 changed several defaults: `minimumCacheTTL` is 4 hours instead of 60 seconds, `qualities` allows only `75` unless configured, local IP addresses are blocked, and at most 3 redirects are followed.

## `next/font`

```tsx
// app/layout.tsx
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
```

- **Self-hosting.** Google Fonts are downloaded at build time and served from your domain: no request to Google at runtime, which helps privacy and avoids an extra connection.
- **No layout shift.** Next.js generates a fallback font with adjusted metrics (`size-adjust`), so swapping to the web font barely moves text.
- **Subsets and variable fonts** keep files small; `next/font/local` does the same for your own files.
- Font loaders are called at module scope and the result is applied through `className` or a CSS variable.

## Common mistakes

| Mistake | Consequence |
|---|---|
| Plain `<img>` for a large hero | No `srcset`, no modern format, often no size: worse LCP and CLS |
| `preload` on many images | Preloads compete with each other and with CSS |
| `fill` without a positioned, sized parent | The image collapses or overflows |
| Loading fonts with a `<link>` to Google | Extra connection, layout shift on swap |

## Interview questions

- Which problems does `next/image` solve, and what does it do by default?
- How does `sizes` change the generated `srcset`?
- How do you mark the LCP image in Next.js 16?
- How does `next/font` avoid layout shifts and external requests?
- Which `next/image` defaults changed in Next.js 16?
