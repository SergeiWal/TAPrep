## What Node.js is made of

Node.js is neither a language nor a framework: it is a runtime that executes JavaScript outside the browser. It is assembled from several independent parts, and an interviewer expects you to know which part is responsible for what.

| Component | Language | Role |
|---|---|---|
| V8 | C++ | Parses and runs JavaScript, compiles hot code to machine code, manages the heap and garbage collection |
| libuv | C | Event loop, asynchronous I/O, timers, thread pool, cross-platform OS abstractions |
| Bindings | C++ | Connect Node's JavaScript APIs (`fs`, `net`, `crypto`) to libuv and system libraries |
| Bundled libraries | C/C++ | llhttp (HTTP parsing), OpenSSL (TLS and crypto), zlib (compression), c-ares (DNS), ICU (internationalization) |
| Standard library | JavaScript | The `node:fs`, `node:http`, `node:stream` modules and others: a thin layer over the bindings |

When you call `fs.readFile`, the chain is: the JavaScript code of the `fs` module → a C++ binding → a libuv request → a system call or a thread-pool job → on completion libuv queues the callback in the event loop → V8 runs your callback.

## V8

V8 is the same engine Chrome uses. It knows nothing about files or sockets: all it has out of the box is the language itself (objects, promises, `Array`, `JSON`). Code first runs in the Ignition interpreter, and frequently called functions are compiled to machine code by optimizing compilers. A practical consequence: functions that receive objects of the same shape run faster than functions that receive objects with varying sets of fields.

V8 also owns the heap. The heap limit is set with `--max-old-space-size`, and the garbage collector is generational: young objects are collected often and cheaply, long-lived ones less often.

## libuv and the event loop

libuv implements the event loop and provides one asynchronous I/O interface for Linux, macOS and Windows. On each platform it uses the OS notification mechanism: `epoll` on Linux, `kqueue` on macOS and BSD, IOCP on Windows. This lets a single thread wait for events from thousands of sockets at once without creating a thread per connection.

## The thread pool

The OS cannot perform every operation asynchronously. For those, libuv keeps a **thread pool**. It has 4 threads by default; the size is set with the `UV_THREADPOOL_SIZE` environment variable (up to 1024). The pool is created lazily on the first job, so the variable is reliably set when the process starts rather than from code.

| Runs on the thread pool | Runs on an OS mechanism without the pool |
|---|---|
| Almost all `fs` operations | TCP and UDP sockets (`net`, `http`, `dgram`) |
| `dns.lookup()` (calls `getaddrinfo`) | `dns.resolve*()` (c-ares, network queries) |
| Async `crypto.pbkdf2`, `scrypt`, `randomBytes`, `generateKeyPair` | Pipes, TTYs, signals |
| Async `zlib` functions | Timers (served by the event loop itself) |

This leads to a classic problem: start five `crypto.pbkdf2` calls with a high iteration count at once, and the fifth waits until one of the four threads frees up. A slow `dns.lookup` can occupy the pool and slow down file reads, although the two are unrelated.

```js
const crypto = require('node:crypto');
const start = Date.now();
for (let i = 1; i <= 5; i++) {
  crypto.pbkdf2('secret', 'salt', 500_000, 64, 'sha512', () => {
    console.log(i, Date.now() - start); // the first 4 finish almost together, the fifth about twice as late
  });
}
```

## What "Node is single-threaded" means

Your JavaScript runs on one main thread: at any moment exactly one callback is running, and there are no data races between callbacks. The Node process, however, is multithreaded: there are libuv pool threads and V8 helper threads for garbage collection and compilation. When you need parallel JavaScript, you use `worker_threads` (separate V8 instances inside one process) or several processes (`child_process`, `cluster`).

## Native addons

Your own C/C++ code is plugged in as an addon through **Node-API**, a stable ABI that does not break when the V8 version changes. An addon is a `.node` file loaded with `require`. Database drivers and image-processing libraries are built this way.

## Interview questions

- What parts does Node.js consist of, and which of them runs the event loop and which runs JavaScript?
- Which operations go to the libuv thread pool and which are served by OS mechanisms? Why do network sockets not occupy the pool?
- What happens when you start many `crypto.pbkdf2` or `fs.readFile` calls at once, and how does `UV_THREADPOOL_SIZE` affect it?
- In what sense is Node single-threaded, and which threads does the process actually have?
- Why is Node-API better than using the V8 API directly in addons?
