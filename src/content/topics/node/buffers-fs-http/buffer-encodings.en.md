## What Buffer is

JavaScript strings are sequences of UTF-16 code units; files, sockets and hashes work with bytes. `Buffer` is Node's type for a fixed-size sequence of bytes. Since Node 4 `Buffer` is a subclass of `Uint8Array`, so every API that accepts a `Uint8Array` accepts a `Buffer`, and indexing returns a number from 0 to 255. Buffer memory lives outside the V8 heap (it is counted in `external` and `arrayBuffers` of `process.memoryUsage()`).

`Buffer` adds to `Uint8Array` what typed arrays lack: conversion to and from strings in different encodings, reading and writing integers (`readUInt32BE`, `writeInt16LE`), `Buffer.concat`, `equals`, `compare`, search with `indexOf`.

## Creating buffers

| Call | What you get |
|---|---|
| `Buffer.alloc(size)` | Zero-filled buffer — safe |
| `Buffer.allocUnsafe(size)` | Uninitialized memory — faster, may contain old data |
| `Buffer.from('text', 'utf8')` | Bytes of a string in the given encoding |
| `Buffer.from([0x68, 0x69])` | Bytes from an array of numbers (each taken modulo 256) |
| `Buffer.from(arrayBuffer, offset, length)` | View of existing memory, without copying |
| `Buffer.concat([a, b])` | New buffer with the contents of several |

`allocUnsafe` is faster because it skips zero-filling, and small buffers are carved from a shared pre-allocated pool (`Buffer.poolSize`, 8 KiB). The price: the buffer may contain fragments of previously used memory — other users' requests, tokens. Such a buffer must be fully overwritten before it is sent anywhere. The deprecated `new Buffer(n)` constructor did the same, which once caused real data leaks; that is why it was replaced by explicit `alloc` / `allocUnsafe`.

## Encodings

`buf.toString(encoding)` and `Buffer.from(string, encoding)` support:

| Encoding | Bytes per character | Typical use |
|---|---|---|
| `utf8` (default) | 1–4 | Text, JSON, HTTP bodies |
| `utf16le` | 2 or 4 | Windows APIs, some binary formats |
| `latin1` (`binary`) | 1, only code points 0–255 | Legacy protocols |
| `ascii` | 1, 7 bits | Rarely needed |
| `base64` / `base64url` | 4 chars per 3 bytes | Binary data in text: JSON, headers, data URLs |
| `hex` | 2 chars per byte | Hashes, debugging output |

`base64` grows data by about a third, `hex` doubles it. `base64url` replaces `+` and `/` with `-` and `_` and drops padding, which is needed for URLs and JWTs. On decoding, invalid characters are not an error: `Buffer.from('zz', 'hex')` returns an empty buffer, decoding stops at the first invalid pair. Validate input yourself when it matters.

## String length vs byte length

```js
'héllo'.length;              // 5 UTF-16 code units
Buffer.byteLength('héllo');  // 6 bytes: é takes 2 in UTF-8
'😀'.length;                 // 2: a surrogate pair
Buffer.byteLength('😀');     // 4
```

`Content-Length`, database column sizes, protocol limits are measured in bytes. Computing them with `string.length` breaks for any non-ASCII text — a classic bug that only shows on Cyrillic or emoji.

## slice and subarray share memory

```js
const whole = Buffer.from('hello');
const part = whole.subarray(0, 2);
part[0] = 0x4a; // 'J'
whole.toString(); // 'Jello'
```

`buf.subarray()` and the deprecated `buf.slice()` return a **view** of the same memory, without copying. This is fast but has two consequences: a change through one view is visible in the other, and a small slice keeps the whole large buffer alive (for example, a 10-byte header cut from a 64 KiB chunk keeps all 64 KiB in memory). When you need an independent copy, use `Buffer.from(part)` or `Uint8Array.prototype.slice.call(buf, ...)`. Note the inconsistency: `Uint8Array.prototype.slice` copies, `Buffer.prototype.slice` does not — one reason `slice` on Buffer is deprecated.

## Multibyte characters across chunks

A stream delivers bytes in chunks of arbitrary size, and a chunk boundary can fall in the middle of a UTF-8 character:

```js
const euro = Buffer.from('€'); // e2 82 ac
euro.subarray(0, 1).toString() + euro.subarray(1).toString();
// '���' — three replacement characters instead of '€'
```

Calling `chunk.toString()` on each chunk and concatenating produces `�` replacement characters. Correct options:

- `readable.setEncoding('utf8')` — the stream then emits strings and handles boundaries itself;
- `StringDecoder` from `node:string_decoder`: `decoder.write(chunk)` returns only complete characters and keeps the incomplete tail until the next chunk, `decoder.end()` flushes the remainder;
- `TextDecoder` with `{ stream: true }` — the same in the web-standard API;
- collect all chunks and call `Buffer.concat(chunks).toString()` once — fine for small bodies.

## Interview questions

- How does `Buffer` relate to `Uint8Array`, and where is its memory allocated?
- Why is `Buffer.allocUnsafe` faster than `Buffer.alloc`, and what is the risk?
- Why is `'😀'.length` 2 and `Buffer.byteLength('😀')` 4? Where does this difference cause bugs?
- What does `subarray` return, and how can a small slice cause a memory leak?
- What goes wrong when each stream chunk is converted with `toString()` separately, and how is it fixed?
