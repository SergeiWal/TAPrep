## What vertical-align does

`vertical-align` aligns **inline-level boxes** (text, `<img>`, `inline-block`, `inline-flex`) within their line box, and the content of table cells. It does nothing to block boxes, flex items or grid items — the most common reason "vertical-align: middle doesn't work".

## Values relative to the parent

The reference is usually the parent's **baseline** and font metrics:

| Value | The box is placed so that… |
|---|---|
| `baseline` (initial) | its baseline sits on the parent's baseline |
| `middle` | its vertical midpoint is at the parent's baseline + half the parent's x-height |
| `text-top` | its top aligns with the top of the parent's content area |
| `text-bottom` | its bottom aligns with the bottom of the parent's content area |
| `sub` / `super` | its baseline moves to the parent's subscript / superscript position |
| `<length>` | its baseline is raised (positive) or lowered (negative) by the length |
| `<percentage>` | the same, as a percentage of the element's own `line-height` |

## Values relative to the line box

- `top` — the top of the box aligns with the top of the line box;
- `bottom` — the bottom aligns with the bottom of the line box.

These depend on the whole line, so a big element can change where others end up.

## Where is the baseline of a box?

- Text: the font's baseline.
- An image or other replaced element: its **bottom margin edge**.
- An `inline-block`: the baseline of its **last line box**; if it has no in-flow line boxes or its `overflow` is not `visible`, the bottom margin edge.

This explains two classic surprises.

**The gap under images.** An image sits on the baseline, and the line reserves space below the baseline for descenders (g, p, y). The image appears to have a few pixels of empty space under it.

```css
img { display: block; }        /* not inline anymore */
/* or */
img { vertical-align: middle; } /* or top / bottom */
```

**Misaligned inline-blocks.** Two `inline-block` cards with different amounts of text align by the baseline of their last lines, so the shorter card sits lower. Set `vertical-align: top` on them — or use flexbox.

## middle is not "centered"

`middle` aligns to the parent's baseline plus half its x-height — roughly the middle of lowercase letters, not the middle of the line box. An icon with `vertical-align: middle` next to text looks centered on lowercase text and slightly low next to capitals. For pixel-perfect icon alignment, use `inline-flex` with `align-items: center`, or an offset like `vertical-align: -0.125em`.

## Computing positions

With y measured downward from the parent's baseline (negative = above):

```
baseline (image of height h): top = −h
middle:                       top = −xHeight/2 − h/2
length L:                     top = −h − L
text-top:                     top = −parentAscent
text-bottom:                  top = parentDescent − h
```

For an icon 16px tall next to text with x-height 8px, `middle` puts the icon's top at −4 − 8 = −12px, i.e. 12px above the baseline and 4px below it.

## Table cells

In `display: table-cell`, `vertical-align: top | middle | bottom` aligns the cell content within the row — the origin of the old vertical centering technique.

## Interview questions

- Which elements does `vertical-align` apply to?
- Why is there a gap under an inline image, and how do you remove it?
- How is `vertical-align: middle` computed, and why does it not center in the line box?
- Where is the baseline of an `inline-block`?
- What is the difference between `top` and `text-top`?
