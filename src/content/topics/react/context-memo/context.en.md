## What context does

Context passes a value through the tree without threading props through every level. A provider sets the value for its subtree; any descendant reads the nearest provider's value with `useContext` (or `use`).

```jsx
const ThemeContext = createContext('light');

function App() {
  const [theme, setTheme] = useState('dark');
  return (
    <ThemeContext value={theme}>   {/* React 19; earlier: <ThemeContext.Provider> */}
      <Page />
    </ThemeContext>
  );
}

function Button() {
  const theme = useContext(ThemeContext);
  return <button className={theme}>OK</button>;
}
```

Without a provider, a consumer gets the default value passed to `createContext`.

## How an update propagates

When a provider re-renders with a value that is not `Object.is`-equal to the previous one, React walks down the provider's subtree (`propagateContextChange`) and finds every fiber whose `dependencies` list contains this context. It marks them with the render lane, so they re-render even if their parent bailed out.

Two consequences matter in interviews:

- **`memo` does not block context.** A memoized component that reads the context re-renders when the value changes, regardless of props.
- **Every consumer re-renders**, even if it uses only one field of a large object value. Context has no built-in selectors.

## The object-literal trap

```jsx
function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  return (
    <AuthContext value={{ user, login: setUser }}>  {/* new object every render */}
      {children}
    </AuthContext>
  );
}
```

Every render of `AuthProvider` creates a new object, so all consumers re-render whenever the provider renders for any reason. Memoize the value:

```jsx
const value = useMemo(() => ({ user, login: setUser }), [user]);
```

(The React Compiler does this automatically.)

## Children as props avoid re-renders

In the example above, `{children}` was created by the provider's parent. When `AuthProvider`'s state changes, React re-renders `AuthProvider`, but the `children` element is the same object as before, so React bails out of re-rendering it. Only consumers marked by propagation re-render. This "lift content up" pattern is the cheapest optimisation for context-heavy trees.

## Reducing the cost

| Technique | Effect |
|---|---|
| Memoize the provider value | Consumers re-render only when data actually changes |
| Split contexts (state vs. dispatch, or by domain) | Components that only dispatch never re-render on state changes |
| Move the provider lower | Smaller subtree to walk and fewer consumers |
| Pass `children` instead of rendering the tree inside the provider | Non-consumers bail out |
| Use an external store with selectors (`useSyncExternalStore`, Redux, Zustand) | Components subscribe to slices |

```jsx
const TodosContext = createContext(null);
const TodosDispatchContext = createContext(null);

function TodosProvider({ children }) {
  const [todos, dispatch] = useReducer(reducer, []);
  return (
    <TodosContext value={todos}>
      <TodosDispatchContext value={dispatch}>{children}</TodosDispatchContext>
    </TodosContext>
  );
}
```

`dispatch` from `useReducer` is stable, so components that only add todos never re-render when the list changes.

## When context is the right tool

Context fits values that change rarely and are needed widely: theme, locale, the current user, router, a store instance. For high-frequency data read by many components (a text field value, mouse position, a large normalised cache), a store with fine-grained subscriptions scales better.

## Interview questions

- How does a context value change reach consumers when intermediate components are memoized?
- Why does `value={{ user, login }}` cause extra re-renders, and how do you fix it?
- How does splitting state and dispatch into two contexts help?
- Why do `children` passed to a provider not re-render when the provider's state changes?
- When would you choose an external store over context?
