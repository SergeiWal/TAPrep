## The threat model of a Node service

By default a Node.js process can do anything the OS user it runs as can do: read files, open sockets, start programs. Any code in the process, yours or from `node_modules`, gets the same rights. So service security has three parts: do not trust input, control dependencies, and limit the rights of the process itself.

## Secrets

Keys, passwords and tokens must not end up in the repository or in the image. They are passed through environment variables or a secret manager (Vault, Kubernetes Secrets, Docker secrets) and read from `process.env` at startup.

- `.env` is convenient locally but must be in `.gitignore`. Since Node.js 20.6 the file can be loaded with the `--env-file=.env` flag without the `dotenv` package.
- Validate required variables at startup and fail immediately, not on the first request.
- Never log `process.env` as a whole or configuration objects with secrets; mask fields in the logger.
- Environment variables are visible to child processes: pass `child_process` an explicit `env` with the minimum needed.

## Injection

Injection happens when user data reaches an interpreter as code.

| Type | Vulnerable code | Safe alternative |
|---|---|---|
| OS command | `` exec(`convert ${name}`) `` | `execFile('convert', [name])` with no shell |
| SQL | `` `SELECT * FROM users WHERE id = ${id}` `` | Parameters: `query('... WHERE id = $1', [id])` |
| Path traversal | `path.join(root, req.query.file)` | Normalize and check the path starts with `root` |
| Prototype pollution | Deep-merging `JSON.parse(body)` into an object | Skip `__proto__`, `constructor`, `prototype`; `Object.create(null)`, `Map` |

`child_process.exec` runs the string through a shell, so `name = "a.png; rm -rf /"` executes a second command. `execFile` and `spawn` without `shell: true` pass the arguments as an array, and no shell interprets them.

Path traversal looks like `file=../../etc/passwd`. A safe check:

```js
import path from 'node:path';

function safeResolve(root, userPath) {
  const resolved = path.resolve(root, userPath);
  if (!resolved.startsWith(path.resolve(root) + path.sep)) {
    throw new Error('Path escapes the root');
  }
  return resolved;
}
```

Prototype pollution happens when a recursive merge copies the `__proto__` key from user JSON: the property lands on `Object.prototype` and therefore on every object in the process. That can turn `if (user.isAdmin)` into `true` for everyone.

## ReDoS

A regular expression with nested quantifiers, such as `/^(a+)+$/`, tries an exponential number of paths on the string `'aaaaaaaaaaaaaaaaaaaaaaaa!'`. Because JavaScript is single-threaded, one such string blocks the event loop and the whole service. Defenses: avoid nested quantifiers and overlapping alternatives, limit input length before applying the regex, check expressions with a linter.

## Dependencies

Most of the code in production comes from `node_modules`, and supply-chain attacks are real: hijacked maintainer accounts, typosquatting (`expresss`), malicious `postinstall` scripts.

- `npm audit` checks the dependency tree against a vulnerability database; `npm audit fix` bumps versions within the declared ranges.
- The lockfile pins exact versions and `integrity` hashes; `npm ci` installs strictly from it and verifies the hashes.
- `npm install --ignore-scripts`, or `ignore-scripts=true` in `.npmrc`, disables install scripts; packages that need a build step can be built explicitly.
- Fewer dependencies mean a smaller attack surface. Before adding a package, look at its activity, its number of maintainers and its transitive dependencies.

## Least privilege

- Do not run the process as root, on a server or in a container (`USER node` in the Dockerfile).
- The container file system can be read-only except for the directories the application really writes to.
- Node.js has an experimental permission model: in Node.js 20 the flag was `--experimental-permission`, in newer versions it is `--permission`. With it, access to the file system, child processes and workers is denied until granted explicitly (`--allow-fs-read=/app`). It is an extra layer, not a sandbox for untrusted code.
- HTTP layer: security headers (`helmet`), body size limits, rate limiting, timeouts.

## Interview questions

- Why is `exec` with a user-supplied string dangerous, and what replaces it?
- How does prototype pollution work, and how do you defend against it?
- What is ReDoS, and why is it more dangerous in Node than in a multi-threaded server?
- How do you defend against npm supply-chain attacks?
- Where do you keep secrets, and how do you keep them out of logs and images?
