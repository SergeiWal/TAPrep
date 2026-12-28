import type { SectionDef } from '../../../types';

export const errorHandling: SectionDef = {
  id: 'error-handling',
  title: { ru: 'Обработка ошибок', en: 'Error handling' },
  summary: {
    ru: 'Ошибка как завершающее уведомление, catchError и его место в цепочке, retry с задержкой и backoff, finalize и timeout.',
    en: 'An error as a terminal notification, catchError and its position in the chain, retry with delay and backoff, finalize and timeout.',
  },
  articles: [
    {
      id: 'error-semantics',
      title: { ru: 'Ошибки и catchError', en: 'Errors and catchError' },
      summary: {
        ru: 'Как ошибка попадает в поток и завершает его, что вернуть из catchError и где его поставить.',
        en: 'How an error enters a stream and ends it, what to return from catchError and where to put it.',
      },
      sources: [
        { title: 'RxJS API — catchError', url: 'https://rxjs.dev/api/index/function/catchError' },
        { title: 'RxJS — Observable (executing Observables)', url: 'https://rxjs.dev/guide/observable#executing-observables' },
        { title: 'Learn RxJS — catchError', url: 'https://www.learnrxjs.io/learn-rxjs/operators/error_handling/catch' },
      ],
      quiz: [
        {
          id: 'map-throws',
          kind: 'single',
          prompt: {
            ru: 'Что получит подписчик?\n\n```js\nof(\'1\', \'oops\', \'3\').pipe(\n  map((s) => { if (isNaN(+s)) throw new Error(\'bad\'); return +s; }),\n).subscribe({ next: console.log, error: (e) => console.log(e.message) });\n```',
            en: 'What does the subscriber receive?\n\n```js\nof(\'1\', \'oops\', \'3\').pipe(\n  map((s) => { if (isNaN(+s)) throw new Error(\'bad\'); return +s; }),\n).subscribe({ next: console.log, error: (e) => console.log(e.message) });\n```',
          },
          options: [
            { id: 'a', text: '`1`, `bad`' },
            { id: 'b', text: '`1`, `bad`, `3`' },
            { id: 'c', text: '`1`, `3`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Исключение в колбэке `map` превращается в уведомление `error`, которое завершает поток: до `\'3\'` дело не доходит. Пропустить сбойное значение и продолжить можно, только обработав ошибку внутри колбэка.',
            en: 'An exception in the `map` callback becomes an `error` notification that ends the stream: `\'3\'` is never processed. Skipping the bad value and continuing is only possible by handling the error inside the callback.',
          },
          difficulty: 1,
        },
        {
          id: 'catch-after-interval',
          kind: 'single',
          prompt: {
            ru: 'Что выдаст поток?\n\n```js\ninterval(10).pipe(\n  map((n) => { if (n === 2) throw new Error(); return n; }),\n  catchError(() => of(-1)),\n);\n```',
            en: 'What does the stream emit?\n\n```js\ninterval(10).pipe(\n  map((n) => { if (n === 2) throw new Error(); return n; }),\n  catchError(() => of(-1)),\n);\n```',
          },
          options: [
            { id: 'a', text: { ru: '`0 1 -1`, затем complete', en: '`0 1 -1`, then complete' } },
            { id: 'b', text: { ru: '`0 1 -1 3 4…` и дальше без конца', en: '`0 1 -1 3 4…` forever' } },
            { id: 'c', text: { ru: '`0 1`, затем ошибку', en: '`0 1`, then an error' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`catchError` заменяет упавший поток на `of(-1)`; исходный `interval` уже отписан и не возобновится. `of(-1)` выдаёт одно значение и завершается.',
            en: '`catchError` replaces the failed stream with `of(-1)`; the original `interval` is already unsubscribed and does not resume. `of(-1)` emits one value and completes.',
          },
          difficulty: 2,
        },
        {
          id: 'catch-empty',
          kind: 'single',
          prompt: { ru: 'Что делает `catchError(() => EMPTY)`?', en: 'What does `catchError(() => EMPTY)` do?' },
          options: [
            { id: 'a', text: { ru: 'При ошибке поток молча завершается', en: 'On error the stream completes silently' } },
            { id: 'b', text: { ru: 'Пропускает сбойное значение и продолжает источник', en: 'Skips the failed value and continues the source' } },
            { id: 'c', text: { ru: 'Поток зависает без завершения', en: 'The stream hangs without completing' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Подписчик получает то, что выдаёт возвращённый Observable, а `EMPTY` сразу завершается. Источник не продолжается — он уже упал. Зависание дал бы `NEVER`.',
            en: 'The subscriber gets whatever the returned Observable emits, and `EMPTY` completes at once. The source does not continue — it has already failed. Hanging is what `NEVER` would do.',
          },
          difficulty: 1,
        },
        {
          id: 'what-becomes-error',
          kind: 'multiple',
          prompt: {
            ru: 'Что из этого придёт в колбэк `error` подписчика?',
            en: 'Which of these reach the subscriber `error` callback?',
          },
          options: [
            { id: 'a', text: { ru: 'Исключение в колбэке оператора `map`', en: 'An exception in a `map` operator callback' } },
            { id: 'b', text: { ru: 'Вызов `subscriber.error(err)` в источнике', en: 'A `subscriber.error(err)` call in the producer' } },
            { id: 'c', text: { ru: 'Ошибка внутреннего Observable в `mergeMap`', en: 'An error of an inner Observable in `mergeMap`' } },
            { id: 'd', text: { ru: 'Исключение в колбэке `next` самого подписчика', en: 'An exception in the subscriber own `next` callback' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Ошибки источника, операторов и внутренних потоков идут по каналу ошибок. Исключение в `next` подписчика — это ошибка потребителя: RxJS сообщает о ней как о необработанной (асинхронно), а не вызывает `error` того же подписчика.',
            en: 'Errors of the producer, operators and inner streams travel down the error channel. An exception in the subscriber `next` is a consumer error: RxJS reports it as unhandled (asynchronously) instead of calling the same subscriber `error`.',
          },
          difficulty: 3,
        },
        {
          id: 'no-error-callback',
          kind: 'single',
          prompt: {
            ru: 'Подписчик передал только `next`, а источник упал. Что произойдёт?',
            en: 'A subscriber passed only `next` and the source errors. What happens?',
          },
          options: [
            { id: 'a', text: { ru: 'Ошибка выбрасывается асинхронно как необработанная (или уходит в `config.onUnhandledError`)', en: 'The error is rethrown asynchronously as unhandled (or goes to `config.onUnhandledError`)' } },
            { id: 'b', text: { ru: 'Ошибка молча проглатывается', en: 'The error is silently swallowed' } },
            { id: 'c', text: { ru: 'Ошибка выбрасывается синхронно из вызова `next` источника', en: 'The error is thrown synchronously out of the producer `next` call' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'RxJS не теряет ошибки: без обработчика она сообщается асинхронно, чтобы не ломать код источника. Поток при этом всё равно завершён.',
            en: 'RxJS does not lose errors: without a handler the error is reported asynchronously so as not to break the producer code. The stream is terminated either way.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'safe-search',
          title: { ru: 'Поиск, переживающий ошибки', en: 'A search that survives errors' },
          description: {
            ru: 'Напишите `safeSearch(terms$, search)`, где `search(term)` возвращает Observable с массивом результатов. На каждый термин выполняется поиск (устаревший отменяется). Если поиск упал, вместо его результата выдаётся `[]`, а следующие термины продолжают обрабатываться.',
            en: 'Write `safeSearch(terms$, search)` where `search(term)` returns an Observable with an array of results. Every term triggers a search (a stale one is cancelled). If a search fails, `[]` is emitted instead of its result and later terms keep being processed.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `import { Observable, of, switchMap, catchError } from 'rxjs';

function safeSearch(terms$: Observable<string>, search: (term: string) => Observable<string[]>) {
  return terms$.pipe(
    switchMap((term) => search(term)),
    catchError(() => of([])),
  );
}
`,
          solution: `import { Observable, of, switchMap, catchError } from 'rxjs';

function safeSearch(terms$: Observable<string>, search: (term: string) => Observable<string[]>) {
  return terms$.pipe(switchMap((term) => search(term).pipe(catchError(() => of([])))));
}
`,
          tests: `
import { TestScheduler } from 'rxjs/testing';

test('a failed search becomes [] and later terms still work', () => {
  const scheduler = new TestScheduler((actual, expected) => expect(actual).toEqual(expected));
  scheduler.run(({ cold, expectObservable }) => {
    const responses = {
      a: cold('-r|', { r: ['ra'] }),
      b: cold('-#'),
      c: cold('-r|', { r: ['rc'] }),
    };
    const terms = cold('a---b---c|');
    expectObservable(safeSearch(terms, (t) => responses[t])).toBe('-x---y---z|', {
      x: ['ra'],
      y: [],
      z: ['rc'],
    });
  });
});

test('a stale search is cancelled', () => {
  const scheduler = new TestScheduler((actual, expected) => expect(actual).toEqual(expected));
  scheduler.run(({ cold, expectObservable }) => {
    const slow = cold('---r|', { r: ['slow'] });
    const fast = cold('-r|', { r: ['fast'] });
    expectObservable(safeSearch(cold('ab|'), (t) => (t === 'a' ? slow : fast))).toBe('--x|', { x: ['fast'] });
  });
});
`,
          hints: [
            {
              ru: 'Ошибка внутреннего потока убивает весь результат `switchMap`. Перехватите её внутри функции-проекции.',
              en: 'An inner error kills the whole `switchMap` result. Catch it inside the projection.',
            },
          ],
        },
      ],
    },
    {
      id: 'retry-strategies',
      title: { ru: 'Повторы: retry и backoff', en: 'Retries: retry and backoff' },
      summary: {
        ru: 'retry как повторная подписка, конфигурация count/delay/resetOnSuccess, экспоненциальная задержка, retry и repeat.',
        en: 'retry as resubscription, the count/delay/resetOnSuccess config, exponential backoff, retry vs repeat.',
      },
      sources: [
        { title: 'RxJS API — retry', url: 'https://rxjs.dev/api/index/function/retry' },
        { title: 'RxJS API — RetryConfig', url: 'https://rxjs.dev/api/index/interface/RetryConfig' },
        { title: 'RxJS API — repeat', url: 'https://rxjs.dev/api/index/function/repeat' },
        { title: 'RxJS — retryWhen deprecation', url: 'https://rxjs.dev/api/index/function/retryWhen' },
      ],
      quiz: [
        {
          id: 'retry-attempts',
          kind: 'single',
          prompt: {
            ru: 'Источник всегда падает. Сколько раз на него подпишется `source$.pipe(retry(3))`?',
            en: 'A source always errors. How many times does `source$.pipe(retry(3))` subscribe to it?',
          },
          options: [
            { id: 'a', text: '3' },
            { id: 'b', text: '4' },
            { id: 'c', text: '1' },
          ],
          correct: ['b'],
          explanation: {
            ru: '`count` — число повторов, а не попыток: первая подписка плюс три повтора. После них последняя ошибка уходит подписчику.',
            en: '`count` is the number of retries, not attempts: the first subscription plus three retries. After them the last error goes to the subscriber.',
          },
          difficulty: 1,
        },
        {
          id: 'retry-subject',
          kind: 'single',
          prompt: {
            ru: 'Что даст `retry(3)` для `Subject`, который уже вызвал `error`?',
            en: 'What does `retry(3)` do for a `Subject` that has already called `error`?',
          },
          options: [
            { id: 'a', text: { ru: 'Ничего полезного: каждая повторная подписка сразу получает ту же ошибку', en: 'Nothing useful: every resubscription immediately gets the same error' } },
            { id: 'b', text: { ru: 'Subject сбросится и снова начнёт выдавать значения', en: 'The Subject resets and starts emitting again' } },
            { id: 'c', text: { ru: 'Подписчик получит последние значения Subject повторно', en: 'The subscriber gets the latest Subject values again' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`retry` работает через повторную подписку, а это помогает только холодному источнику, который при подписке начинает работу заново. Завершённый Subject новым подписчикам сразу отдаёт свою ошибку.',
            en: '`retry` works by resubscribing, which helps only a cold source that restarts its work on subscribe. A terminated Subject hands its error to new subscribers immediately.',
          },
          difficulty: 2,
        },
        {
          id: 'notifier-completes',
          kind: 'single',
          prompt: {
            ru: 'Функция `delay` в `retry({ delay })` вернула `EMPTY`. Что произойдёт?',
            en: 'The `delay` function in `retry({ delay })` returned `EMPTY`. What happens?',
          },
          options: [
            { id: 'a', text: { ru: 'Результат завершится без ошибки', en: 'The result completes without an error' } },
            { id: 'b', text: { ru: 'Повтор произойдёт сразу', en: 'The retry happens at once' } },
            { id: 'c', text: { ru: 'Исходная ошибка уйдёт подписчику', en: 'The original error goes to the subscriber' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Повтор запускает значение уведомителя, ошибка уведомителя уходит подписчику, а завершение без значения завершает результат. Чтобы пробросить исходную ошибку, верните `throwError(() => error)`.',
            en: 'A value from the notifier triggers the retry, a notifier error goes to the subscriber, and completion without a value completes the result. To pass the original error on, return `throwError(() => error)`.',
          },
          difficulty: 3,
        },
        {
          id: 'reset-on-success',
          kind: 'single',
          prompt: {
            ru: 'Что меняет `resetOnSuccess: true` в `retry({ count: 3, resetOnSuccess: true })`?',
            en: 'What does `resetOnSuccess: true` change in `retry({ count: 3, resetOnSuccess: true })`?',
          },
          options: [
            { id: 'a', text: { ru: 'Значение от источника сбрасывает счётчик, и лимит относится к сбоям подряд', en: 'A value from the source resets the counter, so the limit applies to consecutive failures' } },
            { id: 'b', text: { ru: 'После успешного завершения источник перезапускается', en: 'After a successful completion the source restarts' } },
            { id: 'c', text: { ru: 'Успешные значения повторно выдаются после повтора', en: 'Successful values are re-emitted after a retry' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Для долгоживущих потоков важно ограничить число сбоев подряд, а не за всю жизнь. Перезапуск после успешного завершения — это `repeat`, а не `retry`.',
            en: 'For long-lived streams the limit should apply to consecutive failures, not to the whole lifetime. Restarting after a successful completion is `repeat`, not `retry`.',
          },
          difficulty: 2,
        },
        {
          id: 'retry-vs-repeat',
          kind: 'multiple',
          prompt: { ru: 'Какие утверждения о `retry` и `repeat` верны?', en: 'Which statements about `retry` and `repeat` are true?' },
          options: [
            { id: 'a', text: { ru: '`repeat` подписывается заново после `complete`', en: '`repeat` resubscribes after `complete`' } },
            { id: 'b', text: { ru: '`retry` подписывается заново после `error`', en: '`retry` resubscribes after `error`' } },
            { id: 'c', text: { ru: '`repeat` подписывается заново после `error`', en: '`repeat` resubscribes after `error`' } },
            { id: 'd', text: { ru: 'Оба принимают опцию `delay`', en: 'Both accept a `delay` option' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: '`repeat` перезапускает успешно завершившийся источник (опрос), `retry` — упавший. Ошибку `repeat` не перехватывает, она уходит подписчику. Оба в RxJS 7 принимают `{ count, delay }`.',
            en: '`repeat` restarts a source that completed successfully (polling), `retry` restarts one that failed. `repeat` does not intercept errors; they go to the subscriber. In RxJS 7 both accept `{ count, delay }`.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'retry-with-backoff',
          title: { ru: 'Повтор с экспоненциальной задержкой', en: 'Retry with exponential backoff' },
          description: {
            ru: 'Напишите оператор `retryWithBackoff({ maxRetries, baseDelay })`. При ошибке источника он подписывается заново через `baseDelay · 2^(n−1)` мс, где `n` — номер повтора (1, 2, 3…). После `maxRetries` неудачных повторов подписчику уходит исходная ошибка. Используйте планировщик по умолчанию (`timer`/`retry` из `rxjs`) — тесты идут в виртуальном времени `TestScheduler`.',
            en: 'Write the operator `retryWithBackoff({ maxRetries, baseDelay })`. When the source errors it resubscribes after `baseDelay · 2^(n−1)` ms, where `n` is the retry number (1, 2, 3…). After `maxRetries` failed retries the original error goes to the subscriber. Use the default scheduler (`timer`/`retry` from `rxjs`) — the tests run in `TestScheduler` virtual time.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `import { retry } from 'rxjs';

function retryWithBackoff({ maxRetries, baseDelay }: { maxRetries: number; baseDelay: number }) {
  return retry(maxRetries);
}
`,
          solution: `import { retry, timer } from 'rxjs';

function retryWithBackoff({ maxRetries, baseDelay }: { maxRetries: number; baseDelay: number }) {
  return retry({
    count: maxRetries,
    delay: (_error, retryCount) => timer(baseDelay * 2 ** (retryCount - 1)),
  });
}
`,
          tests: `
import { TestScheduler } from 'rxjs/testing';
import { defer } from 'rxjs';

const scheduler = () => new TestScheduler((actual, expected) => expect(actual).toEqual(expected));

test('waits 10, 20, 40 ms and then fails with the original error', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const source = cold('-#', undefined, { code: 503 });
    expectObservable(source.pipe(retryWithBackoff({ maxRetries: 3, baseDelay: 10 }))).toBe('- 73ms #', undefined, { code: 503 });
    expectSubscriptions(source.subscriptions).toBe(['^!', '11ms ^!', '32ms ^!', '73ms ^!']);
  });
});

test('succeeds when a retry works', () => {
  scheduler().run(({ cold, expectObservable }) => {
    let attempt = 0;
    const source = defer(() => (++attempt < 3 ? cold('-#') : cold('-a|')));
    expectObservable(source.pipe(retryWithBackoff({ maxRetries: 3, baseDelay: 10 }))).toBe('33ms a|');
  });
});

test('maxRetries 0 fails at once', () => {
  scheduler().run(({ cold, expectObservable }) => {
    expectObservable(cold('-#').pipe(retryWithBackoff({ maxRetries: 0, baseDelay: 10 }))).toBe('-#');
  });
});
`,
          hints: [
            {
              ru: '`retry({ count, delay: (error, retryCount) => timer(...) })` — `retryCount` начинается с 1.',
              en: '`retry({ count, delay: (error, retryCount) => timer(...) })` — `retryCount` starts at 1.',
            },
          ],
        },
      ],
    },
    {
      id: 'finalize-and-cleanup',
      title: { ru: 'finalize, timeout и очистка', en: 'finalize, timeout and cleanup' },
      summary: {
        ru: 'finalize при любом завершении, побочные эффекты при подписке через defer, timeout и порядок операторов.',
        en: 'finalize on any termination, subscribe-time side effects with defer, timeout and operator order.',
      },
      sources: [
        { title: 'RxJS API — finalize', url: 'https://rxjs.dev/api/index/function/finalize' },
        { title: 'RxJS API — timeout', url: 'https://rxjs.dev/api/index/function/timeout' },
        { title: 'RxJS API — tap (TapObserver)', url: 'https://rxjs.dev/api/index/interface/TapObserver' },
      ],
      quiz: [
        {
          id: 'finalize-when',
          kind: 'multiple',
          prompt: { ru: 'Когда вызывается колбэк `finalize`?', en: 'When is the `finalize` callback called?' },
          options: [
            { id: 'a', text: { ru: 'При `complete`', en: 'On `complete`' } },
            { id: 'b', text: { ru: 'При `error`', en: 'On `error`' } },
            { id: 'c', text: { ru: 'При `unsubscribe`', en: 'On `unsubscribe`' } },
            { id: 'd', text: { ru: 'После каждого значения', en: 'After every value' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: '`finalize` срабатывает один раз при любом окончании подписки, включая отмену. На отдельные значения он не реагирует — для этого есть `tap`.',
            en: '`finalize` fires once on any end of the subscription, cancellation included. It does not react to individual values — that is what `tap` is for.',
          },
          difficulty: 1,
        },
        {
          id: 'defer-loading',
          kind: 'single',
          prompt: {
            ru: 'Почему `setLoading(true)` вызывают внутри `defer(() => { setLoading(true); return source$; })`, а не перед созданием Observable?',
            en: 'Why is `setLoading(true)` called inside `defer(() => { setLoading(true); return source$; })` rather than before creating the Observable?',
          },
          options: [
            { id: 'a', text: { ru: 'Чтобы флаг ставился при каждой подписке, а не однажды при создании', en: 'So that the flag is set on every subscription, not once at creation' } },
            { id: 'b', text: { ru: 'Чтобы `setLoading` выполнялся асинхронно', en: 'So that `setLoading` runs asynchronously' } },
            { id: 'c', text: { ru: '`defer` автоматически сбрасывает флаг при завершении', en: '`defer` resets the flag on completion automatically' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'На Observable могут подписаться позже, несколько раз или ни разу; фабрика `defer` выполняется ровно при каждой подписке. Синхронность не меняется, а сбрасывать флаг должен `finalize`.',
            en: 'An Observable may be subscribed later, several times or never; the `defer` factory runs exactly on each subscription. Timing stays synchronous, and resetting the flag is the job of `finalize`.',
          },
          difficulty: 2,
        },
        {
          id: 'finalize-order',
          kind: 'single',
          prompt: {
            ru: 'В каком порядке выведутся строки в RxJS 7?\n\n```js\nof(1).pipe(\n  finalize(() => console.log(\'A\')),\n  finalize(() => console.log(\'B\')),\n).subscribe({ complete: () => console.log(\'C\') });\n```',
            en: 'In what order are the lines printed in RxJS 7?\n\n```js\nof(1).pipe(\n  finalize(() => console.log(\'A\')),\n  finalize(() => console.log(\'B\')),\n).subscribe({ complete: () => console.log(\'C\') });\n```',
          },
          options: [
            { id: 'a', text: '`C A B`' },
            { id: 'b', text: '`A B C`' },
            { id: 'c', text: '`C B A`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`finalize` срабатывает во время teardown, то есть после того, как `complete` доставлен подписчику; первым срабатывает оператор ближе к источнику. Вариант `A B C` неверен: `finalize` не выполняется раньше завершающего уведомления.',
            en: '`finalize` fires during teardown, after `complete` has been delivered to the subscriber; the operator closer to the source fires first. `A B C` is wrong: `finalize` does not run before the terminal notification.',
          },
          difficulty: 3,
        },
        {
          id: 'timeout-with',
          kind: 'single',
          prompt: {
            ru: 'Что делает `timeout({ first: 1000, with: () => of(\'cached\') })`, если источник молчит больше секунды?',
            en: 'What does `timeout({ first: 1000, with: () => of(\'cached\') })` do if the source stays silent for more than a second?',
          },
          options: [
            { id: 'a', text: { ru: 'Отписывается от источника и переключается на `of(\'cached\')`', en: 'Unsubscribes from the source and switches to `of(\'cached\')`' } },
            { id: 'b', text: { ru: 'Падает с `TimeoutError`', en: 'Errors with `TimeoutError`' } },
            { id: 'c', text: { ru: 'Выдаёт `cached` и продолжает ждать источник', en: 'Emits `cached` and keeps waiting for the source' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'С опцией `with` вместо ошибки происходит переключение на возвращённый Observable, а источник отписывается. `TimeoutError` будет только без `with`.',
            en: 'With the `with` option, instead of an error the operator switches to the returned Observable and unsubscribes from the source. `TimeoutError` happens only without `with`.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'with-loading',
          title: { ru: 'Флаг загрузки', en: 'Loading flag' },
          description: {
            ru: 'Напишите `withLoading(source$, setLoading)`. Результат ведёт себя как `source$`, но при каждой подписке вызывает `setLoading(true)` (не при создании!), а при `complete`, `error` или отписке — `setLoading(false)`.',
            en: 'Write `withLoading(source$, setLoading)`. The result behaves like `source$`, but calls `setLoading(true)` on every subscription (not at creation!) and `setLoading(false)` on `complete`, `error` or unsubscribe.',
          },
          difficulty: 1,
          language: 'typescript',
          starter: `import { Observable, tap } from 'rxjs';

function withLoading<T>(source$: Observable<T>, setLoading: (value: boolean) => void) {
  setLoading(true);
  return source$.pipe(tap({ complete: () => setLoading(false) }));
}
`,
          solution: `import { Observable, defer, finalize } from 'rxjs';

function withLoading<T>(source$: Observable<T>, setLoading: (value: boolean) => void) {
  return defer(() => {
    setLoading(true);
    return source$.pipe(finalize(() => setLoading(false)));
  });
}
`,
          tests: `
import { of, throwError, NEVER } from 'rxjs';

test('nothing happens at creation', () => {
  const setLoading = fn();
  withLoading(of(1), setLoading);
  expect(setLoading).toHaveBeenCalledTimes(0);
});

test('true on subscribe, false on complete', () => {
  const setLoading = fn();
  const values = [];
  withLoading(of(1, 2), setLoading).subscribe((v) => values.push(v));
  expect(values).toEqual([1, 2]);
  expect(setLoading.calls).toEqual([[true], [false]]);
});

test('false on error', () => {
  const setLoading = fn();
  withLoading(throwError(() => new Error('x')), setLoading).subscribe({ error: () => {} });
  expect(setLoading.calls).toEqual([[true], [false]]);
});

test('false on unsubscribe', () => {
  const setLoading = fn();
  const sub = withLoading(NEVER, setLoading).subscribe();
  expect(setLoading.calls).toEqual([[true]]);
  sub.unsubscribe();
  expect(setLoading.calls).toEqual([[true], [false]]);
});
`,
          hints: [
            {
              ru: '`defer` — для побочного эффекта при подписке, `finalize` — для любого завершения.',
              en: '`defer` for the subscribe-time side effect, `finalize` for any termination.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'finalize-before-retry',
      kind: 'single',
      prompt: {
        ru: 'Источник всегда падает. Сколько раз вызовется `f`?\n\n```js\nsource$.pipe(finalize(f), retry(2)).subscribe({ error: () => {} });\n```',
        en: 'The source always errors. How many times is `f` called?\n\n```js\nsource$.pipe(finalize(f), retry(2)).subscribe({ error: () => {} });\n```',
      },
      options: [
        { id: 'a', text: '1' },
        { id: 'b', text: '3' },
        { id: 'c', text: '2' },
      ],
      correct: ['b'],
      explanation: {
        ru: '`finalize` перед `retry` привязан к каждой подписке на источник: первая попытка и два повтора — три вызова. Поставленный после `retry`, он сработал бы один раз.',
        en: '`finalize` before `retry` is attached to every subscription to the source: the first attempt and two retries — three calls. Placed after `retry`, it would fire once.',
      },
      difficulty: 2,
    },
    {
      id: 'retry-then-catch',
      kind: 'single',
      prompt: {
        ru: 'Источник всегда падает. Что получит подписчик `source$.pipe(retry(2), catchError(() => of(\'x\')))`?',
        en: 'The source always errors. What does the subscriber of `source$.pipe(retry(2), catchError(() => of(\'x\')))` receive?',
      },
      options: [
        { id: 'a', text: { ru: '`x` и complete после трёх неудачных попыток', en: '`x` and complete after three failed attempts' } },
        { id: 'b', text: { ru: '`x` три раза', en: '`x` three times' } },
        { id: 'c', text: { ru: 'Ошибку после трёх попыток', en: 'An error after three attempts' } },
      ],
      correct: ['a'],
      explanation: {
        ru: '`retry` сначала исчерпывает повторы и только потом передаёт ошибку дальше; `catchError` один раз заменяет её на `of(\'x\')`. Если бы `catchError` стоял до `retry`, ошибки до `retry` не доходили бы вовсе.',
        en: '`retry` first exhausts its retries and only then passes the error on; `catchError` replaces it once with `of(\'x\')`. If `catchError` came before `retry`, errors would never reach `retry` at all.',
      },
      difficulty: 2,
    },
    {
      id: 'timeout-position',
      kind: 'single',
      prompt: {
        ru: 'Чем `timeout({ first: 1000 })` перед `retry(2)` отличается от того же `timeout` после `retry(2)`?',
        en: 'How does `timeout({ first: 1000 })` before `retry(2)` differ from the same `timeout` after `retry(2)`?',
      },
      options: [
        { id: 'a', text: { ru: 'Перед `retry` каждая попытка ограничена секундой и зависшая попытка повторяется; после — секунда на первое значение всего потока', en: 'Before `retry` every attempt is limited to a second and a stuck attempt is retried; after it, one second for the first value of the whole stream' } },
        { id: 'b', text: { ru: 'Ничем: порядок этих операторов не важен', en: 'No difference: the order of these operators does not matter' } },
        { id: 'c', text: { ru: 'После `retry` тайм-аут срабатывает для каждой попытки отдельно', en: 'After `retry` the timeout applies to every attempt separately' } },
      ],
      correct: ['a'],
      explanation: {
        ru: '`retry` перезапускает всё, что выше него: `timeout` выше — часть каждой попытки, его `TimeoutError` вызывает повтор. Ниже `retry` тайм-аут видит один общий поток и не перезапускается.',
        en: '`retry` restarts everything above it: a `timeout` above is part of each attempt, and its `TimeoutError` triggers a retry. Below `retry` the timeout sees one combined stream and is not restarted.',
      },
      difficulty: 3,
    },
  ],
  tasks: [
    {
      id: 'load-with-fallback',
      title: { ru: 'Загрузка с повторами и запасным значением', en: 'Load with retries and a fallback' },
      description: {
        ru: 'Напишите `loadWithFallback(request$, { retries, fallback, onDone })`: при ошибке повторить запрос до `retries` раз (без задержки), если все попытки упали — выдать `fallback` и завершиться. `onDone()` вызывается ровно один раз на подписку, когда всё закончилось, независимо от числа попыток.',
        en: 'Write `loadWithFallback(request$, { retries, fallback, onDone })`: on error retry the request up to `retries` times (no delay); if every attempt fails, emit `fallback` and complete. `onDone()` is called exactly once per subscription when everything is over, regardless of the number of attempts.',
      },
      difficulty: 2,
      language: 'typescript',
      starter: `import { Observable, of, retry, catchError, finalize } from 'rxjs';

function loadWithFallback<T>(request$: Observable<T>, options: { retries: number; fallback: T; onDone: () => void }) {
  return request$.pipe(
    finalize(options.onDone),
    retry(options.retries),
    catchError(() => of(options.fallback)),
  );
}
`,
      solution: `import { Observable, of, retry, catchError, finalize } from 'rxjs';

function loadWithFallback<T>(request$: Observable<T>, options: { retries: number; fallback: T; onDone: () => void }) {
  return request$.pipe(
    retry(options.retries),
    catchError(() => of(options.fallback)),
    finalize(options.onDone),
  );
}
`,
      tests: `
import { TestScheduler } from 'rxjs/testing';

const scheduler = () => new TestScheduler((actual, expected) => expect(actual).toEqual(expected));

test('falls back after the retries and calls onDone once', () => {
  const onDone = fn();
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const request = cold('-#');
    expectObservable(loadWithFallback(request, { retries: 2, fallback: 'f', onDone })).toBe('---(f|)');
    expectSubscriptions(request.subscriptions).toBe(['^!', '-^!', '--^!']);
  });
  expect(onDone).toHaveBeenCalledTimes(1);
});

test('passes a successful response through', () => {
  const onDone = fn();
  scheduler().run(({ cold, expectObservable }) => {
    expectObservable(loadWithFallback(cold('-a|'), { retries: 2, fallback: 'f', onDone })).toBe('-a|');
  });
  expect(onDone).toHaveBeenCalledTimes(1);
});
`,
      hints: [
        {
          ru: '`finalize` выше `retry` срабатывает на каждую попытку. Поставьте его в конец цепочки.',
          en: '`finalize` above `retry` fires on every attempt. Put it at the end of the chain.',
        },
      ],
    },
  ],
};
