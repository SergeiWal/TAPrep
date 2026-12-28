## The problem multi-stage builds solve

Building an application needs far more than running it. A TypeScript frontend needs Node.js, the whole `node_modules` tree with dev dependencies, a bundler and a cache of downloaded packages; the result is a folder of static files that nginx can serve. A Go service needs the Go toolchain, but the result is a single binary. If one image does both jobs, every build tool, source file and intermediate artifact ships to production: the image grows by hundreds of megabytes and carries every vulnerability of every tool in it.

Before multi-stage builds, teams kept two Dockerfiles (a "builder" and a "runtime") and a shell script that copied artifacts between them. A **multi-stage build** puts both into one Dockerfile: each `FROM` starts a new stage with a fresh filesystem, and a later stage copies only the files it needs from an earlier one.

## Syntax

```dockerfile
# syntax=docker/dockerfile:1
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine AS runtime
COPY --from=build /app/dist /usr/share/nginx/html
```

- `FROM <image> AS <name>` names a stage. Without a name a stage is addressed by its index, starting at `0`; names survive reordering, indexes do not.
- `COPY --from=<stage> <src> <dest>` copies from the filesystem of another stage. `--from` also accepts an image reference: `COPY --from=busybox:1.36 /bin/busybox /busybox`.
- The **last stage** is the result of `docker build` unless you pick another one.
- Only the final stage's layers end up in the image. The `build` stage with its `node_modules` stays in the build cache, not in the image you push.

## Choosing a stage with `--target`

`docker build --target build -t app:build .` stops after the `build` stage. This makes one Dockerfile serve several purposes:

```dockerfile
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS test
COPY . .
RUN npm test

FROM deps AS build
COPY . .
RUN npm run build

FROM gcr.io/distroless/nodejs22-debian12 AS runtime
COPY --from=build /app/dist /app
CMD ["/app/server.js"]
```

CI runs `--target test`, production builds the default last stage, and a developer can run `--target deps` to get an image with dependencies for local work. A stage can start `FROM` another stage (`FROM deps AS test`), which reuses its layers instead of repeating the steps.

## BuildKit builds only what the target needs

BuildKit, the default builder since Docker Engine 23, walks the dependency graph from the target stage backwards. A stage that the target neither inherits from (`FROM stage`) nor copies from (`COPY --from=stage`) is **skipped**. In the example above, building the default target skips `test`: tests do not run on a production build unless you make `runtime` depend on `test`, for example by copying a marker file from it.

Independent stages also build **in parallel**. If `frontend` and `backend` stages do not depend on each other, BuildKit runs them at the same time and the final stage copies from both. The legacy builder ran every stage in order, whether needed or not.

## Patterns

| Pattern | What it gives |
|---|---|
| `deps` → `build` → `runtime` | Dependencies cached separately from source; small runtime image |
| `build` on full image, `runtime` on `distroless` or `scratch` | No shell or package manager in production |
| `COPY --from=<image>` | Takes one binary from a published image without a build stage |
| `--target dev` with bind-mounted source | One Dockerfile for development and production |
| Production dependencies only: `npm ci --omit=dev` in a separate stage | `node_modules` without test and build tools |

For Node.js services the runtime stage usually needs `node_modules`, but only production dependencies. A common shape is a `prod-deps` stage that runs `npm ci --omit=dev` and a `build` stage that runs the full `npm ci` and the build; the runtime copies `node_modules` from the first and `dist` from the second.

## What multi-stage does not do

It does not hide data from the **build cache or build history** of intermediate stages: a secret passed as a `--build-arg` into the build stage is still visible in that stage's cache and in `docker history` of an image built with `--target build`. Use `RUN --mount=type=secret` for secrets. It also does not shrink a final stage that starts from a heavy base image: the runtime base still matters.

## Interview questions

- Why is the final image smaller when the build runs in a separate stage, and where do the intermediate layers go?
- What does `--target` do, and how can one Dockerfile serve tests, development and production?
- Which stages does BuildKit skip, and why do tests in a `test` stage not run on a default build?
- How do you copy a single binary from a published image without building it?
