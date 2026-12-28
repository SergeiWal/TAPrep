## What a portal does

`createPortal(children, domNode, key?)` renders `children` into a different DOM node while keeping them in the same place of the **React tree**.

```jsx
import { createPortal } from 'react-dom';

function Modal({ open, onClose, children }) {
  if (!open) return null;
  return createPortal(
    <div className="backdrop" onClick={onClose}>
      <div className="dialog" onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>,
    document.body,
  );
}
```

The dialog's DOM is a child of `document.body`, but in React it is still a child of the component that rendered `Modal`.

## Why portals exist

CSS limits what a nested element can do visually:

- `overflow: hidden` or `overflow: auto` on an ancestor clips the element;
- an ancestor that creates a stacking context (`transform`, `opacity < 1`, `z-index` on a positioned element, `filter`) traps its `z-index`;
- `transform` on an ancestor changes the containing block of `position: fixed` descendants.

Modals, tooltips, dropdowns, toasts and context menus need to escape these constraints, so they are rendered near the root of the document.

## Two trees, two sets of rules

| Aspect | Follows the DOM tree | Follows the React tree |
|---|---|---|
| Layout, CSS inheritance, selectors | ✅ | |
| Context values | | ✅ |
| Synthetic event bubbling (`onClick` on an ancestor) | | ✅ |
| State and lifecycle | | ✅ |
| Native `addEventListener` on an ancestor DOM node | ✅ | |

Event bubbling through the React tree surprises people: a click inside a portal triggers `onClick` handlers on React ancestors even though, in the DOM, the portal is elsewhere. That is why the example stops propagation on the dialog — otherwise clicks inside it would reach the backdrop handler… and also any React parent handler. Conversely, a native listener on the original container does not see events from the portal.

## Accessibility

A portal moves DOM, not semantics. A modal still needs:

- `role="dialog"` and `aria-modal="true"`, with a label;
- focus moved into the dialog on open and returned to the trigger on close;
- focus trapped inside while open and `Escape` to close;
- the rest of the page made inert (`inert` attribute) while the modal is open.

The native `<dialog>` element opened with `showModal()` renders in the browser's **top layer**, which escapes stacking contexts without a portal and provides inertness and `Escape` handling. Popover API (`popover` attribute) does the same for non-modal popups. Portals remain useful for SSR-friendly layouts and libraries that need full control.

## Server rendering

`document` does not exist on the server. Create portals only on the client (for example after mount), or render into a node that exists in the server HTML.

## Interview questions

- What does `createPortal` change and what does it keep?
- Why do modals and tooltips need portals?
- Does a click inside a portal bubble to React ancestors' `onClick`?
- Does a portal see context from its React parent?
- What alternatives to portals do modern browsers provide?
