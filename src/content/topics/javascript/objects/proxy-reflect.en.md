## Proxy: intercepting fundamental operations

A `Proxy` wraps a **target** object and lets a **handler** intercept the fundamental operations performed on it: reading, writing, deleting, checking `in`, listing keys, calling, constructing. Each interceptor is called a **trap**.

```js
const target = { name: 'Ann' };
const proxy = new Proxy(target, {
  get(target, key, receiver) {
    console.log(`read ${String(key)}`);
    return Reflect.get(target, key, receiver);
  },
});
proxy.name; // logs "read name", returns "Ann"
```

Operations without a trap go straight to the target. The proxy is a separate object: `proxy !== target`.

## Common traps

| Trap | Intercepts |
|---|---|
| `get(target, key, receiver)` | `proxy.key`, `proxy[key]`, inherited reads through the proxy |
| `set(target, key, value, receiver)` | assignment; must return `true` for success |
| `has(target, key)` | `key in proxy` |
| `deleteProperty(target, key)` | `delete proxy.key` |
| `ownKeys(target)` | `Object.keys`, `Reflect.ownKeys`, `for...in` |
| `getOwnPropertyDescriptor`, `defineProperty` | descriptor operations |
| `apply(target, thisArg, args)` | calling a function proxy |
| `construct(target, args, newTarget)` | `new proxy()` |

A `set` trap that returns a falsy value makes the assignment fail: silently in sloppy mode, with a `TypeError` in strict mode.

## Reflect: the default behaviour as functions

`Reflect` has one static method per trap with the same signature: `Reflect.get`, `Reflect.set`, `Reflect.has`, `Reflect.ownKeys`, `Reflect.apply`, `Reflect.construct` and others. Inside a trap, calling the matching `Reflect` method performs the original operation. Reasons to prefer it over `target[key]`:

- it forwards the **receiver**, so getters and setters on the target or its prototype run with `this` = the proxy (important when the proxy is used as a prototype or when a getter reads other proxied properties);
- `Reflect.set` and `Reflect.defineProperty` return a boolean instead of throwing, which is exactly what a trap must return;
- `Reflect.ownKeys` returns string and symbol keys in one call.

## Invariants

Traps cannot lie about some facts of the target. For example, `get` must return the actual value of a non-writable, non-configurable data property, and `ownKeys` must include every non-configurable own key. Violations throw a `TypeError`. These invariants keep frozen objects trustworthy even behind a proxy.

## Use cases

**Validation:**

```js
const withValidation = (obj) => new Proxy(obj, {
  set(target, key, value, receiver) {
    if (key === 'age' && !Number.isInteger(value)) throw new TypeError('age must be an integer');
    return Reflect.set(target, key, value, receiver);
  },
});
```

**Default values and negative indices:**

```js
const arr = new Proxy([1, 2, 3], {
  get(target, key, receiver) {
    const index = Number(key);
    if (Number.isInteger(index) && index < 0) key = String(target.length + index);
    return Reflect.get(target, key, receiver);
  },
});
arr[-1]; // 3
```

**Observability** (the basis of reactivity in Vue 3 and MobX): the `set` trap notifies subscribers after a change.

**Revocable access:** `Proxy.revocable(target, handler)` returns `{ proxy, revoke }`; after `revoke()` every operation on the proxy throws.

## Limitations

- **Private fields** (`#x`) and internal slots are not forwarded. Methods of a `Map`, `Set` or `Date` called on a proxy fail with a `TypeError`, because `this` is the proxy, which lacks the slot. The fix is to bind such methods to the target in the `get` trap.
- **Identity**: `proxy !== target`, so a proxy stored in a `Set` is a different element from its target.
- **Performance**: every trapped operation is a function call; proxies on hot paths are noticeably slower.
- Strict equality and `typeof` cannot be intercepted.

## Interview questions

- What is a trap? Name the traps for reading, writing and `in`.
- Why use `Reflect.get(target, key, receiver)` instead of `target[key]` inside a trap?
- What happens when a `set` trap returns `false`?
- Why does `new Proxy(new Map(), {}).get('a')` throw?
- How would you implement an observable object with a Proxy?
