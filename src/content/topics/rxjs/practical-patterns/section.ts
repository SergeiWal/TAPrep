import type { SectionDef } from '../../../types';

export const practicalPatterns: SectionDef = {
  id: 'practical-patterns',
  title: { ru: 'Практические паттерны', en: 'Practical patterns' },
  summary: {
    ru: 'Утечки и takeUntil, поиск по мере ввода, опрос сервера, кеш с обновлением и переподключение WebSocket.',
    en: 'Leaks and takeUntil, typeahead search, polling, a refreshable cache and WebSocket reconnection.',
  },
  articles: [
    {
      id: 'unsubscription-and-leaks',
      title: { ru: 'Отписка и утечки памяти', en: 'Unsubscription and memory leaks' },
      summary: {
        ru: 'Почему подписки утекают, способы завершения, паттерн takeUntil и его правильное место в цепочке.',
        en: 'Why subscriptions leak, ways to end them, the takeUntil pattern and its correct place in the chain.',
      },
      sources: [
        { title: 'RxJS API — takeUntil', url: 'https://rxjs.dev/api/index/function/takeUntil' },
        { title: 'Ben Lesh — RxJS: Don’t Unsubscribe', url: 'https://benlesh.medium.com/rxjs-dont-unsubscribe-6753ed4fda87' },
        { title: 'eslint-plugin-rxjs — no-unsafe-takeuntil', url: 'https://github.com/cartant/eslint-plugin-rxjs/blob/main/docs/rules/no-unsafe-takeuntil.md' },
      ],
      quiz: [
        {
          id: 'gc-cannot-help',
          kind: 'single',
          prompt: {
            ru: 'Почему сборщик мусора не освобождает компонент, подписанный на `interval(1000)` и забывший отписаться?',
            en: 'Why does the garbage collector not free a component that subscribed to `interval(1000)` and forgot to unsubscribe?',
          },
          options: [
            { id: 'a', text: { ru: 'Таймер ссылается на подписчика, колбэк — на компонент, и цепочка остаётся достижимой', en: 'The timer references the subscriber, the callback references the component, and the chain stays reachable' } },
            { id: 'b', text: { ru: 'RxJS отключает сборщик мусора для подписок', en: 'RxJS disables garbage collection for subscriptions' } },
            { id: 'c', text: { ru: 'Сборщик освободит его, но только после завершения `interval`', en: 'The collector frees it, but only after `interval` completes' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Активный `setInterval` держит ссылку на действие, то — на подписчика, а замыкание колбэка — на компонент. Пока таймер жив, всё это достижимо. `interval` никогда не завершается, так что третий вариант тоже не сработает.',
            en: 'An active `setInterval` holds the action, which holds the subscriber, whose callback closure holds the component. While the timer is alive all of it is reachable. `interval` never completes, so the third option never happens either.',
          },
          difficulty: 2,
        },
        {
          id: 'takeuntil-position',
          kind: 'single',
          prompt: {
            ru: 'Какой вариант гарантирует, что после `destroy$.next()` не останется активных подписок?',
            en: 'Which option guarantees that no active subscriptions remain after `destroy$.next()`?',
          },
          options: [
            { id: 'a', text: '`ids$.pipe(switchMap((id) => interval(1000)), takeUntil(destroy$))`' },
            { id: 'b', text: '`ids$.pipe(takeUntil(destroy$), switchMap((id) => interval(1000)))`' },
            { id: 'c', text: '`ids$.pipe(takeUntil(destroy$), shareReplay(1), switchMap((id) => interval(1000)))`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`takeUntil` отписывает только то, что выше него. Поставленный до `switchMap`, он завершает внешний поток, но `switchMap` ждёт завершения активного внутреннего `interval`, который бесконечен.',
            en: '`takeUntil` unsubscribes only what is above it. Placed before `switchMap`, it completes the outer stream, but `switchMap` waits for the active inner `interval` to complete, and it never does.',
          },
          difficulty: 2,
        },
        {
          id: 'take-one-enough',
          kind: 'single',
          prompt: {
            ru: 'Нужно один раз прочитать текущее значение из `store.select(selectUser)` при клике. Что подходит?',
            en: 'On a click you need to read the current value of `store.select(selectUser)` once. What fits?',
          },
          options: [
            { id: 'a', text: '`store.select(selectUser).pipe(take(1)).subscribe(...)`' },
            { id: 'b', text: '`store.select(selectUser).subscribe(...)`' },
            { id: 'c', text: '`store.select(selectUser).pipe(last()).subscribe(...)`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`take(1)` берёт текущее значение и сразу завершает подписку. Без него каждый клик добавляет бессрочную подписку, а `last()` ждёт завершения store, которого не бывает.',
            en: '`take(1)` takes the current value and ends the subscription at once. Without it every click adds a never-ending subscription, and `last()` waits for the store to complete, which never happens.',
          },
          difficulty: 1,
        },
        {
          id: 'which-leak',
          kind: 'multiple',
          prompt: {
            ru: 'Какие подписки в компоненте без отписки приведут к утечке после его удаления?',
            en: 'Which subscriptions in a component without unsubscribing leak after the component is removed?',
          },
          options: [
            { id: 'a', text: '`interval(1000).subscribe(tick)`' },
            { id: 'b', text: '`of(1, 2).subscribe(log)`' },
            { id: 'c', text: '`fromEvent(window, \'resize\').subscribe(relayout)`' },
            { id: 'd', text: '`firstValueFrom(config$)` при конечном `config$`' },
          ],
          correct: ['a', 'c'],
          explanation: {
            ru: '`interval` и `fromEvent` на `window` бесконечны и держат колбэк навсегда. `of` завершается синхронно, а `firstValueFrom` отписывается после первого значения.',
            en: '`interval` and `fromEvent` on `window` are infinite and keep the callback forever. `of` completes synchronously, and `firstValueFrom` unsubscribes after the first value.',
          },
          difficulty: 1,
        },
        {
          id: 'react-cleanup',
          kind: 'single',
          prompt: { ru: 'Где отписываться в React-компоненте?', en: 'Where do you unsubscribe in a React component?' },
          options: [
            { id: 'a', text: { ru: 'В функции очистки, которую возвращает `useEffect`', en: 'In the cleanup function returned from `useEffect`' } },
            { id: 'b', text: { ru: 'В теле компонента при каждом рендере', en: 'In the component body on every render' } },
            { id: 'c', text: { ru: 'Отписка не нужна: React делает это сам', en: 'No need: React does it automatically' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Подписка — побочный эффект, её создают в `useEffect`, а очистка выполняется при размонтировании и перед повторным запуском эффекта. React ничего не знает о подписках RxJS и сам их не завершает.',
            en: 'A subscription is a side effect: create it in `useEffect`, whose cleanup runs on unmount and before the effect re-runs. React knows nothing about RxJS subscriptions and does not end them.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'watch-while-alive',
          title: { ru: 'Подписка до уничтожения', en: 'Subscription until destroy' },
          description: {
            ru: 'Напишите `watchWhileAlive(ids$, watch, destroy$)`: для каждого `id` подписывается на `watch(id)` (бесконечный поток), переключаясь на последний `id`. Когда `destroy$` выдаёт значение, результат завершается и не остаётся ни одной активной подписки — ни на `ids$`, ни на внутренний поток.',
            en: 'Write `watchWhileAlive(ids$, watch, destroy$)`: for every `id` it subscribes to `watch(id)` (an infinite stream), switching to the latest `id`. When `destroy$` emits, the result completes and no active subscription remains — neither to `ids$` nor to the inner stream.',
          },
          difficulty: 1,
          language: 'typescript',
          starter: `import { Observable, switchMap, takeUntil } from 'rxjs';

function watchWhileAlive<T>(ids$: Observable<string>, watch: (id: string) => Observable<T>, destroy$: Observable<unknown>) {
  return ids$.pipe(takeUntil(destroy$), switchMap(watch));
}
`,
          solution: `import { Observable, switchMap, takeUntil } from 'rxjs';

function watchWhileAlive<T>(ids$: Observable<string>, watch: (id: string) => Observable<T>, destroy$: Observable<unknown>) {
  return ids$.pipe(switchMap(watch), takeUntil(destroy$));
}
`,
          tests: `
import { TestScheduler } from 'rxjs/testing';

test('destroy$ ends the inner subscription too', () => {
  const scheduler = new TestScheduler((actual, expected) => expect(actual).toEqual(expected));
  scheduler.run(({ cold, hot, expectObservable, expectSubscriptions }) => {
    const ids = cold('a------');
    const inner = cold('-x--x--x');
    const destroy = hot('---d');
    expectObservable(watchWhileAlive(ids, () => inner, destroy)).toBe('-x-|');
    expectSubscriptions(inner.subscriptions).toBe('^--!');
    expectSubscriptions(ids.subscriptions).toBe('^--!');
  });
});
`,
          hints: [
            {
              ru: '`takeUntil` отписывает только операторы выше себя. Поставьте его последним.',
              en: '`takeUntil` unsubscribes only the operators above it. Put it last.',
            },
          ],
        },
      ],
    },
    {
      id: 'typeahead',
      title: { ru: 'Поиск по мере ввода', en: 'Typeahead search' },
      summary: {
        ru: 'debounceTime, filter, distinctUntilChanged, switchMap и catchError внутри: зачем каждый шаг и почему важен порядок.',
        en: 'debounceTime, filter, distinctUntilChanged, switchMap and catchError inside: why each step exists and why order matters.',
      },
      sources: [
        { title: 'Learn RxJS — Type ahead recipe', url: 'https://www.learnrxjs.io/learn-rxjs/recipes/type-ahead' },
        { title: 'RxJS API — switchMap', url: 'https://rxjs.dev/api/index/function/switchMap' },
        { title: 'RxJS API — debounceTime', url: 'https://rxjs.dev/api/index/function/debounceTime' },
      ],
      quiz: [
        {
          id: 'why-switch-map',
          kind: 'single',
          prompt: { ru: 'Почему в поиске по мере ввода используют `switchMap`, а не `mergeMap`?', en: 'Why does a typeahead use `switchMap` rather than `mergeMap`?' },
          options: [
            { id: 'a', text: { ru: 'Устаревший запрос отменяется, и его поздний ответ не перезапишет свежий', en: 'A stale request is cancelled, so its late response cannot overwrite a fresh one' } },
            { id: 'b', text: { ru: '`switchMap` быстрее выполняет запросы', en: '`switchMap` runs requests faster' } },
            { id: 'c', text: { ru: '`mergeMap` не умеет работать с HTTP', en: '`mergeMap` cannot work with HTTP' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'С `mergeMap` все запросы выполняются параллельно, и ответ на «ab», пришедший после ответа на «abc», отрисуется последним. `switchMap` отписывается от предыдущего запроса. Скорость самих запросов оператор не меняет.',
            en: 'With `mergeMap` all requests run in parallel, and a response for "ab" arriving after the one for "abc" is rendered last. `switchMap` unsubscribes from the previous request. The operator does not change request speed.',
          },
          difficulty: 1,
        },
        {
          id: 'quick-typing',
          kind: 'single',
          prompt: {
            ru: 'Пользователь за 200 мс набрал «r», «re», «rea» и остановился. Сколько запросов отправит конвейер с `debounceTime(300)`?',
            en: 'Within 200 ms the user typed "r", "re", "rea" and stopped. How many requests does a pipeline with `debounceTime(300)` send?',
          },
          options: [
            { id: 'a', text: { ru: 'Один — для «rea»', en: 'One — for "rea"' } },
            { id: 'b', text: { ru: 'Три', en: 'Three' } },
            { id: 'c', text: { ru: 'Один — для «r»', en: 'One — for "r"' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Каждое нажатие перезапускает таймер, и через 300 мс тишины выдаётся последнее значение — «rea». Первое значение серии выдал бы `throttleTime`.',
            en: 'Every keystroke restarts the timer, and after 300 ms of silence the latest value, "rea", is emitted. Emitting the first value of the burst is what `throttleTime` would do.',
          },
          difficulty: 1,
        },
        {
          id: 'distinct-before-debounce',
          kind: 'single',
          prompt: {
            ru: 'Что сломается, если поставить `distinctUntilChanged()` перед `debounceTime(300)`?',
            en: 'What breaks if `distinctUntilChanged()` goes before `debounceTime(300)`?',
          },
          options: [
            { id: 'a', text: { ru: '«abc» → «abcd» → «abc» в пределах окна дадут повторный запрос того же «abc»', en: '"abc" → "abcd" → "abc" within the window cause a repeated request for the same "abc"' } },
            { id: 'b', text: { ru: 'Debounce перестанет работать', en: 'Debounce stops working' } },
            { id: 'c', text: { ru: 'Ничего: эти операторы можно менять местами', en: 'Nothing: these operators can be swapped' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'До debounce сравниваются промежуточные значения: «abcd» отличается от «abc», и последнее «abc» проходит дальше, хотя совпадает с уже отправленным запросом. После debounce сравниваются только значения, реально дошедшие до поиска.',
            en: 'Before debounce, intermediate values are compared: "abcd" differs from "abc", so the last "abc" passes although it equals the request already sent. After debounce only values that actually reach the search are compared.',
          },
          difficulty: 2,
        },
        {
          id: 'trim-step',
          kind: 'single',
          prompt: {
            ru: 'Какой шаг делает так, что `"ab "` и `"ab"` считаются одним запросом?',
            en: 'Which step makes `"ab "` and `"ab"` count as the same query?',
          },
          options: [
            { id: 'a', text: '`map((q) => q.trim())`' },
            { id: 'b', text: '`distinctUntilChanged()`' },
            { id: 'c', text: '`debounceTime(300)`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`distinctUntilChanged` сравнивает через `===`, и строки с пробелом и без различаются. Нормализация через `trim` до сравнения делает их равными.',
            en: '`distinctUntilChanged` compares with `===`, and strings with and without a space differ. Normalising with `trim` before the comparison makes them equal.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'typeahead-pipeline',
          title: { ru: 'Конвейер поиска по мере ввода', en: 'Typeahead pipeline' },
          description: {
            ru: 'Напишите `typeahead(input$, search, { debounceMs, minLength })`, где `search(query)` возвращает Observable с массивом результатов.\n\n- Ввод обрезается (`trim`).\n- Запрос уходит после `debounceMs` мс тишины.\n- Запросы короче `minLength` игнорируются.\n- Запрос, равный предыдущему отправленному, не повторяется.\n- Новый запрос отменяет незавершённый предыдущий.\n- Упавший запрос даёт `[]`, а поиск продолжает работать.',
            en: 'Write `typeahead(input$, search, { debounceMs, minLength })` where `search(query)` returns an Observable with an array of results.\n\n- Input is trimmed.\n- A query is sent after `debounceMs` ms of silence.\n- Queries shorter than `minLength` are ignored.\n- A query equal to the previous one sent is not repeated.\n- A new query cancels an unfinished previous one.\n- A failed query yields `[]` and the search keeps working.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `import { Observable, debounceTime, switchMap } from 'rxjs';

function typeahead(
  input$: Observable<string>,
  search: (query: string) => Observable<string[]>,
  options: { debounceMs: number; minLength: number },
) {
  return input$.pipe(debounceTime(options.debounceMs), switchMap(search));
}
`,
          solution: `import { Observable, of, map, debounceTime, filter, distinctUntilChanged, switchMap, catchError } from 'rxjs';

function typeahead(
  input$: Observable<string>,
  search: (query: string) => Observable<string[]>,
  options: { debounceMs: number; minLength: number },
) {
  return input$.pipe(
    map((text) => text.trim()),
    debounceTime(options.debounceMs),
    filter((query) => query.length >= options.minLength),
    distinctUntilChanged(),
    switchMap((query) => search(query).pipe(catchError(() => of([])))),
  );
}
`,
          tests: `
import { TestScheduler } from 'rxjs/testing';

const create = () => new TestScheduler((actual, expected) => expect(actual).toEqual(expected));
const options = { debounceMs: 3, minLength: 2 };

test('debounces and drops a repeated query', () => {
  create().run(({ cold, expectObservable }) => {
    const input = cold('ab-----c---c------|', { a: 'a', b: 'ab', c: 'abc' });
    const search = (q) => cold('--r|', { r: ['res:' + q] });
    expectObservable(typeahead(input, search, options)).toBe('------x-----y-----|', {
      x: ['res:ab'],
      y: ['res:abc'],
    });
  });
});

test('trims input and ignores short queries', () => {
  create().run(({ cold, expectObservable }) => {
    const input = cold('a---b---|', { a: ' x ', b: 'xy ' });
    const search = (q) => cold('--r|', { r: ['res:' + q] });
    expectObservable(typeahead(input, search, options)).toBe('---------x|', { x: ['res:xy'] });
  });
});

test('a new query cancels a slow one', () => {
  create().run(({ cold, expectObservable, expectSubscriptions }) => {
    const slow = cold('-----r|', { r: ['slow'] });
    const fast = cold('-r|', { r: ['fast'] });
    const input = cold('a---b------|', { a: 'ab', b: 'abc' });
    expectObservable(typeahead(input, (q) => (q === 'ab' ? slow : fast), options)).toBe('--------y--|', { y: ['fast'] });
    expectSubscriptions(slow.subscriptions).toBe('---^---!');
  });
});

test('a failed search gives [] and the search keeps working', () => {
  create().run(({ cold, expectObservable }) => {
    const input = cold('a---b---|', { a: 'ab', b: 'abc' });
    const search = (q) => (q === 'ab' ? cold('-#') : cold('-r|', { r: ['res:abc'] }));
    expectObservable(typeahead(input, search, options)).toBe('----e---y|', { e: [], y: ['res:abc'] });
  });
});
`,
          hints: [
            {
              ru: 'Порядок: `map(trim)` → `debounceTime` → `filter` → `distinctUntilChanged` → `switchMap` с `catchError` внутри.',
              en: 'Order: `map(trim)` → `debounceTime` → `filter` → `distinctUntilChanged` → `switchMap` with `catchError` inside.',
            },
          ],
        },
      ],
    },
    {
      id: 'polling-and-reconnection',
      title: { ru: 'Опрос, кеш и переподключение', en: 'Polling, caching and reconnection' },
      summary: {
        ru: 'timer + exhaustMap и repeat для опроса, остановка, кеш с обновлением, переподключение WebSocket с backoff.',
        en: 'timer + exhaustMap and repeat for polling, stopping, a refreshable cache, WebSocket reconnection with backoff.',
      },
      sources: [
        { title: 'RxJS API — repeat', url: 'https://rxjs.dev/api/index/function/repeat' },
        { title: 'RxJS API — webSocket', url: 'https://rxjs.dev/api/webSocket/webSocket' },
        { title: 'Learn RxJS — HTTP polling recipe', url: 'https://www.learnrxjs.io/learn-rxjs/recipes/http-polling' },
        { title: 'RxJS API — retry', url: 'https://rxjs.dev/api/index/function/retry' },
      ],
      quiz: [
        {
          id: 'timer-vs-repeat',
          kind: 'single',
          prompt: {
            ru: 'Чем `timer(0, 5000).pipe(exhaustMap(load))` отличается от `defer(load).pipe(repeat({ delay: 5000 }))`?',
            en: 'How does `timer(0, 5000).pipe(exhaustMap(load))` differ from `defer(load).pipe(repeat({ delay: 5000 }))`?',
          },
          options: [
            { id: 'a', text: { ru: 'Первый держит ритм от начала тиков, второй — паузу 5 с после завершения каждого запроса', en: 'The first keeps a rhythm of ticks, the second a 5 s pause after each request completes' } },
            { id: 'b', text: { ru: 'Первый позволяет запросам накладываться, второй — нет', en: 'The first lets requests overlap, the second does not' } },
            { id: 'c', text: { ru: 'Ничем', en: 'No difference' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Тики `timer` идут независимо от длительности запроса, и медленный запрос «съедает» часть интервала. `repeat({ delay })` отсчитывает паузу от завершения. Наложения нет в обоих: `exhaustMap` игнорирует тики во время запроса.',
            en: '`timer` ticks regardless of how long a request takes, so a slow request eats into the interval. `repeat({ delay })` counts the pause from completion. Neither overlaps: `exhaustMap` ignores ticks during a request.',
          },
          difficulty: 2,
        },
        {
          id: 'poll-no-overlap',
          kind: 'single',
          prompt: {
            ru: 'Сервер иногда отвечает дольше интервала опроса. Какой оператор после `timer(0, n)` не даёт запросам ни накладываться, ни копиться в очереди?',
            en: 'The server sometimes answers slower than the poll interval. Which operator after `timer(0, n)` neither overlaps requests nor queues them?',
          },
          options: [
            { id: 'a', text: '`exhaustMap`' },
            { id: 'b', text: '`concatMap`' },
            { id: 'c', text: '`mergeMap`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`exhaustMap` пропускает тики, пока запрос идёт. `concatMap` ставит тики в очередь, и при медленном сервере очередь растёт; `mergeMap` запускает запросы параллельно.',
            en: '`exhaustMap` skips ticks while a request runs. `concatMap` queues ticks, and with a slow server the queue grows; `mergeMap` runs requests in parallel.',
          },
          difficulty: 1,
        },
        {
          id: 'take-while-inclusive-poll',
          kind: 'single',
          prompt: {
            ru: 'Опрос нужно остановить, когда статус стал `done`, и показать этот последний статус. Что использовать?',
            en: 'Polling must stop when the status becomes `done`, and that last status must be shown. What do you use?',
          },
          options: [
            { id: 'a', text: "`takeWhile((s) => s !== 'done', true)`" },
            { id: 'b', text: "`takeWhile((s) => s !== 'done')`" },
            { id: 'c', text: "`filter((s) => s !== 'done')`" },
          ],
          correct: ['a'],
          explanation: {
            ru: 'С `inclusive: true` оператор выдаёт значение, не прошедшее предикат, и завершает поток. Без флага `done` отбрасывается, а `filter` вообще не останавливает опрос.',
            en: 'With `inclusive: true` the operator emits the value that fails the predicate and completes. Without the flag `done` is dropped, and `filter` does not stop polling at all.',
          },
          difficulty: 1,
        },
        {
          id: 'websocket-retry',
          kind: 'single',
          prompt: {
            ru: 'Почему `webSocket(url).pipe(retry({ delay: ... }))` переподключается к серверу?',
            en: 'Why does `webSocket(url).pipe(retry({ delay: ... }))` reconnect to the server?',
          },
          options: [
            { id: 'a', text: { ru: 'Каждая подписка на этот Observable открывает новое соединение, а `retry` подписывается заново', en: 'Every subscription to this Observable opens a new connection, and `retry` resubscribes' } },
            { id: 'b', text: { ru: '`retry` вызывает у сокета метод `reconnect()`', en: '`retry` calls a `reconnect()` method on the socket' } },
            { id: 'c', text: { ru: '`retry` повторяет последние сообщения из буфера', en: '`retry` replays the last messages from a buffer' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Observable соединения ведёт себя как холодный: соединение открывается при подписке и закрывается при отписке. Поэтому повторная подписка и есть переподключение. Никакого метода `reconnect` и буфера сообщений у `retry` нет.',
            en: 'A connection Observable behaves as cold: the connection opens on subscribe and closes on unsubscribe. A resubscription is therefore a reconnection. `retry` has no `reconnect` method and no message buffer.',
          },
          difficulty: 2,
        },
        {
          id: 'refresh-cache',
          kind: 'single',
          prompt: {
            ru: 'Как сделать кеш списка пользователей, который все подписчики делят и который можно обновить по команде?',
            en: 'How do you build a users cache that all subscribers share and that can be refreshed on demand?',
          },
          options: [
            { id: 'a', text: '`refresh$.pipe(switchMap(() => api.getUsers()), shareReplay({ bufferSize: 1, refCount: true }))`' },
            { id: 'b', text: '`api.getUsers().pipe(shareReplay(1), repeat())`' },
            { id: 'c', text: '`refresh$.pipe(mergeMap(() => api.getUsers()))`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Значение `refresh$` запускает загрузку, `switchMap` отменяет устаревшую, а `shareReplay` делит результат и отдаёт его поздним подписчикам. `repeat()` без задержки бесконечно перезапрашивает данные, а без `shareReplay` каждый подписчик загружает сам.',
            en: 'A `refresh$` value triggers a load, `switchMap` cancels a stale one, and `shareReplay` shares the result and hands it to late subscribers. `repeat()` without a delay refetches endlessly, and without `shareReplay` every subscriber loads on its own.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'poll-until-done',
          title: { ru: 'Опрос до готовности', en: 'Poll until done' },
          description: {
            ru: 'Напишите `poll(request, intervalMs, isDone)`, где `request()` возвращает Observable с одним результатом. Опрос начинается сразу и повторяется каждые `intervalMs` мс; результаты выдаются по мере прихода. Запросы не накладываются: тик во время активного запроса пропускается. Когда `isDone(result)` истинно, этот результат выдаётся и поток завершается.',
            en: 'Write `poll(request, intervalMs, isDone)` where `request()` returns an Observable with one result. Polling starts at once and repeats every `intervalMs` ms; results are emitted as they arrive. Requests never overlap: a tick during an active request is skipped. When `isDone(result)` is true, that result is emitted and the stream completes.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `import { Observable, interval, switchMap } from 'rxjs';

function poll<T>(request: () => Observable<T>, intervalMs: number, isDone: (result: T) => boolean) {
  return interval(intervalMs).pipe(switchMap(() => request()));
}
`,
          solution: `import { Observable, timer, exhaustMap, takeWhile } from 'rxjs';

function poll<T>(request: () => Observable<T>, intervalMs: number, isDone: (result: T) => boolean) {
  return timer(0, intervalMs).pipe(
    exhaustMap(() => request()),
    takeWhile((result) => !isDone(result), true),
  );
}
`,
          tests: `
import { TestScheduler } from 'rxjs/testing';

const create = () => new TestScheduler((actual, expected) => expect(actual).toEqual(expected));

test('polls until done and emits the final result', () => {
  create().run(({ cold, expectObservable }) => {
    const statuses = ['pending', 'pending', 'done'];
    let n = 0;
    const request = () => cold('-r|', { r: statuses[n++] });
    expectObservable(poll(request, 3, (s) => s === 'done'), '^ 40ms !').toBe('-a--b--(c|)', { a: 'pending', b: 'pending', c: 'done' });
  });
});

test('skips ticks while a request is running', () => {
  create().run(({ cold, expectObservable }) => {
    let n = 0;
    const request = () => {
      n++;
      return cold('----r|', { r: n });
    };
    expectObservable(poll(request, 3, (r) => r >= 2), '^ 40ms !').toBe('----a-----(b|)', { a: 1, b: 2 });
  });
});
`,
          hints: [
            {
              ru: '`timer(0, n)` тикает сразу, `exhaustMap` пропускает тики во время запроса, `takeWhile(..., true)` выдаёт финальное значение.',
              en: '`timer(0, n)` ticks at once, `exhaustMap` skips ticks during a request, `takeWhile(..., true)` emits the final value.',
            },
          ],
        },
        {
          id: 'with-reconnect',
          title: { ru: 'Переподключение с backoff', en: 'Reconnect with backoff' },
          description: {
            ru: 'Напишите `withReconnect(connect$, { baseDelay, maxDelay })`. `connect$` — холодный Observable соединения: подписка открывает соединение, ошибка означает обрыв. При ошибке результат подписывается заново через `min(baseDelay · 2^(n−1), maxDelay)` мс, где `n` — номер попытки подряд; полученное сообщение сбрасывает счётчик. Повторы бесконечны.',
            en: 'Write `withReconnect(connect$, { baseDelay, maxDelay })`. `connect$` is a cold connection Observable: subscribing opens a connection, an error means a drop. On error the result resubscribes after `min(baseDelay · 2^(n−1), maxDelay)` ms, where `n` is the consecutive attempt number; a received message resets the counter. Retries never stop.',
          },
          difficulty: 3,
          language: 'typescript',
          starter: `import { Observable, retry } from 'rxjs';

function withReconnect<T>(connect$: Observable<T>, options: { baseDelay: number; maxDelay: number }) {
  return connect$.pipe(retry({ delay: options.baseDelay }));
}
`,
          solution: `import { Observable, retry, timer } from 'rxjs';

function withReconnect<T>(connect$: Observable<T>, options: { baseDelay: number; maxDelay: number }) {
  return connect$.pipe(
    retry({
      delay: (_error, attempt) => timer(Math.min(options.baseDelay * 2 ** (attempt - 1), options.maxDelay)),
      resetOnSuccess: true,
    }),
  );
}
`,
          tests: `
import { TestScheduler } from 'rxjs/testing';
import { defer } from 'rxjs';

test('backs off exponentially up to maxDelay', () => {
  const scheduler = new TestScheduler((actual, expected) => expect(actual).toEqual(expected));
  scheduler.run(({ cold, expectObservable, expectSubscriptions }) => {
    const connect = cold('-#');
    expectObservable(withReconnect(connect, { baseDelay: 2, maxDelay: 5 }), '^ 16ms !').toBe('');
    expectSubscriptions(connect.subscriptions).toBe(['^!', '3ms ^!', '8ms ^!', '14ms ^!']);
  });
});

test('a message resets the attempt counter', () => {
  const scheduler = new TestScheduler((actual, expected) => expect(actual).toEqual(expected));
  scheduler.run(({ cold, expectObservable }) => {
    const opened = [];
    let attempt = 0;
    const connect = defer(() => {
      opened.push(scheduler.now());
      attempt++;
      return attempt === 2 ? cold('-m-#') : cold('-#');
    });
    expectObservable(withReconnect(connect, { baseDelay: 2, maxDelay: 100 }), '^ 10ms !').toBe('----m');
    scheduler.flush();
    expect(opened).toEqual([0, 3, 8]);
  });
});
`,
          hints: [
            {
              ru: '`retry({ delay: (error, attempt) => timer(...), resetOnSuccess: true })`; без `count` повторы бесконечны.',
              en: '`retry({ delay: (error, attempt) => timer(...), resetOnSuccess: true })`; without `count` retries never stop.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'typeahead-destroy',
      kind: 'single',
      prompt: {
        ru: 'Где поставить `takeUntil(destroy$)` в конвейере поиска по мере ввода, чтобы при уничтожении компонента отменился и текущий запрос?',
        en: 'Where should `takeUntil(destroy$)` go in a typeahead pipeline so that destroying the component also cancels the current request?',
      },
      options: [
        { id: 'a', text: { ru: 'Последним, после `switchMap`', en: 'Last, after `switchMap`' } },
        { id: 'b', text: { ru: 'Первым, сразу после источника ввода', en: 'First, right after the input source' } },
        { id: 'c', text: { ru: 'Между `debounceTime` и `switchMap`', en: 'Between `debounceTime` and `switchMap`' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'До `switchMap` `takeUntil` завершит только внешний поток, а активный запрос внутри `switchMap` продолжится. После `switchMap` отписка доходит и до внутреннего запроса.',
        en: 'Before `switchMap`, `takeUntil` completes only the outer stream, and the active request inside `switchMap` continues. After `switchMap` the unsubscription reaches the inner request too.',
      },
      difficulty: 2,
    },
    {
      id: 'pause-when-hidden',
      kind: 'single',
      prompt: {
        ru: 'Как приостанавливать опрос `poll$`, пока вкладка скрыта (`visible$` выдаёт `true`/`false`)?',
        en: 'How do you pause `poll$` while the tab is hidden (`visible$` emits `true`/`false`)?',
      },
      options: [
        { id: 'a', text: '`visible$.pipe(switchMap((visible) => (visible ? poll$ : EMPTY)))`' },
        { id: 'b', text: '`poll$.pipe(filter(() => document.visibilityState === \'visible\'))`' },
        { id: 'c', text: '`combineLatest([visible$, poll$])`' },
      ],
      correct: ['a'],
      explanation: {
        ru: '`switchMap` отписывается от `poll$`, когда вкладка скрыта, и подписывается заново при показе — запросов в скрытой вкладке нет. `filter` только прячет результаты, а запросы продолжаются; `combineLatest` держит опрос всегда.',
        en: '`switchMap` unsubscribes from `poll$` when the tab is hidden and resubscribes when it is shown — no requests in a hidden tab. `filter` only hides results while requests continue; `combineLatest` keeps polling all the time.',
      },
      difficulty: 2,
    },
    {
      id: 'reset-on-success-scenario',
      kind: 'single',
      prompt: {
        ru: 'Соединение с `retry({ count: 3, delay: 1000 })` проработало сутки, переживая по одному обрыву раз в несколько часов, и затем окончательно упало. Почему, и что это исправит?',
        en: 'A connection with `retry({ count: 3, delay: 1000 })` ran for a day, surviving one drop every few hours, then failed for good. Why, and what fixes it?',
      },
      options: [
        { id: 'a', text: { ru: 'Счётчик считал все обрывы за сутки; `resetOnSuccess: true` ограничит только сбои подряд', en: 'The counter counted every drop of the day; `resetOnSuccess: true` limits only consecutive failures' } },
        { id: 'b', text: { ru: '`delay` слишком мал; нужно увеличить его до 10 секунд', en: '`delay` is too small; it must be raised to 10 seconds' } },
        { id: 'c', text: { ru: '`retry` нельзя использовать для соединений; нужен `repeat`', en: '`retry` cannot be used for connections; `repeat` is needed' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Без `resetOnSuccess` повторы суммируются за всё время жизни подписки, и четвёртый обрыв за сутки завершает поток ошибкой. Длина задержки на счётчик не влияет, а `repeat` реагирует на `complete`, не на ошибку.',
        en: 'Without `resetOnSuccess` retries add up over the whole lifetime of the subscription, and the fourth drop of the day ends the stream with an error. The delay length does not affect the counter, and `repeat` reacts to `complete`, not to errors.',
      },
      difficulty: 2,
    },
  ],
};
