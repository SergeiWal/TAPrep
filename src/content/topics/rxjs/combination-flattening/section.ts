import type { SectionDef } from '../../../types';

export const combinationFlattening: SectionDef = {
  id: 'combination-flattening',
  title: { ru: 'Комбинирование и higher-order observables', en: 'Combination and higher-order observables' },
  summary: {
    ru: 'combineLatest, withLatestFrom, zip, forkJoin, merge, concat, race и четыре стратегии сплющивания: merge, concat, switch, exhaust.',
    en: 'combineLatest, withLatestFrom, zip, forkJoin, merge, concat, race and the four flattening strategies: merge, concat, switch, exhaust.',
  },
  articles: [
    {
      id: 'combination-operators',
      title: { ru: 'Операторы комбинирования', en: 'Combination operators' },
      summary: {
        ru: 'Когда выдают значения и когда завершаются combineLatest, withLatestFrom, zip, forkJoin, merge, concat и race.',
        en: 'When combineLatest, withLatestFrom, zip, forkJoin, merge, concat and race emit and complete.',
      },
      sources: [
        { title: 'RxJS API — combineLatest', url: 'https://rxjs.dev/api/index/function/combineLatest' },
        { title: 'RxJS API — forkJoin', url: 'https://rxjs.dev/api/index/function/forkJoin' },
        { title: 'RxJS API — withLatestFrom', url: 'https://rxjs.dev/api/index/function/withLatestFrom' },
        { title: 'Learn RxJS — Combination', url: 'https://www.learnrxjs.io/learn-rxjs/operators/combination' },
      ],
      quiz: [
        {
          id: 'main-source-only',
          kind: 'single',
          prompt: {
            ru: 'Нужно, чтобы клик по кнопке выдавал `[click, текущий фильтр]`, а смена фильтра сама по себе ничего не выдавала. Какой оператор подходит?',
            en: 'A button click must emit `[click, current filter]`, while a filter change alone must emit nothing. Which operator fits?',
          },
          options: [
            { id: 'a', text: '`clicks$.pipe(withLatestFrom(filter$))`' },
            { id: 'b', text: '`combineLatest([clicks$, filter$])`' },
            { id: 'c', text: '`zip([clicks$, filter$])`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`withLatestFrom` выдаёт только по значениям основного источника и подмешивает последнее значение остальных. `combineLatest` выдал бы и на смену фильтра, а `zip` связал бы n-й клик с n-м значением фильтра.',
            en: '`withLatestFrom` emits only on values of the main source and adds the latest value of the others. `combineLatest` would also emit on a filter change, and `zip` would pair the n-th click with the n-th filter value.',
          },
          difficulty: 1,
        },
        {
          id: 'fork-join-silent',
          kind: 'multiple',
          prompt: {
            ru: 'В каких случаях `forkJoin([a$, b$])` не выдаст ни одного значения и не упадёт с ошибкой?',
            en: 'In which cases does `forkJoin([a$, b$])` emit no value and raise no error?',
          },
          options: [
            { id: 'a', text: { ru: '`a$` завершается, не выдав ни одного значения', en: '`a$` completes without emitting any value' } },
            { id: 'b', text: { ru: '`b$` — это `interval(1000)`', en: '`b$` is `interval(1000)`' } },
            { id: 'c', text: { ru: '`a$` выдаёт три значения, `b$` — одно, оба завершаются', en: '`a$` emits three values, `b$` one, both complete' } },
            { id: 'd', text: { ru: '`a$` падает с ошибкой', en: '`a$` errors' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: '`forkJoin` выдаёт последние значения, когда завершились все источники. Пустой источник делает результат невозможным — `forkJoin` просто завершается; бесконечный не даёт дождаться конца. При трёх и одном значении выдаётся `[третье, первое]`, а ошибка источника приходит как ошибка.',
            en: '`forkJoin` emits the last values once all sources complete. An empty source makes a result impossible — `forkJoin` just completes; an infinite one never lets it finish. With three and one values it emits `[third, first]`, and a source error arrives as an error.',
          },
          difficulty: 2,
        },
        {
          id: 'combine-latest-blocked',
          kind: 'single',
          prompt: {
            ru: '`combineLatest([user$, prefs$])`, где `prefs$` пока ничего не выдал, а `user$` выдал три значения. Что получил подписчик?',
            en: '`combineLatest([user$, prefs$])` where `prefs$` has emitted nothing yet and `user$` has emitted three values. What has the subscriber received?',
          },
          options: [
            { id: 'a', text: { ru: 'Ничего', en: 'Nothing' } },
            { id: 'b', text: { ru: 'Три массива с `undefined` на месте `prefs`', en: 'Three arrays with `undefined` in place of `prefs`' } },
            { id: 'c', text: { ru: 'Ошибку', en: 'An error' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`combineLatest` ждёт первого значения от каждого источника и до этого молчит. Чтобы результат появился сразу, дайте `prefs$` начальное значение через `startWith`.',
            en: '`combineLatest` waits for the first value of every source and stays silent until then. To get output immediately, give `prefs$` an initial value with `startWith`.',
          },
          difficulty: 1,
        },
        {
          id: 'concat-hot',
          kind: 'single',
          prompt: {
            ru: '`concat(timer(1000), clicks$)`, где `clicks$` — горячий поток кликов. Что случится с кликами в первую секунду?',
            en: '`concat(timer(1000), clicks$)` where `clicks$` is a hot stream of clicks. What happens to clicks during the first second?',
          },
          options: [
            { id: 'a', text: { ru: 'Они потеряются', en: 'They are lost' } },
            { id: 'b', text: { ru: 'Они будут буферизованы и выданы после таймера', en: 'They are buffered and emitted after the timer' } },
            { id: 'c', text: { ru: 'Они будут выданы сразу, параллельно с таймером', en: 'They are emitted immediately, in parallel with the timer' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`concat` подписывается на следующий источник только после завершения предыдущего. Горячий источник не повторяет прошлые значения, поэтому клики до подписки потеряны. Параллельно работал бы `merge`.',
            en: '`concat` subscribes to the next source only after the previous one completes. A hot source does not replay past values, so clicks before the subscription are lost. Running in parallel is what `merge` does.',
          },
          difficulty: 2,
        },
        {
          id: 'zip-output',
          kind: 'single',
          prompt: {
            ru: 'Что выдаст `zip([of(1, 2, 3), of(\'a\', \'b\')])`?',
            en: 'What does `zip([of(1, 2, 3), of(\'a\', \'b\')])` emit?',
          },
          options: [
            { id: 'a', text: "`[1, 'a'] [2, 'b']`" },
            { id: 'b', text: "`[1, 'a'] [2, 'b'] [3, 'b']`" },
            { id: 'c', text: "`[3, 'b']`" },
          ],
          correct: ['a'],
          explanation: {
            ru: '`zip` составляет пары по индексу; у третьего числа нет пары, а второй источник завершился, поэтому результат завершается после двух пар. Вариант `[3, \'b\']` повторяет последнее значение — так поступил бы `combineLatest`.',
            en: '`zip` pairs by index; the third number has no partner and the second source has completed, so the result completes after two pairs. Reusing the last value, as in `[3, \'b\']`, is what `combineLatest` does.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'my-combine-latest',
          title: { ru: 'Свой combineLatest', en: 'Your own combineLatest' },
          description: {
            ru: 'Реализуйте `myCombineLatest(sources: Observable[])` через `new Observable`, без встроенного `combineLatest`.\n\n- Выдаёт **новый** массив последних значений при каждом значении любого источника, но только после того, как каждый источник выдал хотя бы одно.\n- Завершается, когда завершились все источники; пустой массив источников — сразу `complete`.\n- Ошибка любого источника приходит подписчику, и от остальных источников происходит отписка.\n- При отписке потребителя отписывается от всех источников.',
            en: 'Implement `myCombineLatest(sources: Observable[])` with `new Observable`, without the built-in `combineLatest`.\n\n- Emits a **new** array of the latest values whenever any source emits, but only after every source has emitted at least once.\n- Completes when all sources complete; an empty array of sources completes at once.\n- An error from any source reaches the subscriber and the other sources are unsubscribed.\n- When the consumer unsubscribes, all sources are unsubscribed.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `import { Observable } from 'rxjs';

function myCombineLatest(sources: Observable<any>[]) {
  return new Observable<any[]>((subscriber) => {
    subscriber.complete();
  });
}
`,
          solution: `import { Observable, Subscription } from 'rxjs';

function myCombineLatest(sources: Observable<any>[]) {
  return new Observable<any[]>((subscriber) => {
    const total = sources.length;
    if (total === 0) {
      subscriber.complete();
      return;
    }
    const values = new Array(total);
    const hasValue = new Array(total).fill(false);
    let ready = 0;
    let completed = 0;
    const subscriptions = new Subscription();
    sources.forEach((source, i) => {
      subscriptions.add(
        source.subscribe({
          next(value) {
            if (!hasValue[i]) {
              hasValue[i] = true;
              ready++;
            }
            values[i] = value;
            if (ready === total) subscriber.next(values.slice());
          },
          error: (err) => subscriber.error(err),
          complete() {
            if (++completed === total) subscriber.complete();
          },
        }),
      );
    });
    return subscriptions;
  });
}
`,
          tests: `
import { TestScheduler } from 'rxjs/testing';

const scheduler = () => new TestScheduler((actual, expected) => expect(actual).toEqual(expected));

test('emits after every source emitted, then on every value', () => {
  scheduler().run(({ cold, expectObservable }) => {
    const a = cold('a---b---|');
    const b = cold('--x---y-|');
    expectObservable(myCombineLatest([a, b])).toBe('--c-d-e-|', {
      c: ['a', 'x'],
      d: ['b', 'x'],
      e: ['b', 'y'],
    });
  });
});

test('errors and unsubscribes from the other sources', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const a = cold('a-#');
    const b = cold('-x---');
    expectObservable(myCombineLatest([a, b])).toBe('-c#', { c: ['a', 'x'] });
    expectSubscriptions(b.subscriptions).toBe('^-!');
  });
});

test('an empty list completes at once', () => {
  scheduler().run(({ expectObservable }) => {
    expectObservable(myCombineLatest([])).toBe('|');
  });
});

test('unsubscribing reaches every source', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const a = cold('a-----');
    const b = cold('-b----');
    expectObservable(myCombineLatest([a, b]), '^--!').toBe('-c-', { c: ['a', 'b'] });
    expectSubscriptions(a.subscriptions).toBe('^--!');
    expectSubscriptions(b.subscriptions).toBe('^--!');
  });
});
`,
          hints: [
            {
              ru: 'Храните массив последних значений и счётчик источников, выдавших хотя бы одно значение. Выдавайте копию массива (`slice()`), иначе ранее выданные массивы изменятся.',
              en: 'Keep an array of latest values and a counter of sources that have emitted at least once. Emit a copy of the array (`slice()`), or arrays emitted earlier will change.',
            },
            {
              ru: 'Соберите подписки в один `Subscription` через `add` и верните его как teardown.',
              en: 'Collect the subscriptions into one `Subscription` with `add` and return it as teardown.',
            },
          ],
        },
      ],
    },
    {
      id: 'higher-order-observables',
      title: { ru: 'Higher-order observables', en: 'Higher-order observables' },
      summary: {
        ru: 'Observable из Observable, почему подписка внутри подписки — антипаттерн, mergeAll/concatAll/switchAll/exhaustAll.',
        en: 'An Observable of Observables, why subscribe-inside-subscribe is an anti-pattern, mergeAll/concatAll/switchAll/exhaustAll.',
      },
      sources: [
        { title: 'RxJS — Higher-order Observables', url: 'https://rxjs.dev/guide/higher-order-observables' },
        { title: 'RxJS API — switchAll', url: 'https://rxjs.dev/api/index/function/switchAll' },
        { title: 'RxJS API — concatAll', url: 'https://rxjs.dev/api/index/function/concatAll' },
      ],
      quiz: [
        {
          id: 'map-no-request',
          kind: 'single',
          prompt: {
            ru: 'Сколько HTTP-запросов отправит `query$.pipe(map((q) => http.get(\'/s?q=\' + q))).subscribe()` после трёх значений `query$`? (`http.get` возвращает холодный Observable.)',
            en: 'How many HTTP requests does `query$.pipe(map((q) => http.get(\'/s?q=\' + q))).subscribe()` send after three `query$` values? (`http.get` returns a cold Observable.)',
          },
          options: [
            { id: 'a', text: '0' },
            { id: 'b', text: '1' },
            { id: 'c', text: '3' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`map` выдаёт сами внутренние Observable, а на них никто не подписан — холодный запрос не стартует. Три запроса отправил бы оператор сплющивания, например `mergeMap`.',
            en: '`map` emits the inner Observables themselves, and nobody subscribes to them — a cold request does not start. A flattening operator such as `mergeMap` would send three requests.',
          },
          difficulty: 1,
        },
        {
          id: 'nested-subscribe',
          kind: 'multiple',
          prompt: {
            ru: 'Какие проблемы у кода `query$.subscribe((q) => search(q).subscribe(render))`?',
            en: 'What problems does `query$.subscribe((q) => search(q).subscribe(render))` have?',
          },
          options: [
            { id: 'a', text: { ru: 'Отписка от `query$` не отменяет внутренние запросы', en: 'Unsubscribing from `query$` does not cancel the inner requests' } },
            { id: 'b', text: { ru: 'Устаревший ответ может отрисоваться после свежего', en: 'A stale response can be rendered after a fresh one' } },
            { id: 'c', text: { ru: 'Ошибки внутренних запросов не попадают во внешний поток', en: 'Errors of the inner requests do not reach the outer stream' } },
            { id: 'd', text: { ru: 'Каждый внутренний запрос отправляется дважды', en: 'Every inner request is sent twice' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Внутренние подписки нигде не хранятся, гонки ничем не ограничены, а ошибки остаются внутри. Двойных запросов здесь нет: на каждый внутренний Observable ровно одна подписка.',
            en: 'The inner subscriptions are not stored anywhere, races are unchecked and errors stay inside. There are no double requests: each inner Observable gets exactly one subscription.',
          },
          difficulty: 2,
        },
        {
          id: 'switch-map-equivalent',
          kind: 'single',
          prompt: { ru: 'Чему эквивалентен `switchMap(fn)`?', en: 'What is `switchMap(fn)` equivalent to?' },
          options: [
            { id: 'a', text: '`map(fn), switchAll()`' },
            { id: 'b', text: '`switchAll(), map(fn)`' },
            { id: 'c', text: '`mergeMap(fn, 1)`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Сначала значение превращается во внутренний Observable, потом поток сплющивается с переключением на последний. `mergeMap(fn, 1)` — это `concatMap`, он ставит в очередь, а не отменяет.',
            en: 'First the value is mapped to an inner Observable, then the stream is flattened by switching to the latest. `mergeMap(fn, 1)` is `concatMap`: it queues instead of cancelling.',
          },
          difficulty: 1,
        },
        {
          id: 'merge-map-never-completes',
          kind: 'single',
          prompt: {
            ru: 'Когда завершится `of(1, 2).pipe(mergeMap(() => interval(10)))`?',
            en: 'When does `of(1, 2).pipe(mergeMap(() => interval(10)))` complete?',
          },
          options: [
            { id: 'a', text: { ru: 'Никогда', en: 'Never' } },
            { id: 'b', text: { ru: 'Сразу после того, как `of` выдал `2`', en: 'Right after `of` emits `2`' } },
            { id: 'c', text: { ru: 'Через 10 мс', en: 'After 10 ms' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Результат сплющивания завершается, когда завершились внешний источник и все активные внутренние. `of` завершился, но внутренние `interval` бесконечны.',
            en: 'A flattened result completes when the outer source and all active inners have completed. `of` has completed, but the inner `interval`s are infinite.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'flattening-strategies',
      title: { ru: 'mergeMap, switchMap, concatMap, exhaustMap', en: 'mergeMap, switchMap, concatMap, exhaustMap' },
      summary: {
        ru: 'Что делать с начатой работой: отменить, дождаться, распараллелить или игнорировать новое — и когда какой оператор выбрать.',
        en: 'What to do with work in flight: cancel it, wait for it, run in parallel or ignore the new one — and when to pick which operator.',
      },
      sources: [
        { title: 'RxJS API — switchMap', url: 'https://rxjs.dev/api/index/function/switchMap' },
        { title: 'RxJS API — exhaustMap', url: 'https://rxjs.dev/api/index/function/exhaustMap' },
        { title: 'RxJS API — concatMap', url: 'https://rxjs.dev/api/index/function/concatMap' },
        { title: 'Learn RxJS — switchMap', url: 'https://www.learnrxjs.io/learn-rxjs/operators/transformation/switchmap' },
      ],
      quiz: [
        {
          id: 'login-button',
          kind: 'single',
          prompt: {
            ru: 'Кнопка «Войти» отправляет запрос; повторные клики, пока запрос идёт, надо игнорировать. Какой оператор?',
            en: 'A "Log in" button sends a request; repeated clicks while the request runs must be ignored. Which operator?',
          },
          options: [
            { id: 'a', text: '`exhaustMap`' },
            { id: 'b', text: '`switchMap`' },
            { id: 'c', text: '`concatMap`' },
            { id: 'd', text: '`mergeMap`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`exhaustMap` игнорирует новые значения, пока активен внутренний поток. `switchMap` отменил бы первый запрос и отправил новый, `concatMap` поставил бы клики в очередь и отправил несколько запросов.',
            en: '`exhaustMap` ignores new values while an inner stream is active. `switchMap` would cancel the first request and send a new one, `concatMap` would queue the clicks and send several requests.',
          },
          difficulty: 1,
        },
        {
          id: 'ordered-saves',
          kind: 'single',
          prompt: {
            ru: 'Каждая правка документа должна сохраниться на сервере, строго в порядке правок. Какой оператор?',
            en: 'Every document edit must be saved on the server, strictly in the order of the edits. Which operator?',
          },
          options: [
            { id: 'a', text: '`concatMap`' },
            { id: 'b', text: '`switchMap`' },
            { id: 'c', text: '`exhaustMap`' },
            { id: 'd', text: '`mergeMap`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`concatMap` дожидается завершения текущего сохранения и только потом начинает следующее. `mergeMap` сохранял бы параллельно без гарантии порядка, `switchMap` и `exhaustMap` теряли бы правки.',
            en: '`concatMap` waits for the current save to finish before starting the next. `mergeMap` would save in parallel without an order guarantee, `switchMap` and `exhaustMap` would lose edits.',
          },
          difficulty: 1,
        },
        {
          id: 'which-produced',
          kind: 'single',
          prompt: {
            ru: 'Каждый внутренний поток — `---x|`. Какой оператор дал такой результат?\n\n```\nouter:  a-b-------|\nresult: ---A------|\n```',
            en: 'Every inner stream is `---x|`. Which operator produced this result?\n\n```\nouter:  a-b-------|\nresult: ---A------|\n```',
          },
          options: [
            { id: 'a', text: '`exhaustMap`' },
            { id: 'b', text: '`switchMap`' },
            { id: 'c', text: '`concatMap`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`b` пришёл, пока внутренний поток `a` ещё работал, и был проигнорирован — это `exhaustMap`. `switchMap` выдал бы только `B` на кадре 5, а `concatMap` — `A` и затем `B` на кадре 7.',
            en: '`b` arrived while the inner stream of `a` was still running and was ignored — that is `exhaustMap`. `switchMap` would emit only `B` at frame 5, and `concatMap` would emit `A` and then `B` at frame 7.',
          },
          difficulty: 2,
        },
        {
          id: 'concat-is-merge-one',
          kind: 'single',
          prompt: { ru: 'Чему эквивалентен `concatMap(fn)`?', en: 'What is `concatMap(fn)` equivalent to?' },
          options: [
            { id: 'a', text: '`mergeMap(fn, 1)`' },
            { id: 'b', text: '`switchMap(fn)`' },
            { id: 'c', text: '`exhaustMap(fn)`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`mergeMap` с ограничением параллельности 1 держит одну активную подписку и буферизует остальные значения — ровно поведение `concatMap`. `exhaustMap` тоже держит одну подписку, но новые значения отбрасывает.',
            en: '`mergeMap` with concurrency 1 keeps one active subscription and buffers the other values — exactly what `concatMap` does. `exhaustMap` also keeps one subscription but drops new values.',
          },
          difficulty: 2,
        },
        {
          id: 'which-drop',
          kind: 'multiple',
          prompt: {
            ru: 'Какие операторы могут не довести до результата работу для некоторых внешних значений?',
            en: 'Which operators may never produce results for some outer values?',
          },
          options: [
            { id: 'a', text: '`switchMap`' },
            { id: 'b', text: '`exhaustMap`' },
            { id: 'c', text: '`concatMap`' },
            { id: 'd', text: '`mergeMap`' },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: '`switchMap` отменяет начатую работу, `exhaustMap` не начинает новую, пока занят. `concatMap` и `mergeMap` обрабатывают каждое значение — по очереди или параллельно.',
            en: '`switchMap` cancels work in flight, `exhaustMap` starts no new work while busy. `concatMap` and `mergeMap` process every value — in turn or in parallel.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'my-switch-map',
          title: { ru: 'Свой switchMap', en: 'Your own switchMap' },
          description: {
            ru: 'Реализуйте оператор `mySwitchMap(project)` через `new Observable`, без встроенных операторов сплющивания.\n\n- На каждое внешнее значение вызывает `project(value, index)` (результат — `ObservableInput`, оберните через `from`) и подписывается на него, отписавшись от предыдущего внутреннего потока.\n- Завершается, только когда завершились внешний поток и активный внутренний.\n- Ошибки внешнего и внутреннего потоков пробрасываются.\n- При отписке потребителя отписывается от внешнего и внутреннего потоков.',
            en: 'Implement the operator `mySwitchMap(project)` with `new Observable`, without built-in flattening operators.\n\n- For every outer value call `project(value, index)` (the result is an `ObservableInput`; wrap it with `from`) and subscribe to it after unsubscribing from the previous inner stream.\n- Complete only when both the outer stream and the active inner one have completed.\n- Forward errors of the outer and inner streams.\n- When the consumer unsubscribes, unsubscribe from the outer and inner streams.',
          },
          difficulty: 3,
          language: 'typescript',
          starter: `import { Observable, mergeMap } from 'rxjs';

function mySwitchMap(project: (value: any, index: number) => any) {
  return (source: Observable<any>) => source.pipe(mergeMap(project));
}
`,
          solution: `import { Observable, from } from 'rxjs';

function mySwitchMap(project: (value: any, index: number) => any) {
  return (source: Observable<any>) =>
    new Observable<any>((subscriber) => {
      let index = 0;
      let innerSubscription: any = null;
      let innerActive = false;
      let outerDone = false;
      const outerSubscription = source.subscribe({
        next(value) {
          innerSubscription?.unsubscribe();
          innerActive = true;
          innerSubscription = from(project(value, index++)).subscribe({
            next: (inner) => subscriber.next(inner),
            error: (err) => subscriber.error(err),
            complete() {
              innerActive = false;
              if (outerDone) subscriber.complete();
            },
          });
        },
        error: (err) => subscriber.error(err),
        complete() {
          outerDone = true;
          if (!innerActive) subscriber.complete();
        },
      });
      return () => {
        outerSubscription.unsubscribe();
        innerSubscription?.unsubscribe();
      };
    });
}
`,
          tests: `
import { TestScheduler } from 'rxjs/testing';
import { of, toArray } from 'rxjs';

const scheduler = () => new TestScheduler((actual, expected) => expect(actual).toEqual(expected));

test('switches to the latest inner stream', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const innerA = cold('--1-2|');
    const innerB = cold('-3|');
    const outer = cold('-a--b----|');
    const result = outer.pipe(mySwitchMap((v) => (v === 'a' ? innerA : innerB)));
    expectObservable(result).toBe('---1-3---|');
    expectSubscriptions(innerA.subscriptions).toBe('-^--!');
    expectSubscriptions(innerB.subscriptions).toBe('----^-!');
  });
});

test('waits for the active inner stream before completing', () => {
  scheduler().run(({ cold, expectObservable }) => {
    const inner = cold('--x--|');
    expectObservable(cold('-a|').pipe(mySwitchMap(() => inner))).toBe('---x--|');
  });
});

test('passes the index and accepts synchronous inputs', () => {
  let out;
  of('a', 'b', 'c').pipe(mySwitchMap((v, i) => [v + i]), toArray()).subscribe((v) => (out = v));
  expect(out).toEqual(['a0', 'b1', 'c2']);
});

test('forwards inner errors', () => {
  scheduler().run(({ cold, expectObservable }) => {
    expectObservable(cold('-a').pipe(mySwitchMap(() => cold('-#')))).toBe('--#');
  });
});

test('unsubscribing tears down the inner stream', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const inner = cold('------x');
    expectObservable(cold('a').pipe(mySwitchMap(() => inner)), '^--!').toBe('---');
    expectSubscriptions(inner.subscriptions).toBe('^--!');
  });
});
`,
          hints: [
            {
              ru: 'Храните текущую внутреннюю подписку и флаг «внутренний поток активен»: внутренний поток может завершиться синхронно, ещё до того, как `subscribe` вернёт подписку.',
              en: 'Keep the current inner subscription and an "inner is active" flag: an inner stream can complete synchronously, before `subscribe` returns the subscription.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'combine-vs-fork',
      kind: 'single',
      prompt: {
        ru: '`a$` выдаёт `1` на кадре 1 и `2` на кадре 3, затем завершается; `b$` выдаёт `x` на кадре 2 и завершается на кадре 5. Сколько массивов выдадут `combineLatest([a$, b$])` и `forkJoin([a$, b$])`?',
        en: '`a$` emits `1` at frame 1 and `2` at frame 3, then completes; `b$` emits `x` at frame 2 and completes at frame 5. How many arrays do `combineLatest([a$, b$])` and `forkJoin([a$, b$])` emit?',
      },
      options: [
        { id: 'a', text: { ru: '`combineLatest` — 2, `forkJoin` — 1', en: '`combineLatest` 2, `forkJoin` 1' } },
        { id: 'b', text: { ru: '`combineLatest` — 3, `forkJoin` — 1', en: '`combineLatest` 3, `forkJoin` 1' } },
        { id: 'c', text: { ru: 'Оба — по 1', en: 'Both 1' } },
      ],
      correct: ['a'],
      explanation: {
        ru: '`combineLatest` молчит до кадра 2, затем выдаёт `[1, x]` и на кадре 3 — `[2, x]`. `forkJoin` выдаёт один массив `[2, x]` на кадре 5, когда завершились оба. Значение `1` на кадре 1 не даёт массива: `b$` ещё ничего не выдал.',
        en: '`combineLatest` is silent until frame 2, then emits `[1, x]` and at frame 3 `[2, x]`. `forkJoin` emits one array `[2, x]` at frame 5, when both have completed. The `1` at frame 1 makes no array: `b$` has not emitted yet.',
      },
      difficulty: 2,
    },
    {
      id: 'catch-inside',
      kind: 'single',
      prompt: {
        ru: 'Поиск по мере ввода должен продолжать работать после ошибки одного запроса. Где поставить `catchError`?',
        en: 'A typeahead must keep working after one request fails. Where should `catchError` go?',
      },
      options: [
        { id: 'a', text: '`query$.pipe(switchMap((q) => search(q).pipe(catchError(() => of([])))))`' },
        { id: 'b', text: '`query$.pipe(switchMap((q) => search(q)), catchError(() => of([])))`' },
        { id: 'c', text: '`query$.pipe(catchError(() => of([])), switchMap((q) => search(q)))`' },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Ошибка внутреннего потока роняет результат `switchMap` целиком. Пойманная внутри, она заменяется на `[]`, а внешний поток живёт. `catchError` после `switchMap` заменит весь поток на `of([])`, который завершится, — поиск перестанет работать.',
        en: 'An inner error errors the whole `switchMap` result. Caught inside, it is replaced with `[]` and the outer stream lives on. `catchError` after `switchMap` replaces the whole stream with `of([])`, which completes — the typeahead stops working.',
      },
      difficulty: 2,
    },
    {
      id: 'dashboard-choice',
      kind: 'single',
      prompt: {
        ru: 'Дашборд при каждой смене фильтра загружает три независимых виджета параллельно и показывает их, когда пришли все три; устаревшую загрузку надо отменять. Какая комбинация подходит?',
        en: 'A dashboard, on every filter change, loads three independent widgets in parallel and shows them when all three have arrived; a stale load must be cancelled. Which combination fits?',
      },
      options: [
        { id: 'a', text: '`filter$.pipe(switchMap((f) => forkJoin([loadA(f), loadB(f), loadC(f)])))`' },
        { id: 'b', text: '`filter$.pipe(concatMap((f) => forkJoin([loadA(f), loadB(f), loadC(f)])))`' },
        { id: 'c', text: '`filter$.pipe(switchMap((f) => concat(loadA(f), loadB(f), loadC(f))))`' },
      ],
      correct: ['a'],
      explanation: {
        ru: '`forkJoin` запускает загрузки параллельно и выдаёт результат, когда пришли все, а `switchMap` отменяет его при новом фильтре. `concatMap` не отменил бы устаревшую загрузку, а `concat` загружал бы виджеты по очереди и выдавал их по одному.',
        en: '`forkJoin` runs the loads in parallel and emits when all have arrived, and `switchMap` cancels it on a new filter. `concatMap` would not cancel a stale load, and `concat` would load the widgets one by one and emit them separately.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'save-sequentially',
      title: { ru: 'Последовательное сохранение', en: 'Sequential saving' },
      description: {
        ru: 'Напишите `saveSequentially(changes$, save)`, где `save(draft)` возвращает Observable с ответом сервера. Каждая правка должна сохраниться, строго по порядку: следующее сохранение начинается после завершения предыдущего. Результат выдаёт ответы сервера и завершается после последнего сохранения.',
        en: 'Write `saveSequentially(changes$, save)` where `save(draft)` returns an Observable with the server response. Every change must be saved, strictly in order: the next save starts after the previous one completes. The result emits the server responses and completes after the last save.',
      },
      difficulty: 1,
      language: 'typescript',
      starter: `import { Observable, switchMap } from 'rxjs';

function saveSequentially(changes$: Observable<string>, save: (draft: string) => Observable<string>) {
  return changes$.pipe(switchMap((draft) => save(draft)));
}
`,
      solution: `import { Observable, concatMap } from 'rxjs';

function saveSequentially(changes$: Observable<string>, save: (draft: string) => Observable<string>) {
  return changes$.pipe(concatMap((draft) => save(draft)));
}
`,
      tests: `
import { TestScheduler } from 'rxjs/testing';

test('saves every change in order', () => {
  const scheduler = new TestScheduler((actual, expected) => expect(actual).toEqual(expected));
  scheduler.run(({ cold, expectObservable }) => {
    const changes = cold('a-b|');
    const save = (draft) => cold('---s|', { s: 'saved:' + draft });
    expectObservable(saveSequentially(changes, save)).toBe('---A---B|', { A: 'saved:a', B: 'saved:b' });
  });
});

test('starts the next save only after the previous one completes', () => {
  const scheduler = new TestScheduler((actual, expected) => expect(actual).toEqual(expected));
  scheduler.run(({ cold, expectObservable, expectSubscriptions }) => {
    const first = cold('--1|');
    const second = cold('-2|');
    const save = (draft) => (draft === 'a' ? first : second);
    expectObservable(saveSequentially(cold('ab|'), save)).toBe('--1-2|');
    expectSubscriptions(second.subscriptions).toBe('---^-!');
  });
});
`,
      hints: [
        {
          ru: 'Какой оператор сплющивания ставит новые внутренние потоки в очередь, пока не завершится текущий?',
          en: 'Which flattening operator queues new inner streams until the current one completes?',
        },
      ],
    },
  ],
};
