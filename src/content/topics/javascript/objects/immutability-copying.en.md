## Values vs references

Variables hold primitives directly and objects by reference. Assigning an object to another variable or passing it to a function copies the reference, not the object:

```js
const a = { tags: ['x'] };
const b = a;
b.tags.push('y');
a.tags; // ["x", "y"]: one object, two names
```

`const` only prevents rebinding the variable; it does not make the object immutable. `const a = {}; a.x = 1;` is fine.

## Three levels of locking

| | `preventExtensions` | `seal` | `freeze` |
|---|---|---|---|
| Add properties | no | no | no |
| Delete properties | yes | no | no |
| Change values | yes | yes | no |
| Reconfigure descriptors | yes | no | no |
| Check | `Object.isExtensible` | `Object.isSealed` | `Object.isFrozen` |

Violations fail silently in sloppy mode and throw a `TypeError` in strict mode. All three are **shallow**: a frozen object's nested objects remain mutable. Accessor properties keep working on a frozen object — freezing locks the descriptor, not what the setter does with other state.

```js
const config = Object.freeze({ db: { host: 'localhost' } });
config.db = null;        // fails
config.db.host = 'prod'; // succeeds: nested object is not frozen
```

A **deep freeze** walks the object graph and freezes every nested object, guarding against cycles:

```js
function deepFreeze(obj, seen = new WeakSet()) {
  if (obj === null || typeof obj !== 'object' || seen.has(obj)) return obj;
  seen.add(obj);
  for (const key of Reflect.ownKeys(obj)) deepFreeze(obj[key], seen);
  return Object.freeze(obj);
}
```

## Shallow copies

| Method | Copies | Notes |
|---|---|---|
| `{ ...obj }` | own enumerable props (incl. symbols) | defines properties; getters are **invoked** and their values copied |
| `Object.assign({}, obj)` | same set | uses `[[Set]]` on the target, so target setters run |
| `[...arr]`, `arr.slice()`, `Array.from(arr)` | elements | nested objects shared |
| `structuredClone(obj)` | deep | see below |

Neither spread nor `assign` copies the prototype, non-enumerable properties or descriptor flags. To clone those too: `Object.create(Object.getPrototypeOf(obj), Object.getOwnPropertyDescriptors(obj))`.

## Deep copies

`JSON.parse(JSON.stringify(obj))` was the old trick. It loses a lot:

| Value | After the JSON round trip |
|---|---|
| `undefined`, functions, symbols in objects | property dropped |
| `undefined`, functions in arrays | become `null` |
| `NaN`, `Infinity` | `null` |
| `Date` | ISO string |
| `Map`, `Set`, `RegExp` | `{}` |
| `BigInt` | `TypeError` |
| cyclic references | `TypeError` |
| prototype / class | lost (plain object) |

`structuredClone` (the structured clone algorithm used by `postMessage`) handles `Date`, `RegExp`, `Map`, `Set`, typed arrays, `ArrayBuffer`, `Error` types, nested structures and **cycles**. It throws a `DataCloneError` on functions, DOM nodes and symbols, and it does not preserve prototypes (class instances become plain objects), getters (they are evaluated) or property descriptors.

A hand-written deep clone keeps a `WeakMap` from originals to copies so that cycles and shared references are reproduced:

```js
function clone(value, seen = new WeakMap()) {
  if (value === null || typeof value !== 'object') return value;
  if (seen.has(value)) return seen.get(value);
  const copy = Array.isArray(value) ? [] : {};
  seen.set(value, copy);
  for (const key of Object.keys(value)) copy[key] = clone(value[key], seen);
  return copy;
}
```

## Immutable updates

Instead of mutating, create a new object with the change, copying only the path that changes:

```js
const next = {
  ...state,
  user: { ...state.user, name: 'Kate' },
};
```

Unchanged branches stay shared, which makes change detection by reference (`prev.user !== next.user`) cheap — the idea behind React state and Redux reducers. Newer array methods `toSorted`, `toReversed`, `toSpliced` and `with` return copies instead of mutating.

## Interview questions

- What is the difference between `const` and an immutable object?
- Compare `preventExtensions`, `seal` and `freeze`. Are they deep?
- What does a JSON round trip lose? What can `structuredClone` not clone?
- How do spread and `Object.assign` differ when the source has getters or the target has setters?
- Implement a deep clone that supports cycles.
