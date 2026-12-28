## Blocking and non-blocking code

A **blocking** operation is one during which the JavaScript thread can do nothing else: the event loop stands still until it finishes. In Node these are mainly the synchronous variants of I/O APIs (`fs.readFileSync`, `child_process.execSync`, `zlib.gzipSync`) and long JavaScript computations. A **non-blocking** operation starts, returns control at once, and reports the result through a callback, a promise or an event.

```js
const fs = require('node:fs');

// blocking: while the file is read, the server handles no other requests
const data = fs.readFileSync('/file.md');

// non-blocking: the read runs on the thread pool, the JS thread is free
fs.readFile('/file.md', (err, data) => {
  if (err) throw err;
});
```

Synchronous APIs are not "bad" in themselves. They fit process startup (read the configuration before the server starts), CLI tools and build scripts. They are unacceptable where concurrent requests are served.

## The danger of mixing

An asynchronous call returns before the operation completes. A synchronous operation on the same resource right after it breaks the order:

```js
fs.readFile('/file.md', (err, data) => { /* ... */ });
fs.unlinkSync('/file.md'); // the file may be deleted before it is read
```

The fix is to run the dependent operation in the callback or after `await`.

## Why blocking is so expensive

A Node server serves all clients on one thread. If handling one request takes 200 ms of CPU time, every other request waits during that time, even if it needs 1 ms. Throughput drops and latency grows for everyone. The Node docs state the rule: a server is fast as long as the work associated with each client at any given time is "small".

## Non-obvious sources of blocking

| Source | Why it blocks | What to do |
|---|---|---|
| `JSON.parse` / `JSON.stringify` of huge data | Synchronous O(n); 50 MB of JSON costs tens to hundreds of milliseconds | Limit the request body size, a streaming parser, a worker |
| Regular expressions with catastrophic backtracking (ReDoS) | A pattern like `/(a+)+$/` on `'aaaa…a!'` tries an exponential number of paths | Avoid nested quantifiers, limit input length, check patterns with a linter |
| Synchronous crypto and compression | `crypto.pbkdf2Sync`, `zlib.inflateSync` run on the main thread | The async versions, which go to the thread pool |
| Sorting and walking big arrays | O(n log n) and O(n²) per request | Pagination, limits, moving work to a worker |

ReDoS is especially dangerous because an attacker needs only one short string to keep the CPU busy for seconds:

```js
const re = /^(a+)+$/;
re.test('a'.repeat(30) + '!'); // takes noticeable time that grows exponentially
```

## Do not block the thread pool either

Asynchronous `fs`, `crypto` and `zlib` operations run on a pool of 4 threads by default. Send long jobs there (for example reading a huge file whole with `fs.readFile`, or `crypto.scrypt` with large parameters per request) and the pool fills up, so other operations queue behind them. The rule is the same: pool jobs must be short. Big files are read with streams (`fs.createReadStream`), which pass data in chunks.

## How not to block: partitioning and offloading

**Partitioning** splits long work into chunks and yields to the event loop between them with `setImmediate`:

```js
function sumAsync(n, callback) {
  let sum = 0;
  let i = 0;
  function step() {
    const end = Math.min(i + 1e6, n);
    for (; i < end; i++) sum += i;
    if (i < n) setImmediate(step); // let the loop handle I/O
    else callback(sum);
  }
  step();
}
```

**Offloading** sends the work to another thread or process: `worker_threads` for CPU-bound JavaScript, a child process for external programs, a separate service for heavy computation. Offloading costs more because data is copied between threads, but it does not slow the main thread at all.

| Approach | Pros | Cons |
|---|---|---|
| Partitioning with `setImmediate` | Simple, no new threads | Total time grows, the work still runs on the main thread |
| `worker_threads` | Real parallelism | Data serialization, memory for each V8 instance |
| A separate process or service | Failure isolation | Inter-process communication, operations overhead |

## Interview questions

- How does a blocking operation differ from a non-blocking one? When are synchronous APIs acceptable?
- Why does one slow request slow down all the others in a Node server?
- What is ReDoS and how do you protect against it?
- How can you block the thread pool without touching the main thread?
- Compare partitioning work with `setImmediate` and offloading it to `worker_threads`.
