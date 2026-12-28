## How the cache decides

Each instruction of a Dockerfile produces a layer (or, for `ENV`, `WORKDIR` and similar, a metadata change). Before executing an instruction, the builder looks for a cached result with the same **cache key**. The key is made of the parent layer and the instruction itself:

- for `RUN`, the command string. The builder does not know what the command does: `RUN apt-get update` stays cached for months, even though the package index on the internet has changed;
- for `COPY` and `ADD`, the **checksums of the copied files' contents** (plus paths and permission options). Modification times are ignored, so touching a file does not break the cache, but changing one byte does;
- for `ARG` and `ENV`, the value, which also becomes part of the environment of every later `RUN`.

The key rule: **once an instruction misses the cache, every instruction after it in that stage is rebuilt**, because each layer is defined on top of its parent. The cache is a chain, not a set.

## Order instructions from stable to volatile

```dockerfile
# Bad: any source change re-runs npm ci
FROM node:22-alpine
WORKDIR /app
COPY . .
RUN npm ci
RUN npm run build
```

```dockerfile
# Good: npm ci re-runs only when the manifests change
FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build
```

In the second version, editing a component changes the checksum of `COPY . .`, so only that step and `npm run build` rerun. Installing dependencies, often the slowest step, is reused until `package.json` or the lockfile changes. The same pattern applies to every ecosystem: `go.mod`/`go.sum` before `go mod download`, `requirements.txt` before `pip install`, `pom.xml` before `mvn dependency:go-offline`.

A `.dockerignore` file supports the same goal: without it, `COPY . .` includes `.git`, `node_modules` and local logs, and any change to them invalidates the step.

## `apt-get update` and install in one `RUN`

```dockerfile
RUN apt-get update \
 && apt-get install -y --no-install-recommends curl ca-certificates \
 && rm -rf /var/lib/apt/lists/*
```

If `apt-get update` sits in its own `RUN`, its layer is cached forever. A later change to the `install` line then runs against a stale index and may fail with 404 or install old versions. Combining them makes the install line part of the same cache key, and removing the lists in the same `RUN` keeps them out of the layer. Removing them in a separate `RUN` would not help: the previous layer already contains them.

## Cache mounts: keep the package cache, not the layer

```dockerfile
# syntax=docker/dockerfile:1
RUN --mount=type=cache,target=/root/.npm npm ci
```

`RUN --mount=type=cache` mounts a directory that persists **between builds** on the same builder but is **not part of the layer**. When the lockfile changes and `npm ci` must rerun, it still finds most packages in `/root/.npm` and downloads only the new ones. The image does not grow, because the mount is not saved in it. Typical targets: `/root/.npm`, `/root/.cache/go-build`, `/var/cache/apt`, `/root/.m2`.

## Cache across machines

CI runners often start empty, so the local cache is useless. BuildKit can export and import cache:

```bash
docker buildx build \
  --cache-from type=registry,ref=registry.example.com/app:buildcache \
  --cache-to type=registry,ref=registry.example.com/app:buildcache,mode=max \
  -t registry.example.com/app:1.4.0 --push .
```

| Option | Meaning |
|---|---|
| `--cache-from` | Where to look for cached layers before building |
| `--cache-to type=inline` | Embeds cache metadata in the pushed image (final stage only) |
| `--cache-to type=registry,mode=max` | Separate cache image with layers of all stages, intermediate ones included |
| `type=gha` | Cache stored in the GitHub Actions cache service |

`mode=min` (the default) exports only the layers of the resulting image; `mode=max` also exports the build stages, which is what a multi-stage build usually needs.

## Breaking the cache on purpose

- `docker build --no-cache` ignores the cache entirely.
- `docker build --pull` checks for a newer base image instead of using the local tag.
- An `ARG` placed right before a step (`ARG CACHE_BUST`, then `RUN ...`) reruns that step when the value changes. It is a blunt tool; usually a real input (a version number) is a better key.

## Interview questions

- What is the cache key for `RUN`, for `COPY` and for `ARG`? Why does touching a file not invalidate `COPY`?
- Why does a cache miss rebuild every later instruction?
- Why copy `package.json` and the lockfile before the rest of the source?
- What is the difference between `RUN --mount=type=cache` and a layer?
- How do you reuse the cache on CI runners that start empty?
