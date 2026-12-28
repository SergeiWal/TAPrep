## The problem: one global namespace

Every CSS selector is global. In a large codebase two components named `.title` collide, a change in one file breaks a page somewhere else, and nobody dares to delete old rules. Every CSS architecture is a strategy for **scoping** styles and **ordering** them predictably.

## Naming conventions: BEM

BEM (Block, Element, Modifier) encodes the component in the class name:

```css
.card {}
.card__title {}
.card__title--large {}
```

It keeps specificity flat (one class) and makes ownership obvious, but relies on discipline: nothing prevents two teams from using the same block name.

## CSS Modules

CSS Modules make class names **locally scoped at build time**. Each `.module.css` file is compiled so that its classes get unique names, and the import gives you a map from local names to generated ones:

```css
/* Button.module.css */
.button { padding: 8px 16px; }
.primary { composes: button; background: var(--brand); }
:global(.dark) .button { color: white; }   /* opt out of scoping for one class */
```

```jsx
import styles from './Button.module.css';
<button className={styles.primary}>Save</button>;
// rendered: <button class="Button_primary__x7Ka3 Button_button__a91Qd">
```

- The generated name pattern is configurable, e.g. `[local]--[hash:base64:5]` in development (readable) and a short hash in production.
- `composes` reuses classes from the same or another module.
- `:global(...)` keeps a selector unscoped — for third-party classes or state classes set outside.
- Element selectors (`button {}`) and ids are not scoped — write classes.
- Unused classes are easy to find because every usage is an import; typed definitions can be generated for TypeScript.

## Utility-first

Frameworks like Tailwind provide small single-purpose classes composed in markup (`class="px-4 py-2 rounded bg-indigo-600"`). Pros: no naming, tiny CSS that does not grow with the app, consistent design tokens. Cons: verbose markup, a build step, and design changes spread across templates unless wrapped in components.

## CSS-in-JS

Libraries generate styles from JavaScript (styled-components, Emotion) at runtime or at build time (vanilla-extract, Linaria, StyleX). Runtime solutions cost JavaScript execution and style injection during rendering — React's `useInsertionEffect` exists for them — and complicate streaming SSR; zero-runtime ones compile to static CSS like CSS Modules.

## Native tools

| Tool | What it gives |
|---|---|
| `@layer` | Explicit order between reset, base, components, utilities, third-party CSS |
| `@scope (.card) to (.card__content) { … }` | Native scoping with a lower boundary ("donut scope") and proximity-based priority |
| Custom properties | Design tokens and theming at runtime |
| Shadow DOM | Hard encapsulation for web components |
| Native nesting | Grouping a component's rules without a preprocessor |

## Comparison

| Approach | Scoping | Runtime cost | Main risk |
|---|---|---|---|
| BEM | Convention | None | Collisions by mistake |
| CSS Modules | Build-time hashing | None | Global leaks via element selectors |
| Utility-first | No component CSS | None | Markup noise |
| Runtime CSS-in-JS | Generated classes | JS + injection | Performance, SSR complexity |
| `@scope` + `@layer` | Native | None | Browser support of `@scope` |

Whatever the tool, keep specificity low, put shared values in tokens, define layer order once, and colocate styles with components so they are deleted together.

## Interview questions

- Why is the global namespace a problem in large CSS codebases?
- How do CSS Modules scope class names, and what do `composes` and `:global` do?
- What are the trade-offs of utility-first CSS?
- What is the runtime cost of CSS-in-JS, and how do zero-runtime libraries avoid it?
- How do `@layer` and `@scope` help structure CSS?
