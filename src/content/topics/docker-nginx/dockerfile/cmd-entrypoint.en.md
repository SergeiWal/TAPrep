## Two instructions, one command

The process that starts in a container is made of two parts of the image configuration:

- **`ENTRYPOINT`** — the executable that always runs;
- **`CMD`** — the default arguments. Without an `ENTRYPOINT`, `CMD` is the command itself.

The arguments of `docker run image arg1 arg2` **replace `CMD`**, while `ENTRYPOINT` stays. `ENTRYPOINT` is replaced only by the `--entrypoint` flag, and doing so clears the image `CMD`.

```dockerfile
ENTRYPOINT ["node"]
CMD ["server.js"]
```

```bash
docker run app                 # node server.js
docker run app worker.js       # node worker.js
docker run --entrypoint sh app # sh
```

## Exec form and shell form

`CMD`, `ENTRYPOINT` and `RUN` each have two forms:

| | Exec form | Shell form |
|---|---|---|
| Syntax | `CMD ["node", "server.js"]` | `CMD node server.js` |
| How it starts | Directly through `exec`, no shell | `/bin/sh -c "node server.js"` |
| PID 1 | Your process | `sh` (some shells `exec` the last command themselves, but you cannot rely on it) |
| Signals from `docker stop` | Reach the application | Go to `sh`; nobody forwards them to the application |
| `$VAR` substitution | No, call a shell explicitly | Yes |
| Needs a shell in the image | No (works in distroless and `scratch`) | Yes |

The exec form is a JSON array, so strings take **double** quotes. `CMD ['node', 'server.js']` with single quotes is invalid JSON, and Docker silently treats the line as shell form.

## How CMD and ENTRYPOINT combine

| | No `ENTRYPOINT` | `ENTRYPOINT e1 p1` (shell) | `ENTRYPOINT ["e1", "p1"]` (exec) |
|---|---|---|---|
| No `CMD` | Error: nothing to run | `/bin/sh -c e1 p1` | `e1 p1` |
| `CMD ["c1", "p2"]` | `c1 p2` | `/bin/sh -c e1 p1` | `e1 p1 c1 p2` |
| `CMD c1 p2` | `/bin/sh -c c1 p2` | `/bin/sh -c e1 p1` | `e1 p1 /bin/sh -c c1 p2` |

The key point of the table: a shell-form `ENTRYPOINT` ignores both `CMD` and the `docker run` arguments. For `CMD` to serve as arguments, `ENTRYPOINT` must use the exec form. One more detail: if the base image set a `CMD` and you declare your own `ENTRYPOINT`, the inherited `CMD` is reset.

## PID 1 and signals

The process with PID 1 is special in Linux: the kernel does not apply default signal actions to it. If the application has not installed its own `SIGTERM` handler, the signal is simply ignored. The result: `docker stop` waits 10 seconds and kills the container with `SIGKILL`, the exit code is 137, and in-flight requests are lost.

PID 1's second duty is reaping exited child processes; otherwise zombies pile up. The fixes:

- start the application in exec form and handle `SIGTERM` in code (`process.on('SIGTERM', …)` in Node.js);
- use a minimal init: `docker run --init` injects `tini`, which becomes PID 1, forwards signals to the application and reaps zombies. In an image this is `ENTRYPOINT ["/sbin/tini", "--", "node", "server.js"]`;
- change the stop signal with `STOPSIGNAL` if the application expects another one (for example `SIGQUIT` for a graceful nginx shutdown).

## The entrypoint script and `exec "$@"`

A common pattern is a script that prepares the environment (migrations, rendering a config from environment variables) and then hands control to the main command:

```sh
#!/bin/sh
set -e
envsubst < /etc/app.conf.template > /etc/app.conf
exec "$@"
```

```dockerfile
COPY --chmod=755 docker-entrypoint.sh /usr/local/bin/
ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["node", "server.js"]
```

`"$@"` is the script's arguments, that is, `CMD` or the `docker run` arguments. `exec` replaces the shell process with the application, so the application becomes PID 1 and receives signals directly. Without `exec` the script would stay PID 1 and the application would be its child, which `SIGTERM` never reaches. The official `postgres`, `nginx` and `node` images work this way.

## What to choose

- The image is a tool with a fixed program (`curl`, a linter): `ENTRYPOINT ["tool"]`, `CMD ["--help"]`.
- The image is a service: `CMD ["node", "server.js"]`, or an entrypoint script with `exec "$@"` and a default `CMD`.
- Always the exec form unless there is a strong reason for a shell.

## Interview questions

- How does `CMD` differ from `ENTRYPOINT`, and what happens to each on `docker run image args`?
- How does the exec form differ from the shell form? Why does the shell form break graceful shutdown?
- Why can PID 1 in a container ignore `SIGTERM`, and how does `--init` help?
- Why does an entrypoint script end with `exec "$@"`?
- What runs with `ENTRYPOINT ["nginx"]` and `CMD ["-g", "daemon off;"]`?
