## Two kinds of variables

| | `ARG` | `ENV` |
|---|---|---|
| When it is available | Only at build time | At build time (after declaration) and in the running container |
| How it is set | `docker build --build-arg NAME=value` | In the Dockerfile; overridden at run time with `docker run -e NAME=value` |
| Stored in the image | Not as a variable, but the value can stay in history and layers | Yes, in the image configuration |
| Scope | Until the end of the current stage | Inherited by later instructions and child images |
| Typical use | Base image version, build flags | `NODE_ENV`, `PORT`, paths, application settings |

```dockerfile
ARG NODE_VERSION=22
FROM node:${NODE_VERSION}-alpine
ARG APP_VERSION=dev
ENV NODE_ENV=production \
    APP_VERSION=${APP_VERSION}
```

```bash
docker build --build-arg NODE_VERSION=20 --build-arg APP_VERSION=1.4.0 -t app .
docker run -e NODE_ENV=development app
```

## ARG scope

`ARG` has some non-obvious rules.

1. **An `ARG` before the first `FROM`** is declared outside every stage. It can be used only in `FROM` lines. Inside a stage it is invisible until it is declared again without a value:

```dockerfile
ARG NODE_VERSION=22
FROM node:${NODE_VERSION}-alpine
RUN echo "$NODE_VERSION"   # empty
ARG NODE_VERSION           # now the value 22 is available in this stage
RUN echo "$NODE_VERSION"   # 22
```

2. **An `ARG` inside a stage** applies from its declaration to the end of the stage. The next stage must declare it again.

3. **`ENV` wins over `ARG`** with the same name: if the stage has `ENV NAME=…`, the build argument `NAME` does not override that variable.

4. There are **predefined arguments**: proxy ones (`HTTP_PROXY`, `NO_PROXY` and others) and platform ones (`TARGETPLATFORM`, `TARGETARCH`, `BUILDPLATFORM`) that BuildKit fills in itself; inside a stage the platform ones also need `ARG TARGETARCH`.

## ARG and the cache

Changing an `ARG` value invalidates the cache from the first instruction that uses the variable. So an `ARG BUILD_DATE` or `ARG GIT_SHA` declared at the top and used early breaks the cache of every later step on every build. Declare such arguments as low as possible, right before they are used, for example before a `LABEL` at the end of the file.

## ENV lives in the image

Everything set with `ENV` is written into the image configuration and is visible to anyone who has the image:

```bash
docker image inspect app --format '{{json .Config.Env}}'
```

`ENV` is also inherited by child images: if a base image set an `ENV`, your build gets it. You cannot remove such a variable later, only override its value.

## Secrets: neither ARG nor ENV

A common mistake is passing a token as a build argument:

```dockerfile
# Bad: the token shows up in docker history and in the configuration
ARG NPM_TOKEN
ENV NPM_TOKEN=$NPM_TOKEN
RUN npm ci
```

An `ENV` value is stored in the image configuration. An `ARG` value used in a `RUN` ends up in the build history metadata. An `.npmrc` copied with `COPY` stays in its layer even if the next instruction deletes it.

The right way is a **BuildKit secret mount**. The secret is mounted as a file for the duration of one `RUN` instruction only and ends up in neither a layer nor the history:

```dockerfile
# syntax=docker/dockerfile:1
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci
```

```bash
docker build --secret id=npmrc,src=$HOME/.npmrc -t app .
```

By default the secret is mounted at `/run/secrets/<id>`; the `target` option sets another path. There is also an `env=NAME` form that exposes the secret as an environment variable of that instruction. For private Git repositories there is `RUN --mount=type=ssh`, which forwards the SSH agent.

Secrets for the running container — database passwords, API keys — are passed at start-up: as environment variables from the orchestrator, or as files through Docker secrets or Kubernetes Secrets, never baked into the image.

## Interview questions

- How does `ARG` differ from `ENV`? Which one is available in the running container?
- Why is an `ARG` declared before `FROM` empty inside a stage, and how do you fix it?
- How do you pass an `ARG` value to the running container?
- Why must a token not go through `ARG` or `ENV`? How do you use a secret at build time correctly?
- How does an `ARG BUILD_DATE` at the top of a Dockerfile affect the cache?
