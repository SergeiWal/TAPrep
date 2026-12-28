## Why contrast is measured

Text that is too close in lightness to its background is hard to read for people with low vision, colour vision deficiencies, on a phone in sunlight or on a cheap screen. WCAG defines a measurable **contrast ratio** so teams can check designs objectively instead of arguing about taste.

## Relative luminance

Contrast is computed from the **relative luminance** of the two colours — their perceived lightness on a 0–1 scale:

1. Convert each sRGB channel to 0–1: `c = value / 255`.
2. Linearise it (undo the gamma curve): `c ≤ 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ^ 2.4`. (WCAG 2.x text uses 0.03928 as the threshold; the difference does not affect 8-bit colours in practice.)
3. Weight the channels by how sensitive the eye is to them: `L = 0.2126 R + 0.7152 G + 0.0722 B`.

Green dominates: pure green `#00ff00` has luminance 0.7152, pure blue `#0000ff` only 0.0722.

## Contrast ratio

```
ratio = (L_lighter + 0.05) / (L_darker + 0.05)
```

It ranges from **1:1** (identical colours) to **21:1** (black on white). The `+ 0.05` models ambient light reflected from the screen.

```js
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
```

## WCAG thresholds

| Content | AA | AAA |
|---|---|---|
| Normal text | 4.5:1 | 7:1 |
| Large text (≥ 24px, or ≥ 18.66px bold) | 3:1 | 4.5:1 |
| UI components and meaningful graphics (borders of inputs, icons, focus indicators) — SC 1.4.11 | 3:1 | — |
| Disabled controls, decorative images, logos | Exempt | Exempt |

Common examples: `#777` on white is about 4.48:1 — it fails AA for body text by a hair; `#767676` is the lightest grey that passes (4.54:1). Placeholder text, light-grey captions and text over images are the usual failures.

## Checking contrast

- Chrome DevTools: the colour picker in the Styles pane shows the ratio with AA/AAA lines and suggests passing colours; the Accessibility pane and Lighthouse report failures; the Rendering tab can emulate vision deficiencies.
- For text over images or gradients, check the worst area, or add an overlay/scrim.
- Test dark mode separately: a palette that passes in light mode often fails when inverted.

## Beyond the ratio

- Do not convey information **only** with colour (SC 1.4.1): add text, icons or patterns for errors and states.
- The WCAG 2 formula is known to misjudge some pairs (especially dark backgrounds and coloured text). **APCA**, the candidate method for future WCAG 3, measures lightness contrast depending on font size and weight and polarity (light-on-dark versus dark-on-light). It is not a legal requirement today; DevTools can show it as an experiment.
- Respect `prefers-contrast: more` and `forced-colors: active`, where the user's system colours replace yours.

## Interview questions

- How is the WCAG contrast ratio calculated?
- What ratios are required for normal text, large text and UI components at level AA?
- Why does green contribute most to luminance?
- How do you ensure contrast for text over an image?
- What is APCA, and how does it differ from the WCAG 2 formula?
