## What the event loop is

The event loop is a loop in libuv that lets a single JavaScript thread perform non-blocking I/O. Node runs your script, then enters the loop, and each iteration goes through a fixed sequence of **phases**. Every phase has its own callback queue: on entering a phase the loop runs callbacks from its queue until the queue is empty or a limit is reached, then moves on to the next phase.

```
   ┌───────────────────────────┐
┌─>│           timers          │  setTimeout, setInterval
│  └─────────────┬─────────────┘
│  ┌─────────────┴─────────────┐
│  │     pending callbacks     │  deferred system callbacks
│  └─────────────┬─────────────┘
│  ┌─────────────┴─────────────┐
│  │       idle, prepare       │  libuv internals
│  └─────────────┬─────────────┘
│  ┌─────────────┴─────────────┐
│  │           poll            │  new I/O events
│  └─────────────┬─────────────┘
│  ┌─────────────┴─────────────┐
│  │           check           │  setImmediate
│  └─────────────┬─────────────┘
│  ┌─────────────┴─────────────┐
└──┤      close callbacks      │  socket.on('close')
   └───────────────────────────┘
```

## The phases in order

| Phase | What runs |
|---|---|
| **timers** | `setTimeout` and `setInterval` callbacks whose threshold has passed |
| **pending callbacks** | I/O callbacks deferred to the next iteration, such as some TCP errors like `ECONNREFUSED` |
| **idle, prepare** | Used only inside libuv |
| **poll** | Retrieves new I/O events and runs almost all of their callbacks (a file read finished, data arrived on a socket) |
| **check** | `setImmediate` callbacks |
| **close callbacks** | Close handlers such as `socket.on('close')` after `socket.destroy()` |

Between phases, and more precisely after every single callback, Node drains the `process.nextTick` queue and the promise microtask queue. That is not an event-loop phase but a separate mechanism, covered in the next article.

## The poll phase in detail

Poll is the central phase. In it the loop decides how long it may **block** waiting for OS events:

1. If the poll queue is not empty, callbacks run synchronously until the queue is empty or a system limit is reached.
2. If the queue is empty and `setImmediate` callbacks are scheduled, the loop ends poll and goes to check.
3. If the queue is empty and there are no `setImmediate` callbacks, the loop waits for new events, but no longer than until the nearest timer. When a timer is ready, the loop wraps back to the timers phase.

That is why a timer delay is a **minimum** threshold, not an exact time. If a file-read callback ran for 95 ms and a 100 ms timer started at the same moment as the read, the timer fires no earlier than the callback ends, that is, late.

```js
const fs = require('node:fs');
const start = Date.now();

setTimeout(() => console.log('timer', Date.now() - start), 100);

fs.readFile(__filename, () => {
  const until = Date.now() + 150;
  while (Date.now() < until) {} // occupy the thread for 150 ms
});
// timer ≈ 150+, not 100
```

## When the loop exits

Every active timer, server, socket or pending request is a libuv **handle** or **request** that keeps the loop alive. When no active references remain, the loop ends, the process emits `beforeExit` (scheduling new work there continues the loop), then `exit`, and Node quits.

```js
const timer = setInterval(() => console.log('tick'), 1000);
timer.unref(); // the interval no longer keeps the process alive: the script exits at once
```

`unref()` exists on timers, servers, sockets and child processes. It is useful for background jobs like periodic metrics that must not prevent the process from exiting. The reverse operation is `ref()`.

## setTimeout versus setImmediate

`setImmediate` runs in the check phase, right after poll. `setTimeout(fn, 0)` runs in the timers phase (Node turns a 0 delay into 1 ms). Their relative order depends on context:

- **in the main module** the order is not determined: if 1 ms has passed when the first iteration starts, the timer is first, otherwise `setImmediate` is;
- **inside an I/O callback** (the poll phase) `setImmediate` is always first: check follows poll, and timers come only on the next iteration.

```js
require('node:fs').readFile(__filename, () => {
  setTimeout(() => console.log('timeout'), 0);
  setImmediate(() => console.log('immediate'));
});
// always: immediate, timeout
```

## Interview questions

- Name the event-loop phases in order and what runs in each.
- Why can `setTimeout(fn, 100)` fire after 150 ms?
- What does the poll phase do when its queue is empty? What decides how long it waits?
- When does a Node process exit on its own? What do `unref()` and the `beforeExit` event do?
- Why is the order of `setTimeout(…, 0)` and `setImmediate` undetermined in the main module but determined inside an `fs.readFile` callback?
