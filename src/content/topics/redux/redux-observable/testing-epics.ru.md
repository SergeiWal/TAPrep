## Epic — функция от Observable

Epic — это `(action$, state$, dependencies) => Observable`, поэтому для его проверки store не нужен: соберите входы, вызовите функцию и проверьте результат. Три подхода покрывают большинство случаев.

## 1. Marble-тесты с `TestScheduler`

Marble-тесты дают точный контроль над временем — без этого не проверить debounce, отмену и гонки.

```ts
import { TestScheduler } from 'rxjs/testing';
import { StateObservable } from 'redux-observable';
import { Subject } from 'rxjs';

const scheduler = new TestScheduler((actual, expected) => expect(actual).toEqual(expected));

test('fetchUserEpic cancels on fetchCancelled', () => {
  scheduler.run(({ hot, cold, expectObservable }) => {
    const action$ = hot('-a--c', {
      a: { type: 'users/fetchRequested', payload: '1' },
      c: { type: 'users/fetchCancelled' },
    });
    const state$ = new StateObservable(new Subject(), {});
    const api = { getUser: () => cold('-----u', { u: { id: '1' } }) };

    expectObservable(fetchUserEpic(action$, state$, { api })).toBe('');
  });
});
```

- **`action$` — `hot`**: actions — это события, которые происходят независимо от того, слушает ли их epic.
- **Зависимости возвращают `cold`** Observable: каждый вызов начинает свою временную шкалу в момент подписки epic-а, и `cold('---r')` означает «ответ приходит через 3 кадра после запроса».
- **`state$`** — это `new StateObservable(stateSubject, initialState)`; если epic реагирует на изменения состояния, отправляйте новые состояния через Subject.
- `debounceTime`, `delay` и `timer` внутри `run` автоматически работают в виртуальном времени.

## 2. Подписка и сбор результатов

Для epic-ов без логики времени хватает обычных Observable:

```ts
const action$ = of({ type: 'draft/saveRequested' });
const state$ = new StateObservable(new Subject(), { draft: 'hello' });
const api = { saveDraft: (text) => of({ id: 1, text }) };

const actions = [];
saveDraftEpic(action$, state$, { api }).subscribe((a) => actions.push(a));
expect(actions).toEqual([{ type: 'draft/saved', payload: { id: 1, text: 'hello' } }]);
```

`toArray()` с `lastValueFrom` работает, если `action$` завершается; с `of` так и есть.

## 3. Интеграция через настоящий store

Руководство Redux по тестированию предпочитает тесты, которые проверяют настоящую связку. Создайте store с middleware epic-ов и поддельными зависимостями, отправьте action и проверьте **состояние**:

```ts
const epicMiddleware = createEpicMiddleware({ dependencies: { api: fakeApi } });
const store = configureStore({ reducer, middleware: (g) => g().concat(epicMiddleware) });
epicMiddleware.run(rootEpic);

store.dispatch({ type: 'users/fetchRequested', payload: '1' });
await sleep(0);
expect(store.getState().users.entity).toEqual({ id: '1' });
```

Такой тест ловит ошибки, которые не видят unit-тесты: несовпадение типов actions между epic-ами и reducer-ами, забытый `run`, упавший epic.

## Что проверять

| Что | Зачем |
|---|---|
| actions, которые выдаёт epic, с payload | это контракт epic-а |
| когда они выдаются (marble) | debounce, задержки, отмена |
| вызовы зависимостей (моки `fn()`) | запросы отправляются, не дублируются, отменяются |
| подписки на Observable зависимостей (`expectSubscriptions`) | отмена действительно отписала |

Не проверяйте, какие операторы использует epic: это деталь реализации, важно наблюдаемое поведение.

## Что спрашивают на собеседовании

- Почему в marble-тесте epic-а `action$` горячий, а ответ API холодный?
- Как передать `state$` в тестируемый epic?
- Как проверить, что запрос был отменён?
- Когда интеграционный тест с настоящим store полезнее marble-теста?
