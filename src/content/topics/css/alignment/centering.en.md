## Pick the method by context

"How do you center a div?" has many correct answers; the interviewer wants to hear that the right one depends on the layout context and on whether the element's size is known.

## 1. Grid: the shortest

```css
.parent {
  display: grid;
  place-items: center;   /* align-items + justify-items */
  min-height: 300px;
}
```

Every child is centered in its cell on both axes. `place-content: center` instead centers the whole group of tracks — the difference appears with several children (stacked in the middle versus each in its own row spread across the container).

## 2. Flexbox

```css
.parent {
  display: flex;
  justify-content: center;   /* main axis */
  align-items: center;       /* cross axis */
}
```

Good when several items should sit in a centered row. With `flex-direction: column` the two properties swap axes.

## 3. Auto margins

- In block layout `margin-inline: auto` centers a block **horizontally** if it has a width smaller than the container (`width`, `max-width` or `fit-content`). Vertical auto margins resolve to 0 in block flow.
- Inside a flex or grid container `margin: auto` centers the item on **both** axes, because auto margins absorb free space there.

```css
.container { max-width: 70ch; margin-inline: auto; }
.flex-parent > .child { margin: auto; }
```

## 4. Absolute positioning

When the element must be taken out of flow (an overlay, a badge, a spinner over content):

```css
/* known or intrinsic size */
.modal {
  position: fixed;
  inset: 0;
  margin: auto;
  width: min(90vw, 500px);
  height: fit-content;
}

/* unknown size, classic */
.spinner {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}
```

`inset: 0` + `margin: auto` works because auto margins share the remaining space within the inset-modified containing block — but only if the box has a size smaller than that space. The `translate` trick works for any size because translate percentages refer to the element's own box; it can make text blurry on non-integer pixel offsets.

## 5. Text and inline content

- `text-align: center` centers inline content (text, images, inline-blocks) inside a block.
- For a single line of text, `line-height` equal to the container height centers it vertically — fragile with wrapping text.
- `align-content: center` on a block container (new) centers its content vertically without changing the display type.

## 6. Legacy

`display: table-cell; vertical-align: middle` was the pre-flexbox way to center vertically. You will meet it in old code.

| Situation | Method |
|---|---|
| One child, both axes | Grid `place-items: center` |
| A row of items | Flexbox `justify-content` + `align-items` |
| A fixed-width column of text | `max-width` + `margin-inline: auto` |
| Overlay out of flow | `position: absolute/fixed; inset: 0; margin: auto` or `translate(-50%, -50%)` |
| Text in a block | `text-align: center` |
| Content of a block, vertically | `align-content: center` |

## Optical centering

Mathematical centering can look off: a play icon's triangle looks left-heavy, text with no descenders looks too high. Small manual offsets (or `text-box-trim` for text) are a legitimate final step.

## Interview questions

- Name four ways to center an element both horizontally and vertically.
- Why does `margin: auto` center vertically inside flex but not in block flow?
- When would you use `translate(-50%, -50%)` instead of `inset: 0; margin: auto`?
- What is the difference between `place-items: center` and `place-content: center`?
- How do you center a block of text horizontally without centering the text lines?
