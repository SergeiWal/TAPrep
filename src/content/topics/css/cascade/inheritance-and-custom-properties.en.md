## Inheritance

When the cascade finds no declaration for a property on an element, the value comes from **inheritance** (for inherited properties) or from the property's **initial value** (for the rest).

| Inherited by default | Not inherited |
|---|---|
| `color`, `font-*`, `line-height`, `letter-spacing`, `text-align`, `white-space`, `visibility`, `cursor`, `list-style`, custom properties | `margin`, `padding`, `border`, `background`, `width`, `height`, `display`, `position`, `overflow`, `opacity` |

The rule of thumb: typography inherits, box and layout properties do not. What is inherited is the parent's **computed value**: for `font-size: 2em` the child inherits the resolved pixel size, not "2em". A unitless `line-height: 1.5` inherits as a factor, while `line-height: 150%` inherits as a fixed length computed from the parent's font size — a classic source of cramped text in children with larger fonts.

## Global keywords

Every property accepts these values:

| Keyword | Result |
|---|---|
| `inherit` | Take the parent's computed value, even for non-inherited properties |
| `initial` | The property's initial value from the spec (`display: initial` is `inline`, not `block`) |
| `unset` | `inherit` for inherited properties, `initial` otherwise |
| `revert` | Roll back to the previous origin — usually the browser default |
| `revert-layer` | Roll back to the value from the previous cascade layer |

```css
button { all: unset; }          /* drop every style, including UA ones */
.prose a { color: revert; }     /* back to the browser's link colour */
```

## Custom properties

Custom properties (`--name`) are properties whose value is an arbitrary token sequence, read with `var()`:

```css
:root {
  --brand: #4f46e5;
  --space: 8px;
}
.button {
  background: var(--brand);
  padding: calc(var(--space) * 2);
  color: var(--button-text, white);   /* fallback when --button-text is not set */
}
.dark { --brand: #818cf8; }          /* redefine for a subtree */
```

Key properties:

- They **cascade and inherit** like any inherited property, so redefining one on an element changes it for the whole subtree — the basis of theming.
- They are resolved at **computed-value time** on each element where they are used, not where they are defined.
- If the substituted value is invalid for the property (`--size: red; width: var(--size)`), the declaration is **invalid at computed-value time** and the property behaves as `unset` — it does not fall back to an earlier declaration.
- They can be read and written from JavaScript: `el.style.setProperty('--x', '10px')`, `getComputedStyle(el).getPropertyValue('--x')`.

## @property

By default the browser does not know a custom property's type, so it cannot animate it and inherits it everywhere. `@property` registers a typed property:

```css
@property --angle {
  syntax: '<angle>';
  inherits: false;
  initial-value: 0deg;
}
.spinner {
  background: conic-gradient(from var(--angle), red, blue);
  transition: --angle 1s;
}
.spinner:hover { --angle: 180deg; }   /* now it animates smoothly */
```

| | Unregistered `--x` | Registered with `@property` |
|---|---|---|
| Type checking | No | Yes, by `syntax` |
| Animation/transition | Jumps discretely | Interpolates |
| Inheritance | Always | Controlled by `inherits` |
| Invalid value | Invalid at computed-value time | Falls back to `initial-value` |

## Interview questions

- Which properties are inherited, and what exactly does a child inherit?
- What is the difference between `initial`, `unset` and `revert`?
- Why is a unitless `line-height` preferred?
- What happens when a `var()` substitution produces an invalid value?
- What does `@property` add to a custom property?
