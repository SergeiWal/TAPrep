## Why pipe() is not enough

`a.pipe(b).pipe(c)` handles backpressure, but not failures. If `c` emits `'error'`, `a` and `b` are not destroyed: the file descriptor of the source stays open, the gzip buffer stays in memory, and if `b` has no `'error'` listener, the process crashes. Correct code with `pipe()` needs an `'error'` handler on every stream and manual `destroy()` calls — and almost nobody writes it.

## stream.pipeline

`pipeline(source, ...transforms, destination, callback)` connects the streams with `pipe` semantics and adds what is missing:

- when any stream fails or closes prematurely, **all** streams are destroyed;
- the callback is called exactly once — with an error or without;
- `'error'` listeners are attached for you.

The promise version from `node:stream/promises` is the default choice in modern code:

```js
import { pipeline } from 'node:stream/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import { createGzip } from 'node:zlib';

await pipeline(
  createReadStream('access.log'),
  createGzip(),
  createWriteStream('access.log.gz'),
);
```

If the disk is full and the write stream fails, the read stream and gzip are destroyed and `await` throws. `pipeline` also accepts `{ signal }`: aborting the signal destroys the chain with an `AbortError`.

## Generators as pipeline stages

`pipeline` accepts not only streams but also iterables and **async generator functions**. A stage function receives the previous stage as an async iterable and returns an async iterable:

```js
await pipeline(
  createReadStream('users.ndjson', { encoding: 'utf8' }),
  async function* (source) {
    let tail = '';
    for await (const chunk of source) {
      const lines = (tail + chunk).split('\n');
      tail = lines.pop();
      for (const line of lines) if (line) yield JSON.parse(line);
    }
    if (tail) yield JSON.parse(tail);
  },
  async function* (users) {
    for await (const user of users) {
      if (user.active) yield `${user.email}\n`;
    }
  },
  createWriteStream('emails.txt'),
);
```

Backpressure works here too: a generator is not resumed until the next stage asks for a value. If a later stage throws, the `for await` in the earlier generator ends abruptly, its iterator's `return()` is called, and the source stream is destroyed.

## Object mode

By default streams carry only `Buffer`, `string` or `Uint8Array`. A stream created with `objectMode: true` carries any JavaScript values except `null` (it means "end of stream"). In object mode:

- `highWaterMark` counts objects (16 by default), not bytes;
- one `push` is one element — objects are not merged or split;
- for a `Transform` the modes of the sides can differ: `readableObjectMode` and `writableObjectMode`. A CSV parser takes bytes and gives objects.

Object-mode streams are convenient for processing records: rows from a database cursor, parsed log lines, events. Connecting an object-mode output to a byte-mode input (for example, a file) fails with `ERR_INVALID_ARG_TYPE` — the last stage must serialize objects into strings.

## Writing a Transform

```js
import { Transform } from 'node:stream';

const toUpper = new Transform({
  transform(chunk, encoding, callback) {
    callback(null, chunk.toString().toUpperCase());
  },
  flush(callback) {
    this.push('\n-- end --\n');
    callback();
  },
});
```

- `transform(chunk, encoding, callback)` is called for each input chunk. Output is passed via `this.push(data)` (any number of times) or as the second argument of `callback`. Calling `callback(err)` fails the stream.
- `flush(callback)` is called after the input ended, before `'end'` on the output — the place to emit buffered remainders (a last incomplete line, a CSV row without a newline).
- Until `callback` is called, the next chunk is not passed: this is how a transform with async work inside stays sequential.

## Choosing a tool

| Need | Tool |
|---|---|
| Connect existing streams | `pipeline` from `node:stream/promises` |
| Simple per-record logic | Async generator stage inside `pipeline` |
| Reusable component with its own options | `Transform` subclass |
| Stream from an array or generator | `Readable.from()` |
| Wait for one stream to finish | `finished` from `node:stream/promises` |
| Map/filter on a readable | `readable.map()`, `readable.filter()` (experimental helpers) |

## Interview questions

- Why is `a.pipe(b).pipe(c)` dangerous on errors, and what does `pipeline` do differently?
- How does a stage written as an async generator respect backpressure?
- What changes in object mode: what does `highWaterMark` count, why is `null` not allowed?
- What are `transform` and `flush` for in a `Transform`, and when is the second one needed?
- How do you cancel a running `pipeline`?
