## Two passes over the chain

A loader chain is not run once, but twice. Before the normal right-to-left pass there is a **pitching** pass that goes left to right and calls each loader's optional `pitch` method.

```js
// use: ['a-loader', 'b-loader', 'c-loader']
a.pitch → b.pitch → c.pitch → read file → c(normal) → b(normal) → a(normal)
```

```js
export default function (source) {
  return `${source}\n// processed with data: ${this.data.value}`;
}

export function pitch(remainingRequest, precedingRequest, data) {
  data.value = 42; // available as this.data in the normal phase of the same loader
}
```

`pitch` receives:

| Argument | Meaning for `b-loader` in `a!b!c!./file.js` |
|---|---|
| `remainingRequest` | `c-loader!./file.js` — what comes after it (absolute paths in reality) |
| `precedingRequest` | `a-loader` — what comes before it |
| `data` | an object shared with the same loader's normal function as `this.data` |

## Short-circuiting

If a `pitch` **returns a value** (anything except `undefined`), the runner stops going right: the remaining loaders' pitches, the reading of the file and their normal functions are all skipped. The returned value is passed to the normal function of the loader *to the left* of the one that pitched, and the normal pass continues from there.

```text
use: [a, b, c], b.pitch returns "X"

a.pitch → b.pitch ⇒ "X" → a(normal)("X") → result
           (c.pitch, the file, c and b normal are skipped)
```

This is the whole point of pitching: a loader can decide that it does not need the transformed content at all — only the request string — and replace the module with code that asks for the rest of the chain later.

## The classic example: `style-loader`

`style-loader` injects CSS into the page with a `<style>` tag. It must run in the browser, but `css-loader` produces a JavaScript module that exports the CSS text. If `style-loader` worked in the normal phase it would receive JavaScript source as a string and would have to evaluate it. Instead it does its work in `pitch`:

```js
export function pitch(remainingRequest) {
  const request = JSON.stringify(this.utils.contextify(this.context, '!!' + remainingRequest));
  return `
    import content from ${request};
    import inject from 'style-loader/runtime/injectStylesIntoStyleTag.js';
    inject(content);
    export default content.locals;
  `;
}
```

The returned module imports the same file again with an inline request: `!!css-loader!./file.css`. The `!!` prefix disables all configured loaders, so `style-loader` is not applied a second time and the rule does not loop. The second request runs only `css-loader` and produces the CSS module; the first returns the injecting code. `MiniCssExtractPlugin.loader` uses the same trick to execute the CSS module at build time and extract the result into a `.css` file.

## Other uses of pitch

- **Caching loaders** (`cache-loader` in webpack 4): in `pitch`, look up a cached result for the remaining request and return it, skipping all expensive loaders.
- **Worker loaders**: return a module that creates a `Worker` pointing at a separate compilation of the remaining request.
- **Preparing data**: compute something once in `pitch` and read it in the normal phase via `this.data`.

## Pitching and enforce groups

Pitching visits loaders in the reverse of the normal order: `post → inline → normal → pre`. So a `post` loader pitches first and can short-circuit everything, including `pre` loaders, which is why `style-loader` must sit to the left of `css-loader` and why putting it into an `enforce: 'pre'` rule breaks it.

## Rspack support

Rspack's loader runner supports `pitch`, `this.data` and short-circuiting with the same semantics, so `style-loader`, `mini-css-extract-plugin`'s loader and `CssExtractRspackPlugin.loader` all work.

## Interview questions

- In what order are `pitch` and normal functions called for `use: [a, b, c]`?
- What happens when `b.pitch` returns a value?
- Why does `style-loader` do its work in `pitch`, and why does it request `!!css-loader!…`?
- How do `pitch` and the normal phase of one loader share data?
