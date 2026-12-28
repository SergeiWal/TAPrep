## A one-dimensional layout

Flexbox lays out items along **one axis** at a time. `display: flex` makes an element a flex container and its children flex items.

- The **main axis** follows `flex-direction`: `row` (default, inline direction), `row-reverse`, `column`, `column-reverse`.
- The **cross axis** is perpendicular to it.

```css
.toolbar {
  display: flex;
  flex-direction: row;
  gap: 8px;
  align-items: center;
}
```

Because axes follow the writing mode, `row` runs right to left in RTL languages without extra CSS.

## Container properties

| Property | What it does |
|---|---|
| `flex-direction` | Main axis direction |
| `flex-wrap` | `nowrap` (default) keeps one line and shrinks items; `wrap` moves items to new lines |
| `flex-flow` | Shorthand for direction + wrap |
| `justify-content` | Distributes free space on the main axis: `flex-start`, `center`, `space-between`, `space-around`, `space-evenly` |
| `align-items` | Aligns items on the cross axis within a line: `stretch` (default), `center`, `flex-start`, `baseline` |
| `align-content` | Distributes lines on the cross axis when wrapping (needs free cross space) |
| `gap` | Space between items and lines, without margins at the edges |

## Item properties

| Property | What it does |
|---|---|
| `flex-grow` | Share of positive free space the item takes |
| `flex-shrink` | How much it gives up when space is short (weighted by its basis) |
| `flex-basis` | Starting main size before growing or shrinking |
| `flex` | Shorthand: `flex: 1` = `1 1 0%`, `flex: auto` = `1 1 auto`, `flex: none` = `0 0 auto` |
| `align-self` | Overrides `align-items` for one item |
| `order` | Visual order; does not change tab order or screen reader order |

## Auto margins

An `auto` margin in a flex container absorbs all free space in its direction, before `justify-content` runs. It is the cleanest way to push one item away:

```css
.nav { display: flex; gap: 1rem; }
.nav .logout { margin-inline-start: auto; }   /* sticks to the end */
```

`margin: auto` on a single item centers it on both axes.

## The min-width: auto trap

Flex items have `min-width: auto` (on the main axis), which resolves to their **min-content** size. A long word, URL or wide child therefore prevents an item from shrinking and makes the row overflow:

```css
.card-body { flex: 1; min-width: 0; }   /* allow shrinking below content size */
.card-body p { overflow-wrap: anywhere; }
```

The same applies to `<pre>` and tables inside flex items. In column layouts it is `min-height: auto`.

## When to choose flexbox

| Flexbox | Grid |
|---|---|
| Content-out: item sizes drive the layout | Layout-in: tracks are defined first |
| One axis; wrapped lines are independent | Two axes; rows and columns align |
| Toolbars, navigation, chips, media objects | Page layouts, galleries, forms with aligned labels |

Wrapped flex lines do not align with each other: in a wrapped card list the last row's cards stretch differently. That is the moment to switch to grid.

## Accessibility of visual order

`order`, `row-reverse` and `column-reverse` change only the visual order. Keyboard focus and screen readers follow the DOM, so a large mismatch confuses users. Keep the DOM in a logical order and use visual reordering sparingly.

## Interview questions

- What are the main and cross axes, and how does `flex-direction` change them?
- What is the difference between `justify-content`, `align-items` and `align-content`?
- What do `flex: 1`, `flex: auto` and `flex: none` expand to?
- Why does a flex item with a long URL overflow, and how do you fix it?
- How do you push the last item in a row to the end?
