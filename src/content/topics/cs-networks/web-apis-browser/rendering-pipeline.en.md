## From bytes to pixels

The browser turns HTML and CSS into pixels in a series of stages. Knowing them explains why some changes are cheap and others make a page stutter.

```
HTML → DOM ┐
           ├→ Style → Layout → Paint → Composite → pixels on screen
CSS → CSSOM┘
```

1. **Parse**: HTML becomes the **DOM** tree; CSS becomes the **CSSOM**.
2. **Style**: the browser matches selectors and computes the final style of every element.
3. **Layout** (reflow): it computes geometry — the position and size of every box — starting from the viewport and flowing down the tree.
4. **Paint**: it records drawing operations (text, colours, borders, shadows, images) into layers.
5. **Composite**: the compositor thread combines layers, applying transforms and opacity, usually on the GPU, and puts the frame on screen.

At 60 Hz the browser has about **16.7 ms per frame** for all of this plus your JavaScript. Missing the budget drops frames (jank).

## What blocks the first render

- **CSS is render-blocking**: the browser does not paint until the CSSOM for blocking stylesheets is built, to avoid a flash of unstyled content. Keep critical CSS small, inline it for above-the-fold content, load the rest later; `media` attributes (`media="print"`) make stylesheets non-blocking for non-matching media.
- **Classic scripts are parser-blocking**: `<script src>` stops HTML parsing until it downloads and runs, and a script that reads styles also waits for pending CSS.

| Script | Downloads | Executes | Order |
|---|---|---|---|
| `<script>` | blocks parsing | immediately | document order |
| `<script async>` | in parallel | as soon as downloaded, may interrupt parsing | not guaranteed |
| `<script defer>` | in parallel | after parsing, before `DOMContentLoaded` | document order |
| `<script type="module">` | in parallel (with dependencies) | deferred by default | document order |

## What a change costs

Changing a property re-runs the pipeline **from the stage it affects**:

| Change | Stages re-run | Examples |
|---|---|---|
| Geometry | style → layout → paint → composite | `width`, `height`, `top`, `margin`, `font-size`, adding DOM nodes, changing text |
| Appearance only | style → paint → composite | `color`, `background`, `box-shadow`, `visibility` |
| Compositor-only | style → composite | `transform`, `opacity` (on an element with its own layer) |

That is why animations should use `transform` and `opacity`: they can run on the compositor thread even while the main thread is busy. Animating `top` or `width` re-runs layout every frame. `will-change: transform` hints the browser to promote an element to its own layer ahead of time; overusing it wastes memory. `content-visibility: auto` lets the browser skip rendering work for off-screen sections.

## Layout thrashing

Writes to the DOM mark layout as **dirty**; the browser recomputes it lazily, at the next frame. But **reading** a geometric property (`offsetHeight`, `getBoundingClientRect()`, `scrollTop`, `getComputedStyle`) while layout is dirty forces the browser to compute it **synchronously** right now: a **forced synchronous layout**. Interleaving reads and writes in a loop does this on every iteration:

```js
// thrashing: each read forces a layout because the previous write invalidated it
for (const el of items) {
  el.style.width = box.offsetWidth + 'px';   // read, then write
}

// batched: read everything first, then write everything
const width = box.offsetWidth;
for (const el of items) el.style.width = width + 'px';
```

Rules: batch reads before writes, cache measured values, do visual updates inside `requestAnimationFrame` (which runs right before the next style and layout), and use `ResizeObserver`/`IntersectionObserver` instead of polling geometry on scroll. Libraries like fastdom formalise the read/write split.

## Measuring

The DevTools **Performance** panel shows each frame's tasks: purple for style and layout ("Recalculate Style", "Layout", with a warning on forced reflows), green for paint and composite, yellow for scripting. The **Rendering** drawer can highlight repaints and layer borders.

**Core Web Vitals** connect the pipeline to user experience:

| Metric | Measures | Good |
|---|---|---|
| LCP, Largest Contentful Paint | when the main content appears | ≤ 2.5 s |
| INP, Interaction to Next Paint | delay from input to the next frame | ≤ 200 ms |
| CLS, Cumulative Layout Shift | unexpected movement of content | ≤ 0.1 |

Long JavaScript tasks hurt INP; late-loading images without `width`/`height` and injected banners hurt CLS; render-blocking resources and a slow server hurt LCP.

## Interview questions

- Describe the stages of the rendering pipeline.
- Why is CSS render-blocking and a classic script parser-blocking? How do `async` and `defer` differ?
- Which CSS properties are cheapest to animate and why?
- What is layout thrashing, and how do you fix it?
- What do LCP, INP and CLS measure, and what typically harms each?
