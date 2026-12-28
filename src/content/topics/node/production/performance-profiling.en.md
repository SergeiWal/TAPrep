## Where optimization starts

Optimizing without measuring is guessing. A slow Node.js service usually has one of three causes: heavy synchronous work on the main thread (megabytes of JSON, regular expressions, crypto outside the pool), waiting on external resources (database, network, disk), or memory pressure that makes the garbage collector run too often. Each cause needs a different diagnostic method, so first find out which one you have.

A working order:

1. Reproduce the problem under load (`autocannon`, `wrk`, `k6`) and record baseline numbers: p50/p99 latency, throughput, CPU usage.
2. Decide whether the process is busy on CPU or waiting. If CPU is close to 100% of one core, look for hot code with a profiler. If CPU is low but latency is high, look for waiting: slow database queries, an exhausted connection pool, a queue in the libuv thread pool.
3. Fix one thing and measure again under the same load.

## Event loop delay

The main health metric of a Node process is **event loop delay** (event loop lag): how much later than scheduled a timer fires. If a callback scheduled for 10 ms ran after 200 ms, the main thread was busy all that time and served no other requests.

The `perf_hooks` module provides a delay histogram without hand-written timers:

```js
import { monitorEventLoopDelay, performance } from 'node:perf_hooks';

const histogram = monitorEventLoopDelay({ resolution: 20 });
histogram.enable();

setInterval(() => {
  // values are in nanoseconds
  console.log({
    p50: histogram.percentile(50) / 1e6,
    p99: histogram.percentile(99) / 1e6,
    max: histogram.max / 1e6,
  });
  histogram.reset();
}, 10_000);

const elu = performance.eventLoopUtilization();
// elu.utilization is the share of time the loop was busy, from 0 to 1
```

`eventLoopUtilization()` (ELU) shows what share of time the loop spent running JavaScript rather than idling while waiting for I/O. An ELU near 1 means the process is CPU-bound: adding more asynchrony will not help; reduce the work or move it to `worker_threads`.

## CPU profile

The V8 profiler periodically samples the main thread's stack (by default roughly once per millisecond). The functions that appear on top of the stack most often are the hot code.

| Method | Command | Good for |
|---|---|---|
| Profile file on exit | `node --cpu-prof app.js` | Scripts, benchmarks, CI |
| Attach DevTools | `node --inspect app.js`, then `chrome://inspect` | Interactive debugging, recording on demand |
| Built-in tick profiler | `node --prof app.js` + `node --prof-process` | A text report without a browser |
| Allocation heap profile | `node --heap-prof app.js` | Who allocates the most |

`--cpu-prof` writes a `.cpuprofile` file into the current directory (or `--cpu-prof-dir`), which opens in the Performance tab of Chrome DevTools or in VS Code. `--inspect` opens the inspector port (by default `127.0.0.1:9229`); exposing it to the network is dangerous because the inspector gives full control over the process.

## Reading a flame graph

On a flame graph the X axis is not time but the share of samples: the wider a box, the more time the function spent on the stack together with its callees. The Y axis is stack depth. Look for wide "plateaus" at the top: those are functions that burn CPU themselves (self time). A wide box at the bottom whose children are all narrow is usually a wrapper, not the problem.

Typical findings:

- `JSON.parse`/`JSON.stringify` of large objects on every request;
- synchronous APIs (`fs.readFileSync`, `crypto.pbkdf2Sync`, `zlib.gzipSync`) in a request handler;
- regular expressions with catastrophic backtracking;
- logging that formats objects on the hot path;
- frequent garbage collection (`(garbage collector)` in the profile), a sign of excess allocation.

## A Clinic.js-style approach

The Clinic.js suite formalized this sequence: `clinic doctor` looks at CPU, memory, loop delay and active handles and suggests the class of problem; `clinic flame` builds a flame graph; `clinic bubbleprof` shows where code waits on asynchronous operations. You may not need the tool itself, but the order is useful: classify the problem first, then apply the matching profiler.

## Microbenchmarks

`performance.now()` and `performance.timerify()` are fine for point measurements, but microbenchmarks mislead: the JIT optimizes code after warm-up, and an unused result can be eliminated entirely. Warm up, use the result, and compare distributions rather than a single run.

## Interview questions

- How do you tell that a service is CPU-bound rather than waiting on the database?
- What is event loop delay and how do you measure it in production?
- How does `--cpu-prof` differ from `--inspect`, and why must the inspector port never be exposed?
- How do you read a flame graph: what do the width and height of the boxes mean?
- Why does moving a heavy computation into an `async` function not unload the event loop?
