## Two different caches

"Caching" in bundlers means two unrelated things:

| | Long-term caching | Build cache |
|---|---|---|
| Who benefits | users' browsers | developers and CI |
| What is cached | emitted files | intermediate build results: resolved paths, loader output, parsed modules, chunk and hash data |
| Mechanism | content hashes in file names | memory or disk storage inside the bundler |

This article is about the second: making the next build faster by reusing the work of the previous one.

## Memory cache and incremental builds

In watch mode and the dev server, the compiler stays alive between rebuilds and keeps results in memory (`cache: true`, the development default in both tools). When one file changes, only that module is rebuilt and the rest of the graph is reused. Rspack goes further with **incremental** passes: later phases such as chunk graph building, hashing and code generation also update only the affected parts. In Rspack 2 this is the top-level `incremental` option (it was `experiments.incremental` in 1.x).

The memory cache is lost when the process exits, so every cold start — opening the project in the morning, every CI job — rebuilds everything.

## Persistent cache

A persistent cache writes results to disk and reads them on the next start.

```js
// webpack 5
export default {
  cache: {
    type: 'filesystem',
    buildDependencies: { config: [import.meta.filename] },
    version: process.env.APP_VERSION,
  },
};
```

```js
// Rspack 2 (the option was experiments.cache in Rspack 1.x)
export default {
  cache: {
    type: 'persistent',
    buildDependencies: [import.meta.filename],
    version: 'v1',
    storage: { type: 'filesystem', directory: 'node_modules/.cache/rspack' },
  },
};
```

Both are off in production mode by default and must be enabled explicitly.

## Invalidation: the part that matters

A cache is only useful if it is never wrong. Three mechanisms decide whether a stored entry is still valid:

1. **File snapshots.** For each cached module the bundler records its source files and dependencies with timestamps and/or content hashes. On the next build, a changed snapshot invalidates the entry.
2. **Managed paths.** Checking every file in `node_modules` would be slow, so packages there are assumed immutable and are validated by the `version` in their `package.json` (`snapshot.managedPaths`). Editing a file inside `node_modules` by hand is therefore not noticed — clear the cache after patching.
3. **Build dependencies and version.** If the config, a loader or a plugin changes, every result may be wrong. `buildDependencies` lists the files whose change discards the whole cache (always include the config file; the Rspack CLI adds it automatically). `version` is a string you change to discard the cache for reasons the bundler cannot see — for example, an environment variable that affects `DefinePlugin`.

The classic bug is a config that reads `process.env.X` without putting it into `version` or `name`: the build keeps serving results produced with the old value.

## Separate caches for separate builds

Builds with different configs must not share a cache. Webpack uses `cache.name` (by default `${config.name}-${mode}`), Rspack uses `cache.name` as well, so client and server builds or development and production builds keep separate entries.

## In CI

Restoring `node_modules/.cache/rspack` (or `.cache/webpack`) between CI runs gives most of the benefit of warm local builds. Key the CI cache on the lockfile and the config so a dependency upgrade starts clean, and keep it small: Rspack 2.1+ removes entries unused for `maxAge` (seven days by default).

## Other ways to speed up a build

| Technique | Effect |
|---|---|
| Lazy compilation (`lazyCompilation` in Rspack 2, `experiments.lazyCompilation` in webpack) | dev server compiles async chunks and entries only when the browser requests them |
| Rust-based loaders and minifiers (SWC, Lightning CSS) | replace Babel, Terser and PostCSS work in Node.js |
| Narrow `include` and `resolve.extensions` | fewer files go through loaders, fewer filesystem lookups |
| Cheaper `devtool` in development | `eval-cheap-module-source-map` instead of full `source-map` |
| Profile before optimizing | Rsdoctor shows time per loader and plugin; webpack's `ProgressPlugin` with `profile` |

## Interview questions

- What is the difference between long-term caching and a build cache?
- How does the persistent cache know an entry is stale? What are `buildDependencies` and `version` for?
- Why are edits inside `node_modules` not picked up by the cache?
- How do you speed up CI builds with Rspack or webpack?
