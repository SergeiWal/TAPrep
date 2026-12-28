## The problem

A UI element behaves differently depending on its state: a request is `idle`, `loading`, `success` or `error`; a checkout wizard is on step 1, 2 or 3; a media player is playing, paused or buffering. Encoding this with booleans (`isLoading`, `isError`, `hasData`) allows **impossible states** (`isLoading && isError`) and spreads `if` checks across every handler.

## Classic OOP shape: the State pattern

State lets an object alter its behaviour when its internal state changes; it appears as if the object changed its class. The **Context** holds a reference to a current **State** object and delegates state-specific work to it. Each **Concrete State** implements the behaviour for that state and decides transitions by replacing the context's state.

```ts
interface PlayerState { play(p: Player): void; pause(p: Player): void; label: string; }

const Paused: PlayerState = {
  label: 'paused',
  play: (p) => p.setState(Playing),
  pause: () => {},                          // ignored in this state
};
const Playing: PlayerState = {
  label: 'playing',
  play: () => {},
  pause: (p) => p.setState(Paused),
};

class Player {
  private state: PlayerState = Paused;
  setState(s: PlayerState) { this.state = s; }
  play() { this.state.play(this); }
  pause() { this.state.pause(this); }
}
```

Each state's rules live in one place, and adding a state does not touch the others' `if`s. Refactoring.guru compares it to Strategy: the structure is similar, but states know about each other and trigger transitions, while strategies are independent.

## Finite state machines: the functional form

A finite state machine (FSM) is a set of states, a set of events, and a **transition table** `state × event → next state`. In JavaScript the table is data, and a transition is a pure function — exactly the shape of a reducer:

```js
const machine = {
  idle:    { FETCH: 'loading' },
  loading: { RESOLVE: 'success', REJECT: 'error', CANCEL: 'idle' },
  success: { FETCH: 'loading' },
  error:   { RETRY: 'loading' },
};

function transition(state, event) {
  return machine[state]?.[event.type] ?? state;   // unknown events are ignored
}

transition('idle', { type: 'FETCH' });      // 'loading'
transition('idle', { type: 'RESOLVE' });    // 'idle' — impossible transition ignored
```

Because the machine is explicit, you can draw it, test every transition, and be sure a stale `RESOLVE` arriving after `CANCEL` does nothing.

## Making impossible states unrepresentable

Combine the state with its data in a TypeScript **discriminated union**:

```ts
type RequestState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: string };

function render(s: RequestState<User[]>) {
  switch (s.status) {
    case 'success': return s.data.length;    // `data` exists only here
    case 'error': return s.error;
    default: return null;
  }
}
```

No combination of booleans can express "loading with an error". React Query's `status`, RTK Query and Apollo all expose a status field for this reason.

## Tools and comparison

| Approach | When |
|---|---|
| Boolean flags | two states at most |
| Discriminated union + reducer | most UI states, no library needed |
| Transition table / FSM | many events, guards against invalid transitions |
| XState (statecharts) | nested/parallel states, delays, visualisation |
| OOP State objects | behaviour per state is rich and polymorphic |

Statecharts (David Harel) extend FSMs with hierarchy and parallel regions; XState implements them and can visualise the machine.

## Interview questions

- What problem do boolean flags create for UI state, and how does a status union fix it?
- How does the State pattern differ from Strategy?
- Write a transition function for a fetch state machine that ignores invalid events.
- What do statecharts add to plain finite state machines?
