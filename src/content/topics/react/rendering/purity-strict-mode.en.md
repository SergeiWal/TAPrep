## The purity contract

React treats a component as a function of its inputs: props, state and context. Given the same inputs it must return the same JSX, and while rendering it must not change anything that existed before the render. This is the first of the Rules of React, and the rest of React builds on it: concurrent rendering may call a component, throw the result away and call it again; the React Compiler memoizes results assuming the same inputs give the same output.

```jsx
let guest = 0;

function Cup() {
  guest = guest + 1;            // ❌ mutates a variable outside the component
  return <h2>Tea cup for guest #{guest}</h2>;
}
```

Rendering `<Cup />` three times prints different numbers depending on how many times React happened to call it. The fix is to pass the number as a prop.

## What counts as a side effect in render

- writing to variables, objects or arrays created **before** the render (module variables, props, state objects);
- DOM access, `fetch`, timers, subscriptions, logging to analytics;
- reading values that change on every call (`Date.now()`, `Math.random()`) when they affect the output.

**Local mutation is fine.** An array created inside the render can be pushed to freely; nobody else can see it.

```jsx
function TeaGathering() {
  const cups = [];
  for (let i = 1; i <= 12; i++) cups.push(<Cup key={i} guest={i} />); // ✅
  return cups;
}
```

Side effects belong in event handlers first; only if no event fits, in `useEffect`.

## Props and state are immutable snapshots

Mutating props or state in place breaks both purity and change detection: `memo`, `useMemo` deps and `setState` bailouts compare with `Object.is`, so a mutated object looks unchanged.

```jsx
items.push(newItem);            // ❌
setItems(items);                // same reference → React may bail out
setItems([...items, newItem]);  // ✅
```

## What StrictMode does in development

`<StrictMode>` enables extra checks that run only in development:

| Check | What it reveals |
|---|---|
| Components and initializers called twice (`useState`/`useMemo`/`useReducer` callbacks, updater functions) | Impure rendering |
| Effects run setup → cleanup → setup on mount | Missing or incomplete cleanup |
| Ref callbacks run, cleaned up and run again on mount (React 19) | Missing ref cleanup |
| Warnings for deprecated APIs | Legacy code |

The double call is not a bug and does not happen in production. React discards the result of one of the calls; if the component is pure, the two results are identical and nothing visible changes. In the console React dims logs from the second call.

```jsx
function Counter() {
  console.log('render');        // printed twice in development under StrictMode
  const [n] = useState(() => expensiveInit()); // initializer also called twice
  return <p>{n}</p>;
}
```

The effect double run simulates a component unmounting and remounting immediately — the same thing that happens with Activity / offscreen features that preserve state while hiding UI. A correct effect gives the same final state after setup → cleanup → setup as after a single setup.

## Interview questions

- What does "a component must be pure" mean, and why does React rely on it?
- Is it allowed to mutate an array inside a component's render?
- Why does StrictMode call components twice, and does it happen in production?
- What does the mount → unmount → mount effect cycle in StrictMode check?
- Why does mutating state in place break `memo` and `setState`?
