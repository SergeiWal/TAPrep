## What EventEmitter is

`EventEmitter` from the `node:events` module is the base of most Node.js APIs: `net.Server`, `http.IncomingMessage`, every stream and `process` itself are emitters. An emitter keeps a map from an event name to an array of listeners. `emitter.on(name, listener)` appends a listener, `emitter.emit(name, ...args)` calls the listeners with the arguments.

```js
import { EventEmitter } from 'node:events';

const orders = new EventEmitter();
orders.on('created', (order) => console.log('mail', order.id));
orders.on('created', (order) => console.log('stock', order.id));

console.log('before');
orders.emit('created', { id: 7 });
console.log('after');
// before, mail 7, stock 7, after
```

The most important property: **`emit` is synchronous**. It calls every listener in registration order and returns only after the last one finished. `emit` is not a queue and not a microtask: if a listener blocks, the code that called `emit` waits. Listeners that need asynchronous work start it themselves (`setImmediate`, `queueMicrotask`, a promise). `emit` returns `true` when the event had listeners and `false` otherwise.

## Adding and removing listeners

| Method | What it does |
|---|---|
| `on(name, fn)` / `addListener` | Append to the end of the list |
| `prependListener(name, fn)` | Insert at the beginning |
| `once(name, fn)` | Call once, then remove automatically |
| `off(name, fn)` / `removeListener` | Remove one registration of exactly this function |
| `removeAllListeners([name])` | Remove all listeners of an event or of the emitter |
| `listenerCount(name)` | Number of listeners |

`off` compares functions by reference, so an anonymous arrow function passed to `on` cannot be removed later — keep a reference. If the same function was added twice, `off` removes one registration (the most recently added one).

A `once` listener is removed **before** it is called. So if it emits the same event again from inside, it is not called a second time.

Changing the list during `emit` does not affect the current call: Node copies the listener array before iterating. A listener removed in the middle of `emit` is still called this time; a listener added during `emit` is called only on the next `emit`.

## The special `error` event

`error` has its own rule. If an emitter emits `'error'` and has **no** listener for it, `emit` throws: the passed `Error` itself, or an `ERR_UNHANDLED_ERROR` wrapping a non-error value. In a server this usually becomes an `uncaughtException` and the process crashes.

```js
const socketLike = new EventEmitter();
socketLike.emit('error', new Error('ECONNRESET')); // throws
```

That is why the rule for every stream, socket or custom emitter is: **always subscribe to `error`**. If you only want to observe errors (metrics, logs) without changing behaviour, subscribe to `events.errorMonitor`: such a listener is called before the regular `error` listeners, and the error still throws when nobody handles it.

## Service events and the leak warning

Before adding a listener, an emitter emits `'newListener'` with the event name and the function; after removal it emits `'removeListener'`. This lets an object react to subscriptions — for example, start a costly resource only when the first listener appears. Streams follow the same idea: a `Readable` intercepts subscription to `'data'` and switches into flowing mode.

By default an emitter warns when more than **10** listeners are added for one event: `MaxListenersExceededWarning` is printed, but the listener is still added. The warning is a hint at a leak — for example, a handler subscribed on every HTTP request to a long-lived object and never removed. `setMaxListeners(n)` changes the limit (`0` or `Infinity` removes it), but raise it only when many listeners are expected by design.

## Promises and async iteration

`events.once(emitter, name)` returns a promise that resolves with the **array** of arguments of the first emission. If `'error'` is emitted first, the promise rejects. This is convenient in `async` code: `await once(server, 'listening')`.

`events.on(emitter, name)` returns an async iterator over all emissions of the event: `for await (const [msg] of on(ws, 'message'))`. The iterator buffers events while the loop body is busy and throws when `'error'` is emitted. Both helpers accept `{ signal }` for cancellation through `AbortSignal`.

```js
import { once } from 'node:events';
const [value] = await once(emitter, 'ready');
```

## EventEmitter vs other mechanisms

| Mechanism | Delivery | Many subscribers | Result to caller |
|---|---|---|---|
| `EventEmitter` | Synchronous, in order | Yes | Only `true`/`false` |
| Callback | When the API decides | One | Through arguments |
| Promise | Microtask, once | Many `then`, one value | Value or error |
| `EventTarget` (web API, also in Node) | Synchronous | Yes | `dispatchEvent` returns `false` if cancelled |

## Interview questions

- Is `emit` synchronous or asynchronous? What happens to the code after `emit` if a listener throws?
- What happens when `'error'` is emitted without a listener? How do `errorMonitor` and a regular listener differ?
- Why does a `once` listener not run twice when it re-emits its own event?
- What does `MaxListenersExceededWarning` mean, and why is raising the limit not a fix?
- How do `events.once` and `events.on` turn an emitter into a promise and an async iterator?
