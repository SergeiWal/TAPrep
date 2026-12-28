## Five positioning schemes

| `position` | In normal flow? | Offsets (`top`, `inset`…) relative to | Typical use |
|---|---|---|---|
| `static` (initial) | Yes | Offsets ignored | Default |
| `relative` | Yes, space is kept | Its own normal position | Small nudges; a containing block for absolute children |
| `absolute` | No | Its containing block | Badges, dropdowns, overlays |
| `fixed` | No | The viewport (usually) | Sticky headers, toasts |
| `sticky` | Yes | Behaves as relative until a scroll threshold, then sticks within its scroll container | Section headers, table headers |

`inset` is the shorthand for `top`, `right`, `bottom`, `left`; `inset-inline`/`inset-block` are the logical versions.

## The containing block

Percentages and offsets are resolved against the **containing block**, which depends on `position`:

- `static`, `relative`, `sticky` — the content box of the nearest ancestor that is a block container or establishes a formatting context.
- `absolute` — the **padding box** of the nearest ancestor that is positioned (`position` other than `static`) **or** has `transform`, `translate`/`scale`/`rotate`, `perspective`, `filter`, `backdrop-filter`, `contain: layout`/`paint`, `container-type` (size containment) or `will-change` naming one of these. With no such ancestor — the initial containing block (the size of the viewport, at the top of the document).
- `fixed` — the viewport, **unless** an ancestor has `transform`, `perspective`, `filter`, `backdrop-filter`, `contain: paint`/`layout` or a matching `will-change`; then that ancestor becomes the containing block and the element scrolls with it.

```css
.card { position: relative; }          /* containing block for the badge */
.card .badge { position: absolute; top: 8px; right: 8px; }
```

The `fixed` exception surprises people: a `position: fixed` modal inside an animated container with `transform` stops being fixed to the viewport. Portals (rendering the modal at the end of `<body>`) or the top layer avoid it.

## Sizing absolutely positioned boxes

An absolutely positioned box shrinks to fit its content by default. Setting opposite offsets stretches it:

```css
.overlay { position: absolute; inset: 0; }               /* fills the containing block */
.sidebar { position: fixed; top: 0; bottom: 0; width: 280px; }
```

Percent `height` works on absolutely positioned elements even when the parent has no explicit height, because the containing block is the positioned ancestor's padding box, which has a definite size after layout.

## Sticky positioning

```css
th { position: sticky; top: 0; background: white; }
```

Rules that make sticky "not work":

- it needs a threshold (`top`, `bottom`, `left` or `right`);
- it sticks within its **nearest scrolling ancestor** — an ancestor with `overflow: hidden`, `auto` or `scroll` becomes that scroller, even if it does not actually scroll;
- it never leaves its parent: when the parent scrolls out, the sticky element goes with it;
- it needs space: a sticky element as tall as its parent has nowhere to move.

`overflow: clip` clips without creating a scroll container, so it does not break sticky.

## Offsets on relative elements

`position: relative; top: 10px` moves the box visually but keeps its original space in flow, so neighbours do not move. It is mainly used to create a containing block and a z-index context.

## Interview questions

- What is the difference between `relative`, `absolute`, `fixed` and `sticky`?
- How is the containing block of an absolutely positioned element found?
- Why does a `position: fixed` element sometimes scroll with the page?
- Why is a `position: sticky` header not sticking?
- What does `inset: 0` do on an absolutely positioned element?
