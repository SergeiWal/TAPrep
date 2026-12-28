## One thread, many waits

JavaScript runs your code on a single thread: one call stack, one piece of code executing at a time. Yet a page handles clicks, timers and network responses "at the same time". The trick is that waiting does not happen on the stack. Timers, I/O and rendering are handled by the host (the browser or Node.js), which puts callbacks into **queues** when they are ready. The **event loop** takes work from those queues and runs it when the stack is empty.

## Run to completion

Once a task starts, it runs until the stack is empty. Nothing can interrupt it — no timer callback, no click handler. That gives a strong guarantee (no data races inside JavaScript code) and a cost: a long synchronous loop freezes the page, because rendering and input wait too.

```js
setTimeout(() => console.log('timer'), 0);
const start = Date.now();
while (Date.now() - start < 1000) {} // blocks for a second
console.log('loop done');            // printed first; the timer waits
```

## Tasks and microtasks

There are two kinds of queues that matter for ordering:

| | Tasks (macrotasks) | Microtasks |
|---|---|---|
| Sources | `setTimeout`, `setInterval`, I/O, UI events, `MessageChannel` | promise reactions (`then`/`catch`/`finally`, code after `await`), `queueMicrotask`, `MutationObserver` |
| Processed | one task per loop iteration | **all** of them, after every task (and after every callback), until the queue is empty |
| Can starve rendering | no, rendering can happen between tasks | yes, if microtasks keep scheduling more microtasks |

One iteration of the loop, simplified:

1. Take the oldest task from a task queue and run it to completion.
2. Run microtasks until the microtask queue is empty, including microtasks added while draining.
3. If it is time to render, run `requestAnimationFrame` callbacks, recalculate style and layout, paint.
4. Repeat.

## Predicting output order

```js
console.log('1 sync');
setTimeout(() => console.log('5 timeout'), 0);
Promise.resolve().then(() => console.log('3 microtask'));
queueMicrotask(() => console.log('4 microtask'));
console.log('2 sync');
```

Output: `1 sync`, `2 sync`, `3 microtask`, `4 microtask`, `5 timeout`. The script itself is a task; when it finishes, the microtask queue is drained in FIFO order, and only then can the loop pick the timer task.

A microtask scheduled from a microtask still runs before the next task:

```js
setTimeout(() => console.log('timeout'));
Promise.resolve()
  .then(() => console.log('a'))
  .then(() => console.log('b'));
// a, b, timeout
```

A promise executor runs **synchronously** inside `new Promise(...)`; only the reactions are asynchronous:

```js
new Promise((resolve) => {
  console.log('executor');
  resolve();
}).then(() => console.log('then'));
console.log('after');
// executor, after, then
```

## Timers are a minimum, not a promise

`setTimeout(fn, 100)` means "queue `fn` as a task no sooner than 100 ms from now". If the stack is busy or other tasks are ahead, it runs later. Browsers also clamp nested timers (after several levels of nesting the minimum becomes about 4 ms) and throttle timers in background tabs. Never rely on exact timer precision; for animation use `requestAnimationFrame`.

## Keeping the page responsive

- Split long work into chunks and yield between them with `setTimeout`, `scheduler.postTask` or `scheduler.yield` where available, so the browser can render and handle input.
- Move heavy computation to a **Web Worker**, which has its own thread and its own event loop.
- Avoid infinite microtask chains: a `then` that always schedules another `then` blocks rendering as surely as a `while` loop.

## Interview questions

- What is the event loop and why does JavaScript need it with a single thread?
- What is the difference between tasks and microtasks? Give examples of each.
- What order does `setTimeout(…, 0)`, `Promise.resolve().then(…)` and synchronous code print in?
- Does a promise executor run synchronously or asynchronously?
- Why does `setTimeout(fn, 0)` not run immediately, and how can microtasks block rendering?
