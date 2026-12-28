## Showing the result before the server answers

Many interactions almost always succeed: liking a post, sending a message, toggling a checkbox. Waiting for the server before updating the UI makes them feel slow. An **optimistic update** shows the expected result immediately and reconciles with the real result later. `useOptimistic` builds this into React's Actions.

```jsx
const [optimisticState, addOptimistic] = useOptimistic(state, updateFn?);
```

- `state` — the real ("base") value, usually from props or `useState`;
- `updateFn(currentState, optimisticValue)` — a pure reducer that merges an optimistic value into the state; without it, the optimistic value replaces the state;
- `optimisticState` — equals `state` when no action is pending, otherwise `state` with all pending optimistic values applied;
- `addOptimistic(value)` — call it **inside an Action** (a transition or a form action).

## A messages example

```jsx
function Thread({ messages, sendMessage }) {
  const [optimisticMessages, addOptimisticMessage] = useOptimistic(
    messages,
    (current, text) => [...current, { text, sending: true }],
  );

  async function formAction(formData) {
    const text = formData.get('message');
    addOptimisticMessage(text);
    await sendMessage(text);   // the parent updates `messages` when the server confirms
  }

  return (
    <>
      {optimisticMessages.map((m, i) => (
        <p key={i}>{m.text}{m.sending && <small> (sending…)</small>}</p>
      ))}
      <form action={formAction}>
        <input name="message" />
      </form>
    </>
  );
}
```

## The lifecycle of an optimistic value

1. The action starts; `addOptimistic(text)` adds a pending optimistic update.
2. React renders immediately (urgently) with `updateFn(state, text)`.
3. The action awaits the server. The base `state` may change meanwhile; React re-applies pending optimistic updates on top of the new base.
4. When the action (the transition) finishes, React drops the optimistic updates and renders `state` as it is now.

If the server call fails, there is nothing to undo by hand: when the transition ends, the optimistic value disappears and the UI shows the real state again. Show the error separately (for example, with `useActionState` or an error boundary).

If the parent does not update the base `state` when the action succeeds, the optimistic item will **vanish** at the end of the action — a common bug. The real state must be updated inside the same transition (for example, `setMessages` after `await`, wrapped in `startTransition`, or a refetched prop).

## Rules

- Call `addOptimistic` inside a transition or an action; calling it outside logs a warning, and the update is shown and immediately reverted.
- `updateFn` must be pure; React may call it several times while re-basing.
- Keys for optimistic items should be stable, so the confirmed item replaces the optimistic one without remounting — generate a client id and send it to the server.

| | Manual optimistic state | `useOptimistic` |
|---|---|---|
| Revert on failure | Manual rollback | Automatic when the action ends |
| Interaction with pending state | Manual flags | Tied to the transition |
| Concurrent base changes | Easy to overwrite | Re-applied on the new base |

## Interview questions

- What does `useOptimistic` return when no action is pending?
- Where must `addOptimistic` be called?
- What happens to the optimistic value when the action fails?
- Why can an optimistic item disappear after a successful action?
- What is the purpose of the `updateFn` reducer?
