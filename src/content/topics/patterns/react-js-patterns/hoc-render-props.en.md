## Sharing behaviour between components

Before hooks (React 16.8, 2019), React had no built-in way to reuse stateful logic between components. Two patterns filled the gap: higher-order components and render props. Both still appear in older codebases and libraries, and both explain why hooks were designed the way they are.

## Higher-order components (HOC)

A HOC is **a function that takes a component and returns a new component** with extra behaviour. It is the Decorator pattern applied to components.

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

Famous HOCs: Redux `connect(mapState)(Component)`, React Router v5 `withRouter`, `React.memo`, styled-components' `withTheme`.

Conventions and pitfalls from the React docs:

- **Pass through unrelated props** (`{...props}`) so the wrapped component keeps its API.
- **Set `displayName`** so DevTools show `withWindowWidth(Table)` instead of an anonymous component.
- **Do not create HOCs inside render**: `const Enhanced = withX(Comp)` inside a component creates a new component type every render, remounting and losing state.
- **Refs are not passed** through automatically; use `forwardRef` (before React 19, where `ref` became a regular prop).
- **Prop name collisions**: two HOCs both injecting `data` silently override each other.
- **Wrapper hell**: `withRouter(connect(...)(withTheme(withStyles(Comp))))` produces deep trees in DevTools and makes it unclear which HOC provides which prop.

## Render props

A render prop is **a prop whose value is a function that returns elements**; the component calls it with its internal state, inverting control over rendering.

```jsx
function MouseTracker({ render }) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  return <div onMouseMove={(e) => setPos({ x: e.clientX, y: e.clientY })}>{render(pos)}</div>;
}

<MouseTracker render={({ x, y }) => <p>{x}, {y}</p>} />

// the "function as children" variant
<MouseTracker>{({ x, y }) => <Cursor x={x} y={y} />}</MouseTracker>
```

Examples: React Router v4 `<Route render>`, Formik `<Formik>{(form) => …}</Formik>`, Downshift, React Motion, `<Context.Consumer>{(value) => …}</Context.Consumer>`.

Render props avoid name collisions (the consumer names the arguments) and make the data source explicit, but nesting several produces the "pyramid of doom" in JSX, and inline functions create new references each render.

## Hooks replaced most of both

```jsx
function useWindowWidth() { /* the same state and effect */ return width; }
function ResponsiveTable(props) {
  const width = useWindowWidth();
  return <Table {...props} width={width} />;
}
```

| | HOC | Render props | Custom hook |
|---|---|---|---|
| Reuse unit | component wrapper | component with a function prop | function |
| Where the data comes from | implicit (injected props) | explicit (function args) | explicit (return value) |
| Name collisions | yes | no | no |
| Extra tree nodes | one per HOC | one per provider | none |
| Composing several | wrapper hell | nested callbacks | sequential calls |
| Still useful for | wrapping whole components: `memo`, error boundaries, auth guards, library APIs | inverting rendering control: virtualized lists `renderItem`, headless UI | almost all logic reuse |

HOCs still fit cross-cutting concerns applied to a whole component (`React.memo`, a route guard `withAuth`), and render props remain the natural API for "you decide how each item looks" (`renderItem`, `renderOption`).

## Interview questions

- What is a HOC, and which GoF pattern does it implement?
- Name three pitfalls of HOCs and how to avoid them.
- What is a render prop, and what problem of HOCs does it solve?
- Why did hooks replace most HOCs and render props, and where are they still useful?
