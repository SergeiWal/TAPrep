## How a Dockerfile is read

A Dockerfile is a text file of instructions that the builder (BuildKit) executes from top to bottom. Each line starts with an instruction (written in upper case by convention) followed by its arguments. A long command is continued with a backslash `\`, and lines starting with `#` are comments. A first line like `# syntax=docker/dockerfile:1` is a parser directive: it selects the Dockerfile syntax version.

```dockerfile
# syntax=docker/dockerfile:1
FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
USER node
EXPOSE 3000
CMD ["node", "server.js"]
```

Instructions fall into two groups. `RUN`, `COPY` and `ADD` change the file system and create a layer. The rest (`ENV`, `WORKDIR`, `USER`, `EXPOSE`, `LABEL`, `CMD`, `ENTRYPOINT`) change only the image configuration. Every instruction is a cache step: if the step and everything above it are unchanged, BuildKit reuses the cached result.

## The main instructions

**`FROM image[:tag] [AS name]`** — the base image. It starts a build stage; one Dockerfile can have several `FROM`s (multi-stage). `FROM scratch` is an empty image with no files.

**`RUN`** — runs a command at build time and saves the result as a layer. Related commands are combined into one `RUN` so temporary files do not stay in layers:

```dockerfile
RUN apk add --no-cache curl \
 && curl -fsSL https://example.com/tool.tgz | tar -xz -C /usr/local/bin
```

**`COPY src... dest`** — copies files from the build context (or from another stage with `--from=stage`). It supports `--chown=user:group` and `--chmod=755`, so no extra layer is spent on `chmod`.

**`ADD`** — like `COPY`, but it does more: it downloads files from URLs, clones Git repositories and **automatically extracts local tar archives**. That "magic" makes its behaviour less obvious, so the official guidance is to use `COPY`, and `ADD` only when you need exactly the extraction or a download with a checksum (`ADD --checksum=sha256:…`).

**`WORKDIR /path`** — the working directory for the following `RUN`, `COPY`, `CMD` and `ENTRYPOINT`. The directory is created if it does not exist. This beats `RUN cd /app && …`: `cd` only lasts inside one `RUN`.

**`USER name[:group]`** — the user that runs the following `RUN`s and the container process. Without `USER` everything runs as root.

**`EXPOSE 3000`** — documents the port the application listens on. The port is **not published**: reaching it from the host needs `docker run -p 8080:3000` (or `-P`, which publishes every exposed port to a random host port).

**`LABEL key=value`** — metadata: version, repository link (`org.opencontainers.image.source`), author.

**`SHELL ["/bin/bash", "-c"]`** — changes the shell used by the shell form of `RUN`, `CMD` and `ENTRYPOINT`. On Linux the default is `["/bin/sh", "-c"]`.

**`ENV`, `ARG`, `CMD`, `ENTRYPOINT`, `HEALTHCHECK`, `VOLUME`, `STOPSIGNAL`** — variables, the start command, the health check, mount points and the stop signal; the first four are covered in the neighbouring articles.

## COPY or ADD

| | `COPY` | `ADD` |
|---|---|---|
| Local files from the context | Yes | Yes |
| Files from another stage (`--from`) | Yes | Yes |
| Download from a URL | No | Yes |
| Extract a local `.tar.gz` | No, copies the archive as is | Yes, automatically |
| Recommended | By default | Only for extraction or a URL with `--checksum` |

## Heredocs

Since Dockerfile syntax 1.4, multi-line scripts can be written as a heredoc block instead of a chain of `&& \`:

```dockerfile
RUN <<EOF
set -eux
apk add --no-cache git
git config --global init.defaultBranch main
EOF
```

A heredoc can also create a file: `COPY <<EOF /etc/app.conf`.

## Order and layers

Every `RUN`, `COPY` and `ADD` adds a layer, and a layer cannot be shrunk later. Therefore:

- clean the package manager cache in the same `RUN` as the install (`apt-get install … && rm -rf /var/lib/apt/lists/*`; `apk` has `--no-cache` for this);
- put rarely changing steps higher and frequently changing ones (the application code) lower;
- never pass secrets through instructions: anything that lands in a layer can be extracted from the image.

## Interview questions

- Which instructions create layers, and which change only metadata?
- How does `COPY` differ from `ADD`, and why is `COPY` recommended?
- Does `EXPOSE` publish a port? What do you need to reach the container from the host?
- Why does `RUN cd /app` not change the directory for later instructions, and what do you use instead?
- Why combine `apt-get update`, `install` and the cleanup into one `RUN`?
