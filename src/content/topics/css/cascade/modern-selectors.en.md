## :has() — the relational selector

`:has()` matches an element if the relative selector inside it matches something relative to that element. It is often called the "parent selector", but it can look at descendants, children and following siblings.

```css
/* a card that contains an image */
.card:has(img) { grid-template-rows: 200px auto; }

/* a label followed directly by a required input */
label:has(+ input:required)::after { content: ' *'; }

/* a form field group with an invalid input */
.field:has(input:user-invalid) { border-color: crimson; }

/* page-level state: lock scrolling while a dialog is open */
body:has(dialog[open]) { overflow: hidden; }
```

Notes:

- Specificity is that of the most specific argument: `.card:has(#hero)` is `(1, 1, 0)`.
- `:has()` cannot be nested inside another `:has()`, and pseudo-elements are not allowed inside it.
- It replaces many cases that used to need JavaScript to toggle a parent class.
- Browsers optimise it, but very broad selectors like `*:has(.x)` on huge DOMs can still be costly to invalidate.

## :is() and :where()

Both take a selector list and match any of its items, shortening repetitive selectors:

```css
:is(h1, h2, h3):hover { color: var(--accent); }
article :where(ul, ol) { padding-inline-start: 1.25em; }
```

| | `:is()` | `:where()` |
|---|---|---|
| Specificity | Most specific argument | Always zero |
| Typical use | Grouping in your own styles | Library defaults, resets |
| Invalid item in the list | Ignored (forgiving) | Ignored (forgiving) |

Forgiving parsing matters: in a plain selector list `a, b:unknown` the whole rule is dropped when one part is invalid; inside `:is()` only the invalid part is ignored.

## :not()

`:not()` accepts a selector list: `button:not(.primary, .ghost)`. Its specificity is the most specific argument, so `:not(#id)` adds an ID's weight even though it matches "everything else".

## Native nesting

CSS now supports nesting without a preprocessor:

```css
.card {
  padding: 1rem;

  & .title { font-weight: 600; }     /* descendant */
  &:hover { box-shadow: var(--shadow); }
  .icon { inline-size: 1rem; }       /* & is implied for descendants */

  @media (width >= 40rem) {
    padding: 2rem;                   /* nested at-rule applies to .card */
  }
}
```

Differences from Sass:

- `&` behaves like `:is(<parent list>)`, so specificity is computed per list as a whole;
- string concatenation like `&__title` (BEM suffixes) is **not** supported — `&__title` is not valid CSS nesting;
- nesting is resolved by the browser at runtime, not compiled away.

## Other useful pseudo-classes

| Selector | Matches |
|---|---|
| `:focus-visible` | Focus that should be visible (keyboard) |
| `:focus-within` | An element containing the focused element |
| `:user-invalid` | Invalid field after the user interacted with it |
| `:nth-child(2 of .item)` | The second child among those matching `.item` |
| `:empty` | No children, not even text |

## Interview questions

- What can `:has()` express that was impossible in CSS before?
- How do `:is()` and `:where()` differ, and when do you use each?
- What is a "forgiving" selector list?
- How does native nesting differ from Sass nesting?
- What is the specificity of `.a:has(#b)` and of `:not(.x, #y)`?
