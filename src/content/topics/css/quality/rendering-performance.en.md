## The rendering pipeline

To turn DOM and CSS into pixels, the browser runs a pipeline for each frame:

1. **Style** — match selectors and compute styles for changed elements.
2. **Layout** — compute the geometry (size and position) of boxes.
3. **Paint** — record drawing commands (text, colours, borders, shadows, images) into layers.
4. **Composite** — the compositor thread combines layers, applying transforms and opacity, usually on the GPU.

A change to a CSS property re-runs the pipeline **from the earliest step it affects**:

| Property changed | Steps re-run | Examples |
|---|---|---|
| Geometry | Style → Layout → Paint → Composite | `width`, `height`, `top`, `left`, `margin`, `padding`, `border-width`, `font-size`, `display` |
| Appearance only | Style → Paint → Composite | `color`, `background-color`, `box-shadow`, `border-radius`, `outline`, `visibility` |
| Compositor-only | Style → Composite | `transform` (incl. `translate`, `scale`, `rotate`), `opacity`, often `filter` |

At 60 Hz each frame has about 16.7 ms, and the main thread also runs JavaScript. Animating layout properties forces layout on every frame for the element and often its neighbours; animating `transform` and `opacity` of an element on its own compositor layer can run on the compositor thread even when the main thread is busy.

```css
/* ❌ layout on every frame */
.drawer { transition: left 300ms; }
.drawer.open { left: 0; }

/* ✅ compositor-only */
.drawer { transform: translateX(-100%); transition: transform 300ms; }
.drawer.open { transform: translateX(0); }
```

## Layers and will-change

The browser promotes elements to their own compositor layer when it expects them to animate. `will-change: transform` hints this ahead of time and avoids a repaint when the animation starts. Costs: every layer uses GPU memory, and `will-change` also creates a stacking context and a containing block. Apply it to a few elements, shortly before animating, not to `*`.

## Layout thrashing

Reading geometry (`offsetHeight`, `getBoundingClientRect()`, `scrollTop`, `getComputedStyle`) after writing styles forces the browser to run layout **synchronously** to give a correct answer. Doing it in a loop multiplies the cost:

```js
// ❌ write, read, write, read… — a forced layout per item
items.forEach((el) => { el.style.width = box.offsetWidth + 'px'; });

// ✅ read everything, then write everything
const width = box.offsetWidth;
items.forEach((el) => { el.style.width = width + 'px'; });
```

Batch DOM reads and writes, and schedule visual changes in `requestAnimationFrame`. The FLIP technique (First, Last, Invert, Play) measures before and after a layout change and animates the difference with `transform`.

## Containment

- `contain: layout paint` (or `content`) tells the browser that an element's internals do not affect the outside, so changes inside do not invalidate the rest of the page.
- `content-visibility: auto` skips style, layout and paint for off-screen sections until they approach the viewport; pair it with `contain-intrinsic-size: auto 500px` so the scrollbar does not jump.

## Other costs

- Large `box-shadow` and `filter: blur()` areas are expensive to paint; animate the opacity of a pre-rendered shadow layer instead of the shadow itself.
- Very large or deeply nested DOMs make style recalculation slow; complex selectors matter less than the number of elements affected by a change.
- `transition: all` animates properties you did not intend, including layout ones.

## Measuring

Use the Performance panel: long purple "Layout" or "Recalculate Style" blocks, green "Paint" blocks and "Forced reflow" warnings show the culprits. The Rendering tab can flash repainted areas and show layer borders. Interaction to Next Paint (INP) is the field metric that reveals slow responses to input.

## Interview questions

- What are the steps of the rendering pipeline?
- Why is animating `transform` cheaper than animating `left` or `width`?
- What does `will-change` do, and what does it cost?
- What is layout thrashing, and how do you avoid it?
- What does `content-visibility: auto` do?
