## Реакция на actions

Thunk выполняется, когда его отправили. Многие сценарии устроены наоборот: **когда произошёл action X, выполнить логику** — сохранить черновик после правки, загрузить детали при выборе элемента, отправить аналитику. Для этого в RTK есть **listener middleware** — лёгкая альтернатива сагам и observables на обычных `async`-функциях.

```ts
import { createListenerMiddleware, configureStore } from '@reduxjs/toolkit';

const listener = createListenerMiddleware();

listener.startListening({
  actionCreator: todoAdded,
  effect: async (action, listenerApi) => {
    await listenerApi.extra.api.saveTodo(action.payload);
  },
});

const store = configureStore({
  reducer,
  middleware: (getDefault) => getDefault().prepend(listener.middleware),
});
```

## Что запускает listener

`startListening` принимает ровно один способ сопоставления:

| Опция | С чем сопоставляет |
|---|---|
| `actionCreator` | action creator RTK (`todoAdded`) |
| `type` | строку типа action |
| `matcher` | matcher RTK (`isAnyOf(a, b)`, `fetchUser.fulfilled`) |
| `predicate(action, currentState, previousState)` | произвольная логика, например «изменился state.filter» |

Effect выполняется **после** того, как action прошёл через reducer-ы, поэтому `getState()` уже возвращает обновлённое состояние, а `getOriginalState()` — состояние до этого action.

## API listener-а

| Метод | Назначение |
|---|---|
| `dispatch`, `getState`, `getOriginalState`, `extra` | обычный доступ к store и внедрённые зависимости |
| `cancelActiveListeners()` | отменить другие выполняющиеся экземпляры этого listener-а — основа debounce и «побеждает последний» |
| `delay(ms)` | отменяемая пауза; выбрасывает ошибку, если listener отменён |
| `take(predicate, timeout?)` | дождаться будущего подходящего action |
| `condition(predicate, timeout?)` | дождаться, пока состояние удовлетворит условию |
| `fork(executor)` | запустить дочернюю задачу, которая отменяется вместе с родителем |
| `signal` | `AbortSignal`, который можно передать в `fetch` |
| `unsubscribe()` / `subscribe()` | остановить или возобновить этот listener |

## Debounce в четыре строки

```ts
listener.startListening({
  actionCreator: draftChanged,
  effect: async (action, api) => {
    api.cancelActiveListeners();   // новая правка отменяет ожидающее сохранение
    await api.delay(500);          // выбросит ошибку, если отменили во время ожидания
    await api.extra.save(api.getState().draft);
  },
});
```

Каждая правка запускает новый экземпляр effect и отменяет предыдущий; сохраняет только тот, кто пережил 500 мс тишины, и он читает последнее состояние.

## Сравнение с другими инструментами

| | Thunk | Listener middleware | redux-observable | redux-saga |
|---|---|---|---|---|
| Что запускает | dispatch функции | подходящий action или изменение состояния | подходящий action в потоке | подходящий action |
| Модель | async-функция | async-функция + средства отмены | операторы RxJS | генераторы |
| Debounce / отмена | вручную | `cancelActiveListeners` + `delay` | `debounceTime`, `switchMap` | `takeLatest`, `debounce` |
| Размер и порог входа | минимальные | небольшие, входит в RTK | нужен RxJS | отдельная библиотека, генераторы |

Документация Redux советует thunk-и для простой асинхронной логики и listener middleware — для реактивной; саги и observables остаются разумным выбором, если команда уже их использует.

## Что спрашивают на собеседовании

- Какую задачу решает listener middleware, которую не решают thunk-и?
- Когда выполняется effect listener-а относительно reducer-ов?
- Как сделать debounce через `cancelActiveListeners` и `delay`?
- Сравните listener middleware и redux-observable.
