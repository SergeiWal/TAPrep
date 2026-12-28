## Running is not the same as ready

Docker knows only whether the main process of a container is alive. A Postgres container is "running" a few hundred milliseconds after start, while the server is still initializing the data directory and refuses connections. A Node.js API may be running but stuck in a deadlock or unable to reach its database. A **healthcheck** gives Docker a command that answers the real question: can this container do its job?

## `HEALTHCHECK` in a Dockerfile

```dockerfile
HEALTHCHECK --interval=30s --timeout=3s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/health || exit 1
```

| Option | Default | Meaning |
|---|---|---|
| `--interval` | 30s | Time between checks |
| `--timeout` | 30s | A check that runs longer counts as failed |
| `--start-period` | 0s | Grace period after start: failures do not count, but the first success marks the container healthy |
| `--start-interval` | 5s | Interval between checks during the start period |
| `--retries` | 3 | Consecutive failures needed to become `unhealthy` |

The command's exit code decides: `0` is success, `1` is failure. The container status goes `starting` → `healthy`, and becomes `unhealthy` after `retries` consecutive failures. `docker ps` shows it, and `docker inspect --format '{{json .State.Health}}' app` shows the last results with their output. Only one `HEALTHCHECK` per image counts (the last one), and `HEALTHCHECK NONE` disables one inherited from the base image.

The command runs **inside the container**, so the tool must exist there. `curl` is missing from Alpine and distroless images; use BusyBox `wget`, a tiny binary, or the runtime itself (`CMD ["node", "healthcheck.js"]`). Check `127.0.0.1` rather than `localhost` if the server listens only on IPv4. Keep the check cheap: it runs every interval for the whole life of the container.

## Healthchecks in Compose and `depends_on`

```yaml
services:
  db:
    image: postgres:17
    environment:
      POSTGRES_PASSWORD: example
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 3s
      retries: 5
      start_period: 10s

  migrate:
    image: shop-api
    command: ["npm", "run", "migrate"]
    depends_on:
      db:
        condition: service_healthy

  api:
    image: shop-api
    depends_on:
      db:
        condition: service_healthy
      migrate:
        condition: service_completed_successfully
    restart: unless-stopped
```

`test` takes `["CMD", "prog", "arg"]` (exec form, no shell), `["CMD-SHELL", "command string"]` (runs through `/bin/sh -c`) or `NONE`. Compose's `healthcheck` overrides the image's `HEALTHCHECK`.

The long form of `depends_on` accepts a **condition**:

| Condition | Compose waits until the dependency… |
|---|---|
| `service_started` (default, also the short list form) | has been started |
| `service_healthy` | reports `healthy` (it must define a healthcheck) |
| `service_completed_successfully` | has exited with code 0, for one-off jobs such as migrations |

`depends_on` orders only `docker compose up`. If the database restarts later, the API is not stopped or delayed. Applications still need to retry connections at startup and reconnect after failures; a healthcheck makes the first start predictable, it does not replace resilience.

## Restart policies

A restart policy tells the Docker daemon what to do when the container's main process exits:

| Policy | Behaviour |
|---|---|
| `no` (default) | Never restart |
| `on-failure[:max-retries]` | Restart only after a non-zero exit code, optionally at most N times |
| `always` | Restart whenever the process exits; after a manual stop, the container comes back when the daemon restarts |
| `unless-stopped` | Like `always`, but a container that was stopped stays stopped after a daemon restart |

```bash
docker run -d --restart unless-stopped --name api shop-api
docker update --restart on-failure:5 api
```

Details worth knowing:

- A **manual `docker stop`** never triggers a restart; the policy is ignored until the daemon restarts or the container is started again.
- A policy takes effect only after the container has been up for at least 10 seconds, which keeps a container that crashes immediately from spinning without pause. Docker also increases the delay between restarts.
- Plain Docker **does not restart unhealthy containers**: the restart policy reacts to the process exiting, not to the health status. Swarm and Kubernetes (liveness probes) replace unhealthy instances; with plain Docker, the application must exit when it is broken, or an external tool must act on the health status.
- `on-failure` does not restart a process that exited with code 0, so a job that finishes normally stays finished; `always` would rerun it forever.

## Choosing a combination

- Long-running services: `restart: unless-stopped` plus a healthcheck, so the status is visible and dependents can wait for it.
- One-off jobs (migrations, seeders): no restart or `on-failure:3`, and dependents use `service_completed_successfully`.
- Databases: a healthcheck based on the database's own readiness tool (`pg_isready`, `mysqladmin ping`, `redis-cli ping`), not on an open TCP port.

## Interview questions

- Why is a running container not necessarily ready, and how does a healthcheck express readiness?
- What do `interval`, `timeout`, `retries` and `start_period` control?
- What is the difference between `service_started`, `service_healthy` and `service_completed_successfully`?
- Compare `always` and `unless-stopped`. What happens after `docker stop`?
- Does Docker restart a container that became `unhealthy`?
