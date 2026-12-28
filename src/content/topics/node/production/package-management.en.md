## Semantic versioning

An npm package version has the form `MAJOR.MINOR.PATCH`. By the semver convention:

- **PATCH** means fixes with no API change;
- **MINOR** means new functionality, backward compatible;
- **MAJOR** means incompatible changes.

Versions below `1.0.0` are considered unstable: in `0.x` any MINOR bump may break the API. This is a convention, not a guarantee: a package author can break it by accident.

## Ranges in package.json

`dependencies` usually hold a range rather than an exact version, and npm resolves it at install time to the newest matching version.

| Spec | Means | Example of allowed versions |
|---|---|---|
| `1.2.3` | Exactly this version | `1.2.3` |
| `^1.2.3` | Keep the leftmost non-zero part | `>=1.2.3 <2.0.0` |
| `~1.2.3` | PATCH only | `>=1.2.3 <1.3.0` |
| `>=1.2.3` | Anything not lower | `1.2.3`, `5.0.0` |
| `1.2.x`, `1.x` | Wildcard | `>=1.2.0 <1.3.0`, `>=1.0.0 <2.0.0` |

The caret `^` is the default for `npm install pkg`. Its rule is "allow changes that do not modify the leftmost non-zero digit", so for `0.x` it is stricter:

```text
^1.2.3 → >=1.2.3 <2.0.0
^0.2.3 → >=0.2.3 <0.3.0
^0.0.3 → >=0.0.3 <0.0.4
```

Prereleases (`2.0.0-beta.1`) are not matched by `^1.2.3`; by default they match only a range that names a prerelease with the same `MAJOR.MINOR.PATCH`.

## Lockfiles and reproducibility

Ranges make installs non-deterministic: today `^4.17.0` gives `4.17.21`, tomorrow a fresh version with a regression. A lockfile (`package-lock.json`, `yarn.lock`, `pnpm-lock.yaml`) pins the whole tree: the exact version of every package, transitive ones included, its location and its `integrity` hash.

| Command | What it does |
|---|---|
| `npm install` | Installs from the lockfile, but updates it if `package.json` changed |
| `npm ci` | Deletes `node_modules`, installs strictly from the lockfile, fails on a mismatch with `package.json`, never writes the lockfile |
| `npm update` | Bumps versions within the ranges and updates the lockfile |

CI and Docker image builds use `npm ci` (or `yarn install --immutable`, `pnpm install --frozen-lockfile`). Applications always commit the lockfile. For libraries it only affects their own development: a library's consumer never uses its lockfile.

## Dependency types

- **`dependencies`** are needed at runtime and are installed for the consumer.
- **`devDependencies`** are build tools, tests, linters. They are not installed when the package is installed as a dependency and are skipped by `npm ci --omit=dev`.
- **`peerDependencies`** mean "I run inside your instance of this package". A React component plugin declares `react` as a peer so it does not pull in a second copy of React. Since npm 7 peer dependencies are installed automatically, and a version conflict fails with `ERESOLVE` (`--legacy-peer-deps` bypasses it, but hides the problem).
- **`optionalDependencies`** may fail to install (for example a native module for another platform), and that is not an error.

## How managers lay out node_modules

Node's module resolution looks for a package in the `node_modules` of the current directory and its ancestors. Package managers use this rule differently.

| Manager | Layout | Consequence |
|---|---|---|
| npm, Yarn classic | A flat tree with shared versions hoisted to the root | Code can import a package missing from its `package.json` (a phantom dependency) |
| pnpm | A global content-addressable store, hard links, and a package's `node_modules` holding only its declared dependencies as symlinks | Phantom dependencies fail at once; disk savings |
| Yarn Berry (PnP) | No `node_modules`; a `.pnp.cjs` map instead of directory lookup | Strict and fast, but tools must support it |

## Overriding transitive versions

When a vulnerability sits in a transitive dependency and the direct dependency has not been updated yet, the version can be forced: `overrides` in npm, `resolutions` in Yarn, `pnpm.overrides` in pnpm.

```json
{
  "overrides": {
    "minimist": "1.2.8"
  }
}
```

This is a temporary measure: an override can break a package that relied on the old API.

## Interview questions

- How does `^` differ from `~`, and why does `^0.2.3` not allow `0.3.0`?
- Why do you need a lockfile, and how does `npm ci` differ from `npm install`?
- When does a package go into `peerDependencies` rather than `dependencies`?
- What is a phantom dependency, and why does pnpm not allow it?
- How do you fix a vulnerability in a transitive dependency without waiting for the direct one to update?
