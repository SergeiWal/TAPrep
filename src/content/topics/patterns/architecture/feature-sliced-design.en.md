## What FSD is

Feature-Sliced Design (FSD) is an architectural methodology for frontend projects. It answers the question every growing app hits: *where does this file go, and what may it import?* Code is organised along three levels: **layers → slices → segments**.

## Layers

Layers are fixed and ordered from most specific (top) to most reusable (bottom):

| Layer | Contains | Example |
|---|---|---|
| `app` | app-wide setup: providers, router, global styles, store | `app/providers`, `app/router` |
| `processes` | *deprecated*: multi-page scenarios; move logic to features or app | — |
| `pages` | full pages / routes composed from lower layers | `pages/checkout` |
| `widgets` | large self-contained UI blocks | `widgets/header`, `widgets/order-summary` |
| `features` | user interactions that bring business value | `features/add-to-cart`, `features/auth-by-email` |
| `entities` | business entities | `entities/user`, `entities/product`, `entities/order` |
| `shared` | reusable code with no business meaning | `shared/ui/button`, `shared/api`, `shared/lib/date` |

A project does not need every layer; small apps often use `app`, `pages`, `entities`, `shared`.

## Slices and segments

Inside every layer except `app` and `shared`, code is split into **slices** by business domain: `entities/user`, `entities/product`, `features/add-to-cart`. Inside a slice (and directly inside `app` and `shared`) code is split into **segments** by technical purpose:

- `ui` — components;
- `model` — state, stores, business logic;
- `api` — requests;
- `lib` — helpers for this slice;
- `config` — constants and flags.

```
src/
  pages/product/            ui/ProductPage.tsx, index.ts
  widgets/product-card/     ui/ProductCard.tsx, index.ts
  features/add-to-cart/     ui/AddToCartButton.tsx, model/addToCart.ts, index.ts
  entities/product/         ui/ProductPrice.tsx, model/types.ts, api/getProduct.ts, index.ts
  shared/ui/button/         Button.tsx, index.ts
```

## The import rule

1. **A module may import only from layers strictly below its own.** A feature may use entities and shared; an entity may not use a feature; `shared` imports from nothing above it; nobody imports from `app`.
2. **Slices on the same layer must not import each other.** `features/add-to-cart` cannot import from `features/wishlist`; composition happens one layer up (a widget or page uses both). Imports within one slice are free.
3. **Each slice exposes a public API** (`index.ts`); other modules import only from it, never from internal files: `import { ProductPrice } from '@/entities/product'`, not `'@/entities/product/ui/ProductPrice'`.

Recent versions of the methodology allow explicit cross-imports between entities through a dedicated `@x` public API (`entities/order/@x/user.ts`), so that unavoidable entity relations stay visible.

These rules are checked automatically with the official `steiger` linter or ESLint boundaries plugins, so violations fail CI instead of code review.

## Why it helps

| Folder-by-type (`components/`, `hooks/`, `utils/`) | FSD |
|---|---|
| one change touches files in many folders | a feature lives in one slice |
| no rule about who may import whom | explicit, lint-checkable dependency direction |
| `utils` becomes a junk drawer | `shared` is only for business-agnostic code |
| hard to delete a feature | delete the slice, fix the page that composed it |

FSD is the frontend application of ideas from this topic: high cohesion inside a slice, low coupling between slices, layered dependencies pointing downwards, and a public API as a facade.

Costs: deciding whether something is a feature, entity or widget takes practice, and very small apps do not need it.

## Interview questions

- Name the FSD layers in order and what belongs to each.
- What are slices and segments?
- State the import rules. Why can two features not import each other, and where are they composed?
- Why does every slice expose a public API?
