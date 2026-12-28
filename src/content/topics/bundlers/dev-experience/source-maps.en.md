## Why source maps exist

The code the browser runs is not the code you wrote: TypeScript became JavaScript, JSX became function calls, modules were wrapped, concatenated and minified into one line. A **source map** is a JSON file that maps every position in the generated file back to a position in an original source, so DevTools and error trackers show `Button.tsx:42` instead of `main.js:1:58231`.

```js
//# sourceMappingURL=main.3f9a1c2e.js.map
```

The comment at the end of the bundle tells DevTools where the map is. A map can also be sent with the `SourceMap` HTTP header, or not referenced at all and uploaded to an error tracker.

## The format (v3)

```json
{
  "version": 3,
  "file": "main.js",
  "sources": ["webpack://app/./src/Button.tsx", "webpack://app/./src/index.ts"],
  "sourcesContent": ["export function Button() { … }", "…"],
  "names": ["Button", "render"],
  "mappings": "AAAA,SAASA;AACT,GAAG"
}
```

`mappings` is the clever part. Lines of the generated file are separated by `;`, segments within a line by `,`. Each segment has 1, 4 or 5 fields:

1. generated column;
2. index into `sources`;
3. original line;
4. original column;
5. index into `names` (optional).

Each field is stored as a **delta** from the previous value of the same field (the generated column resets at every new line; the others continue across lines) and encoded as **Base64 VLQ**: each Base64 character carries 5 bits of value and a continuation bit, and the lowest bit of the first character is the sign. `AAAA` means "column 0 of source 0, line 0, column 0"; `AACA` on the next line means "one line further down in the same source".

## `devtool` options

Webpack and Rspack choose how maps are produced with `devtool`. The names combine keywords:

| Keyword | Meaning |
|---|---|
| `source-map` | a separate `.map` file with full line and column mappings |
| `inline-` | embed the map as a data URL in the bundle (big files, no extra request) |
| `hidden-` | produce the `.map` but do not add the `sourceMappingURL` comment |
| `eval-` | wrap every module in `eval()` with its own `//# sourceURL` and map; rebuilds regenerate only changed modules |
| `cheap-` | map lines only, not columns; faster to generate |
| `module` | map through the loaders to the original source (without it you see loader output, e.g. transpiled JS) |
| `nosources-` | omit `sourcesContent`: stack traces map to file and line, but the source is not viewable |

| Value | Build speed | Quality | Typical use |
|---|---|---|---|
| `eval` | fastest | generated code per module | webpack development default |
| `eval-cheap-module-source-map` | fast rebuilds | original lines | large apps in development |
| `cheap-module-source-map` | medium | original lines | Rspack 2 development default |
| `eval-source-map` | slow first build, fast rebuilds | original lines and columns | development when columns matter |
| `source-map` | slowest | full | production with public maps |
| `hidden-source-map` | slowest | full, not referenced | production with maps uploaded to an error tracker |
| `false` | none | none | production default |

## Production choices

Shipping public source maps exposes the original source. Common policies:

- **`hidden-source-map` + upload**: the build produces maps, CI uploads them to Sentry or a similar service, and the deployed bundle has no `sourceMappingURL`. Users cannot fetch the source; error reports are still readable.
- **`source-map` behind access control**: maps are served only from an internal network.
- **`nosources-source-map`**: public maps with file names and lines but no code.

Map generation costs build time and memory, especially with full column mappings on a large app — another reason to keep production maps out of the dev loop.

## Debugging maps that "lie"

- Wrong lines after minification: a loader in the chain did not pass its input map (`this.callback(null, code, map)`); every loader must forward maps for `module` mappings to work.
- Paths like `webpack:///./src/…` that do not open in the editor: adjust `output.devtoolModuleFilenameTemplate`.
- A third-party library shows bundled code: add `source-map-loader` with `enforce: 'pre'` to pick up maps shipped in the package; Rspack supports it, and its `extractSourceMap` rule option covers the same need natively.

## Interview questions

- What is a source map, and how does the browser find it?
- What do `cheap`, `module`, `eval`, `hidden` and `nosources` mean in `devtool` values?
- Which `devtool` would you use in development and in production, and why?
- How are `mappings` encoded? Why are values stored as deltas?
