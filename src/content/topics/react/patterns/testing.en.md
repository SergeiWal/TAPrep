## What to test

Tests should give confidence that the app works for users, and survive refactoring. React Testing Library (RTL) is built on one principle: *the more your tests resemble the way your software is used, the more confidence they can give you*. Test behaviour through the rendered output and user interactions, not component internals (state values, hook calls, instance methods, CSS class names).

```jsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

test('adds a todo', async () => {
  const user = userEvent.setup();
  render(<TodoApp />);
  await user.type(screen.getByRole('textbox', { name: /new todo/i }), 'Buy milk');
  await user.click(screen.getByRole('button', { name: /add/i }));
  expect(screen.getByRole('listitem')).toHaveTextContent('Buy milk');
});
```

## Queries and their priority

| Priority | Query | Why |
|---|---|---|
| 1 | `getByRole` (with `name`) | Matches how assistive technology sees the page; checks accessibility for free |
| 2 | `getByLabelText`, `getByPlaceholderText`, `getByText`, `getByDisplayValue` | What users see and read |
| 3 | `getByAltText`, `getByTitle` | Semantic attributes |
| Last resort | `getByTestId` | Invisible to users; use when nothing else fits |

Query variants:

- `getBy…` — exactly one match, throws otherwise; for elements that must be there;
- `queryBy…` — returns `null` when absent; for asserting that something is **not** rendered;
- `findBy…` — returns a promise and retries until the element appears (default timeout 1000 ms); for async UI;
- `…AllBy…` — arrays.

## user-event versus fireEvent

`fireEvent.click(el)` dispatches a single DOM event. `user-event` simulates real interaction: `user.type` focuses, fires keydown/keypress/input/keyup for each character, respects disabled and read-only states. Prefer `user-event` and `await` its calls.

## act and async updates

React batches updates and runs effects asynchronously. `act()` makes sure all updates, effects and microtasks scheduled inside it are flushed before assertions. RTL's `render`, user-event and `findBy`/`waitFor` already wrap work in `act`, so manual `act` is rarely needed. An "update not wrapped in act" warning usually means a state update happened after the test stopped waiting — await the UI change with `findBy` or `waitFor`.

In React 19 `act` is imported from `react` (`react-dom/test-utils` was removed).

## Testing hooks

Test a custom hook through a component that uses it, or with `renderHook`:

```jsx
import { renderHook, act } from '@testing-library/react';

const { result } = renderHook(() => useCounter(0));
act(() => result.current.increment());
expect(result.current.count).toBe(1);
```

## Mocking the network

Mock at the network boundary rather than mocking modules: Mock Service Worker (MSW) intercepts `fetch` and returns fixtures, so the component, the data layer and error handling run for real.

## Levels of tests

| Level | Tool | Checks |
|---|---|---|
| Unit | Jest/Vitest | Pure functions, reducers, selectors |
| Component/integration | RTL + Jest/Vitest (jsdom) | Components with their children, user flows inside a screen |
| End-to-end | Playwright, Cypress | The real app in a real browser |

Snapshot tests of whole components are brittle and rarely catch real bugs; keep them for small, stable outputs.

## Interview questions

- Why does Testing Library recommend `getByRole` first?
- When do you use `getBy`, `queryBy` and `findBy`?
- What is the difference between `fireEvent` and `user-event`?
- What does `act` do, and what does the "not wrapped in act" warning mean?
- How do you test a custom hook and code that fetches data?
