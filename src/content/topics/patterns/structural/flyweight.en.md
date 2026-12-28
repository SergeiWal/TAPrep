## The problem

Some interfaces create huge numbers of similar objects: map markers, characters in an editor, particles in an animation, cells in a spreadsheet, rows in a 100 000-row table. If each object carries its own copy of heavy data (an icon bitmap, font metrics, a texture), memory runs out. Flyweight fits more objects into RAM by **sharing the common parts** of state between many objects instead of keeping all of the data in each object.

## Intrinsic vs extrinsic state

The core idea is to split state:

- **Intrinsic state** — constant, shareable, lives inside the flyweight: the icon image, glyph shape, sprite texture.
- **Extrinsic state** — unique per use, passed in by the client at call time: position, rotation, colour of this particular marker.

Flyweights must be **immutable**: since many contexts share one flyweight, mutating it would affect all of them.

## Classic OOP shape

Participants: the **Flyweight** (intrinsic state + methods that accept extrinsic state), the **Context** (extrinsic state + a reference to a flyweight), the **Flyweight Factory** that returns an existing flyweight for a key or creates one, and the **Client**.

```ts
class MarkerIcon {                                  // flyweight: shared and immutable
  constructor(readonly kind: string, readonly bitmap: Uint8Array) {}
  draw(x: number, y: number) { /* render bitmap at x, y */ }
}

class IconFactory {
  private cache = new Map<string, MarkerIcon>();
  get(kind: string) {
    if (!this.cache.has(kind)) this.cache.set(kind, new MarkerIcon(kind, loadBitmap(kind)));
    return this.cache.get(kind)!;
  }
}

const icons = new IconFactory();
const markers = points.map((p) => ({ x: p.x, y: p.y, icon: icons.get(p.kind) })); // context objects
```

100 000 markers of 5 kinds hold 5 bitmaps, not 100 000.

## Flyweight in JavaScript

A cache keyed by the intrinsic data is enough:

```js
function createIconFactory(load) {
  const cache = new Map();
  return {
    get(name) {
      if (!cache.has(name)) cache.set(name, Object.freeze({ name, svg: load(name) }));
      return cache.get(name);
    },
    count: () => cache.size,
  };
}
```

JavaScript engines already apply the idea internally: **string interning** makes equal string literals share memory, and **hidden classes** (shapes) are shared by objects with the same property layout — one reason to create objects with a consistent shape.

## Frontend examples

| Case | Shared (intrinsic) | Per item (extrinsic) |
|---|---|---|
| Map with many markers | icon image, style | coordinates, label |
| List virtualization (react-window) | a small pool of row DOM nodes reused while scrolling | the data shown in the row |
| Canvas games / particles | sprite texture | position, velocity |
| Rich-text editors | formatting objects (`bold+italic` style) | the text run |
| `Intl.NumberFormat` instances | a cached formatter per locale/options | the number to format |

Caching `Intl` formatters is a practical micro-flyweight: creating `new Intl.NumberFormat('de-DE', opts)` inside a render loop for thousands of cells is costly; one cached instance per key is enough.

## Trade-offs

Flyweight trades memory for complexity: state is split across objects, code is harder to read, and you pay CPU to look up or recompute extrinsic data. Apply it only after measuring that object count is the actual memory problem. Do not confuse it with Singleton: a flyweight factory holds **many** shared instances, one per key, and they are immutable.

## Interview questions

- What are intrinsic and extrinsic state in Flyweight?
- Why must flyweights be immutable?
- How is list virtualization related to the Flyweight idea?
- How does Flyweight differ from Singleton and from plain memoization?
