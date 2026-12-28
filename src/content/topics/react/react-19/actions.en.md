## Actions: async transitions with built-in state

React 19 (stable since December 2024) calls a function that performs a data mutation inside a transition an **Action**. Because transitions now accept async functions, React can track the whole request:

- the pending state starts when the action starts and ends when it settles;
- errors thrown by the action reach the nearest error boundary;
- optimistic updates (`useOptimistic`) are shown during the action and reverted automatically;
- forms submit actions natively.

Before React 19 the same flow needed manual `isPending`, `error` and race handling:

```jsx
// before
const [isPending, setIsPending] = useState(false);
async function handleSubmit() {
  setIsPending(true);
  const error = await updateName(name);
  setIsPending(false);
  if (error) setError(error);
}

// React 19
const [isPending, startTransition] = useTransition();
function handleSubmit() {
  startTransition(async () => {
    const error = await updateName(name);
    if (error) setError(error);
  });
}
```

## Forms accept functions

`<form action={fn}>`, `<button formAction={fn}>` and `<input type="submit" formAction={fn}>` accept a function. On submit React calls it in a transition with the form's `FormData`. After a successful action React **resets uncontrolled fields** automatically; `requestFormReset(form)` from `react-dom` resets a form manually.

```jsx
function AddToCart({ productId }) {
  async function addToCart(formData) {
    await api.add(productId, Number(formData.get('qty')));
  }
  return (
    <form action={addToCart}>
      <input name="qty" defaultValue="1" />
      <button type="submit">Add</button>
    </form>
  );
}
```

## useActionState

`useActionState` wraps an action and keeps its last result as state:

```jsx
const [state, formAction, isPending] = useActionState(action, initialState, permalink?);
```

- `action(previousState, payload)` receives the previous state (initially `initialState`) and the payload (`FormData` when used as a form action) and returns the next state, possibly asynchronously;
- `formAction` is what you pass to `<form action>` or call inside a transition;
- `isPending` is `true` while any queued call is running.

```jsx
function ChangeName() {
  const [error, submitAction, isPending] = useActionState(async (prev, formData) => {
    const error = await updateName(formData.get('name'));
    if (error) return error;
    redirect('/profile');
    return null;
  }, null);

  return (
    <form action={submitAction}>
      <input name="name" />
      <button disabled={isPending}>Save</button>
      {error && <p>{error}</p>}
    </form>
  );
}
```

Calls are **queued and run one after another**: each call receives the state produced by the previous one. This avoids races where a slow first response overwrites a fast second one, at the cost of no parallelism. The optional `permalink` is used with Server Components for progressive enhancement: if the form is submitted before JavaScript loads, the browser navigates to this URL.

## useFormStatus

`useFormStatus()` from `react-dom` reads the status of the **parent** `<form>` as if the form were a context provider, so design-system buttons can show a spinner without props:

```jsx
function SubmitButton() {
  const { pending, data, method, action } = useFormStatus();
  return <button disabled={pending}>{pending ? 'Saving…' : 'Save'}</button>;
}
```

It returns nothing useful when called in the component that renders the `<form>` itself — only descendants see it.

| Tool | Gives | Scope |
|---|---|---|
| `useTransition` with an async function | `isPending` | Any update |
| `useActionState` | Result state, queued calls, `isPending` | One action |
| `useFormStatus` | `pending`, `data`, `method`, `action` | Nearest parent form |

## Interview questions

- What is an Action in React 19, and what does React handle for you?
- What arguments does the action passed to `useActionState` receive?
- How does `useActionState` handle several submissions in a row?
- Why must `useFormStatus` be called in a child of the form?
- What happens to uncontrolled form fields after a successful form action?
