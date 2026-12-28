## The task

A built SPA is a set of static files: `index.html`, JS and CSS bundles with a hash in their names, images. They need no Node.js at runtime. The standard approach: build the frontend in one stage of a Docker image and serve it from a small nginx image in the second.

## A multi-stage image

```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/healthz || exit 1
```

- The `build` stage holds Node, `node_modules` and the sources, but only the `dist` directory reaches the final image. The image weighs tens of megabytes instead of hundreds.
- `package.json` and the lockfile are copied before the sources: the `npm ci` layer comes from cache as long as the dependencies have not changed.
- `.dockerignore` must list `node_modules`, `dist` and `.git`; otherwise the build context swells and local artifacts end up in the image.
- The official `nginx` image starts `nginx -g 'daemon off;'` itself: nginx must run in the foreground, or the container exits right after starting.

## nginx configuration for an SPA

```nginx
server {
    listen 80;
    root /usr/share/nginx/html;

    location = /healthz {
        access_log off;
        return 200 'ok';
    }

    location /assets/ {
        add_header Cache-Control "public, max-age=31536000, immutable";
        try_files $uri =404;
    }

    location = /index.html {
        add_header Cache-Control "no-cache";
    }

    location / {
        try_files $uri $uri/ /index.html;
    }

    gzip on;
    gzip_types text/css application/javascript application/json image/svg+xml;
}
```

`try_files $uri $uri/ /index.html` serves the file if it exists and otherwise `index.html`, so the client-side router handles a path like `/orders/42` and a page reload does not give a 404.

## Caching: hashed files versus index.html

| Resource | Header | Why |
|---|---|---|
| `/assets/app.3f9a1c.js` | `Cache-Control: public, max-age=31536000, immutable` | The name changes whenever the content changes, so the file can be cached forever |
| `index.html` | `Cache-Control: no-cache` | It references the current bundle names; the browser must revalidate it on every visit |

`no-cache` does not forbid caching; it requires revalidation (`ETag`/`Last-Modified`), so a `304` response is cheap. If `index.html` is cached for long, after a deploy users load old HTML that references bundles already removed. For missing files under `/assets/` it matters to return `404` rather than `index.html`; otherwise the browser receives HTML instead of JS and reports a confusing parse error.

## Configuration at startup

One image should run in different environments, while values such as the API address are known only at startup. There are two main approaches.

**nginx templates.** At startup the official image (since 1.19) processes `/etc/nginx/templates/*.template` files with `envsubst` and writes the result to `/etc/nginx/conf.d/`:

```nginx
# /etc/nginx/templates/default.conf.template
location /api/ {
    proxy_pass ${API_UPSTREAM};
}
```

```bash
docker run -e API_UPSTREAM=http://api:8080 my-frontend
```

The script substitutes only variables defined in the environment, so nginx's own variables such as `$host` and `$uri` stay untouched as long as no environment variables with those names exist.

**A config file for the client.** A script in `/docker-entrypoint.d/` (the official image runs them before starting nginx) generates, for example, `/usr/share/nginx/html/env.js` with `window.__ENV__ = {...}`, and `index.html` loads it before the bundle. The browser gets the values without a rebuild. Never put secrets there: everything served to the browser is public.

## Running without root

In the official image the nginx master process runs as root (to listen on port 80) and the worker processes run as the `nginx` user. For a fully rootless setup there is the `nginxinc/nginx-unprivileged` image: it listens on port 8080 and keeps the PID file and temp directories where an unprivileged user can write. When configuring this yourself, move `pid` and the `*_temp_path` directories to a writable location and listen on a port above 1024.

## Healthcheck

`HEALTHCHECK` lets Docker and the orchestrator know the container is not merely running but responding. A dedicated `location = /healthz` with `return 200` touches no files and does not clutter the access log. Alpine-based images have `wget` from BusyBox, Debian-based ones have `curl`; the tool must exist in the final image.

## Interview questions

- Why does an SPA use a multi-stage build, and what ends up in the final image?
- Which caching headers go on hashed bundles and on `index.html`, and what breaks if you swap them?
- How do you pass the API address to an already built frontend without rebuilding the image?
- Why does `envsubst` in the official image not break `$host` in the config?
- How do you run nginx in a container without root?
