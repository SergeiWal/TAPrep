## Patterns that look like solutions

An anti-pattern is a common response to a recurring problem that seems reasonable but produces more bad consequences than good ones. The term comes from Andrew Koenig (1995) and the book *AntiPatterns* (Brown et al., 1998). Unlike a smell, an anti-pattern is a whole *solution shape* — usually one that someone chose on purpose.

## General anti-patterns

| Anti-pattern | What it looks like | Fix |
|---|---|---|
| **God object** | one `AppStore`, `utils.ts` or `<Page>` that knows and does everything | split by responsibility (SRP), feature folders |
| **Spaghetti code** | control flow jumps through callbacks, globals and events with no structure | explicit data flow, small functions, state machines |
| **Golden hammer** | "we use Redux for everything", including a tooltip's open state | choose the tool by the problem: local state, URL, server cache |
| **Premature optimization** | `useMemo` on every value, hand-rolled virtualization for 20 rows | measure first (React Profiler, Performance panel) |
| **Cargo cult programming** | copying patterns (`useCallback` everywhere, Clean Architecture folders in a landing page) without understanding why | learn the reason a practice exists |
| **Copy-paste programming** | the same validation pasted into five forms, with bugs fixed in two | extract the shared knowledge (DRY) |
| **Magic numbers and strings** | `setTimeout(fn, 86400000)`, `if (status === 3)` | named constants, enums or union types |
| **Lava flow** | dead code nobody dares to delete because nobody knows what it does | tests, then delete; version control remembers |
| **Boat anchor** | a library or abstraction kept "in case we need it" | remove (YAGNI) |
| **Poltergeist** | short-lived objects that only pass calls along | inline them |

## Frontend-specific anti-patterns

**Prop drilling.** Passing a value through five layers of components that do not use it. Each middle component becomes coupled to data it does not need. Fixes: component composition (pass the rendered child instead of its data), context for truly global values, a store with selectors.

**Boolean flag parameters.** `<Button primary small outline danger />` or `fetchUsers(true, false)`. Each flag doubles the number of states, many of them invalid (`primary` and `danger` together?), and call sites are unreadable. Fix: a single `variant: 'primary' | 'danger' | 'ghost'` prop, separate functions, or an options object.

```ts
// anti-pattern
render(user, true, false, true);
// better
render(user, { compact: true, withAvatar: false, editable: true });
```

**Derived state stored in state.** Copying props into `useState` and syncing with `useEffect` creates two sources of truth that drift. Compute it during render (memoize if expensive).

**Global mutable state.** A module-level object mutated from anywhere: impossible to track who changed what, tests leak into each other, and in SSR one user's data leaks into another's request.

**`useEffect` as an event handler.** Setting a flag in an event and reacting to it in an effect (`useEffect(() => { if (submitted) send() }, [submitted])`) — just call `send()` in the handler.

## Recognising them

Ask three questions about a suspicious design: *What does a typical change cost here? Who else breaks when it changes? Could a newcomer explain why it is built this way?* If the honest answers are "a lot", "many modules" and "no", you are likely looking at an anti-pattern — and the refactorings from the code smells catalogue are the way out, one small step at a time.

## Interview questions

- What distinguishes an anti-pattern from a code smell?
- What is prop drilling, and what are three ways to fix it?
- Why are boolean flag parameters a problem, and what replaces them?
- Give an example of premature optimization in React and how to decide when to optimize.
