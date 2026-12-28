## Why start processes

The `node:child_process` module starts other programs: utilities (`git`, `ffmpeg`, `convert`), scripts in other languages or another Node.js instance. A child process has its own memory and its own event loop, so its crash or long run does not block the parent. The price: starting a process costs tens of milliseconds and megabytes of memory, and data travels through streams or IPC rather than shared memory.

## Four ways to start one

| Function | Shell | Output | When to use |
|---|---|---|---|
| `spawn(cmd, args)` | No (by default) | `stdout`/`stderr` streams | Large or streaming output, long-running processes |
| `exec(command)` | Yes, `/bin/sh -c` | Whole buffer in a callback | A short command with `|` pipes, your own string |
| `execFile(file, args)` | No | Whole buffer in a callback | Running a program with arguments and small output |
| `fork(modulePath)` | No | Streams + an IPC channel | Another Node.js process that exchanges messages |

Each asynchronous function has a synchronous variant (`spawnSync`, `execSync`, `execFileSync`). They block the event loop until the process exits and suit CLI scripts, not servers.

### spawn

```js
import { spawn } from 'node:child_process';

const child = spawn('ffmpeg', ['-i', 'in.mp4', '-f', 'mp3', 'pipe:1']);
child.stdout.pipe(fs.createWriteStream('out.mp3'));
child.stderr.on('data', (chunk) => log.debug(chunk.toString()));
child.on('error', (err) => log.error(err)); // e.g. ENOENT: the program is missing
child.on('close', (code, signal) => log.info({ code, signal }));
```

`spawn` hands output over as streams, so it copes with gigabytes of data without growing memory. The `'error'` event means the process could not be started or killed; a non-zero exit code arrives in `'exit'`/`'close'`, not in `'error'`.

### exec and execFile

`exec` and `execFile` collect all output into a buffer and pass it to the callback. The buffer is capped by the `maxBuffer` option (1 MB by default); when output exceeds it, the process is killed and an error is returned. Both have promisified forms through `util.promisify`.

## The shell danger: command injection

`exec` hands the whole string to a shell. If user data ends up in the string, the shell interprets its special characters:

```js
// Vulnerable: filename = "photo.jpg; rm -rf ~"
exec(`convert ${filename} out.png`);

// Safe: arguments go as an array, there is no shell
execFile('convert', [filename, 'out.png']);
```

With an argument array, `;`, `|`, `$()` and spaces stay part of a single argument and are never executed. The rule is simple: for user data use `execFile` or `spawn` without `shell: true`. The `shell: true` option of `spawn` brings back the same vulnerability as `exec`. An argument starting with `-` may still be read by the program as a flag, so validate input and, where the program supports it, separate it with a `--` marker.

## stdio

The `stdio` option decides where the child's standard streams go:

- `'pipe'` (default) — the parent gets `child.stdin`, `child.stdout`, `child.stderr`;
- `'inherit'` — the child writes straight to the parent's terminal, handy for CLI wrappers;
- `'ignore'` — output is discarded;
- `'ipc'` — an extra message channel.

With `'pipe'` you must consume the output: when the pipe buffer fills up (typically 64 KB), the child blocks on write and appears to hang.

## fork and IPC

`fork('worker.js')` starts a new Node.js process and opens an IPC channel between it and the parent:

```js
// parent.js
const child = fork('./worker.js');
child.send({ task: 'resize', file: 'a.jpg' });
child.on('message', (msg) => console.log('done', msg));

// worker.js
process.on('message', async (msg) => {
  const result = await resize(msg.file);
  process.send({ ok: true, result });
});
```

Messages are serialized (JSON by default, structured clone with `serialization: 'advanced'`), so you cannot send a function or an open database connection. IPC can pass a server socket or handle — the `cluster` module is built on that.

## Cancellation and timeouts

A child can be stopped with `child.kill('SIGTERM')`, with the `timeout` option of `exec`/`execFile`, or with a `signal` from an `AbortController`: on abort the process receives `killSignal`. A running child does not die with its parent when the parent crashes, so long-lived children should be stopped in the shutdown handler.

## Interview questions

- How does `spawn` differ from `exec`, and when do you pick each?
- How does command injection through `exec` happen, and how do you avoid it?
- How does `fork` differ from `spawn('node', [...])`?
- Why can a child with `stdio: 'pipe'` hang when its output is not read?
- What can and cannot be sent over the IPC channel?
