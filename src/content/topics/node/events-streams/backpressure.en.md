## The problem

The producer and the consumer of data rarely work at the same speed. A disk reads at hundreds of megabytes per second, a mobile client receives at hundreds of kilobytes. If the fast side pushes data without looking back, the difference accumulates in memory. **Backpressure** is the feedback signal from the slow side: "stop, I cannot keep up".

## The signal: write() returns false

`writable.write(chunk)` always accepts the chunk — it is either passed on immediately or put into the internal buffer. The return value is advice:

- `true` — the buffer is below `highWaterMark`, keep writing;
- `false` — the buffer reached `highWaterMark`; stop writing and wait for `'drain'`.

`'drain'` is emitted when the buffer has been emptied and writing can continue. The chunk on which `write()` returned `false` is **not lost**: it is already in the buffer. `false` is not an error, just a request to pause.

```js
import { once } from 'node:events';

async function writeAll(writable, chunks) {
  for (const chunk of chunks) {
    if (!writable.write(chunk)) {
      await once(writable, 'drain');
    }
  }
  writable.end();
}
```

## What happens if the signal is ignored

`write()` keeps accepting data even after `false`. Nothing breaks immediately — the buffer just grows:

```js
// Anti-pattern: reads a huge file as fast as the disk allows
readable.on('data', (chunk) => socket.write(chunk));
```

With a slow client, the whole file ends up in the socket's buffer. Consequences: memory usage grows to the size of the data, the garbage collector works harder and pauses get longer, and with many parallel clients the process runs out of memory (`heap out of memory`) or is killed by the container's memory limit. On a laptop with a fast local client this code looks fine; the problem shows only under real network conditions.

## How the chain of buffers works

In a chain `file → gzip → socket` each link has its own buffer and its own `highWaterMark`:

1. The socket accepts data more slowly than gzip produces it; the socket's buffer fills, `write()` returns `false`.
2. Gzip stops being read, its readable buffer fills, and writes into gzip start returning `false`.
3. The file stream stops being read and stops calling `_read()` — the disk is no longer read.
4. When the client catches up, `'drain'` events propagate back, and reading resumes.

Memory is bounded by the sum of the thresholds of all links, no matter how big the file is.

## The Readable side: push() returns false

The source has a mirror signal. Inside `_read()` an implementation calls `this.push(chunk)`; when it returns `false`, the readable buffer is full and the source should stop until Node calls `_read()` again. A source that ignores it (for example, a database cursor that pushes every row in a loop) breaks backpressure from the other end.

## pipe, pipeline and manual handling

| Approach | Backpressure | Error handling | When |
|---|---|---|---|
| Manual `write()` + `'drain'` | You write it | You write it | Custom producer, e.g. writing generated rows |
| `readable.pipe(writable)` | Automatic | **None**: the source is not destroyed when the sink fails | Legacy code, quick scripts |
| `stream.pipeline(...)` | Automatic | Destroys all streams, one callback/promise | Default choice |
| `for await` + `write()` with `'drain'` | Manual on the write side | `try/catch` | Async logic between reading and writing |

`pipe()` does what `writeAll` does above: it pauses the source when `write()` returns `false` and resumes it on `'drain'`. Async iteration solves the reading side automatically: the next chunk is not requested until the loop body finishes.

## Typical errors

- A `'data'` handler with asynchronous work inside: the stream keeps delivering chunks without waiting for the `await`, parallelism is unbounded. Use `for await` instead.
- Waiting for `'drain'` when `write()` returned `true`: `'drain'` will not come, and the code hangs.
- A custom `_write` that calls `callback` before the data is actually written: the stream considers the buffer free, the real queue grows elsewhere.
- Raising `highWaterMark` to "speed things up": it only moves the limit and increases memory per connection.

## Interview questions

- What does `write()` returning `false` mean? Is the chunk lost?
- What happens to memory when a fast source is written into a slow socket and the return value is ignored?
- How does backpressure propagate through a chain of `pipe()` calls?
- Why is `async` work inside a `'data'` handler dangerous?
- How does `pipe()` differ from `pipeline()` when the destination fails?
