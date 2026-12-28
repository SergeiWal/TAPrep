## What happens to an uncaught error

When an exception reaches the top of the stack and nobody catches it, Node.js emits `process.on('uncaughtException')`. With no listener the process prints the stack to stderr and exits with code `1`.

Promises follow a similar path. A Promise rejected without a handler is considered **unhandled** by the end of the current microtask queue, and Node.js emits the `unhandledRejection` event. What happens next is set by the `--unhandled-rejections` flag. Since Node.js 15 the default mode is `throw`: if nobody listens to `unhandledRejection`, the rejection is raised as an uncaught exception and crashes the process. Before version 15 Node.js only printed a warning, and many services lived for years with silently lost errors.

| Mode | Behaviour |
|---|---|
| `throw` (default) | `unhandledRejection` is emitted; with no listener it becomes an exception and the process crashes |
| `strict` | Raised as an exception immediately, even when a listener exists |
| `warn` | Only a warning, the process keeps running |
| `warn-with-error-code` | A warning plus `process.exitCode = 1` |
| `none` | Silence |

```js
async function main() {
  const user = await loadUser(); // throws
}
main(); // no .catch — Node.js 15+ crashes the process
```

The fix is to handle the rejection where the chain starts: `main().catch(handleFatal)` or an `await` inside a context that is already handled.

## Why crashing is right

It is tempting to install a global handler and "keep going":

```js
process.on('uncaughtException', (err) => {
  console.error(err); // and that's it — the process lives on. A bad idea.
});
```

The documentation warns explicitly: after `uncaughtException` the process state is unreliable. The exception may have interrupted a function halfway — between taking and releasing a lock, between opening a file and closing it, between debiting and crediting money. Pooled connections may be left half-open. Carrying on turns one visible failure into slow data corruption and leaks that are impossible to debug later.

So the correct scheme is:

1. The global handler logs the error and records metrics (synchronously or with a short timeout).
2. The process exits with a non-zero code.
3. A supervisor — Kubernetes, Docker with a `restart` policy, systemd, PM2 — starts a fresh instance.
4. Meanwhile the load balancer routes traffic to the other instances.

```js
process.on('uncaughtException', (err, origin) => {
  logger.fatal({ err, origin }, 'uncaught exception');
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  throw reason; // forward to uncaughtException — a single place
});
```

A global handler is the last line of defence, not an error-handling mechanism. Operational errors must be caught where they happen.

## Graceful shutdown

A restart is a routine event too: deploys, scaling, moving a pod. The orchestrator sends the process **SIGTERM** and waits for a grace period (10 seconds by default in Docker, 30 in Kubernetes), then sends **SIGKILL**, which cannot be caught. In that window the service must finish its work properly:

```js
const server = http.createServer(app).listen(3000);

process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down');
  server.close();                // stop accepting new connections
  server.closeIdleConnections(); // close idle keep-alive sockets
  const timer = setTimeout(() => process.exit(1), 10_000);
  timer.unref();
  await queue.stop();            // wait for jobs in progress
  await db.end();                // close the connection pool
  process.exit(0);
});
```

Order matters: stop taking new work first, then wait for the current work, then release resources. The safety timer guarantees that a stuck request cannot delay the shutdown forever; `unref()` keeps the timer itself from holding the process alive.

Two common traps:

- **PID 1 in a container.** If Node.js runs through `sh -c "node server.js"` (the shell form of `CMD`), the shell receives the signal and does not forward it. The process is killed by SIGKILL after the timeout. The fix is the exec form `CMD ["node", "server.js"]` or an init process such as `tini`.
- **`npm start` as the entrypoint.** npm does not always forward signals either — in a container run `node` directly.

## `process.exit()` or `process.exitCode`

`process.exit(code)` ends the process immediately: pending callbacks and asynchronous writes to stdout (when it is a pipe) may be lost. If you only need to report an exit code and let the event loop drain naturally, set `process.exitCode = 1` and schedule no new work.

## Interview questions

- What does Node.js do with a rejected Promise that has no handler, and how did that change in version 15?
- Why must you not keep running after `uncaughtException`?
- Describe a graceful shutdown of an HTTP server on SIGTERM. In what order do you release resources?
- Why might a process in a container never receive SIGTERM?
- How does `process.exit(1)` differ from `process.exitCode = 1`?
