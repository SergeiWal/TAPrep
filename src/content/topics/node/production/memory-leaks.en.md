## What a leak is in a garbage-collected language

The V8 garbage collector frees objects that cannot be reached by references from the roots: the global object, the stack, active handles (timers, sockets) and the engine's internal structures. A leak in JavaScript is not a "forgotten `free`" but **an unneeded object that is still referenced**. The collector does not know you no longer need the object; it only sees that the object is reachable.

The sign of a leak is memory growth that does not come back after load peaks: the `heapUsed` graph is a sawtooth, but its low points rise over time. Eventually the process dies with `FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory`, or the container's OOM killer terminates it.

## How the V8 heap is organized

V8 uses generational garbage collection, based on the observation that most objects die young.

| Space | Contents | How it is collected |
|---|---|---|
| Young generation (new space) | Fresh objects | Scavenge: fast copying of live objects, frequent short pauses |
| Old generation (old space) | Objects that survived two Scavenges | Mark-Sweep-Compact: marking, sweeping and compaction, less often and longer, mostly parallel and incremental |
| Large object space | Objects above a size threshold | Never moved |

Old space is limited. The flag `--max-old-space-size=4096` (in megabytes) changes the limit. In a container this matters: the heap limit must stay below the container memory limit, otherwise the process is killed from outside with no clear message. Raising the limit does not cure a leak; it only postpones the crash.

`process.memoryUsage()` shows the current state: `heapUsed` is the used heap, `heapTotal` the allocated heap, `rss` the whole process memory, `external` and `arrayBuffers` the memory outside the JS heap (for example `Buffer` contents).

## Typical leak sources

```js
// 1. An unbounded module-level cache
const cache = new Map();
export function getUser(id) {
  if (!cache.has(id)) cache.set(id, loadUser(id)); // grows forever
  return cache.get(id);
}

// 2. Subscribing without unsubscribing
function handle(req) {
  bus.on('config', (cfg) => apply(req, cfg)); // every listener retains req
}

// 3. A timer that captured a large object
function start(bigData) {
  setInterval(() => report(bigData.length), 1000); // bigData is never freed
}
```

- **Global collections and caches** with no size limit or TTL. The fix is an LRU with a capacity, or a TTL.
- **Event listeners** added to a long-lived object on every request. Node prints `MaxListenersExceededWarning` when an event has more than 10 listeners, which is often the first clue.
- **Closures**: a function retains its whole lexical environment, including large objects it does not need itself.
- **Timers and intervals** not cleared with `clearInterval` retain the callback and everything it captured.
- **Pending promises** and queues that are filled faster than they are drained.

## Heap snapshots

A heap snapshot is the complete object graph at the moment it is taken. Ways to get one:

- `node --inspect`, then the Memory tab in DevTools;
- `v8.writeHeapSnapshot()` from code;
- `node --heapsnapshot-signal=SIGUSR2 app.js` and `kill -USR2 <pid>`;
- `--heapsnapshot-near-heap-limit=2` to take one automatically before a crash.

The key technique is **comparing three snapshots**: take the first after warm-up, apply load, take the second, apply the same load, take the third. Objects that appeared between the first and the second and keep growing toward the third are the suspects. In DevTools the Comparison view shows the difference per constructor, and the Retainers panel shows the chain of references that keeps an object alive. That retainer chain answers the question "why is this not collected".

Taking a snapshot pauses the process and needs memory on the order of the heap size, so in production it is done on one instance taken out of the load balancer.

## Weak references

`WeakMap` and `WeakSet` do not prevent their keys from being collected: once a key object has no other references, the entry disappears. This suits metadata attached to an object, such as a cache of results for a particular request.

```js
const meta = new WeakMap();
function tag(req, info) {
  meta.set(req, info); // disappears together with req
}
```

`WeakRef` and `FinalizationRegistry` give a weak reference to a value and a notification after collection, but the moment of collection is not guaranteed. Never build logic that must run on time on them, only optimizations such as a cache that can be rebuilt.

## Interview questions

- What counts as a memory leak in a garbage-collected language?
- How are V8 heap generations organized, and how does Scavenge differ from Mark-Sweep-Compact?
- How do you find a leak with three heap snapshots, and what does the Retainers panel show?
- Why does `--max-old-space-size` not fix a leak, and how do you choose it in a container?
- When is a `WeakMap` appropriate, and when do you need an LRU cache?
