## Two kinds of memory

A running program uses two main regions of memory with different lifetimes.

| | Stack | Heap |
|---|---|---|
| What lives there | call frames: arguments, local variables, return address | objects whose size or lifetime is not known in advance |
| Allocation | move the stack pointer: practically free | find free space; managed by an allocator or GC |
| Freed | automatically when the function returns | explicitly (`free` in C) or by the garbage collector |
| Order | strictly LIFO | any order |
| Size | small, fixed per thread (often 1–8 MB) | large, grows as needed |
| Typical failure | stack overflow from deep recursion | leaks, fragmentation, GC pauses |

In C or Rust the programmer decides what goes where. In JavaScript the engine decides; the language exposes only the consequences.

## The call stack

Every function call pushes a **frame**; `return` pops it. The stack is also what you see in an error's stack trace and in the DevTools call stack panel.

```js
function a() { b(); }
function b() { c(); }
function c() { console.trace(); } // c ← b ← a ← (global)
a();
```

Recursion without a reachable base case, or simply very deep recursion, exhausts the stack: `RangeError: Maximum call stack size exceeded`. The fix is an explicit stack (an array on the heap) or iteration.

Asynchronous code does not keep frames around: when `await` suspends a function, its state is saved in a heap object and the stack unwinds, which is why async stack traces need special support to be readable.

## Values and references in JavaScript

Conceptually, primitives (numbers, strings, booleans, `null`, `undefined`, symbols, bigints) are **values**, and objects (including arrays and functions) live on the heap and are accessed through **references**. Engines optimise heavily — V8 stores small integers directly in tagged pointers and may keep short-lived objects in registers — but the observable semantics are:

```js
let a = { n: 1 };
let b = a;        // copies the reference, not the object
b.n = 2;
console.log(a.n); // 2

function reset(obj) { obj = { n: 0 }; } // reassigns the local copy of the reference
reset(a);
console.log(a.n); // still 2
```

JavaScript passes everything **by value**, and for objects that value is a reference ("call by sharing"). Mutating through the reference is visible to the caller; reassigning the parameter is not. `const` freezes the binding, not the object.

Copies: spread and `Object.assign` are **shallow**; `structuredClone` makes a deep copy, handles cycles, `Map`, `Set`, `Date`, but not functions, DOM nodes or class prototypes.

## Garbage collection

JavaScript frees heap memory automatically. An object can be collected when it is no longer **reachable** from the roots: global objects, the current call stack, active closures, pending callbacks.

- **Reference counting** frees an object when its counter reaches zero but cannot collect cycles (`a.self = a`). Old IE leaked DOM–JS cycles because of it.
- **Mark-and-sweep** starts from the roots, marks everything reachable and frees the rest. Cycles are not a problem. All modern engines use tracing collectors.
- **Generational GC** relies on the observation that most objects die young. V8 allocates into a small young generation collected often and cheaply (a scavenger that copies survivors), and promotes survivors to the old generation, collected less often by incremental and concurrent mark-sweep-compact to keep pauses short.

## Memory leaks in frontend code

A leak in a garbage-collected language is memory that stays **reachable by mistake**.

| Cause | Example | Fix |
|---|---|---|
| Forgotten timers | `setInterval` referencing a component that unmounted | `clearInterval` on cleanup |
| Event listeners | `window.addEventListener('resize', handler)` never removed | `removeEventListener`, `AbortController` signal |
| Closures holding big data | a long-lived callback captures a large array | narrow what the closure references |
| Detached DOM | removed nodes still referenced from a JS array or cache | drop references, use `WeakMap` |
| Unbounded caches | a `Map` used as a cache that only grows | LRU limit, `WeakMap`, `WeakRef` |
| Subscriptions | RxJS subscription or store listener never unsubscribed | unsubscribe in cleanup |

`WeakMap` and `WeakSet` hold their keys weakly: an entry disappears when nothing else references the key object, so they are ideal for attaching metadata to objects you do not own. `WeakRef` and `FinalizationRegistry` exist but GC timing is not deterministic, so they should not carry program logic.

To find leaks: DevTools Memory panel, take heap snapshots before and after repeating an action, compare and look at the retainers path of objects that should be gone.

## Interview questions

- What is stored on the stack and what on the heap, and what are the trade-offs?
- Is JavaScript pass-by-value or pass-by-reference? Show what happens when a function reassigns versus mutates an object parameter.
- How does mark-and-sweep handle cycles that reference counting cannot?
- Why are most garbage collectors generational?
- Name three common sources of memory leaks in a single-page application and how to find them.
