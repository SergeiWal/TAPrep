## Absolute and relative lengths

CSS has one practical absolute unit, `px` (a reference pixel of 1/96 inch, not a device pixel — on a 2× screen one CSS pixel covers four device pixels). `cm`, `in`, `pt` exist for print. Everything else is relative to something:

| Unit | Relative to |
|---|---|
| `em` | The element's own computed `font-size`; for `font-size` itself — the parent's font size |
| `rem` | The root element's (`html`) font size |
| `%` | Depends on the property: width → containing block width, `font-size` → parent font size, `line-height` → own font size |
| `ch` / `ex` | Width of "0" / x-height of the current font |
| `lh` / `rlh` | Computed line height of the element / of the root |
| `vw` / `vh` | 1% of the viewport width / height |
| `vmin` / `vmax` | The smaller / larger of `vw` and `vh` |
| `svh` / `lvh` / `dvh` | Small / large / dynamic viewport height |
| `cqw` / `cqh` / `cqi` / `cqb` | 1% of the size of the nearest size container |

## em compounding

Because `em` refers to the inherited font size, nested `em` sizes multiply:

```css
html { font-size: 16px; }
.menu { font-size: 1.25em; }   /* 20px */
.menu .menu { font-size: 1.25em; } /* 25px — compounding */
.menu li { padding: 0.5em; }   /* 0.5 × this element's font size */
```

`rem` avoids compounding, so it is the usual choice for font sizes and spacing scales; `em` is useful when something should scale with the component's own text (icon size next to a label, padding of a button).

## Respect user font settings

Users can change the browser's default font size. Sizes in `rem`/`em` follow that preference; `html { font-size: 16px }` or font sizes in `px` override it and hurt accessibility. Leave the root font size alone (or use a percentage like `100%`) and size type in `rem`.

## Viewport units on mobile

On mobile browsers the visible area changes as the address bar collapses. `100vh` equals the **large** viewport, so a full-height hero is partly hidden behind the toolbar when it is expanded.

| Unit | Height used |
|---|---|
| `svh` | Toolbars expanded (smallest visible area) |
| `lvh` | Toolbars retracted (largest) |
| `dvh` | The current one; changes while scrolling |

`min-height: 100svh` is a safe full-screen section; `dvh` can cause relayouts while the user scrolls.

## Percentages: the surprising cases

- `padding` and `margin` percentages refer to the containing block's **width**, even top and bottom.
- `height: %` needs a parent with a definite height.
- `transform: translate(50%)` refers to the element's **own** size — the basis of the classic centering trick.
- `top`/`bottom` percentages on positioned elements refer to the containing block's height.

## Computed and used values

A relative length is turned into an absolute one during computation: `2em` becomes pixels in the computed value and is then inherited as pixels. Percentages that depend on layout (`width: 50%`) stay percentages in the computed value and become pixels only in the used value, after layout.

## Interview questions

- What is the difference between `em` and `rem`, and why do `em` sizes compound?
- Why is setting `html { font-size: 10px }` bad for accessibility?
- Why does `100vh` misbehave on mobile, and what do `svh`, `lvh` and `dvh` mean?
- What does a percentage `padding-top` refer to?
- What does `translate(-50%)` refer to compared with `left: 50%`?
