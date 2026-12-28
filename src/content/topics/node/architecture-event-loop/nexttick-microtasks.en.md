## Two queues outside the phases

Besides the queues of the event-loop phases, Node has two more queues that belong to no phase:

- **the `process.nextTick` queue**, owned by Node;
- **the microtask queue**, owned by V8: promise reactions (`then`, `catch`, `finally`, continuations after `await`) and `queueMicrotask` go there.

Both queues are drained **after every callback** the event loop runs, and after the synchronous code of the main script finishes. Node first runs the whole `nextTick` queue, then V8 runs the whole microtask queue. If microtasks added new `nextTick` callbacks, the cycle repeats until both queues are empty. Only then does the event loop move on to the next callback or phase.

```js
// a CommonJS script
console.log('sync');
setTimeout(() => console.log('timeout'), 0);
setImmediate(() => console.log('immediate'));
Promise.resolve().then(() => console.log('promise'));
process.nextTick(() => console.log('nextTick'));
// sync, nextTick, promise, then timeout and immediate in an undetermined order
```

## Order within a drain

The details that output-order puzzles check:

- a `nextTick` added from inside a `nextTick` runs in the same pass, before any promises;
- a microtask added from a microtask runs in the same pass, before new `nextTick` callbacks;
- a `nextTick` added from a microtask runs after the whole microtask queue is empty.

```js
Promise.resolve().then(() => {
  console.log('p1');
  process.nextTick(() => console.log('t2'));
  Promise.resolve().then(() => console.log('p2'));
});
process.nextTick(() => console.log('t1'));
// t1, p1, p2, t2
```

Since Node 11 the queues are drained after **every** timer and every `setImmediate`, not after the whole phase. Node therefore behaves like the browser here:

```js
setTimeout(() => { console.log('T1'); Promise.resolve().then(() => console.log('P1')); }, 0);
setTimeout(() => { console.log('T2'); Promise.resolve().then(() => console.log('P2')); }, 0);
// T1, P1, T2, P2
```

## A caveat about ES modules

The "`nextTick` before promises" order is guaranteed for CommonJS. The top level of an ES module runs as part of the asynchronous loading of the module graph, that is, already inside microtask processing. So in an `.mjs` file the example above prints `promise` before `nextTick`. Ordering puzzles usually assume a CommonJS script; if an interviewer does not say which, ask.

## process.nextTick versus setImmediate

The names are swapped for historical reasons: `nextTick` fires **immediately**, right after the current operation, while `setImmediate` fires on the **next** loop iteration, in the check phase. The Node docs recommend `setImmediate` by default because its behaviour is easier to reason about.

| | `process.nextTick` | promise microtask | `setImmediate` | `setTimeout(fn, 0)` |
|---|---|---|---|---|
| When | Right after the current operation | Right after the `nextTick` queue | check phase | timers phase, no earlier than 1 ms |
| Owner | Node | V8 | libuv | libuv |
| Can starve I/O | Yes | Yes | No | No |

## Starvation

The event loop does not move to the next phase until the `nextTick` and microtask queues are empty. A recursive `nextTick` or an endless promise chain never lets them empty, and I/O starves:

```js
function loop() { process.nextTick(loop); }
loop();
setTimeout(() => console.log('never'), 0); // never runs
```

With `setImmediate` such recursion is safe: the new callback lands on the next iteration, and between them the loop handles I/O and timers.

## Why nextTick exists at all

1. **Consistent APIs.** A function that takes a callback should always call it asynchronously, even when the result is ready at once, for example on an argument validation error. Otherwise the calling code behaves differently depending on the branch.
2. **An event after the constructor.** An object that emits an event right in its constructor gives a listener no chance to subscribe. `process.nextTick(() => this.emit('ready'))` defers the event until the synchronous subscription code has run.

```js
class Connection extends EventEmitter {
  constructor() {
    super();
    process.nextTick(() => this.emit('ready'));
  }
}
const c = new Connection();
c.on('ready', () => console.log('ready')); // the listener is in time
```

## Interview questions

- In what order do synchronous code, `nextTick`, promises, `setTimeout(…, 0)` and `setImmediate` run?
- How does the `nextTick` queue differ from the microtask queue, and who owns each?
- Why does a recursive `process.nextTick` block I/O while a recursive `setImmediate` does not?
- How did microtask behaviour between timers change in Node 11?
- Why can the order of `nextTick` and promises in an ES module differ from CommonJS?
