## The principle

The Law of Demeter (LoD), or the principle of least knowledge, comes from the Demeter project at Northeastern University (1987). Informally: **only talk to your immediate friends**. A method `m` of object `o` should only call methods of:

- `o` itself;
- `m`'s parameters;
- objects `m` creates;
- `o`'s direct components (fields).

It should not reach through a friend to a friend's friend. The popular shorthand "use only one dot" is a rough approximation, not the rule.

## The smell: message chains

```js
const theme = props.user.account.settings.appearance.theme;
order.getCustomer().getAddress().getCity().getName();
```

The caller now knows the whole object graph: that a user has an account, that an account has settings, that settings have appearance. Every intermediate structure becomes part of the caller's contract. If the backend moves `appearance` out of `settings`, every chain across the codebase breaks — the **Shotgun Surgery** smell. Refactoring.guru calls this smell **Message Chains** and pairs it with **Hide Delegate** as the fix.

## Fixes on the frontend

**Pass what the component needs, not a path to it (also ISP):**

```jsx
// before: the component digs into the graph
<ThemeToggle user={user} />
// after: it receives the fact it uses
<ThemeToggle theme={user.account.settings.appearance.theme} onChange={setTheme} />
```

**Selectors encapsulate the shape of the store:**

```js
// one place knows the path
export const selectTheme = (state) => state.user.account.settings.appearance.theme;

// components depend on the question, not the structure
const theme = useSelector(selectTheme);
```

When the store is restructured, only the selector changes.

**Hide Delegate: ask the friend to do it.**

```js
// before
if (cart.getItems().filter((i) => i.inStock).length === cart.getItems().length) { ... }
// after: the cart answers its own question (Information Expert)
if (cart.isFullyInStock()) { ... }
```

This is the "Tell, don't ask" idea: instead of pulling data out of objects to make decisions, tell the object what you need.

## When chains are fine

| Situation | Why it is not a violation |
|---|---|
| Fluent APIs: `query.where(...).orderBy(...).limit(10)` | every call returns the same kind of object (a friend) |
| Array pipelines: `items.filter(...).map(...)` | the same: each step returns an array |
| Plain data / DTOs: `response.data.items` | no behaviour is hidden; it is a data shape, but still consider a mapper at the boundary |
| Optional chaining on configuration | reading data, not commanding objects |

The law targets **structural coupling to behaviour-rich objects**. Overzealous application creates the **Middle Man** smell: a class with dozens of forwarding methods (`getCustomerCityName()`), which is just as bad. Balance: hide navigation that many callers repeat; allow direct access when only one place needs it.

## Interview questions

- State the Law of Demeter. Why is "one dot" only an approximation?
- What is the Message Chains smell and how do selectors help?
- Why does a fluent API not violate the law?
- What smell appears if you apply the law too aggressively?
