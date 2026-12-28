## A font is designed on an em square

Glyphs are drawn in font units on a grid called the **em square**. Its size is the font's `unitsPerEm` (UPM) — commonly 1000 or 2048. When you set `font-size: 100px`, one em-square unit becomes `100 / UPM` pixels.

The font file also stores vertical metrics, measured from the baseline:

- **ascender** — how far above the baseline the font reaches;
- **descender** — how far below (a negative number);
- **lineGap** — extra recommended space between lines;
- **x-height** and **cap height** — the height of lowercase "x" and capitals.

Ascender and descender are often larger than the em square: accents and descenders need room. For a font with UPM 1000, ascender 1100, descender −540, at `font-size: 100px`:

```
content area = (1100 + 540) / 1000 × 100px = 164px
```

The **content area** is the height of an inline box's background — why a `<span>` with a background looks taller than its font size, and why two fonts at the same `font-size` take different heights.

## line-height and the virtual area

The height used for line layout is not the content area but `line-height`:

- the inline box's **virtual area** has height = `line-height`;
- **leading** = `line-height − content area`, split in half above and below (**half-leading**), so text sits in the middle of its line;
- the leading can be negative: with `line-height: 1` and the font above, the virtual area is 100px while the content area is 164px, so glyphs overflow the line by 32px on each side.

```css
p { font-size: 100px; line-height: 1.2; }
/* virtual area 120px; half-leading = (120 − 164) / 2 = −22px */
```

`line-height: normal` uses the font's own metrics: roughly `(ascender + |descender| + lineGap) / UPM × font-size`. It therefore differs between fonts and platforms — set an explicit unitless value for predictable layout.

## The line box

Each line of text forms a **line box**. Its height spans from the top of the highest virtual area to the bottom of the lowest one among the inline boxes on the line, after vertical alignment. This is why:

- a larger inline element (a big `<span>`, an inline image) makes that line taller;
- two inline boxes with different fonts but the same `line-height` can still produce a taller line, because their baselines are aligned and their half-leadings differ.

```html
<p style="line-height: 24px">Text <span style="font-family: Other">mixed</span> fonts</p>
<!-- the line can end up taller than 24px when the fonts' metrics differ -->
```

## Units tied to the font

| Unit | Based on |
|---|---|
| `em` | font-size (the em square) |
| `ex` | x-height |
| `cap` | cap height |
| `ch` | advance width of "0" |
| `lh` / `rlh` | computed line height of the element / root |

## Trimming the extra space

Designers measure spacing from the cap height or x-height, while CSS adds half-leading and the content area overflow above and below text. `text-box-trim` and `text-box-edge` (shipping in recent browsers, `text-box` shorthand) cut the space above the cap height and below the baseline:

```css
h1 { text-box: trim-both cap alphabetic; }
```

Before that, people used negative margins computed from the font's metrics (the technique iamvdo describes and tools like Capsize automate).

## Interview questions

- What is the em square, and how do font units become pixels?
- Why does a `<span>` with a background look taller than its `font-size`?
- What are the virtual area, leading and half-leading?
- Why can `line-height: normal` differ between fonts?
- Why can a line become taller than `line-height` when fonts are mixed?
