## Automatic memory management

JavaScript allocates memory when you create objects, arrays, strings and closures, and frees it automatically with a **garbage collector** (GC). You never call `free`. The question the collector answers is: which values can the program still use?

## Reachability

The answer is **reachability**. Some values are reachable by definition — the **roots**:

- global variables and the global object;
- local variables and parameters of functions currently on the call stack;
- values held by the engine and host: pending callbacks of timers, event listeners attached to live DOM nodes, resolved-but-not-yet-handled promise reactions, the module map.

Any value referenced from a root, directly or through a chain of references, is reachable and stays in memory. Everything else is garbage and may be freed.

```js
let user = { name: 'Ann' };   // reachable through the variable
let admin = user;             // two references
user = null;                  // still reachable through admin
admin = null;                 // unreachable: can be collected
```

Note "may be": the specification does not say *when* memory is reclaimed, only that unreachable objects can be.

## Why reference counting is not enough

An early strategy was **reference counting**: free an object when the number of references to it drops to zero. It fails on cycles:

```js
function createPair() {
  const a = {};
  const b = { a };
  a.b = b;     // a ↔ b reference each other
}
createPair(); // after return both have one reference each, but nothing can reach them
```

With reference counting, `a` and `b` would never be freed. Old versions of Internet Explorer leaked exactly this way with cycles between JS objects and DOM nodes. Modern engines use tracing collectors, for which cycles are not a problem: an unreachable cycle is still unreachable.

## Mark-and-sweep

The basic tracing algorithm:

1. **Mark**: start from the roots and follow every reference, marking each visited object as live.
2. **Sweep**: everything not marked is garbage; its memory is reclaimed.
3. Optionally **compact**: move live objects together to reduce fragmentation.

| Strategy | Handles cycles | Pause characteristics |
|---|---|---|
| Reference counting | no | small, spread over every assignment |
| Mark-and-sweep | yes | proportional to the live heap, unless split up |

## Generational, incremental, concurrent

Real engines such as V8 refine mark-and-sweep based on the **generational hypothesis**: most objects die young.

- The heap is split into a **young generation** (small, collected often and cheaply by copying survivors — V8 calls this the scavenger) and an **old generation** (large, collected less often with mark-sweep-compact). Objects that survive a couple of young collections are promoted.
- **Incremental** marking splits the work into small steps interleaved with your code, so pauses are short.
- **Concurrent** and **parallel** collection run marking and sweeping on helper threads while JavaScript keeps executing.

The result is that GC pauses in modern browsers are usually a few milliseconds, but allocation-heavy code (creating many short-lived objects in a hot loop or an animation frame) can still cause visible jank.

## What you can and cannot control

- You cannot force or schedule a collection from standard JavaScript, and you cannot observe exactly when an object is freed. (`WeakRef` and `FinalizationRegistry` give weak hints, with no timing guarantees.)
- `delete obj.prop` removes a property; it frees memory only if that was the last reference to the value.
- Setting a variable to `null` helps only when the variable itself is long-lived (a global, a module-level cache, a closure that stays alive). For a local variable that goes out of scope anyway, it is pointless.
- What you *can* control is reachability: do not keep references you no longer need. That is the whole topic of memory leaks.

## Measuring

In Chrome DevTools, the **Memory** panel takes heap snapshots (what is alive and who retains it), allocation timelines and sampling profiles; the **Performance** panel shows GC events and the JS heap size over time. `performance.memory` (Chrome only, non-standard) and `process.memoryUsage()` in Node.js give rough numbers.

## Interview questions

- How does the garbage collector decide that an object can be freed? What are the roots?
- Why does reference counting leak cycles, and why does mark-and-sweep not?
- What is the generational hypothesis, and how do engines use it?
- Does setting a variable to `null` free memory? When does it help?
- Can you force garbage collection or know when an object was collected?
