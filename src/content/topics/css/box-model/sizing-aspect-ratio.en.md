## Extrinsic and intrinsic sizes

A size can come from outside the element (**extrinsic**: `width: 300px`, `width: 50%`, stretching in a grid cell) or from its content (**intrinsic**). CSS exposes intrinsic sizes as keywords:

| Keyword | Meaning |
|---|---|
| `min-content` | The narrowest the box can be without overflow — wraps at every opportunity, so it equals the longest word or widest image |
| `max-content` | The width with no wrapping at all — the whole text on one line |
| `fit-content` | `min(max-content, max(min-content, available space))` — like a shrink-to-fit button |
| `fit-content(300px)` | In grid tracks: the same, but clamped at 300px |

```css
.tag { width: fit-content; }          /* as wide as its text, but never wider than the container */
.grid { grid-template-columns: max-content 1fr; }
```

## min, max and clamp

`min-width`/`max-width` constrain a size and win over `width` (and `min-width` wins over `max-width` when they conflict). Comparison functions express fluid sizing in one line:

```css
.container { width: min(100% - 2rem, 70ch); margin-inline: auto; }
h1 { font-size: clamp(1.5rem, 1rem + 2vw, 3rem); }   /* min, preferred, max */
```

`clamp(MIN, VAL, MAX)` equals `max(MIN, min(VAL, MAX))`.

## aspect-ratio

`aspect-ratio` gives a box a preferred width-to-height ratio. It takes effect when at least one dimension is `auto`:

```css
.video { width: 100%; aspect-ratio: 16 / 9; }     /* height = width × 9 / 16 */
.avatar { width: 64px; aspect-ratio: 1; }          /* a square */
img { aspect-ratio: auto 4 / 3; }                  /* 4/3 until the image loads, then its natural ratio */
```

How it is applied:

- With `width` known and `height: auto`, height = width ÷ ratio. With `height` known and `width: auto`, width = height × ratio.
- If both `width` and `height` are set, `aspect-ratio` is ignored.
- The ratio applies to the box chosen by `box-sizing`: with `border-box` the border box has the ratio, with `content-box` the content box does.
- `min-height`/`max-height` and friends still constrain the result; the ratio is transferred through them.
- Content can make the box taller than the ratio: an `aspect-ratio` box gets an automatic minimum size from its content. Add `min-height: 0` or `overflow: hidden/auto` when content must not stretch it.
- The `auto` form (`auto 16 / 9`) is for replaced elements: use their natural ratio when it is known, otherwise the given one.

## Preventing layout shift

Browsers compute an image's aspect ratio from its `width` and `height` HTML attributes before it loads (via a UA style `aspect-ratio: auto attr(width) / attr(height)`), so writing them avoids content jumping when the image arrives:

```html
<img src="photo.jpg" width="1200" height="800" alt="" style="width: 100%; height: auto">
```

The image then reserves `width ÷ 1.5` of height immediately.

## Old technique: padding hack

Before `aspect-ratio`, a wrapper with `height: 0; padding-top: 56.25%` reserved 16:9 space because percentage padding refers to the containing block's width, and children were absolutely positioned inside. It still appears in legacy code.

## Interview questions

- What do `min-content`, `max-content` and `fit-content` mean?
- How is height computed for `width: 320px; aspect-ratio: 16 / 9`?
- When is `aspect-ratio` ignored?
- Why can content make an `aspect-ratio` box taller, and how do you prevent it?
- How do `width`/`height` attributes on `<img>` prevent layout shift?
