## The implicit grid

Tracks declared with `grid-template-*` form the **explicit grid**. When items do not fit — more items than cells, or an item placed on line 10 — the browser adds **implicit tracks**. Their size comes from `grid-auto-rows` / `grid-auto-columns` (default `auto`):

```css
.feed {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-auto-rows: minmax(120px, auto);   /* every extra row is at least 120px */
}
```

`grid-auto-flow` controls the auto-placement direction: `row` (default) fills rows, `column` fills columns, and `dense` lets later small items backfill holes left by larger ones — changing visual order relative to the DOM.

## repeat(), auto-fill and auto-fit

`repeat(count, track)` repeats a track list. With `auto-fill` or `auto-fit` the browser creates as many tracks as fit:

```css
.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}
```

This is a responsive gallery without media queries. The number of columns is the largest *n* for which `n × min + (n − 1) × gap ≤ container`, i.e. `n = floor((container + gap) / (min + gap))`, at least 1.

The difference appears when there are fewer items than columns:

| | `auto-fill` | `auto-fit` |
|---|---|---|
| Empty tracks | Kept; they occupy space | Collapsed to 0 |
| 2 items in a 1000px container with `minmax(200px, 1fr)` | Five ~200px columns, items take two of them | The two items stretch to ~500px each |
| Typical use | Keep a consistent column width | Let few items fill the row |

## Subgrid

Nested grids are independent: a card's inner rows do not know about its neighbours, so titles and buttons in a row of cards do not line up. `subgrid` makes a nested grid reuse the parent's tracks on an axis:

```css
.cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-auto-rows: auto auto 1fr auto;  /* image, title, text, button */
}
.card {
  display: grid;
  grid-row: span 4;
  grid-template-rows: subgrid;         /* inner rows = the parent's four rows */
}
```

Now each card's title row is as tall as the tallest title in that row of cards, and buttons align at the bottom. Subgrid inherits line names and gaps (gaps can be overridden).

## Overlapping and layering

Several items may occupy the same cell; they overlap in DOM order, and `z-index` works on grid items without `position`. This replaces many absolute-positioning tricks:

```css
.hero { display: grid; }
.hero > * { grid-area: 1 / 1; }        /* image and text in the same cell */
.hero .text { align-self: end; z-index: 1; }
```

## Masonry

A masonry layout (items packed into columns with different heights) is still being standardised for CSS (as a `display: grid-lanes` / grid masonry proposal). Until it is broadly available, use multi-column layout (`columns: 3`), which changes reading order, or JavaScript.

## Interview questions

- What is the implicit grid, and how are its tracks sized?
- How many columns does `repeat(auto-fill, minmax(200px, 1fr))` create in a 1000px container with a 16px gap?
- What is the difference between `auto-fill` and `auto-fit`?
- What problem does `subgrid` solve?
- What does `grid-auto-flow: dense` do, and what is its accessibility cost?
