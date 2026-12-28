## One module for every layout

The CSS Box Alignment module defines the same alignment properties for flexbox, grid, block layout and (in newer engines) absolutely positioned boxes. Once you know three questions, the property names stop being confusing:

1. **Which axis?** `justify-*` works on the **inline axis** (the direction text runs, horizontal in English); `align-*` works on the **block axis** (the direction blocks stack, vertical). In flexbox `justify-*` follows the main axis instead.
2. **What is aligned?**
   - `*-content` — the content as a whole inside the container: tracks in grid, lines in flex, the content of a block container. It distributes **free space between and around** them.
   - `*-self` — one item inside its own **alignment area** (a grid area, a flex line).
   - `*-items` — set on the container, the default `*-self` for all children.
3. **Is there free space?** Alignment only moves things when there is room to move them.

`place-content`, `place-items`, `place-self` are shorthands for `align-* justify-*`.

## Support matrix

| Property | Block layout | Flexbox | Grid |
|---|---|---|---|
| `justify-content` | — | Main axis distribution | Columns inside the container |
| `align-content` | Vertical alignment of the content (newer browsers) | Lines (only when wrapping) | Rows inside the container |
| `justify-items` / `justify-self` | Not implemented by browsers for block boxes | **Ignored** | Item in its area, inline axis |
| `align-items` / `align-self` | — | Cross axis in the line | Item in its area, block axis |

The most common confusion: flex items cannot be positioned with `justify-self`. Along the main axis there is no per-item alignment area — the whole line is shared — so use `justify-content` or `auto` margins.

## Distribution values

For `justify-content`/`align-content` with free space `F` and `n` items:

| Value | Space before first / between / after last |
|---|---|
| `start` / `flex-start` | 0 / 0 / F |
| `center` | F/2 / 0 / F/2 |
| `end` / `flex-end` | F / 0 / 0 |
| `space-between` | 0 / F/(n−1) / 0 |
| `space-around` | F/2n / F/n / F/2n |
| `space-evenly` | F/(n+1) / F/(n+1) / F/(n+1) |

`gap` is added in addition to the distributed space. `space-between` with a single item behaves like `start`.

## Positional and baseline values

- `start`/`end` follow the writing mode; `flex-start`/`flex-end` follow the flex direction (they differ in `row-reverse`); `left`/`right` are physical.
- `baseline` and `last baseline` align text baselines across items — useful for a row of buttons with different font sizes.
- `stretch` (the default for `align-items`) stretches items with an `auto` size to fill the line or area.

## Overflow safety

When an item is larger than its container, `center` makes it overflow on **both** sides, and the part overflowing to the start (left/top) cannot be scrolled to. `safe center` falls back to `start` when the item would overflow; `unsafe` forces the requested alignment.

```css
.toolbar { display: flex; justify-content: safe center; }
```

## Block layout gets align-content

Modern browsers apply `align-content` to ordinary block containers, so vertically centering content no longer needs flex or grid:

```css
.hero { min-height: 50vh; align-content: center; }
```

## Interview questions

- What is the difference between `justify-*` and `align-*`?
- What do the `-content`, `-items` and `-self` suffixes mean?
- Why does `justify-self` not work on flex items, and what do you use instead?
- How does free space get distributed by `space-around` versus `space-evenly`?
- What problem does `safe center` solve?
