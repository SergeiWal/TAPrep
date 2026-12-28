## What the compiler does

React Compiler is a build-time tool (a Babel plugin, with integrations for other toolchains) that automatically memoizes components and hooks. Version 1.0 was released in October 2025. It analyses each component's data flow and rewrites it so that values, callbacks and JSX are recomputed only when the inputs they depend on change. It works with React 19 directly and with React 17/18 through the `react-compiler-runtime` package.

Conceptually it turns this:

```jsx
function TodoList({ todos, tab }) {
  const visible = filterTodos(todos, tab);
  return <List items={visible} onSelect={(id) => select(id)} />;
}
```

into code that caches each piece in a per-component cache array (`useMemoCache`, imported as `c` from `react/compiler-runtime`):

```js
function TodoList({ todos, tab }) {
  const $ = _c(4);
  let visible;
  if ($[0] !== todos || $[1] !== tab) {
    visible = filterTodos(todos, tab);
    $[0] = todos; $[1] = tab; $[2] = visible;
  } else {
    visible = $[2];
  }
  // … the same for the callback and the <List> element
}
```

The output is illustrative; the real code is more granular. Because the JSX element itself is cached, a child receives the **same element object** and React bails out of re-rendering it — the same effect as `memo`, without writing `memo`.

## What it can memoize that hand-written code cannot

- values computed **after an early return** or inside conditions, where hooks are not allowed;
- fine-grained pieces of JSX, not just whole components;
- every callback and object passed as a prop or put into a context value, consistently.

## The rules it relies on

The compiler assumes code follows the **Rules of React**:

| Rule | Why the compiler needs it |
|---|---|
| Components and hooks are pure | It may reuse results instead of calling code again |
| Props and state are not mutated | It compares inputs by reference |
| Values passed to hooks/JSX are not mutated afterwards | A cached value must not change behind its back |
| Hooks are called unconditionally at the top level | Static analysis of hook order |

When it detects code it cannot prove safe (for example, mutating a prop, reading a ref during render), it **skips that component** and leaves it unoptimised rather than miscompiling it. The ESLint rules shipped in `eslint-plugin-react-hooks` (the compiler-powered rules are part of its recommended preset) report these violations in the editor.

## Directives and adoption

- `"use no memo"` at the top of a function opts that component or hook out — an escape hatch while you fix a problem.
- `"use memo"` opts a function in when the compiler runs in an annotation (opt-in) mode.
- The compiler can be enabled for a directory first and expanded gradually.

## What happens to useMemo and useCallback

Existing `useMemo`/`useCallback` keep working; the compiler respects them. For new code the React team recommends relying on the compiler and keeping manual memoization for cases that need precise control — for example, when a memoized value is an effect dependency and you must guarantee it does not change.

| | Manual memoization | React Compiler |
|---|---|---|
| Effort | Every value by hand | Automatic |
| Granularity | Whole values/components | Individual expressions and JSX |
| Risk of mistakes | Missing deps, stale closures | Bails out on rule violations |
| Works after early return | No | Yes |

## Interview questions

- What does React Compiler do, and at what stage does it run?
- Which Rules of React does the compiler depend on, and what does it do when code breaks them?
- How can the compiler make `memo` unnecessary?
- What is `"use no memo"` for?
- Should you remove existing `useMemo` and `useCallback` after enabling the compiler?
