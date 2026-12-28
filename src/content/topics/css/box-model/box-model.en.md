## Four areas of a box

Every element generates a box made of four nested areas:

```
┌──────────── margin ────────────┐
│ ┌────────── border ──────────┐ │
│ │ ┌──────── padding ───────┐ │ │
│ │ │        content         │ │ │
│ │ └────────────────────────┘ │ │
│ └────────────────────────────┘ │
└────────────────────────────────┘
```

- **content** — text, images, child boxes; sized by `width`/`height` (or `inline-size`/`block-size`);
- **padding** — space inside the border; takes the element's background;
- **border** — drawn around the padding;
- **margin** — space outside the border, transparent; may be negative; vertical margins of blocks can collapse.

## box-sizing

`box-sizing` decides which box `width` and `height` describe:

| | `content-box` (initial) | `border-box` |
|---|---|---|
| `width` means | Content only | Content + padding + border |
| Rendered width of `width: 200px; padding: 20px; border: 5px` | 250px | 200px (content shrinks to 150px) |
| Mental model | "Add padding on top" | "The box I asked for" |

```css
*, *::before, *::after {
  box-sizing: border-box;
}
```

This reset is near-universal because percentages and padding then combine predictably: `width: 50%` with any padding still takes exactly half of the container. If padding plus border exceed the declared `border-box` width, the content size clamps at zero and the box grows.

Margins are never part of either box: two `width: 50%` columns with `margin: 0 8px` overflow even with `border-box`. Use `gap` in flex or grid instead.

## Percentages refer to the containing block

- `width: 50%` → half of the containing block's width.
- `height: 50%` → half of its height, but only if that height is definite; otherwise it behaves as `auto`.
- `padding` and `margin` percentages — **all four sides** — refer to the containing block's **width** (in horizontal writing modes). That is why `padding-top: 56.25%` made 16:9 boxes before `aspect-ratio`.

## Block and inline boxes

`display` has an outer and an inner part. The outer type decides how the box takes part in its parent's flow:

| Outer display | Behaviour |
|---|---|
| `block` | Starts on a new line, fills the available inline size, vertical margins apply and can collapse |
| `inline` | Flows within a line; `width`/`height` ignored; vertical padding and borders are drawn but do not push lines apart; vertical margins have no effect |
| `inline-block` | Flows within a line like a word but is sized like a block |

## Logical properties

Physical properties (`width`, `margin-left`) are tied to the screen; logical ones follow the writing mode: `inline-size`, `block-size`, `margin-inline-start`, `padding-block`, `inset-inline`. In right-to-left or vertical text, logical properties keep layouts correct without overrides.

## Debugging

DevTools' box model diagram shows each area's size. `outline` (unlike `border`) does not take space, so it is safe for debugging and focus indicators.

## Interview questions

- What is the difference between `content-box` and `border-box`?
- What is the rendered width of `width: 300px; padding: 10px; border: 2px` in each mode?
- What do percentage paddings refer to?
- Why does `height: 50%` sometimes do nothing?
- How do vertical margins and padding behave on inline elements?
