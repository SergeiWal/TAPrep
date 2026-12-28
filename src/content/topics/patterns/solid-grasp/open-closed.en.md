## The principle

The Open/Closed Principle (OCP), formulated by Bertrand Meyer and popularised by Robert C. Martin: **software entities should be open for extension but closed for modification**. Adding a new behaviour should mean adding new code, not editing code that already works and is already tested.

In Meyer's original version extension meant inheritance. In modern JavaScript it usually means one of three things: passing a function, registering a handler in a map, or rendering into a slot.

## A violation: the growing switch

```js
function renderField(field) {
  switch (field.type) {
    case 'text': return <input type="text" {...field.props} />;
    case 'number': return <input type="number" {...field.props} />;
    case 'date': return <DatePicker {...field.props} />;
    // every new field type edits this function
    default: throw new Error(`Unknown field ${field.type}`);
  }
}
```

Every new field type modifies a shared function that many forms depend on. Two teams adding types at the same time get merge conflicts, and one mistake breaks all forms. The same switch usually appears in several places (validation, serialisation), which is the "Switch Statements" smell.

## Extension through a registry

```js
const fieldRenderers = new Map();

export const registerField = (type, render) => fieldRenderers.set(type, render);

export function renderField(field) {
  const render = fieldRenderers.get(field.type);
  if (!render) throw new Error(`Unknown field ${field.type}`);
  return render(field.props);
}

// a new feature extends the form without editing it
registerField('phone', (props) => <PhoneInput {...props} />);
```

`renderField` is now closed: it never changes. The set of behaviours is open: anyone can register a new one.

## Other OCP tools on the frontend

| Tool | Example |
|---|---|
| Function parameter (Strategy) | `sortBy(list, compareFn)`, `useQuery({ select })` |
| Registry / plugin map | form field registry, Redux reducers map, ESLint rules |
| Composition slots | `children`, `renderItem`, `<Layout header={...} />` |
| Middleware / interceptors | Redux middleware, axios interceptors |
| Configuration data | a table of discount rules loaded from the backend |

The common idea is the same: identify the **point of variation** and give it a stable interface. Code that depends on that interface does not change when a new variant appears.

## Limits

No code is closed against every change. OCP is a bet on which axis will vary. If you build a plugin system for something that changes once a year, you pay with indirection and harder navigation for nothing (YAGNI). A practical rule: the first time you write the `switch`; the second or third time the same kind of change arrives, introduce the extension point.

OCP pairs with the Liskov principle: extensions are only safe if every new variant honours the contract the closed code expects.

## Interview questions

- What does "closed for modification" mean in practice for a React component library?
- Show how to replace a `switch` on a type with an extension point.
- Which frontend mechanisms are extension points (slots, render props, middleware, registries)?
- When is introducing an extension point premature?
