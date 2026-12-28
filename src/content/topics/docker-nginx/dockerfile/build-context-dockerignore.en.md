## What the build context is

The last argument of `docker build` is the **build context**: the set of files the build can access.

```bash
docker build -t app .                         # the context is the current directory
docker build -f docker/Dockerfile -t app .    # the Dockerfile lives elsewhere, same context
docker build -t app https://github.com/org/repo.git#main   # the context is a Git repository
```

The builder (BuildKit) may run on a remote machine, so the client sends it the context files. Hence the main rule: `COPY` and `ADD` see **only files inside the context**, and their paths are relative to the context root, not to the Dockerfile location. `COPY ../shared ./shared` fails because the path leaves the context. If you need files from a sibling directory, widen the context (`docker build -f app/Dockerfile .` from the repository root) or add a named context (`--build-context shared=../shared` and `COPY --from=shared . ./shared`).

## Why .dockerignore exists

A `.dockerignore` file at the context root excludes files from it. Without one, everything goes into the context, which causes three problems.

1. **Size and speed.** `node_modules`, `.git`, build artefacts and logs can weigh hundreds of megabytes. BuildKit transfers only the files instructions need, but `COPY . .` needs the whole directory.
2. **Cache.** `COPY . .` is invalidated when any copied file changes. If `.git`, logs or a local `dist` are in the context, the layer is rebuilt after every commit or test run, even when the sources did not change.
3. **Leaked secrets and junk.** An `.env` with passwords, keys, or a local `node_modules` built on macOS end up in the image through `COPY . .`, and anyone who gets the image can extract them. Native modules built for another OS also break the application in a Linux container.

## Syntax

The rules resemble `.gitignore` but are not identical:

```gitignore
# a comment
node_modules
**/node_modules
.git
dist
coverage
*.log
.env
.env.*
!.env.example
Dockerfile*
docker-compose*.yml
```

- Paths are relative to the context root. `node_modules` excludes the directory at the root; to exclude it at any depth, write `**/node_modules`.
- `*` matches any run of characters without `/`, `?` matches one character, `**` matches any number of directories.
- `!` is an exception to an exclusion: it brings a file back into the context.
- **Order matters: the last matching rule wins.** `!.env.example` must come after `.env.*`; otherwise the later rule excludes the file again.
- Leading and trailing `/` are dropped: `/dist` and `dist/` mean the same as `dist`.

The difference from `.gitignore`: a pattern without a slash, such as `node_modules`, matches at any depth in `.gitignore` but only at the context root in `.dockerignore`.

You can even exclude `Dockerfile` and `.dockerignore`: the builder still receives them, but `COPY . .` does not copy them into the image. For several Dockerfiles in one directory, per-file ignore files are supported next to them: `build.Dockerfile` looks for `build.Dockerfile.dockerignore`.

## The allowlist pattern

Instead of listing the junk, you can exclude everything and bring back only what is needed. This is safer: new files do not slip into the image by accident.

```gitignore
*
!package.json
!package-lock.json
!src/
!tsconfig.json
```

The downside is that it is easy to forget a file the build needs and get a `COPY failed: not found` error.

## Checking the context

The simplest way to see what actually lands in the image is a throwaway stage:

```dockerfile
FROM busybox
COPY . /ctx
RUN find /ctx -maxdepth 2 | sort
```

```bash
docker build --progress=plain --no-cache -f Dockerfile.ctx .
```

## Interview questions

- What is the build context, and why does `COPY ../file` not work?
- Which three problems does `.dockerignore` solve?
- Why does the line order in `.dockerignore` matter, and how does `!` work?
- How does the pattern `node_modules` in `.dockerignore` differ from the same pattern in `.gitignore`?
- How does having `.git` in the context affect the cache of a `COPY . .` layer?
