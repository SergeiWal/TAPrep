## The container lifecycle

A container moves through the states `created` → `running` → `exited`, and can also be `paused` or `restarting`. The main commands:

| Command | What it does |
|---|---|
| `docker create` | Creates a container from an image without starting it |
| `docker run` | `create` + `start`; `-d` runs it in the background, `--rm` removes it on exit |
| `docker start` / `restart` | Starts an existing container; its writable layer is kept |
| `docker stop` | Graceful stop: a signal, a wait, then `SIGKILL` |
| `docker kill` | Sends a signal immediately, `SIGKILL` by default |
| `docker rm` | Removes a stopped container together with its writable layer |

## Stopping and signals

`docker stop` sends the container's main process (PID 1) `SIGTERM` — or the signal set by the Dockerfile `STOPSIGNAL` instruction — and waits. If the process has not exited within the grace period (10 seconds by default), Docker sends `SIGKILL`, which cannot be caught.

```bash
docker stop -t 30 api              # allow 30 seconds for a graceful shutdown
docker kill --signal=SIGHUP nginx  # send an arbitrary signal
```

The application must handle `SIGTERM`: stop accepting new requests, finish the current ones, close database connections and exit. If the signal never reaches the application — for example because it was started through `sh -c` by a shell-form `CMD` — every `docker stop` takes the full 10 seconds and ends with `SIGKILL`.

## Exit codes

A container's exit code is the exit code of its main process. If the process was killed by a signal, the code is `128 + signal number`.

| Code | Meaning |
|---|---|
| `0` | Normal exit |
| `1` | Application error |
| `125` | `docker run` itself failed (bad flag, missing resource) |
| `126` | The command was found but cannot be executed (no `+x` permission) |
| `127` | The command was not found |
| `137` | `128 + 9`: `SIGKILL` — the OOM killer, `docker kill`, or the `docker stop` timeout expired |
| `143` | `128 + 15`: the process was terminated by `SIGTERM` without handling it itself |

To tell an OOM kill from a manual `kill`, check the flag in the container state:

```bash
docker inspect --format '{{.State.ExitCode}} {{.State.OOMKilled}}' api
```

## Debugging tools

- `docker ps -a` — every container, including exited ones, with its status and exit code.
- `docker logs -f --tail 100 api` — the `stdout` and `stderr` of the main process. Logs remain available for a stopped container until it is removed. That is why an application in a container logs to the standard streams rather than to files.
- `docker exec -it api sh` — start an extra process in a running container (in the same namespaces). `exec` does not work on a stopped container.
- `docker inspect api` — the full configuration and state: networks, IP, mounts, environment, health, why it stopped.
- `docker stats` — live CPU, memory, network and disk usage per container.
- `docker events` — the daemon's event stream: create, start, die, oom, health_status.
- `docker cp api:/app/config.json .` — copy a file out of a container, even a stopped one.
- `docker top api` — the container's processes as seen from the host.

## A container dies right after start

A typical situation: a container starts and goes to `exited` a second later, so you cannot `exec` into it. The procedure:

1. `docker ps -a` — the exit code. `127` or `126` point to a wrong command or permissions, `137` to memory.
2. `docker logs <id>` — the application's error message.
3. `docker inspect <id>` — the command, environment variables and mounts that were actually applied.
4. Start the image with a shell instead of the application and check the environment by hand:

```bash
docker run --rm -it --entrypoint sh my-app:1.0
# inside: ls -la /app, env, which node, run the command manually
```

`--entrypoint` replaces the image's `ENTRYPOINT` and clears its `CMD`, so an interactive shell starts instead of the application. Distroless images have no shell; for them there is `docker debug`, or a temporary debugging container in the same pid and network namespaces: `docker run -it --pid=container:api --network=container:api busybox`.

## Interview questions

- What happens on `docker stop`, and how does it differ from `docker kill`?
- What do exit codes 137 and 143 mean? How do you tell that the OOM killer stopped a container?
- A container exits immediately after start. How do you find the cause?
- Why does `docker exec` not work for a crashed container, and what do you do instead?
- Why should an application in a container log to `stdout` rather than to a file?
