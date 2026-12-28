## Each container has its own network stack

Docker puts every container into its own **network namespace**: its own interfaces, IP address, routing table and its own `localhost`. Inside a container, `localhost` is the container itself, not the host and not another container. Most networking bugs in Docker come from forgetting this.

Docker connects namespaces with **network drivers**:

| Driver | What it does | When to use |
|---|---|---|
| `bridge` | A virtual switch on the host; containers get private IPs and reach outside through NAT | The default for single-host setups |
| `host` | No separate namespace: the container uses the host's interfaces directly | Maximum network performance or many dynamic ports; full support on Linux |
| `none` | Only a loopback interface | Batch jobs that must have no network |
| `overlay` | A network spanning several hosts | Swarm services |
| `macvlan` / `ipvlan` | The container gets an address in the physical network | Legacy software that expects to be on the LAN |

## Default bridge versus a user-defined bridge

A container started without `--network` joins the **default bridge** network (`bridge`, interface `docker0`). A network you create yourself is a **user-defined bridge**:

```bash
docker network create app-net
docker run -d --name db --network app-net postgres:17
docker run -d --name api --network app-net -e DATABASE_HOST=db api:1.0
```

| | Default `bridge` | User-defined bridge |
|---|---|---|
| Name resolution | No: containers reach each other only by IP (or the deprecated `--link`) | Built-in DNS: container names and aliases resolve to IPs |
| Isolation | Every container without `--network` is on it | Only containers you attach |
| Attach/detach at runtime | No | `docker network connect` / `disconnect` |

The built-in DNS server lives at `127.0.0.11` inside each container on a user-defined network. That is why, in Compose, the API reaches the database at `db:5432`: Compose creates a user-defined network `<project>_default` and registers each service name in it.

## Publishing ports

Containers on a bridge are not reachable from outside the host until a port is **published**:

```bash
docker run -d -p 8080:80 nginx:1.27            # host 0.0.0.0:8080 -> container 80
docker run -d -p 127.0.0.1:8080:80 nginx:1.27  # only from the host itself
docker run -d -p 80 nginx:1.27                 # random host port, see `docker port`
```

- The format is `[host_ip:]host_port:container_port[/udp]`.
- Without a host IP, the port is published on **all interfaces**. On Linux, Docker writes its own iptables rules, so a published port can be reachable from the internet even when a host firewall such as ufw "blocks" it. Bind databases and admin panels to `127.0.0.1` or do not publish them at all.
- `EXPOSE` in a Dockerfile publishes nothing. It documents the port and is used by `-P`, which publishes every exposed port on random host ports.
- With `--network host`, `-p` is ignored: the process already listens on the host's interfaces.

## Container-to-container traffic

Containers on the same network talk to each other **directly**, by name and **container port**. Port publishing is irrelevant for them:

```text
api -> http://db:5432        correct: service name and container port
api -> http://localhost:5432 wrong: localhost is the api container itself
api -> http://db:15432       wrong: 15432 is the published host port
```

A container that is on two networks can talk to both; a container on neither of them cannot. This is used for segmentation: a `frontend` network with nginx and the API, a `backend` network with the API and the database, so nginx cannot reach the database at all.

## Reaching the host

From a container, the host is not `localhost`. Docker Desktop provides the name `host.docker.internal`. On Linux add it explicitly: `--add-host=host.docker.internal:host-gateway` (or `extra_hosts` in Compose). The service on the host must listen on an address the bridge can reach, not only on `127.0.0.1`.

## Debugging

```bash
docker network ls
docker network inspect app-net          # attached containers and their IPs
docker exec api getent hosts db         # does the name resolve?
docker run --rm --network app-net nicolaka/netshoot curl -sv http://api:3000/health
```

A throwaway container with network tools on the same network is the fastest way to check DNS and connectivity without installing tools into the application image.

## Interview questions

- Why does `localhost` inside a container not reach a database running in another container?
- What is the difference between the default bridge and a user-defined bridge network?
- What does `-p 8080:80` publish, and why bind sensitive services to `127.0.0.1`?
- Does `EXPOSE` publish a port?
- Which port does one container use to call another: the published one or the container one?
