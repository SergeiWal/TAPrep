## The flexible length algorithm

When a flex line has items, the browser resolves their main sizes in steps (simplified from the spec's "Resolve Flexible Lengths"):

1. **Flex base size** — from `flex-basis`; `auto` means "use `width`/`height`", and if that is also `auto`, the content size.
2. **Hypothetical main size** — the base size clamped by `min-*`/`max-*`.
3. **Free space** = container main size − sum of hypothetical sizes − gaps − margins. Positive means grow, negative means shrink.
4. Distribute the free space using `flex-grow` or `flex-shrink`.
5. If an item violates its min/max, clamp it, **freeze** it, and redistribute the rest among the others. Repeat until stable.

## Growing

Positive free space is shared in proportion to `flex-grow`:

```css
.a { flex: 1 1 100px; }
.b { flex: 2 1 100px; }
/* container 500px: free = 500 − 200 = 300 → a gets 100, b gets 200 → 200px and 300px */
```

`flex-grow` divides **free space**, not total size. `flex: 1` sets `flex-basis: 0%`, so all space is free space and items become equal regardless of content; `flex: auto` keeps the content basis, so longer content gets wider items.

If the sum of `flex-grow` of the line is **less than 1**, items take only that fraction of free space: one item with `flex-grow: 0.5` takes half of the free space and leaves the rest empty.

## Shrinking

Negative free space is removed in proportion to **`flex-shrink × flex-basis`** — the *scaled shrink factor*. Larger items give up more pixels, so small items do not collapse to nothing:

```css
.a { flex: 0 1 400px; }
.b { flex: 0 1 200px; }
/* container 500px: overflow 100px; weights 400 : 200 → a loses 66.67, b loses 33.33 */
```

`flex-shrink: 0` prevents an item from shrinking at all.

## Min and max constraints

Clamping can make the first distribution impossible; then the algorithm freezes the violating items and runs again:

```
container 300px; A: basis 200, min-width 180; B: basis 200
overflow 100 → each loses 50 → A = 150 < 180 → freeze A at 180
remaining: 300 − 180 − 200 = −80 → B = 120
result: A 180, B 120
```

Remember the implicit `min-width: auto` (min-content) on flex items: it acts as such a minimum and is the usual reason items refuse to shrink.

| Shorthand | grow | shrink | basis | Result |
|---|---|---|---|---|
| `flex: initial` | 0 | 1 | auto | Content size, may shrink |
| `flex: auto` | 1 | 1 | auto | Content size, grows and shrinks |
| `flex: none` | 0 | 0 | auto | Fixed at content size |
| `flex: 1` | 1 | 1 | 0% | Equal shares of the line |
| `flex: 0 0 200px` | 0 | 0 | 200px | Fixed 200px |

## Basis versus width

`flex-basis` wins over `width` on the main axis when both are set (unless the basis is `auto`). `min-width`/`max-width` still apply after the flex algorithm. In column direction, `flex-basis` works against `height`.

## Wrapping

With `flex-wrap: wrap`, items are first placed into lines using their hypothetical sizes; then each line runs the algorithm independently. This is why items in different lines do not align into columns.

## Interview questions

- What is distributed by `flex-grow`: total space or free space?
- Why does `flex: 1` make items equal while `flex: auto` does not?
- How is negative free space divided between items with equal `flex-shrink` but different basis?
- What happens when the sum of `flex-grow` is less than 1?
- What does "freezing" an item mean in the flex algorithm?
