## Ref as a prop

Function components now receive `ref` as a regular prop, so `forwardRef` is no longer needed for new code:

```jsx
function TextInput({ label, ref }) {
  return <label>{label}<input ref={ref} /></label>;
}
```

A codemod migrates `forwardRef` usages, and `forwardRef` is planned for deprecation in a future version. Class components still receive the instance through `ref`.

## Cleanup functions for ref callbacks

A ref callback can return a cleanup function. React calls it when the element is removed or the callback changes, instead of calling the callback with `null`:

```jsx
<input ref={(node) => {
  node.focus();
  return () => console.log('detached');
}} />
```

Because of this, an arrow function that implicitly returns a value (`ref={(n) => (instance = n)}`) is now rejected by TypeScript types — use a block body.

## Context as a provider

`<ThemeContext value="dark">` renders a provider directly; `<ThemeContext.Provider>` still works and will be deprecated later.

## Document metadata, stylesheets and scripts

`<title>`, `<meta>` and `<link>` rendered anywhere in the tree are **hoisted into `<head>`** automatically, including during streaming SSR. Stylesheets with `precedence` are deduplicated and ordered, and React waits for them before revealing a Suspense boundary that depends on them. `<script async>` is deduplicated as well.

```jsx
function BlogPost({ post }) {
  return (
    <article>
      <title>{post.title}</title>
      <meta name="author" content={post.author} />
      <link rel="stylesheet" href="/post.css" precedence="default" />
      <h1>{post.title}</h1>
    </article>
  );
}
```

## Resource preloading APIs

`react-dom` exports `prefetchDNS`, `preconnect`, `preload` and `preinit` to tell the browser about resources early. On the server they emit tags into `<head>`; on the client they insert them once.

## Removed and deprecated APIs

| Removed in 19 | Replacement |
|---|---|
| `propTypes` and `defaultProps` on function components | TypeScript; default parameter values |
| String refs (`ref="input"`) | Ref objects or callbacks |
| Legacy context (`contextTypes`, `getChildContext`) | `createContext` |
| `ReactDOM.render`, `ReactDOM.hydrate` | `createRoot`, `hydrateRoot` |
| `unmountComponentAtNode`, `findDOMNode` | `root.unmount()`, refs |
| `react-dom/test-utils` (except `act`) | `act` from `react`, Testing Library |

`element.ref` access is deprecated (ref is now a prop), and `react-test-renderer` is deprecated.

## Errors and hydration

- Errors caught by an error boundary are no longer re-thrown, so they are logged once; new root options `onCaughtError`, `onUncaughtError`, `onRecoverableError` let you report them centrally.
- Hydration mismatches are reported as a single error with a diff of the server and client output instead of many warnings.
- Unexpected tags inserted by browser extensions or third-party scripts into `<head>` and `<body>` are skipped during hydration instead of causing mismatches.

## Other notable changes

- Full support for custom elements: properties are set as properties when the element defines them, both on the client and during SSR.
- `useDeferredValue` accepts an `initialValue`.
- Server Components and Server Actions (`"use server"`) are stable for frameworks that implement them; their bundler APIs are not semver-stable yet.

## Interview questions

- How do you pass a ref to a function component in React 19?
- What changed about ref callbacks, and why can an implicit-return arrow function now be a type error?
- Which APIs were removed in React 19, and what replaces them?
- What happens to a `<title>` rendered deep in the component tree?
- How did hydration error reporting change?
