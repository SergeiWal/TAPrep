## Store в тридцать строк

Store в Redux — это замыкание над тремя вещами: reducer, текущим состоянием и списком слушателей, — доступное через три метода.

```ts
function createStore(reducer, preloadedState) {
  let state = preloadedState;
  let listeners = [];
  let isDispatching = false;

  function getState() {
    return state;
  }

  function subscribe(listener) {
    listeners = [...listeners, listener];
    return function unsubscribe() {
      listeners = listeners.filter((l) => l !== listener);
    };
  }

  function dispatch(action) {
    if (typeof action !== 'object' || action === null || Array.isArray(action)) {
      throw new Error('Actions must be plain objects');
    }
    if (typeof action.type === 'undefined') throw new Error('Actions must have a type');
    if (isDispatching) throw new Error('Reducers may not dispatch actions');
    try {
      isDispatching = true;
      state = reducer(state, action);
    } finally {
      isDispatching = false;
    }
    const current = listeners;            // снимок
    current.forEach((listener) => listener());
    return action;
  }

  dispatch({ type: '@@redux/INIT' });     // reducer-ы возвращают начальное состояние
  return { getState, dispatch, subscribe };
}
```

## Детали, о которых спрашивают

| Деталь | Зачем |
|---|---|
| Начальный dispatch `INIT` | каждый reducer получает `undefined` вместо состояния и неизвестный action и возвращает значение по умолчанию — так строится начальное дерево состояния |
| `dispatch` возвращает action | middleware может подменить возвращаемое значение (thunk возвращает Promise) |
| Слушатели не получают аргументов | они вызывают `getState()`; store не сообщает, что изменилось |
| Снимок слушателей | слушатель, подписавшийся или отписавшийся во время dispatch, не влияет на текущий круг уведомлений |
| Нельзя dispatch внутри reducer | reducer-ы чистые; dispatch из них привёл бы к повторному входу в обновление |
| Проверка на обычный объект | асинхронные значения (функции, Promise) — забота middleware, а не ядра store |

Слушатели вызываются после **каждого** dispatch, даже если состояние не изменилось. Решать, нужна ли перерисовка, должен подписчик: React-Redux сравнивает выбранные значения.

## Enhancer-ы

Настоящий `createStore(reducer, preloadedState, enhancer)` принимает третий аргумент. **Enhancer** — функция высшего порядка `createStore => createStore`, которая может обернуть `dispatch`, `getState` или `subscribe`. `applyMiddleware` — это enhancer; расширение DevTools — тоже. Если enhancer передан, `createStore` просто возвращает `enhancer(createStore)(reducer, preloadedState)`.

## `legacy_createStore` и `configureStore`

`createStore` из ядра помечен как устаревший (он работает; `legacy_createStore` — та же функция без предупреждения). Пометка подталкивает к `configureStore` из Redux Toolkit, который вызывает `createStore` внутри и добавляет то, что все настраивали вручную: `combineReducers` для объекта reducer-ов, middleware thunk, проверки мутаций и несериализуемых значений в режиме разработки и DevTools.

## `replaceReducer` и наблюдаемость

Есть ещё два метода. `replaceReducer(next)` подменяет корневой reducer (разделение кода, горячая перезагрузка) и отправляет служебный action, чтобы новые части состояния инициализировались. `[Symbol.observable]()` делает store совместимым с RxJS: `from(store)` выдаёт состояние при каждом изменении.

## Что спрашивают на собеседовании

- Реализуйте `createStore` с `getState`, `dispatch` и `subscribe`.
- Зачем `createStore` отправляет начальный action?
- Зачем Redux делает снимок массива слушателей перед уведомлением?
- Что такое enhancer и как с ним связан `applyMiddleware`?
