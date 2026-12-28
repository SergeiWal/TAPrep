## What the cascade decides

Many declarations can target the same property of the same element. The **cascade** is the algorithm that picks one winner. It compares candidates by a list of criteria, and moves to the next criterion only when the current one is a tie:

1. **Origin and importance** — where the declaration comes from and whether it is `!important`.
2. **Context** — for Shadow DOM: which tree the rule comes from.
3. **Element-attached styles** — the `style` attribute beats selector-based rules of the same origin and importance.
4. **Cascade layers** — the order of `@layer`s.
5. **Specificity** — of the selector.
6. **Order of appearance** — the later declaration wins.

Specificity is only fifth: a rule in a higher-priority layer wins over a more specific rule in a lower layer.

## Origins and importance

There are three origins: **user-agent** (browser defaults), **user** (user style sheets, accessibility settings) and **author** (the site). With `!important` the order of origins is reversed, so users can always override authors for accessibility.

| Priority (highest first) |
|---|
| Transitions |
| `!important` user-agent |
| `!important` user |
| `!important` author |
| Animations (`@keyframes`) |
| Normal author |
| Normal user |
| Normal user-agent |

That is why an animation overrides normal styles but not `!important` ones, and a running transition wins over everything.

## Cascade layers

`@layer` lets you group author styles into named layers with an explicit order, independent of specificity and source order:

```css
@layer reset, base, components, utilities;

@layer reset {
  * { margin: 0; }
}

@layer components {
  .card .title { color: navy; }      /* specificity (0,2,0) */
}

@layer utilities {
  .text-red { color: red; }          /* (0,1,0) but wins: later layer */
}
```

Rules:

- The first time a layer name appears fixes its position; the `@layer a, b, c;` statement is the usual way to declare the order up front.
- For **normal** declarations, later layers win over earlier ones, and **unlayered styles win over all layers**.
- For **`!important`** declarations the order is reversed: earlier layers win, and important declarations in any layer beat important unlayered ones.
- Layers can be nested (`@layer framework.base`) and anonymous.
- Third-party CSS can be put into a layer on import: `@import url(lib.css) layer(vendor);`.

| Normal declarations | `!important` declarations |
|---|---|
| unlayered > `utilities` > `components` > `base` | `base` > `components` > `utilities` > unlayered |

## Why layers matter

Before layers, teams fought specificity: utility classes used `!important`, overrides grew longer selectors. With layers, the architecture decides who wins: reset < base < components < utilities. A one-class utility overrides a three-class component rule because it sits in a later layer.

## Order of appearance

When everything else ties, the declaration that appears later in the final document order wins — including order between `<link>` and `<style>` elements and imports.

```css
.btn { color: blue; }
.btn { color: green; }   /* wins: same specificity, later */
```

## Interview questions

- List the criteria of the cascade in order.
- Why does an `!important` user style beat an `!important` author style?
- Does an unlayered rule beat a rule inside a layer? What changes with `!important`?
- Can a low-specificity selector beat a high-specificity one? How?
- Where do animations and transitions sit in the cascade?
