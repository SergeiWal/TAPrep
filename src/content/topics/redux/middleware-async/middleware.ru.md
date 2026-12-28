## Что такое middleware

Middleware — точка расширения между `dispatch(action)` и reducer-ом. Каждое отправленное значение проходит через цепочку middleware, и каждое звено может записать его в лог, изменить, отложить, остановить, отправить другие actions или позволить значению, которое не является обычным объектом (функции, Promise), выполнить асинхронную работу. Reducer-ы остаются чистыми, а побочные эффекты живут в middleware.

## Сигнатура

```ts
const logger = (storeApi) => (next) => (action) => {
  console.log('dispatching', action);
  const result = next(action);           // передать следующему middleware / reducer-у
  console.log('next state', storeApi.getState());
  return result;
};
```

Три вложенные функции вызываются в разное время:

| Уровень | Когда вызывается | Что получает |
|---|---|---|
| `storeApi => …` | один раз при создании store | `{ getState, dispatch }` |
| `next => …` | один раз при сборке цепочки | dispatch следующего middleware (для последнего — исходный `dispatch` store) |
| `action => …` | при каждом dispatch | отправленное значение |

## `next` и `storeApi.dispatch`

- `next(action)` отправляет action **дальше** — следующему middleware и в конце концов reducer-у.
- `storeApi.dispatch(action)` начинает с **начала** цепочки. Им отправляют новые actions, чтобы они прошли через все middleware (включая те, что стоят до текущего). Безусловный вызов с тем же action даёт бесконечный цикл.

Значение, возвращённое из функции `action => …`, становится результатом `store.dispatch` — так Promise из thunk доходит до вызывающего кода.

## `compose` и `applyMiddleware`

`compose(f, g, h)` — композиция функций справа налево: `(...args) => f(g(h(...args)))`.

```ts
const compose = (...fns) =>
  fns.length === 0 ? (x) => x : fns.reduce((a, b) => (...args) => a(b(...args)));
```

`applyMiddleware(...middlewares)` — это enhancer store:

```ts
const applyMiddleware = (...middlewares) => (createStore) => (reducer, preloadedState) => {
  const store = createStore(reducer, preloadedState);
  let dispatch = () => {
    throw new Error('Dispatching while constructing your middleware is not allowed');
  };
  const storeApi = { getState: store.getState, dispatch: (...args) => dispatch(...args) };
  const chain = middlewares.map((mw) => mw(storeApi));
  dispatch = compose(...chain)(store.dispatch);
  return { ...store, dispatch };
};
```

Обратите внимание: `storeApi.dispatch` — **обёртка**, которая вызывает итоговый собранный `dispatch`. Поэтому `dispatch` внутри middleware всегда проходит всю цепочку, хотя `storeApi` был захвачен ещё до её сборки. Dispatch во время работы фабрик middleware выбрасывает ошибку: цепочка ещё не готова.

## Порядок важен

С `applyMiddleware(a, b, c)` action проходит `a`, затем `b`, затем `c`, затем reducer; код после `next()` выполняется в обратном порядке (`c`, `b`, `a`), как слои луковицы. Если нужно логировать только обычные actions, ставьте thunk перед логгером: thunk перехватывает функции до логгера, а actions, отправленные из thunk, снова проходят цепочку и попадают в лог.

## Что выносить в middleware

| Подходит | Не подходит |
|---|---|
| логирование, аналитика, отчёты о сбоях | бизнес-правила изменения состояния (это reducer-ы) |
| асинхронные сценарии (thunk, listener, epics) | вычисление производных данных (это селекторы) |
| перехват actions (редирект при потере авторизации, API-вызовы по соглашению) | изменение actions на месте |

## Что спрашивают на собеседовании

- Объясните каждый уровень `storeApi => next => action`.
- Чем вызов `next(action)` отличается от `storeApi.dispatch(action)` внутри middleware?
- Реализуйте `compose` и `applyMiddleware`.
- В каком порядке выполняются middleware до и после `next()`?
