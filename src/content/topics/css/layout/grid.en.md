## A two-dimensional layout

CSS Grid defines **rows and columns at once**. The container declares tracks; items are placed into cells or areas spanning several cells, and items in the same row or column align with each other.

```css
.page {
  display: grid;
  grid-template-columns: 240px 1fr;
  grid-template-rows: auto 1fr auto;
  gap: 16px;
  min-height: 100svh;
}
```

Terminology: **grid lines** (numbered from 1, and from −1 at the end), **tracks** (rows or columns between lines), **cells**, **areas** (rectangles of cells) and **gaps** (gutters between tracks).

## Track sizes

| Value | Meaning |
|---|---|
| `200px`, `20%`, `10rem` | Fixed or relative length |
| `auto` | Sized by content; also stretches to take leftover space when no `fr` track exists |
| `min-content` / `max-content` | Narrowest / widest content size |
| `fit-content(300px)` | Like `auto`, but no larger than 300px |
| `minmax(100px, 1fr)` | At least 100px, at most a share of free space |
| `1fr` | One share of the **free space** left after fixed tracks and gaps |

## How fr works

`fr` tracks share the space that remains after non-flexible tracks and gaps:

```
container 1000px, columns: 200px 1fr 2fr, gap 20px (two gaps)
free = 1000 − 200 − 40 = 760 → 1fr = 760 / 3 ≈ 253.33
columns: 200, 253.33, 506.67
```

If the sum of `fr` factors is less than 1, each track gets only its fraction of the free space (`0.5fr` alone takes half), mirroring `flex-grow`.

The trap: `1fr` is really `minmax(auto, 1fr)`, and `auto` as a minimum means min-content. A long word or a wide image in one column makes it wider than its share, and the columns become unequal or overflow. Use `minmax(0, 1fr)` when tracks must be equal:

```css
.columns { grid-template-columns: repeat(3, minmax(0, 1fr)); }
```

## Placing items

By default items fill cells one by one in row order (auto-placement). Explicit placement uses line numbers, spans or named areas:

```css
.hero   { grid-column: 1 / -1; }      /* from the first line to the last */
.side   { grid-row: 2 / span 2; }     /* start at line 2, span two rows */
.banner { grid-area: 1 / 2 / 3 / 4; } /* row-start / column-start / row-end / column-end */
```

Negative line numbers count from the end of the **explicit** grid only.

## Named areas

`grid-template-areas` draws the layout as text; each string is a row, each word a cell, `.` an empty cell. Areas must be rectangles.

```css
.page {
  grid-template-areas:
    "header header"
    "sidebar main"
    "footer footer";
}
header { grid-area: header; }
aside  { grid-area: sidebar; }
main   { grid-area: main; }
footer { grid-area: footer; }

@media (width < 40rem) {
  .page { grid-template-areas: "header" "main" "sidebar" "footer"; grid-template-columns: 1fr; }
}
```

Rearranging areas in a media query changes the visual layout without touching HTML — keep the DOM order logical for keyboard and screen reader users.

## Alignment

Grid uses the Box Alignment properties on both axes: `justify-items`/`align-items` align items inside their cells, `justify-content`/`align-content` align the whole grid inside the container when tracks do not fill it, and `place-items: center` centers every item in its cell.

## Interview questions

- What does `1fr` distribute, and how do you compute track sizes with fixed tracks and gaps?
- Why can `1fr` columns be unequal, and what fixes it?
- How do `grid-column: 1 / -1` and `span` work?
- What are the rules for `grid-template-areas`?
- When would you choose grid over flexbox?
