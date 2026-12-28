## Strong and weak references

An ordinary reference is **strong**: as long as it exists, the referenced object is reachable. A **weak** reference lets you use an object while it is alive without preventing its collection. JavaScript offers weak references through four built-ins: `WeakMap`, `WeakSet`, `WeakRef` and `FinalizationRegistry`.

## `WeakMap`

A `WeakMap` maps keys to values like a `Map`, with three differences:

- keys must be **objects** (or non-registered symbols) — primitives such as strings are rejected with a `TypeError`;
- the key is held **weakly**: if nothing else references the key object, the entry can disappear, and the value with it (if it is not referenced elsewhere);
- it is **not iterable** and has no `size` or `clear()`; only `get`, `set`, `has` and `delete`.

The last point follows from the second: if you could list the keys, the result would depend on when the collector ran, which would make program behaviour non-deterministic.

| | `Map` | `WeakMap` |
|---|---|---|
| Key types | any | objects, non-registered symbols |
| Keeps keys alive | yes | no |
| Iteration, `size` | yes | no |
| Typical use | dictionaries, caches you control | data attached to objects you do not own |

## Use cases

**Private data per instance** (the pre-`#private` technique):

```js
const secrets = new WeakMap();
class User {
  constructor(name, password) {
    this.name = name;
    secrets.set(this, { password });
  }
  check(password) {
    return secrets.get(this).password === password;
  }
}
```

When a `User` becomes unreachable, its entry goes with it.

**Metadata for objects you do not control** — DOM nodes, objects from a library:

```js
const clickCounts = new WeakMap();
function track(element) {
  clickCounts.set(element, (clickCounts.get(element) ?? 0) + 1);
}
```

When the element is removed from the page and dropped, its counter does not leak.

**Memoization keyed by an object argument:**

```js
function memoizeByObject(fn) {
  const cache = new WeakMap();
  return (obj) => {
    if (!cache.has(obj)) cache.set(obj, fn(obj));
    return cache.get(obj);
  };
}
```

Selectors in state libraries use this idea: the result is cached for as long as the input object lives.

## `WeakSet`

A `WeakSet` holds objects weakly and answers only `has`, `add` and `delete`. It suits "marking" objects: visited nodes in a graph traversal, objects already processed, instances created by a factory (a brand check).

```js
const processed = new WeakSet();
function processOnce(obj) {
  if (processed.has(obj)) return;
  processed.add(obj);
  // ...
}
```

## `WeakRef` and `FinalizationRegistry`

`new WeakRef(obj)` creates an object whose `deref()` returns `obj` while it is alive and `undefined` after it has been collected. `FinalizationRegistry` lets you register a callback that *may* be called some time after a registered object is collected.

```js
const cache = new Map();
const registry = new FinalizationRegistry((key) => {
  if (cache.get(key)?.deref() === undefined) cache.delete(key);
});
function getImage(url) {
  const cached = cache.get(url)?.deref();
  if (cached) return cached;
  const image = decode(url);
  cache.set(url, new WeakRef(image));
  registry.register(image, url);
  return image;
}
```

The specification gives almost no guarantees: collection may happen late or never, a finalization callback may never run (for example, when the page closes), and the timing differs between engines and runs. Within one synchronous job, `deref()` keeps returning the same object, so check it once and use the result. Use these APIs only for optimisations such as caches of large, re-creatable objects — never for program logic that must run.

## Interview questions

- How does a `WeakMap` differ from a `Map`, and why is it not iterable?
- Why can a `WeakMap` not have string keys?
- Give three practical uses of `WeakMap` or `WeakSet`.
- What do `WeakRef.prototype.deref()` and `FinalizationRegistry` do, and what is not guaranteed?
- How does memoization with a `WeakMap` avoid the memory problem of a `Map`-based cache?
