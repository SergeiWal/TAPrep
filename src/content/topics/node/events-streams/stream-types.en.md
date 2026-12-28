## Why streams

A stream processes data piece by piece instead of loading it whole. `fs.readFile` of a 4 GB log needs 4 GB of memory and returns nothing until the end; `fs.createReadStream` gives the first chunk almost immediately and holds only a small buffer. Streams in `node:stream` are `EventEmitter`s with a common protocol, so a file, a socket, an HTTP body and a gzip compressor connect to each other the same way.

## Four types

| Type | Direction | Examples |
|---|---|---|
| `Readable` | Source: data is read from it | `fs.createReadStream`, `http.IncomingMessage` on the server, `process.stdin` |
| `Writable` | Sink: data is written to it | `fs.createWriteStream`, `http.ServerResponse`, `process.stdout` |
| `Duplex` | Both sides, **independent** of each other | `net.Socket`, a TLS socket |
| `Transform` | Duplex whose output is **computed from** input | `zlib.createGzip()`, `crypto.createHash` stream, a CSV parser |

The difference between `Duplex` and `Transform` is a common question. A socket is a `Duplex`: what you write goes to the remote side, what you read comes from it, the two flows are unrelated. A gzip stream is a `Transform`: each written chunk produces (possibly later) compressed output.

## Internal buffer and highWaterMark

Every stream has an internal buffer. A `Readable` stores data pushed by the source (`this.push(chunk)`) until the consumer reads it; a `Writable` stores chunks passed to `write()` until the underlying resource accepts them. `highWaterMark` is the **threshold**, not a hard limit: when the buffer reaches it, a `Readable` stops calling `_read()` for more data and `write()` on a `Writable` returns `false`. For byte streams it is measured in bytes (the default comes from `stream.getDefaultHighWaterMark()` and depends on the Node version); for `objectMode` streams it is a number of objects, 16 by default.

## Two reading modes of Readable

A `Readable` starts in **paused** mode: data accumulates in the buffer, and the consumer pulls it explicitly with `read()` after the `'readable'` event.

It switches to **flowing** mode when you:

- subscribe to `'data'`;
- call `resume()`;
- call `pipe()` to a destination.

In flowing mode chunks are delivered through `'data'` as fast as the source gives them. `pause()` returns the stream to paused mode (if there are no pipe destinations). An important trap: if a stream switched to flowing mode and nobody listens to `'data'`, the data is **lost**. Conversely, a stream that is never read stays paused forever, its buffer fills, and the source stops — the process may hang waiting for `'end'`.

```js
readable.on('data', (chunk) => console.log(chunk.length));
readable.on('end', () => console.log('done'));
readable.on('error', (err) => console.error(err));
```

Subscribing to `'readable'` takes priority over `'data'`: then you call `read()` in a loop until it returns `null`.

## Async iteration — the modern way

Every `Readable` is an async iterable. `for await` reads chunk by chunk, waits for the next one, respects backpressure (the loop body is the consumer's speed) and turns an `'error'` event into an exception:

```js
import { createReadStream } from 'node:fs';

let lines = 0;
for await (const chunk of createReadStream('access.log', { encoding: 'utf8' })) {
  lines += chunk.split('\n').length - 1;
}
```

Leaving the loop early with `break`, `return` or an exception **destroys** the stream, which closes the file descriptor. `Readable.from(iterable)` makes the reverse conversion: a stream from an array, generator or async generator.

## Stream lifecycle events

| Event | Stream | Meaning |
|---|---|---|
| `'data'` | Readable | Next chunk (flowing mode) |
| `'end'` | Readable | Source exhausted, all data consumed |
| `'finish'` | Writable | `end()` was called and everything was flushed |
| `'close'` | Both | The underlying resource is closed |
| `'error'` | Both | Failure; usually followed by `'close'` |

`'end'` is emitted only when the data was actually consumed: a paused stream that nobody reads never ends. `stream.finished(stream, cb)` reliably detects completion or failure of any stream type.

## Implementing your own stream

There are two ways: extend the class and override `_read`, `_write`, `_transform`, or pass the functions to the constructor (`new Readable({ read() {} })`). A source calls `this.push(chunk)` and `this.push(null)` for the end; a sink calls the `callback` of `_write` when the chunk is processed — until then the next chunk is not passed.

```js
import { Readable } from 'node:stream';

const counter = new Readable({
  objectMode: true,
  read() {
    this.n = (this.n ?? 0) + 1;
    this.push(this.n <= 3 ? { n: this.n } : null);
  },
});
```

## Interview questions

- Name four stream types and explain how `Duplex` differs from `Transform`.
- What is `highWaterMark`, and is it a hard limit?
- How does a `Readable` switch between paused and flowing modes? When can data be lost?
- Why is `for await` over a stream convenient, and what happens on `break`?
- How do the `'end'`, `'finish'` and `'close'` events differ?
