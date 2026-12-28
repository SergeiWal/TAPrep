## What an image is made of

An image is an immutable template for starting containers. Technically it has two parts:

- **layers** — an ordered set of file system archives; each layer stores only the changes relative to the previous one: added, modified and deleted files;
- **configuration** — JSON metadata: the start command (`CMD`, `ENTRYPOINT`), environment variables, working directory, user, exposed ports, build history.

Layers come from the build: the Dockerfile instructions `RUN`, `COPY` and `ADD` create a new layer, while `ENV`, `WORKDIR`, `CMD`, `EXPOSE` and similar ones change only the configuration.

```bash
docker image history node:22-alpine   # layers and the instructions that created them
docker image inspect node:22-alpine   # configuration and layer digests
```

## Union filesystem and the container layer

To give a container one seamless root `/`, Docker stacks the layers with a union filesystem. On Linux the default storage driver is **overlay2** (the kernel's OverlayFS):

- image layers become the lower directories (`lowerdir`) and are read-only;
- each container gets a thin **writable layer** (`upperdir`);
- the process sees the merged view (`merged`).

Changing a file that comes from the image follows **copy-on-write**: the file is first copied up into the writable layer, then modified. Deleting a file writes a special marker (a whiteout) into the upper layer that hides the file but does not free the space in the lower layer.

Two important consequences follow:

1. The writable layer is removed together with the container (`docker rm`). Data that must outlive a container goes into a volume.
2. A file deleted in a later Dockerfile layer still ships in the image. `RUN rm` after `COPY` of a large archive does not shrink the image: delete in the same `RUN` instruction, or use a multi-stage build.

## Shared layers

A layer is addressed by the hash of its content. If ten images are built on `node:22-alpine`, the base layers are stored on disk once, and ten containers of one image share the same read-only layers. `docker pull` downloads only the layers that are missing, so a stable base and rarely changing layers at the bottom speed up both builds and delivery.

## Tags and digests

An image reference reads `[registry/][namespace/]repository[:tag][@digest]`, for example `docker.io/library/nginx:1.27-alpine`.

| | Tag | Digest |
|---|---|---|
| Form | `nginx:1.27-alpine` | `nginx@sha256:4c0f…` |
| Mutability | A mutable pointer: the owner can move the tag to a new image | Immutable: the hash of the manifest content |
| Use | Friendly version names, `latest` | Reproducible builds and deployments |

`latest` is an ordinary tag applied by default when no tag is given; it does not mean "the newest version". For reproducible production deployments, pin a specific tag or a digest.

For multi-platform images a tag points to an **index** (manifest list), from which the client picks the manifest for its architecture, such as `linux/amd64` or `linux/arm64`.

## Registries

A registry stores images and serves them over an HTTP API: Docker Hub, GitHub Container Registry, GitLab Registry, Amazon ECR, a self-hosted `registry:2`. A typical cycle:

```bash
docker build -t registry.example.com/team/api:1.4.0 .
docker push registry.example.com/team/api:1.4.0
docker pull registry.example.com/team/api:1.4.0
```

Push and pull transfer only the layers the other side does not have.

## Interview questions

- What does an image consist of, and which Dockerfile instructions create layers?
- What are copy-on-write and the container's writable layer? What happens to it on `docker rm`?
- Why does a separate `RUN rm -rf /tmp/big` instruction not shrink the image?
- How does a tag differ from a digest, and why is `latest` risky in production?
- How do layers save disk space and network traffic on `pull`?
