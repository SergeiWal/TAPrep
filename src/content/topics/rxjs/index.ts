import type { TopicDef } from '../../types';
import { observableCore } from './observable-core/section';
import { operators } from './operators/section';
import { combinationFlattening } from './combination-flattening/section';
import { errorHandling } from './error-handling/section';
import { subjectsMulticasting } from './subjects-multicasting/section';
import { schedulersTesting } from './schedulers-testing/section';
import { practicalPatterns } from './practical-patterns/section';

export const rxjs: TopicDef = {
  id: 'rxjs',
  title: { ru: 'RxJS', en: 'RxJS' },
  summary: {
    ru: 'Observable с нуля, операторы, Subjects, планировщики, higher-order observables, тестирование.',
    en: 'Observables from scratch, operators, Subjects, schedulers, higher-order observables, testing.',
  },
  badge: 'Rx',
  hue: 320,
  sections: [
    observableCore,
    operators,
    combinationFlattening,
    errorHandling,
    subjectsMulticasting,
    schedulersTesting,
    practicalPatterns,
  ],
  quiz: [
    {
      id: 'share-replay-start-count',
      kind: 'single',
      prompt: {
        ru: 'Сколько раз выведется `start`?\n\n```js\nconst src$ = defer(() => {\n  console.log(\'start\');\n  return of(1);\n}).pipe(shareReplay(1));\nsrc$.subscribe();\nsrc$.subscribe();\n```',
        en: 'How many times is `start` printed?\n\n```js\nconst src$ = defer(() => {\n  console.log(\'start\');\n  return of(1);\n}).pipe(shareReplay(1));\nsrc$.subscribe();\nsrc$.subscribe();\n```',
      },
      options: [
        { id: 'a', text: '1' },
        { id: 'b', text: '2' },
        { id: 'c', text: '0' },
      ],
      correct: ['a'],
      explanation: {
        ru: '`defer` ленив, но `shareReplay(1)` делит одну подписку на источник и не сбрасывается после `complete`: второй подписчик получает `1` из буфера. С `share()` источник запустился бы дважды, потому что после завершения `share` перезапускает его.',
        en: '`defer` is lazy, but `shareReplay(1)` shares one subscription to the source and does not reset after `complete`: the second subscriber gets `1` from the buffer. With `share()` the source would start twice, because `share` restarts it after completion.',
      },
      difficulty: 2,
    },
    {
      id: 'refresh-button',
      kind: 'single',
      prompt: {
        ru: 'Кнопка «Обновить»: повторные клики во время загрузки игнорируются, при ошибке показывается запасное значение, а флаг загрузки снимается при любом исходе, и кнопка продолжает работать. Какой вариант верен?',
        en: 'A "Refresh" button: repeated clicks during a load are ignored, a failure shows a fallback, the loading flag is cleared on any outcome, and the button keeps working. Which option is right?',
      },
      options: [
        { id: 'a', text: '`clicks$.pipe(exhaustMap(() => load().pipe(catchError(() => of(fallback)), finalize(() => setLoading(false)))))`' },
        { id: 'b', text: '`clicks$.pipe(switchMap(() => load()), catchError(() => of(fallback)), finalize(() => setLoading(false)))`' },
        { id: 'c', text: '`clicks$.pipe(mergeMap(() => load().pipe(catchError(() => of(fallback)))), finalize(() => setLoading(false)))`' },
      ],
      correct: ['a'],
      explanation: {
        ru: '`exhaustMap` игнорирует клики во время загрузки, а `catchError` и `finalize` внутри проекции относятся к каждой загрузке и не завершают поток кликов. Во втором варианте первая ошибка заменит весь поток, а `finalize` на внешнем потоке сработает только при его завершении; в третьем клики не игнорируются.',
        en: '`exhaustMap` ignores clicks during a load, and `catchError` and `finalize` inside the projection apply to each load without ending the click stream. In the second option the first error replaces the whole stream and `finalize` on the outer stream fires only when it ends; the third does not ignore clicks.',
      },
      difficulty: 2,
    },
    {
      id: 'requests-per-subscriber',
      kind: 'single',
      prompt: {
        ru: '`const user$ = id$.pipe(switchMap((id) => http.get(\'/users/\' + id)))`, где `id$` — `BehaviorSubject`. Два компонента подписаны на `user$`. Сколько HTTP-запросов уйдёт на одно изменение `id$`?',
        en: '`const user$ = id$.pipe(switchMap((id) => http.get(\'/users/\' + id)))` where `id$` is a `BehaviorSubject`. Two components subscribe to `user$`. How many HTTP requests does one `id$` change send?',
      },
      options: [
        { id: 'a', text: '2' },
        { id: 'b', text: '1' },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Subject общий, но цепочка `switchMap` строится для каждой подписки, и каждый подписчик подписывается на свой холодный HTTP-запрос. Один запрос дал бы `share()` или `shareReplay()` после `switchMap`.',
        en: 'The Subject is shared, but the `switchMap` chain is built per subscription, and each subscriber subscribes to its own cold HTTP request. `share()` or `shareReplay()` after `switchMap` would give one request.',
      },
      difficulty: 2,
    },
    {
      id: 'makes-finite',
      kind: 'multiple',
      prompt: {
        ru: 'Какие операторы, добавленные к `interval(1000)`, делают поток конечным?',
        en: 'Which operators, added to `interval(1000)`, make the stream finite?',
      },
      options: [
        { id: 'a', text: '`take(3)`' },
        { id: 'b', text: '`takeUntil(timer(5000))`' },
        { id: 'c', text: '`first()`' },
        { id: 'd', text: '`shareReplay(1)`' },
        { id: 'e', text: '`debounceTime(500)`' },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: '`take`, `takeUntil` и `first` завершают поток и отписываются от источника. `shareReplay` и `debounceTime` только меняют, кто и когда получает значения, — бесконечный источник остаётся бесконечным.',
        en: '`take`, `takeUntil` and `first` complete the stream and unsubscribe from the source. `shareReplay` and `debounceTime` only change who receives values and when — an infinite source stays infinite.',
      },
      difficulty: 1,
    },
    {
      id: 'concat-map-marble',
      kind: 'single',
      prompt: {
        ru: 'Что выдаст `cold(\'a-b|\').pipe(concatMap(() => cold(\'--x|\')))`?',
        en: 'What does `cold(\'a-b|\').pipe(concatMap(() => cold(\'--x|\')))` emit?',
      },
      options: [
        { id: 'a', text: '`--x--x|`' },
        { id: 'b', text: '`--x-x|`' },
        { id: 'c', text: '`----x|`' },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Внутренний поток для `a` выдаёт `x` на кадре 2 и завершается на 3; только тогда начинается поток для `b` — `x` на 5, завершение на 6. `--x-x|` дал бы `mergeMap`, `----x|` — `switchMap`.',
        en: 'The inner stream for `a` emits `x` at frame 2 and completes at 3; only then does the stream for `b` start — `x` at 5, completion at 6. `--x-x|` is what `mergeMap` gives, `----x|` is `switchMap`.',
      },
      difficulty: 2,
    },
    {
      id: 'combine-latest-error',
      kind: 'single',
      prompt: {
        ru: 'В `combineLatest([prices$, rates$])` поток `rates$` упал с ошибкой. Что произойдёт?',
        en: 'In `combineLatest([prices$, rates$])` the `rates$` stream errors. What happens?',
      },
      options: [
        { id: 'a', text: { ru: 'Результат упадёт с этой ошибкой и отпишется от `prices$`', en: 'The result errors with that error and unsubscribes from `prices$`' } },
        { id: 'b', text: { ru: 'Результат продолжит выдавать значения с последним курсом', en: 'The result keeps emitting with the last rate' } },
        { id: 'c', text: { ru: 'Результат завершится без ошибки', en: 'The result completes without an error' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Ошибка любого источника — завершающее уведомление для всего результата; остальные источники отписываются. Чтобы продолжить с последним значением, ошибку `rates$` нужно перехватить на нём самом, например `catchError(() => EMPTY)`.',
        en: 'An error of any source is a terminal notification for the whole result; the other sources are unsubscribed. To continue with the last value, catch the `rates$` error on `rates$` itself, for example with `catchError(() => EMPTY)`.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'shared-autocomplete',
      title: { ru: 'Общий автокомплит', en: 'Shared autocomplete' },
      description: {
        ru: 'Напишите `createAutocomplete(search)`, возвращающую `{ input(query), results$ }`.\n\n- `input(query)` отправляет текст в поток запросов (используйте Subject).\n- `results$` ждёт 3 мс тишины, пропускает запрос, равный предыдущему, отменяет устаревший поиск и заменяет упавший поиск на `[]`, не завершая поток.\n- Сколько бы подписчиков ни было у `results$`, `search` вызывается один раз на запрос.',
        en: 'Write `createAutocomplete(search)` returning `{ input(query), results$ }`.\n\n- `input(query)` pushes text into the query stream (use a Subject).\n- `results$` waits for 3 ms of silence, skips a query equal to the previous one, cancels a stale search and replaces a failed search with `[]` without ending the stream.\n- However many subscribers `results$` has, `search` is called once per query.',
      },
      difficulty: 3,
      language: 'typescript',
      starter: `import { Observable, Subject, debounceTime, switchMap } from 'rxjs';

function createAutocomplete(search: (query: string) => Observable<string[]>) {
  const queries = new Subject<string>();
  return {
    input: (query: string) => queries.next(query),
    results$: queries.pipe(debounceTime(3), switchMap(search)),
  };
}
`,
      solution: `import { Observable, Subject, of, debounceTime, distinctUntilChanged, switchMap, catchError, share } from 'rxjs';

function createAutocomplete(search: (query: string) => Observable<string[]>) {
  const queries = new Subject<string>();
  return {
    input: (query: string) => queries.next(query),
    results$: queries.pipe(
      debounceTime(3),
      distinctUntilChanged(),
      switchMap((query) => search(query).pipe(catchError(() => of([])))),
      share(),
    ),
  };
}
`,
      tests: `
import { TestScheduler } from 'rxjs/testing';

test('two subscribers share one search per query', () => {
  const scheduler = new TestScheduler((actual, expected) => expect(actual).toEqual(expected));
  const calls = [];
  scheduler.run(({ cold, expectObservable }) => {
    const search = (q) => {
      calls.push(q);
      return cold('-r|', { r: [q] });
    };
    const autocomplete = createAutocomplete(search);
    expectObservable(autocomplete.results$).toBe('-----x', { x: ['abc'] });
    expectObservable(autocomplete.results$).toBe('-----x', { x: ['abc'] });
    scheduler.schedule(() => autocomplete.input('ab'), 0);
    scheduler.schedule(() => autocomplete.input('abc'), 1);
    scheduler.schedule(() => autocomplete.input('abc'), 8);
  });
  expect(calls).toEqual(['abc']);
});

test('a failed search gives [] and later queries still work', () => {
  const scheduler = new TestScheduler((actual, expected) => expect(actual).toEqual(expected));
  scheduler.run(({ cold, expectObservable }) => {
    const search = (q) => (q === 'bad' ? cold('-#') : cold('-r|', { r: [q] }));
    const autocomplete = createAutocomplete(search);
    expectObservable(autocomplete.results$).toBe('----e-----y', { e: [], y: ['good'] });
    scheduler.schedule(() => autocomplete.input('bad'), 0);
    scheduler.schedule(() => autocomplete.input('good'), 6);
  });
});
`,
      hints: [
        {
          ru: 'Соберите цепочку из `debounceTime`, `distinctUntilChanged`, `switchMap` с `catchError` внутри и завершите её `share()`, чтобы подписчики делили одно выполнение.',
          en: 'Build the chain from `debounceTime`, `distinctUntilChanged`, `switchMap` with `catchError` inside, and end it with `share()` so subscribers share one execution.',
        },
      ],
    },
  ],
};
