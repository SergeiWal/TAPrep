## Why patterns

React components share logic and structure in a few recurring ways. Interviews usually ask you to compare them: what each solves, what it costs, and what replaced what after hooks appeared.

## Compound components

A group of components that work together and share implicit state through context, like `<select>` and `<option>`:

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
  <Tabs.Panel value="a">Content A</Tabs.Panel>
</Tabs>
```

The consumer controls markup and order; the parent owns state. Libraries such as Radix UI and Headless UI are built this way.

## Render props

A component receives a function and calls it to render, passing its internal state:

```jsx
<MouseTracker render={({ x, y }) => <Cursor x={x} y={y} />} />
// or with children as a function
<DataLoader url="/api/user">{(user) => <Profile user={user} />}</DataLoader>
```

Render props give the consumer full control over output. Downsides: nesting ("callback pyramids") and a new function on every render, which defeats `memo` on the receiver.

## Higher-order components

A HOC is a function that takes a component and returns a new one with extra behaviour:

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

Rules: create HOCs at module level (not in render, or the type changes every render), pass through unrelated props, set `displayName` for DevTools, and copy static methods if needed. In React 19 `ref` is a regular prop, so spreading props forwards it. Downsides: "wrapper hell", props name collisions, implicit dependencies, and harder typing.

## Custom hooks

Custom hooks share **stateful logic**, not state, and replaced most HOC and render-prop use cases:

```jsx
function useOnlineStatus() {
  return useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
}
```

Each component calling the hook gets its own state. A hook name must start with `use` so the linter can check the rules of hooks.

| Pattern | Shares | Strength | Weakness |
|---|---|---|---|
| Compound components | State between related parts | Flexible markup | Needs context plumbing |
| Render props | Rendering control | Explicit data flow | Nesting, new functions |
| HOC | Behaviour around a component | Works with any component | Wrapper hell, collisions |
| Custom hooks | Stateful logic | Composable, no extra tree nodes | Only inside function components |

## Container and presentational components

An older split: containers fetch data and hold state, presentational components render props. Hooks made it less necessary, but separating data access from markup still helps testing and Storybook.

## Interview questions

- What problem do compound components solve, and how do they share state?
- Compare render props, HOCs and custom hooks.
- Why must a HOC not be created inside a component's render?
- Do two components using the same custom hook share state?
- Why set `displayName` on a HOC result?
