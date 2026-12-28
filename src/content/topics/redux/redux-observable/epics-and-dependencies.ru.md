## На входе actions, на выходе actions

redux-observable — middleware, которое запускает **epic-и**. Epic — функция, которая получает поток всех actions и возвращает поток новых actions:

```ts
import { ofType } from 'redux-observable';
import { map, delay } from 'rxjs';

const pingEpic = (action$) =>
  action$.pipe(
    ofType('ping'),
    delay(1000),
    map(() => ({ type: 'pong' })),
  );
```

Каждый action, выданный epic-ом, отправляется в store. Полная сигнатура — `(action$, state$, dependencies) => Observable<Action>`. Epic-и работают **после** reducer-ов: когда epic видит action, reducer-ы его уже обработали, и `state$.value` уже его отражает. Epic не может проглотить или остановить action — поэтому epic-и обрабатывают побочные эффекты по схеме «actions на входе, actions на выходе», а не перехватывают их.

## Подключение

```ts
import { configureStore } from '@reduxjs/toolkit';
import { createEpicMiddleware, combineEpics } from 'redux-observable';

const epicMiddleware = createEpicMiddleware({ dependencies: { api } });

const store = configureStore({
  reducer,
  middleware: (getDefault) => getDefault().concat(epicMiddleware),
});

epicMiddleware.run(combineEpics(pingEpic, fetchUserEpic, saveDraftEpic)); // после создания store
```

`combineEpics` объединяет несколько epic-ов в корневой. `run` вызывается **после** создания store; epic-и, добавляемые позже (разделение кода), подключают через `BehaviorSubject` с epic-ами и `mergeMap`.

## `ofType` и бесконечный цикл

`ofType('a', 'b')` фильтрует по `action.type`; с action creator-ами RTK используют `filter(todoAdded.match)` или `ofType(todoAdded.type)`. Epic, который без условия выдаёт тот же тип, что слушает, создаёт бесконечный цикл:

```ts
// ❌ каждый 'refresh' порождает новый 'refresh'
const bad = (action$) => action$.pipe(ofType('refresh'), map(() => ({ type: 'refresh' })));
```

## Чтение состояния: `state$`

`state$` — это `StateObservable`: он выдаёт новое состояние, когда оно изменилось (а не на каждый action), и даёт текущее состояние синхронно через `state$.value`.

```ts
const saveDraftEpic = (action$, state$, { api }) =>
  action$.pipe(
    ofType('draft/saveRequested'),
    switchMap(() =>
      api.saveDraft(state$.value.draft).pipe(map((saved) => ({ type: 'draft/saved', payload: saved }))),
    ),
  );
```

`state$.value` читает состояние в момент обработки action; `withLatestFrom(state$)` нужен, если состояние должно стать частью потока, а `state$.pipe(map(selectX), distinctUntilChanged())` — чтобы реагировать на **изменения состояния**, а не на actions.

## Зависимости

Третий аргумент приходит из `createEpicMiddleware({ dependencies })`. Если API-клиент, `fetch`, `localStorage` или планировщик внедрять, а не импортировать, тесты передадут подделки, возвращающие управляемые Observable. Это та же идея, что дополнительный аргумент thunk.

## Сравнение

| | Thunk | Listener middleware | Epic |
|---|---|---|---|
| Что запускает | dispatch функции | подходящий action / изменение состояния | подходящий action в потоке |
| Язык | async/await | async/await + вспомогательные функции | операторы RxJS |
| Отмена, debounce, гонки | вручную | `cancelActiveListeners`, `delay`, `take` | `switchMap`, `debounceTime`, `takeUntil`, `race` |
| Лучше всего для | простых запросов | реактивной логики без RxJS | сложных асинхронных сценариев в командах, знающих RxJS |

## Что спрашивают на собеседовании

- Какая сигнатура у epic-а и когда он видит action относительно reducer-ов?
- Почему `epicMiddleware.run` вызывают после создания store?
- Как epic может создать бесконечный цикл и как этого избежать?
- Зачем epic-ам зависимости?
