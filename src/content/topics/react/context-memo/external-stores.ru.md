## Проблема: состояние вне React

Часть состояния живёт вне React: стор Redux или Zustand, API браузера (`navigator.onLine`, `matchMedia`), кэш WebSocket. Компонент должен читать его во время рендера и перерендериваться при изменениях. Наивный подход — копировать значение в state в эффекте — один раз рендерит устаревшие данные, а при конкурентном рендеринге может вызвать **tearing** («разрыв»).

## Что такое tearing

При конкурентном рендеринге React может приостановиться посреди рендера дерева и дать поработать браузеру и другому коду. Если внешний стор изменился во время паузы, компоненты, отрендеренные до паузы, видели старое значение, а после — новое. Закоммиченный интерфейс одновременно показывает две версии одних и тех же данных. Собственное состояние React не разрывается: обновления ставятся в очередь и согласованно применяются к одному рендеру; у внешнего изменяемого стора такой защиты нет.

## useSyncExternalStore

```js
const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot?);
```

- `subscribe(callback)` — подписывается на стор, вызывает `callback` при изменениях, возвращает функцию отписки;
- `getSnapshot()` — возвращает текущее значение; React вызывает её во время рендера и сравнивает результаты через `Object.is`;
- `getServerSnapshot()` — значение для серверного рендеринга и гидрации.

```jsx
function subscribe(callback) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}

function useOnlineStatus() {
  return useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
}
```

React предотвращает tearing, проверяя снимок ещё раз перед коммитом; если во время конкурентного рендера он изменился, React перерендеривает **синхронно** с новым значением. Поэтому обновления внешнего стора нельзя пометить как неблокирующие transitions.

## getSnapshot должен быть закэширован

`getSnapshot` обязан возвращать то же значение, пока стор не изменился. Если он строит новый объект при каждом вызове, `Object.is` всегда даёт `false`, и React сообщает о бесконечном цикле («The result of getSnapshot should be cached»).

```js
// ❌ новый объект при каждом вызове
const getSnapshot = () => ({ todos: store.todos, filter: store.filter });
// ✅ вернуть существующее неизменяемое значение
const getSnapshot = () => store.state;
```

`subscribe` тоже должен быть стабильным (объявлен вне компонента или мемоизирован), иначе React будет переподписываться на каждом рендере.

## Селекторы

Библиотеки строят поверх этого селекторы: компонент подписан на весь стор, но перерендеривается, только когда меняется **его срез**.

```js
function useStore(store, selector) {
  return useSyncExternalStore(store.subscribe, () => selector(store.getState()));
}
const count = useStore(store, (s) => s.count);
```

Это работает, когда селектор возвращает примитив или уже существующий объект. Для производных объектов библиотеки используют `useSyncExternalStoreWithSelector` с функцией равенства (на нём построен `useSelector` в React Redux), который мемоизирует выбранное значение.

| Подход | Устаревший рендер | Защита от tearing | Точечные обновления |
|---|---|---|---|
| Копировать в state в `useEffect` | Да (первый рендер) | Нет | Вручную |
| Контекст со значением стора | Нет | Да | Нет (все потребители) |
| `useSyncExternalStore` + селектор | Нет | Да | Да |

## Минимальный стор

```js
function createStore(reducer, initial) {
  let state = initial;
  const listeners = new Set();
  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    dispatch(action) {
      state = reducer(state, action);
      listeners.forEach((l) => l());
    },
  };
}
```

## Что спрашивают на собеседовании

- Что такое tearing и почему он возможен только с внешними сторами?
- Какие три аргумента у `useSyncExternalStore`?
- Почему `getSnapshot` должен возвращать закэшированное значение?
- Как хуки на селекторах избегают перерендера всех подписчиков?
- Почему обновления внешнего стора всегда синхронные?
