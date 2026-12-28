import type { SectionDef } from '../../../types';

export const subjectsMulticasting: SectionDef = {
  id: 'subjects-multicasting',
  title: { ru: 'Subjects и multicasting', en: 'Subjects and multicasting' },
  summary: {
    ru: 'Четыре вида Subject, холодные и горячие Observable, share, shareReplay и его утечки, connectable.',
    en: 'The four kinds of Subject, cold and hot Observables, share, shareReplay and its leaks, connectable.',
  },
  articles: [
    {
      id: 'subjects',
      title: { ru: 'Subject, BehaviorSubject, ReplaySubject, AsyncSubject', en: 'Subject, BehaviorSubject, ReplaySubject, AsyncSubject' },
      summary: {
        ru: 'Subject как multicast-мост, что получают поздние подписчики каждого вида и поведение после завершения.',
        en: 'A Subject as a multicast bridge, what late subscribers of each kind receive and the behaviour after termination.',
      },
      sources: [
        { title: 'RxJS — Subject', url: 'https://rxjs.dev/guide/subject' },
        { title: 'RxJS API — BehaviorSubject', url: 'https://rxjs.dev/api/index/class/BehaviorSubject' },
        { title: 'RxJS API — ReplaySubject', url: 'https://rxjs.dev/api/index/class/ReplaySubject' },
        { title: 'Learn RxJS — Subjects', url: 'https://www.learnrxjs.io/learn-rxjs/subjects' },
      ],
      quiz: [
        {
          id: 'late-subscriber',
          kind: 'single',
          prompt: {
            ru: 'Что получит `B`?\n\n```js\nconst s = new Subject();\ns.subscribe((v) => console.log(\'A\', v));\ns.next(1);\ns.subscribe((v) => console.log(\'B\', v));\ns.next(2);\n```',
            en: 'What does `B` receive?\n\n```js\nconst s = new Subject();\ns.subscribe((v) => console.log(\'A\', v));\ns.next(1);\ns.subscribe((v) => console.log(\'B\', v));\ns.next(2);\n```',
          },
          options: [
            { id: 'a', text: '`2`' },
            { id: 'b', text: '`1 2`' },
            { id: 'c', text: { ru: 'Ничего', en: 'Nothing' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'У обычного Subject нет памяти: подписчик получает только значения, отправленные после подписки. `1 2` получил бы подписчик `ReplaySubject`.',
            en: 'A plain Subject has no memory: a subscriber receives only values sent after it subscribed. `1 2` is what a `ReplaySubject` subscriber would get.',
          },
          difficulty: 1,
        },
        {
          id: 'behavior-current',
          kind: 'single',
          prompt: {
            ru: '`const s = new BehaviorSubject(0); s.next(5);` Что получит новый подписчик сразу при подписке?',
            en: '`const s = new BehaviorSubject(0); s.next(5);` What does a new subscriber receive immediately on subscribe?',
          },
          options: [
            { id: 'a', text: '`5`' },
            { id: 'b', text: '`0`' },
            { id: 'c', text: '`0 5`' },
            { id: 'd', text: { ru: 'Ничего до следующего `next`', en: 'Nothing until the next `next`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`BehaviorSubject` хранит только текущее значение и отдаёт его новому подписчику. Начальное `0` уже заменено на `5`; всю историю `0 5` отдал бы `ReplaySubject`.',
            en: '`BehaviorSubject` keeps only the current value and hands it to a new subscriber. The initial `0` has already been replaced by `5`; the whole history `0 5` is what a `ReplaySubject` would give.',
          },
          difficulty: 1,
        },
        {
          id: 'behavior-vs-replay',
          kind: 'multiple',
          prompt: {
            ru: 'Чем `BehaviorSubject` отличается от `ReplaySubject(1)`?',
            en: 'How does `BehaviorSubject` differ from `ReplaySubject(1)`?',
          },
          options: [
            { id: 'a', text: { ru: '`BehaviorSubject` требует начальное значение', en: '`BehaviorSubject` requires an initial value' } },
            { id: 'b', text: { ru: 'У `BehaviorSubject` есть синхронный геттер `value`', en: '`BehaviorSubject` has a synchronous `value` getter' } },
            { id: 'c', text: { ru: 'Подписчик `ReplaySubject(1)` до первого `next` ничего не получает', en: 'A `ReplaySubject(1)` subscriber gets nothing before the first `next`' } },
            { id: 'd', text: { ru: '`ReplaySubject(1)` выдаёт `undefined` подписчику до первого `next`', en: '`ReplaySubject(1)` emits `undefined` to a subscriber before the first `next`' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'У `ReplaySubject` пустой буфер до первого значения, поэтому он ничего не выдаёт, а не `undefined`. У `BehaviorSubject` значение есть всегда — отсюда обязательный аргумент и геттер `value`.',
            en: 'A `ReplaySubject` has an empty buffer before the first value, so it emits nothing rather than `undefined`. A `BehaviorSubject` always has a value — hence the required argument and the `value` getter.',
          },
          difficulty: 2,
        },
        {
          id: 'completed-behavior',
          kind: 'single',
          prompt: {
            ru: '`BehaviorSubject` выдал `1`, `2` и завершился. Что получит новый подписчик?',
            en: 'A `BehaviorSubject` emitted `1`, `2` and completed. What does a new subscriber receive?',
          },
          options: [
            { id: 'a', text: { ru: 'Только `complete`', en: 'Only `complete`' } },
            { id: 'b', text: { ru: '`2`, затем `complete`', en: '`2`, then `complete`' } },
            { id: 'c', text: { ru: '`1`, `2`, затем `complete`', en: '`1`, `2`, then `complete`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Завершённый `BehaviorSubject` не повторяет последнее значение — подписчик сразу получает `complete`. Буфер после завершения отдаёт `ReplaySubject`, а последнее значение — `AsyncSubject`.',
            en: 'A completed `BehaviorSubject` does not replay its last value — the subscriber gets `complete` at once. Replaying a buffer after completion is what `ReplaySubject` does, and the last value is what `AsyncSubject` gives.',
          },
          difficulty: 3,
        },
        {
          id: 'async-subject',
          kind: 'single',
          prompt: { ru: 'Когда подписчики `AsyncSubject` получают значение?', en: 'When do `AsyncSubject` subscribers receive a value?' },
          options: [
            { id: 'a', text: { ru: 'Только последнее значение и только после `complete`', en: 'Only the last value, and only after `complete`' } },
            { id: 'b', text: { ru: 'Каждое значение асинхронно, в microtask', en: 'Every value asynchronously, in a microtask' } },
            { id: 'c', text: { ru: 'Первое значение сразу после `next`', en: 'The first value right after `next`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`AsyncSubject` похож на Promise: он ждёт завершения и выдаёт одно последнее значение. Слово «async» в названии не означает асинхронную доставку.',
            en: '`AsyncSubject` resembles a Promise: it waits for completion and emits the single last value. "Async" in the name does not mean asynchronous delivery.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'my-behavior-subject',
          title: { ru: 'Свой BehaviorSubject', en: 'Your own BehaviorSubject' },
          description: {
            ru: 'Реализуйте `class MyBehaviorSubject` без классов RxJS.\n\n- `new MyBehaviorSubject(initial)`; геттер `value` возвращает текущее значение.\n- `subscribe(observerOrNext)` принимает функцию или частичного наблюдателя, сразу выдаёт текущее значение и возвращает `{ unsubscribe() }`.\n- `next(v)` обновляет значение и рассылает его всем активным подписчикам.\n- `complete()` и `error(e)` рассылаются подписчикам и останавливают subject: дальнейшие `next` игнорируются, новый подписчик получает только `complete` или ту же ошибку.',
            en: 'Implement `class MyBehaviorSubject` without RxJS classes.\n\n- `new MyBehaviorSubject(initial)`; the `value` getter returns the current value.\n- `subscribe(observerOrNext)` accepts a function or a partial observer, emits the current value at once and returns `{ unsubscribe() }`.\n- `next(v)` updates the value and sends it to every active subscriber.\n- `complete()` and `error(e)` are sent to subscribers and stop the subject: later `next` calls are ignored, a new subscriber gets only `complete` or the same error.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `class MyBehaviorSubject {
  value: any;
  observers: any[] = [];

  constructor(initial: any) {
    this.value = initial;
  }

  next(value: any) {
    this.value = value;
    this.observers.forEach((observer) => observer.next(value));
  }

  error(err: unknown) {}

  complete() {}

  subscribe(observer: any) {
    this.observers.push(observer);
    return { unsubscribe() {} };
  }
}
`,
          solution: `class MyBehaviorSubject {
  private current: any;
  private entries = new Set<{ observer: any }>();
  private stopped = false;
  private hasError = false;
  private thrown: unknown;

  constructor(initial: any) {
    this.current = initial;
  }

  get value() {
    return this.current;
  }

  next(value: any) {
    if (this.stopped) return;
    this.current = value;
    for (const entry of [...this.entries]) entry.observer.next?.(value);
  }

  error(err: unknown) {
    if (this.stopped) return;
    this.stopped = true;
    this.hasError = true;
    this.thrown = err;
    const entries = [...this.entries];
    this.entries.clear();
    entries.forEach((entry) => entry.observer.error?.(err));
  }

  complete() {
    if (this.stopped) return;
    this.stopped = true;
    const entries = [...this.entries];
    this.entries.clear();
    entries.forEach((entry) => entry.observer.complete?.());
  }

  subscribe(observerOrNext: any) {
    const observer = typeof observerOrNext === 'function' ? { next: observerOrNext } : observerOrNext || {};
    if (this.hasError) {
      observer.error?.(this.thrown);
      return { unsubscribe() {} };
    }
    if (this.stopped) {
      observer.complete?.();
      return { unsubscribe() {} };
    }
    const entry = { observer };
    this.entries.add(entry);
    observer.next?.(this.current);
    return { unsubscribe: () => this.entries.delete(entry) };
  }
}
`,
          tests: `
test('a new subscriber gets the current value at once', () => {
  const subject = new MyBehaviorSubject(1);
  subject.next(2);
  const seen = [];
  subject.subscribe((v) => seen.push(v));
  expect(seen).toEqual([2]);
  expect(subject.value).toBe(2);
});

test('next reaches every active subscriber', () => {
  const subject = new MyBehaviorSubject('a');
  const a = [];
  const b = [];
  subject.subscribe((v) => a.push(v));
  const sub = subject.subscribe({ next: (v) => b.push(v) });
  subject.next('b');
  sub.unsubscribe();
  subject.next('c');
  expect(a).toEqual(['a', 'b', 'c']);
  expect(b).toEqual(['a', 'b']);
});

test('after complete: next is ignored, new subscribers get only complete', () => {
  const subject = new MyBehaviorSubject(0);
  const early = [];
  subject.subscribe({ next: (v) => early.push(v), complete: () => early.push('done') });
  subject.complete();
  subject.next(5);
  const late = [];
  subject.subscribe({ next: (v) => late.push(v), complete: () => late.push('done') });
  expect(early).toEqual([0, 'done']);
  expect(late).toEqual(['done']);
  expect(subject.value).toBe(0);
});

test('after error new subscribers get the same error', () => {
  const subject = new MyBehaviorSubject(0);
  const boom = new Error('boom');
  const seen = [];
  subject.subscribe({ error: (e) => seen.push(e) });
  subject.error(boom);
  subject.subscribe({ next: (v) => seen.push(v), error: (e) => seen.push(e) });
  expect(seen).toEqual([boom, boom]);
});
`,
          hints: [
            {
              ru: 'Храните подписчиков в `Set` объектов-обёрток: так один и тот же наблюдатель может подписаться дважды, а отписка удаляет только свою запись.',
              en: 'Keep subscribers in a `Set` of wrapper objects: the same observer can then subscribe twice, and unsubscribe removes only its own entry.',
            },
          ],
        },
      ],
    },
    {
      id: 'hot-vs-cold',
      title: { ru: 'Холодные и горячие Observable', en: 'Cold and hot Observables' },
      summary: {
        ru: 'Где создаётся источник, unicast и multicast, «тёплые» Observable и к каким ошибкам приводит путаница.',
        en: 'Where the producer is created, unicast vs multicast, warm Observables and the bugs that confusion causes.',
      },
      sources: [
        { title: 'Ben Lesh — Hot vs Cold Observables', url: 'https://benlesh.medium.com/hot-vs-cold-observables-f8094ed53339' },
        { title: 'RxJS — Subject (multicasted Observables)', url: 'https://rxjs.dev/guide/subject#multicasted-observables' },
        { title: 'RxJS — Observable', url: 'https://rxjs.dev/guide/observable' },
      ],
      quiz: [
        {
          id: 'what-is-cold',
          kind: 'single',
          prompt: { ru: 'Что делает Observable холодным?', en: 'What makes an Observable cold?' },
          options: [
            { id: 'a', text: { ru: 'Источник данных создаётся внутри подписки, у каждого подписчика свой', en: 'The producer is created inside the subscription, each subscriber gets its own' } },
            { id: 'b', text: { ru: 'Он выдаёт значения синхронно', en: 'It emits values synchronously' } },
            { id: 'c', text: { ru: 'Он завершается после первого значения', en: 'It completes after the first value' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Холодность — про то, где живёт источник, а не про синхронность или конечность. `interval` асинхронный и бесконечный, но холодный: каждый подписчик получает свой таймер.',
            en: 'Coldness is about where the producer lives, not about synchrony or finiteness. `interval` is asynchronous and infinite, yet cold: every subscriber gets its own timer.',
          },
          difficulty: 1,
        },
        {
          id: 'three-requests',
          kind: 'single',
          prompt: {
            ru: 'Один и тот же `const user$ = http.get(\'/me\')` подписан в трёх компонентах. Сколько запросов уйдёт?',
            en: 'The same `const user$ = http.get(\'/me\')` is subscribed in three components. How many requests are sent?',
          },
          options: [
            { id: 'a', text: '3' },
            { id: 'b', text: '1' },
            { id: 'c', text: '0' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'HTTP-Observable холодный: каждая подписка запускает свой запрос. Один запрос будет, если сделать поток общим через `share()` или `shareReplay()`.',
            en: 'An HTTP Observable is cold: every subscription starts its own request. You get one request by sharing the stream with `share()` or `shareReplay()`.',
          },
          difficulty: 1,
        },
        {
          id: 'which-cold',
          kind: 'multiple',
          prompt: { ru: 'Какие источники холодные?', en: 'Which sources are cold?' },
          options: [
            { id: 'a', text: '`of(1, 2, 3)`' },
            { id: 'b', text: '`interval(1000)`' },
            { id: 'c', text: '`new Subject()`' },
            { id: 'd', text: '`defer(() => fetch(url))`' },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: '`of`, `interval` и `defer` создают источник при каждой подписке. `Subject` — горячий: он рассылает значения, которые в него отправляют снаружи, всем текущим подписчикам.',
            en: '`of`, `interval` and `defer` create the producer on every subscription. A `Subject` is hot: it forwards values pushed into it from outside to all current subscribers.',
          },
          difficulty: 1,
        },
        {
          id: 'warm-share',
          kind: 'single',
          prompt: {
            ru: 'Как ведёт себя `interval(1000).pipe(share())`?',
            en: 'How does `interval(1000).pipe(share())` behave?',
          },
          options: [
            { id: 'a', text: { ru: 'Таймер запускается с первым подписчиком и общий для следующих; без подписчиков он останавливается', en: 'The timer starts with the first subscriber and is shared by later ones; with no subscribers it stops' } },
            { id: 'b', text: { ru: 'Таймер запускается сразу при создании и работает всегда', en: 'The timer starts at creation and runs forever' } },
            { id: 'c', text: { ru: 'Каждый подписчик получает свой таймер', en: 'Every subscriber gets its own timer' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`share` ленив, как холодный Observable, и делит выполнение, как горячий, — его называют «тёплым». Благодаря подсчёту ссылок после ухода последнего подписчика таймер останавливается.',
            en: '`share` is lazy like a cold Observable and shares the execution like a hot one — it is called "warm". Thanks to reference counting the timer stops when the last subscriber leaves.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'share-and-sharereplay',
      title: { ru: 'share, shareReplay и connectable', en: 'share, shareReplay and connectable' },
      summary: {
        ru: 'Подсчёт ссылок, опции reset, кеширование через shareReplay, утечка без refCount, ручное подключение.',
        en: 'Reference counting, the reset options, caching with shareReplay, the leak without refCount, manual connection.',
      },
      sources: [
        { title: 'RxJS API — share', url: 'https://rxjs.dev/api/index/function/share' },
        { title: 'RxJS API — shareReplay', url: 'https://rxjs.dev/api/index/function/shareReplay' },
        { title: 'RxJS API — connectable', url: 'https://rxjs.dev/api/index/function/connectable' },
        { title: 'RxJS — Multicasting deprecations', url: 'https://rxjs.dev/deprecations/multicasting' },
      ],
      quiz: [
        {
          id: 'share-restart',
          kind: 'single',
          prompt: {
            ru: 'Все подписчики `source$.pipe(share())` отписались, затем подписался новый. Что произойдёт с `source$`?',
            en: 'All subscribers of `source$.pipe(share())` unsubscribed, then a new one subscribes. What happens to `source$`?',
          },
          options: [
            { id: 'a', text: { ru: 'Будет новая подписка на `source$` — выполнение начнётся заново', en: 'A new subscription to `source$` is made — the execution starts again' } },
            { id: 'b', text: { ru: 'Новый подписчик подключится к старому выполнению', en: 'The new subscriber joins the old execution' } },
            { id: 'c', text: { ru: 'Новый подписчик получит последнее значение и complete', en: 'The new subscriber gets the last value and complete' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'По умолчанию `resetOnRefCountZero: true`: при нуле подписчиков `share` отписывается от источника, и следующий подписчик запускает его снова. Последнее значение отдал бы `shareReplay`.',
            en: 'By default `resetOnRefCountZero: true`: at zero subscribers `share` unsubscribes from the source and the next subscriber starts it again. Handing out the last value is what `shareReplay` would do.',
          },
          difficulty: 2,
        },
        {
          id: 'share-replay-leak',
          kind: 'single',
          prompt: {
            ru: 'Почему `interval(1000).pipe(shareReplay(1))` считается утечкой?',
            en: 'Why is `interval(1000).pipe(shareReplay(1))` considered a leak?',
          },
          options: [
            { id: 'a', text: { ru: 'По умолчанию `refCount: false`: после ухода всех подписчиков подписка на `interval` остаётся', en: 'By default `refCount: false`: after all subscribers leave, the subscription to `interval` remains' } },
            { id: 'b', text: { ru: 'Буфер `shareReplay` растёт без ограничений', en: 'The `shareReplay` buffer grows without limit' } },
            { id: 'c', text: { ru: '`shareReplay` создаёт новый таймер на каждого подписчика', en: '`shareReplay` creates a new timer per subscriber' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Без `refCount: true` внутренняя подписка на источник не разрывается, даже когда подписчиков нет, и бесконечный `interval` работает вечно. Буфер ограничен `bufferSize = 1`.',
            en: 'Without `refCount: true` the inner subscription to the source is never dropped, even with no subscribers, so the infinite `interval` runs forever. The buffer is limited by `bufferSize = 1`.',
          },
          difficulty: 2,
        },
        {
          id: 'errors-not-replayed',
          kind: 'single',
          prompt: {
            ru: 'Запрос под `shareReplay(1)` упал. Что получит следующий подписчик?',
            en: 'A request under `shareReplay(1)` failed. What does the next subscriber get?',
          },
          options: [
            { id: 'a', text: { ru: 'Новую подписку на источник — запрос выполнится снова', en: 'A new subscription to the source — the request runs again' } },
            { id: 'b', text: { ru: 'Ту же ошибку из кеша', en: 'The same error from the cache' } },
            { id: 'c', text: { ru: 'Ничего, поток завершён навсегда', en: 'Nothing, the stream is finished forever' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`shareReplay` построен на `share` с `resetOnError: true`: ошибка сбрасывает внутренний `ReplaySubject`, и следующий подписчик снова подписывается на источник. Кешируются только успешные значения.',
            en: '`shareReplay` is built on `share` with `resetOnError: true`: an error resets the inner `ReplaySubject` and the next subscriber subscribes to the source again. Only successful values are cached.',
          },
          difficulty: 2,
        },
        {
          id: 'when-connectable',
          kind: 'single',
          prompt: { ru: 'Когда нужен `connectable`, а не `share`?', en: 'When do you need `connectable` instead of `share`?' },
          options: [
            { id: 'a', text: { ru: 'Когда общий источник должен запуститься по явному `connect()`, например после подписки всех потребителей', en: 'When the shared source must start on an explicit `connect()`, for example after every consumer has subscribed' } },
            { id: 'b', text: { ru: 'Когда нужно кешировать последнее значение', en: 'When the last value must be cached' } },
            { id: 'c', text: { ru: 'Когда источник холодный', en: 'When the source is cold' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`share` подключается автоматически с первым подписчиком, и синхронный источник может выдать всё до подписки второго. `connectable` откладывает запуск до `connect()`. Кеширование — задача `shareReplay` или `connector: () => new ReplaySubject()`.',
            en: '`share` connects automatically with the first subscriber, and a synchronous source may emit everything before the second subscribes. `connectable` delays the start until `connect()`. Caching is the job of `shareReplay` or `connector: () => new ReplaySubject()`.',
          },
          difficulty: 2,
        },
        {
          id: 'publish-replay-replacement',
          kind: 'single',
          prompt: {
            ru: 'Чем в RxJS 7 заменяют `publishReplay(1), refCount()`?',
            en: 'What replaces `publishReplay(1), refCount()` in RxJS 7?',
          },
          options: [
            { id: 'a', text: '`shareReplay({ bufferSize: 1, refCount: true })`' },
            { id: 'b', text: '`share()`' },
            { id: 'c', text: '`shareReplay(1)`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`publishReplay(1)` давал буфер на одно значение, `refCount()` — отключение при нуле подписчиков. `shareReplay(1)` без `refCount: true` от источника не отключается, а `share()` ничего не повторяет.',
            en: '`publishReplay(1)` gave a one-value buffer and `refCount()` disconnection at zero subscribers. `shareReplay(1)` without `refCount: true` never disconnects, and `share()` replays nothing.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'cache-request',
          title: { ru: 'Кеш запроса', en: 'Request cache' },
          description: {
            ru: 'Напишите `cacheRequest(request$)`. Результат выполняет запрос один раз для всех подписчиков — одновременных и тех, кто подписался после завершения (они сразу получают сохранённый ответ). Если запрос упал, подписчики получают ошибку, а следующий подписчик запускает запрос заново.',
            en: 'Write `cacheRequest(request$)`. The result runs the request once for all subscribers — concurrent ones and those who subscribe after completion (they get the stored response at once). If the request fails, subscribers get the error, and the next subscriber runs the request again.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `import { Observable } from 'rxjs';

function cacheRequest<T>(request$: Observable<T>) {
  return request$;
}
`,
          solution: `import { Observable, shareReplay } from 'rxjs';

function cacheRequest<T>(request$: Observable<T>) {
  return request$.pipe(shareReplay(1));
}
`,
          tests: `
import { TestScheduler } from 'rxjs/testing';
import { defer, of, throwError } from 'rxjs';

test('concurrent and late subscribers share one request', () => {
  const scheduler = new TestScheduler((actual, expected) => expect(actual).toEqual(expected));
  scheduler.run(({ cold, expectObservable, expectSubscriptions }) => {
    const request = cold('--a|');
    const cached = cacheRequest(request);
    expectObservable(cached, '^').toBe('--a|');
    expectObservable(cached, '-^').toBe('--a|');
    expectObservable(cached, '-----^').toBe('-----(a|)');
    expectSubscriptions(request.subscriptions).toBe('^--!');
  });
});

test('a failed request is retried by the next subscriber', () => {
  let calls = 0;
  const request = defer(() => (++calls === 1 ? throwError(() => new Error('down')) : of('ok')));
  const cached = cacheRequest(request);
  const seen = [];
  cached.subscribe({ next: (v) => seen.push(v), error: (e) => seen.push(e.message) });
  cached.subscribe({ next: (v) => seen.push(v), error: (e) => seen.push(e.message) });
  cached.subscribe({ next: (v) => seen.push(v) });
  expect(seen).toEqual(['down', 'ok', 'ok']);
  expect(calls).toBe(2);
});
`,
          hints: [
            {
              ru: '`share()` перезапускает источник после `complete`, а нужен оператор, который повторяет последнее значение поздним подписчикам и сбрасывается при ошибке.',
              en: '`share()` restarts the source after `complete`; you need an operator that replays the last value to late subscribers and resets on error.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'interval-share-replay',
      kind: 'single',
      prompt: {
        ru: 'Компонент подписался на `interval(1000).pipe(shareReplay(1))` и через минуту отписался; других подписчиков нет. Что с таймером?',
        en: 'A component subscribed to `interval(1000).pipe(shareReplay(1))` and unsubscribed a minute later; there are no other subscribers. What about the timer?',
      },
      options: [
        { id: 'a', text: { ru: 'Продолжает тикать', en: 'It keeps ticking' } },
        { id: 'b', text: { ru: 'Остановлен', en: 'It is stopped' } },
        { id: 'c', text: { ru: 'Поставлен на паузу до следующего подписчика', en: 'It is paused until the next subscriber' } },
      ],
      correct: ['a'],
      explanation: {
        ru: '`shareReplay(1)` — это `refCount: false`: внутренняя подписка на `interval` не разрывается. Остановил бы таймер `shareReplay({ bufferSize: 1, refCount: true })` или `share()`. Паузы у Observable не бывает.',
        en: '`shareReplay(1)` means `refCount: false`: the inner subscription to `interval` is never dropped. `shareReplay({ bufferSize: 1, refCount: true })` or `share()` would stop the timer. Observables have no pause.',
      },
      difficulty: 2,
    },
    {
      id: 'downstream-per-subscriber',
      kind: 'single',
      prompt: {
        ru: 'Сколько раз вызовется `expensive` на одно значение `subject.next(x)`?\n\n```js\nconst result$ = subject.pipe(map(expensive));\nresult$.subscribe(a);\nresult$.subscribe(b);\n```',
        en: 'How many times is `expensive` called per `subject.next(x)`?\n\n```js\nconst result$ = subject.pipe(map(expensive));\nresult$.subscribe(a);\nresult$.subscribe(b);\n```',
      },
      options: [
        { id: 'a', text: '2' },
        { id: 'b', text: '1' },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Subject общий, но цепочка `map` строится для каждой подписки отдельно: каждый подписчик вызывает `expensive` сам. Чтобы вычислять один раз, добавьте `share()` после `map`.',
        en: 'The Subject is shared, but the `map` chain is built per subscription: each subscriber calls `expensive` itself. To compute once, add `share()` after `map`.',
      },
      difficulty: 2,
    },
    {
      id: 'one-request-two-subscribers',
      kind: 'multiple',
      prompt: {
        ru: 'Какие варианты дадут один HTTP-запрос для двух одновременных подписчиков (`http$` — холодный)?',
        en: 'Which options give one HTTP request for two simultaneous subscribers (`http$` is cold)?',
      },
      options: [
        { id: 'a', text: '`http$.pipe(share())`' },
        { id: 'b', text: '`http$.pipe(shareReplay({ bufferSize: 1, refCount: true }))`' },
        { id: 'c', text: '`http$`' },
        { id: 'd', text: '`defer(() => http$)`' },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: '`share` и `shareReplay` делят одну подписку на источник между подписчиками. Сам `http$` и `defer` вокруг него остаются холодными: каждая подписка — новый запрос.',
        en: '`share` and `shareReplay` give subscribers one shared subscription to the source. `http$` itself and `defer` around it stay cold: every subscription is a new request.',
      },
      difficulty: 1,
    },
  ],
  tasks: [
    {
      id: 'behavior-subject-store',
      title: { ru: 'Хранилище на BehaviorSubject', en: 'A BehaviorSubject store' },
      description: {
        ru: 'Напишите `createStore(initialState)`, возвращающую объект:\n\n- `getState()` — текущее состояние;\n- `setState(updater)` — `updater(state)` возвращает новое состояние;\n- `state$` — Observable состояния только для чтения (без `next`), новый подписчик сразу получает текущее состояние;\n- `select(selector)` — Observable `selector(state)`, который выдаёт текущее значение при подписке и дальше только изменившиеся значения (`===`).',
        en: 'Write `createStore(initialState)` returning an object:\n\n- `getState()` — the current state;\n- `setState(updater)` — `updater(state)` returns the new state;\n- `state$` — a read-only Observable of the state (no `next`); a new subscriber gets the current state at once;\n- `select(selector)` — an Observable of `selector(state)` that emits the current value on subscribe and then only changed values (`===`).',
      },
      difficulty: 2,
      language: 'typescript',
      starter: `import { Subject, map } from 'rxjs';

function createStore<S>(initialState: S) {
  let state = initialState;
  const state$ = new Subject<S>();
  return {
    state$,
    getState: () => state,
    setState: (updater: (state: S) => S) => {
      state = updater(state);
      state$.next(state);
    },
    select: <R>(selector: (state: S) => R) => state$.pipe(map(selector)),
  };
}
`,
      solution: `import { BehaviorSubject, map, distinctUntilChanged } from 'rxjs';

function createStore<S>(initialState: S) {
  const subject = new BehaviorSubject<S>(initialState);
  return {
    state$: subject.asObservable(),
    getState: () => subject.value,
    setState: (updater: (state: S) => S) => subject.next(updater(subject.value)),
    select: <R>(selector: (state: S) => R) => subject.pipe(map(selector), distinctUntilChanged()),
  };
}
`,
      tests: `
test('getState and setState', () => {
  const store = createStore({ count: 0, name: 'a' });
  store.setState((s) => ({ ...s, count: s.count + 1 }));
  expect(store.getState()).toEqual({ count: 1, name: 'a' });
});

test('state$ replays the current state and is read-only', () => {
  const store = createStore({ count: 5 });
  const seen = [];
  store.state$.subscribe((s) => seen.push(s.count));
  store.setState((s) => ({ count: s.count + 1 }));
  expect(seen).toEqual([5, 6]);
  expect(store.state$.next).toBeUndefined();
});

test('select emits the current value and then only changes', () => {
  const store = createStore({ count: 0, name: 'a' });
  const names = [];
  store.select((s) => s.name).subscribe((n) => names.push(n));
  store.setState((s) => ({ ...s, count: 1 }));
  store.setState((s) => ({ ...s, name: 'b' }));
  store.setState((s) => ({ ...s, count: 2 }));
  expect(names).toEqual(['a', 'b']);
});
`,
      hints: [
        {
          ru: '`BehaviorSubject` даёт текущее значение и при подписке, и через `value`; `asObservable()` прячет `next`; `distinctUntilChanged()` убирает повторы.',
          en: '`BehaviorSubject` gives the current value both on subscribe and via `value`; `asObservable()` hides `next`; `distinctUntilChanged()` drops repeats.',
        },
      ],
    },
  ],
};
