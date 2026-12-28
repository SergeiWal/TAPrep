## Code splitting across builds

Dynamic import splits one build into chunks. **Module Federation** goes further: it lets an application load modules from **another, separately built and deployed application** at run time, and share libraries such as React between them. It is the usual foundation for micro-frontends in the webpack and Rspack world.

Two roles:

- a **remote** exposes modules: `./Button`, `./CheckoutPage`;
- a **host** consumes them: `import('checkout/CheckoutPage')`.

One build can be both.

```js
// checkout/rspack.config.mjs — the remote
new rspack.container.ModuleFederationPlugin({
  name: 'checkout',
  filename: 'remoteEntry.js',
  exposes: { './CheckoutPage': './src/CheckoutPage.tsx' },
  shared: { react: { singleton: true, requiredVersion: '^19.0.0' } },
});

// shell/rspack.config.mjs — the host
new rspack.container.ModuleFederationPlugin({
  name: 'shell',
  remotes: { checkout: 'checkout@https://checkout.example.com/remoteEntry.js' },
  shared: { react: { singleton: true, requiredVersion: '^19.0.0' } },
});
```

## How it works at run time

1. The remote's build emits `remoteEntry.js`, a small **container**: it knows the remote's chunks and exposes two functions, `init(shareScope)` and `get(moduleName)`.
2. When the host first needs `checkout/…`, its runtime loads `remoteEntry.js` like any other script.
3. The host calls `init` with its **share scope** — a registry of shared libraries and their versions provided by every container on the page.
4. `get('./CheckoutPage')` loads the remote's chunks for that module and returns a factory. For each shared dependency the remote uses, the runtime picks a version from the share scope.

From the host's point of view `import('checkout/CheckoutPage')` is just another async chunk — it lives on another server and was built by another team.

## Shared dependencies

`shared` prevents two copies of React (which breaks hooks) and reduces download size.

| Option | Meaning |
|---|---|
| `singleton: true` | only one version may be loaded on the page; the highest provided one wins, with a warning if it does not satisfy someone's range |
| `requiredVersion: '^19.0.0'` | the range this build accepts; defaults to the version in `package.json` |
| `strictVersion: true` | throw instead of warning when the range is not satisfied |
| `eager: true` | put the shared module into the initial chunk instead of a separate async chunk |
| `import: false` | do not bundle a fallback; rely on another container to provide it |

Without `singleton`, each consumer gets the highest version that satisfies its own range, falling back to its own bundled copy.

## The async boundary

Shared module negotiation is asynchronous: the runtime must load `remoteEntry.js` files and fill the share scope before anyone executes `react`. If the entry module imports React statically, React would be needed before negotiation finishes, and you get the error "Shared module is not available for eager consumption". The standard fix is a one-line entry:

```js
// index.js
import('./bootstrap');
// bootstrap.js contains the real app: import React …; createRoot(…)
```

The dynamic import gives the runtime a point to resolve shared modules first. `eager: true` is the alternative, at the price of shipping the dependency in the initial chunk.

## Module Federation 2.0 and Rspack

Webpack 5 introduced Module Federation; the community project `@module-federation/enhanced` develops version 2.0 on top of it, with runtime plugins, preloading, dynamic TypeScript type hints and Chrome DevTools support. Rspack offers:

- `rspack.container.ModuleFederationPlugin` — built in, the "v1.5" feature set (expose, consume, share, runtime plugins) without extra packages;
- `ModuleFederationPlugin` from `@module-federation/enhanced/rspack` — version 2.0;
- `ModuleFederationPluginV1` — the webpack-compatible original, no longer developed.

Rspack 2 adds `shared[...].treeShaking`, which prunes a shared library to the exports actually used, falling back to the full library when the pruned build cannot be used. In Rspack 2, `@module-federation/runtime-tools` became an optional peer dependency that must be installed explicitly.

## Trade-offs

Federation gives independent deploys, but at a price: version skew between teams, runtime failures instead of build failures when a remote changes its API, extra requests for `remoteEntry.js`, and harder local development. Use it for genuinely independent applications, not to split one codebase.

## Interview questions

- What are a host and a remote, and what is inside `remoteEntry.js`?
- What problem does `singleton` solve for React?
- Why does a federated app need `import('./bootstrap')` in its entry?
- How does a host decide which version of a shared library to use?
