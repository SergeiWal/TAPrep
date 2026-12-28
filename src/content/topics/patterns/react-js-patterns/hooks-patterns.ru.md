## Кастомные хуки: переиспользуемая логика с состоянием

Кастомный хук — функция, имя которой начинается с `use` и которая вызывает другие хуки. Он делится **логикой**, а не состоянием: каждый компонент, вызвавший `useOnlineStatus()`, получает собственное независимое состояние — ровно как если бы написал этот код у себя.

```jsx
function useOnlineStatus() {
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  return online;
}
```

## Хуки как наблюдатель: подписки с очисткой

`useEffect` с функцией очистки — это паттерн Наблюдатель со встроенной отпиской: подписаться при появлении компонента или изменении зависимости и отписаться в очистке. Забытая очистка — классическая утечка.

Для внешних сторов React 18 добавил **`useSyncExternalStore(subscribe, getSnapshot)`**, который формализует контракт:

- `subscribe(callback)` регистрирует слушателя и **возвращает функцию отписки**;
- `getSnapshot()` возвращает текущее значение и обязан возвращать **то же значение (по `Object.is`), если ничего не изменилось**: новый объект на каждый вызов приводит к бесконечному циклу рендеров;
- React вызывает `getSnapshot` во время рендера и перерисовывает компонент, когда после оповещения снимок отличается.

```js
function createExternalStore(initial) {
  let state = initial;
  const listeners = new Set();
  return {
    getSnapshot: () => state,
    setState(update) {
      const next = typeof update === 'function' ? update(state) : update;
      if (Object.is(next, state)) return;
      state = next;
      listeners.forEach((l) => l());
    },
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
  };
}

const store = createExternalStore({ count: 0 });
const useCount = () => useSyncExternalStore(store.subscribe, () => store.getSnapshot().count);
```

Так Redux (`useSelector`), Zustand и другие сторы интегрируются с конкурентным рендерингом без «разрывов» (tearing), когда разные компоненты в одном рендере видят разные версии состояния.

## Хуки как стратегия: внедрение поведения

Хук может принимать функции, настраивающие его алгоритм, — это паттерн Стратегия:

```js
function useSortedList(items, compare = (a, b) => a - b) {
  return useMemo(() => [...items].sort(compare), [items, compare]);
}
// React Query: select — стратегия придания формы данным
useQuery({ queryKey: ['todos'], queryFn: fetchTodos, select: (todos) => todos.filter((t) => !t.done) });
```

**Headless-хуки** идут дальше: `useCombobox` (Downshift), `useReactTable` из TanStack Table или хуки React Aria дают состояние, обработку клавиатуры и пропсы доступности, а всю разметку пишете вы — логика и представление разделены полностью.

## Правила хуков и откуда они взялись

1. **Вызывайте хуки только на верхнем уровне** — не внутри условий, циклов и вложенных функций.
2. **Вызывайте хуки только из функциональных компонентов React или других кастомных хуков.**

Причина — в реализации: React хранит состояние хуков в списке, привязанном к fiber компонента, и сопоставляет каждый вызов **по порядку**. Если на одном рендере хук пропущен, все следующие хуки читают чужую ячейку.

```jsx
if (user) { useEffect(...) }   // ломает порядок, когда меняется user
useEffect(() => { if (user) ... }, [user]);   // условие внутри хука
```

Правила из `eslint-plugin-react-hooks` проверяют оба правила и массивы зависимостей.

## Выбор инструмента

| Задача | Паттерн |
|---|---|
| Переиспользовать логику с состоянием | кастомный хук |
| Подписаться на API браузера или стор | `useEffect` с очисткой или `useSyncExternalStore` |
| Дать вызывающему настроить поведение | передать функции (стратегию) в хук |
| Переиспользовать логику, оставив разметку вызывающему | headless-хук |
| Разделить **состояние** между компонентами | поднять состояние, контекст или внешний стор — один хук этого не даёт |

## Что спрашивают на собеседовании

- Делит ли кастомный хук состояние между компонентами? Почему нет?
- Каков контракт `subscribe` и `getSnapshot` в `useSyncExternalStore` и почему `getSnapshot` должен возвращать стабильное значение?
- Объясните правила хуков и причину в реализации, которая за ними стоит.
- Как хуки реализуют паттерны Наблюдатель и Стратегия?
