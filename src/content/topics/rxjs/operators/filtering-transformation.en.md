## Transformation: one value in, something out

| Operator | What it emits | When it emits |
|---|---|---|
| `map(fn)` | `fn(value, index)` | on every value |
| `scan(acc, seed)` | running accumulator | on every value |
| `reduce(acc, seed)` | final accumulator | once, on complete |
| `pairwise()` | `[previous, current]` | from the second value |
| `bufferCount(n)` | arrays of `n` values | every `n` values (rest on complete) |
| `toArray()` | all values as one array | once, on complete |

`scan` and `reduce` take the same reducer. The difference is timing: `scan` emits every intermediate state and works on infinite streams; `reduce` emits only after `complete`, so on `interval` it never emits. `scan` is the core of state management in RxJS — a stream of actions folded into a stream of states:

```ts
import { scan } from 'rxjs';

const count$ = clicks$.pipe(scan((total) => total + 1, 0)); // 1, 2, 3…
```

Without a seed, `scan` uses the first value as the initial accumulator and emits it as is.

## Filtering: deciding which values pass

| Operator | Behaviour |
|---|---|
| `filter(pred)` | passes values for which `pred(value, index)` is truthy |
| `take(n)` | first `n` values, then completes and unsubscribes from the source |
| `takeWhile(pred, inclusive?)` | values while `pred` holds; with `inclusive: true` also the first failing one |
| `skip(n)` | drops the first `n` values |
| `first(pred?, default?)` | first (matching) value, then completes; `EmptyError` if none and no default |
| `last(pred?, default?)` | last (matching) value on complete |
| `takeLast(n)` | last `n` values on complete |
| `elementAt(i)` | the value at index `i` |
| `distinct(key?)` | values not seen before (keeps a `Set` forever) |
| `distinctUntilChanged(cmp?)` | drops a value equal to the previous one |
| `single(pred?)` | exactly one matching value, otherwise an error |

### `take` completes the stream

`take(1)` is not only a filter: after the value it calls `complete` and unsubscribes from the source. That is why `interval(1000).pipe(take(3))` is a finite stream, and why `take(1)` is a common way to read a current value without leaking a subscription.

### `first` vs `take(1)`

Both emit one value and complete. If the source completes without values, `take(1)` simply completes, while `first()` errors with `EmptyError`. Choose `first` when an empty source is a bug, `take(1)` when it is acceptable.

### `distinctUntilChanged`

It compares each value with the **previous** one only, using `===` by default:

```ts
of(1, 1, 2, 1).pipe(distinctUntilChanged()); // 1, 2, 1
of({ id: 1 }, { id: 1 }).pipe(distinctUntilChanged((a, b) => a.id === b.id)); // first object only
```

For objects with a key, `distinctUntilKeyChanged('id')` is a shortcut. `distinct()` is different: it remembers every value ever seen, which leaks memory on long-lived streams unless you pass a `flushes` notifier.

## Composing them

Most real pipelines are short chains of these operators: filter out noise, map to the shape you need, accumulate with `scan`, drop repeats with `distinctUntilChanged`. Put cheap filters first so expensive mapping runs on fewer values.

```ts
const total$ = orders$.pipe(
  filter((o) => o.status === 'paid'),
  map((o) => o.amount),
  scan((sum, amount) => sum + amount, 0),
);
```

## Interview questions

- What is the difference between `scan` and `reduce`, and which one works with `interval`?
- How do `first()` and `take(1)` differ on an empty source?
- What does `distinctUntilChanged` compare with, and how is it different from `distinct`?
- What does `takeWhile` do with the value that fails the predicate?
