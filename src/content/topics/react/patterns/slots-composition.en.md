## Composition instead of configuration

A component that accepts many flags (`showHeader`, `headerTitle`, `headerIcon`…) grows endlessly. React's answer is **composition**: let the parent pass ready-made pieces of UI.

## children: the default slot

Everything between the opening and closing tags arrives as the `children` prop:

```jsx
function Card({ children }) {
  return <div className="card">{children}</div>;
}

<Card>
  <h2>Title</h2>
  <p>Body</p>
</Card>
```

`children` can be any renderable value: an element, a string, an array, `null` — or a function, which turns it into a render prop.

## Named slots via props

JSX elements are just values, so any prop can carry a piece of UI:

```jsx
function Layout({ header, sidebar, children }) {
  return (
    <div className="layout">
      <header>{header}</header>
      <aside>{sidebar}</aside>
      <main>{children}</main>
    </div>
  );
}

<Layout header={<Logo />} sidebar={<Nav />}>
  <Article />
</Layout>
```

Elements passed this way are created by the parent. When `Layout` re-renders because of its own state, those elements are the same objects as before, so React skips re-rendering them — composition is also a performance tool.

## Comparison with Vue slots

Vue has a dedicated slot syntax; React expresses the same ideas with props:

| Vue | React equivalent |
|---|---|
| Default slot `<slot />` | `children` |
| Named slot `<slot name="header" />` + `<template #header>` | A prop holding JSX: `header={<Logo />}` |
| Fallback content `<slot>Default</slot>` | `{header ?? <DefaultHeader />}` |
| Scoped slot `<slot :item="item" />` + `v-slot="{ item }"` | A render prop: `renderItem={(item) => …}` |

```vue
<!-- Vue -->
<FancyList :items="items">
  <template #item="{ item }">{{ item.name }}</template>
</FancyList>
```

```jsx
// React
<FancyList items={items} renderItem={(item) => item.name} />
```

The scoped slot is the key point: the child passes data back to the parent's template. In React that is exactly a render prop.

## Inspecting children

`Children.map`, `Children.count`, `cloneElement` let a parent iterate over or modify children. They are considered legacy: they break when children are wrapped in fragments or other components, and they couple the parent to the children's structure. Prefer explicit props, context (compound components) or an array of data.

Libraries sometimes implement "slots by type" by scanning children for a marker (`child.type === Card.Header` or a `slot` prop). This works for simple cases but fails with wrappers — explicit props are more robust.

## Layout components and `asChild`

Design systems often accept an `as` prop or an `asChild` flag (Radix's `Slot`) to render behaviour onto a consumer-provided element, merging props and refs. It is composition at the element level: "use my behaviour, your element".

## Interview questions

- How do you implement named slots in React?
- What corresponds to Vue's scoped slots in React?
- Why do elements passed as props not re-render when the receiving component's state changes?
- What are the downsides of `Children.map` and `cloneElement`?
- When would you choose composition over adding configuration props?
