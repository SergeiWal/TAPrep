## CSRF: riding on ambient credentials

**Cross-site request forgery** abuses the fact that browsers attach cookies automatically. A user is logged in to `bank.example`; they visit `evil.example`, which contains:

```html
<form action="https://bank.example/transfer" method="POST">
  <input type="hidden" name="to" value="attacker">
  <input type="hidden" name="amount" value="1000">
</form>
<script>document.forms[0].submit()</script>
```

The browser sends the POST **with the bank's session cookie**, and the bank cannot tell it from a real one. The attacker cannot read the response (same-origin policy), but does not need to: the side effect is the goal. CSRF targets state-changing requests; a `GET` with side effects (`GET /delete?id=7`) is vulnerable even to an `<img>` tag.

## Defences

| Defence | How it works | Notes |
|---|---|---|
| `SameSite` cookies | the browser does not attach the cookie to cross-site requests | `Lax` blocks cross-site POSTs, subresources and fetches; `Strict` also blocks top-level navigations |
| Synchronizer token | the server puts a random per-session token in forms; requests must echo it | the attacker cannot read the token from another origin |
| Double-submit cookie | a random value in a cookie and in a header or field; the server compares them | sign the value (HMAC with the session) to stop cookie injection from subdomains |
| Custom header | require `X-Requested-With` or JSON `Content-Type` | forces a CORS preflight that a hostile origin will fail |
| Origin / Fetch Metadata checks | reject requests whose `Origin` is not yours, or `Sec-Fetch-Site: cross-site` for unsafe methods | cheap, server-side, no state |
| Re-authentication | password or 2FA for critical actions | the last line for payments, email changes |

Use several layers: `SameSite=Lax` (or `Strict`) cookies plus a token or an Origin/Fetch Metadata check. And keep `GET` safe.

## SameSite in detail

"**Site**" means scheme plus registrable domain (eTLD+1, using the Public Suffix List): `https://app.example.com` and `https://api.example.com` are the same site; `https://a.github.io` and `https://b.github.io` are **different** sites because `github.io` is a public suffix. Same-site is broader than same-origin.

| Cookie | Same-site request | Cross-site top-level navigation, GET | Cross-site POST, iframe, `fetch`, `<img>` |
|---|---|---|---|
| `SameSite=Strict` | sent | not sent | not sent |
| `SameSite=Lax` | sent | sent | not sent |
| `SameSite=None; Secure` | sent | sent | sent |
| no attribute (Chrome) | treated as `Lax` | sent | not sent |

`SameSite=None` without `Secure` is rejected. `Strict` gives the best CSRF protection but surprises users: following a link from an email to your site arrives "logged out" on the first request. A common pattern is a `Lax` session cookie plus a `Strict` cookie required for sensitive actions. Note that SameSite does not stop attacks from a compromised or attacker-controlled **sibling subdomain**, since that is the same site.

## Clickjacking

The attacker loads your page in an invisible `<iframe>` over a decoy ("Click to win!") so the victim's click lands on your "Delete account" or "Allow camera" button. Defences:

- `Content-Security-Policy: frame-ancestors 'none'` (or `'self'`, or a list of allowed embedders): the modern, flexible way;
- `X-Frame-Options: DENY` or `SAMEORIGIN`: the legacy header, still worth sending for old browsers;
- `SameSite` cookies also help, since the framed page loads without a session cross-site.

JavaScript "frame-busting" code is unreliable; use the headers.

## HSTS

A user types `bank.example`. The browser tries `http://` first, and the server redirects to `https://`. An attacker on the café Wi-Fi intercepts that first plain-HTTP request and keeps the victim on HTTP, proxying everything (**SSL stripping**). **HTTP Strict Transport Security** (RFC 6797) closes the gap:

```http
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
```

- After seeing the header over HTTPS, the browser rewrites every `http://` URL for that host to `https://` **before** sending anything, for `max-age` seconds.
- Certificate errors become hard failures: no "proceed anyway".
- `includeSubDomains` covers all subdomains.
- The very first visit is still unprotected; the **preload list** built into browsers fixes that. Submission requires `max-age` of at least one year, `includeSubDomains` and `preload`, and removal is slow, so make sure every subdomain supports HTTPS first.

## Interview questions

- How does a CSRF attack work, and why can the attacker not read the response?
- Compare synchronizer tokens, double-submit cookies and SameSite.
- What is the difference between same-site and same-origin? Are `a.github.io` and `b.github.io` the same site?
- What does `SameSite=Lax` allow and block? What happens to a cookie without the attribute?
- How do `frame-ancestors` and HSTS work, and what attack does each prevent?
