## Syntax

A media query applies styles when the **environment** — the viewport, the device, the user's preferences — matches a condition:

```css
@media (min-width: 40rem) and (orientation: landscape) { … }
@media screen, print { … }                     /* comma = or */
@media not (hover: hover) { … }
```

Media Queries Level 4 added **range syntax**, which reads naturally and avoids off-by-one mistakes between `max-width: 599px` and `min-width: 600px`:

```css
@media (width >= 600px) { … }
@media (400px <= width < 900px) { … }
```

`min-width: 600px` is inclusive (`width >= 600px`); with ranges you can express exclusive bounds (`width < 600px`) precisely.

## Width breakpoints

Mobile-first means base styles for small screens and `min-width` queries that add layout as space grows. Choose breakpoints where **the content** breaks, not where popular devices are. Using `em`/`rem` in media queries makes breakpoints follow the user's font size setting (in media queries `rem` and `em` are based on the browser default font size, not your `html` font size).

```css
.grid { display: grid; gap: 1rem; }
@media (width >= 40em) { .grid { grid-template-columns: 1fr 1fr; } }
@media (width >= 64em) { .grid { grid-template-columns: repeat(3, 1fr); } }
```

Many width queries can now be replaced by intrinsic layouts (`repeat(auto-fit, minmax(…))`, `flex-wrap`, `clamp()`) or by container queries, which respond to the component's own space.

## Interaction media features

| Feature | Use |
|---|---|
| `(hover: hover)` / `(hover: none)` | Show hover-only affordances only where hover exists |
| `(pointer: coarse)` / `fine` | Larger hit targets for touch |
| `any-hover`, `any-pointer` | Any available input, not only the primary one |

Width is not a proxy for touch: a tablet with a keyboard and a small laptop window both break that assumption.

## User preference media features

| Feature | Respond by |
|---|---|
| `prefers-reduced-motion: reduce` | Removing or reducing non-essential animation and parallax |
| `prefers-color-scheme: dark` | Providing a dark theme |
| `prefers-contrast: more` | Stronger borders and contrast |
| `forced-colors: active` | Letting system colours work (Windows High Contrast); use `CanvasText`, `ButtonText` system colours where needed |
| `prefers-reduced-transparency` | Replacing translucent surfaces with solid ones |

```css
:root { color-scheme: light dark; --bg: white; --fg: #111; }
@media (prefers-color-scheme: dark) {
  :root { --bg: #111; --fg: #eee; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

The `light-dark()` function picks between two colours based on the used colour scheme: `color: light-dark(#111, #eee)` — it requires `color-scheme` to be set.

## Querying from JavaScript

`window.matchMedia('(prefers-reduced-motion: reduce)')` returns a `MediaQueryList` with `.matches` and a `change` event — use it to disable JavaScript-driven animation too.

## Print

`@media print` hides navigation, expands links (`a[href]::after { content: " (" attr(href) ")" }`) and avoids breaking inside figures (`break-inside: avoid`).

## Interview questions

- What does the range syntax add, and how do you write "between 400 and 900px"?
- Why are `em` units recommended for breakpoints?
- How do you detect a touch device correctly?
- How should a site respond to `prefers-reduced-motion: reduce`?
- When is a container query better than a media query?
