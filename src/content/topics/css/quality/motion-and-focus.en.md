## Motion can hurt

Large movements, parallax, zooming transitions and autoplaying animation can trigger dizziness, nausea and migraines for people with vestibular disorders, and distract people with attention disorders. Operating systems offer a "reduce motion" setting, exposed to CSS as `prefers-reduced-motion`.

```css
.card { transition: transform 300ms ease, opacity 300ms ease; }
.card:hover { transform: translateY(-4px) scale(1.02); }

@media (prefers-reduced-motion: reduce) {
  .card { transition: opacity 300ms ease; }   /* keep feedback, drop the movement */
  .card:hover { transform: none; }
}
```

Guidelines:

- **Reduce, do not remove everything**: replace movement and scaling with fades or instant changes; keep feedback that communicates state.
- Some teams write motion **opt-in**: animations only inside `@media (prefers-reduced-motion: no-preference)`.
- Apply the same preference to JavaScript animation (`matchMedia`), smooth scrolling (`scroll-behavior: smooth` only under `no-preference`) and autoplaying video.
- WCAG 2.2.2 (Pause, Stop, Hide) requires a way to stop content that moves for more than five seconds; 2.3.3 (AAA) asks that motion triggered by interaction can be disabled.

## Focus must be visible

Keyboard users, switch users and screen magnifier users navigate by focus. WCAG 2.4.7 (AA) requires a visible focus indicator; WCAG 2.2 adds 2.4.11 Focus Not Obscured — the focused element must not be fully hidden by sticky headers or banners.

The classic anti-pattern:

```css
*:focus { outline: none; }   /* ❌ removes the only cue keyboard users have */
```

## :focus-visible

Designers often dislike focus rings after mouse clicks. `:focus-visible` matches only when the browser's heuristics decide focus should be shown — keyboard navigation, and always for text inputs — so you can style focus without showing rings on every click:

```css
:focus-visible {
  outline: 3px solid var(--focus-color);
  outline-offset: 2px;
}
button:focus:not(:focus-visible) { outline: none; }   /* only if you must */
```

| Selector | Matches |
|---|---|
| `:focus` | Any focused element, whatever the input method |
| `:focus-visible` | Focused, and the indicator should be visible (mostly keyboard) |
| `:focus-within` | An element that contains the focused element |

## Designing a good indicator

- Contrast of at least **3:1** against adjacent colours (SC 1.4.11); 2.4.13 Focus Appearance (AAA) also asks for a minimum area.
- Prefer `outline` to `box-shadow`: outlines do not affect layout, follow `border-radius` in modern browsers and remain visible in **forced colours mode**, where box shadows are removed. If you use `box-shadow`, add `outline: 2px solid transparent` so a ring still appears in forced colours.
- Use `outline-offset` so the ring does not blend into the component's border.
- A two-colour ring (dark outline plus light shadow) works on both light and dark backgrounds.
- Make sure sticky headers do not cover focused elements: `scroll-padding-top` on the scroll container keeps them visible.

## Related essentials

- Keep DOM order and visual order aligned so focus moves predictably.
- Targets should be at least 24×24 CSS pixels (WCAG 2.2, SC 2.5.8) — use padding, not just a small icon.
- `inert` makes content behind a custom modal unfocusable; `<dialog>.showModal()` does it automatically.

## Interview questions

- How should a site respond to `prefers-reduced-motion: reduce`?
- What is wrong with `*:focus { outline: none }`?
- What is the difference between `:focus` and `:focus-visible`?
- Why is `outline` better than `box-shadow` for focus indicators in forced colours mode?
- How do sticky headers interact with focus visibility?
