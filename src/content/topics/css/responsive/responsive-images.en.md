## Two problems

Responsive images solve two different problems, and each has its own syntax:

- **Resolution switching** — the same picture at different sizes, so a phone does not download a 2400px file and a 2× screen does not get a blurry one. Use `srcset` (+ `sizes`).
- **Art direction** — a different crop or composition at different layouts (a wide banner on desktop, a tight portrait crop on mobile), or a different format. Use `<picture>` with `<source>`.

## srcset with density descriptors

For images displayed at a fixed CSS size, list versions by pixel density:

```html
<img src="logo-1x.png"
     srcset="logo-1x.png 1x, logo-2x.png 2x, logo-3x.png 3x"
     width="120" height="40" alt="Acme">
```

The browser picks by the device pixel ratio (DPR). `src` is the fallback for browsers without `srcset` and the default `1x` candidate.

## srcset with width descriptors and sizes

For fluid images, describe each file by its **intrinsic width** in pixels and tell the browser how wide the image will be **in the layout** with `sizes`:

```html
<img src="photo-800.jpg"
     srcset="photo-400.jpg 400w, photo-800.jpg 800w, photo-1600.jpg 1600w"
     sizes="(max-width: 600px) 100vw, (max-width: 1200px) 50vw, 600px"
     width="1600" height="1067" alt="Mountain lake at sunrise">
```

How the choice works:

1. The browser evaluates `sizes` left to right; the first media condition that matches gives the **slot width**; the last entry without a condition is the default. Without `sizes`, the slot is `100vw`.
2. For each candidate it computes the effective density = candidate width ÷ slot width.
3. It chooses a candidate for the device pixel ratio. The spec leaves the exact choice to the browser (it may consider bandwidth or an already cached larger file); in practice browsers pick the smallest candidate whose density is at least the DPR, or the largest one if none is big enough.

Example: viewport 375px, DPR 3 → `sizes` gives `100vw` = 375px → needed width 1125px → `photo-1600.jpg`.

`sizes` must be known **before** layout, because the image request starts while HTML is parsed — that is why it is a hint in the markup and not computed from CSS. `sizes="auto"` (for `loading="lazy"` images) lets the browser use the actual layout width in browsers that support it.

## picture and source

```html
<picture>
  <source media="(max-width: 600px)" srcset="hero-portrait-600.avif 600w, hero-portrait-1200.avif 1200w" sizes="100vw" type="image/avif">
  <source srcset="hero-1600.avif 1600w, hero-2400.avif 2400w" type="image/avif">
  <source srcset="hero-1600.jpg 1600w, hero-2400.jpg 2400w">
  <img src="hero-1600.jpg" width="1600" height="900" alt="Team at the offsite">
</picture>
```

- The browser takes the **first** `<source>` whose `media` and `type` match and ignores the rest.
- `type` enables format fallback: AVIF/WebP for supporting browsers, JPEG for others.
- The `<img>` is required: it renders the chosen source and carries `alt`, `width`, `height`, `loading` and styling.

| Need | Use |
|---|---|
| Fixed-size icon/logo on HiDPI | `srcset` with `x` |
| Fluid photo, same crop | `srcset` with `w` + `sizes` |
| Different crop per layout | `<picture>` + `<source media>` |
| Modern formats with fallback | `<picture>` + `<source type>` |

## Loading and layout stability

- `width` and `height` attributes reserve the aspect ratio before the image loads, preventing layout shift.
- `loading="lazy"` defers off-screen images; never lazy-load the main above-the-fold image (the LCP candidate).
- `fetchpriority="high"` raises the priority of the LCP image; `decoding="async"` lets decoding happen off the main path.
- CSS backgrounds have `image-set()` for density switching: `background-image: image-set("a.avif" type("image/avif"), "a.jpg" 1x, "a@2x.jpg" 2x)`.

## Interview questions

- What is the difference between resolution switching and art direction?
- What do `w` descriptors and `sizes` tell the browser, and what is the default `sizes`?
- Which candidate is chosen for a 375px slot on a DPR 3 screen with 400w, 800w, 1600w?
- Why is the `<img>` element required inside `<picture>`?
- Why should the LCP image not use `loading="lazy"`?
