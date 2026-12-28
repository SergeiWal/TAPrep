## Общее поведение для разных компонентов

До хуков (React 16.8, 2019) в React не было встроенного способа переиспользовать логику с состоянием между компонентами. Этот пробел закрывали два паттерна: компоненты высшего порядка и render props. Оба до сих пор встречаются в старом коде и библиотеках, и оба объясняют, почему хуки устроены именно так.

## Компоненты высшего порядка (HOC)

HOC — это **функция, которая принимает компонент и возвращает новый компонент** с дополнительным поведением. Это паттерн Декоратор, применённый к компонентам.

```jsx
function withWindowWidth(Component) {
  function WithWindowWidth(props) {
    const [width, setWidth] = useState(window.innerWidth);
    useEffect(() => {
      const onResize = () => setWidth(window.innerWidth);
      window.addEventListener('resize', onResize);
      return () => window.removeEventListener('resize', onResize);
    }, []);
    return <Component {...props} width={width} />;
  }
  WithWindowWidth.displayName = `withWindowWidth(${Component.displayName || Component.name})`;
  return WithWindowWidth;
}

const ResponsiveTable = withWindowWidth(Table);
```

Известные HOC: `connect(mapState)(Component)` из Redux, `withRouter` из React Router v5, `React.memo`, `withTheme` из styled-components.

Соглашения и ловушки из документации React:

- **Пробрасывайте посторонние пропсы** (`{...props}`), чтобы обёрнутый компонент сохранил свой API.
- **Задавайте `displayName`**, чтобы DevTools показывали `withWindowWidth(Table)`, а не анонимный компонент.
- **Не создавайте HOC внутри рендера**: `const Enhanced = withX(Comp)` внутри компонента создаёт новый тип компонента на каждом рендере, что приводит к перемонтированию и потере состояния.
- **Ref не пробрасывается** автоматически; нужен `forwardRef` (до React 19, где `ref` стал обычным пропом).
- **Конфликты имён пропсов**: два HOC, внедряющие `data`, молча перезаписывают друг друга.
- **Ад обёрток**: `withRouter(connect(...)(withTheme(withStyles(Comp))))` даёт глубокие деревья в DevTools, и неясно, какой HOC даёт какой проп.

## Render props

Render prop — это **проп, значением которого является функция, возвращающая элементы**; компонент вызывает её со своим внутренним состоянием, инвертируя управление отрисовкой.

```jsx
function MouseTracker({ render }) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  return <div onMouseMove={(e) => setPos({ x: e.clientX, y: e.clientY })}>{render(pos)}</div>;
}

<MouseTracker render={({ x, y }) => <p>{x}, {y}</p>} />

// вариант «функция в качестве children»
<MouseTracker>{({ x, y }) => <Cursor x={x} y={y} />}</MouseTracker>
```

Примеры: `<Route render>` в React Router v4, `<Formik>{(form) => …}</Formik>`, Downshift, React Motion, `<Context.Consumer>{(value) => …}</Context.Consumer>`.

Render props избавляют от конфликтов имён (аргументы называет потребитель) и делают источник данных явным, но несколько вложенных render props дают «пирамиду» в JSX, а встроенные функции создают новые ссылки на каждом рендере.

## Хуки заменили большую часть обоих

```jsx
function useWindowWidth() { /* то же состояние и эффект */ return width; }
function ResponsiveTable(props) {
  const width = useWindowWidth();
  return <Table {...props} width={width} />;
}
```

| | HOC | Render props | Кастомный хук |
|---|---|---|---|
| Единица переиспользования | обёртка компонента | компонент с пропом-функцией | функция |
| Откуда приходят данные | неявно (внедрённые пропсы) | явно (аргументы функции) | явно (возвращаемое значение) |
| Конфликты имён | есть | нет | нет |
| Лишние узлы дерева | по одному на HOC | по одному на провайдер | нет |
| Комбинирование нескольких | ад обёрток | вложенные колбэки | последовательные вызовы |
| Всё ещё полезны для | обёртки целых компонентов: `memo`, error boundaries, защита маршрутов, API библиотек | инверсии отрисовки: `renderItem` в виртуальных списках, headless UI | почти любого переиспользования логики |

HOC по-прежнему подходят для сквозной функциональности, применяемой к целому компоненту (`React.memo`, защита маршрута `withAuth`), а render props остаются естественным API для «вы решаете, как выглядит каждый элемент» (`renderItem`, `renderOption`).

## Что спрашивают на собеседовании

- Что такое HOC и какой паттерн GoF он реализует?
- Назовите три ловушки HOC и способы их избежать.
- Что такое render prop и какую проблему HOC он решает?
- Почему хуки заменили большинство HOC и render props и где те всё ещё полезны?
