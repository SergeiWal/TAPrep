## The problem workers solve

JavaScript in Node.js runs on one thread. For I/O that is no problem: while we wait for the network or the disk, the thread is free. But a heavy computation — parsing a huge JSON, compressing an image, hashing passwords in your own code, building a report — occupies the thread entirely, and every other request waits.

The `node:worker_threads` module runs JavaScript on additional threads inside the same process. Each worker gets its own V8 instance (isolate), its own heap and its own event loop. By default they share no memory — they talk through messages.

```js
// main.js
import { Worker } from 'node:worker_threads';

function runReport(params) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./report-worker.js', import.meta.url), {
      workerData: params,
    });
    worker.once('message', resolve);
    worker.once('error', reject); // an exception inside the worker
    worker.once('exit', (code) => {
      if (code !== 0) reject(new Error(`Worker stopped with code ${code}`));
    });
  });
}

// report-worker.js
import { parentPort, workerData } from 'node:worker_threads';
parentPort.postMessage(buildReport(workerData));
```

- `workerData` — a copy of the data passed at creation;
- `parentPort.postMessage()` / `worker.postMessage()` — messages in both directions;
- `isMainThread` — lets the main-thread code and the worker code live in one file;
- `worker.terminate()` — stops the worker.

## How data is passed

Messages are copied with the **structured clone algorithm**: objects, arrays, `Map`, `Set`, `Date` and typed arrays are supported, functions are not, and class instances lose their prototype. Copying a large object costs time by itself, so there are two ways to avoid it.

**Transferring ownership (transfer list).** An `ArrayBuffer` or a `MessagePort` can be moved instead of copied:

```js
const buffer = new ArrayBuffer(64 * 1024 * 1024);
worker.postMessage({ buffer }, [buffer]);
console.log(buffer.byteLength); // 0 — the buffer now belongs to the worker
```

After the transfer the buffer is "detached" in the sender, and the receiver owns it without a copy.

**Shared memory.** A `SharedArrayBuffer` is visible to both threads at once. To avoid races, operations on it go through `Atomics`:

```js
const shared = new SharedArrayBuffer(4);
const counter = new Int32Array(shared);
worker.postMessage({ shared });
// in any thread:
Atomics.add(counter, 0, 1);      // atomic increment
Atomics.wait(counter, 0, 0);      // block while the value is 0 (never on a server's main thread!)
Atomics.notify(counter, 0, 1);    // wake a waiter
```

Shared memory is the fastest and the hardest option. Most tasks are fine with messages plus transfers.

## Workers or the libuv thread pool

Node.js already has threads — the libuv pool (4 by default, set with `UV_THREADPOOL_SIZE`). But it runs only Node.js's own native code: some `fs` operations, `dns.lookup`, `crypto.pbkdf2`, `zlib`. Your JavaScript never goes there.

| | libuv pool | `worker_threads` |
|---|---|---|
| Runs | Native Node.js operations | Your JavaScript |
| Managed by | Node.js, automatically | You create the workers |
| Helps with | Asynchronous `fs`, `crypto`, `zlib` | Your own CPU-heavy computations |

That is why `await crypto.pbkdf2(...)` already does not block the event loop, whereas a JavaScript loop computing a hash by hand does — and has to move to a worker.

## When workers do not help

Workers **do not speed up I/O**. Database and HTTP calls are already non-blocking; moving them into a worker only adds serialization overhead. The documentation says plainly that workers are useful for CPU-intensive operations and do not help much with I/O.

Creating a worker is not cheap: a new isolate, module loading, several megabytes of memory. A worker per request is a bad idea. The right approach is a fixed-size **worker pool** (usually one per core) that receives tasks through a queue. Ready-made implementations are libraries such as `piscina`; the principle is that of any concurrency limiter: at most N tasks at once, the rest wait.

## Errors and lifecycle

An uncaught exception in a worker does not crash the main thread: it arrives as an `'error'` event on the `Worker` object, and the worker then exits. The `'exit'` event reports the exit code. The `resourceLimits` option caps the worker's heap so that a leak inside it cannot eat the memory of the whole process. On a graceful shutdown the pool must be stopped: wait for current tasks and call `terminate()`.

## Interview questions

- How do `worker_threads` differ from `child_process` and from the libuv thread pool?
- Will workers speed up a service that mostly talks to a database? Why?
- How do you pass a large buffer to a worker without copying it?
- Why do you need `Atomics` when working with a `SharedArrayBuffer`?
- Why are workers kept in a pool rather than created per request?
