## Urgent and non-urgent updates

Some updates must be reflected immediately: typing, clicking, pressing a key. Others can lag behind without the user noticing: switching a heavy tab, filtering a long list, navigating to a new screen. A **transition** marks an update as non-urgent. React renders it in the background with a transition lane, keeps the current UI interactive, and interrupts the work if an urgent update arrives.

```jsx
function TabContainer() {
  const [isPending, startTransition] = useTransition();
  const [tab, setTab] = useState('about');

  function selectTab(nextTab) {
    startTransition(() => {
      setTab(nextTab); // non-blocking
    });
  }

  return (
    <>
      <TabButtons onSelect={selectTab} pendingTab={isPending ? tab : null} />
      <TabPanel tab={tab} />
    </>
  );
}
```

If the user clicks "Posts" (slow to render) and then immediately "Contact", React abandons the unfinished "Posts" render and renders "Contact". Without a transition, the first click would block the main thread until "Posts" finished.

## useTransition and startTransition

| API | Where | Gives |
|---|---|---|
| `const [isPending, startTransition] = useTransition()` | Inside components | A pending flag for showing progress |
| `startTransition(fn)` from `react` | Anywhere, including outside components (routers, stores) | No pending flag |

The function passed to `startTransition` runs **immediately and synchronously**. React records the state updates scheduled during that call and gives them a transition lane. `isPending` becomes `true` right away (in an urgent render) and turns `false` when the transition commits.

## Async functions in transitions (React 19)

Since React 19, the function may be `async`. Updates after `await` belong to the transition as well, and `isPending` stays `true` until the whole async function settles. Such a function is called an **Action**.

```jsx
startTransition(async () => {
  const error = await updateName(name);
  startTransition(() => {
    if (error) setError(error);
    else redirect('/profile');
  });
});
```

The inner `startTransition` after `await` is needed for now: React cannot yet track the async context across `await`, so updates scheduled after it must be wrapped again to be marked as transitions.

## What transitions change visually

- While a transition renders, React keeps showing the **old UI** instead of a Suspense fallback for content that was already revealed. Navigation does not "flash" a spinner over the page.
- Several transitions in progress are batched; only the final state is committed.

## Limitations

- **Controlled text inputs must not be updated in a transition.** The input value must update synchronously with each keystroke; split the state into an urgent one for the input and a deferred one for the expensive part (see `useDeferredValue`).
- `setTimeout` inside `startTransition` escapes it: the callback runs later, outside the transition scope.
- Transitions do not make rendering faster; they make it interruptible. A component that takes 500 ms still takes 500 ms, it just does not block input.

| Without transition | With transition |
|---|---|
| A slow render blocks clicks and typing | The UI stays responsive |
| Revealed content is replaced by a fallback on suspend | The old content stays visible |
| Each update is committed | Intermediate states can be skipped |

## Interview questions

- What is a transition, and which updates should be transitions?
- Is the function passed to `startTransition` called synchronously?
- What is the difference between `useTransition` and the standalone `startTransition`?
- Why should a controlled input's value not be set inside a transition?
- What happens to an in-progress transition render when the user types?
