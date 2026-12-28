## The top layer

The **top layer** is a browser-managed layer painted above the whole document, outside every stacking context. Elements enter it through browser APIs, not CSS:

- `<dialog>` opened with `showModal()`;
- elements with the `popover` attribute when shown (`showPopover()` or a `popovertarget` button);
- an element in fullscreen (`requestFullscreen()`).

Because the top layer is above everything, `z-index` and ancestors' `overflow`, `transform` or `opacity` cannot trap these elements — the problems portals solve in frameworks disappear.

```html
<button popovertarget="menu">Menu</button>
<div id="menu" popover>…</div>

<dialog id="confirm">
  <form method="dialog"><button>OK</button></form>
</dialog>
<script>document.querySelector('#confirm').showModal();</script>
```

Extra behaviour you get for free:

| | Modal `<dialog>` | `popover="auto"` |
|---|---|---|
| Top layer | Yes | Yes |
| Rest of the page inert | Yes | No |
| Closes on `Escape` | Yes | Yes |
| Light dismiss (click outside) | `closedby="any"` | Yes |
| `::backdrop` pseudo-element | Yes | Yes |
| Focus management | Moves focus into the dialog, returns it on close | Returns focus on close |

Style the backdrop and open state with `::backdrop` and `:popover-open` / `[open]`. Since top-layer elements are rendered in the order they were added, the last opened one is on top.

## Anchor positioning

Placing a tooltip or menu next to its trigger used to need JavaScript (Popper, Floating UI) to measure positions on scroll and resize. **CSS anchor positioning** expresses it declaratively:

```css
.trigger { anchor-name: --menu-anchor; }

.menu {
  position: absolute;               /* or fixed */
  position-anchor: --menu-anchor;
  top: anchor(bottom);              /* menu's top = anchor's bottom edge */
  left: anchor(left);
  /* or the shorthand grid: position-area: bottom span-right; */
  position-try-fallbacks: flip-block; /* flip above when there is no room below */
}
```

- `anchor-name` names an element as an anchor (a dashed ident).
- `position-anchor` picks the default anchor for a positioned element; the `anchor()` function in inset properties reads the anchor's edges; `anchor-size()` reads its dimensions.
- `position-area` places the element in a 3×3 grid around the anchor (`top`, `bottom`, `left span-all`…).
- `position-try-fallbacks` lists alternative positions tried when the element would overflow — `flip-block`, `flip-inline` or custom `@position-try` rules.

Popovers and anchors fit together: a popover invoked by a button gets an implicit anchor reference to it in supporting browsers. Anchor positioning shipped in Chromium first and has been arriving in the other engines; check current support and keep a fallback position for older browsers.

## Choosing a technique

| Need | Tool |
|---|---|
| Modal confirmation, blocks the page | `<dialog>.showModal()` |
| Menu, tooltip, non-modal popup | `popover` + anchor positioning |
| Overlay inside a component | `position: absolute` in a positioned container |
| Framework without these APIs | Portal + JavaScript positioning |

## Interview questions

- What is the top layer, and which elements are rendered in it?
- Why does a modal `<dialog>` not need `z-index` or a portal?
- What is the difference between a modal dialog and a popover?
- How does `anchor()` position an element relative to another element?
- What do `position-area` and `position-try-fallbacks` do?
