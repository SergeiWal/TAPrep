## Three ways to split code

Code splitting means not shipping everything in one file. Webpack and Rspack give three tools:

| Tool | What it splits | Decided by |
|---|---|---|
| Several `entry` points | separate pages or apps | you, in the config |
| `optimization.splitChunks` | shared and vendor code out of existing chunks | heuristics (size, sharing, request count) |
| Dynamic `import()` | code needed later | you, in the source |

Dynamic import is the one that changes what the user downloads first, so it has the largest effect on load time.

## `import()` creates a chunk

```js
button.addEventListener('click', async () => {
  const { renderChart } = await import('./chart.js');
  renderChart(data);
});
```

`import()` returns a promise of the module namespace. The bundler treats its argument as an **asynchronous edge** in the module graph: `chart.js` and everything it imports synchronously go into a new **async chunk**, loaded only when the line runs. In React the same mechanism powers `React.lazy(() => import('./Settings'))` and route-level splitting in routers.

## How modules are assigned to chunks

The bundler builds a **chunk graph** from the module graph:

1. Each entry creates a chunk group with an initial chunk; the chunk gets every module reachable from the entry through synchronous edges.
2. Each `import()` creates a new chunk group whose chunk gets every module reachable from the import target through synchronous edges — **except modules that are already available**, because a parent chunk (the one that executed `import()`, or one of its ancestors) is guaranteed to be loaded.
3. Imports inside async chunks repeat step 2 recursively.

So if `main` already contains `lodash` and the async `chart.js` also imports it, `lodash` is not copied into the async chunk. If two *sibling* async chunks both import `d3`, it is duplicated into both — removing that duplication is the job of `splitChunks`.

## Magic comments

Comments inside `import()` tune the chunk:

```js
import(
  /* webpackChunkName: "chart" */
  /* webpackPrefetch: true */
  './chart.js'
);
```

| Comment | Effect |
|---|---|
| `webpackChunkName: "name"` | readable chunk name, used in `[name]` |
| `webpackPrefetch: true` | after the parent loads, add `<link rel="prefetch">`: download in idle time for a likely *future* navigation |
| `webpackPreload: true` | load in parallel with the parent chunk (`<link rel="preload">`), for something needed *now* |
| `webpackMode: "lazy" \| "lazy-once" \| "eager" \| "weak"` | one chunk per module / one chunk for all matches / no new chunk / only if already loaded |
| `webpackExports: ["a", "b"]` | tree-shake the namespace to these exports |
| `webpackInclude`, `webpackExclude` | filter files for a dynamic expression |
| `webpackIgnore: true` | leave the `import()` to the browser untouched |

Rspack supports the same comments.

## Dynamic expressions

```js
const messages = await import(`./locales/${lang}.json`);
```

The bundler cannot know `lang`, so it creates a **context module**: it includes every file matching `./locales/*.json` and, in `lazy` mode, emits one chunk per file. A fully dynamic `import(url)` without any static part cannot be bundled — it falls back to a runtime error or, with `webpackIgnore`, a native import.

## Costs and failure modes

- Every split adds a request and a little runtime code. Splitting tiny modules makes things slower.
- Loading on interaction adds latency at the worst moment; prefetch on hover or idle hides it.
- After a deploy, an open tab may request an old chunk file that no longer exists — `ChunkLoadError`. Keep old assets for a while, or catch the error and reload the page.
- An `import()` inside a module that is itself in the entry chunk only helps if nothing else imports the target statically: one static import anywhere pulls the module back into the initial chunk.

## Interview questions

- What happens to the module graph and chunk graph when the bundler meets `import()`?
- Why is a module already in the parent chunk not duplicated into the async chunk, while it can be duplicated between sibling async chunks?
- What is the difference between `webpackPrefetch` and `webpackPreload`?
- How does the bundler handle `` import(`./locales/${lang}.json`) ``?
