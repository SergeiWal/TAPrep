## Why containers need volumes

A container's filesystem is the image's read-only layers plus one thin **writable layer** on top. Everything the process writes goes to that layer: it lives as long as the container and disappears with `docker rm`. Recreating a container is routine: a new image version, a changed environment variable or `docker compose up` after editing the config all replace the container. A database that keeps its files in the writable layer loses them on the next deploy.

The writable layer is also slow for heavy writes (it goes through the storage driver, usually overlay2, with copy-on-write) and cannot be shared between containers. Data that must outlive a container, be shared, or be written intensively belongs in a **mount**.

## Three kinds of mounts

| | Named volume | Bind mount | tmpfs |
|---|---|---|---|
| Where data lives | Area managed by Docker (`/var/lib/docker/volumes/...`) | Any path on the host you choose | Host memory |
| Created by | `docker volume create` or on first use | Exists on the host already | Container start |
| Lifecycle | Independent of containers, removed explicitly | Host file, Docker never deletes it | Gone when the container stops |
| Typical use | Database files, uploads in production | Source code in development, config files | Secrets and scratch files that must not hit disk |
| Image content | An empty volume is **pre-filled** from the image directory | Host directory **hides** the image directory | Empty |

```bash
# named volume
docker run -d -v pgdata:/var/lib/postgresql/data postgres:17
# the same with the explicit --mount syntax
docker run -d --mount type=volume,src=pgdata,dst=/var/lib/postgresql/data postgres:17
# bind mount, read-only
docker run -d -v "$PWD/nginx.conf:/etc/nginx/nginx.conf:ro" nginx:1.27
# tmpfs
docker run -d --tmpfs /tmp:size=64m app:1.0
```

With `-v`, a first part that is a name means a volume and a path means a bind mount. `--mount` is more verbose but explicit, and it fails if a bind source does not exist instead of silently creating an empty directory, as `-v` does.

## Pre-filling and hiding

When an **empty named volume** is mounted into a directory that has files in the image, Docker copies those files into the volume first. Mount an empty volume at `/usr/share/nginx/html` and it gets the default `index.html`. The copy happens only once, while the volume is empty: after you publish a new image with new static files, the old volume still holds the old ones. This is a classic source of "my deploy did not change anything".

A **bind mount** never copies anything; it covers the image directory with the host directory. Mounting the project folder over `/app` in development hides the `node_modules` that were installed in the image. The usual fix is an extra anonymous volume for that subdirectory: `-v "$PWD:/app" -v /app/node_modules`.

## Anonymous volumes

A volume without a name gets a random ID. It appears when a Dockerfile declares `VOLUME /data` or when you write `-v /data` with no source. Anonymous volumes are easy to leak: each new container gets a fresh one, and the old ones stay on disk. `docker run --rm` removes the anonymous volumes of the container together with it; `docker volume prune` removes unused anonymous volumes. Named volumes survive both and are removed with `docker volume rm` or `docker compose down -v`.

## Permissions and UID

The kernel checks permissions by numeric UID and GID, not by name. A bind-mounted directory keeps its host ownership: if the host files belong to UID 1000 and the container runs as UID 10001, the process cannot write there. Typical fixes:

- run the container with the matching user: `--user "$(id -u):$(id -g)"`;
- create the user in the image with the UID the host uses;
- for named volumes, create and `chown` the directory in the image before `VOLUME` or the first mount, so the pre-filled volume inherits the right owner.

Files a root container writes into a bind mount become owned by root on the host, which then annoys the developer who cannot delete them without `sudo`.

## Backups and inspection

`docker volume inspect pgdata` shows the mount point and driver. To back up a volume, mount it into a short-lived container next to a bind mount:

```bash
docker run --rm -v pgdata:/data:ro -v "$PWD:/backup" alpine \
  tar czf /backup/pgdata.tgz -C /data .
```

For databases, a logical dump (`pg_dump`) is safer than copying files of a running server.

## Interview questions

- What happens to data written inside a container when the container is recreated?
- Compare named volumes, bind mounts and tmpfs: where data lives and when each is the right choice.
- Why did new static files not appear after a deploy when the directory was a named volume?
- How do you keep `node_modules` from the image when bind-mounting the source directory?
- Why can a container process not write into a bind-mounted directory, and how do you fix it?
