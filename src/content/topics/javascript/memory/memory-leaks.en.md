## What a leak is in a garbage-collected language

The collector frees only unreachable objects. A **memory leak** in JavaScript is memory that stays reachable although the program no longer needs it. The GC is working correctly; the program keeps a reference it forgot about. Leaks show up as a heap that grows with every repetition of an action (opening a modal, switching routes) and never returns to the baseline.

## Typical sources

**Accidental globals.** In sloppy mode, assigning to an undeclared variable creates a property of the global object, which lives as long as the page:

```js
function handle() {
  cache = new Array(1e6); // no let/const: becomes globalThis.cache
}
```

Strict mode and modules turn this into a `ReferenceError`.

**Forgotten timers.** A `setInterval` callback is a root until the interval is cleared, and so is everything its closure captures:

```js
function startPolling(widget) {
  setInterval(() => widget.refresh(), 1000); // widget can never be collected
}
```

**Event listeners on long-lived targets.** A listener added to `window`, `document` or a global event bus keeps its closure alive. If a component adds one on mount and never removes it, every mount leaks the component.

**Closures that capture more than they need.** A long-lived function keeps its whole scope reachable. Engines try to keep only the variables actually used, but a variable shared with another closure in the same scope stays alive for both.

```js
function setup() {
  const hugeData = loadEverything();
  const summary = summarize(hugeData);
  return () => summary;        // fine: hugeData is not captured
}
```

**Detached DOM nodes.** A node removed from the document but still referenced from JavaScript (an array of elements, a cache, a closure) stays in memory together with its whole subtree.

**Unbounded caches and maps.** A `Map` used as a cache with object or ID keys grows forever unless entries are evicted. Memoizing with a plain `Map` keyed by objects keeps every argument alive.

**Pending promises and subscriptions.** A promise that never settles keeps its reactions (and their closures) alive; an RxJS subscription or a WebSocket handler that is never unsubscribed keeps everything it references.

## Prevention

| Source | Fix |
|---|---|
| Accidental globals | strict mode, modules, linters |
| Timers | store the id, `clearInterval`/`clearTimeout` in cleanup |
| Listeners | `removeEventListener`, `{ once: true }`, or `{ signal }` with an `AbortController` aborted on cleanup |
| Subscriptions | unsubscribe in cleanup (`useEffect` return, `componentWillUnmount`, `takeUntil`) |
| Caches | a size limit with eviction (LRU), a TTL, or a `WeakMap` keyed by the owner object |
| Detached DOM | drop references when removing nodes |
| Large closures | do not capture big objects in long-lived callbacks; extract what you need |

```js
useEffect(() => {
  const controller = new AbortController();
  window.addEventListener('resize', onResize, { signal: controller.signal });
  const id = setInterval(poll, 5000);
  return () => {
    controller.abort();
    clearInterval(id);
  };
}, []);
```

## Finding leaks

1. Reproduce the suspected action several times and watch the JS heap in the **Performance** panel or the Memory tab of the task manager: a sawtooth that returns to the baseline is normal, a staircase is a leak.
2. In the **Memory** panel, take a heap snapshot, repeat the action, take another, and compare them ("Comparison" view). Look for object counts that grow by the number of repetitions.
3. Select a leaked object and read its **retainers** — the chain of references from a root that keeps it alive. That chain points to the forgotten listener, timer or cache.
4. Search for "Detached" in a snapshot to find DOM nodes removed from the page but still retained.

In Node.js, `--inspect` with Chrome DevTools, `node --heapsnapshot-signal`, and `process.memoryUsage()` over time serve the same purpose.

## Interview questions

- How can a garbage-collected program leak memory?
- Name typical sources of leaks in a single-page application.
- Why is an un-cleared `setInterval` a leak even if the component is gone?
- How do you find which reference keeps an object alive?
- How do you clean up listeners, timers and subscriptions in a component?
