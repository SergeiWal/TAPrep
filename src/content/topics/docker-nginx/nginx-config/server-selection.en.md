## Two steps: address, then name

One nginx instance serves many sites through **virtual servers** — `server` blocks. For each request nginx picks one of them in two steps:

1. **By address and port.** Only servers whose `listen` matches the IP and port the connection arrived on take part. A server listening on `127.0.0.1:80` will never get a request that came to `10.0.0.5:80`.
2. **By name.** Among those servers nginx compares the `Host` request header with the `server_name` of each one.

```nginx
server {
    listen 80;
    server_name example.org www.example.org;
}

server {
    listen 80;
    server_name example.net;
}
```

A request with `Host: www.example.org` goes to the first server, and one with `Host: example.net` to the second. Nginx lower-cases the name and drops the port before comparing (`Host: Example.ORG:80` is `example.org`).

## Kinds of names

| Form | Example | What it matches |
|---|---|---|
| Exact name | `www.example.org` | only this name |
| Wildcard at the start | `*.example.org` | `www.example.org`, `a.b.example.org`, but not `example.org` |
| Wildcard at the end | `mail.*` | `mail.example.com`, `mail.example.co.uk` |
| Regular expression | `~^api\d+\.example\.org$` | any name matching the regex (starts with `~`) |
| Special form | `.example.org` | both `example.org` and `*.example.org` |

The asterisk is allowed only at the border of a name, on a dot: `www.*.example.org` and `w*.example.org` are invalid as wildcards; use a regex for those.

## Matching order

When several names match, nginx does not take the first server in the file. It searches in a fixed order:

1. the **exact name**;
2. the **longest wildcard starting with an asterisk** (`*.mail.example.org` beats `*.example.org`);
3. the **longest wildcard ending with an asterisk**;
4. the **first matching regular expression** in the order of appearance in the configuration.

```nginx
server { listen 80; server_name ~^www\..+$;   }  # A
server { listen 80; server_name *.example.org; }  # B
server { listen 80; server_name www.example.org; } # C
```

For `Host: www.example.org` server C wins (exact name), although A appears first. For `www.example.com` only A matches. For `shop.example.org` server B wins: a wildcard is checked before regexes.

Exact names and wildcards are stored in hash tables, so their lookup is fast regardless of the number of servers. Regexes are checked one by one and are the slowest; that is why they come last.

## Default server

If no `server_name` matches (or the `Host` header is absent), the request goes to the **default server** for that address and port. By default it is the **first** server in the configuration listening on that port. To make the choice explicit, use the `default_server` parameter of `listen`:

```nginx
server {
    listen 80 default_server;
    server_name _;
    return 444;   # close the connection without a response
}
```

`default_server` is a property of the `listen` directive, not of the name. A server can be the default on one port and an ordinary one on another.

`server_name _` is not a special syntax: `_` is just an invalid domain name that never matches a real `Host`. Any other invalid name like `"-"` or `"!@#"` would work the same; what makes the block a catch-all is `default_server`.

To handle requests without a `Host` header separately, specify an empty name: `server_name "";`.

## Why a catch-all matters

Without an explicit default server, a request with an unknown `Host` (a scanner hitting the IP directly, an old DNS record) lands on whatever server is first in the file — often the main site. A catch-all with `return 444` or a 404 keeps such traffic away from the application and makes logs readable.

## The same logic for HTTPS

With TLS the server name is first taken from **SNI** during the handshake to choose the certificate, and then from `Host` to pick the server for the request. If a client does not send SNI, nginx uses the certificate of the default server for that port.

## Interview questions

- In what order does nginx compare `Host` with `server_name` values?
- Which server handles a request with an unknown `Host` if there is no `default_server`?
- What does `server_name _` mean, and is `_` special?
- Why are regex names checked last?
- How does `listen` take part in choosing a server before `server_name`?
