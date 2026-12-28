## What module resolution is

Resolution turns the specifier in `require('x')` or `import 'x'` into a concrete file. Specifiers come in three kinds:

| Kind | Example | How it is looked up |
|---|---|---|
| Relative | `./utils.js`, `../lib` | Relative to the importing file |
| Absolute | `/opt/app/x.js`, `file:///…` | As is |
| Bare | `lodash`, `@scope/pkg/sub` | A built-in module or a package in `node_modules` |

## The node_modules lookup

For a bare specifier Node walks up the directories from the importing file and looks for `node_modules/<name>` in each. For `/home/app/src/routes/user.js` the order is:

```
/home/app/src/routes/node_modules/lodash
/home/app/src/node_modules/lodash
/home/app/node_modules/lodash
/home/node_modules/lodash
/node_modules/lodash
```

Having found the package directory, Node reads its `package.json`. If it has an `exports` field, only that field is used. If not, CommonJS takes the `main` field (`index.js` by default) and tries extensions, and for subpaths like `lodash/fp` simply looks for a file inside the package.

## The exports field

`exports` describes the **public interface of the package**: which subpaths may be imported and which file each one maps to.

```json
{
  "name": "my-lib",
  "exports": {
    ".": "./dist/index.js",
    "./utils": "./dist/utils.js",
    "./package.json": "./package.json"
  }
}
```

Its key property is **encapsulation**: anything not listed is unreachable. `import 'my-lib/dist/internal.js'` fails with `ERR_PACKAGE_PATH_NOT_EXPORTED` even if the file exists. That is why adding `exports` to an existing package is a breaking change: consumers may have imported internal files directly.

If `exports` is a string, it is shorthand for `{ ".": "…" }`. The `exports` field takes precedence over `main`; `main` stays for old Node versions and tools.

## Conditional exports

A value can be an object of **conditions**: Node picks the file depending on how the package is loaded.

```json
{
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.mjs",
      "require": "./dist/index.cjs",
      "default": "./dist/index.mjs"
    }
  }
}
```

| Condition | When it matches |
|---|---|
| `import` | Loading through `import` or `import()` |
| `require` | Loading through `require()` |
| `node` | Any loading in Node.js |
| `module-sync` | The loader can load ESM synchronously (`import` and `require(esm)`) |
| `default` | Always; must come last |
| `types` | Ignored by Node; read by TypeScript, placed first |

A key detail: conditions are checked **in the order of the object's keys**, not in an order of importance to Node. The first key that matches wins. That is why `default` always goes last: keys after it are never chosen. Conditions can nest: `{ "node": { "import": "…", "require": "…" }, "default": "…" }`. Custom conditions are enabled with the `--conditions` (`-C`) flag, for example `-C development`.

## Subpath patterns

To avoid listing every file, patterns with an asterisk are used. `*` is substituted into the target as is and may contain `/`.

```json
{
  "exports": {
    "./features/*.js": "./src/features/*.js",
    "./features/private/*": null
  }
}
```

`my-lib/features/auth/login.js` resolves to `./src/features/auth/login.js`. A `null` value explicitly closes a subpath. If several patterns match, the more specific one wins: the one with the longer part before `*`. An exact key without an asterisk always beats a pattern.

## The imports field

`imports` holds the package's internal aliases. Keys must start with `#`, and they are visible only to code of the same package.

```json
{
  "imports": {
    "#config": "./src/config/index.js",
    "#db/*": "./src/db/*.js"
  }
}
```

```js
import config from '#config';
import { users } from '#db/users';
```

This replaces fragile `../../../config` paths without third-party tools. Conditions in `imports` work the same as in `exports`.

## Self-reference

Inside a package with an `exports` field you can import the package by its own name: `import { x } from 'my-lib'` from the package's tests resolves through its own `exports`. That way tests check exactly the interface consumers get.

## Resolution in ESM and CommonJS

The ESM loader works with URLs and does not try extensions or `index.js`. The CommonJS loader does. Both honour `exports` the same way, but with different conditions: `import` for ESM, `require` for CommonJS. As a result the same package can give the two loaders different files.

## Interview questions

- How does Node look up a bare specifier? In what order are the `node_modules` directories checked?
- Why does the `exports` field exist, and why is adding it a breaking change?
- How does Node pick a condition from `{ import, require, default }`? Why does key order matter?
- How do subpath patterns and the `null` value work?
- How does the `imports` field differ from `exports`?
