## Three styles of the same API

The `node:fs` module exposes almost every operation in three forms:

```js
import fs from 'node:fs';
import { readFile } from 'node:fs/promises';

const a = fs.readFileSync('config.json', 'utf8');            // synchronous
fs.readFile('config.json', 'utf8', (err, b) => { /* ... */ }); // callback
const c = await readFile('config.json', 'utf8');             // promise
```

| Style | Blocks the event loop | Errors | Where it fits |
|---|---|---|---|
| `*Sync` | **Yes**, until the operation finishes | `throw` | Startup code, CLI scripts, build tools |
| Callback | No | First argument `err` | Legacy code, the fastest path in hot loops |
| `fs/promises` | No | Rejected promise, `try/catch` with `await` | Default for application code |

A synchronous call in a request handler stops the whole server: while one request waits for the disk, no other request, timer or socket is served. Reading a config with `readFileSync` at startup is fine; reading a template with it on every request is not.

## Where the work happens

Unlike network sockets, which are non-blocking at the OS level and served by epoll/kqueue/IOCP, most file system operations are blocking system calls. libuv runs them in its **thread pool** — 4 threads by default, configured by `UV_THREADPOOL_SIZE` before the pool is first used. The same pool serves `dns.lookup`, `crypto.pbkdf2`, `zlib`. So hundreds of concurrent `readFile` calls queue up behind 4 threads, and a slow network disk can delay unrelated `crypto` work. Large numbers of parallel file operations are better limited explicitly.

## Whole file or stream

`readFile` and `writeFile` keep the whole content in memory. For a 2 KB config this is ideal; for a multi-gigabyte log it means gigabytes of memory, and a file larger than the maximum `Buffer` size cannot be read this way at all. For large files use streams:

```js
import { createReadStream, createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';

await pipeline(createReadStream('big.log'), createGzip(), createWriteStream('big.log.gz'));
```

`createReadStream(path, { start, end })` reads a byte range (both ends inclusive) — this is how HTTP `Range` requests for video are served. For reading a file line by line there is `readline.createInterface({ input: createReadStream(path) })` with `for await`.

## File descriptors and FileHandle

`fs.open` returns a file descriptor — a small integer the OS uses to identify an open file. The promise API wraps it in a `FileHandle` with methods `read`, `write`, `stat`, `close`. Descriptors are a limited resource (`ulimit -n`): if they are not closed, the process eventually fails with `EMFILE: too many open files`. Close them in `finally`:

```js
const file = await open('data.bin', 'r');
try {
  const { bytesRead } = await file.read(Buffer.alloc(16), 0, 16, 0);
} finally {
  await file.close();
}
```

## Races: check, then act

```js
// Wrong: the file may disappear or appear between the two calls
if (fs.existsSync(path)) {
  data = await readFile(path);
}
```

Between the check and the action another process can delete, create or replace the file (a TOCTOU race — time of check to time of use). The correct pattern is to perform the operation and handle the error code:

```js
try {
  data = await readFile(path);
} catch (err) {
  if (err.code !== 'ENOENT') throw err;
  data = null;
}
```

Useful flags: `'wx'` creates a file and fails with `EEXIST` if it exists (an atomic "create only if absent", handy for lock files); `'a'` appends. `writeFile` is not atomic: a crash in the middle leaves a half-written file. For safe replacement write to a temporary file in the same directory and `rename` it over the target — on POSIX, a rename within one file system is atomic.

## Watching files

`fs.watch` uses OS mechanisms (inotify, FSEvents, ReadDirectoryChangesW), and its behaviour differs between platforms: the event types are only `'rename'` and `'change'`, one save in an editor can produce several events, the `filename` argument is not guaranteed, and network or virtual file systems may not report changes at all. `fs.watchFile` polls with `stat` — portable but slower and more expensive. For production tooling, libraries such as chokidar smooth over these differences; in your own code, debounce events and re-read the actual state instead of trusting the event type.

## Common error codes

| Code | Meaning |
|---|---|
| `ENOENT` | No such file or directory |
| `EEXIST` | Already exists (`'wx'`, `mkdir` without `recursive`) |
| `EACCES` / `EPERM` | No permission |
| `EISDIR` / `ENOTDIR` | A directory where a file was expected, or the reverse |
| `EMFILE` | Too many open descriptors |

## Interview questions

- Why is `readFileSync` acceptable at startup but harmful inside a request handler?
- Where are file operations executed in Node, and what does the thread pool size affect?
- When do you choose `readFile` and when `createReadStream`?
- What is wrong with `existsSync` followed by `readFile`, and how should it be written?
- How do you replace a file's content so that a crash never leaves it half-written?
