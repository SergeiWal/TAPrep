## What a location matches

Once a server is chosen, nginx picks one `location` inside it. The comparison runs against the **normalized URI**: without the query string, with `%XX` decoded, `.` and `..` resolved and repeated slashes merged. `/a/../b//c?x=1` is compared as `/b/c`.

A location is either a **prefix string** or a **regular expression**, and modifiers set how it is compared:

| Syntax | Kind | Behaviour |
|---|---|---|
| `location = /path` | exact match | matches only `/path`; the search stops immediately |
| `location ^~ /path/` | prefix | if it is the longest matching prefix, regexes are not checked |
| `location /path/` | prefix | longest match is remembered, regexes can still win |
| `location ~ regex` | regex, case-sensitive | checked in configuration order |
| `location ~* regex` | regex, case-insensitive | checked in configuration order |
| `location @name` | named | never matched by a URI; only for internal redirects |

## The algorithm

1. Nginx checks every **prefix** location (with or without `^~`, and `=`) and finds the **longest** one that matches the beginning of the URI. The order of prefixes in the file does not matter.
2. If an `=` location matches the URI exactly, it is used and the search ends.
3. If the longest prefix has the `^~` modifier, it is used and regexes are skipped.
4. Otherwise the longest prefix is **remembered**, and nginx checks **regular expressions in the order they appear** in the configuration. The **first** regex that matches wins.
5. If no regex matched, the remembered prefix is used.

```nginx
location = / {            # A
}
location / {              # B
}
location /documents/ {    # C
}
location ^~ /images/ {    # D
}
location ~* \.(gif|jpg|jpeg)$ {  # E
}
```

| Request | Location | Why |
|---|---|---|
| `/` | A | exact match |
| `/index.html` | B | longest prefix is `/`, no regex matches |
| `/documents/report.pdf` | C | longest prefix is `/documents/`, no regex matches |
| `/documents/photo.jpg` | E | prefix C is remembered, but regex E matches and wins |
| `/images/photo.jpg` | D | longest prefix has `^~`, regex E is not checked |

The last two rows are the classic interview question: the same regex wins for `/documents/` and loses for `/images/` only because of `^~`.

## Why `= /` is useful

The root `/` is requested often. `location = /` ends the search right after the prefix pass, without checking regexes. It is also the way to give the exact root a different rule from the catch-all `location /`.

## Regex order matters, prefix order does not

```nginx
location ~ \.php$      { return 200 "php"; }
location ~ ^/admin/    { return 200 "admin"; }
```

`/admin/index.php` returns `php` because the first matching regex wins. Swapping the two blocks changes the answer. For prefixes, swapping changes nothing: the longest one wins anyway.

## Nested locations and named locations

Locations can be nested; a nested regex inside a prefix location is checked only if the outer prefix was selected. Keep nesting shallow: it makes the precedence harder to read.

A **named location** `@name` cannot be reached by a URI. It is the target of an internal redirect from `try_files` or `error_page`:

```nginx
location / {
    try_files $uri $uri/ @backend;
}
location @backend {
    proxy_pass http://app;
}
```

## Common mistakes

- Expecting the first location in the file to win. For prefixes the longest wins; only regexes depend on order.
- Putting a broad regex such as `~* \.(js|css)$` before a specific one: the specific one will never be reached.
- Forgetting that `location /api` also matches `/apikeys`. Use `/api/` with a trailing slash when you mean a directory.
- Using a regex where a prefix with `^~` would do: prefixes are cheaper and their result does not depend on order.

## Interview questions

- Describe the order in which nginx selects a location.
- What is the difference between `location /images/` and `location ^~ /images/`?
- Why does a request to `/documents/photo.jpg` go to a regex location even though a prefix location matches?
- Does the order of prefix locations matter? And of regex locations?
- What is a named location used for?
