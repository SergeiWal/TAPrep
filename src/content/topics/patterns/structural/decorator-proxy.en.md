## Same interface, different intent

Decorator and Proxy are both wrappers that **keep the interface of the wrapped object**. The client cannot tell whether it talks to the original or the wrapper. The difference is intent:

- **Decorator** adds behaviour: logging, caching, retries, extra rendering. Decorators are designed to be **stacked** by the client.
- **Proxy** controls access to the object: lazy creation, permission checks, caching remote calls, validation. A proxy usually **manages the lifecycle** of its subject and is configured by the system, not stacked ad hoc.

## Decorator: classic shape

Participants: the **Component** interface, **Concrete Component**, a **Base Decorator** holding a wrapped component, and **Concrete Decorators** that call the wrapped object and add something before or after.

```ts
interface DataSource { read(): string; }
class FileSource implements DataSource { read() { return 'data'; } }
class LoggingSource implements DataSource {
  constructor(private inner: DataSource, private log: (m: string) => void) {}
  read() { this.log('read'); return this.inner.read(); }
}
const source = new LoggingSource(new FileSource(), console.log);
```

## Decorator in JavaScript: higher-order functions

A function decorator takes a function and returns a function with the same signature:

```js
const withLogging = (fn, log) => (...args) => {
  log(`${fn.name}(${args.join(', ')})`);
  return fn(...args);
};

const memoize = (fn, keyOf = (...args) => JSON.stringify(args)) => {
  const cache = new Map();
  return (...args) => {
    const key = keyOf(...args);
    if (!cache.has(key)) cache.set(key, fn(...args));
    return cache.get(key);
  };
};

const retry = (fn, attempts) => async (...args) => {
  let lastError;
  for (let i = 0; i < attempts; i++) {
    try { return await fn(...args); } catch (e) { lastError = e; }
  }
  throw lastError;
};

const getUser = withLogging(retry(memoize(fetchUser), 3), console.log);
```

**Order matters**: here `memoize` is innermost, so a failed promise would be cached and retried forever from cache. Put `retry` inside `memoize` to cache only the final result. `debounce`, `throttle`, React's `memo`, Redux's `connect` and higher-order components are all decorators. TypeScript/ES decorator syntax (`@log`) is sugar for the same idea applied to class members.

## Proxy: classic shape and kinds

A **Proxy** implements the same interface as the **Service** and holds a reference to it. Kinds: **virtual** (lazy initialisation of a heavy object), **protection** (access control), **remote** (local representative of a remote service), **logging**, **caching**, **smart reference** (counting users, releasing resources).

## JavaScript `Proxy`

The language has a built-in proxy with traps for fundamental operations, used together with `Reflect`:

```js
function createValidated(target, schema) {
  return new Proxy(target, {
    set(obj, key, value, receiver) {
      const check = schema[key];
      if (check && !check(value)) throw new TypeError(`Invalid value for ${String(key)}`);
      return Reflect.set(obj, key, value, receiver);
    },
  });
}

const form = createValidated({}, { age: (v) => Number.isInteger(v) && v >= 0 });
form.age = 30;    // ok
form.age = -1;    // TypeError
```

Other traps: `get`, `has`, `deleteProperty`, `apply` (for functions), `construct`. Vue 3 and MobX build reactivity on `Proxy`: the `get` trap records which component read a property, the `set` trap notifies them. Immer's `produce` uses a proxy draft to record mutations and produce an immutable copy.

## Comparison

| | Decorator | Proxy |
|---|---|---|
| Goal | add behaviour | control access |
| Who composes | the client, often stacked | the system, usually one layer |
| Knows the subject's lifecycle | no | often creates/owns it |
| JS form | higher-order function, HOC | `new Proxy(target, handler)`, a lazy wrapper |
| Examples | `memoize`, `debounce`, `withAuth(Component)` | validation, Vue reactivity, lazy image loading, API caching layer |

## Interview questions

- What do Decorator and Proxy have in common, and how do they differ?
- Why does the order of stacked decorators matter? Give an example with `memoize` and `retry`.
- Which traps does a JavaScript `Proxy` support, and what is `Reflect` used for?
- How do Vue 3 or MobX use `Proxy` for reactivity?
