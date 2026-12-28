## Components respond to their own space

A media query knows the viewport, but a card component may be placed in a wide main column, a narrow sidebar and a three-column grid on the same page. **Container queries** let a component adapt to the size of its container instead.

```css
.card-wrapper {
  container-type: inline-size;
  container-name: card;          /* optional; shorthand: container: card / inline-size */
}

.card { display: grid; gap: 1rem; }

@container card (width >= 400px) {
  .card { grid-template-columns: 120px 1fr; }
}
```

## Establishing a container

| `container-type` | Queryable sizes | Containment applied |
|---|---|---|
| `normal` (initial) | None (style queries only) | None |
| `inline-size` | Inline size (width in horizontal writing) | Inline-size containment |
| `size` | Both axes | Size containment on both axes |

Containment is the price: the container's size in the contained axis must not depend on its children, otherwise styles could change the size which changes the query — an infinite loop. Consequences:

- with `inline-size`, a container that would shrink-to-fit its content (an `inline-block`, an absolutely positioned element, a flex item with `flex: none`) collapses to zero width — give it a width from outside;
- with `size`, the container needs an explicit height too, so `inline-size` is the common choice;
- an element **cannot query itself**: put `container-type` on a wrapper and style the children.

A `container-type` of `inline-size` or `size` also applies layout containment, so the container becomes a new stacking context and a containing block for positioned descendants — remember it when debugging `z-index` and `position: fixed`.

## Querying

```css
@container (width > 30em) { … }                 /* nearest ancestor container of any name */
@container sidebar (orientation: portrait) { … }
@container card (300px <= width < 600px) { … }
```

Without a name, the query targets the nearest ancestor that is a size container. With a name, it looks for the nearest ancestor with that `container-name`. Supported features: `width`, `height`, `inline-size`, `block-size`, `aspect-ratio`, `orientation`, with range syntax.

## Container query units

| Unit | 1% of the container's… |
|---|---|
| `cqw` / `cqh` | width / height |
| `cqi` / `cqb` | inline size / block size |
| `cqmin` / `cqmax` | smaller / larger dimension |

```css
.card h2 { font-size: clamp(1rem, 4cqi, 2rem); }   /* scales with the card, not the viewport */
```

If no container ancestor exists, these units fall back to the small viewport units.

## Style queries

`@container style(--theme: dark) { … }` matches when a custom property on the container has a value. Style queries for custom properties work in Chromium and Safari; querying standard properties is not supported yet. Every element is a style container by default, so no `container-type` is needed.

## Media query or container query?

| Media query | Container query |
|---|---|
| Page-level layout: number of columns, navigation pattern | Component-level layout: card orientation, item density |
| User preferences (motion, colour scheme) | Space available to a component |
| Viewport units | Container units |

They work together: media queries arrange the page; container queries let components fit whatever space the page gives them.

## Interview questions

- What problem do container queries solve that media queries cannot?
- What is the difference between `container-type: inline-size` and `size`?
- Why can an element not query its own size?
- Why might a container with `container-type: inline-size` collapse to zero width?
- What are `cqi` units, and what do they fall back to?
