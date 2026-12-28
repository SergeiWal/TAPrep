## Зачем паттерны

React-компоненты переиспользуют логику и структуру несколькими повторяющимися способами. На собеседовании обычно просят их сравнить: что решает каждый, чего он стоит и что чем заменили после появления хуков.

## Compound components

Группа компонентов, работающих вместе и делящих неявное состояние через контекст, — как `<select>` и `<option>`:

```jsx
const TabsContext = createContext(null);

function Tabs({ defaultValue, children }) {
  const [value, setValue] = useState(defaultValue);
  return <TabsContext value={{ value, setValue }}>{children}</TabsContext>;
}

function Tab({ value, children }) {
  const ctx = use(TabsContext);
  return (
    <button aria-selected={ctx.value === value} onClick={() => ctx.setValue(value)}>
      {children}
    </button>
  );
}

function Panel({ value, children }) {
  return use(TabsContext).value === value ? <div role="tabpanel">{children}</div> : null;
}

Tabs.Tab = Tab;
Tabs.Panel = Panel;
```

```jsx
<Tabs defaultValue="a">
  <Tabs.Tab value="a">A</Tabs.Tab>
  <Tabs.Tab value="b">B</Tabs.Tab>
  <Tabs.Panel value="a">Содержимое A</Tabs.Panel>
</Tabs>
```

Разметку и порядок задаёт потребитель, состоянием владеет родитель. Так устроены Radix UI и Headless UI.

## Render props

Компонент получает функцию и вызывает её для рендера, передавая своё внутреннее состояние:

```jsx
<MouseTracker render={({ x, y }) => <Cursor x={x} y={y} />} />
// или children как функция
<DataLoader url="/api/user">{(user) => <Profile user={user} />}</DataLoader>
```

Render props дают потребителю полный контроль над выводом. Минусы: вложенность («пирамиды колбэков») и новая функция на каждом рендере, которая обесценивает `memo` у получателя.

## Компоненты высшего порядка

HOC — функция, которая принимает компонент и возвращает новый с дополнительным поведением:

```jsx
function withLogger(Component) {
  function WithLogger(props) {
    useEffect(() => console.log('mounted', Component.name), []);
    return <Component {...props} />;
  }
  WithLogger.displayName = `withLogger(${Component.displayName || Component.name})`;
  return WithLogger;
}
```

Правила: создавайте HOC на уровне модуля (не в рендере, иначе тип меняется на каждом рендере), пробрасывайте посторонние props, задавайте `displayName` для DevTools, при необходимости копируйте статические методы. В React 19 `ref` — обычный проп, поэтому распространение props пробрасывает и его. Минусы: «ад обёрток», конфликты имён props, неявные зависимости и сложная типизация.

## Кастомные хуки

Кастомные хуки разделяют **логику с состоянием**, а не само состояние, и заменили большинство сценариев HOC и render props:

```jsx
function useOnlineStatus() {
  return useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
}
```

Каждый компонент, вызвавший хук, получает своё состояние. Имя хука должно начинаться с `use`, чтобы линтер мог проверять правила хуков.

| Паттерн | Что разделяет | Сила | Слабость |
|---|---|---|---|
| Compound components | Состояние между связанными частями | Гибкая разметка | Нужна обвязка контекстом |
| Render props | Контроль над выводом | Явный поток данных | Вложенность, новые функции |
| HOC | Поведение вокруг компонента | Работает с любым компонентом | Ад обёрток, конфликты |
| Кастомные хуки | Логику с состоянием | Компонуются, не добавляют узлов | Только в функциональных компонентах |

## Контейнеры и презентационные компоненты

Более старое разделение: контейнеры загружают данные и держат состояние, презентационные компоненты рендерят props. С хуками оно стало менее необходимым, но отделение доступа к данным от разметки по-прежнему упрощает тесты и Storybook.

## Что спрашивают на собеседовании

- Какую задачу решают compound components и как они делят состояние?
- Сравните render props, HOC и кастомные хуки.
- Почему HOC нельзя создавать внутри рендера компонента?
- Делят ли состояние два компонента, использующие один кастомный хук?
- Зачем задавать `displayName` у результата HOC?
