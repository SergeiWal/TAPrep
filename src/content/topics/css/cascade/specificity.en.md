## Specificity as three numbers

Specificity measures how precisely a selector targets an element. It is a triple **(A, B, C)** compared column by column from the left:

| Column | Counts |
|---|---|
| A | ID selectors `#id` |
| B | Classes `.x`, attribute selectors `[type="text"]`, pseudo-classes `:hover`, `:nth-child()` |
| C | Type selectors `div`, pseudo-elements `::before` |
| — | `*`, combinators (` `, `>`, `+`, `~`) and `:where()` add nothing |

```css
#nav .item a:hover     /* (1, 2, 1) */
ul li.active           /* (0, 1, 2) */
a[href^="http"]::after /* (0, 1, 2) */
*                      /* (0, 0, 0) */
```

`(1, 0, 0)` beats `(0, 15, 0)`: columns do not overflow into each other. Comparing `(0,1,2)` with `(0,1,2)` is a tie, and order of appearance decides.

## Functional pseudo-classes

| Selector | Specificity |
|---|---|
| `:is(a, b)`, `:not(a, b)`, `:has(a, b)` | The **most specific** argument |
| `:nth-child(2n of .x)` | One pseudo-class plus the most specific selector after `of` |
| `:where(a, b)` | Always `(0, 0, 0)` |

```css
:is(#main, .content) p   /* (1, 0, 1): #main counts even when .content matched */
:where(#main, .content) p /* (0, 0, 1) */
.btn:not(.primary)        /* (0, 2, 0) */
```

`:where()` is the tool for low-specificity defaults that are easy to override — libraries wrap their selectors in it.

## Nesting

Native CSS nesting resolves `&` like `:is()` of the parent selector list:

```css
#app, .card {
  & .title { color: red; }
}
/* = :is(#app, .card) .title → (1, 1, 0) for both .card .title and #app .title */
```

This differs from Sass, which expands `#app .title, .card .title` with separate specificities.

## What is outside specificity

- The `style` attribute is not "specificity 1,0,0,0" in the modern spec; it is an earlier cascade step (element-attached styles), so it beats any selector of the same origin and importance.
- `!important` is not specificity either; it changes the origin/importance step.
- Cascade layers are compared before specificity.
- Inheritance is not part of the cascade at all: an inherited value loses to any declaration that matches the element itself, even `* { color: black }`.

```html
<div id="box" style="color: green">
  <p>Text</p>
</div>
<style>
  #box { color: red; }  /* loses to the inline style on the div */
  p { color: blue; }    /* wins for <p>: a direct match beats inheritance */
</style>
```

## Keeping specificity low

High specificity makes overrides escalate. Practical rules: style with single classes (BEM, CSS Modules), avoid IDs in CSS, avoid qualifying classes with tags (`div.card`), use `:where()` for defaults and layers for priority, and treat `!important` as a last resort or for utilities that must always win.

## Interview questions

- How is specificity calculated, and why does one ID beat any number of classes?
- What is the specificity of `:is(#a, .b)`, `:where(#a)` and `:not(.x)`?
- Does the `style` attribute participate in specificity?
- Why does `* { color: black }` override a colour inherited from a parent with an ID selector?
- How does native nesting compute specificity differently from Sass?
