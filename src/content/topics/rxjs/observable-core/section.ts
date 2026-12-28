import type { SectionDef } from '../../../types';

export const observableCore: SectionDef = {
  id: 'observable-core',
  title: { ru: 'Observable изнутри', en: 'Observable from the inside' },
  summary: {
    ru: 'Observable как функция с контрактом, teardown и ленивость, функции создания и связь с Promise и async iteration.',
    en: 'An Observable as a function with a contract, teardown and laziness, creation functions and interop with Promises and async iteration.',
  },
  articles: [
    {
      id: 'observable-from-scratch',
      title: { ru: 'Observable с нуля', en: 'Observable from scratch' },
      summary: {
        ru: 'Observer, Subscription, teardown и почему Observable ленивый — на собственной реализации.',
        en: 'Observer, Subscription, teardown and why an Observable is lazy, through a hand-written implementation.',
      },
      sources: [
        { title: 'RxJS — Observable', url: 'https://rxjs.dev/guide/observable' },
        { title: 'RxJS — Observer', url: 'https://rxjs.dev/guide/observer' },
        { title: 'RxJS — Subscription', url: 'https://rxjs.dev/guide/subscription' },
        { title: 'Ben Lesh — Learning Observable by building Observable', url: 'https://benlesh.com/posts/learning-observable-by-building-observable/' },
      ],
      quiz: [
        {
          id: 'lazy-count',
          kind: 'single',
          prompt: {
            ru: 'Сколько раз выведется `start`?\n\n```js\nconst o$ = new Observable((s) => {\n  console.log(\'start\');\n  s.next(1);\n});\no$.subscribe();\no$.subscribe();\n```',
            en: 'How many times is `start` printed?\n\n```js\nconst o$ = new Observable((s) => {\n  console.log(\'start\');\n  s.next(1);\n});\no$.subscribe();\no$.subscribe();\n```',
          },
          options: [
            { id: 'a', text: '0' },
            { id: 'b', text: '1' },
            { id: 'c', text: '2' },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Функция-источник запускается при каждой подписке: две подписки — два запуска. Вариант «1» подошёл бы для Promise или общего (multicast) источника, но `new Observable` — холодный и unicast.',
            en: 'The producer function runs on every subscription: two subscriptions, two runs. "1" would describe a Promise or a shared (multicast) source, but `new Observable` is cold and unicast.',
          },
          difficulty: 1,
        },
        {
          id: 'next-after-complete',
          kind: 'single',
          prompt: {
            ru: 'Источник вызывает `s.next(1); s.complete(); s.next(2);`. Что получит подписчик?',
            en: 'A producer calls `s.next(1); s.complete(); s.next(2);`. What does the subscriber receive?',
          },
          options: [
            { id: 'a', text: '`1`, complete' },
            { id: 'b', text: '`1`, complete, `2`' },
            { id: 'c', text: { ru: '`1`, затем ошибку о нарушении контракта', en: '`1`, then an error about the broken contract' } },
            { id: 'd', text: '`1`, `2`, complete' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Контракт `next*(error|complete)?` запрещает уведомления после завершения. Безопасный подписчик RxJS молча игнорирует `next(2)`; ошибку он не выбрасывает.',
            en: 'The `next*(error|complete)?` contract forbids notifications after termination. The RxJS safe subscriber silently ignores `next(2)`; it does not raise an error.',
          },
          difficulty: 1,
        },
        {
          id: 'teardown-when',
          kind: 'multiple',
          prompt: {
            ru: 'Когда выполняется teardown, возвращённый функцией-источником?',
            en: 'When does the teardown returned by the producer function run?',
          },
          options: [
            { id: 'a', text: { ru: 'Когда источник вызвал `complete`', en: 'When the producer calls `complete`' } },
            { id: 'b', text: { ru: 'Когда источник вызвал `error`', en: 'When the producer calls `error`' } },
            { id: 'c', text: { ru: 'Когда подписчик вызвал `unsubscribe()`', en: 'When the subscriber calls `unsubscribe()`' } },
            { id: 'd', text: { ru: 'После каждого `next`', en: 'After every `next`' } },
            { id: 'e', text: { ru: 'Когда сборщик мусора удаляет объект Subscription', en: 'When the garbage collector removes the Subscription object' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Teardown выполняется один раз при любом завершении подписки: `complete`, `error` или `unsubscribe`. После `next` подписка продолжается, а сборщик мусора ничего не вызывает — забытая подписка на бесконечный источник так и остаётся утечкой.',
            en: 'Teardown runs once on any end of the subscription: `complete`, `error` or `unsubscribe`. A subscription continues after `next`, and the garbage collector calls nothing — a forgotten subscription to an infinite source stays a leak.',
          },
          difficulty: 1,
        },
        {
          id: 'teardown-kinds',
          kind: 'multiple',
          prompt: {
            ru: 'Что функция в `new Observable(fn)` может вернуть как логику очистки?',
            en: 'What can the function in `new Observable(fn)` return as teardown logic?',
          },
          options: [
            { id: 'a', text: { ru: 'Функцию', en: 'A function' } },
            { id: 'b', text: { ru: 'Объект `Subscription`', en: 'A `Subscription` object' } },
            { id: 'c', text: { ru: 'Любой объект с методом `unsubscribe`', en: 'Any object with an `unsubscribe` method' } },
            { id: 'd', text: { ru: 'Promise, который разрешится после очистки', en: 'A Promise that resolves after cleanup' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Тип `TeardownLogic` — это `Subscription | Unsubscribable | (() => void) | void`. Promise в нём нет: очистка синхронна, RxJS не ждёт её завершения.',
            en: '`TeardownLogic` is `Subscription | Unsubscribable | (() => void) | void`. A Promise is not part of it: teardown is synchronous and RxJS does not wait for it.',
          },
          difficulty: 2,
        },
        {
          id: 'promise-vs-observable',
          kind: 'multiple',
          prompt: {
            ru: 'Какие утверждения о Promise и Observable верны?',
            en: 'Which statements about Promises and Observables are true?',
          },
          options: [
            { id: 'a', text: { ru: 'Promise начинает работу при создании, Observable — при подписке', en: 'A Promise starts work on creation, an Observable on subscribe' } },
            { id: 'b', text: { ru: 'Observable может выдать значение синхронно внутри `subscribe`', en: 'An Observable can deliver a value synchronously inside `subscribe`' } },
            { id: 'c', text: { ru: 'Observable всегда выдаёт значения асинхронно, как Promise', en: 'An Observable always delivers values asynchronously, like a Promise' } },
            { id: 'd', text: { ru: 'Отписка от Observable вызывает teardown источника', en: 'Unsubscribing from an Observable runs the producer teardown' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Асинхронность Observable определяет источник: `of(1)` выдаёт значение прямо внутри `subscribe`. Всегда асинхронен как раз Promise — его колбэки идут через microtask.',
            en: 'The producer decides whether an Observable is asynchronous: `of(1)` delivers inside `subscribe`. It is the Promise that is always asynchronous — its callbacks go through a microtask.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'my-observable',
          title: { ru: 'Свой класс Observable', en: 'Your own Observable class' },
          description: {
            ru: 'Реализуйте `class MyObservable` без RxJS.\n\n- `new MyObservable(producer)` — `producer(observer)` вызывается только при подписке, при каждой подписке заново, и может вернуть teardown: функцию или объект с `unsubscribe()`.\n- `subscribe(observerOrNext)` принимает функцию `next` или частичного наблюдателя `{ next?, error?, complete? }` и возвращает `{ closed, unsubscribe() }`.\n- После `complete`, `error` или `unsubscribe()` уведомления не доставляются, `closed` становится `true`.\n- Teardown выполняется ровно один раз, в том числе если источник завершился синхронно до того, как вернул teardown.',
            en: 'Implement `class MyObservable` without RxJS.\n\n- `new MyObservable(producer)` — `producer(observer)` is called only on subscribe, again for every subscription, and may return teardown: a function or an object with `unsubscribe()`.\n- `subscribe(observerOrNext)` accepts a `next` function or a partial observer `{ next?, error?, complete? }` and returns `{ closed, unsubscribe() }`.\n- After `complete`, `error` or `unsubscribe()` no notifications are delivered and `closed` becomes `true`.\n- Teardown runs exactly once, including when the producer completed synchronously before returning its teardown.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `class MyObservable {
  producer: any;
  constructor(producer: any) {
    this.producer = producer;
  }

  subscribe(observerOrNext: any) {
    const observer = typeof observerOrNext === 'function' ? { next: observerOrNext } : observerOrNext;
    this.producer(observer);
    return { closed: false, unsubscribe() {} };
  }
}
`,
          solution: `class MyObservable {
  producer: any;
  constructor(producer: any) {
    this.producer = producer;
  }

  subscribe(observerOrNext: any) {
    const observer = typeof observerOrNext === 'function' ? { next: observerOrNext } : observerOrNext || {};
    let teardown: any;
    let ready = false;
    let cleaned = false;
    const cleanup = () => {
      if (!ready || cleaned) return;
      cleaned = true;
      if (typeof teardown === 'function') teardown();
      else if (teardown) teardown.unsubscribe();
    };
    const subscription = {
      closed: false,
      unsubscribe() {
        subscription.closed = true;
        cleanup();
      },
    };
    teardown = this.producer({
      next(value: unknown) {
        if (!subscription.closed) observer.next?.(value);
      },
      error(err: unknown) {
        if (subscription.closed) return;
        subscription.closed = true;
        observer.error?.(err);
        cleanup();
      },
      complete() {
        if (subscription.closed) return;
        subscription.closed = true;
        observer.complete?.();
        cleanup();
      },
    });
    ready = true;
    if (subscription.closed) cleanup();
    return subscription;
  }
}
`,
          tests: `
test('the producer runs lazily, once per subscription', () => {
  const producer = fn(() => {});
  const source = new MyObservable(producer);
  expect(producer).toHaveBeenCalledTimes(0);
  source.subscribe(() => {});
  source.subscribe(() => {});
  expect(producer).toHaveBeenCalledTimes(2);
});

test('accepts a next function and a partial observer', () => {
  const values = [];
  const source = new MyObservable((o) => { o.next(1); o.next(2); o.complete(); });
  source.subscribe((v) => values.push(v));
  source.subscribe({ next: (v) => values.push(v * 10) });
  source.subscribe({ complete: () => values.push('done') });
  expect(values).toEqual([1, 2, 10, 20, 'done']);
});

test('ignores notifications after complete', () => {
  const seen = [];
  new MyObservable((o) => { o.next(1); o.complete(); o.next(2); o.error(new Error('late')); }).subscribe({
    next: (v) => seen.push(v),
    error: () => seen.push('error'),
    complete: () => seen.push('done'),
  });
  expect(seen).toEqual([1, 'done']);
});

test('unsubscribe runs teardown once and stops delivery', () => {
  let observer;
  const teardown = fn();
  const seen = [];
  const sub = new MyObservable((o) => { observer = o; return teardown; }).subscribe((v) => seen.push(v));
  observer.next('a');
  sub.unsubscribe();
  sub.unsubscribe();
  observer.next('b');
  expect(seen).toEqual(['a']);
  expect(teardown).toHaveBeenCalledTimes(1);
  expect(sub.closed).toBe(true);
});

test('teardown runs after a synchronous complete', () => {
  const teardown = fn();
  const sub = new MyObservable((o) => { o.complete(); return teardown; }).subscribe(() => {});
  expect(teardown).toHaveBeenCalledTimes(1);
  expect(sub.closed).toBe(true);
});

test('error closes the subscription and runs an unsubscribable teardown', () => {
  let observer;
  const inner = { unsubscribe: fn() };
  const errors = [];
  const sub = new MyObservable((o) => { observer = o; return inner; }).subscribe({ error: (e) => errors.push(e.message) });
  observer.error(new Error('boom'));
  observer.error(new Error('again'));
  expect(errors).toEqual(['boom']);
  expect(inner.unsubscribe).toHaveBeenCalledTimes(1);
  expect(sub.closed).toBe(true);
});
`,
          hints: [
            {
              ru: 'Храните флаг `closed` в объекте подписки и оборачивайте каждый колбэк наблюдателя проверкой этого флага.',
              en: 'Keep a `closed` flag on the subscription object and wrap every observer callback in a check of that flag.',
            },
            {
              ru: 'Источник может вызвать `complete` до того, как вернул teardown. Запомните, что подписка уже закрыта, и выполните teardown сразу после возврата из `producer`.',
              en: 'The producer may call `complete` before it returns teardown. Remember that the subscription is already closed and run teardown right after `producer` returns.',
            },
          ],
        },
      ],
    },
    {
      id: 'creation-functions',
      title: { ru: 'Функции создания', en: 'Creation functions' },
      summary: {
        ru: 'of, from, fromEvent, interval, timer, defer, EMPTY, NEVER, throwError, iif: что выдают, когда завершаются, синхронно или нет.',
        en: 'of, from, fromEvent, interval, timer, defer, EMPTY, NEVER, throwError, iif: what they emit, when they complete, sync or async.',
      },
      sources: [
        { title: 'RxJS — Operators: creation operators', url: 'https://rxjs.dev/guide/operators#creation-operators-list' },
        { title: 'RxJS API — defer', url: 'https://rxjs.dev/api/index/function/defer' },
        { title: 'RxJS API — throwError', url: 'https://rxjs.dev/api/index/function/throwError' },
        { title: 'Learn RxJS — Creation', url: 'https://www.learnrxjs.io/learn-rxjs/operators/creation' },
      ],
      quiz: [
        {
          id: 'sync-order',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nof(1, 2).subscribe((v) => console.log(v));\nconsole.log(\'after\');\n```',
            en: 'What does the code print?\n\n```js\nof(1, 2).subscribe((v) => console.log(v));\nconsole.log(\'after\');\n```',
          },
          options: [
            { id: 'a', text: '`1 2 after`' },
            { id: 'b', text: '`after 1 2`' },
            { id: 'c', text: '`1 after 2`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`of` выдаёт значения синхронно внутри вызова `subscribe`, поэтому `after` печатается последним. Порядок `after 1 2` был бы у `from(Promise)` или `scheduled(..., asyncScheduler)`.',
            en: '`of` emits synchronously inside the `subscribe` call, so `after` is printed last. `after 1 2` would be the order for `from(Promise)` or `scheduled(..., asyncScheduler)`.',
          },
          difficulty: 1,
        },
        {
          id: 'from-fetch-count',
          kind: 'single',
          prompt: {
            ru: 'Сколько HTTP-запросов отправит код?\n\n```js\nconst a$ = from(fetch(\'/x\'));\na$.subscribe();\na$.subscribe();\n```',
            en: 'How many HTTP requests does the code send?\n\n```js\nconst a$ = from(fetch(\'/x\'));\na$.subscribe();\na$.subscribe();\n```',
          },
          options: [
            { id: 'a', text: '0' },
            { id: 'b', text: '1' },
            { id: 'c', text: '2' },
          ],
          correct: ['b'],
          explanation: {
            ru: '`fetch` вызывается один раз, когда выполняется строка с `from`: Promise жадный. Оба подписчика получают результат этого одного Promise. Два запроса дал бы `defer(() => fetch(\'/x\'))`.',
            en: '`fetch` is called once, when the line with `from` runs: a Promise is eager. Both subscribers get the result of that single Promise. `defer(() => fetch(\'/x\'))` would send two requests.',
          },
          difficulty: 2,
        },
        {
          id: 'which-complete',
          kind: 'multiple',
          prompt: { ru: 'Какие источники завершаются сами?', en: 'Which sources complete on their own?' },
          options: [
            { id: 'a', text: '`of(1)`' },
            { id: 'b', text: '`timer(100)`' },
            { id: 'c', text: '`interval(100)`' },
            { id: 'd', text: '`NEVER`' },
            { id: 'e', text: '`EMPTY`' },
          ],
          correct: ['a', 'b', 'e'],
          explanation: {
            ru: '`of` завершается после значений, `timer(100)` — после единственного `0`, `EMPTY` — сразу. `interval` — бесконечный счётчик, а `NEVER` не выдаёт ничего, включая `complete`.',
            en: '`of` completes after its values, `timer(100)` after its single `0`, `EMPTY` at once. `interval` is an infinite counter and `NEVER` emits nothing, `complete` included.',
          },
          difficulty: 1,
        },
        {
          id: 'throw-error-factory',
          kind: 'single',
          prompt: {
            ru: 'Почему в RxJS 7 рекомендуют `throwError(() => new Error(\'x\'))`, а не `throwError(new Error(\'x\'))`?',
            en: 'Why does RxJS 7 recommend `throwError(() => new Error(\'x\'))` over `throwError(new Error(\'x\'))`?',
          },
          options: [
            { id: 'a', text: { ru: 'Ошибка создаётся в момент подписки, для каждого подписчика заново, со стеком из нужного места', en: 'The error is created at subscribe time, anew for every subscriber, with a stack trace from the right place' } },
            { id: 'b', text: { ru: 'Без фабрики ошибка выбрасывается синхронно при создании Observable', en: 'Without a factory the error is thrown synchronously when the Observable is created' } },
            { id: 'c', text: { ru: 'Фабрика делает ошибку асинхронной', en: 'The factory makes the error asynchronous' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Фабрика откладывает создание ошибки до подписки — тот же принцип ленивости, что у `defer`. Форма с готовым значением ничего не выбрасывает при создании, она просто устарела; и обе формы выдают ошибку синхронно при подписке.',
            en: 'The factory defers creating the error until subscription — the same laziness as `defer`. The value form throws nothing on creation, it is just deprecated; and both forms error synchronously on subscribe.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'my-defer',
          title: { ru: 'Свой defer', en: 'Your own defer' },
          description: {
            ru: 'Напишите `myDefer(factory)`, возвращающую RxJS `Observable`. `factory()` вызывается при каждой подписке (и не раньше) и возвращает `ObservableInput`: Observable, Promise или массив. Исключение из `factory` должно прийти подписчику как `error`. Используйте `Observable` и `from` из `rxjs`.',
            en: 'Write `myDefer(factory)` returning an RxJS `Observable`. `factory()` is called on every subscription (and not before) and returns an `ObservableInput`: an Observable, a Promise or an array. An exception thrown by `factory` must reach the subscriber as `error`. Use `Observable` and `from` from `rxjs`.',
          },
          difficulty: 1,
          language: 'typescript',
          starter: `import { Observable, from } from 'rxjs';

function myDefer(factory: () => any) {
  return from(factory());
}
`,
          solution: `import { Observable, from } from 'rxjs';

function myDefer(factory: () => any) {
  return new Observable((subscriber) => {
    let input;
    try {
      input = factory();
    } catch (err) {
      subscriber.error(err);
      return;
    }
    return from(input).subscribe(subscriber);
  });
}
`,
          tests: `
import { lastValueFrom, toArray } from 'rxjs';

test('the factory is not called before subscribe', () => {
  const factory = fn(() => [1]);
  myDefer(factory);
  expect(factory).toHaveBeenCalledTimes(0);
});

test('the factory runs on every subscription', () => {
  let n = 0;
  const source = myDefer(() => [++n]);
  const seen = [];
  source.subscribe((v) => seen.push(v));
  source.subscribe((v) => seen.push(v));
  expect(seen).toEqual([1, 2]);
});

test('accepts a Promise', async () => {
  await expect(lastValueFrom(myDefer(() => Promise.resolve(5)).pipe(toArray()))).resolves.toEqual([5]);
});

test('a throwing factory becomes an error notification', () => {
  const errors = [];
  myDefer(() => { throw new Error('nope'); }).subscribe({ error: (e) => errors.push(e.message) });
  expect(errors).toEqual(['nope']);
});
`,
          hints: [
            {
              ru: 'Вызывайте фабрику внутри функции, переданной в `new Observable`, и подпишите подписчика на `from(input)`.',
              en: 'Call the factory inside the function passed to `new Observable` and subscribe the subscriber to `from(input)`.',
            },
          ],
        },
      ],
    },
    {
      id: 'promises-and-async-iteration',
      title: { ru: 'Promise и async iteration', en: 'Promises and async iteration' },
      summary: {
        ru: 'from(promise), firstValueFrom/lastValueFrom, EmptyError, отмена через AbortController и async iterable.',
        en: 'from(promise), firstValueFrom/lastValueFrom, EmptyError, cancellation through AbortController and async iterables.',
      },
      sources: [
        { title: 'RxJS — Conversion to Promises', url: 'https://rxjs.dev/deprecations/to-promise' },
        { title: 'RxJS API — firstValueFrom', url: 'https://rxjs.dev/api/index/function/firstValueFrom' },
        { title: 'RxJS API — lastValueFrom', url: 'https://rxjs.dev/api/index/function/lastValueFrom' },
        { title: 'RxJS API — from', url: 'https://rxjs.dev/api/index/function/from' },
      ],
      quiz: [
        {
          id: 'first-value-interval',
          kind: 'single',
          prompt: {
            ru: 'Что делает `await firstValueFrom(interval(10))`?',
            en: 'What does `await firstValueFrom(interval(10))` do?',
          },
          options: [
            { id: 'a', text: { ru: 'Разрешается значением `0` и отписывается от `interval`', en: 'Resolves with `0` and unsubscribes from `interval`' } },
            { id: 'b', text: { ru: 'Никогда не разрешается, потому что `interval` не завершается', en: 'Never resolves because `interval` never completes' } },
            { id: 'c', text: { ru: 'Разрешается `0`, но `interval` продолжает тикать', en: 'Resolves with `0`, but `interval` keeps ticking' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`firstValueFrom` разрешается первым значением и сразу отписывается, поэтому подходит и для бесконечных источников. Никогда не разрешился бы `lastValueFrom`: он ждёт `complete`.',
            en: '`firstValueFrom` resolves with the first value and unsubscribes at once, so it works with infinite sources too. `lastValueFrom` is the one that would never resolve: it waits for `complete`.',
          },
          difficulty: 1,
        },
        {
          id: 'last-value-empty',
          kind: 'single',
          prompt: { ru: 'Чем закончится `await lastValueFrom(EMPTY)`?', en: 'How does `await lastValueFrom(EMPTY)` end?' },
          options: [
            { id: 'a', text: { ru: 'Разрешится `undefined`', en: 'Resolves with `undefined`' } },
            { id: 'b', text: { ru: 'Отклонится с `EmptyError`', en: 'Rejects with `EmptyError`' } },
            { id: 'c', text: { ru: 'Зависнет навсегда', en: 'Hangs forever' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Без значений и без `defaultValue` обе функции отклоняются с `EmptyError`. Разрешение `undefined` — поведение устаревшего `toPromise`, которое и было причиной замены.',
            en: 'Without values and without `defaultValue` both functions reject with `EmptyError`. Resolving `undefined` is the behaviour of the deprecated `toPromise`, the very reason it was replaced.',
          },
          difficulty: 1,
        },
        {
          id: 'unsubscribe-fetch',
          kind: 'single',
          prompt: {
            ru: 'Что произойдёт с HTTP-запросом при отписке от `defer(() => fetch(url))` до прихода ответа?',
            en: 'What happens to the HTTP request when you unsubscribe from `defer(() => fetch(url))` before the response arrives?',
          },
          options: [
            { id: 'a', text: { ru: 'Запрос отменится', en: 'The request is cancelled' } },
            { id: 'b', text: { ru: 'Запрос продолжится, результат будет проигнорирован', en: 'The request continues and its result is ignored' } },
            { id: 'c', text: { ru: 'Подписчик получит ошибку `AbortError`', en: 'The subscriber gets an `AbortError`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'У Promise нет отмены, и обёртка не передаёт в `fetch` никакого `AbortSignal`. Чтобы отменять запрос, нужен `new Observable` с `AbortController` и `abort()` в teardown. Ошибки тоже не будет: после отписки уведомления не доставляются.',
            en: 'A Promise has no cancellation and the wrapper passes no `AbortSignal` to `fetch`. To cancel the request you need `new Observable` with an `AbortController` and `abort()` in teardown. There is no error either: nothing is delivered after unsubscribe.',
          },
          difficulty: 2,
        },
        {
          id: 'async-iterable',
          kind: 'multiple',
          prompt: {
            ru: '`gen` — async-генератор, выдающий `1` и `2`. Какие выражения дадут Observable, испускающий `1` и `2`?',
            en: '`gen` is an async generator that yields `1` and `2`. Which expressions give an Observable that emits `1` and `2`?',
          },
          options: [
            { id: 'a', text: '`from(gen())`' },
            { id: 'b', text: '`of(gen())`' },
            { id: 'c', text: '`of(0).pipe(switchMap(() => gen()))`' },
            { id: 'd', text: '`defer(() => gen())`' },
          ],
          correct: ['a', 'c', 'd'],
          explanation: {
            ru: '`from`, функция-проекция `switchMap` и фабрика `defer` принимают любой `ObservableInput`, включая async iterable. `of` же выдаёт свои аргументы как есть — один объект генератора.',
            en: '`from`, the `switchMap` projection and the `defer` factory all accept any `ObservableInput`, async iterables included. `of` emits its arguments as they are — a single generator object.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'my-first-value-from',
          title: { ru: 'Свой firstValueFrom', en: 'Your own firstValueFrom' },
          description: {
            ru: 'Напишите `myFirstValueFrom(source$)`, возвращающую Promise: он разрешается первым значением источника и сразу отписывается от него (в том числе для синхронного источника), отклоняется ошибкой источника, а при завершении без значений отклоняется с `Error`.',
            en: 'Write `myFirstValueFrom(source$)` returning a Promise that resolves with the first value of the source and unsubscribes from it at once (a synchronous source included), rejects with the source error, and rejects with an `Error` when the source completes without values.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `function myFirstValueFrom(source$: any): Promise<any> {
  return Promise.reject(new Error('not implemented'));
}
`,
          solution: `function myFirstValueFrom(source$: any): Promise<any> {
  return new Promise((resolve, reject) => {
    let hasValue = false;
    let subscription: any;
    subscription = source$.subscribe({
      next(value: unknown) {
        hasValue = true;
        resolve(value);
        subscription?.unsubscribe();
      },
      error: reject,
      complete() {
        if (!hasValue) reject(new Error('no elements in sequence'));
      },
    });
    if (hasValue) subscription.unsubscribe();
  });
}
`,
          tests: `
import { Observable, EMPTY, throwError, of } from 'rxjs';

test('resolves with the first value', async () => {
  await expect(myFirstValueFrom(of(1, 2, 3))).resolves.toBe(1);
});

test('unsubscribes from a synchronous endless source', async () => {
  const teardown = fn();
  const source = new Observable((s) => { s.next('a'); s.next('b'); return teardown; });
  await expect(myFirstValueFrom(source)).resolves.toBe('a');
  expect(teardown).toHaveBeenCalledTimes(1);
});

test('unsubscribes from an asynchronous source', async () => {
  const teardown = fn();
  const source = new Observable((s) => {
    const id = setTimeout(() => s.next('late'), 5);
    return () => { clearTimeout(id); teardown(); };
  });
  await expect(myFirstValueFrom(source)).resolves.toBe('late');
  expect(teardown).toHaveBeenCalledTimes(1);
});

test('rejects with the source error', async () => {
  await expect(myFirstValueFrom(throwError(() => new Error('boom')))).rejects.toHaveProperty('message', 'boom');
});

test('rejects when the source is empty', async () => {
  await expect(myFirstValueFrom(EMPTY)).rejects.toBeInstanceOf(Error);
});
`,
          hints: [
            {
              ru: 'Синхронный источник выдаст значение до того, как `subscribe` вернёт подписку. Запомните флаг и отпишитесь сразу после `subscribe`.',
              en: 'A synchronous source emits before `subscribe` returns the subscription. Remember a flag and unsubscribe right after `subscribe`.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'what-is-lazy',
      kind: 'multiple',
      prompt: {
        ru: 'Какие выражения не начинают никакой работы, пока на результат не подписались?',
        en: 'Which expressions start no work until someone subscribes to the result?',
      },
      options: [
        { id: 'a', text: '`defer(() => fetch(url))`' },
        { id: 'b', text: '`new Observable((s) => { fetch(url).then((r) => s.next(r)); })`' },
        { id: 'c', text: '`from(fetch(url))`' },
        { id: 'd', text: '`firstValueFrom(timer(100))`' },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: 'Фабрика `defer` и функция-источник `new Observable` вызываются только при подписке. `from(fetch(url))` уже вызвал `fetch`, а `firstValueFrom` сам подписывается сразу и возвращает Promise.',
        en: 'The `defer` factory and the `new Observable` producer run only on subscribe. `from(fetch(url))` has already called `fetch`, and `firstValueFrom` subscribes immediately and returns a Promise.',
      },
      difficulty: 2,
    },
    {
      id: 'mixed-order',
      kind: 'single',
      prompt: {
        ru: 'Что выведет код?\n\n```js\nfrom(Promise.resolve(\'p\')).subscribe(console.log);\nof(\'s\').subscribe(console.log);\nconsole.log(\'end\');\n```',
        en: 'What does the code print?\n\n```js\nfrom(Promise.resolve(\'p\')).subscribe(console.log);\nof(\'s\').subscribe(console.log);\nconsole.log(\'end\');\n```',
      },
      options: [
        { id: 'a', text: '`p s end`' },
        { id: 'b', text: '`s end p`' },
        { id: 'c', text: '`s p end`' },
      ],
      correct: ['b'],
      explanation: {
        ru: '`of` выдаёт `s` синхронно, затем печатается `end`, а значение Promise приходит в microtask — после завершения текущего синхронного кода. Порядок подписок здесь не решает: `p` подписан первым, но доставка асинхронна.',
        en: '`of` emits `s` synchronously, then `end` is printed, and the Promise value arrives in a microtask, after the current synchronous code. Subscription order does not decide here: `p` subscribes first, but its delivery is asynchronous.',
      },
      difficulty: 2,
    },
    {
      id: 'real-cancel',
      kind: 'single',
      prompt: {
        ru: 'Какой вариант действительно прерывает сетевой запрос при отписке?',
        en: 'Which option really aborts the network request on unsubscribe?',
      },
      options: [
        { id: 'a', text: '`from(fetch(url))`' },
        { id: 'b', text: '`defer(() => fetch(url))`' },
        { id: 'c', text: '`new Observable((s) => { const c = new AbortController(); fetch(url, { signal: c.signal }).then((r) => { s.next(r); s.complete(); }); return () => c.abort(); })`' },
      ],
      correct: ['c'],
      explanation: {
        ru: 'Отменить запрос может только teardown, который вызывает `abort()` у сигнала, переданного в `fetch`. `defer` делает запрос ленивым, но после старта отменить его нельзя.',
        en: 'Only a teardown that calls `abort()` on the signal passed to `fetch` can cancel the request. `defer` makes the request lazy, but once started it cannot be cancelled.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'from-abortable',
      title: { ru: 'Отменяемая обёртка над Promise', en: 'A cancellable wrapper over a Promise' },
      description: {
        ru: 'Напишите `fromAbortable(start)`, где `start(signal: AbortSignal): Promise<T>`. Результат — RxJS `Observable`, который вызывает `start` при каждой подписке (не раньше), выдаёт результат и завершается, превращает отказ Promise в `error`, а при отписке до завершения вызывает `abort()` у переданного сигнала.',
        en: 'Write `fromAbortable(start)` where `start(signal: AbortSignal): Promise<T>`. The result is an RxJS `Observable` that calls `start` on every subscription (not before), emits the result and completes, turns a rejection into `error`, and calls `abort()` on the passed signal when unsubscribed before completion.',
      },
      difficulty: 2,
      language: 'typescript',
      starter: `import { Observable, from } from 'rxjs';

function fromAbortable(start: (signal: AbortSignal) => Promise<any>) {
  return from(start(new AbortController().signal));
}
`,
      solution: `import { Observable } from 'rxjs';

function fromAbortable(start: (signal: AbortSignal) => Promise<any>) {
  return new Observable((subscriber) => {
    const controller = new AbortController();
    start(controller.signal).then(
      (value) => {
        subscriber.next(value);
        subscriber.complete();
      },
      (err) => subscriber.error(err),
    );
    return () => controller.abort();
  });
}
`,
      tests: `
import { lastValueFrom, toArray } from 'rxjs';

test('start is called lazily, once per subscription', () => {
  const start = fn(() => new Promise(() => {}));
  const source = fromAbortable(start);
  expect(start).toHaveBeenCalledTimes(0);
  source.subscribe();
  source.subscribe();
  expect(start).toHaveBeenCalledTimes(2);
});

test('emits the result and completes', async () => {
  await expect(lastValueFrom(fromAbortable(() => Promise.resolve(42)).pipe(toArray()))).resolves.toEqual([42]);
});

test('a rejection becomes an error', async () => {
  await expect(lastValueFrom(fromAbortable(() => Promise.reject(new Error('down'))))).rejects.toHaveProperty('message', 'down');
});

test('unsubscribe before settle aborts the signal', () => {
  let signal;
  const sub = fromAbortable((s) => { signal = s; return new Promise(() => {}); }).subscribe();
  expect(signal.aborted).toBe(false);
  sub.unsubscribe();
  expect(signal.aborted).toBe(true);
});
`,
      hints: [
        {
          ru: 'Создайте `AbortController` внутри функции `new Observable`, а `abort()` верните как teardown.',
          en: 'Create the `AbortController` inside the `new Observable` function and return `abort()` as teardown.',
        },
      ],
    },
  ],
};
