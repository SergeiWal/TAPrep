## Margin collapsing

In normal block flow, vertical margins that touch each other **collapse** into a single margin instead of adding up. Horizontal margins never collapse.

```css
h2 { margin-bottom: 24px; }
p  { margin-top: 16px; }
/* the gap between h2 and p is 24px, not 40px */
```

The resulting size:

| Margins | Result |
|---|---|
| All positive | The largest |
| All negative | The most negative |
| Mixed | Largest positive + most negative (e.g. `30px` and `-10px` → `20px`) |

## When margins collapse

1. **Adjacent siblings** — the bottom margin of one block and the top margin of the next.
2. **Parent and first/last child** — if nothing separates them: no border, no padding, no inline content, no clearance, and (for the bottom) no explicit `height`/`min-height`. The child's top margin then "leaks" out of the parent:

```html
<section style="background: #eee">
  <h1 style="margin-top: 40px">Title</h1>
</section>
<!-- the 40px appears above the grey section, not inside it -->
```

3. **Empty blocks** — a block with no content, padding, border or height collapses its own top and bottom margins together.

## When they do not collapse

- Flex items and grid items (their containers establish a flex/grid formatting context).
- Floats and absolutely positioned elements.
- `inline-block` elements.
- Between an element that establishes a **block formatting context** and its children.
- When padding, border or content separates parent and child.

This is one reason modern layouts with `display: flex; flex-direction: column; gap` feel predictable: no collapsing, `gap` is exactly what you wrote.

## Block formatting context (BFC)

A BFC is an independent layout region for block boxes. Inside it, blocks are laid out vertically, and floats are positioned; outside layout does not interfere. A BFC:

- **contains its floats** — the parent's height includes floated children;
- **prevents margin collapsing** with its children;
- **does not overlap floats** outside it — a BFC next to a float shrinks beside it instead of wrapping under.

What establishes a BFC:

| Trigger | Side effects |
|---|---|
| `display: flow-root` | None — created exactly for this |
| `overflow` other than `visible`/`clip` | Clips content, may add scrollbars |
| `float`, `position: absolute/fixed` | Takes the element out of flow |
| `display: inline-block`, `table-cell` | Changes display |
| `contain: layout`, `content` or `paint` | Containment |
| Flex and grid items, multicolumn containers | — |

```css
.media { display: flow-root; }   /* contains the floated image, no clipping */
```

`display: flow-root` replaced the old "clearfix" hack (`::after { content: ''; display: table; clear: both }`) and the `overflow: hidden` trick, which cut off shadows and dropdowns.

## Interview questions

- When do vertical margins collapse, and how is the resulting size computed?
- Why does a child's top margin appear outside its parent, and how do you prevent it?
- Do margins collapse between flex items?
- What is a block formatting context, and what does it change?
- Why is `display: flow-root` better than `overflow: hidden` for containing floats?
