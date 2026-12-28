## Why size and security go together

Every file in an image is something to download, store, scan and patch. A shell, a package manager, `curl` and compilers are convenient for an attacker who gets code execution in the container: they can download tools, open reverse shells and install packages. Removing what the application does not use makes the image smaller **and** shrinks the attack surface. The two goals rarely conflict.

## Choosing a base image

| Base | Size (order of magnitude) | libc | Shell / package manager | Trade-off |
|---|---|---|---|---|
| `debian:bookworm` / `node:22` | hundreds of MB | glibc | yes / apt | Everything works, many packages and CVEs |
| `debian:bookworm-slim` / `node:22-slim` | tens of MB more than alpine | glibc | yes / apt | Compatible with prebuilt binaries, reasonably small |
| `alpine` / `node:22-alpine` | ~5 MB base | **musl** | yes / apk | Very small; native modules and some binaries built for glibc break or behave differently (DNS resolution, performance of `malloc`) |
| `gcr.io/distroless/*` | close to the runtime itself | glibc | **no / no** | Only the runtime and its libraries; debugging needs a `:debug` variant or an ephemeral debug container |
| `scratch` | empty | none | no / no | For static binaries (Go with `CGO_ENABLED=0`, Rust with musl); you add CA certificates and time zones yourself |

There is no universal winner. Alpine is not "always better": a Node.js app with native addons (`sharp`, `bcrypt`) may need prebuilt binaries for musl or a compiler at build time. Distroless gives the smallest surface but has no shell, so `docker exec sh` does not work and `CMD` must use exec form.

## Run as a non-root user

By default a container process runs as `root` (UID 0). Namespaces isolate it, but a kernel or runtime vulnerability, a mounted Docker socket or a writable host mount turns root in the container into a much bigger problem. Create a user and switch to it:

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY --chown=node:node . .
USER node
CMD ["node", "server.js"]
```

Official Node images already contain the `node` user (UID 1000). On other bases create one: `RUN addgroup -S app && adduser -S app -G app` (Alpine) or `useradd --system --uid 10001 app` (Debian). Distroless images provide a `nonroot` user (UID 65532): `USER nonroot`. Using a numeric `USER 10001` lets Kubernetes check `runAsNonRoot` without reading `/etc/passwd`.

A non-root process cannot bind ports below 1024 by default, so web servers listen on `8080` and the port is mapped outside. Files the process writes must belong to that user: use `COPY --chown` instead of a separate `RUN chown -R`, which duplicates every file in a new layer.

## Layers never forget

Layers are additive. Deleting a file in a later instruction only adds a "whiteout" marker; the bytes stay in the earlier layer and anyone with the image can extract them:

```dockerfile
COPY id_rsa /root/.ssh/id_rsa   # layer 3 contains the key
RUN git clone git@example.com:org/private.git
RUN rm /root/.ssh/id_rsa        # layer 5 hides it, layer 3 still has it
```

The same applies to `ENV TOKEN=...` and `ARG` values used in `RUN`: they are visible in `docker history` and the image config. Use build secrets, which are mounted only for one `RUN` and never stored:

```dockerfile
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci
```

```bash
docker build --secret id=npmrc,src=$HOME/.npmrc .
```

For size, the same rule means: clean up in the **same** `RUN` that created the garbage (`apt-get install ... && rm -rf /var/lib/apt/lists/*`), or build in a separate stage and copy only the result.

## Reproducibility and scanning

- **Pin the base image by digest**: `FROM node:22-alpine@sha256:...`. A tag such as `22-alpine` moves when a new patch is published; a digest is immutable. Update digests deliberately (Renovate, Dependabot) so the change goes through review and CI.
- **Scan images** in CI: `docker scout cves`, Trivy or Grype list known vulnerabilities in OS packages and language dependencies. A smaller image produces fewer findings to triage.
- **Install only what is needed**: `--no-install-recommends` for apt, `npm ci --omit=dev` for production dependencies, no editors or debugging tools in the runtime stage.

## Runtime hardening

The image is half of the story; how it runs is the other half:

```bash
docker run --read-only --tmpfs /tmp \
  --cap-drop ALL --security-opt no-new-privileges \
  --user 10001 app:1.4.0
```

`--read-only` makes the root filesystem read-only, so an attacker cannot modify binaries; directories that must be writable get a `tmpfs` or a volume. `--cap-drop ALL` removes Linux capabilities the app does not need, and `no-new-privileges` blocks privilege escalation through setuid binaries. Never mount `/var/run/docker.sock` into an application container: it gives full control over the host.

## Interview questions

- Compare alpine, slim and distroless. When does alpine cause problems?
- Why should a container not run as root, and how do you switch users in a Dockerfile?
- Why does `RUN rm secret.txt` not remove a secret from the image? What should be used instead?
- Why pin a base image by digest, and how do you keep it up to date?
- Which `docker run` options harden a container at runtime?
