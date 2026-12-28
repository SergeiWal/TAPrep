## Command

Command turns a request into a **stand-alone object** that contains everything about it: what to do, on what, with which arguments. Because the request is now data, you can queue it, log it, send it over the network, replay it — and **undo** it.

Classic participants: the **Invoker** (a button, a menu item, a keyboard shortcut) triggers a **Command**; the **Command** interface has `execute()` (and often `undo()`); **Concrete Commands** call the **Receiver** (the object that does the real work); the **Client** wires them together.

```ts
interface Command { execute(): void; undo(): void; }

class AddItem implements Command {
  constructor(private cart: Cart, private item: Item) {}
  execute() { this.cart.add(this.item); }
  undo() { this.cart.remove(this.item.id); }
}

class History {
  private done: Command[] = [];
  private undone: Command[] = [];
  run(c: Command) { c.execute(); this.done.push(c); this.undone = []; }  // new action clears redo
  undo() { const c = this.done.pop(); if (c) { c.undo(); this.undone.push(c); } }
  redo() { const c = this.undone.pop(); if (c) { c.execute(); this.done.push(c); } }
}
```

## Command in JavaScript

A command can be a plain object with two functions, or even a closure:

```js
const increment = (by) => ({
  execute: (value) => value + by,
  undo: (value) => value - by,
});
```

On the frontend, **Redux actions are commands as data**: `{ type: 'cart/add', payload: item }` describes a request; the reducer is the receiver. Because actions are serialisable you get logging, time-travel debugging (Redux DevTools replays them) and sync across tabs. The same idea appears in editor command registries (VS Code commands, ProseMirror/TipTap transactions), keyboard shortcut maps, and offline queues that store mutations and replay them when the network returns.

## Memento

Memento lets you save and restore the previous state of an object **without revealing its internals**. The **Originator** creates a snapshot of its own state and can restore from one; the **Memento** is an opaque value object; the **Caretaker** (a history manager) stores mementos but never looks inside.

```js
function createEditor() {
  let text = '';
  let cursor = 0;
  return {
    type(chunk) { text = text.slice(0, cursor) + chunk + text.slice(cursor); cursor += chunk.length; },
    getText: () => text,
    save: () => Object.freeze({ text, cursor }),          // memento: an immutable snapshot
    restore(snapshot) { text = snapshot.text; cursor = snapshot.cursor; },
  };
}
```

With **immutable state**, mementos are almost free: every Redux state *is* a snapshot, and keeping the last N states gives undo. Structural sharing keeps memory low because unchanged branches are shared between snapshots. Form drafts saved to `localStorage` are mementos too.

## Two ways to undo

| | Inverse commands (Command) | Snapshots (Memento) |
|---|---|---|
| Stores | the operations and how to reverse them | full (or shared) copies of state |
| Memory | small | larger, unless state is immutable with structural sharing |
| Effort | every command needs a correct `undo` | trivial: restore the previous snapshot |
| Risk | an `undo` that is not an exact inverse corrupts state | large states, non-serialisable data |
| Examples | text editors, design tools, collaborative OT | Redux undo (`redux-undo`), form drafts |

Real editors often combine them: commands for fine-grained operations and periodic snapshots as checkpoints.

## Interview questions

- What advantages do you get from representing a request as an object?
- Implement undo/redo with two stacks. Why does a new command clear the redo stack?
- How does Memento preserve encapsulation, and who is the caretaker?
- Compare undo via inverse commands and via snapshots.
