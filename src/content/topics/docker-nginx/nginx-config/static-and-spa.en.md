## `root`: where files come from

`root` sets the directory to which the **full URI** is appended to get the file path:

```nginx
server {
    root /usr/share/nginx/html;

    location /images/ {
        root /data;    # /images/cat.png → /data/images/cat.png
    }
}
```

`root` can be set in `http`, `server` and `location`. Declare it once at the `server` level; a `root` repeated in every location is a common source of mistakes.

## `alias`: replacing the prefix

`alias` works only in a `location` and **replaces** the matched part of the URI instead of appending it:

```nginx
location /static/ {
    alias /var/www/build/;   # /static/app.js → /var/www/build/app.js
}
```

| | `root /var/www;` | `alias /var/www/;` |
|---|---|---|
| `location /static/`, request `/static/a.js` | `/var/www/static/a.js` | `/var/www/a.js` |
| Allowed in | `http`, `server`, `location` | `location` only |

Keep the trailing slashes consistent: `location /static/` with `alias /var/www/build` (no slash) produces `/var/www/buildapp.js`. When the location prefix equals the last part of the path, `root` is simpler: `location /images/ { alias /data/images/; }` is the same as `root /data;`.

## `index` and directory requests

For a URI ending with `/`, the `index` directive lists the files to try: `index index.html;`. If the file exists, nginx makes an internal redirect to it. Without an index file and without `autoindex on`, a directory request returns 403.

## `try_files`

`try_files` checks the listed files in order and serves the first that exists. The last parameter is a fallback: a URI for an internal redirect, a named location or a `=code`:

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

For `/about` nginx checks the file `$root/about`, then the directory `$root/about/` (and its index file), and if neither exists, internally redirects to `/index.html`. The response status stays 200 and the browser URL does not change.

`=404` as the last parameter returns an error instead of a fallback: `try_files $uri =404;`.

## SPA fallback

A single-page application has one HTML file, and the client-side router renders `/profile/42` itself. When the user opens that URL directly or reloads the page, nginx gets a request for a file that does not exist. Without a fallback the answer is 404; with `try_files $uri $uri/ /index.html` nginx returns the application shell and the router takes over.

Apply the fallback only to page routes. A missing script or image should get a real 404; otherwise the browser receives HTML instead of JavaScript and reports a confusing `Unexpected token '<'`:

```nginx
server {
    listen 80;
    root /usr/share/nginx/html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /assets/ {
        try_files $uri =404;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location = /index.html {
        add_header Cache-Control "no-cache";
    }
}
```

## Caching: hashed assets vs `index.html`

Bundlers put a content hash in file names: `app.3f9a1c.js`. When the code changes, the name changes, so such a file can be cached **forever**: `expires 1y` sets `Expires` and `Cache-Control: max-age=31536000`, and `immutable` tells the browser not to revalidate it even on reload.

`index.html` keeps the same name and refers to the current hashes, so it must not be cached for long. `Cache-Control: no-cache` means "store, but revalidate before each use": with `ETag`/`Last-Modified`, which nginx sends for static files, the check is a cheap `304 Not Modified`.

| File | Header | Reason |
|---|---|---|
| `/assets/app.3f9a1c.js` | `max-age=31536000, immutable` | a new version gets a new name |
| `/index.html` | `no-cache` | must point to the latest hashes |
| `/favicon.ico`, `/robots.txt` | a short `max-age` | name does not change |

Remember the inheritance rule: an `add_header` in `location /assets/` cancels the `add_header` directives of the `server` level for that location.

## Efficient file serving

`sendfile on;` lets the kernel copy the file to the socket without passing it through user space. `tcp_nopush on;` together with `sendfile` sends headers and the beginning of the file in one packet. `open_file_cache` caches file descriptors and metadata for frequently requested files.

## Interview questions

- What is the difference between `root` and `alias`? Where is each allowed?
- How does `try_files $uri $uri/ /index.html` work, and what status does the fallback return?
- Why should `/assets/` not fall back to `index.html`?
- How should hashed assets and `index.html` be cached, and why differently?
- What does a directory request return without an index file?
