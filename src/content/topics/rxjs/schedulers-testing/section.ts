import type { SectionDef } from '../../../types';

export const schedulersTesting: SectionDef = {
  id: 'schedulers-testing',
  title: { ru: 'Время, планировщики и marble-тесты', en: 'Time, schedulers and marble testing' },
  summary: {
    ru: 'Планировщики и порядок выполнения, debounceTime/throttleTime/auditTime/sampleTime, TestScheduler и синтаксис marble-диаграмм.',
    en: 'Schedulers and execution order, debounceTime/throttleTime/auditTime/sampleTime, TestScheduler and marble syntax.',
  },
  articles: [
    {
      id: 'schedulers',
      title: { ru: 'Планировщики', en: 'Schedulers' },
      summary: {
        ru: 'queue, asap, async и animationFrame, порядок выполнения, observeOn и subscribeOn, планировщики в тестах.',
        en: 'queue, asap, async and animationFrame, execution order, observeOn and subscribeOn, schedulers in tests.',
      },
      sources: [
        { title: 'RxJS — Scheduler', url: 'https://rxjs.dev/guide/scheduler' },
        { title: 'RxJS API — observeOn', url: 'https://rxjs.dev/api/index/function/observeOn' },
        { title: 'RxJS API — scheduled', url: 'https://rxjs.dev/api/index/function/scheduled' },
      ],
      quiz: [
        {
          id: 'scheduler-order',
          kind: 'single',
          prompt: {
            ru: 'В каком порядке выведутся строки?\n\n```js\nscheduled([\'async\'], asyncScheduler).subscribe(console.log);\nscheduled([\'asap\'], asapScheduler).subscribe(console.log);\nPromise.resolve(\'promise\').then(console.log);\nscheduled([\'queue\'], queueScheduler).subscribe(console.log);\nof(\'sync\').subscribe(console.log);\n```',
            en: 'In what order are the lines printed?\n\n```js\nscheduled([\'async\'], asyncScheduler).subscribe(console.log);\nscheduled([\'asap\'], asapScheduler).subscribe(console.log);\nPromise.resolve(\'promise\').then(console.log);\nscheduled([\'queue\'], queueScheduler).subscribe(console.log);\nof(\'sync\').subscribe(console.log);\n```',
          },
          options: [
            { id: 'a', text: '`queue sync asap promise async`' },
            { id: 'b', text: '`async asap promise queue sync`' },
            { id: 'c', text: '`queue sync promise asap async`' },
            { id: 'd', text: '`sync queue asap async promise`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`queue` и `of` синхронны и идут в порядке подписки. `asap` и Promise — microtask-и в порядке постановки: `asap` запланирован раньше. `async` — macrotask (`setTimeout`), он последний, хотя подписан первым.',
            en: '`queue` and `of` are synchronous and run in subscription order. `asap` and the Promise are microtasks in queue order: `asap` was scheduled first. `async` is a macrotask (`setTimeout`) and runs last although it subscribed first.',
          },
          difficulty: 2,
        },
        {
          id: 'default-schedulers',
          kind: 'single',
          prompt: {
            ru: 'Какой планировщик используют `interval` и `debounceTime` по умолчанию, а какой — `of`?',
            en: 'Which scheduler do `interval` and `debounceTime` use by default, and which one does `of` use?',
          },
          options: [
            { id: 'a', text: { ru: '`asyncScheduler`; `of` не использует планировщик и выдаёт синхронно', en: '`asyncScheduler`; `of` uses no scheduler and emits synchronously' } },
            { id: 'b', text: { ru: '`asapScheduler`; `of` — `queueScheduler`', en: '`asapScheduler`; `of` uses `queueScheduler`' } },
            { id: 'c', text: { ru: 'Все три — `asyncScheduler`', en: 'All three use `asyncScheduler`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Операторы времени работают через `setTimeout`/`setInterval`, то есть `asyncScheduler`. `of` без планировщика выдаёт значения прямо в `subscribe`; асинхронную версию даёт `scheduled([...], asyncScheduler)`.',
            en: 'Time operators run on `setTimeout`/`setInterval`, i.e. `asyncScheduler`. `of` without a scheduler emits right inside `subscribe`; `scheduled([...], asyncScheduler)` gives the async version.',
          },
          difficulty: 1,
        },
        {
          id: 'observe-vs-subscribe-on',
          kind: 'single',
          prompt: { ru: 'Чем `observeOn` отличается от `subscribeOn`?', en: 'How does `observeOn` differ from `subscribeOn`?' },
          options: [
            { id: 'a', text: { ru: '`observeOn` перепланирует доставку уведомлений, `subscribeOn` — момент подписки на источник', en: '`observeOn` reschedules notification delivery, `subscribeOn` reschedules the moment of subscribing to the source' } },
            { id: 'b', text: { ru: '`observeOn` перепланирует подписку, `subscribeOn` — значения', en: '`observeOn` reschedules the subscription, `subscribeOn` the values' } },
            { id: 'c', text: { ru: 'Это синонимы', en: 'They are synonyms' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`observeOn` влияет на всё, что ниже по цепочке: каждое `next`/`error`/`complete` планируется заново. `subscribeOn` откладывает только старт источника, дальнейшие значения он не перепланирует.',
            en: '`observeOn` affects everything downstream: every `next`/`error`/`complete` is rescheduled. `subscribeOn` only delays the start of the source and does not reschedule later values.',
          },
          difficulty: 2,
        },
        {
          id: 'observe-on-asap',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nof(1, 2).pipe(observeOn(asapScheduler)).subscribe(console.log);\nconsole.log(\'after\');\n```',
            en: 'What does the code print?\n\n```js\nof(1, 2).pipe(observeOn(asapScheduler)).subscribe(console.log);\nconsole.log(\'after\');\n```',
          },
          options: [
            { id: 'a', text: '`after 1 2`' },
            { id: 'b', text: '`1 2 after`' },
            { id: 'c', text: '`1 after 2`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`observeOn(asapScheduler)` переносит доставку значений в microtask, после текущего синхронного кода. Без него `of` выдал бы `1 2` до `after`.',
            en: '`observeOn(asapScheduler)` moves value delivery into a microtask, after the current synchronous code. Without it `of` would emit `1 2` before `after`.',
          },
          difficulty: 1,
        },
        {
          id: 'why-scheduler-param',
          kind: 'single',
          prompt: {
            ru: 'Зачем собственному оператору со временем параметр `scheduler = asyncScheduler`?',
            en: 'Why give a custom time-based operator a `scheduler = asyncScheduler` parameter?',
          },
          options: [
            { id: 'a', text: { ru: 'Чтобы в тестах подставить планировщик виртуального времени', en: 'So that tests can pass a virtual-time scheduler' } },
            { id: 'b', text: { ru: 'Без него оператор не сможет отписаться', en: 'Without it the operator cannot unsubscribe' } },
            { id: 'c', text: { ru: 'Чтобы оператор выполнялся в отдельном потоке', en: 'So that the operator runs on a separate thread' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Планировщик — точка подмены времени: в тестах передают `TestScheduler`, и таймеры идут по виртуальным кадрам. К отписке и к потокам выполнения это не относится — JavaScript однопоточен.',
            en: 'The scheduler is the seam for replacing time: tests pass a `TestScheduler` and timers advance in virtual frames. It has nothing to do with unsubscribing or threads — JavaScript is single-threaded.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'deliver-as-microtask',
          title: { ru: 'Доставка в microtask', en: 'Delivery as a microtask' },
          description: {
            ru: 'Напишите `toMicrotask(source$)`: результат выдаёт те же значения, но после текущего синхронного кода — в microtask, раньше, чем сработают `setTimeout`-колбэки, даже запланированные до подписки.',
            en: 'Write `toMicrotask(source$)`: the result emits the same values, but after the current synchronous code — in a microtask, before `setTimeout` callbacks run, even those scheduled before the subscription.',
          },
          difficulty: 1,
          language: 'typescript',
          starter: `import { Observable } from 'rxjs';

function toMicrotask<T>(source$: Observable<T>) {
  return source$;
}
`,
          solution: `import { Observable, observeOn, asapScheduler } from 'rxjs';

function toMicrotask<T>(source$: Observable<T>) {
  return source$.pipe(observeOn(asapScheduler));
}
`,
          tests: `
import { of } from 'rxjs';

test('values arrive after sync code but before timers', async () => {
  const log = [];
  setTimeout(() => log.push('timeout'));
  toMicrotask(of(1, 2)).subscribe((v) => log.push(v));
  Promise.resolve().then(() => log.push('promise'));
  log.push('sync');
  await sleep(10);
  expect(log).toEqual(['sync', 1, 2, 'promise', 'timeout']);
});
`,
          hints: [
            {
              ru: 'Какой планировщик работает через microtask и какой оператор перепланирует уведомления?',
              en: 'Which scheduler runs work as a microtask, and which operator reschedules notifications?',
            },
          ],
        },
      ],
    },
    {
      id: 'time-based-operators',
      title: { ru: 'Операторы времени', en: 'Time-based operators' },
      summary: {
        ru: 'debounceTime, throttleTime, auditTime, sampleTime, bufferTime и delay на одной диаграмме и как выбрать нужный.',
        en: 'debounceTime, throttleTime, auditTime, sampleTime, bufferTime and delay on one diagram, and how to pick one.',
      },
      sources: [
        { title: 'RxJS API — debounceTime', url: 'https://rxjs.dev/api/index/function/debounceTime' },
        { title: 'RxJS API — throttleTime', url: 'https://rxjs.dev/api/index/function/throttleTime' },
        { title: 'RxJS API — auditTime', url: 'https://rxjs.dev/api/index/function/auditTime' },
        { title: 'RxJS API — sampleTime', url: 'https://rxjs.dev/api/index/function/sampleTime' },
      ],
      quiz: [
        {
          id: 'search-input',
          kind: 'single',
          prompt: {
            ru: 'Запрос поиска нужно отправлять, когда пользователь перестал печатать на 300 мс. Какой оператор?',
            en: 'The search request must be sent when the user has stopped typing for 300 ms. Which operator?',
          },
          options: [
            { id: 'a', text: '`debounceTime(300)`' },
            { id: 'b', text: '`throttleTime(300)`' },
            { id: 'c', text: '`sampleTime(300)`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`debounceTime` выдаёт последнее значение после паузы заданной длины и перезапускает таймер на каждое нажатие. `throttleTime` отправил бы первый символ сразу, `sampleTime` — снимки каждые 300 мс во время набора.',
            en: '`debounceTime` emits the last value after a quiet period and restarts its timer on every keystroke. `throttleTime` would send the first character at once, `sampleTime` would take snapshots every 300 ms while typing.',
          },
          difficulty: 1,
        },
        {
          id: 'debounce-continuous',
          kind: 'single',
          prompt: {
            ru: 'События прокрутки приходят каждые 10 мс без перерывов. Что выдаст `scroll$.pipe(debounceTime(100))`, пока пользователь крутит?',
            en: 'Scroll events arrive every 10 ms without pauses. What does `scroll$.pipe(debounceTime(100))` emit while the user keeps scrolling?',
          },
          options: [
            { id: 'a', text: { ru: 'Ничего', en: 'Nothing' } },
            { id: 'b', text: { ru: 'Одно значение каждые 100 мс', en: 'One value every 100 ms' } },
            { id: 'c', text: { ru: 'Первое событие сразу', en: 'The first event immediately' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Каждое событие перезапускает таймер `debounceTime`, и 100 мс тишины не наступают. Значение каждые 100 мс дали бы `auditTime` или `throttleTime`.',
            en: 'Every event restarts the `debounceTime` timer, and 100 ms of silence never come. A value every 100 ms is what `auditTime` or `throttleTime` would give.',
          },
          difficulty: 2,
        },
        {
          id: 'which-operator-marble',
          kind: 'single',
          prompt: {
            ru: 'Какой оператор с `t = 3` дал такой результат?\n\n```\ninput:  abc----d----|\nresult: a------d----|\n```',
            en: 'Which operator with `t = 3` produced this result?\n\n```\ninput:  abc----d----|\nresult: a------d----|\n```',
          },
          options: [
            { id: 'a', text: '`throttleTime(3)`' },
            { id: 'b', text: '`auditTime(3)`' },
            { id: 'c', text: '`debounceTime(3)`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Первое значение серии проходит сразу, остальные в окне отбрасываются — это `throttleTime` с `leading: true`. `auditTime` выдал бы `c` в конце окна (кадр 3), `debounceTime` — `c` после тишины (кадр 5).',
            en: 'The first value of a burst passes immediately and the rest in the window are dropped — that is `throttleTime` with `leading: true`. `auditTime` would emit `c` at the end of the window (frame 3), `debounceTime` would emit `c` after the silence (frame 5).',
          },
          difficulty: 2,
        },
        {
          id: 'completion-behaviour',
          kind: 'multiple',
          prompt: { ru: 'Какие утверждения верны?', en: 'Which statements are true?' },
          options: [
            { id: 'a', text: { ru: '`debounceTime` сразу выдаёт отложенное значение, когда источник завершился', en: '`debounceTime` emits a pending value at once when the source completes' } },
            { id: 'b', text: { ru: '`auditTime` выдаёт отложенное значение в конце окна и только потом завершается', en: '`auditTime` emits a pending value at the end of the window and only then completes' } },
            { id: 'c', text: { ru: '`throttleTime` с настройками по умолчанию выдаёт последнее значение окна', en: '`throttleTime` with default settings emits the last value of the window' } },
            { id: 'd', text: { ru: '`bufferTime` выдаёт пустые массивы, если за интервал ничего не пришло', en: '`bufferTime` emits empty arrays when nothing arrived during the interval' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'По умолчанию у `throttleTime` `trailing: false` — последнее значение окна отбрасывается; чтобы его получить, нужен `{ trailing: true }`. Остальные утверждения описывают реальное поведение операторов.',
            en: 'By default `throttleTime` has `trailing: false` — the last value of the window is dropped; you need `{ trailing: true }` to get it. The other statements describe the real behaviour of the operators.',
          },
          difficulty: 3,
        },
      ],
      tasks: [
        {
          id: 'autosave',
          title: { ru: 'Автосохранение после паузы', en: 'Autosave after a pause' },
          description: {
            ru: 'Напишите `autosave(changes$, save, ms)`. Черновик сохраняется, когда правки прекратились на `ms` мс (сохраняется последний черновик); если поток правок завершился, отложенный черновик сохраняется сразу. Сохранения выполняются по очереди; результат выдаёт ответы `save(draft)` (Observable).',
            en: 'Write `autosave(changes$, save, ms)`. A draft is saved when edits have stopped for `ms` ms (the latest draft is saved); if the stream of edits completes, a pending draft is saved at once. Saves run one after another; the result emits the responses of `save(draft)` (an Observable).',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `import { Observable, auditTime, concatMap } from 'rxjs';

function autosave(changes$: Observable<string>, save: (draft: string) => Observable<string>, ms: number) {
  return changes$.pipe(auditTime(ms), concatMap(save));
}
`,
          solution: `import { Observable, debounceTime, concatMap } from 'rxjs';

function autosave(changes$: Observable<string>, save: (draft: string) => Observable<string>, ms: number) {
  return changes$.pipe(debounceTime(ms), concatMap(save));
}
`,
          tests: `
import { TestScheduler } from 'rxjs/testing';

test('saves the latest draft after a pause and flushes on complete', () => {
  const scheduler = new TestScheduler((actual, expected) => expect(actual).toEqual(expected));
  scheduler.run(({ cold, expectObservable }) => {
    const changes = cold('a-b------c|');
    const save = (draft) => cold('-s|', { s: 'saved:' + draft });
    expectObservable(autosave(changes, save, 3)).toBe('------x----y|', { x: 'saved:b', y: 'saved:c' });
  });
});

test('continuous typing saves nothing until a pause', () => {
  const scheduler = new TestScheduler((actual, expected) => expect(actual).toEqual(expected));
  scheduler.run(({ cold, expectObservable }) => {
    const changes = cold('abcdefg----');
    const save = (draft) => cold('(s|)', { s: draft });
    expectObservable(autosave(changes, save, 3)).toBe('---------g-');
  });
});
`,
          hints: [
            {
              ru: '`auditTime` выдаёт значение через `ms` после первой правки, даже если набор продолжается. Нужен оператор, который ждёт тишины.',
              en: '`auditTime` emits `ms` after the first edit even if typing continues. You need an operator that waits for silence.',
            },
          ],
        },
      ],
    },
    {
      id: 'marble-testing',
      title: { ru: 'Marble-тесты и TestScheduler', en: 'Marble testing and TestScheduler' },
      summary: {
        ru: 'Виртуальное время, синтаксис диаграмм, cold и hot, expectObservable и expectSubscriptions, проверка отмены.',
        en: 'Virtual time, marble syntax, cold and hot, expectObservable and expectSubscriptions, testing cancellation.',
      },
      sources: [
        { title: 'RxJS — Testing RxJS code with marble diagrams', url: 'https://rxjs.dev/guide/testing/marble-testing' },
        { title: 'RxJS API — TestScheduler', url: 'https://rxjs.dev/api/testing/TestScheduler' },
      ],
      quiz: [
        {
          id: 'group-frames',
          kind: 'single',
          prompt: { ru: 'На каком кадре значение `c` в `\'(ab)-c\'`?', en: 'At which frame is `c` in `\'(ab)-c\'`?' },
          options: [
            { id: 'a', text: '5' },
            { id: 'b', text: '2' },
            { id: 'c', text: '1' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Группа выдаёт `a` и `b` на кадре 0, но занимает четыре символа: `-` стоит на кадре 4, `c` — на кадре 5. Кадр 2 получился бы, если бы группа занимала один кадр.',
            en: 'The group emits `a` and `b` at frame 0 but occupies four characters: `-` is at frame 4 and `c` at frame 5. Frame 2 would be right if the group took one frame.',
          },
          difficulty: 2,
        },
        {
          id: 'time-progression',
          kind: 'single',
          prompt: { ru: 'На каком кадре значение `b` в `\'a 9ms b\'`?', en: 'At which frame is `b` in `\'a 9ms b\'`?' },
          options: [
            { id: 'a', text: '10' },
            { id: 'b', text: '9' },
            { id: 'c', text: '11' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`a` занимает кадр 0, следующая позиция — 1, `9ms` продвигает время до 10. Пробелы игнорируются. Ответ 9 не учитывает кадр, занятый самим `a`.',
            en: '`a` occupies frame 0, the next position is 1, `9ms` advances time to 10. Spaces are ignored. The answer 9 forgets the frame taken by `a` itself.',
          },
          difficulty: 2,
        },
        {
          id: 'cold-vs-hot-helper',
          kind: 'single',
          prompt: {
            ru: 'Чем `hot(\'-a-^-b-|\')` отличается от `cold(\'-a-b-|\')` в marble-тесте?',
            en: 'How does `hot(\'-a-^-b-|\')` differ from `cold(\'-a-b-|\')` in a marble test?',
          },
          options: [
            { id: 'a', text: { ru: 'Горячий идёт независимо от подписки, `^` — момент подписки теста, значение `a` до него не будет получено', en: 'The hot one runs regardless of subscription, `^` is the moment the test subscribes, and `a` before it is not received' } },
            { id: 'b', text: { ru: 'Горячий выдаёт значения синхронно, холодный — асинхронно', en: 'The hot one emits synchronously, the cold one asynchronously' } },
            { id: 'c', text: { ru: 'Ничем, `^` — просто разделитель', en: 'No difference, `^` is just a separator' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Холодный Observable начинает диаграмму в момент подписки тестируемого кода; горячий живёт по своей временной шкале, где `^` — кадр 0 подписки. Синхронность здесь ни при чём: оба работают в виртуальном времени.',
            en: 'A cold Observable starts its diagram when the code under test subscribes; a hot one lives on its own timeline where `^` is frame 0 of the subscription. Synchrony is irrelevant: both run in virtual time.',
          },
          difficulty: 2,
        },
        {
          id: 'not-virtualised',
          kind: 'single',
          prompt: {
            ru: 'Что внутри `testScheduler.run(...)` **не** переводится на виртуальное время?',
            en: 'What inside `testScheduler.run(...)` is **not** switched to virtual time?',
          },
          options: [
            { id: 'a', text: { ru: 'Настоящий Promise, который ждёт тестируемый код', en: 'A real Promise that the code under test awaits' } },
            { id: 'b', text: '`delay(1000)`' },
            { id: 'c', text: '`debounceTime(300)`' },
            { id: 'd', text: '`timer(500)`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`run` подменяет планировщики RxJS, и операторы времени идут по виртуальным кадрам. Разрешение Promise — microtask движка, `TestScheduler` им не управляет.',
            en: '`run` replaces RxJS schedulers, so time operators advance in virtual frames. Promise resolution is an engine microtask that `TestScheduler` does not control.',
          },
          difficulty: 2,
        },
        {
          id: 'expect-subscriptions',
          kind: 'single',
          prompt: { ru: 'Для чего нужен `expectSubscriptions`?', en: 'What is `expectSubscriptions` for?' },
          options: [
            { id: 'a', text: { ru: 'Проверить, когда тестируемый код подписался на источник и когда отписался', en: 'To check when the code under test subscribed to a source and when it unsubscribed' } },
            { id: 'b', text: { ru: 'Подписаться на Observable в тесте', en: 'To subscribe to an Observable in the test' } },
            { id: 'c', text: { ru: 'Проверить значения, выданные источником', en: 'To check the values a source emitted' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'У `cold`/`hot` есть журнал `subscriptions`, и `expectSubscriptions` сравнивает его с диаграммой вида `\'^--!\'`. Так проверяют отмену в `switchMap` или `takeUntil`. Значения проверяет `expectObservable`.',
            en: '`cold`/`hot` keep a `subscriptions` log, and `expectSubscriptions` compares it with a diagram like `\'^--!\'`. That is how cancellation in `switchMap` or `takeUntil` is tested. Values are checked by `expectObservable`.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'my-debounce-time',
          title: { ru: 'Свой debounceTime', en: 'Your own debounceTime' },
          description: {
            ru: 'Реализуйте оператор `myDebounceTime(dueTime, scheduler = asyncScheduler)` через `new Observable` и `scheduler.schedule`, без встроенных операторов времени.\n\n- Каждое значение откладывается на `dueTime`; новое значение отменяет отложенное.\n- При завершении источника отложенное значение выдаётся сразу, затем `complete`.\n- Ошибка пробрасывается сразу, отложенное значение отбрасывается.\n- Отписка отменяет запланированную работу и подписку на источник.',
            en: 'Implement the operator `myDebounceTime(dueTime, scheduler = asyncScheduler)` with `new Observable` and `scheduler.schedule`, without built-in time operators.\n\n- Every value is delayed by `dueTime`; a new value cancels the pending one.\n- When the source completes, a pending value is emitted at once, then `complete`.\n- An error is forwarded at once and a pending value is dropped.\n- Unsubscribing cancels the scheduled work and the source subscription.',
          },
          difficulty: 3,
          language: 'typescript',
          starter: `import { Observable, asyncScheduler, SchedulerLike } from 'rxjs';

function myDebounceTime(dueTime: number, scheduler: SchedulerLike = asyncScheduler) {
  return (source: Observable<any>) => source;
}
`,
          solution: `import { Observable, asyncScheduler, SchedulerLike, Subscription } from 'rxjs';

function myDebounceTime(dueTime: number, scheduler: SchedulerLike = asyncScheduler) {
  return (source: Observable<any>) =>
    new Observable<any>((subscriber) => {
      let pending: Subscription | null = null;
      let hasValue = false;
      let lastValue: any;
      const emit = () => {
        pending = null;
        if (hasValue) {
          hasValue = false;
          subscriber.next(lastValue);
        }
      };
      const sourceSubscription = source.subscribe({
        next(value) {
          lastValue = value;
          hasValue = true;
          pending?.unsubscribe();
          pending = scheduler.schedule(emit, dueTime);
        },
        error(err) {
          pending?.unsubscribe();
          subscriber.error(err);
        },
        complete() {
          pending?.unsubscribe();
          emit();
          subscriber.complete();
        },
      });
      return () => {
        sourceSubscription.unsubscribe();
        pending?.unsubscribe();
      };
    });
}
`,
          tests: `
import { TestScheduler } from 'rxjs/testing';

const create = () => new TestScheduler((actual, expected) => expect(actual).toEqual(expected));

test('emits the last value after silence and flushes on complete', () => {
  create().run(({ cold, expectObservable }) => {
    expectObservable(cold('a-b----c|').pipe(myDebounceTime(3))).toBe('-----b--(c|)');
  });
});

test('a burst gives one value', () => {
  create().run(({ cold, expectObservable }) => {
    expectObservable(cold('abcd------').pipe(myDebounceTime(3))).toBe('------d---');
  });
});

test('errors are forwarded at once', () => {
  create().run(({ cold, expectObservable }) => {
    expectObservable(cold('a-#').pipe(myDebounceTime(3))).toBe('--#');
  });
});

test('uses the scheduler argument', () => {
  const scheduler = create();
  scheduler.run(({ cold, expectObservable }) => {
    expectObservable(cold('a|').pipe(myDebounceTime(5, scheduler))).toBe('-(a|)');
    expectObservable(cold('a----').pipe(myDebounceTime(2, scheduler))).toBe('--a--');
  });
});

test('unsubscribing reaches the source', () => {
  create().run(({ hot, expectObservable, expectSubscriptions }) => {
    const source = hot('a-----b');
    expectObservable(source.pipe(myDebounceTime(3)), '^-!').toBe('---');
    expectSubscriptions(source.subscriptions).toBe('^-!');
  });
});
`,
          hints: [
            {
              ru: '`scheduler.schedule(work, delay)` возвращает Subscription — отпишитесь от неё, чтобы отменить отложенное значение.',
              en: '`scheduler.schedule(work, delay)` returns a Subscription — unsubscribe from it to cancel the pending value.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'raw-settimeout',
      kind: 'single',
      prompt: {
        ru: 'Собственный оператор откладывает значения через глобальный `setTimeout`, а не через планировщик. Что будет в marble-тесте внутри `run`?',
        en: 'A custom operator delays values with the global `setTimeout` instead of a scheduler. What happens in a marble test inside `run`?',
      },
      options: [
        { id: 'a', text: { ru: 'Задержка не попадёт в виртуальное время, и тест не увидит отложенных значений на ожидаемых кадрах', en: 'The delay escapes virtual time, and the test does not see the delayed values at the expected frames' } },
        { id: 'b', text: { ru: '`run` перехватит `setTimeout`, тест пройдёт', en: '`run` intercepts `setTimeout` and the test passes' } },
        { id: 'c', text: { ru: 'Тест упадёт с ошибкой о запрещённом `setTimeout`', en: 'The test fails with an error about a forbidden `setTimeout`' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Виртуальное время управляет только работой, запланированной через планировщики RxJS. Глобальный `setTimeout` сработает по настоящим часам уже после того, как `run` сверил результат. Запрета на `setTimeout` нет — он просто не виртуализирован.',
        en: 'Virtual time controls only work scheduled through RxJS schedulers. The global `setTimeout` fires on the real clock after `run` has already compared the result. `setTimeout` is not forbidden — it is just not virtualised.',
      },
      difficulty: 2,
    },
    {
      id: 'audit-output',
      kind: 'single',
      prompt: {
        ru: 'Что выдаст `auditTime(3)` для входа `abc----d----|`?',
        en: 'What does `auditTime(3)` emit for the input `abc----d----|`?',
      },
      options: [
        { id: 'a', text: '`---c------d-|`' },
        { id: 'b', text: '`a------d----|`' },
        { id: 'c', text: '`-----c----d-|`' },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Значение `a` открывает окно до кадра 3, в конце окна выдаётся последнее значение `c`; `d` на кадре 7 открывает окно до 10. Второй вариант — `throttleTime`, третий — `debounceTime`.',
        en: 'Value `a` opens a window until frame 3, and the window ends with the latest value `c`; `d` at frame 7 opens a window until 10. The second option is `throttleTime`, the third is `debounceTime`.',
      },
      difficulty: 2,
    },
    {
      id: 'deterministic-tests',
      kind: 'multiple',
      prompt: { ru: 'Какие тесты кода с `debounceTime(300)` детерминированы и быстры?', en: 'Which tests of code with `debounceTime(300)` are deterministic and fast?' },
      options: [
        { id: 'a', text: { ru: 'Marble-тест внутри `testScheduler.run`', en: 'A marble test inside `testScheduler.run`' } },
        { id: 'b', text: { ru: 'Тест, который ждёт `await sleep(350)` на настоящих таймерах', en: 'A test that waits with `await sleep(350)` on real timers' } },
        { id: 'c', text: { ru: 'Тест, который передаёт `TestScheduler` аргументом-планировщиком и вызывает `flush()`', en: 'A test that passes a `TestScheduler` as the scheduler argument and calls `flush()`' } },
        { id: 'd', text: { ru: 'Marble-тест, где тестируемый код ждёт настоящий Promise', en: 'A marble test where the code under test awaits a real Promise' } },
      ],
      correct: ['a', 'c'],
      explanation: {
        ru: 'Виртуальное время — через `run` или через явный `TestScheduler` с `flush()` — не зависит от часов. Ожидание настоящих таймеров медленно и нестабильно, а Promise не виртуализируется, поэтому диаграмма с ним не сойдётся.',
        en: 'Virtual time — via `run` or via an explicit `TestScheduler` with `flush()` — does not depend on the clock. Waiting on real timers is slow and flaky, and a Promise is not virtualised, so a diagram with it will not match.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'throttle-clicks',
      title: { ru: 'Throttle с первым и последним кликом', en: 'Throttle with the first and last click' },
      description: {
        ru: 'Напишите `throttleClicks(clicks$, ms)`: первый клик серии проходит сразу, клики в течение `ms` мс игнорируются, но последний из них выдаётся в конце окна. Тесты сравнивают результат с marble-диаграммой в виртуальном времени.',
        en: 'Write `throttleClicks(clicks$, ms)`: the first click of a burst passes at once, clicks during the next `ms` ms are ignored, but the last of them is emitted at the end of the window. The tests compare the result with a marble diagram in virtual time.',
      },
      difficulty: 2,
      language: 'typescript',
      starter: `import { Observable, throttleTime } from 'rxjs';

function throttleClicks<T>(clicks$: Observable<T>, ms: number) {
  return clicks$.pipe(throttleTime(ms));
}
`,
      solution: `import { Observable, throttleTime, asyncScheduler } from 'rxjs';

function throttleClicks<T>(clicks$: Observable<T>, ms: number) {
  return clicks$.pipe(throttleTime(ms, asyncScheduler, { leading: true, trailing: true }));
}
`,
      tests: `
import { TestScheduler } from 'rxjs/testing';

test('emits the first click at once and the last one at the end of the window', () => {
  const scheduler = new TestScheduler((actual, expected) => expect(actual).toEqual(expected));
  scheduler.run(({ cold, expectObservable }) => {
    expectObservable(throttleClicks(cold('abc----d----|'), 3)).toBe('a--c---d----|');
  });
});

test('a single click passes once', () => {
  const scheduler = new TestScheduler((actual, expected) => expect(actual).toEqual(expected));
  scheduler.run(({ cold, expectObservable }) => {
    expectObservable(throttleClicks(cold('a------|'), 3)).toBe('a------|');
  });
});
`,
      hints: [
        {
          ru: 'У `throttleTime` третий аргумент — `{ leading, trailing }`; по умолчанию `trailing: false`.',
          en: '`throttleTime` takes `{ leading, trailing }` as its third argument; `trailing` is `false` by default.',
        },
      ],
    },
  ],
};
