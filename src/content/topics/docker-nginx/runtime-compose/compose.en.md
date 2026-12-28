## What Compose is for

An application rarely is one container: an API, a database, a cache, a reverse proxy, a worker. Starting them with `docker run` means repeating networks, volumes, environment variables and start order by hand. **Docker Compose** describes the whole set in one YAML file and manages it as one **project**: `docker compose up` creates the network, volumes and containers; `docker compose down` removes them.

The preferred file name is `compose.yaml` (`docker-compose.yml` still works). The top-level `version:` key is obsolete and ignored by Compose v2.

## A typical file

```yaml
name: shop

services:
  api:
    build:
      context: ./api
      target: runtime
      args:
        NODE_VERSION: "22"
    image: registry.example.com/shop-api:${TAG:-dev}
    ports:
      - "127.0.0.1:3000:3000"
    environment:
      DATABASE_URL: postgres://shop:shop@db:5432/shop
      LOG_LEVEL: info
    env_file:
      - ./api/.env.local
    depends_on:
      - db
    networks: [backend, frontend]

  db:
    image: postgres:17
    environment:
      POSTGRES_USER: shop
      POSTGRES_PASSWORD: shop
    volumes:
      - pgdata:/var/lib/postgresql/data
    networks: [backend]

  adminer:
    image: adminer:4
    ports: ["8081:8080"]
    profiles: [debug]
    networks: [backend]

volumes:
  pgdata:

networks:
  backend:
  frontend:
```

## The main keys

| Key | Meaning |
|---|---|
| `image` | Image to run; with `build`, also the tag given to the built image |
| `build` | Build context, `dockerfile`, `target` stage and `args` |
| `ports` | Published ports, the same `host:container` syntax as `-p` |
| `expose` | Documents a container port for other services; publishes nothing |
| `environment` | Variables passed to the container |
| `env_file` | A file of `KEY=value` lines passed to the container |
| `volumes` | Named volumes (`pgdata:/path`), bind mounts (`./src:/app/src`), with `:ro` when needed |
| `networks` | Networks the service joins; without it, the project's `default` network |
| `depends_on` | Start order, optionally waiting for a condition |
| `profiles` | The service starts only when one of its profiles is enabled |
| `restart`, `healthcheck` | Restart policy and health probe |

Services reach each other by **service name**: `api` connects to `db:5432`. Compose creates one network per project (`shop_default`) unless you declare your own networks, as the example does to keep `adminer` away from the frontend network.

## Two kinds of variables

This is a frequent interview trap:

- **Interpolation**: `${TAG:-dev}` in the file is replaced by Compose **before** anything starts. Values come from your shell environment and from a `.env` file in the project directory. `:-dev` gives a default, `:?message` makes the variable mandatory.
- **Container environment**: `environment` and `env_file` set variables **inside** the container.

The `.env` file feeds interpolation; it is not passed into containers unless a service also lists it in `env_file`. Neither mechanism is meant for real secrets in production: Compose `secrets` or the orchestrator's secret store mount them as files.

## Project name and override files

The project name prefixes every resource: `shop-api-1`, `shop_default`, `shop_pgdata`. It comes from the top-level `name`, `-p`, `COMPOSE_PROJECT_NAME` or, by default, the directory name. Two checkouts of one repo in folders with the same name share volumes unless you set different names.

Compose merges files: `compose.override.yaml` next to `compose.yaml` is applied automatically, which is the usual place for development settings (bind mounts, debug ports). `docker compose -f compose.yaml -f compose.prod.yaml up` merges explicitly chosen files: scalar values are replaced, lists such as `ports` are combined.

## Everyday commands

```bash
docker compose up -d --build        # build changed images, start in the background
docker compose ps                    # state and health of services
docker compose logs -f api           # follow logs of one service
docker compose exec db psql -U shop  # command in a running container
docker compose run --rm api npm test # one-off container for a service
docker compose --profile debug up -d # also start services of the debug profile
docker compose down                  # remove containers and networks, keep volumes
docker compose down -v               # also remove named volumes declared in the file
```

`up` is declarative: it compares the file with what is running and recreates only containers whose configuration or image changed. `down -v` deletes the database volume, so it is the command for a clean start, never a routine one on a stand that holds data.

## Limits

Compose runs everything on one Docker host. It does not reschedule containers on another machine, does not do rolling updates across hosts, and `depends_on` orders only the start of `up`. For several hosts and self-healing deployments teams move to Kubernetes or Swarm; for local development, CI and small single-server deployments Compose is usually enough.

## Interview questions

- What does `docker compose up` create, and what does `down -v` remove in addition to `down`?
- How do services in one Compose project find each other?
- What is the difference between the `.env` file and `env_file`?
- Where does the project name come from, and why does it matter for volumes?
- How do override files merge, and what are profiles for?
