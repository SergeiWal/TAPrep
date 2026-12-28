## Why nginx terminates TLS

The TLS connection usually ends at nginx: it holds the certificate, decrypts the traffic and proxies requests to the application as plain HTTP over the internal network. Certificates and cipher settings then live in one place, the application spends no CPU on cryptography, and nginx can compress, cache and balance the decrypted requests.

## A minimal HTTPS server

```nginx
server {
    listen 80;
    server_name example.com www.example.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    http2 on;
    server_name example.com www.example.com;

    ssl_certificate     /etc/nginx/certs/fullchain.pem;
    ssl_certificate_key /etc/nginx/certs/privkey.pem;

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 1d;

    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains" always;

    location / {
        proxy_pass http://app:3000;
    }
}
```

The directives:

- `listen 443 ssl` enables TLS on the socket. Without the `ssl` parameter port 443 expects plain HTTP.
- `ssl_certificate` points to the **full chain**: the server certificate plus the intermediate certificates. With only the server certificate, browsers often cope on their own, while `curl`, mobile clients and other services fail chain verification.
- `ssl_certificate_key` is the private key. Only the master process user (usually root) should be able to read the file; worker processes do not need the key after startup.
- `ssl_protocols TLSv1.2 TLSv1.3` disables the obsolete TLS 1.0 and 1.1. Cipher suites for TLS 1.2 are set by `ssl_ciphers`; the Mozilla SSL Configuration Generator provides ready profiles. TLS 1.3 ciphers are not configured by this nginx directive.
- `ssl_session_cache shared:SSL:10m` creates a session cache shared by all worker processes: a returning client skips the full handshake. According to the docs one megabyte holds about 4000 sessions.

## The HTTP redirect and HSTS

A separate `server` on port 80 returns `301` to the same page over HTTPS. The variables `$host` and `$request_uri` keep the domain, the path and the query string. `rewrite ^ https://...` also works, but `return` is simpler and faster.

The redirect does not protect the first request: a user who types `example.com` goes over HTTP first, and that request can be intercepted. The **HSTS** header (`Strict-Transport-Security`) tells the browser to use only HTTPS for the domain for `max-age` seconds, even when a link starts with `http://`.

- The `always` parameter makes the header appear on error responses too; without it `add_header` applies only to codes 200, 201, 204, 206, 301, 302, 303, 304, 307 and 308.
- `includeSubDomains` extends the rule to subdomains; enable it only when every subdomain works over HTTPS.
- Start with a small `max-age` and raise it after checking: clients that already received the header cannot be made to forget it before it expires.

`add_header` has an inheritance trap: directives are inherited from the outer level **only if the current level has no `add_header` of its own**. Add a single `Cache-Control` header in a `location`, and you lose the HSTS declared in `server`.

## HTTP/2

HTTP/2 multiplexes many requests over one TCP connection, compresses headers (HPACK) and removes the need for domain sharding and file concatenation. Browsers use HTTP/2 only over TLS; the protocol is chosen during the handshake through the ALPN extension.

| nginx version | How to enable |
|---|---|
| Before 1.25.1 | The parameter `listen 443 ssl http2;` |
| 1.25.1 and later | A separate `http2 on;` directive; the `http2` parameter of `listen` is deprecated |

HTTP/2 server push was removed from nginx (in 1.25.1), and browsers dropped it earlier. HTTP/3 over QUIC is enabled with `listen 443 quic;` (nginx 1.25.0 and later) and needs a UDP port and an `Alt-Svc` header that tells the browser it is available.

## OCSP stapling

To check whether a certificate has been revoked, a client may ask the certificate authority's OCSP responder. That slows the first connection and tells the CA which sites the user visits. With OCSP stapling nginx itself fetches a signed response periodically and attaches it to the handshake:

```nginx
ssl_stapling on;
ssl_stapling_verify on;
ssl_trusted_certificate /etc/nginx/certs/chain.pem;
resolver 1.1.1.1;
```

Without `resolver` nginx cannot find the responder's address. Some certificate authorities, Let's Encrypt among them, have dropped OCSP support, so stapling is useless for their certificates.

## Interview questions

- Why does `ssl_certificate` need the full chain if the browser opens the site anyway?
- What does HSTS add on top of the HTTP-to-HTTPS redirect, and why is `max-age` raised gradually?
- Why can the HSTS header disappear in one `location`?
- How do you enable HTTP/2 in old and new nginx versions, and why do browsers require TLS for it?
- What does `ssl_session_cache` give you, and how does `shared` differ from a per-process cache?
