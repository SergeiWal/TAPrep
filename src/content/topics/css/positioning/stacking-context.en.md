## z-index is not global

The classic bug: a modal with `z-index: 9999` appears **under** a header with `z-index: 2`. The reason is that `z-index` values are compared only among siblings in the same **stacking context**. A stacking context is a group of elements painted together as one layer; once its root is placed, nothing inside can rise above elements outside.

```html
<main style="position: relative; z-index: 1">
  <div class="modal" style="position: fixed; z-index: 9999">…</div>
</main>
<header style="position: relative; z-index: 2">…</header>
```

`main` creates a stacking context at level 1, `header` sits at level 2. The modal's 9999 only orders it **inside** `main`, so the whole `main` layer — modal included — paints below the header.

## What creates a stacking context

| Trigger |
|---|
| The root element (`<html>`) |
| `position: absolute` or `relative` with `z-index` other than `auto` |
| `position: fixed` or `sticky` (always) |
| A flex or grid item with `z-index` other than `auto` |
| `opacity` less than 1 |
| `transform`, `translate`, `scale`, `rotate`, `perspective`, `filter`, `backdrop-filter`, `clip-path`, `mask` other than `none` |
| `mix-blend-mode` other than `normal` |
| `isolation: isolate` |
| `will-change` naming any property that would create one |
| `contain: layout`, `paint`, `strict` or `content`; `container-type: size` or `inline-size` |
| Elements in the top layer (modal dialogs, popovers, fullscreen); `view-transition-name` |

Many of these are added for unrelated reasons — an `opacity` fade, a `transform` animation, a `will-change` hint — and silently trap `z-index` of descendants.

## Painting order inside a stacking context

From back to front:

1. The background and borders of the element that forms the context.
2. Descendant stacking contexts with **negative** `z-index` (most negative first).
3. In-flow, non-positioned block boxes.
4. Floats.
5. Inline content (text, inline boxes).
6. Positioned descendants with `z-index: auto` or `0`, and stacking contexts with `z-index: 0`, in DOM order.
7. Stacking contexts with **positive** `z-index`, lowest first; ties in DOM order.

So without any `z-index`, a later positioned element paints over an earlier one, and any positioned element paints over non-positioned siblings. A child with `z-index: -1` goes behind its parent's content but stays in front of the parent's background **if** the parent forms a stacking context; otherwise it can fall behind the parent entirely.

## Debugging and fixing

- Find the ancestors of both elements and the first stacking contexts they belong to; compare those contexts' `z-index`, not the elements'.
- Use `isolation: isolate` on a component root to create a context deliberately, so its internal `z-index` values cannot leak out or be affected by others.
- Move overlays out of the trapping ancestor (a portal) or into the top layer (`<dialog>.showModal()`, `popover`), which paints above everything regardless of `z-index`.
- Keep a small scale of z-index tokens (`--z-dropdown`, `--z-modal`) instead of arms races with 9999.

Browser DevTools can show stacking contexts (for example the 3D view / Layers panel in Chromium).

## Interview questions

- Why can an element with `z-index: 9999` render below one with `z-index: 2`?
- Name five properties that create a stacking context.
- What is the painting order inside a stacking context?
- What does `isolation: isolate` do, and when is it useful?
- Does `z-index` work on a non-positioned flex item?
