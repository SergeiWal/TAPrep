## The minimal server

```js
import http from 'node:http';

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('hello\n');
});

server.listen(3000, () => console.log('listening on 3000'));
```

`createServer` returns an `http.Server` (an `EventEmitter`), and the function is a listener of its `'request'` event. It is called once per request with two objects:

- `req` — `http.IncomingMessage`, a **Readable** stream of the request body plus `method`, `url`, `headers`, `httpVersion`;
- `res` — `http.ServerResponse`, a **Writable** stream of the response body plus methods for the status and headers.

Express, Koa and Fastify are built on these two objects; knowing them explains what frameworks do for you.

## Request line and headers

`req.url` contains only the path and the query string (`/users?page=2`), not the host. Parse it with the WHATWG URL API: `new URL(req.url, 'http://localhost')`, then `url.pathname` and `url.searchParams.get('page')`.

`req.headers` is an object with **lower-cased** header names: `req.headers['content-type']`, regardless of how the client wrote them. Duplicate headers are merged: most are joined with `, `, `set-cookie` is always an array, and for some (like `content-type`) duplicates are dropped. The original order and case are in `req.rawHeaders`.

## Status and headers of the response

```js
res.statusCode = 201;
res.setHeader('Location', '/users/42');
res.setHeader('Content-Type', 'application/json');
res.end(JSON.stringify({ id: 42 }));
```

Headers are sent together with the first byte of the body: the first `res.write()` or `res.end()` sends them implicitly, `res.writeHead()` explicitly. After that `res.headersSent` is `true`, and `setHeader` throws `ERR_HTTP_HEADERS_SENT`. This is the source of the common error "Cannot set headers after they are sent" — usually a handler that responds twice, for example in both a `catch` and the normal path.

Every request must end with `res.end()`. A forgotten `end()` leaves the client waiting until a timeout fires. If no `Content-Length` is set, Node uses `Transfer-Encoding: chunked` for HTTP/1.1 responses.

## Reading the body

The body is not parsed for you: it arrives as stream chunks.

```js
async function readJson(req, limit = 1_000_000) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw Object.assign(new Error('Payload too large'), { status: 413 });
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
```

Important details: limit the size (otherwise a client can stream gigabytes into memory), concatenate buffers before decoding (a UTF-8 character can be split between chunks), and treat `JSON.parse` errors as a client error (`400`), not a server one.

## Routing and errors

Without a framework routing is a `switch` on `req.method` and `url.pathname`. Two things frameworks add are worth reproducing even in a small server: a `404` for unknown routes and a single error boundary.

```js
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'POST' && url.pathname === '/users') {
      const user = await readJson(req);
      return sendJson(res, 201, await createUser(user));
    }
    sendJson(res, 404, { error: 'Not found' });
  } catch (err) {
    if (!res.headersSent) sendJson(res, err.status ?? 500, { error: err.message });
    else res.destroy(err);
  }
});
```

The listener's returned promise is ignored by the `EventEmitter`, so without `try/catch` a rejected `await` becomes an unhandled rejection and the client never gets a response.

## Timeouts and limits

| Setting | Default | What it protects against |
|---|---|---|
| `server.headersTimeout` | 60 s | A client sending headers very slowly (Slowloris) |
| `server.requestTimeout` | 300 s | A whole request (headers and body) taking too long |
| `server.keepAliveTimeout` | 5 s | Idle keep-alive connections staying open |
| `server.timeout` | 0 (off) | Socket inactivity |
| `maxHeaderSize` | 16 KiB | Oversized headers |

Values differ in old versions, so check them for yours. Behind a reverse proxy (nginx, a cloud load balancer) the proxy usually enforces its own limits, but the Node values still matter for connections between the proxy and Node.

## Frameworks vs plain http

| Concern | `node:http` | Express / Fastify |
|---|---|---|
| Routing with params | Manual | Built in |
| Body parsing and size limits | Manual | Middleware / built in |
| Error boundary | Manual `try/catch` | Error middleware / hooks |
| Performance overhead | None | Small (Fastify), noticeable (Express) |

## Interview questions

- What types are `req` and `res`, and what follows from them being streams?
- Why does `setHeader` throw `ERR_HTTP_HEADERS_SENT`, and which handler bug usually causes it?
- How do you read a JSON body correctly, and what must be limited?
- What happens to the client if an `async` request handler throws and nothing catches it?
- Which server timeouts exist, and what attack does `headersTimeout` mitigate?
