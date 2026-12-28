## Cross-site scripting

**XSS** happens when attacker-controlled data ends up executed as code in your page. The script then runs with your origin's full privileges: it can read the DOM and non-`HttpOnly` cookies, call your APIs with the user's session, change what the user sees, or log keystrokes.

| Type | Where the payload lives | Example |
|---|---|---|
| Reflected | in the request, echoed back by the server | `/search?q=<script>…</script>` rendered into the results page |
| Stored | saved on the server, shown to other users | a comment containing `<img src=x onerror=…>` |
| DOM-based | handled entirely in client-side JS | `el.innerHTML = location.hash.slice(1)` |

The root cause is always the same: data crossed into a context where it is interpreted as markup or code.

## Output encoding by context

The primary defence is to **encode data for the context it is inserted into** (OWASP XSS Prevention Cheat Sheet):

| Context | Example | Safe approach |
|---|---|---|
| HTML text | `<p>USER</p>` | escape `& < > " '` |
| HTML attribute | `<input value="USER">` | quote the attribute and escape it |
| URL | `<a href="USER">` | validate the scheme (block `javascript:`), percent-encode parameters |
| JavaScript | `<script>var x = 'USER'</script>` | avoid; pass data via `JSON` in a data attribute or a `type="application/json"` block |
| CSS | `style="color: USER"` | avoid; allow-list values |

```js
function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')   // first, or later entities get double-encoded
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
```

In the DOM, prefer APIs that treat data as text: `textContent`, `setAttribute` for non-URL attributes, `createElement`. **Sinks** that parse HTML or execute code — `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, `new Function`, `setTimeout('string')`, `href="javascript:…"` — need extra care.

## Frameworks help, with holes

React, Vue and Angular escape interpolated text by default: `<div>{comment}</div>` is safe. The escape hatches are where XSS returns:

- `dangerouslySetInnerHTML={{ __html: html }}` (React), `v-html` (Vue), `bypassSecurityTrustHtml` (Angular);
- URLs: `<a href={userUrl}>` accepts `javascript:alert(1)` (React warns but does not block it in all versions) — validate that the scheme is `http:` or `https:`;
- server-side rendering that serialises state into `<script>window.__STATE__ = ${JSON.stringify(state)}</script>`: a string containing `</script>` closes the tag. Escape `<` as `<` when embedding JSON in HTML.

When you must render user HTML (rich text, Markdown output), **sanitise** it with a maintained allow-list sanitiser such as DOMPurify. Regex-based "strip `<script>`" filters are always bypassable (`<img onerror>`, `<svg onload>`, mixed case, encoding tricks).

## Content Security Policy

CSP is a response header that tells the browser which sources of scripts, styles, images, connections and frames are allowed. It is **defence in depth**: if an injection slips through, the injected script does not run.

```http
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-r4nd0m' https://cdn.example.com;
  img-src 'self' data: https:; connect-src 'self' https://api.example.com; frame-ancestors 'none';
  object-src 'none'; base-uri 'none'; report-to csp-endpoint
```

| Directive | Controls |
|---|---|
| `default-src` | fallback for fetch directives not listed |
| `script-src` / `style-src` | scripts / stylesheets, including inline ones |
| `img-src`, `font-src`, `media-src` | those resource types |
| `connect-src` | `fetch`, XHR, WebSocket, EventSource destinations |
| `frame-ancestors` | who may embed this page (clickjacking defence; header only, not `<meta>`) |
| `object-src`, `base-uri` | plugins and `<base>` hijacking; set to `'none'` |
| `report-to` / `report-uri` | where violation reports are sent |

Source expressions: `'self'` (same origin), `'none'`, hosts like `https://cdn.example.com` or `https://*.example.com`, schemes like `https:` or `data:`, `'nonce-…'`, `'sha256-…'`, `'unsafe-inline'`, `'unsafe-eval'`, `'strict-dynamic'`.

**Allow-lists of hosts are weak** in practice: one JSONP endpoint or an old Angular copy on an allowed CDN gives an attacker a bypass. The recommended **strict CSP** uses nonces or hashes:

- the server generates a fresh random **nonce** per response and puts it on every legitimate `<script nonce="r4nd0m">`; injected scripts do not know it;
- **hashes** allow specific inline scripts by their content;
- `'strict-dynamic'` lets a trusted (nonced) script load further scripts, so bundler-injected chunks work without listing hosts;
- when a nonce or hash is present, `'unsafe-inline'` is ignored by modern browsers (it stays only as a fallback for very old ones).

Inline event handlers (`onclick="…"`) and `javascript:` URLs are blocked under a strict policy; move them to `addEventListener`.

Roll out with `Content-Security-Policy-Report-Only` first: violations are reported but nothing is blocked.

**Trusted Types** (`require-trusted-types-for 'script'`) go further for DOM XSS: dangerous sinks like `innerHTML` only accept typed objects created by a policy you define, so raw strings cannot reach them.

## Interview questions

- What are reflected, stored and DOM-based XSS?
- Why is output encoding context-dependent? How do you safely put user data into an attribute or a URL?
- Where can XSS still happen in a React application?
- How does a nonce-based CSP stop an injected script? Why are host allow-lists weak?
- What does `Content-Security-Policy-Report-Only` do, and what are Trusted Types?
