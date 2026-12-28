import type { SectionDef } from '../../../types';

export const operators: SectionDef = {
  id: 'operators',
  title: { ru: 'Операторы', en: 'Operators' },
  summary: {
    ru: 'Что такое pipeable-оператор, как работает цепочка pipe, основные операторы преобразования и фильтрации и как писать свои.',
    en: 'What a pipeable operator is, how a pipe chain runs, the core transformation and filtering operators, and how to write your own.',
  },
  articles: [
    {
      id: 'pipeable-operators',
      title: { ru: 'Pipeable-операторы и pipe', en: 'Pipeable operators and pipe' },
      summary: {
        ru: 'Оператор как функция Observable → Observable, порядок подписки и значений в цепочке, почему ушли от прототипа.',
        en: 'An operator as an Observable → Observable function, the order of subscriptions and values in a chain, why the prototype was abandoned.',
      },
      sources: [
        { title: 'RxJS — Operators', url: 'https://rxjs.dev/guide/operators' },
        { title: 'RxJS — Importing instructions', url: 'https://rxjs.dev/guide/importing' },
        { title: 'Learn RxJS — Operators', url: 'https://www.learnrxjs.io/learn-rxjs/operators' },
      ],
      quiz: [
        {
          id: 'what-map-returns',
          kind: 'single',
          prompt: { ru: 'Что возвращает вызов `map((x) => x * 2)`?', en: 'What does the call `map((x) => x * 2)` return?' },
          options: [
            { id: 'a', text: { ru: 'Функцию, которая принимает Observable и возвращает новый Observable', en: 'A function that takes an Observable and returns a new Observable' } },
            { id: 'b', text: { ru: 'Новый Observable с удвоенными значениями', en: 'A new Observable with doubled values' } },
            { id: 'c', text: { ru: 'Подписку на источник', en: 'A subscription to the source' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`map` — фабрика оператора: с аргументами она возвращает оператор `(source) => Observable`. Observable появится, только когда оператор применят к источнику в `pipe`.',
            en: '`map` is an operator factory: called with arguments it returns the operator `(source) => Observable`. An Observable appears only when the operator is applied to a source in `pipe`.',
          },
          difficulty: 1,
        },
        {
          id: 'source-unchanged',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nconst source$ = of(1, 2);\nconst doubled$ = source$.pipe(map((x) => x * 2));\nsource$.subscribe(console.log);\n```',
            en: 'What does the code print?\n\n```js\nconst source$ = of(1, 2);\nconst doubled$ = source$.pipe(map((x) => x * 2));\nsource$.subscribe(console.log);\n```',
          },
          options: [
            { id: 'a', text: '`1 2`' },
            { id: 'b', text: '`2 4`' },
            { id: 'c', text: { ru: 'Ничего', en: 'Nothing' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`pipe` не меняет источник, а создаёт новый Observable. Подписка идёт на исходный `source$`, поэтому значения не удвоены.',
            en: '`pipe` does not change the source, it creates a new Observable. The subscription is to the original `source$`, so the values are not doubled.',
          },
          difficulty: 1,
        },
        {
          id: 'chain-direction',
          kind: 'single',
          prompt: {
            ru: 'Как проходят подписка и значения через `source$.pipe(a, b)` при `subscribe`?',
            en: 'How do the subscription and values travel through `source$.pipe(a, b)` on `subscribe`?',
          },
          options: [
            { id: 'a', text: { ru: 'Подписка идёт от `b` к `a` и к источнику, значения — от источника через `a` к `b`', en: 'The subscription goes from `b` to `a` to the source, values go from the source through `a` to `b`' } },
            { id: 'b', text: { ru: 'И подписка, и значения идут от источника к `b`', en: 'Both the subscription and values go from the source to `b`' } },
            { id: 'c', text: { ru: 'Источник подписывается на `a` и `b` одновременно', en: 'The source subscribes to `a` and `b` at the same time' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Последний оператор подписывается на предыдущий, тот — на источник: подписка поднимается вверх. Источник затем выдаёт значения, которые спускаются вниз по цепочке; `unsubscribe` снова идёт вверх.',
            en: 'The last operator subscribes to the previous one, which subscribes to the source: the subscription travels up. The source then emits values that travel down the chain; `unsubscribe` goes up again.',
          },
          difficulty: 2,
        },
        {
          id: 'why-pipeable',
          kind: 'multiple',
          prompt: { ru: 'Почему RxJS перешёл на pipeable-операторы?', en: 'Why did RxJS move to pipeable operators?' },
          options: [
            { id: 'a', text: { ru: 'Неиспользуемые операторы удаляются из бандла (tree-shaking)', en: 'Unused operators are removed from the bundle (tree-shaking)' } },
            { id: 'b', text: { ru: 'Нет глобального изменения `Observable.prototype`', en: 'No global modification of `Observable.prototype`' } },
            { id: 'c', text: { ru: 'Свой оператор — обычная функция', en: 'A custom operator is a plain function' } },
            { id: 'd', text: { ru: 'Pipeable-операторы обрабатывают значения параллельно', en: 'Pipeable operators process values in parallel' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Pipeable-операторы — обычные функции, поэтому их можно выкинуть из бандла и писать свои без патчинга прототипа. На порядок и параллельность обработки форма записи не влияет: JavaScript выполняет цепочку в одном потоке.',
            en: 'Pipeable operators are plain functions, so they can be tree-shaken and custom ones need no prototype patching. The syntax does not affect ordering or parallelism: JavaScript runs the chain on one thread.',
          },
          difficulty: 1,
        },
        {
          id: 'inside-pipe',
          kind: 'multiple',
          prompt: { ru: 'Что из этого ставится внутрь `pipe(...)`?', en: 'Which of these go inside `pipe(...)`?' },
          options: [
            { id: 'a', text: '`mergeWith(b$)`' },
            { id: 'b', text: '`switchMap(fn)`' },
            { id: 'c', text: '`of(1, 2)`' },
            { id: 'd', text: '`merge(a$, b$)`' },
            { id: 'e', text: '`filter(fn)`' },
          ],
          correct: ['a', 'b', 'e'],
          explanation: {
            ru: '`mergeWith`, `switchMap` и `filter` — pipeable-операторы. `of` и `merge` — функции создания: они сами возвращают Observable и источника не требуют.',
            en: '`mergeWith`, `switchMap` and `filter` are pipeable operators. `of` and `merge` are creation functions: they return an Observable on their own and need no source.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'my-map-filter-take',
          title: { ru: 'Свои map, filter и take', en: 'Your own map, filter and take' },
          description: {
            ru: 'Реализуйте операторы через `new Observable` из `rxjs`, не используя встроенные `map`/`filter`/`take`:\n\n- `myMap(fn)` — выдаёт `fn(value, index)`;\n- `myFilter(predicate)` — пропускает значения, для которых `predicate(value, index)` истинно;\n- `myTake(count)` — выдаёт первые `count` значений, затем завершается и отписывается от источника; `myTake(0)` завершается сразу.\n\nВсе три пробрасывают `error` и `complete` и отписываются от источника при отписке потребителя.',
            en: 'Implement the operators with `new Observable` from `rxjs`, without the built-in `map`/`filter`/`take`:\n\n- `myMap(fn)` emits `fn(value, index)`;\n- `myFilter(predicate)` passes values for which `predicate(value, index)` is truthy;\n- `myTake(count)` emits the first `count` values, then completes and unsubscribes from the source; `myTake(0)` completes at once.\n\nAll three forward `error` and `complete` and unsubscribe from the source when the consumer unsubscribes.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `import { Observable } from 'rxjs';

function myMap(fn: (value: any, index: number) => any) {
  return (source: Observable<any>) => source;
}

function myFilter(predicate: (value: any, index: number) => boolean) {
  return (source: Observable<any>) => source;
}

function myTake(count: number) {
  return (source: Observable<any>) => source;
}
`,
          solution: `import { Observable } from 'rxjs';

function myMap(fn: (value: any, index: number) => any) {
  return (source: Observable<any>) =>
    new Observable<any>((subscriber) => {
      let index = 0;
      return source.subscribe({
        next: (value) => subscriber.next(fn(value, index++)),
        error: (err) => subscriber.error(err),
        complete: () => subscriber.complete(),
      });
    });
}

function myFilter(predicate: (value: any, index: number) => boolean) {
  return (source: Observable<any>) =>
    new Observable<any>((subscriber) => {
      let index = 0;
      return source.subscribe({
        next: (value) => {
          if (predicate(value, index++)) subscriber.next(value);
        },
        error: (err) => subscriber.error(err),
        complete: () => subscriber.complete(),
      });
    });
}

function myTake(count: number) {
  return (source: Observable<any>) =>
    new Observable<any>((subscriber) => {
      if (count <= 0) {
        subscriber.complete();
        return;
      }
      let seen = 0;
      return source.subscribe({
        next: (value) => {
          seen++;
          subscriber.next(value);
          if (seen >= count) subscriber.complete();
        },
        error: (err) => subscriber.error(err),
        complete: () => subscriber.complete(),
      });
    });
}
`,
          tests: `
import { of, Subject, toArray } from 'rxjs';

const collect = (obs) => {
  const out = [];
  obs.subscribe({ next: (v) => out.push(v), error: (e) => out.push('error:' + e.message), complete: () => out.push('done') });
  return out;
};

test('myMap passes value and index', () => {
  expect(collect(of(1, 2, 3).pipe(myMap((v, i) => v * 10 + i)))).toEqual([10, 21, 32, 'done']);
});

test('myFilter passes value and index', () => {
  expect(collect(of('a', 'b', 'c', 'd').pipe(myFilter((v, i) => i % 2 === 0)))).toEqual(['a', 'c', 'done']);
});

test('myTake completes and unsubscribes from the source', () => {
  const source = new Subject();
  const out = collect(source.pipe(myTake(2)));
  source.next(1);
  source.next(2);
  expect(out).toEqual([1, 2, 'done']);
  expect(source.observed).toBe(false);
});

test('myTake(0) completes at once', () => {
  const source = new Subject();
  expect(collect(source.pipe(myTake(0)))).toEqual(['done']);
  expect(source.observed).toBe(false);
});

test('errors are forwarded', () => {
  const source = new Subject();
  const out = collect(source.pipe(myMap((v) => v), myFilter(() => true)));
  source.error(new Error('boom'));
  expect(out).toEqual(['error:boom']);
});

test('unsubscribe reaches the source', () => {
  const source = new Subject();
  const sub = source.pipe(myMap((v) => v), myFilter(() => true)).subscribe();
  expect(source.observed).toBe(true);
  sub.unsubscribe();
  expect(source.observed).toBe(false);
});
`,
          hints: [
            {
              ru: 'Возвращайте из функции `new Observable` подписку на источник — так `unsubscribe` дойдёт до него.',
              en: 'Return the source subscription from the `new Observable` function — that is how `unsubscribe` reaches it.',
            },
            {
              ru: 'В `myTake` вызов `subscriber.complete()` запускает teardown, то есть отписку от источника.',
              en: 'In `myTake`, calling `subscriber.complete()` runs the teardown, which unsubscribes from the source.',
            },
          ],
        },
      ],
    },
    {
      id: 'filtering-transformation',
      title: { ru: 'Преобразование и фильтрация', en: 'Transformation and filtering' },
      summary: {
        ru: 'map, scan, reduce, pairwise, bufferCount, filter, take, takeWhile, first, distinctUntilChanged и чем они отличаются.',
        en: 'map, scan, reduce, pairwise, bufferCount, filter, take, takeWhile, first, distinctUntilChanged and how they differ.',
      },
      sources: [
        { title: 'RxJS API — scan', url: 'https://rxjs.dev/api/index/function/scan' },
        { title: 'RxJS API — first', url: 'https://rxjs.dev/api/index/function/first' },
        { title: 'RxJS API — distinctUntilChanged', url: 'https://rxjs.dev/api/index/function/distinctUntilChanged' },
        { title: 'Learn RxJS — Filtering', url: 'https://www.learnrxjs.io/learn-rxjs/operators/filtering' },
      ],
      quiz: [
        {
          id: 'reduce-interval',
          kind: 'single',
          prompt: {
            ru: 'Сколько значений выдаст `interval(10).pipe(reduce((a, b) => a + b, 0))`?',
            en: 'How many values does `interval(10).pipe(reduce((a, b) => a + b, 0))` emit?',
          },
          options: [
            { id: 'a', text: { ru: 'Ни одного', en: 'None' } },
            { id: 'b', text: { ru: 'Одно на каждый тик', en: 'One per tick' } },
            { id: 'c', text: { ru: 'Одно через 10 мс', en: 'One after 10 ms' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`reduce` выдаёт результат только при `complete`, а `interval` никогда не завершается. Значение на каждый тик дал бы `scan`.',
            en: '`reduce` emits only on `complete`, and `interval` never completes. A value per tick is what `scan` would give.',
          },
          difficulty: 1,
        },
        {
          id: 'distinct-until-changed',
          kind: 'single',
          prompt: {
            ru: 'Что выдаст `of(1, 1, 2, 1).pipe(distinctUntilChanged())`?',
            en: 'What does `of(1, 1, 2, 1).pipe(distinctUntilChanged())` emit?',
          },
          options: [
            { id: 'a', text: '`1 2`' },
            { id: 'b', text: '`1 2 1`' },
            { id: 'c', text: '`1 1 2 1`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Оператор сравнивает значение только с предыдущим: последняя `1` отличается от `2` и проходит. Ответ `1 2` дал бы `distinct()`, который помнит все значения.',
            en: 'The operator compares a value only with the previous one: the last `1` differs from `2` and passes. `1 2` is what `distinct()` would give, as it remembers every value.',
          },
          difficulty: 1,
        },
        {
          id: 'first-vs-take',
          kind: 'single',
          prompt: {
            ru: 'Чем `EMPTY.pipe(first())` отличается от `EMPTY.pipe(take(1))`?',
            en: 'How does `EMPTY.pipe(first())` differ from `EMPTY.pipe(take(1))`?',
          },
          options: [
            { id: 'a', text: { ru: '`first()` падает с `EmptyError`, `take(1)` просто завершается', en: '`first()` errors with `EmptyError`, `take(1)` just completes' } },
            { id: 'b', text: { ru: 'Ничем: оба просто завершаются', en: 'No difference: both just complete' } },
            { id: 'c', text: { ru: '`take(1)` падает с ошибкой, `first()` завершается', en: '`take(1)` errors, `first()` completes' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`first()` гарантирует значение и сообщает об ошибке, если его не было (если не задан `defaultValue`). `take(1)` — только ограничение количества, пустой поток для него нормален.',
            en: '`first()` promises a value and errors when there was none (unless a `defaultValue` is given). `take(1)` only limits the count; an empty stream is fine for it.',
          },
          difficulty: 2,
        },
        {
          id: 'take-while-inclusive',
          kind: 'single',
          prompt: {
            ru: 'Что выдаст `of(1, 2, 3, 4).pipe(takeWhile((x) => x < 3, true))`?',
            en: 'What does `of(1, 2, 3, 4).pipe(takeWhile((x) => x < 3, true))` emit?',
          },
          options: [
            { id: 'a', text: '`1 2`' },
            { id: 'b', text: '`1 2 3`' },
            { id: 'c', text: '`1 2 3 4`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'С `inclusive: true` оператор выдаёт и первое значение, не прошедшее предикат (`3`), а затем завершается. Без флага было бы `1 2`.',
            en: 'With `inclusive: true` the operator also emits the first value that fails the predicate (`3`) and then completes. Without the flag it would be `1 2`.',
          },
          difficulty: 1,
        },
        {
          id: 'scan-no-seed',
          kind: 'single',
          prompt: {
            ru: 'Что выдаст `of(1, 2, 3).pipe(scan((a, b) => a + b))`?',
            en: 'What does `of(1, 2, 3).pipe(scan((a, b) => a + b))` emit?',
          },
          options: [
            { id: 'a', text: '`1 3 6`' },
            { id: 'b', text: '`3 6`' },
            { id: 'c', text: '`6`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Без начального значения первое значение становится аккумулятором и выдаётся как есть, затем `1+2=3` и `3+3=6`. Одно `6` выдал бы `reduce`.',
            en: 'Without a seed the first value becomes the accumulator and is emitted as is, then `1+2=3` and `3+3=6`. A single `6` is what `reduce` would emit.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'running-average',
          title: { ru: 'Скользящее среднее', en: 'Running average' },
          description: {
            ru: 'Напишите оператор `runningAverage()`: на каждое значение он выдаёт среднее арифметическое всех значений, пришедших по текущей подписке. Значения, не являющиеся конечными числами (`NaN`, `Infinity`, строки), пропускаются и на среднее не влияют. Каждая подписка считает своё среднее.',
            en: 'Write the operator `runningAverage()`: for every value it emits the arithmetic mean of all values received by the current subscription. Values that are not finite numbers (`NaN`, `Infinity`, strings) are skipped and do not affect the mean. Each subscription computes its own mean.',
          },
          difficulty: 1,
          language: 'typescript',
          starter: `import { pipe, map } from 'rxjs';

function runningAverage() {
  return pipe(map((value: number) => value));
}
`,
          solution: `import { pipe, filter, scan, map } from 'rxjs';

function runningAverage() {
  return pipe(
    filter((value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)),
    scan((acc, value: number) => ({ sum: acc.sum + value, count: acc.count + 1 }), { sum: 0, count: 0 }),
    map((acc) => acc.sum / acc.count),
  );
}
`,
          tests: `
import { of, EMPTY, Subject } from 'rxjs';

const collect = (obs) => {
  const out = [];
  obs.subscribe((v) => out.push(v));
  return out;
};

test('emits the mean after every value', () => {
  expect(collect(of(2, 4, 6, 8).pipe(runningAverage()))).toEqual([2, 3, 4, 5]);
});

test('skips values that are not finite numbers', () => {
  expect(collect(of(10, NaN, 'x', Infinity, 20).pipe(runningAverage()))).toEqual([10, 15]);
});

test('an empty source emits nothing', () => {
  expect(collect(EMPTY.pipe(runningAverage()))).toEqual([]);
});

test('each subscription has its own state', () => {
  const source = new Subject();
  const averaged = source.pipe(runningAverage());
  const a = collect(averaged);
  source.next(4);
  const b = collect(averaged);
  source.next(8);
  expect(a).toEqual([4, 6]);
  expect(b).toEqual([8]);
});
`,
          hints: [
            {
              ru: 'Накапливайте через `scan` объект `{ sum, count }`, а среднее считайте в `map` после него.',
              en: 'Accumulate a `{ sum, count }` object with `scan` and compute the mean in a `map` after it.',
            },
          ],
        },
      ],
    },
    {
      id: 'custom-operators',
      title: { ru: 'Собственные операторы', en: 'Custom operators' },
      summary: {
        ru: 'Композиция через pipe, оператор с нуля через new Observable, правила и ошибка общего состояния.',
        en: 'Composition with pipe, an operator from scratch with new Observable, the rules and the shared-state bug.',
      },
      sources: [
        { title: 'RxJS — Creating new operators', url: 'https://rxjs.dev/guide/operators#creating-new-operators-from-scratch' },
        { title: 'RxJS API — pipe', url: 'https://rxjs.dev/api/index/function/pipe' },
        { title: 'RxJS API — tap', url: 'https://rxjs.dev/api/index/function/tap' },
      ],
      quiz: [
        {
          id: 'shared-state',
          kind: 'single',
          prompt: {
            ru: 'Какой индекс получит первое значение второй подписки?\n\n```js\nfunction withIndexBroken() {\n  let index = 0;\n  return (source) => source.pipe(map((v) => [index++, v]));\n}\nconst indexed$ = of(\'a\', \'b\', \'c\').pipe(withIndexBroken());\nindexed$.subscribe();\nindexed$.subscribe(console.log);\n```',
            en: 'What index does the first value of the second subscription get?\n\n```js\nfunction withIndexBroken() {\n  let index = 0;\n  return (source) => source.pipe(map((v) => [index++, v]));\n}\nconst indexed$ = of(\'a\', \'b\', \'c\').pipe(withIndexBroken());\nindexed$.subscribe();\nindexed$.subscribe(console.log);\n```',
          },
          options: [
            { id: 'a', text: '0' },
            { id: 'b', text: '3' },
            { id: 'c', text: '1' },
          ],
          correct: ['b'],
          explanation: {
            ru: '`index` живёт в замыкании фабрики, которая вызвалась один раз, поэтому обе подписки делят счётчик: после первой он равен `3`. Чтобы каждая подписка начинала с `0`, состояние должно создаваться внутри функции подписки.',
            en: '`index` lives in the closure of the factory, which ran once, so both subscriptions share the counter: after the first one it equals `3`. For every subscription to start at `0` the state must be created inside the subscribe function.',
          },
          difficulty: 2,
        },
        {
          id: 'operator-rules',
          kind: 'multiple',
          prompt: {
            ru: 'Что обязан делать оператор, написанный через `new Observable`?',
            en: 'What must an operator written with `new Observable` do?',
          },
          options: [
            { id: 'a', text: { ru: 'Возвращать подписку на источник из функции подписки', en: 'Return the source subscription from the subscribe function' } },
            { id: 'b', text: { ru: 'Пробрасывать `error` и `complete` подписчику', en: 'Forward `error` and `complete` to the subscriber' } },
            { id: 'c', text: { ru: 'Создавать состояние внутри функции подписки', en: 'Create its state inside the subscribe function' } },
            { id: 'd', text: { ru: 'Вызывать `complete` при отписке потребителя', en: 'Call `complete` when the consumer unsubscribes' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Возврат подписки доводит отписку до источника, проброс `error`/`complete` сохраняет контракт, а состояние внутри функции подписки разделяет подписчиков. Отписка — это не завершение: после `unsubscribe` ничего, включая `complete`, не доставляется.',
            en: 'Returning the subscription propagates unsubscription to the source, forwarding `error`/`complete` keeps the contract, and state inside the subscribe function separates subscribers. Unsubscribing is not completion: nothing, `complete` included, is delivered after `unsubscribe`.',
          },
          difficulty: 2,
        },
        {
          id: 'pipe-function',
          kind: 'single',
          prompt: {
            ru: 'Что возвращает `pipe(filter(isEven), map(double))`, вызванная как функция из `rxjs`?',
            en: 'What does `pipe(filter(isEven), map(double))`, called as a function from `rxjs`, return?',
          },
          options: [
            { id: 'a', text: { ru: 'Один оператор, который можно передать в `source$.pipe(...)`', en: 'A single operator you can pass to `source$.pipe(...)`' } },
            { id: 'b', text: { ru: 'Observable', en: 'An Observable' } },
            { id: 'c', text: { ru: 'Массив операторов', en: 'An array of operators' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Функция `pipe` композирует функции и возвращает новую функцию — оператор. Observable возвращает метод `source$.pipe(...)`, потому что у него есть источник.',
            en: 'The `pipe` function composes functions and returns a new function — an operator. It is the `source$.pipe(...)` method that returns an Observable, because it has a source.',
          },
          difficulty: 1,
        },
        {
          id: 'tap-return',
          kind: 'single',
          prompt: {
            ru: 'Что выдаст `of(1, 2).pipe(tap((x) => x * 10))`?',
            en: 'What does `of(1, 2).pipe(tap((x) => x * 10))` emit?',
          },
          options: [
            { id: 'a', text: '`1 2`' },
            { id: 'b', text: '`10 20`' },
            { id: 'c', text: '`undefined undefined`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`tap` выполняет побочный эффект и пропускает исходное значение; возвращаемое колбэком значение игнорируется. Для замены значений нужен `map`.',
            en: '`tap` runs a side effect and passes the original value on; the callback return value is ignored. Replacing values is what `map` does.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'with-index',
          title: { ru: 'Оператор withIndex', en: 'The withIndex operator' },
          description: {
            ru: 'Напишите оператор `withIndex()`, который выдаёт пары `[index, value]`. Индекс начинается с `0` для каждой подписки отдельно, даже если на один и тот же результат `pipe` подписались несколько раз. `error` и `complete` пробрасываются.',
            en: 'Write the operator `withIndex()` that emits `[index, value]` pairs. The index starts at `0` for every subscription separately, even when the same `pipe` result is subscribed to several times. `error` and `complete` are forwarded.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `import { Observable, map } from 'rxjs';

function withIndex() {
  let index = 0;
  return (source: Observable<any>) => source.pipe(map((value) => [index++, value]));
}
`,
          solution: `import { Observable } from 'rxjs';

function withIndex() {
  return (source: Observable<any>) =>
    new Observable<[number, any]>((subscriber) => {
      let index = 0;
      return source.subscribe({
        next: (value) => subscriber.next([index++, value]),
        error: (err) => subscriber.error(err),
        complete: () => subscriber.complete(),
      });
    });
}
`,
          tests: `
import { of, throwError, concat } from 'rxjs';

const collect = (obs) => {
  const out = [];
  obs.subscribe({ next: (v) => out.push(v), error: (e) => out.push('error:' + e.message), complete: () => out.push('done') });
  return out;
};

test('pairs values with indexes', () => {
  expect(collect(of('a', 'b').pipe(withIndex()))).toEqual([[0, 'a'], [1, 'b'], 'done']);
});

test('every subscription starts from 0', () => {
  const indexed = of('x', 'y').pipe(withIndex());
  collect(indexed);
  expect(collect(indexed)).toEqual([[0, 'x'], [1, 'y'], 'done']);
});

test('forwards errors', () => {
  const source = concat(of('a'), throwError(() => new Error('boom')));
  expect(collect(source.pipe(withIndex()))).toEqual([[0, 'a'], 'error:boom']);
});
`,
          hints: [
            {
              ru: 'Перенесите `let index = 0` внутрь функции, переданной в `new Observable`, — или оберните цепочку в `defer`.',
              en: 'Move `let index = 0` inside the function passed to `new Observable` — or wrap the chain in `defer`.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'pipeline-output',
      kind: 'single',
      prompt: {
        ru: 'Что выдаст цепочка?\n\n```js\nof(1, 2, 3, 4).pipe(\n  filter((x) => x % 2 === 0),\n  map((x) => x * 10),\n  scan((acc, x) => acc + x, 0),\n);\n```',
        en: 'What does the chain emit?\n\n```js\nof(1, 2, 3, 4).pipe(\n  filter((x) => x % 2 === 0),\n  map((x) => x * 10),\n  scan((acc, x) => acc + x, 0),\n);\n```',
      },
      options: [
        { id: 'a', text: '`20 60`' },
        { id: 'b', text: '`60`' },
        { id: 'c', text: '`20 40`' },
        { id: 'd', text: '`10 30 60 100`' },
      ],
      correct: ['a'],
      explanation: {
        ru: '`filter` оставляет `2` и `4`, `map` превращает их в `20` и `40`, `scan` выдаёт накопленные суммы `20` и `60`. Одно `60` дал бы `reduce`.',
        en: '`filter` keeps `2` and `4`, `map` turns them into `20` and `40`, `scan` emits the running sums `20` and `60`. A single `60` is what `reduce` would give.',
      },
      difficulty: 1,
    },
    {
      id: 'emit-and-complete',
      kind: 'multiple',
      prompt: { ru: 'Какие цепочки выдадут значение и завершатся?', en: 'Which chains emit a value and complete?' },
      options: [
        { id: 'a', text: '`interval(10).pipe(take(3), reduce((a, b) => a + b))`' },
        { id: 'b', text: '`interval(10).pipe(reduce((a, b) => a + b), take(3))`' },
        { id: 'c', text: '`of(1, 2).pipe(last())`' },
        { id: 'd', text: '`NEVER.pipe(defaultIfEmpty(0))`' },
      ],
      correct: ['a', 'c'],
      explanation: {
        ru: 'Порядок операторов важен: `take(3)` перед `reduce` делает поток конечным, и `reduce` выдаёт `3`. После `reduce` ограничение бесполезно — `reduce` ждёт завершения бесконечного `interval`. `defaultIfEmpty` срабатывает только при `complete`, а `NEVER` не завершается.',
        en: 'Operator order matters: `take(3)` before `reduce` makes the stream finite and `reduce` emits `3`. After `reduce` the limit is useless — `reduce` waits for the infinite `interval` to complete. `defaultIfEmpty` fires only on `complete`, and `NEVER` never completes.',
      },
      difficulty: 2,
    },
    {
      id: 'compose-correctly',
      kind: 'single',
      prompt: {
        ru: 'Какая реализация `doubleEvens()` корректна и пригодна для `source$.pipe(doubleEvens())`?',
        en: 'Which implementation of `doubleEvens()` is correct and usable as `source$.pipe(doubleEvens())`?',
      },
      options: [
        { id: 'a', text: '`const doubleEvens = () => pipe(filter((x) => x % 2 === 0), map((x) => x * 2));`' },
        { id: 'b', text: '`const doubleEvens = () => filter((x) => x % 2 === 0).pipe(map((x) => x * 2));`' },
        { id: 'c', text: '`const doubleEvens = () => [filter((x) => x % 2 === 0), map((x) => x * 2)];`' },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Функция `pipe` объединяет два оператора в один. Результат `filter(...)` — функция, а не Observable, у неё нет метода `.pipe`. Массив операторов `pipe` не принимает.',
        en: 'The `pipe` function merges two operators into one. The result of `filter(...)` is a function, not an Observable, and has no `.pipe` method. `pipe` does not accept an array of operators.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'summarize-orders',
      title: { ru: 'Сводка по заказам', en: 'Order summary' },
      description: {
        ru: 'Напишите `summarizeOrders(orders$)`. Заказ — `{ id, status, amount }`. Учитываются только заказы со `status === \'paid\'`; повтор заказа с тем же `id` игнорируется. После каждого учтённого заказа выдаётся `{ count, total }` — число учтённых заказов и сумма их `amount`.',
        en: 'Write `summarizeOrders(orders$)`. An order is `{ id, status, amount }`. Only orders with `status === \'paid\'` count; a repeated order with the same `id` is ignored. After every counted order emit `{ count, total }` — the number of counted orders and the sum of their `amount`.',
      },
      difficulty: 2,
      language: 'typescript',
      starter: `import { Observable, filter, scan } from 'rxjs';

function summarizeOrders(orders$: Observable<{ id: string; status: string; amount: number }>) {
  return orders$.pipe(
    filter((order) => order.status === 'paid'),
    scan((acc, order) => ({ count: acc.count + 1, total: acc.total + order.amount }), { count: 0, total: 0 }),
  );
}
`,
      solution: `import { Observable, filter, scan, distinct } from 'rxjs';

function summarizeOrders(orders$: Observable<{ id: string; status: string; amount: number }>) {
  return orders$.pipe(
    filter((order) => order.status === 'paid'),
    distinct((order) => order.id),
    scan((acc, order) => ({ count: acc.count + 1, total: acc.total + order.amount }), { count: 0, total: 0 }),
  );
}
`,
      tests: `
import { of } from 'rxjs';

const collect = (obs) => {
  const out = [];
  obs.subscribe((v) => out.push(v));
  return out;
};

test('counts only paid orders', () => {
  const orders = of(
    { id: '1', status: 'paid', amount: 10 },
    { id: '2', status: 'pending', amount: 99 },
    { id: '3', status: 'paid', amount: 5 },
  );
  expect(collect(summarizeOrders(orders))).toEqual([{ count: 1, total: 10 }, { count: 2, total: 15 }]);
});

test('ignores repeated ids', () => {
  const orders = of(
    { id: '1', status: 'paid', amount: 10 },
    { id: '1', status: 'paid', amount: 10 },
    { id: '2', status: 'paid', amount: 1 },
  );
  expect(collect(summarizeOrders(orders))).toEqual([{ count: 1, total: 10 }, { count: 2, total: 11 }]);
});
`,
      hints: [
        {
          ru: 'Между `filter` и `scan` нужен оператор, который пропускает только ранее не встречавшиеся ключи.',
          en: 'Between `filter` and `scan` you need an operator that passes only keys not seen before.',
        },
      ],
    },
  ],
};
