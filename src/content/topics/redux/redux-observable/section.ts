import type { SectionDef } from '../../../types';

export const reduxObservable: SectionDef = {
  id: 'redux-observable',
  title: { ru: 'redux-observable', en: 'redux-observable' },
  summary: {
    ru: 'Epic-и как «actions на входе, actions на выходе», state$ и зависимости, отмена и обработка ошибок, тестирование marble-диаграммами и через store.',
    en: 'Epics as "actions in, actions out", state$ and dependencies, cancellation and error handling, testing with marbles and through a store.',
  },
  articles: [
    {
      id: 'epics-and-dependencies',
      title: { ru: 'Epic-и, state$ и зависимости', en: 'Epics, state$ and dependencies' },
      summary: {
        ru: 'Сигнатура epic-а, подключение middleware, ofType и бесконечные циклы, чтение состояния и внедрение зависимостей.',
        en: 'The epic signature, wiring the middleware, ofType and infinite loops, reading state and injecting dependencies.',
      },
      sources: [
        { title: 'redux-observable — Epics', url: 'https://redux-observable.js.org/docs/basics/Epics.html' },
        { title: 'redux-observable — Setting Up The Middleware', url: 'https://redux-observable.js.org/docs/basics/SettingUpTheMiddleware.html' },
        { title: 'redux-observable — Injecting Dependencies Into Epics', url: 'https://redux-observable.js.org/docs/recipes/InjectingDependenciesIntoEpics.html' },
      ],
      quiz: [
        {
          id: 'epic-signature',
          kind: 'single',
          prompt: { ru: 'Какая сигнатура у epic-а?', en: 'What is the signature of an epic?' },
          options: [
            { id: 'a', text: '`(action$, state$, dependencies) => Observable<Action>`' },
            { id: 'b', text: '`(state, action) => state`' },
            { id: 'c', text: '`storeApi => next => action => result`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Epic получает поток actions, наблюдаемое состояние и зависимости и возвращает поток actions, которые будут отправлены в store. Вторая сигнатура — reducer, третья — middleware.',
            en: 'An epic receives the action stream, the state observable and dependencies, and returns a stream of actions to dispatch. The second signature is a reducer, the third is middleware.',
          },
          difficulty: 1,
        },
        {
          id: 'after-reducers',
          kind: 'single',
          prompt: {
            ru: 'Epic получил action `todos/added`. Что вернёт `state$.value` в этот момент?',
            en: 'An epic received the `todos/added` action. What does `state$.value` return at that moment?',
          },
          options: [
            { id: 'a', text: { ru: 'Состояние, в котором reducer-ы уже обработали `todos/added`', en: 'The state in which the reducers have already processed `todos/added`' } },
            { id: 'b', text: { ru: 'Состояние до `todos/added`', en: 'The state before `todos/added`' } },
            { id: 'c', text: '`undefined`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Middleware epic-ов передаёт action reducer-ам и только потом отдаёт его в `action$`. Поэтому epic не может остановить action, зато видит его результат.',
            en: 'The epic middleware passes the action to the reducers first and only then emits it into `action$`. So an epic cannot stop an action, but it sees its result.',
          },
          difficulty: 2,
        },
        {
          id: 'infinite-loop',
          kind: 'single',
          prompt: {
            ru: 'Что произойдёт с epic-ом `(a$) => a$.pipe(ofType(\'refresh\'), map(() => ({ type: \'refresh\' })))`?',
            en: 'What happens with the epic `(a$) => a$.pipe(ofType(\'refresh\'), map(() => ({ type: \'refresh\' })))`?',
          },
          options: [
            { id: 'a', text: { ru: 'Бесконечный цикл: каждый выданный `refresh` снова попадает в `action$`', en: 'An infinite loop: every emitted `refresh` goes back into `action$`' } },
            { id: 'b', text: { ru: 'Ничего: epic не видит actions, которые выдал сам', en: 'Nothing: an epic does not see actions it emitted itself' } },
            { id: 'c', text: { ru: 'redux-observable выбросит ошибку при запуске', en: 'redux-observable throws on startup' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Выданные epic-ом actions отправляются в store как обычные и проходят через все epic-и, включая этот. Без условия выхода получается бесконечный цикл; никакой встроенной защиты нет.',
            en: 'Actions emitted by an epic are dispatched like any other and go through every epic, this one included. Without an exit condition you get an infinite loop; there is no built-in guard.',
          },
          difficulty: 1,
        },
        {
          id: 'run-after-store',
          kind: 'single',
          prompt: { ru: 'Когда вызывают `epicMiddleware.run(rootEpic)`?', en: 'When is `epicMiddleware.run(rootEpic)` called?' },
          options: [
            { id: 'a', text: { ru: 'После создания store с этим middleware', en: 'After the store with this middleware is created' } },
            { id: 'b', text: { ru: 'До создания store', en: 'Before the store is created' } },
            { id: 'c', text: { ru: 'Внутри reducer-а', en: 'Inside a reducer' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Epic-ам нужны `action$` и `state$`, которые middleware получает при подключении к store. Поэтому сначала `configureStore` с middleware, затем `run`.',
            en: 'Epics need `action$` and `state$`, which the middleware obtains when attached to a store. So first `configureStore` with the middleware, then `run`.',
          },
          difficulty: 1,
        },
        {
          id: 'dependencies-why',
          kind: 'single',
          prompt: { ru: 'Зачем передавать API-клиент через `createEpicMiddleware({ dependencies })`?', en: 'Why pass the API client through `createEpicMiddleware({ dependencies })`?' },
          options: [
            { id: 'a', text: { ru: 'Чтобы в тестах подставлять подделки, возвращающие управляемые Observable', en: 'So tests can pass fakes that return controlled Observables' } },
            { id: 'b', text: { ru: 'Без этого epic не может делать запросы', en: 'Without it an epic cannot make requests' } },
            { id: 'c', text: { ru: 'Чтобы запросы выполнялись параллельно', en: 'So that requests run in parallel' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Импортировать API напрямую можно, но тогда тест должен подменять модуль. Внедрённая зависимость — обычный аргумент, и marble-тест передаёт `cold`-Observable с нужным временем.',
            en: 'Importing the API directly works, but then a test must mock the module. An injected dependency is a plain argument, and a marble test passes a `cold` Observable with the timing it needs.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'save-draft-epic',
          title: { ru: 'Epic с state$ и зависимостью', en: 'An epic with state$ and a dependency' },
          description: {
            ru: 'Напишите `saveDraftEpic(action$, state$, { api })`: на каждый `{ type: \'draft/saveRequested\' }` вызывает `api.save(text)` с текущим `state$.value.draft` (`api.save` возвращает Observable) и выдаёт `{ type: \'draft/saved\', payload: response }`. Другие actions игнорируются.',
            en: 'Write `saveDraftEpic(action$, state$, { api })`: for every `{ type: \'draft/saveRequested\' }` it calls `api.save(text)` with the current `state$.value.draft` (`api.save` returns an Observable) and emits `{ type: \'draft/saved\', payload: response }`. Other actions are ignored.',
          },
          difficulty: 1,
          language: 'typescript',
          starter: `import { ofType } from 'redux-observable';
import { map } from 'rxjs';

const saveDraftEpic = (action$: any, state$: any, { api }: any) =>
  action$.pipe(
    ofType('draft/saveRequested'),
    map(() => ({ type: 'draft/saved', payload: null })),
  );
`,
          solution: `import { ofType } from 'redux-observable';
import { map, concatMap } from 'rxjs';

const saveDraftEpic = (action$: any, state$: any, { api }: any) =>
  action$.pipe(
    ofType('draft/saveRequested'),
    concatMap(() => api.save(state$.value.draft).pipe(map((response: any) => ({ type: 'draft/saved', payload: response })))),
  );
`,
          tests: `
import { StateObservable } from 'redux-observable';
import { Subject, of } from 'rxjs';

test('saves the current draft from state$', () => {
  const stateInput = new Subject();
  const state$ = new StateObservable(stateInput, { draft: 'v1' });
  const action$ = new Subject();
  const api = { save: fn((text) => of({ saved: text })) };
  const output = [];
  saveDraftEpic(action$, state$, { api }).subscribe((a) => output.push(a));

  action$.next({ type: 'draft/saveRequested' });
  stateInput.next({ draft: 'v2' });
  action$.next({ type: 'other' });
  action$.next({ type: 'draft/saveRequested' });

  expect(api.save.calls).toEqual([['v1'], ['v2']]);
  expect(output).toEqual([
    { type: 'draft/saved', payload: { saved: 'v1' } },
    { type: 'draft/saved', payload: { saved: 'v2' } },
  ]);
});
`,
          hints: [
            {
              ru: 'Читайте `state$.value.draft` внутри проекции оператора сплющивания — в момент обработки action.',
              en: 'Read `state$.value.draft` inside the flattening operator projection — at the moment the action is handled.',
            },
          ],
        },
      ],
    },
    {
      id: 'cancellation-and-errors',
      title: { ru: 'Отмена и ошибки в epic-ах', en: 'Cancellation and errors in epics' },
      summary: {
        ru: 'switchMap, takeUntil, exhaustMap и race для отмены, почему ошибка убивает epic-и и где ставить catchError.',
        en: 'switchMap, takeUntil, exhaustMap and race for cancellation, why an error kills epics and where catchError goes.',
      },
      sources: [
        { title: 'redux-observable — Cancellation', url: 'https://redux-observable.js.org/docs/recipes/Cancellation.html' },
        { title: 'redux-observable — Error Handling', url: 'https://redux-observable.js.org/docs/recipes/ErrorHandling.html' },
        { title: 'redux-observable — Adding New Epics Asynchronously', url: 'https://redux-observable.js.org/docs/recipes/AddingNewEpicsAsynchronously.html' },
      ],
      quiz: [
        {
          id: 'outer-catch-dies',
          kind: 'single',
          prompt: {
            ru: 'Epic: `action$.pipe(ofType(\'load\'), switchMap(() => api.load()), map(loaded), catchError(() => of(failed())))`. Первый запрос упал. Что дальше?',
            en: 'Epic: `action$.pipe(ofType(\'load\'), switchMap(() => api.load()), map(loaded), catchError(() => of(failed())))`. The first request fails. What next?',
          },
          options: [
            { id: 'a', text: { ru: 'Отправится `failed`, и epic больше не отреагирует на `load`', en: '`failed` is dispatched, and the epic never reacts to `load` again' } },
            { id: 'b', text: { ru: 'Отправится `failed`, epic продолжит работать', en: '`failed` is dispatched and the epic keeps working' } },
            { id: 'c', text: { ru: 'Запрос автоматически повторится', en: 'The request is retried automatically' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Ошибка дошла до внешнего потока, и `catchError` заменил весь epic на `of(failed())`, который завершился. Чтобы epic жил, `catchError` ставят внутри `switchMap`, на `api.load()`.',
            en: 'The error reached the outer stream, and `catchError` replaced the whole epic with `of(failed())`, which completed. To keep the epic alive, put `catchError` inside `switchMap`, on `api.load()`.',
          },
          difficulty: 2,
        },
        {
          id: 'cancel-button',
          kind: 'single',
          prompt: {
            ru: 'Как отменить загрузку пользователя по action `users/fetchCancelled`?',
            en: 'How do you cancel a user fetch on the `users/fetchCancelled` action?',
          },
          options: [
            { id: 'a', text: '`switchMap((a) => api.getUser(a.payload).pipe(map(ok), takeUntil(action$.pipe(ofType(\'users/fetchCancelled\')))))`' },
            { id: 'b', text: '`switchMap((a) => api.getUser(a.payload).pipe(map(ok))), takeUntil(action$.pipe(ofType(\'users/fetchCancelled\')))`' },
            { id: 'c', text: '`filter((a) => a.type !== \'users/fetchCancelled\')`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`takeUntil` внутри проекции отменяет только текущий запрос. Снаружи он завершил бы весь epic после первой отмены. `filter` ничего не отменяет — он только отбрасывает actions.',
            en: '`takeUntil` inside the projection cancels only the current request. Outside it would complete the whole epic after the first cancellation. `filter` cancels nothing — it only drops actions.',
          },
          difficulty: 2,
        },
        {
          id: 'one-epic-dies',
          kind: 'single',
          prompt: {
            ru: 'Корневой epic собран через `combineEpics(a, b, c)`. В epic-е `a` ошибка дошла до внешнего уровня. Что будет с `b` и `c`?',
            en: 'The root epic is built with `combineEpics(a, b, c)`. In epic `a` an error reached the outer level. What happens to `b` and `c`?',
          },
          options: [
            { id: 'a', text: { ru: 'Они тоже остановятся: ошибка роняет общий поток корневого epic-а', en: 'They stop too: the error tears down the shared root epic stream' } },
            { id: 'b', text: { ru: 'Продолжат работать, остановится только `a`', en: 'They keep working; only `a` stops' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`combineEpics` сливает выходы epic-ов, а ошибка любого источника завершает слитый поток. Поэтому ошибки ловят внутри epic-ов, а в корне иногда добавляют страховочный `catchError` с повторной подпиской.',
            en: '`combineEpics` merges the epics’ outputs, and an error in any source terminates the merged stream. That is why errors are caught inside epics, and a safety-net `catchError` with resubscription is sometimes added at the root.',
          },
          difficulty: 2,
        },
        {
          id: 'exhaust-in-epic',
          kind: 'single',
          prompt: {
            ru: 'Action `checkout/submitted` запускает оплату; повторные нажатия во время оплаты нужно игнорировать. Какой оператор?',
            en: 'The `checkout/submitted` action starts a payment; repeated presses during the payment must be ignored. Which operator?',
          },
          options: [
            { id: 'a', text: '`exhaustMap`' },
            { id: 'b', text: '`switchMap`' },
            { id: 'c', text: '`mergeMap`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`exhaustMap` игнорирует новые actions, пока активен внутренний поток. `switchMap` отменил бы начатую оплату — опасно для записи, а `mergeMap` запустил бы несколько оплат.',
            en: '`exhaustMap` ignores new actions while the inner stream is active. `switchMap` would cancel the payment in progress — dangerous for a write — and `mergeMap` would start several payments.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'fetch-user-epic',
          title: { ru: 'Загрузка пользователя с отменой', en: 'User fetch with cancellation' },
          description: {
            ru: 'Напишите `fetchUserEpic(action$, state$, { api })`:\n\n- на `{ type: \'users/fetchRequested\', payload: id }` вызывает `api.getUser(id)` (Observable) и выдаёт `{ type: \'users/fetchSucceeded\', payload: user }`;\n- новый запрос отменяет незавершённый предыдущий;\n- `{ type: \'users/fetchCancelled\' }` отменяет текущий запрос;\n- ошибка превращается в `{ type: \'users/fetchFailed\', payload: error.message }`, и epic продолжает работать.',
            en: 'Write `fetchUserEpic(action$, state$, { api })`:\n\n- on `{ type: \'users/fetchRequested\', payload: id }` it calls `api.getUser(id)` (an Observable) and emits `{ type: \'users/fetchSucceeded\', payload: user }`;\n- a new request cancels an unfinished previous one;\n- `{ type: \'users/fetchCancelled\' }` cancels the current request;\n- an error becomes `{ type: \'users/fetchFailed\', payload: error.message }` and the epic keeps working.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `import { ofType } from 'redux-observable';
import { map, mergeMap } from 'rxjs';

const fetchUserEpic = (action$: any, state$: any, { api }: any) =>
  action$.pipe(
    ofType('users/fetchRequested'),
    mergeMap((action: any) => api.getUser(action.payload).pipe(map((user: any) => ({ type: 'users/fetchSucceeded', payload: user })))),
  );
`,
          solution: `import { ofType } from 'redux-observable';
import { of, map, switchMap, takeUntil, catchError } from 'rxjs';

const fetchUserEpic = (action$: any, state$: any, { api }: any) =>
  action$.pipe(
    ofType('users/fetchRequested'),
    switchMap((action: any) =>
      api.getUser(action.payload).pipe(
        map((user: any) => ({ type: 'users/fetchSucceeded', payload: user })),
        takeUntil(action$.pipe(ofType('users/fetchCancelled'))),
        catchError((error: Error) => of({ type: 'users/fetchFailed', payload: error.message })),
      ),
    ),
  );
`,
          tests: `
import { TestScheduler } from 'rxjs/testing';
import { StateObservable } from 'redux-observable';
import { Subject } from 'rxjs';

const create = () => new TestScheduler((actual, expected) => expect(actual).toEqual(expected));
const state$ = new StateObservable(new Subject(), {});
const req = (id) => ({ type: 'users/fetchRequested', payload: id });

test('loads a user', () => {
  create().run(({ hot, cold, expectObservable }) => {
    const action$ = hot('-a', { a: req('1') });
    const api = { getUser: (id) => cold('--u|', { u: { id } }) };
    expectObservable(fetchUserEpic(action$, state$, { api })).toBe('---s', { s: { type: 'users/fetchSucceeded', payload: { id: '1' } } });
  });
});

test('fetchCancelled cancels the request', () => {
  create().run(({ hot, cold, expectObservable, expectSubscriptions }) => {
    const response = cold('---u|', { u: { id: '1' } });
    const action$ = hot('-a-c', { a: req('1'), c: { type: 'users/fetchCancelled' } });
    expectObservable(fetchUserEpic(action$, state$, { api: { getUser: () => response } })).toBe('');
    expectSubscriptions(response.subscriptions).toBe('-^-!');
  });
});

test('a new request replaces the old one', () => {
  create().run(({ hot, cold, expectObservable }) => {
    const action$ = hot('-ab', { a: req('1'), b: req('2') });
    const api = { getUser: (id) => cold('--u|', { u: { id } }) };
    expectObservable(fetchUserEpic(action$, state$, { api })).toBe('----s', { s: { type: 'users/fetchSucceeded', payload: { id: '2' } } });
  });
});

test('an error becomes fetchFailed and the epic survives', () => {
  create().run(({ hot, cold, expectObservable }) => {
    const action$ = hot('-a---b', { a: req('1'), b: req('2') });
    const api = { getUser: (id) => (id === '1' ? cold('-#', undefined, new Error('boom')) : cold('-u|', { u: { id } })) };
    expectObservable(fetchUserEpic(action$, state$, { api })).toBe('--f---s', {
      f: { type: 'users/fetchFailed', payload: 'boom' },
      s: { type: 'users/fetchSucceeded', payload: { id: '2' } },
    });
  });
});
`,
          hints: [
            {
              ru: 'Всё, что относится к одному запросу, — `map`, `takeUntil`, `catchError` — ставьте внутрь `switchMap`.',
              en: 'Everything that belongs to one request — `map`, `takeUntil`, `catchError` — goes inside `switchMap`.',
            },
          ],
        },
      ],
    },
    {
      id: 'testing-epics',
      title: { ru: 'Тестирование epic-ов', en: 'Testing epics' },
      summary: {
        ru: 'Marble-тесты с горячим action$ и холодными зависимостями, StateObservable, тесты подпиской и интеграция через store.',
        en: 'Marble tests with a hot action$ and cold dependencies, StateObservable, subscribe-and-collect tests and integration through a store.',
      },
      sources: [
        { title: 'redux-observable — Writing Tests', url: 'https://redux-observable.js.org/docs/recipes/WritingTests.html' },
        { title: 'RxJS — Marble testing', url: 'https://rxjs.dev/guide/testing/marble-testing' },
        { title: 'Redux — Writing Tests', url: 'https://redux.js.org/usage/writing-tests' },
      ],
      quiz: [
        {
          id: 'hot-action-stream',
          kind: 'single',
          prompt: {
            ru: 'Почему в marble-тесте epic-а `action$` создают через `hot`, а ответы API — через `cold`?',
            en: 'Why is `action$` created with `hot` and API responses with `cold` in a marble test of an epic?',
          },
          options: [
            { id: 'a', text: { ru: 'Actions происходят независимо от подписки, а ответ начинается с момента, когда epic подписался на запрос', en: 'Actions happen regardless of subscription, while a response starts when the epic subscribes to the request' } },
            { id: 'b', text: { ru: '`cold` нельзя использовать для actions', en: '`cold` cannot be used for actions' } },
            { id: 'c', text: { ru: '`hot` работает быстрее', en: '`hot` is faster' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Горячая диаграмма задаёт абсолютное время событий, холодная — время относительно подписки: `cold(\'---r\')` — ответ через 3 кадра после запроса, когда бы он ни был отправлен.',
            en: 'A hot diagram sets the absolute time of events, a cold one sets time relative to subscription: `cold(\'---r\')` is a response 3 frames after the request, whenever it was sent.',
          },
          difficulty: 2,
        },
        {
          id: 'state-observable',
          kind: 'single',
          prompt: { ru: 'Как передать `state$` в тестируемый epic?', en: 'How do you provide `state$` to an epic under test?' },
          options: [
            { id: 'a', text: '`new StateObservable(new Subject(), initialState)`' },
            { id: 'b', text: '`of(initialState)`' },
            { id: 'c', text: { ru: 'Нужен настоящий store', en: 'A real store is required' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`StateObservable` даёт и поток, и синхронный `value`, как в реальном middleware; новые состояния отправляют через Subject. У `of(...)` нет `value`, а store для unit-теста не обязателен.',
            en: '`StateObservable` gives both the stream and the synchronous `value`, as in the real middleware; new states are pushed through the Subject. `of(...)` has no `value`, and a store is not required for a unit test.',
          },
          difficulty: 1,
        },
        {
          id: 'test-cancellation',
          kind: 'single',
          prompt: { ru: 'Как проверить, что epic действительно отменил запрос?', en: 'How do you check that an epic really cancelled a request?' },
          options: [
            { id: 'a', text: { ru: '`expectSubscriptions(response.subscriptions).toBe(\'-^-!\')` для холодного ответа', en: '`expectSubscriptions(response.subscriptions).toBe(\'-^-!\')` for the cold response' } },
            { id: 'b', text: { ru: 'Проверить, что результат пустой', en: 'Check that the output is empty' } },
            { id: 'c', text: { ru: 'Посчитать количество операторов в epic-е', en: 'Count the operators in the epic' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Пустой результат может означать и отмену, и просто проигнорированный ответ при живой подписке. Журнал подписок показывает, что отписка от запроса действительно произошла в нужный кадр.',
            en: 'An empty output can mean cancellation or merely an ignored response with the subscription still alive. The subscription log shows that the request was really unsubscribed at the right frame.',
          },
          difficulty: 2,
        },
        {
          id: 'what-to-assert',
          kind: 'multiple',
          prompt: { ru: 'Что стоит проверять в тестах epic-а?', en: 'What should epic tests assert?' },
          options: [
            { id: 'a', text: { ru: 'Выданные actions и их payload', en: 'The emitted actions and their payloads' } },
            { id: 'b', text: { ru: 'Время выдачи actions', en: 'When the actions are emitted' } },
            { id: 'c', text: { ru: 'Вызовы зависимостей', en: 'The calls to dependencies' } },
            { id: 'd', text: { ru: 'Что внутри используется именно `switchMap`', en: 'That `switchMap` specifically is used inside' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Контракт epic-а — какие actions, когда и с какими обращениями к внешнему миру. Выбор оператора — деталь реализации: тест должен пройти, если поведение то же при другом коде.',
            en: 'An epic’s contract is which actions, when, and with which calls to the outside world. The choice of operator is an implementation detail: the test should pass if the behaviour is the same with different code.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'search-epic',
          title: { ru: 'Epic поиска с debounce', en: 'A search epic with debounce' },
          description: {
            ru: 'Напишите `searchEpic(action$, state$, { api })` для `{ type: \'search/queryChanged\', payload: text }`: ждёт 3 мс тишины, обрезает текст, игнорирует запросы короче 2 символов и повторы предыдущего запроса, отменяет устаревший поиск, выдаёт `{ type: \'search/resultsReceived\', payload: results }`, а при ошибке `api.search` — `{ type: \'search/failed\' }`, продолжая работать.',
            en: 'Write `searchEpic(action$, state$, { api })` for `{ type: \'search/queryChanged\', payload: text }`: waits for 3 ms of silence, trims the text, ignores queries shorter than 2 characters and repeats of the previous query, cancels a stale search, emits `{ type: \'search/resultsReceived\', payload: results }`, and on an `api.search` error `{ type: \'search/failed\' }`, while keeping working.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `import { ofType } from 'redux-observable';
import { map, switchMap } from 'rxjs';

const searchEpic = (action$: any, state$: any, { api }: any) =>
  action$.pipe(
    ofType('search/queryChanged'),
    switchMap((action: any) => api.search(action.payload).pipe(map((results: any) => ({ type: 'search/resultsReceived', payload: results })))),
  );
`,
          solution: `import { ofType } from 'redux-observable';
import { of, map, filter, debounceTime, distinctUntilChanged, switchMap, catchError } from 'rxjs';

const searchEpic = (action$: any, state$: any, { api }: any) =>
  action$.pipe(
    ofType('search/queryChanged'),
    debounceTime(3),
    map((action: any) => action.payload.trim()),
    filter((query: string) => query.length >= 2),
    distinctUntilChanged(),
    switchMap((query: string) =>
      api.search(query).pipe(
        map((results: any) => ({ type: 'search/resultsReceived', payload: results })),
        catchError(() => of({ type: 'search/failed' })),
      ),
    ),
  );
`,
          tests: `
import { TestScheduler } from 'rxjs/testing';
import { StateObservable } from 'redux-observable';
import { Subject } from 'rxjs';

const create = () => new TestScheduler((actual, expected) => expect(actual).toEqual(expected));
const state$ = new StateObservable(new Subject(), {});
const q = (text) => ({ type: 'search/queryChanged', payload: text });

test('debounces, filters and drops repeats', () => {
  create().run(({ hot, cold, expectObservable }) => {
    const action$ = hot('-a-b------c---', { a: q('r'), b: q('re '), c: q('re') });
    const api = { search: (query) => cold('-r|', { r: ['res:' + query] }) };
    expectObservable(searchEpic(action$, state$, { api })).toBe('-------x', {
      x: { type: 'search/resultsReceived', payload: ['res:re'] },
    });
  });
});

test('a failed search emits search/failed and later queries work', () => {
  create().run(({ hot, cold, expectObservable }) => {
    const action$ = hot('-a-----b', { a: q('bad'), b: q('good') });
    const api = { search: (query) => (query === 'bad' ? cold('-#') : cold('-r|', { r: [query] })) };
    expectObservable(searchEpic(action$, state$, { api })).toBe('-----f-----x', {
      f: { type: 'search/failed' },
      x: { type: 'search/resultsReceived', payload: ['good'] },
    });
  });
});
`,
          hints: [
            {
              ru: 'Порядок как у обычного поиска по мере ввода: `debounceTime` → `map(trim)` → `filter` → `distinctUntilChanged` → `switchMap` с `catchError` внутри.',
              en: 'The order is the usual typeahead: `debounceTime` → `map(trim)` → `filter` → `distinctUntilChanged` → `switchMap` with `catchError` inside.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'epic-or-listener',
      kind: 'single',
      prompt: {
        ru: 'Команда не знает RxJS, а нужна логика «после `cart/itemAdded` сохранить корзину с debounce 500 мс». Что рекомендует документация Redux?',
        en: 'The team does not know RxJS, and the logic needed is "after `cart/itemAdded` save the cart with a 500 ms debounce". What do the Redux docs recommend?',
      },
      options: [
        { id: 'a', text: { ru: 'Listener middleware: `cancelActiveListeners` + `delay`', en: 'The listener middleware: `cancelActiveListeners` + `delay`' } },
        { id: 'b', text: { ru: 'Обязательно redux-observable: без RxJS debounce невозможен', en: 'redux-observable is required: debounce is impossible without RxJS' } },
        { id: 'c', text: { ru: 'Debounce в reducer-е через `setTimeout`', en: 'Debounce in a reducer with `setTimeout`' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Listener middleware решает реактивные задачи на `async/await` и входит в RTK. Epic-и хороши для сложных потоков в командах, владеющих RxJS. Таймеры в reducer-е запрещены.',
        en: 'The listener middleware handles reactive logic with `async/await` and ships with RTK. Epics shine for complex flows in teams fluent in RxJS. Timers in a reducer are forbidden.',
      },
      difficulty: 1,
    },
    {
      id: 'epic-output-path',
      kind: 'single',
      prompt: {
        ru: 'Epic выдал `{ type: \'users/fetchSucceeded\' }`. Куда попадёт этот action?',
        en: 'An epic emitted `{ type: \'users/fetchSucceeded\' }`. Where does this action go?',
      },
      options: [
        { id: 'a', text: { ru: 'Отправляется в store: проходит middleware, reducer-ы и затем все epic-и', en: 'It is dispatched to the store: through middleware, reducers and then every epic' } },
        { id: 'b', text: { ru: 'Только в reducer-ы, минуя другие epic-и', en: 'Only to the reducers, skipping other epics' } },
        { id: 'c', text: { ru: 'Только в подписчиков `action$` этого epic-а', en: 'Only to the subscribers of this epic’s `action$`' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Выход epic-а — обычный dispatch. Поэтому один epic может запускать другой цепочкой actions — и поэтому возможен бесконечный цикл.',
        en: 'An epic’s output is an ordinary dispatch. That is why one epic can trigger another through a chain of actions — and why an infinite loop is possible.',
      },
      difficulty: 1,
    },
    {
      id: 'epic-sees-updated-state',
      kind: 'single',
      prompt: {
        ru: 'Reducer по `filter/changed` записывает новый фильтр, а epic на тот же action читает `state$.value.filter`. Какое значение он получит?',
        en: 'A reducer writes the new filter on `filter/changed`, and an epic reading `state$.value.filter` on the same action. What value does it get?',
      },
      options: [
        { id: 'a', text: { ru: 'Новый фильтр', en: 'The new filter' } },
        { id: 'b', text: { ru: 'Старый фильтр', en: 'The old filter' } },
        { id: 'c', text: { ru: 'Зависит от порядка подключения middleware', en: 'It depends on middleware order' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Middleware epic-ов сначала вызывает `next(action)` — reducer-ы обновляют состояние, — и только потом передаёт action в `action$`. Epic всегда видит состояние после action.',
        en: 'The epic middleware first calls `next(action)` — the reducers update the state — and only then pushes the action into `action$`. An epic always sees the state after the action.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'polling-epic',
      title: { ru: 'Epic опроса с запуском и остановкой', en: 'A polling epic with start and stop' },
      description: {
        ru: 'Напишите `pollingEpic(action$, state$, { api })`: после `{ type: \'poll/start\' }` сразу и затем каждые 5 мс вызывает `api.fetchStatus()` (Observable), не накладывая запросы, и выдаёт `{ type: \'poll/status\', payload }`. `{ type: \'poll/stop\' }` останавливает опрос; новый `poll/start` запускает его снова.',
        en: 'Write `pollingEpic(action$, state$, { api })`: after `{ type: \'poll/start\' }` it calls `api.fetchStatus()` (an Observable) at once and then every 5 ms without overlapping requests, and emits `{ type: \'poll/status\', payload }`. `{ type: \'poll/stop\' }` stops polling; a new `poll/start` starts it again.',
      },
      difficulty: 3,
      language: 'typescript',
      starter: `import { ofType } from 'redux-observable';
import { timer, map, switchMap, exhaustMap } from 'rxjs';

const pollingEpic = (action$: any, state$: any, { api }: any) =>
  action$.pipe(
    ofType('poll/start'),
    switchMap(() =>
      timer(0, 5).pipe(
        exhaustMap(() => api.fetchStatus()),
        map((payload) => ({ type: 'poll/status', payload })),
      ),
    ),
  );
`,
      solution: `import { ofType } from 'redux-observable';
import { timer, map, switchMap, exhaustMap, takeUntil } from 'rxjs';

const pollingEpic = (action$: any, state$: any, { api }: any) =>
  action$.pipe(
    ofType('poll/start'),
    switchMap(() =>
      timer(0, 5).pipe(
        exhaustMap(() => api.fetchStatus()),
        map((payload) => ({ type: 'poll/status', payload })),
        takeUntil(action$.pipe(ofType('poll/stop'))),
      ),
    ),
  );
`,
      tests: `
import { TestScheduler } from 'rxjs/testing';
import { StateObservable } from 'redux-observable';
import { Subject } from 'rxjs';

const create = () => new TestScheduler((actual, expected) => expect(actual).toEqual(expected));
const state$ = new StateObservable(new Subject(), {});
const actions = { a: { type: 'poll/start' }, s: { type: 'poll/stop' } };
const status = { x: { type: 'poll/status', payload: 'ok' } };

test('polls until stop', () => {
  create().run(({ hot, cold, expectObservable }) => {
    const action$ = hot('a 11ms s', actions);
    const api = { fetchStatus: () => cold('-r|', { r: 'ok' }) };
    expectObservable(pollingEpic(action$, state$, { api }), '^ 30ms !').toBe('-x 4ms x 4ms x', status);
  });
});

test('can be restarted after stop', () => {
  create().run(({ hot, cold, expectObservable }) => {
    const action$ = hot('a 6ms s 5ms a', actions);
    const api = { fetchStatus: () => cold('-r|', { r: 'ok' }) };
    expectObservable(pollingEpic(action$, state$, { api }), '^ 20ms !').toBe('-x 4ms x 7ms x 4ms x', status);
  });
});
`,
      hints: [
        {
          ru: 'Остановку выразите `takeUntil(action$.pipe(ofType(\'poll/stop\')))` внутри `switchMap`, чтобы epic мог снова реагировать на `poll/start`.',
          en: 'Express stopping with `takeUntil(action$.pipe(ofType(\'poll/stop\')))` inside `switchMap` so the epic can react to `poll/start` again.',
        },
      ],
    },
  ],
};
