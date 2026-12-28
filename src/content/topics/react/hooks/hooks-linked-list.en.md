## Where hook state lives

A function component is called again on every render, so its local variables disappear between calls. Hook state has to live somewhere else: on the component's **fiber**. `fiber.memoizedState` points to the first hook object, and every hook points to the next one, forming a singly linked list in call order.

```js
// a simplified hook object
const hook = {
  memoizedState: 0,   // useState: the value; useMemo: [value, deps]; useRef: { current }
  baseState: 0,
  baseQueue: null,
  queue: { pending: null, dispatch: setCount }, // update queue for state hooks
  next: null,          // the next hook of the same component
};
```

```jsx
function Profile() {
  const [name, setName] = useState('');   // hook 1
  const ref = useRef(null);               // hook 2
  const upper = useMemo(() => name.toUpperCase(), [name]); // hook 3
  useEffect(() => { document.title = name; }, [name]);     // hook 4
}
// fiber.memoizedState → hook1 → hook2 → hook3 → hook4 → null
```

Effects are additionally stored in a circular list on `fiber.updateQueue`, so the commit can run them without walking every hook.

## Mount and update dispatchers

`useState` is not one function. Before calling a component, `renderWithHooks` points the shared dispatcher (`ReactCurrentDispatcher` / `ReactSharedInternals.H`) to one of two implementations:

| Dispatcher | When | What `useState` does |
|---|---|---|
| `HooksDispatcherOnMount` | First render of this fiber | Creates a new hook, appends it to the list, stores the initial value |
| `HooksDispatcherOnUpdate` | Re-renders | Takes the **next hook from the current fiber's list**, processes its queued updates |

`mountWorkInProgressHook` appends a fresh hook; `updateWorkInProgressHook` advances a cursor (`currentHook`) through the list built on the previous render and clones each hook into the work-in-progress fiber. Outside of rendering the dispatcher points to an implementation that throws "Invalid hook call".

## Why the Rules of Hooks exist

On update React has no names or ids for hooks — it simply takes the next item from the list. The *n*-th hook call is matched with the *n*-th hook object. That explains both rules:

1. **Only call hooks at the top level** — not inside conditions, loops, nested functions or after an early `return`. If a condition skips a hook on one render, every following hook reads the state of its neighbour.
2. **Only call hooks from React functions** — components or custom hooks — because only while React renders a component is the dispatcher pointed at that fiber.

```jsx
function Bad({ show }) {
  const [a, setA] = useState(1);
  if (show) {
    const [b, setB] = useState(2); // ❌ present only on some renders
  }
  const [c, setC] = useState(3);   // reads b's slot when show flips to true
}
```

In development React keeps a list of hook names from the previous render and warns "React has detected a change in the order of Hooks". When the number of hooks shrinks it throws "Rendered fewer hooks than expected". The `eslint-plugin-react-hooks` rule `rules-of-hooks` catches most violations statically.

`use` is the exception: it may be called conditionally, because it does not keep a slot of state across renders the same way.

## Custom hooks are just functions

A custom hook does not create a new list or scope. Its internal `useState` calls become entries in the calling component's list, in order. Two components using the same custom hook get independent state, because each has its own fiber and list.

## Interview questions

- Where does React store the state of `useState` for a function component?
- Why can't hooks be called inside `if` or loops?
- What is the difference between the mount and update dispatchers?
- What happens if a component calls fewer hooks than on the previous render?
- Does a custom hook share state between the components that use it?
