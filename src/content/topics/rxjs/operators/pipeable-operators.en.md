## An operator is a function from Observable to Observable

A **pipeable operator** is a pure function that takes a source Observable and returns a new one. It never changes the source: `source$.pipe(map(f))` leaves `source$` as it was and gives you a different Observable whose subscription subscribes to `source$` underneath.

```ts
import { of, map, filter } from 'rxjs';

const evensDoubled$ = of(1, 2, 3, 4).pipe(
  filter((n) => n % 2 === 0),
  map((n) => n * 2),
);
evensDoubled$.subscribe(console.log); // 4, 8
```

`map(f)` itself is an **operator factory**: calling it with arguments returns the operator `(source) => Observable`. `pipe(a, b, c)` is just `c(b(a(source)))` written left to right.

## How a chain runs

Nothing runs when you build the chain. On `subscribe`:

1. the subscription travels **up**: the last operator subscribes to the one before it, and so on up to the source;
2. values travel **down**: the source calls `next`, each operator transforms or drops the value and calls `next` of the subscriber below it;
3. `error` and `complete` travel down too, and `unsubscribe` travels up, tearing down every link.

Because each subscription builds its own chain, two subscribers to `evensDoubled$` get two independent executions — operators keep cold sources cold.

## Pipeable vs prototype operators

Before RxJS 5.5 operators were methods patched onto `Observable.prototype` (`source.map(f).filter(g)`). Patching was global, made unused operators impossible to drop from a bundle and caused name clashes between libraries. Pipeable operators are plain functions: a bundler removes the ones you do not import, and you can write your own operator without touching any prototype.

| | Prototype (old) | Pipeable |
|---|---|---|
| Syntax | `source.map(f)` | `source.pipe(map(f))` |
| Tree-shaking | no | yes |
| Custom operators | patch the prototype | write a function |
| Global side effects | yes | none |

## Creation vs pipeable operators

**Creation operators** (`of`, `from`, `interval`, `combineLatest`) are called on their own and produce an Observable. **Pipeable operators** (`map`, `filter`, `switchMap`) go inside `pipe` and need a source. Some have both forms: `merge(a$, b$)` is a creation function, `a$.pipe(mergeWith(b$))` is its pipeable twin.

## Where to import from

Since RxJS 7.2 every operator is exported from `'rxjs'` directly; `'rxjs/operators'` still works for compatibility. Prefer `import { map } from 'rxjs'`.

## Writing a minimal operator

```ts
import { Observable } from 'rxjs';

function double() {
  return (source: Observable<number>) =>
    new Observable<number>((subscriber) =>
      source.subscribe({
        next: (v) => subscriber.next(v * 2),
        error: (e) => subscriber.error(e),
        complete: () => subscriber.complete(),
      }),
    );
}
```

Returning the inner subscription from the subscribe function is what makes `unsubscribe` reach the source. Forgetting it leaves the source running after the consumer has left.

## Interview questions

- What is the difference between an operator and an operator factory?
- In what order do subscriptions and values travel through a `pipe` chain?
- Why did RxJS move from prototype patching to pipeable operators?
- What breaks if a hand-written operator does not return the source subscription?
