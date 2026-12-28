## Two ways to do many things at once

A server handling 10 000 connections, or a page that loads data while staying responsive, needs to wait on many slow operations at the same time. There are two broad designs.

**Threads.** Each task gets its own thread with its own stack; the operating system switches between them (preemptively, at any instruction) and runs them in parallel on several cores. Blocking calls are fine: a thread waiting for the network simply sleeps. The price is memory per thread (stacks are typically 1–8 MB of reserved address space), context-switch cost, and shared memory that requires locks.

**Event loop.** One thread runs callbacks one at a time. Slow operations (network, disk, timers) are started asynchronously and report back by queueing a callback. Nothing blocks; nothing runs in parallel in JS code itself.

| | Threads | Event loop |
|---|---|---|
| Switching | preemptive, at any instruction | cooperative, only between callbacks or at `await` |
| Data races on memory | yes, need locks/atomics | no: each callback runs to completion |
| Cost per concurrent task | a thread (stack + kernel object) | a closure or promise |
| CPU-heavy work | runs in parallel on many cores | blocks everything; move it to workers |
| Blocking calls | acceptable | forbidden: they freeze the loop |
| Examples | Java servlets, Go (goroutines on a thread pool), Rust threads | browsers, Node.js, nginx, Redis |

## The JavaScript event loop

The browser (and Node) give a JS realm one main thread with:

- the **call stack**, where synchronous code runs;
- a **task queue** (macrotasks): timers, I/O callbacks, UI events, `MessageChannel` messages;
- a **microtask queue**: promise reactions, `queueMicrotask`, `MutationObserver`.

The loop takes one task, runs it to completion, then **drains all microtasks**, then the browser may render, and repeats. **Run-to-completion** is the key guarantee: while a function runs, no other JS code can interleave with it.

```js
console.log('1');
setTimeout(() => console.log('timeout'), 0);
Promise.resolve().then(() => console.log('microtask'));
console.log('2');
// 1, 2, microtask, timeout
```

A long synchronous task (parsing a huge JSON, a tight loop) blocks input handling and rendering. Long tasks over 50 ms hurt responsiveness (Interaction to Next Paint). Split the work into chunks and yield (`setTimeout`, `scheduler.yield()` where available), or move it off the main thread.

## Races without threads

Run-to-completion removes data races, not logical races. Every `await` is a point where other code can run, so check-then-act across an `await` is a race:

```js
let cache = null;
async function getConfig() {
  if (!cache) {                 // two callers both see null...
    cache = await fetchConfig(); // ...and both fetch
  }
  return cache;
}
```

Fix: store the **promise**, not the result, so the second caller awaits the same request: `cache ??= fetchConfig(); return cache;`.

The most common frontend race is **out-of-order responses**: the user types "re", then "rea"; the request for "re" is slower and resolves last, overwriting the newer results. Solutions:

- remember the latest request id and ignore stale responses (`takeLatest`, RxJS `switchMap`);
- cancel the previous request with `AbortController`;
- in React effects, set an `ignore` flag in the cleanup function.

When an async operation must not interleave with itself (writing to IndexedDB, refreshing an auth token), use an **async mutex**: a chain of promises where each critical section waits for the previous one to release.

## When you need real parallelism

- **Web Workers** run JS on separate threads with their own event loop and heap. They communicate by `postMessage`, which copies data with the structured clone algorithm, or transfers ownership of `ArrayBuffer`s without copying.
- **SharedArrayBuffer** gives workers truly shared memory; with it data races return, and `Atomics` (`add`, `compareExchange`, `wait`, `notify`) provides the primitives to coordinate. It requires cross-origin isolation (`Cross-Origin-Opener-Policy` and `Cross-Origin-Embedder-Policy` headers) because of Spectre-class attacks.
- **Node.js** runs JS on one thread but performs file system work, DNS lookups and crypto on a libuv thread pool; `worker_threads` adds JS-level parallelism, and `cluster` runs several processes.

## Interview questions

- How does an event loop handle thousands of connections on one thread? What does it do badly?
- What does run-to-completion guarantee, and why are there no data races on ordinary JS objects?
- Give an example of a race condition in async JavaScript and fix it.
- How do you prevent an older search response from overwriting a newer one?
- When would you move work to a Web Worker, and how do workers share data?
