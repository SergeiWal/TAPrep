import type { SectionDef } from '../../../types';

export const http: SectionDef = {
  id: 'http',
  title: { ru: 'HTTP', en: 'HTTP' },
  summary: {
    ru: 'Методы и коды ответа, идемпотентность, заголовки и согласование контента, HTTP/1.1–HTTP/3, кэширование, cookies и хранилища.',
    en: 'Methods and status codes, idempotency, headers and content negotiation, HTTP/1.1 to HTTP/3, caching, cookies and storage.',
  },
  articles: [
    {
      id: 'methods-status-codes',
      title: { ru: 'Методы, коды ответа и идемпотентность', en: 'Methods, status codes and idempotency' },
      summary: {
        ru: 'Безопасные, идемпотентные и кэшируемые методы, ключи идемпотентности, важные коды ответа и правила повторов.',
        en: 'Safe, idempotent and cacheable methods, idempotency keys, the status codes that matter and retry rules.',
      },
      sources: [
        { title: 'RFC 9110 — HTTP Semantics: Methods', url: 'https://www.rfc-editor.org/rfc/rfc9110#name-methods' },
        { title: 'RFC 9110 — HTTP Semantics: Status Codes', url: 'https://www.rfc-editor.org/rfc/rfc9110#name-status-codes' },
        { title: 'MDN — HTTP request methods', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods' },
        { title: 'MDN — HTTP response status codes', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status' },
      ],
      quiz: [
        {
          id: 'idempotent-methods',
          kind: 'multiple',
          prompt: {
            ru: 'Какие методы идемпотентны по RFC 9110?',
            en: 'Which methods are idempotent according to RFC 9110?',
          },
          options: [
            { id: 'a', text: '`GET`' },
            { id: 'b', text: '`PUT`' },
            { id: 'c', text: '`DELETE`' },
            { id: 'd', text: '`POST`' },
            { id: 'e', text: '`PATCH`' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'GET (как и все безопасные методы), PUT и DELETE идемпотентны: повтор даёт тот же задуманный эффект. POST не идемпотентен, а PATCH идемпотентностью не обладает в общем случае — зависит от формата изменения.',
            en: 'GET (like every safe method), PUT and DELETE are idempotent: repeating them has the same intended effect. POST is not, and PATCH is not idempotent in general — it depends on the patch format.',
          },
          difficulty: 1,
        },
        {
          id: 'delete-404',
          kind: 'single',
          prompt: {
            ru: 'Первый `DELETE /items/7` вернул `204`, повторный — `404`. Нарушена ли идемпотентность?',
            en: 'The first `DELETE /items/7` returned `204` and the repeat returned `404`. Is idempotency violated?',
          },
          options: [
            { id: 'a', text: { ru: 'Нет: идемпотентность касается состояния сервера, а не одинаковости ответов', en: 'No: idempotency is about server state, not identical responses' } },
            { id: 'b', text: { ru: 'Да: ответы должны совпадать', en: 'Yes: the responses must be identical' } },
            { id: 'c', text: { ru: 'Да: повторный DELETE должен вернуть 204', en: 'Yes: a repeated DELETE must return 204' } },
            { id: 'd', text: { ru: 'DELETE вообще не идемпотентен', en: 'DELETE is not idempotent at all' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'После любого числа вызовов элемента 7 нет — эффект один и тот же. Код ответа может отличаться, на свойство это не влияет.',
            en: 'After any number of calls item 7 is gone, so the effect is the same. The status code may differ; that does not affect the property.',
          },
          difficulty: 2,
        },
        {
          id: 'auth-codes',
          kind: 'single',
          prompt: {
            ru: 'Пользователь вошёл в систему, но пытается открыть админку без нужной роли. Какой код корректен?',
            en: 'A signed-in user without the required role opens the admin panel. Which status is correct?',
          },
          options: [
            { id: 'a', text: '`403 Forbidden`' },
            { id: 'b', text: '`401 Unauthorized`' },
            { id: 'c', text: '`400 Bad Request`' },
            { id: 'd', text: '`409 Conflict`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Пользователь известен, но прав нет — это 403. `401`, несмотря на название, означает «не аутентифицирован»: нет учётных данных или они неверны, и повторная аутентификация может помочь.',
            en: 'The user is known but lacks permission: 403. Despite its name, `401` means "not authenticated": credentials are missing or invalid, and authenticating may help.',
          },
          difficulty: 1,
        },
        {
          id: 'prg',
          kind: 'single',
          prompt: {
            ru: 'После успешной отправки формы `POST /orders` сервер хочет перевести браузер на страницу заказа так, чтобы обновление страницы не отправило форму повторно. Какой ответ подходит лучше всего?',
            en: 'After a successful `POST /orders` form submit the server wants to send the browser to the order page so that a reload does not resubmit the form. Which response fits best?',
          },
          options: [
            { id: 'a', text: '`303 See Other` + `Location: /orders/42`' },
            { id: 'b', text: '`307 Temporary Redirect` + `Location: /orders/42`' },
            { id: 'c', text: '`200 OK` with the order page' },
            { id: 'd', text: '`308 Permanent Redirect` + `Location: /orders/42`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '303 явно говорит «запроси другой ресурс методом GET» — это шаблон Post/Redirect/Get. 307 и 308 сохраняют метод и повторили бы POST, а `200` оставляет POST в истории, и обновление предложит отправить форму снова.',
            en: '303 explicitly means "GET another resource" — the Post/Redirect/Get pattern. 307 and 308 keep the method and would repeat the POST, and a `200` leaves the POST in history so a reload offers to resubmit.',
          },
          difficulty: 2,
        },
        {
          id: 'fetch-404',
          kind: 'single',
          prompt: {
            ru: 'Что произойдёт?\n\n```js\ntry {\n  const res = await fetch(\'/api/missing\'); // сервер отвечает 404\n  console.log(\'ok\', res.status);\n} catch (e) {\n  console.log(\'error\');\n}\n```',
            en: "What happens?\n\n```js\ntry {\n  const res = await fetch('/api/missing'); // the server answers 404\n  console.log('ok', res.status);\n} catch (e) {\n  console.log('error');\n}\n```",
          },
          options: [
            { id: 'a', text: '`ok 404`' },
            { id: 'b', text: '`error`' },
            { id: 'c', text: { ru: 'Ничего не выведется', en: 'Nothing is printed' } },
            { id: 'd', text: '`ok 200`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Промис `fetch` разрешается при любом HTTP-статусе; отклоняется он только при сетевой ошибке или блокировке CORS. Проверяйте `res.ok`.',
            en: 'The `fetch` promise resolves for any HTTP status; it rejects only on a network error or a CORS block. Check `res.ok`.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'should-retry',
          title: { ru: 'Можно ли повторить запрос', en: 'Is a retry safe' },
          description: {
            ru: 'Напишите `shouldRetry(request, response)`. `request` — `{ method, headers }` (`headers` — объект, имена в любом регистре), `response` — `{ status }` или `null` при сетевой ошибке. Вернуть `true`, если запрос **можно повторять** — метод идемпотентен (`GET`, `HEAD`, `OPTIONS`, `TRACE`, `PUT`, `DELETE`, регистр метода любой) или есть заголовок `Idempotency-Key`, — **и стоит повторять**: сетевая ошибка или статус `408`, `429`, `502`, `503`, `504`.',
            en: 'Write `shouldRetry(request, response)`. `request` is `{ method, headers }` (`headers` is an object with names in any case); `response` is `{ status }`, or `null` on a network error. Return `true` if the request **may be retried** — the method is idempotent (`GET`, `HEAD`, `OPTIONS`, `TRACE`, `PUT`, `DELETE`, any case) or an `Idempotency-Key` header is present — **and is worth retrying**: a network error or status `408`, `429`, `502`, `503`, `504`.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function shouldRetry(request, response) {\n  return response === null || response.status >= 500;\n}\n',
          solution:
            "function shouldRetry(request, response) {\n  const idempotentMethods = ['GET', 'HEAD', 'OPTIONS', 'TRACE', 'PUT', 'DELETE'];\n  const hasKey = Object.keys(request.headers || {}).some((name) => name.toLowerCase() === 'idempotency-key');\n  const mayRetry = idempotentMethods.includes(request.method.toUpperCase()) || hasKey;\n  const worthRetrying = response === null || [408, 429, 502, 503, 504].includes(response.status);\n  return mayRetry && worthRetrying;\n}\n",
          tests: `
test('retries idempotent requests on transient failures', () => {
  expect(shouldRetry({ method: 'GET', headers: {} }, null)).toBe(true);
  expect(shouldRetry({ method: 'put', headers: {} }, { status: 503 })).toBe(true);
  expect(shouldRetry({ method: 'DELETE', headers: {} }, { status: 429 })).toBe(true);
});

test('does not retry POST without a key', () => {
  expect(shouldRetry({ method: 'POST', headers: {} }, null)).toBe(false);
  expect(shouldRetry({ method: 'PATCH', headers: {} }, { status: 503 })).toBe(false);
});

test('POST with an idempotency key may be retried', () => {
  expect(shouldRetry({ method: 'POST', headers: { 'Idempotency-Key': 'k-1' } }, { status: 502 })).toBe(true);
  expect(shouldRetry({ method: 'POST', headers: { 'idempotency-key': 'k-1' } }, null)).toBe(true);
});

test('does not retry client errors or non-transient server errors', () => {
  expect(shouldRetry({ method: 'GET', headers: {} }, { status: 404 })).toBe(false);
  expect(shouldRetry({ method: 'GET', headers: {} }, { status: 400 })).toBe(false);
  expect(shouldRetry({ method: 'GET', headers: {} }, { status: 500 })).toBe(false);
  expect(shouldRetry({ method: 'GET', headers: {} }, { status: 408 })).toBe(true);
});
`,
          hints: [
            { ru: 'Разделите проверку на две части: «можно ли» (метод или ключ) и «стоит ли» (тип ошибки).', en: 'Split the check into "may we" (method or key) and "should we" (the kind of failure).' },
          ],
        },
      ],
    },
    {
      id: 'headers-content-negotiation',
      title: { ru: 'Заголовки и согласование контента', en: 'Headers and content negotiation' },
      summary: {
        ru: 'Структура сообщения, группы заголовков, Accept и q-коэффициенты, Vary, Content-Length и chunked.',
        en: 'Message structure, header groups, Accept and q-values, Vary, Content-Length and chunked encoding.',
      },
      sources: [
        { title: 'RFC 9110 — Content Negotiation', url: 'https://www.rfc-editor.org/rfc/rfc9110#name-content-negotiation' },
        { title: 'RFC 9112 — HTTP/1.1 message syntax', url: 'https://www.rfc-editor.org/rfc/rfc9112' },
        { title: 'MDN — Content negotiation', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Content_negotiation' },
        { title: 'MDN — Vary', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Vary' },
      ],
      quiz: [
        {
          id: 'case-insensitive',
          kind: 'single',
          prompt: {
            ru: 'Сервер прислал `CONTENT-TYPE: application/json`. Что вернёт `response.headers.get(\'content-type\')`?',
            en: "The server sent `CONTENT-TYPE: application/json`. What does `response.headers.get('content-type')` return?",
          },
          options: [
            { id: 'a', text: '`application/json`' },
            { id: 'b', text: '`null`' },
            { id: 'c', text: '`undefined`' },
            { id: 'd', text: { ru: 'Ошибку: имя в другом регистре', en: 'An error: the name has a different case' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Имена полей HTTP нечувствительны к регистру, и объект `Headers` ищет без учёта регистра. Значения, напротив, могут быть чувствительны к регистру.',
            en: 'HTTP field names are case-insensitive and `Headers` looks them up case-insensitively. Values, by contrast, may be case-sensitive.',
          },
          difficulty: 1,
        },
        {
          id: 'q-values',
          kind: 'single',
          prompt: {
            ru: 'Запрос: `Accept: text/*;q=0.5, text/html, */*;q=0.1`. Сервер умеет `text/plain` и `image/png`. Что он выберет при честном согласовании?',
            en: 'Request: `Accept: text/*;q=0.5, text/html, */*;q=0.1`. The server can produce `text/plain` and `image/png`. What does proper negotiation pick?',
          },
          options: [
            { id: 'a', text: '`text/plain` (q=0.5)' },
            { id: 'b', text: '`image/png` (q=0.1)' },
            { id: 'c', text: { ru: '`406 Not Acceptable`', en: '`406 Not Acceptable`' } },
            { id: 'd', text: '`text/plain` (q=1)' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`text/plain` подходит под `text/*` (q=0.5), а `text/html` к нему не относится. `image/png` подходит только под `*/*` с q=0.1. Самый конкретный подходящий диапазон определяет качество, и 0.5 > 0.1.',
            en: '`text/plain` matches `text/*` (q=0.5); `text/html` does not apply to it. `image/png` matches only `*/*` with q=0.1. The most specific matching range sets the quality, and 0.5 > 0.1.',
          },
          difficulty: 2,
        },
        {
          id: 'vary-bug',
          kind: 'single',
          prompt: {
            ru: 'Сервер отдаёт Brotli тем, кто прислал `Accept-Encoding: br`, и несжатый ответ остальным, но не ставит `Vary`. Что может случиться за CDN?',
            en: 'A server sends Brotli to clients that send `Accept-Encoding: br` and an uncompressed response to others, but sets no `Vary`. What can happen behind a CDN?',
          },
          options: [
            { id: 'a', text: { ru: 'CDN закэширует один вариант и отдаст Brotli клиенту, который его не поддерживает', en: 'The CDN caches one variant and serves Brotli to a client that does not support it' } },
            { id: 'b', text: { ru: 'Ничего: CDN всегда учитывает все заголовки запроса', en: 'Nothing: CDNs always key on every request header' } },
            { id: 'c', text: { ru: 'CDN перестанет кэшировать ответы', en: 'The CDN stops caching responses' } },
            { id: 'd', text: { ru: 'Браузер сам распакует любой формат', en: 'The browser decompresses any format itself' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Ключ кэша по умолчанию — метод и URL. `Vary: Accept-Encoding` добавляет заголовок в ключ, и кэш хранит варианты отдельно. Без него первый закэшированный вариант уйдёт всем.',
            en: 'The default cache key is method plus URL. `Vary: Accept-Encoding` adds the header to the key so variants are stored separately. Without it the first cached variant goes to everyone.',
          },
          difficulty: 2,
        },
        {
          id: 'set-cookie-combine',
          kind: 'single',
          prompt: {
            ru: 'Почему несколько заголовков `Set-Cookie` нельзя объединить в один через запятую, как другие повторяющиеся поля?',
            en: 'Why can several `Set-Cookie` headers not be combined into one with commas like other repeated fields?',
          },
          options: [
            { id: 'a', text: { ru: 'Значения cookie содержат запятые (например, в `Expires`), и объединение стало бы неоднозначным', en: 'Cookie values contain commas (for example in `Expires`), so combining would be ambiguous' } },
            { id: 'b', text: { ru: 'Браузер принимает только одну cookie на ответ', en: 'Browsers accept only one cookie per response' } },
            { id: 'c', text: { ru: '`Set-Cookie` разрешён только в HTTP/2', en: '`Set-Cookie` is only allowed in HTTP/2' } },
            { id: 'd', text: { ru: 'Объединять можно, это обычная практика', en: 'It can be combined; that is common practice' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Даты вида `Expires=Wed, 21 Oct 2026 07:28:00 GMT` содержат запятую, поэтому RFC выделяет `Set-Cookie` как исключение: каждое поле хранится отдельно. Ответ может установить сколько угодно cookies.',
            en: 'Dates like `Expires=Wed, 21 Oct 2026 07:28:00 GMT` contain a comma, so the RFC makes `Set-Cookie` an exception: each field is kept separately. A response may set any number of cookies.',
          },
          difficulty: 2,
        },
        {
          id: 'chunked',
          kind: 'multiple',
          prompt: {
            ru: 'Какие утверждения о `Transfer-Encoding: chunked` верны?',
            en: 'Which statements about `Transfer-Encoding: chunked` are true?',
          },
          options: [
            { id: 'a', text: { ru: 'Позволяет начать отправку тела, не зная его итогового размера', en: 'It allows sending a body before its total size is known' } },
            { id: 'b', text: { ru: 'Используется в HTTP/1.1; в HTTP/2 и HTTP/3 запрещён', en: 'It is used in HTTP/1.1; HTTP/2 and HTTP/3 forbid it' } },
            { id: 'c', text: { ru: 'Конец тела обозначается частью нулевого размера', en: 'The end of the body is marked by a zero-size chunk' } },
            { id: 'd', text: { ru: 'Это способ сжатия, как gzip', en: 'It is a compression scheme like gzip' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Chunked — способ разметки тела для потоковой передачи (например, SSR), а не сжатие. В HTTP/2 и HTTP/3 границы задают кадры DATA, и `Transfer-Encoding` там не используется.',
            en: 'Chunked is a body framing method for streaming (for example SSR), not compression. In HTTP/2 and HTTP/3 DATA frames mark the boundaries and `Transfer-Encoding` is not used.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'parse-response-head',
          title: { ru: 'Разбор заголовка HTTP-ответа', en: 'Parse an HTTP response head' },
          description: {
            ru: 'Напишите `parseResponseHead(text)`. `text` — начало ответа HTTP/1.1: строка статуса, строки заголовков, пустая строка и, возможно, тело. Строки разделены `\\r\\n` (принимайте и `\\n`). Вернуть `{ version, status, reason, headers }`: `status` — число, `reason` — остаток строки статуса (может содержать пробелы или быть пустым). В `headers` имена в нижнем регистре, значения без пробелов по краям; повторяющиеся заголовки объединяются через `", "`, кроме `set-cookie` — он всегда массив. Всё после пустой строки игнорируется.',
            en: 'Write `parseResponseHead(text)`. `text` is the start of an HTTP/1.1 response: a status line, header lines, an empty line and possibly a body. Lines are separated by `\\r\\n` (accept `\\n` too). Return `{ version, status, reason, headers }`: `status` is a number, `reason` is the rest of the status line (it may contain spaces or be empty). In `headers` names are lower-cased and values trimmed; repeated headers are joined with `", "`, except `set-cookie`, which is always an array. Everything after the empty line is ignored.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: "function parseResponseHead(text) {\n  const lines = text.split('\\n');\n  const [version, status, reason] = lines[0].split(' ');\n  const headers = {};\n  for (const line of lines.slice(1)) {\n    const [name, value] = line.split(': ');\n    if (name) headers[name] = value;\n  }\n  return { version, status, reason, headers };\n}\n",
          solution:
            "function parseResponseHead(text) {\n  const lines = text.split(/\\r?\\n/);\n  const statusLine = lines[0];\n  const firstSpace = statusLine.indexOf(' ');\n  const secondSpace = statusLine.indexOf(' ', firstSpace + 1);\n  const version = statusLine.slice(0, firstSpace);\n  const status = Number(secondSpace === -1 ? statusLine.slice(firstSpace + 1) : statusLine.slice(firstSpace + 1, secondSpace));\n  const reason = secondSpace === -1 ? '' : statusLine.slice(secondSpace + 1);\n  const headers = {};\n  for (const line of lines.slice(1)) {\n    if (line === '') break;\n    const colon = line.indexOf(':');\n    const name = line.slice(0, colon).trim().toLowerCase();\n    const value = line.slice(colon + 1).trim();\n    if (name === 'set-cookie') {\n      (headers[name] ||= []).push(value);\n    } else if (name in headers) {\n      headers[name] += ', ' + value;\n    } else {\n      headers[name] = value;\n    }\n  }\n  return { version, status, reason, headers };\n}\n",
          tests: `
test('parses the status line', () => {
  const head = parseResponseHead('HTTP/1.1 404 Not Found\\r\\nContent-Length: 0\\r\\n\\r\\n');
  expect(head.version).toBe('HTTP/1.1');
  expect(head.status).toBe(404);
  expect(head.reason).toBe('Not Found');
});

test('lower-cases names and trims values', () => {
  const head = parseResponseHead('HTTP/1.1 200 OK\\r\\nContent-Type:   text/html; charset=utf-8  \\r\\nX-Request-ID:abc\\r\\n\\r\\n');
  expect(head.headers).toEqual({ 'content-type': 'text/html; charset=utf-8', 'x-request-id': 'abc' });
});

test('combines repeated headers but keeps set-cookie separate', () => {
  const text = [
    'HTTP/1.1 200 OK',
    'Cache-Control: public',
    'cache-control: max-age=60',
    'Set-Cookie: a=1; Path=/',
    'Set-Cookie: b=2; Expires=Wed, 21 Oct 2026 07:28:00 GMT',
    '',
    '',
  ].join('\\r\\n');
  const head = parseResponseHead(text);
  expect(head.headers['cache-control']).toBe('public, max-age=60');
  expect(head.headers['set-cookie']).toEqual(['a=1; Path=/', 'b=2; Expires=Wed, 21 Oct 2026 07:28:00 GMT']);
});

test('ignores the body and accepts LF line endings', () => {
  const head = parseResponseHead('HTTP/1.1 200 OK\\nContent-Type: application/json\\n\\n{"Fake-Header": "x"}\\nNot-A-Header: y');
  expect(head.headers).toEqual({ 'content-type': 'application/json' });
});

test('handles an empty reason phrase and a header value with colons', () => {
  const head = parseResponseHead('HTTP/1.1 204 \\r\\nLocation: https://example.com:8443/a\\r\\n\\r\\n');
  expect(head.status).toBe(204);
  expect(head.reason).toBe('');
  expect(head.headers.location).toBe('https://example.com:8443/a');
});
`,
          hints: [
            { ru: 'Режьте строку статуса по первым двум пробелам, а заголовок — по первому двоеточию. Остановитесь на первой пустой строке.', en: 'Split the status line at the first two spaces and each header at its first colon. Stop at the first empty line.' },
          ],
        },
        {
          id: 'negotiate-media-type',
          title: { ru: 'Согласование типа контента', en: 'Negotiate a media type' },
          description: {
            ru: 'Напишите `negotiate(accept, available)`. `accept` — значение заголовка `Accept` (может быть пустым или `undefined` — тогда считать `*/*`), `available` — массив типов, которые умеет сервер, в порядке его предпочтения. Для каждого типа найдите **самый конкретный** подходящий диапазон (`type/subtype` > `type/*` > `*/*`), его `q` (по умолчанию 1, прочие параметры игнорируются) — качество типа. Вернуть тип с наибольшим качеством > 0; при равенстве — первый в `available`. Если подходящих нет, вернуть `null`. Сравнение без учёта регистра.',
            en: 'Write `negotiate(accept, available)`. `accept` is the `Accept` header value (it may be empty or `undefined`, which means `*/*`); `available` lists the types the server can produce, in its order of preference. For each type find the **most specific** matching range (`type/subtype` > `type/*` > `*/*`); its `q` (default 1, other parameters ignored) is the type’s quality. Return the type with the highest quality above 0; on ties, the first in `available`. If none is acceptable, return `null`. Comparison is case-insensitive.',
          },
          difficulty: 3,
          language: 'javascript',
          starter: "function negotiate(accept, available) {\n  return available.find((type) => (accept || '').includes(type)) ?? null;\n}\n",
          solution:
            "function negotiate(accept, available) {\n  const ranges = (accept && accept.trim() ? accept : '*/*').split(',').map((part) => {\n    const [range, ...params] = part.split(';').map((s) => s.trim());\n    let q = 1;\n    for (const param of params) {\n      const [key, value] = param.split('=').map((s) => s.trim());\n      if (key.toLowerCase() === 'q') q = Number(value);\n    }\n    const [type, subtype] = range.toLowerCase().split('/');\n    return { type, subtype, q };\n  });\n  let best = null;\n  let bestQ = 0;\n  for (const candidate of available) {\n    const [type, subtype] = candidate.toLowerCase().split('/');\n    let specificity = -1;\n    let quality = 0;\n    for (const r of ranges) {\n      let s = -1;\n      if (r.type === type && r.subtype === subtype) s = 2;\n      else if (r.type === type && r.subtype === '*') s = 1;\n      else if (r.type === '*' && r.subtype === '*') s = 0;\n      if (s > specificity) {\n        specificity = s;\n        quality = r.q;\n      }\n    }\n    if (quality > bestQ) {\n      best = candidate;\n      bestQ = quality;\n    }\n  }\n  return best;\n}\n",
          tests: `
test('picks the highest quality', () => {
  expect(negotiate('application/json;q=0.5, text/*;q=0.8, */*;q=0.1', ['application/json', 'text/csv', 'image/png'])).toBe('text/csv');
});

test('the most specific range wins, even with a lower q', () => {
  expect(negotiate('text/*;q=0.9, text/html;q=0.2', ['text/html', 'text/plain'])).toBe('text/plain');
});

test('q=0 excludes a type', () => {
  expect(negotiate('*/*, application/xml;q=0', ['application/xml', 'application/json'])).toBe('application/json');
  expect(negotiate('application/xml;q=0', ['application/xml'])).toBeNull();
});

test('ties go to the server preference order', () => {
  expect(negotiate('application/json, text/html', ['text/html', 'application/json'])).toBe('text/html');
});

test('missing header means anything; no match gives null', () => {
  expect(negotiate(undefined, ['application/json', 'text/html'])).toBe('application/json');
  expect(negotiate('', ['text/html'])).toBe('text/html');
  expect(negotiate('image/webp, image/avif', ['text/html'])).toBeNull();
});

test('ignores case, spaces and other parameters', () => {
  expect(negotiate('Text/HTML ; level=1 ; q=0.4 , application/JSON;q=0.6', ['text/html', 'application/json'])).toBe('application/json');
});
`,
          hints: [
            { ru: 'Разберите `Accept` в список `{ type, subtype, q }`. Для кандидата выберите подходящий диапазон с наибольшей конкретностью (2, 1 или 0) и возьмите его `q`.', en: 'Parse `Accept` into `{ type, subtype, q }` entries. For each candidate choose the matching range with the highest specificity (2, 1 or 0) and take its `q`.' },
          ],
        },
        {
          id: 'parse-query',
          title: { ru: 'Разбор строки запроса', en: 'Parse a query string' },
          description: {
            ru: 'Напишите `parseQuery(search)` без `URLSearchParams`. `search` — строка вроде `"?a=1&b=2&a=3"` (ведущий `?` необязателен). Вернуть объект: ключи и значения декодируются (`+` → пробел, затем `decodeURIComponent`); ключ без `=` получает `""`; значение режется по первому `=`; пустые сегменты (`&&`) пропускаются; повторяющийся ключ даёт массив значений в порядке появления.',
            en: 'Write `parseQuery(search)` without `URLSearchParams`. `search` is a string like `"?a=1&b=2&a=3"` (the leading `?` is optional). Return an object: keys and values are decoded (`+` → space, then `decodeURIComponent`); a key without `=` gets `""`; the value is split at the first `=`; empty segments (`&&`) are skipped; a repeated key produces an array of values in order.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: "function parseQuery(search) {\n  const result = {};\n  for (const pair of search.replace('?', '').split('&')) {\n    const [key, value] = pair.split('=');\n    result[key] = value;\n  }\n  return result;\n}\n",
          solution:
            "function parseQuery(search) {\n  const decode = (s) => decodeURIComponent(s.replace(/\\+/g, ' '));\n  const result = {};\n  const text = search.startsWith('?') ? search.slice(1) : search;\n  for (const segment of text.split('&')) {\n    if (segment === '') continue;\n    const eq = segment.indexOf('=');\n    const key = decode(eq === -1 ? segment : segment.slice(0, eq));\n    const value = eq === -1 ? '' : decode(segment.slice(eq + 1));\n    if (!(key in result)) result[key] = value;\n    else if (Array.isArray(result[key])) result[key].push(value);\n    else result[key] = [result[key], value];\n  }\n  return result;\n}\n",
          tests: `
test('simple pairs with and without ?', () => {
  expect(parseQuery('?page=2&sort=price')).toEqual({ page: '2', sort: 'price' });
  expect(parseQuery('page=2')).toEqual({ page: '2' });
  expect(parseQuery('')).toEqual({});
});

test('repeated keys become arrays', () => {
  expect(parseQuery('?tag=a&tag=b&tag=c&x=1')).toEqual({ tag: ['a', 'b', 'c'], x: '1' });
});

test('decodes plus signs and percent escapes', () => {
  expect(parseQuery('?name=John+Doe&q=%D0%BF%D1%80%D0%B8%D0%B2%D0%B5%D1%82&sum=1%2B1')).toEqual({ name: 'John Doe', q: 'привет', sum: '1+1' });
});

test('keys without values, empty values and extra equals signs', () => {
  expect(parseQuery('?flag&empty=&eq=a=b&&')).toEqual({ flag: '', empty: '', eq: 'a=b' });
});

test('does not use URLSearchParams', () => {
  expect(source).not.toMatch(/URLSearchParams/);
});
`,
          hints: [
            { ru: 'Сначала замените `+` на пробел, потом вызывайте `decodeURIComponent` — иначе закодированный `%2B` превратится в пробел.', en: 'Replace `+` with a space first and call `decodeURIComponent` after, otherwise an encoded `%2B` would turn into a space.' },
          ],
        },
      ],
    },
    {
      id: 'http-versions',
      title: { ru: 'HTTP/1.1, HTTP/2 и HTTP/3', en: 'HTTP/1.1, HTTP/2 and HTTP/3' },
      summary: {
        ru: 'Постоянные соединения и лимит в шесть соединений, мультиплексирование и HPACK, QUIC, 0-RTT и миграция соединений.',
        en: 'Persistent connections and the six-connection limit, multiplexing and HPACK, QUIC, 0-RTT and connection migration.',
      },
      sources: [
        { title: 'RFC 9113 — HTTP/2', url: 'https://www.rfc-editor.org/rfc/rfc9113' },
        { title: 'RFC 9114 — HTTP/3', url: 'https://www.rfc-editor.org/rfc/rfc9114' },
        { title: 'RFC 9000 — QUIC', url: 'https://www.rfc-editor.org/rfc/rfc9000' },
        { title: 'MDN — Evolution of HTTP', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Evolution_of_HTTP' },
        { title: 'Cloudflare — What is HTTP/3?', url: 'https://www.cloudflare.com/learning/performance/what-is-http3/' },
      ],
      quiz: [
        {
          id: 'h2-solves',
          kind: 'single',
          prompt: {
            ru: 'Какую проблему HTTP/1.1 решает мультиплексирование в HTTP/2?',
            en: 'Which HTTP/1.1 problem does HTTP/2 multiplexing solve?',
          },
          options: [
            { id: 'a', text: { ru: 'Блокировку начала очереди на уровне HTTP: ответы больше не ждут друг друга в одном соединении', en: 'HTTP-level head-of-line blocking: responses no longer wait for each other on one connection' } },
            { id: 'b', text: { ru: 'Блокировку начала очереди на уровне TCP', en: 'TCP-level head-of-line blocking' } },
            { id: 'c', text: { ru: 'Отсутствие шифрования', en: 'The lack of encryption' } },
            { id: 'd', text: { ru: 'Стоимость DNS-запросов', en: 'The cost of DNS lookups' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Потоки HTTP/2 чередуются в одном соединении, и медленный ответ не держит остальные. Но все потоки делят упорядоченный поток TCP, поэтому HOL уровня TCP остаётся — его решает HTTP/3.',
            en: 'HTTP/2 streams interleave on one connection, so a slow response does not hold up others. All streams still share one ordered TCP stream, so TCP-level HOL remains; HTTP/3 solves that.',
          },
          difficulty: 1,
        },
        {
          id: 'why-udp',
          kind: 'multiple',
          prompt: {
            ru: 'Почему QUIC реализован поверх UDP, а не как новый протокол рядом с TCP?',
            en: 'Why is QUIC built on UDP rather than as a new protocol next to TCP?',
          },
          options: [
            { id: 'a', text: { ru: 'Промежуточное оборудование в интернете пропускает в основном TCP и UDP; новый протокол IP блокировался бы', en: 'Internet middleboxes mostly pass TCP and UDP; a new IP protocol would be blocked' } },
            { id: 'b', text: { ru: 'Транспорт в пространстве пользователя можно обновлять вместе с браузером, без обновлений ядра ОС', en: 'A user-space transport can be updated with the browser, without OS kernel updates' } },
            { id: 'c', text: { ru: 'UDP сам гарантирует доставку и порядок', en: 'UDP itself guarantees delivery and order' } },
            { id: 'd', text: { ru: 'Собственные потоки снимают блокировку начала очереди между потоками', en: 'Its own streams remove head-of-line blocking between streams' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'UDP — минимальная обёртка, которую пропускают сети; поверх неё QUIC сам делает надёжность, порядок внутри потока и шифрование, и развивается в браузерах и серверах. Сам UDP ничего не гарантирует.',
            en: 'UDP is a minimal wrapper networks let through; on top of it QUIC implements reliability, per-stream ordering and encryption itself, and evolves in browsers and servers. UDP itself guarantees nothing.',
          },
          difficulty: 2,
        },
        {
          id: 'sharding-h2',
          kind: 'single',
          prompt: {
            ru: 'Сайт переехал на HTTP/2. Стоит ли сохранить шардинг статики по `static1`…`static4.example.com`?',
            en: 'A site moved to HTTP/2. Should it keep sharding assets across `static1`…`static4.example.com`?',
          },
          options: [
            { id: 'a', text: { ru: 'Нет: каждый шард — лишние DNS, TCP и TLS, а мультиплексирование и так даёт параллельность в одном соединении', en: 'No: each shard costs extra DNS, TCP and TLS, while multiplexing already gives parallelism on one connection' } },
            { id: 'b', text: { ru: 'Да: без шардинга браузер загрузит не больше шести файлов', en: 'Yes: without sharding the browser loads at most six files' } },
            { id: 'c', text: { ru: 'Да: HTTP/2 требует отдельный домен на каждый тип ресурса', en: 'Yes: HTTP/2 requires a separate domain per resource type' } },
            { id: 'd', text: { ru: 'Без разницы', en: 'It makes no difference' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Шардинг обходил лимит в ~6 соединений HTTP/1.1. В HTTP/2 одно соединение несёт сколько угодно потоков, а дополнительные источники только добавляют рукопожатия и делят окно перегрузки.',
            en: 'Sharding worked around HTTP/1.1’s ~6-connection limit. In HTTP/2 one connection carries any number of streams, and extra origins only add handshakes and split the congestion window.',
          },
          difficulty: 1,
        },
        {
          id: 'zero-rtt-risk',
          kind: 'single',
          prompt: {
            ru: 'В чём риск данных 0-RTT в TLS 1.3 и QUIC?',
            en: 'What is the risk of 0-RTT data in TLS 1.3 and QUIC?',
          },
          options: [
            { id: 'a', text: { ru: 'Атакующий может воспроизвести их повторно, поэтому туда стоит класть только идемпотентные запросы', en: 'An attacker can replay it, so it should carry only idempotent requests' } },
            { id: 'b', text: { ru: 'Они передаются без шифрования', en: 'It is sent unencrypted' } },
            { id: 'c', text: { ru: 'Они отключают проверку сертификата', en: 'It disables certificate checks' } },
            { id: 'd', text: { ru: 'Риска нет', en: 'There is no risk' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Данные 0-RTT шифруются ключом из прошлой сессии, но у них нет защиты от повторного воспроизведения. Повтор GET безвреден, повтор POST с оплатой — нет.',
            en: '0-RTT data is encrypted with a key from a previous session but has no replay protection. Replaying a GET is harmless; replaying a payment POST is not.',
          },
          difficulty: 2,
        },
        {
          id: 'h3-discovery',
          kind: 'single',
          prompt: {
            ru: 'Как браузер узнаёт, что сервер поддерживает HTTP/3?',
            en: 'How does a browser learn that a server supports HTTP/3?',
          },
          options: [
            { id: 'a', text: { ru: 'Из заголовка `Alt-Svc: h3=":443"` в ответе по TCP или из DNS-записи `HTTPS`', en: 'From an `Alt-Svc: h3=":443"` header on a TCP response or from a DNS `HTTPS` record' } },
            { id: 'b', text: { ru: 'Из схемы `http3://` в URL', en: 'From an `http3://` URL scheme' } },
            { id: 'c', text: { ru: 'Из кода ответа `101 Switching Protocols`', en: 'From a `101 Switching Protocols` response' } },
            { id: 'd', text: { ru: 'Браузер всегда сначала пробует QUIC', en: 'The browser always tries QUIC first' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Схемы `http3://` нет: URL остаётся `https://`. Сервер объявляет альтернативный сервис через `Alt-Svc` или запись `HTTPS` в DNS, и последующие соединения пробуют QUIC с откатом на TCP. `101` — механизм апгрейда HTTP/1.1, например для WebSocket.',
            en: 'There is no `http3://` scheme: the URL stays `https://`. The server advertises an alternative service via `Alt-Svc` or a DNS `HTTPS` record, and later connections try QUIC with a TCP fallback. `101` is the HTTP/1.1 upgrade mechanism, used for WebSocket.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'http-caching',
      title: { ru: 'Кэширование HTTP', en: 'HTTP caching' },
      summary: {
        ru: 'Свежесть и возраст, директивы Cache-Control, валидация через ETag и 304, Vary, CDN и стратегия кэширования ресурсов.',
        en: 'Freshness and age, Cache-Control directives, ETag validation and 304, Vary, CDNs and an asset caching strategy.',
      },
      sources: [
        { title: 'RFC 9111 — HTTP Caching', url: 'https://www.rfc-editor.org/rfc/rfc9111' },
        { title: 'MDN — HTTP caching', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching' },
        { title: 'web.dev — Prevent unnecessary network requests with the HTTP Cache', url: 'https://web.dev/articles/http-cache' },
        { title: 'Cloudflare — What is a CDN?', url: 'https://www.cloudflare.com/learning/cdn/what-is-a-cdn/' },
      ],
      quiz: [
        {
          id: 'no-cache-meaning',
          kind: 'single',
          prompt: {
            ru: 'Что означает `Cache-Control: no-cache` в ответе?',
            en: 'What does `Cache-Control: no-cache` on a response mean?',
          },
          options: [
            { id: 'a', text: { ru: 'Ответ можно хранить, но перед каждым использованием нужно проверить его на сервере', en: 'The response may be stored but must be revalidated with the server before every use' } },
            { id: 'b', text: { ru: 'Ответ нельзя сохранять ни в каком кэше', en: 'The response must not be stored in any cache' } },
            { id: 'c', text: { ru: 'Ответ можно хранить только в браузере', en: 'Only the browser may store the response' } },
            { id: 'd', text: { ru: 'Ответ свеж бесконечно', en: 'The response is fresh forever' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`no-cache` требует повторной проверки (обычно дешёвой, с ответом 304). Запрет хранения — это `no-store`, а «только браузер» — `private`.',
            en: '`no-cache` requires revalidation (usually cheap, answered with 304). Forbidding storage is `no-store`, and "browser only" is `private`.',
          },
          difficulty: 1,
        },
        {
          id: 'age-math',
          kind: 'single',
          prompt: {
            ru: 'Ответ получен с `Cache-Control: max-age=300` и `Age: 120` (заголовок `Date` равен моменту получения). Сколько ещё секунд он будет свеж в браузере?',
            en: 'A response arrives with `Cache-Control: max-age=300` and `Age: 120` (the `Date` header equals the time of receipt). For how many more seconds is it fresh in the browser?',
          },
          options: [
            { id: 'a', text: '`180`' },
            { id: 'b', text: '`300`' },
            { id: 'c', text: '`420`' },
            { id: 'd', text: '`120`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Возраст уже 120 с: ответ пролежал столько в общем кэше. Свежесть заканчивается, когда возраст достигнет 300, то есть через 300 − 120 = 180 с.',
            en: 'The age is already 120 s: the response spent that long in a shared cache. Freshness ends when the age reaches 300, so in 300 − 120 = 180 s.',
          },
          difficulty: 2,
        },
        {
          id: 'weak-etag',
          kind: 'single',
          prompt: {
            ru: 'В кэше лежит ответ с `ETag: W/"v5"`. Клиент отправляет `If-None-Match: "v5"`. Что ответит сервер, если ресурс не менялся?',
            en: 'A cached response has `ETag: W/"v5"`. The client sends `If-None-Match: "v5"`. What does the server answer if the resource has not changed?',
          },
          options: [
            { id: 'a', text: { ru: '`304 Not Modified`: `If-None-Match` использует слабое сравнение', en: '`304 Not Modified`: `If-None-Match` uses weak comparison' } },
            { id: 'b', text: { ru: '`200 OK`: слабый и сильный ETag не совпадают', en: '`200 OK`: weak and strong ETags never match' } },
            { id: 'c', text: { ru: '`412 Precondition Failed`', en: '`412 Precondition Failed`' } },
            { id: 'd', text: { ru: '`400 Bad Request`', en: '`400 Bad Request`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'При слабом сравнении префикс `W/` игнорируется, сравниваются только кавычки с содержимым. Сильное сравнение требуется для `If-Match` и запросов диапазонов.',
            en: 'Weak comparison ignores the `W/` prefix and compares only the quoted tags. Strong comparison is required for `If-Match` and range requests.',
          },
          difficulty: 2,
        },
        {
          id: 'asset-strategy',
          kind: 'multiple',
          prompt: {
            ru: 'Какие настройки кэширования разумны для SPA?',
            en: 'Which caching settings are sensible for an SPA?',
          },
          options: [
            { id: 'a', text: { ru: '`app.3f9a1c.js`: `public, max-age=31536000, immutable`', en: '`app.3f9a1c.js`: `public, max-age=31536000, immutable`' } },
            { id: 'b', text: { ru: '`index.html`: `no-cache` с `ETag`', en: '`index.html`: `no-cache` with an `ETag`' } },
            { id: 'c', text: { ru: '`index.html`: `max-age=31536000`', en: '`index.html`: `max-age=31536000`' } },
            { id: 'd', text: { ru: '`/api/me` за CDN: `private, no-cache`', en: '`/api/me` behind a CDN: `private, no-cache`' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Файлы с хешем в имени меняют URL при изменении — их можно кэшировать навсегда. HTML должен проверяться, иначе пользователи застрянут на старом деплое со ссылками на удалённые чанки. Персональные данные — `private`, чтобы CDN не отдал их другим.',
            en: 'Fingerprinted files change URL when they change, so they can be cached forever. HTML must be revalidated or users get stuck on an old deploy pointing at deleted chunks. Personal data is `private` so the CDN never serves it to others.',
          },
          difficulty: 2,
        },
        {
          id: 'expires-zero',
          kind: 'single',
          prompt: {
            ru: 'В ответе нет `Cache-Control`, но есть `Expires: 0`. Как его трактует кэш?',
            en: 'A response has no `Cache-Control` but has `Expires: 0`. How does a cache treat it?',
          },
          options: [
            { id: 'a', text: { ru: 'Некорректная дата означает «уже устарел»: перед использованием нужна проверка', en: 'An invalid date means "already expired": it must be revalidated before use' } },
            { id: 'b', text: { ru: 'Свеж бесконечно', en: 'Fresh forever' } },
            { id: 'c', text: { ru: 'Свеж 0 секунд с 1970 года, то есть ещё долго', en: 'Fresh for 0 seconds since 1970, so for a long time' } },
            { id: 'd', text: { ru: 'Кэш применит эвристику по `Last-Modified`', en: 'The cache applies a `Last-Modified` heuristic' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'RFC 9111 требует считать некорректное значение `Expires` (в том числе `0`) моментом в прошлом. Эвристика применяется, только когда явной информации о свежести нет совсем.',
            en: 'RFC 9111 says an invalid `Expires` value (including `0`) represents a time in the past. Heuristics apply only when there is no explicit freshness information at all.',
          },
          difficulty: 3,
        },
      ],
      tasks: [
        {
          id: 'cache-freshness',
          title: { ru: 'Свежесть ответа в кэше', en: 'Freshness of a cached response' },
          description: {
            ru: 'Напишите `freshness(headers, { receivedAt, now })` для **приватного** кэша. `headers` — объект с именами в нижнем регистре (`cache-control`, `date`, `expires`, `age`), `receivedAt` и `now` — миллисекунды эпохи. Вернуть `{ lifetime, age, fresh }` в секундах:\n\n- `lifetime`: `max-age` из `Cache-Control` (а `s-maxage` игнорируется); иначе `(Expires − Date)`, где `Date` по умолчанию равен `receivedAt`, некорректный или прошедший `Expires` даёт 0; иначе 0;\n- `age = max((receivedAt − Date) / 1000, Age, 0) + (now − receivedAt) / 1000`, где отсутствующий `Date` равен `receivedAt`, отсутствующий `Age` — 0;\n- `fresh = lifetime > age`, но всегда `false`, если в `Cache-Control` есть `no-cache` или `no-store`.\n\nДаты разбирайте через `Date.parse`.',
            en: 'Write `freshness(headers, { receivedAt, now })` for a **private** cache. `headers` is an object with lower-case names (`cache-control`, `date`, `expires`, `age`); `receivedAt` and `now` are epoch milliseconds. Return `{ lifetime, age, fresh }` in seconds:\n\n- `lifetime`: `max-age` from `Cache-Control` (`s-maxage` is ignored); otherwise `(Expires − Date)` where `Date` defaults to `receivedAt`, and an invalid or past `Expires` gives 0; otherwise 0;\n- `age = max((receivedAt − Date) / 1000, Age, 0) + (now − receivedAt) / 1000`, where a missing `Date` equals `receivedAt` and a missing `Age` is 0;\n- `fresh = lifetime > age`, but always `false` if `Cache-Control` contains `no-cache` or `no-store`.\n\nParse dates with `Date.parse`.',
          },
          difficulty: 3,
          language: 'javascript',
          starter: "function freshness(headers, { receivedAt, now }) {\n  const match = /max-age=(\\d+)/.exec(headers['cache-control'] || '');\n  const lifetime = match ? Number(match[1]) : 0;\n  const age = (now - receivedAt) / 1000;\n  return { lifetime, age, fresh: lifetime > age };\n}\n",
          solution:
            "function freshness(headers, { receivedAt, now }) {\n  const directives = {};\n  for (const part of (headers['cache-control'] || '').split(',')) {\n    const [rawName, rawValue] = part.split('=');\n    const name = rawName.trim().toLowerCase();\n    if (name) directives[name] = rawValue === undefined ? true : rawValue.trim().replace(/^\"|\"$/g, '');\n  }\n  const parsedDate = headers.date ? Date.parse(headers.date) : NaN;\n  const dateMs = Number.isNaN(parsedDate) ? receivedAt : parsedDate;\n  let lifetime = 0;\n  if (directives['max-age'] !== undefined) {\n    lifetime = Number(directives['max-age']) || 0;\n  } else if (headers.expires !== undefined) {\n    const expiresMs = Date.parse(headers.expires);\n    lifetime = Number.isNaN(expiresMs) ? 0 : Math.max(0, (expiresMs - dateMs) / 1000);\n  }\n  const ageHeader = Number(headers.age) || 0;\n  const age = Math.max((receivedAt - dateMs) / 1000, ageHeader, 0) + (now - receivedAt) / 1000;\n  const forbidden = directives['no-cache'] !== undefined || directives['no-store'] !== undefined;\n  return { lifetime, age, fresh: !forbidden && lifetime > age };\n}\n",
          tests: `
const T = Date.parse('Tue, 03 Dec 2024 10:00:00 GMT');
const date = 'Tue, 03 Dec 2024 10:00:00 GMT';

test('max-age and elapsed time', () => {
  expect(freshness({ 'cache-control': 'max-age=60', date }, { receivedAt: T, now: T + 30000 })).toEqual({ lifetime: 60, age: 30, fresh: true });
  expect(freshness({ 'cache-control': 'max-age=60', date }, { receivedAt: T, now: T + 61000 }).fresh).toBe(false);
});

test('the Age header counts time spent in shared caches', () => {
  const result = freshness({ 'cache-control': 'public, max-age=300', date, age: '120' }, { receivedAt: T, now: T + 170000 });
  expect(result).toEqual({ lifetime: 300, age: 290, fresh: true });
  expect(freshness({ 'cache-control': 'max-age=300', date, age: '120' }, { receivedAt: T, now: T + 181000 }).fresh).toBe(false);
});

test('apparent age from Date when it is larger than Age', () => {
  const result = freshness({ 'cache-control': 'max-age=100', date, age: '5' }, { receivedAt: T + 20000, now: T + 20000 });
  expect(result.age).toBe(20);
});

test('s-maxage is ignored by a private cache', () => {
  expect(freshness({ 'cache-control': 's-maxage=600, max-age=10', date }, { receivedAt: T, now: T + 60000 })).toEqual({ lifetime: 10, age: 60, fresh: false });
});

test('Expires minus Date, invalid Expires is stale', () => {
  const headers = { date, expires: 'Tue, 03 Dec 2024 11:00:00 GMT' };
  expect(freshness(headers, { receivedAt: T, now: T + 1000 })).toEqual({ lifetime: 3600, age: 1, fresh: true });
  expect(freshness({ date, expires: '0' }, { receivedAt: T, now: T }).fresh).toBe(false);
  expect(freshness({ date, expires: '0' }, { receivedAt: T, now: T }).lifetime).toBe(0);
});

test('max-age wins over Expires; no-cache and no-store are never fresh', () => {
  expect(freshness({ 'cache-control': 'max-age=5', date, expires: 'Tue, 03 Dec 2024 11:00:00 GMT' }, { receivedAt: T, now: T + 10000 }).fresh).toBe(false);
  expect(freshness({ 'cache-control': 'no-cache, max-age=600', date }, { receivedAt: T, now: T }).fresh).toBe(false);
  expect(freshness({ 'cache-control': 'no-store', date }, { receivedAt: T, now: T }).fresh).toBe(false);
});

test('no caching headers means lifetime 0', () => {
  expect(freshness({ date }, { receivedAt: T, now: T })).toEqual({ lifetime: 0, age: 0, fresh: false });
});
`,
          hints: [
            { ru: 'Разберите `Cache-Control` в словарь директив. Возраст на момент получения — максимум из «видимого» возраста по `Date` и заголовка `Age`.', en: 'Parse `Cache-Control` into a directive map. The age at receipt is the maximum of the apparent age from `Date` and the `Age` header.' },
          ],
        },
        {
          id: 'if-none-match',
          title: { ru: 'Проверка If-None-Match', en: 'Evaluate If-None-Match' },
          description: {
            ru: 'Напишите `matchesIfNoneMatch(etag, header)`: вернуть `true`, если сервер должен ответить `304`. `etag` — текущий ETag ресурса (`"v1"` или `W/"v1"`), `header` — значение `If-None-Match`: `*` (совпадает с любым) или список ETag через запятую. Используйте **слабое сравнение** (префикс `W/` игнорируется). Внимание: внутри кавычек ETag может быть запятая, поэтому делить по запятым нельзя — выделяйте элементы шаблоном `(W/)?"…"`.',
            en: 'Write `matchesIfNoneMatch(etag, header)`: return `true` if the server should answer `304`. `etag` is the resource’s current ETag (`"v1"` or `W/"v1"`); `header` is the `If-None-Match` value: `*` (matches anything) or a comma-separated list of ETags. Use **weak comparison** (the `W/` prefix is ignored). Note that an ETag may contain a comma inside its quotes, so do not split on commas — extract items with the pattern `(W/)?"…"`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: "function matchesIfNoneMatch(etag, header) {\n  return header.split(',').map((s) => s.trim()).includes(etag);\n}\n",
          solution:
            "function matchesIfNoneMatch(etag, header) {\n  if (header.trim() === '*') return true;\n  const opaque = (tag) => tag.replace(/^W\\//, '');\n  const tags = header.match(/(?:W\\/)?\"[^\"]*\"/g) || [];\n  return tags.some((tag) => opaque(tag) === opaque(etag));\n}\n",
          tests: `
test('exact match in a list', () => {
  expect(matchesIfNoneMatch('"v2"', '"v1", "v2"')).toBe(true);
  expect(matchesIfNoneMatch('"v3"', '"v1", "v2"')).toBe(false);
});

test('weak comparison ignores W/', () => {
  expect(matchesIfNoneMatch('W/"v5"', '"v5"')).toBe(true);
  expect(matchesIfNoneMatch('"v5"', 'W/"v5"')).toBe(true);
  expect(matchesIfNoneMatch('W/"v5"', 'W/"v6"')).toBe(false);
});

test('star matches anything', () => {
  expect(matchesIfNoneMatch('"anything"', '*')).toBe(true);
});

test('handles commas inside ETags and odd spacing', () => {
  expect(matchesIfNoneMatch('"a,b"', '"x",W/"a,b"')).toBe(true);
  expect(matchesIfNoneMatch('"b"', '"a,b"')).toBe(false);
});
`,
          hints: [
            { ru: '`header.match(/(?:W\\/)?"[^"]*"/g)` вернёт все ETag списка; сравнивайте их без префикса `W/`.', en: '`header.match(/(?:W\\/)?"[^"]*"/g)` returns every ETag in the list; compare them without the `W/` prefix.' },
          ],
        },
      ],
    },
    {
      id: 'cookies-storage',
      title: { ru: 'Cookies и хранилища браузера', en: 'Cookies and browser storage' },
      summary: {
        ru: 'Атрибуты Set-Cookie, префиксы, SameSite, same-site и same-origin, localStorage, sessionStorage, IndexedDB и где хранить токены.',
        en: 'Set-Cookie attributes, prefixes, SameSite, same-site versus same-origin, localStorage, sessionStorage, IndexedDB and where to keep tokens.',
      },
      sources: [
        { title: 'RFC 6265 — HTTP State Management Mechanism', url: 'https://www.rfc-editor.org/rfc/rfc6265' },
        { title: 'MDN — Using HTTP cookies', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies' },
        { title: 'MDN — Set-Cookie', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie' },
        { title: 'web.dev — Storage for the web', url: 'https://web.dev/articles/storage-for-the-web' },
      ],
      quiz: [
        {
          id: 'httponly',
          kind: 'single',
          prompt: {
            ru: 'От чего защищает атрибут `HttpOnly`?',
            en: 'What does the `HttpOnly` attribute protect against?',
          },
          options: [
            { id: 'a', text: { ru: 'От чтения cookie через `document.cookie`, то есть от кражи скриптом при XSS', en: 'Reading the cookie via `document.cookie`, i.e. theft by a script during XSS' } },
            { id: 'b', text: { ru: 'От отправки cookie по HTTP без TLS', en: 'Sending the cookie over plain HTTP' } },
            { id: 'c', text: { ru: 'От отправки cookie в межсайтовых запросах', en: 'Sending the cookie on cross-site requests' } },
            { id: 'd', text: { ru: 'От всех последствий XSS', en: 'All consequences of XSS' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`HttpOnly` прячет cookie от JavaScript. Передачу только по HTTPS обеспечивает `Secure`, межсайтовые запросы — `SameSite`. Внедрённый скрипт по-прежнему может делать запросы от имени пользователя.',
            en: '`HttpOnly` hides the cookie from JavaScript. HTTPS-only transport is `Secure`, cross-site requests are `SameSite`. An injected script can still make requests on the user’s behalf.',
          },
          difficulty: 1,
        },
        {
          id: 'same-site-origin',
          kind: 'multiple',
          prompt: {
            ru: 'Какие пары URL относятся к **одному сайту** (same-site)?',
            en: 'Which URL pairs are the **same site**?',
          },
          options: [
            { id: 'a', text: '`https://app.example.com` / `https://api.example.com`' },
            { id: 'b', text: '`https://example.com` / `https://example.com:8443`' },
            { id: 'c', text: '`https://example.com` / `https://example.org`' },
            { id: 'd', text: '`https://shop.example.com` / `http://shop.example.com`' },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Сайт — схема и регистрируемый домен (eTLD+1); порт и поддомены не учитываются. Первые две пары — один сайт, но разные источники. `.com` и `.org` — разные домены, а `http` и `https` — разные схемы, значит, разные сайты.',
            en: 'A site is the scheme plus the registrable domain (eTLD+1); ports and subdomains do not count. The first two pairs are the same site but different origins. `.com` versus `.org` are different domains, and `http` versus `https` are different schemes, so different sites.',
          },
          difficulty: 2,
        },
        {
          id: 'host-prefix',
          kind: 'single',
          prompt: {
            ru: 'Какой Set-Cookie браузер **отвергнет**?',
            en: 'Which Set-Cookie will the browser **reject**?',
          },
          options: [
            { id: 'a', text: '`__Host-sid=1; Secure; Path=/; Domain=example.com`' },
            { id: 'b', text: '`__Host-sid=1; Secure; Path=/`' },
            { id: 'c', text: '`__Secure-sid=1; Secure; Domain=example.com`' },
            { id: 'd', text: '`sid=1; Path=/`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Префикс `__Host-` требует `Secure`, `Path=/` и запрещает `Domain` — чтобы cookie принадлежала ровно одному хосту и поддомен не мог её перезаписать. `__Secure-` требует только `Secure`.',
            en: 'The `__Host-` prefix requires `Secure` and `Path=/` and forbids `Domain`, so the cookie belongs to exactly one host and a subdomain cannot overwrite it. `__Secure-` only requires `Secure`.',
          },
          difficulty: 2,
        },
        {
          id: 'session-storage-scope',
          kind: 'single',
          prompt: {
            ru: 'Пользователь открыл одну и ту же страницу в двух вкладках. Где данные будут общими для обеих вкладок?',
            en: 'A user opens the same page in two tabs. Where is data shared between both tabs?',
          },
          options: [
            { id: 'a', text: { ru: 'В `localStorage` и IndexedDB, но не в `sessionStorage`', en: 'In `localStorage` and IndexedDB, but not in `sessionStorage`' } },
            { id: 'b', text: { ru: 'Только в `sessionStorage`', en: 'Only in `sessionStorage`' } },
            { id: 'c', text: { ru: 'Ни в одном хранилище', en: 'In no storage' } },
            { id: 'd', text: { ru: 'Во всех, включая `sessionStorage`', en: 'In all of them, including `sessionStorage`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`sessionStorage` привязан к вкладке (контексту просмотра) и источнику. `localStorage` и IndexedDB общие для всех вкладок одного источника; изменения `localStorage` вызывают событие `storage` в других вкладках.',
            en: '`sessionStorage` is scoped to the tab (browsing context) and origin. `localStorage` and IndexedDB are shared across tabs of one origin; `localStorage` changes fire a `storage` event in other tabs.',
          },
          difficulty: 1,
        },
        {
          id: 'token-storage',
          kind: 'single',
          prompt: {
            ru: 'Чем рискованно хранение access-токена в `localStorage`?',
            en: 'What is the risk of keeping an access token in `localStorage`?',
          },
          options: [
            { id: 'a', text: { ru: 'Любой скрипт, выполненный на странице при XSS, прочитает токен и унесёт его', en: 'Any script running on the page during XSS can read and exfiltrate the token' } },
            { id: 'b', text: { ru: 'Токен автоматически уйдёт на сторонние сайты (CSRF)', en: 'The token is automatically sent to third-party sites (CSRF)' } },
            { id: 'c', text: { ru: 'Токен пропадёт при закрытии вкладки', en: 'The token disappears when the tab closes' } },
            { id: 'd', text: { ru: '`localStorage` передаётся по сети в открытом виде', en: '`localStorage` travels over the network in plain text' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`localStorage` доступен любому JS этого источника. Зато он не отправляется автоматически, поэтому CSRF не грозит. Он переживает закрытие вкладки и не передаётся по сети.',
            en: '`localStorage` is readable by any JS on the origin. On the other hand it is never sent automatically, so CSRF does not apply. It survives closing the tab and never travels over the network.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'parse-set-cookie',
          title: { ru: 'Разбор Set-Cookie', en: 'Parse Set-Cookie' },
          description: {
            ru: 'Напишите `parseSetCookie(header)`. Первая пара до `;` — имя и значение (делится по первому `=`, оба без пробелов по краям; значение может содержать `=`). Остальные части — атрибуты: имя в нижнем регистре, значение без пробелов по краям; атрибут без `=` (например, `Secure`, `HttpOnly`) получает `true`; повторный атрибут перезаписывает предыдущий. Вернуть `{ name, value, attributes }`. Если в первой паре нет `=` или имя пустое, вернуть `null`.',
            en: 'Write `parseSetCookie(header)`. The first pair before `;` is the name and value (split at the first `=`, both trimmed; the value may contain `=`). The remaining parts are attributes: the name lower-cased, the value trimmed; an attribute without `=` (such as `Secure`, `HttpOnly`) gets `true`; a repeated attribute overwrites the earlier one. Return `{ name, value, attributes }`. If the first pair has no `=` or the name is empty, return `null`.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: "function parseSetCookie(header) {\n  const [pair, ...rest] = header.split(';');\n  const [name, value] = pair.split('=');\n  const attributes = {};\n  for (const part of rest) {\n    const [key, val] = part.split('=');\n    attributes[key] = val;\n  }\n  return { name, value, attributes };\n}\n",
          solution:
            "function parseSetCookie(header) {\n  const [pair, ...rest] = header.split(';');\n  const eq = pair.indexOf('=');\n  if (eq === -1) return null;\n  const name = pair.slice(0, eq).trim();\n  if (!name) return null;\n  const value = pair.slice(eq + 1).trim();\n  const attributes = {};\n  for (const part of rest) {\n    const index = part.indexOf('=');\n    const key = (index === -1 ? part : part.slice(0, index)).trim().toLowerCase();\n    if (!key) continue;\n    attributes[key] = index === -1 ? true : part.slice(index + 1).trim();\n  }\n  return { name, value, attributes };\n}\n",
          tests: `
test('name, value and attributes', () => {
  expect(parseSetCookie('session=abc123; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=3600')).toEqual({
    name: 'session',
    value: 'abc123',
    attributes: { path: '/', secure: true, httponly: true, samesite: 'Lax', 'max-age': '3600' },
  });
});

test('values may contain = and dates may contain commas', () => {
  const cookie = parseSetCookie('token=a=b==; Expires=Wed, 21 Oct 2026 07:28:00 GMT');
  expect(cookie.value).toBe('a=b==');
  expect(cookie.attributes.expires).toBe('Wed, 21 Oct 2026 07:28:00 GMT');
});

test('trims spaces and normalises attribute names', () => {
  expect(parseSetCookie('  theme = dark ;  DOMAIN = example.com ;secure')).toEqual({
    name: 'theme',
    value: 'dark',
    attributes: { domain: 'example.com', secure: true },
  });
});

test('later attributes overwrite earlier ones; empty value is allowed', () => {
  expect(parseSetCookie('a=; Path=/x; path=/y').attributes.path).toBe('/y');
  expect(parseSetCookie('a=; Path=/x').value).toBe('');
});

test('invalid first pairs give null', () => {
  expect(parseSetCookie('justtext; Path=/')).toBeNull();
  expect(parseSetCookie('=value; Path=/')).toBeNull();
});
`,
          hints: [
            { ru: 'Делите каждую часть по **первому** `=` через `indexOf`, а не `split(\'=\')`.', en: "Split each part at the **first** `=` with `indexOf`, not `split('=')`." },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'conditional-flow',
      kind: 'single',
      prompt: {
        ru: 'Браузер держит устаревший ответ с `ETag: "v7"`. Что произойдёт при следующем обращении к ресурсу, если он не менялся?',
        en: 'The browser holds a stale response with `ETag: "v7"`. What happens on the next access if the resource has not changed?',
      },
      options: [
        { id: 'a', text: { ru: 'Браузер отправит `If-None-Match: "v7"`, получит `304` без тела и использует сохранённую копию', en: 'The browser sends `If-None-Match: "v7"`, gets a bodiless `304` and uses the stored copy' } },
        { id: 'b', text: { ru: 'Браузер скачает ресурс заново с `200`', en: 'The browser downloads the resource again with `200`' } },
        { id: 'c', text: { ru: 'Браузер отдаст устаревшую копию без запроса', en: 'The browser serves the stale copy without any request' } },
        { id: 'd', text: { ru: 'Браузер отправит `If-Match: "v7"` и получит `412`', en: 'The browser sends `If-Match: "v7"` and gets `412`' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Устаревший ответ с валидатором проверяется условным GET: сервер подтверждает актуальность ответом 304, и тело не передаётся. `If-Match` используется для защиты записи, а не для чтения.',
        en: 'A stale response with a validator is checked with a conditional GET: the server confirms it with 304 and no body is sent. `If-Match` guards writes, not reads.',
      },
      difficulty: 1,
    },
    {
      id: 'post-caching',
      kind: 'single',
      prompt: {
        ru: 'Почему CDN по умолчанию не кэширует ответы на `POST /api/search`, даже если сервер добавил `Cache-Control: max-age=60`?',
        en: 'Why does a CDN not cache `POST /api/search` responses by default, even with `Cache-Control: max-age=60`?',
      },
      options: [
        { id: 'a', text: { ru: 'POST не безопасен и не идемпотентен, а ключ кэша не учитывает тело запроса; кэши хранят только GET/HEAD', en: 'POST is neither safe nor idempotent and the cache key ignores the request body; caches store GET/HEAD' } },
        { id: 'b', text: { ru: 'POST всегда возвращает 201', en: 'POST always returns 201' } },
        { id: 'c', text: { ru: '`max-age` действует только в браузере', en: '`max-age` only works in browsers' } },
        { id: 'd', text: { ru: 'CDN не умеет кэшировать JSON', en: 'CDNs cannot cache JSON' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Кэши работают с безопасными методами, а ключ — метод и URL; разные тела POST дали бы одинаковый ключ. Поиск лучше делать через GET с параметрами в строке запроса — тогда он кэшируется естественно.',
        en: 'Caches work with safe methods, keyed by method and URL; different POST bodies would collide on one key. Make search a GET with query parameters and it caches naturally.',
      },
      difficulty: 2,
    },
    {
      id: 'protocol-features',
      kind: 'multiple',
      prompt: {
        ru: 'Что меняется при переходе с HTTP/1.1 на HTTP/2, а что остаётся прежним?',
        en: 'What changes when moving from HTTP/1.1 to HTTP/2, and what stays the same? Pick the statements that are true.',
      },
      options: [
        { id: 'a', text: { ru: 'Методы, коды ответа и семантика `Cache-Control` остаются прежними', en: 'Methods, status codes and `Cache-Control` semantics stay the same' } },
        { id: 'b', text: { ru: 'Заголовки сжимаются (HPACK) и передаются в нижнем регистре', en: 'Headers are compressed (HPACK) and sent lower-cased' } },
        { id: 'c', text: { ru: 'Cookies перестают работать', en: 'Cookies stop working' } },
        { id: 'd', text: { ru: 'Несколько запросов идут одновременно по одному соединению', en: 'Several requests run concurrently on one connection' } },
      ],
      correct: ['a', 'b', 'd'],
      explanation: {
        ru: 'HTTP/2 меняет только способ передачи: двоичные кадры, сжатие заголовков, мультиплексирование. Семантика из RFC 9110, включая cookies и кэширование, не меняется.',
        en: 'HTTP/2 changes only the wire format: binary frames, header compression, multiplexing. The RFC 9110 semantics, including cookies and caching, stay the same.',
      },
      difficulty: 1,
    },
    {
      id: 'cookie-cache-leak',
      kind: 'single',
      prompt: {
        ru: 'Страница `/account` отдаётся с `Set-Cookie` и `Cache-Control: public, max-age=300` через CDN. Чем это опасно?',
        en: 'The `/account` page is served through a CDN with `Set-Cookie` and `Cache-Control: public, max-age=300`. Why is that dangerous?',
      },
      options: [
        { id: 'a', text: { ru: 'CDN может закэшировать персональную страницу (и даже cookie) и отдать её другим пользователям', en: 'The CDN may cache the personal page (and even the cookie) and serve it to other users' } },
        { id: 'b', text: { ru: 'Браузер отвергнет cookie', en: 'The browser rejects the cookie' } },
        { id: 'c', text: { ru: 'Страница будет загружаться медленнее', en: 'The page loads more slowly' } },
        { id: 'd', text: { ru: 'Ничем: cookie не кэшируются', en: 'Not at all: cookies are never cached' } },
      ],
      correct: ['a'],
      explanation: {
        ru: '`public` разрешает общим кэшам хранить ответ, а ключ кэша не включает cookie пользователя. Персональные ответы помечают `private` или `no-store`; многие CDN по умолчанию не кэшируют ответы с `Set-Cookie`, но полагаться на это нельзя.',
        en: '`public` lets shared caches store the response, and the cache key does not include the user’s cookie. Personal responses are `private` or `no-store`; many CDNs skip responses with `Set-Cookie` by default, but do not rely on it.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'cache-decision',
      title: { ru: 'Решение кэша', en: 'Cache decision' },
      description: {
        ru: 'Напишите `cacheDecision(stored, request, now)` для приватного кэша браузера. `stored` — `null` или `{ headers, receivedAt }` (имена заголовков в нижнем регистре, `receivedAt` и `now` — мс эпохи); `request` — `{ method, headers }`. Вернуть `\'use-cached\'`, `\'revalidate\'` или `\'fetch\'` по правилам, проверяя их по порядку:\n\n1. метод не `GET` и не `HEAD` → `fetch`;\n2. нет `stored` → `fetch`;\n3. `no-store` в `Cache-Control` запроса или сохранённого ответа → `fetch`;\n4. `no-cache` в `Cache-Control` запроса или ответа → `revalidate`, если у ответа есть `etag` или `last-modified`, иначе `fetch`;\n5. ответ свеж → `use-cached`;\n6. иначе → `revalidate` при наличии валидатора, иначе `fetch`.\n\nСвежесть: `lifetime` — `max-age` (иначе `Expires − Date`, некорректный `Expires` — 0; иначе 0), `age = max((receivedAt − Date)/1000, Age, 0) + (now − receivedAt)/1000`, свеж, если `lifetime > age`.',
        en: "Write `cacheDecision(stored, request, now)` for a private browser cache. `stored` is `null` or `{ headers, receivedAt }` (lower-case header names; `receivedAt` and `now` are epoch ms); `request` is `{ method, headers }`. Return `'use-cached'`, `'revalidate'` or `'fetch'`, checking the rules in order:\n\n1. the method is not `GET` or `HEAD` → `fetch`;\n2. no `stored` → `fetch`;\n3. `no-store` in the request’s or the stored response’s `Cache-Control` → `fetch`;\n4. `no-cache` in the request’s or the response’s `Cache-Control` → `revalidate` if the response has `etag` or `last-modified`, otherwise `fetch`;\n5. the response is fresh → `use-cached`;\n6. otherwise → `revalidate` if there is a validator, otherwise `fetch`.\n\nFreshness: `lifetime` is `max-age` (else `Expires − Date`, an invalid `Expires` gives 0; else 0), `age = max((receivedAt − Date)/1000, Age, 0) + (now − receivedAt)/1000`, fresh if `lifetime > age`.",
      },
      difficulty: 3,
      language: 'javascript',
      starter: "function cacheDecision(stored, request, now) {\n  if (!stored) return 'fetch';\n  return 'use-cached';\n}\n",
      solution:
        "function cacheDecision(stored, request, now) {\n  const parse = (value) => {\n    const out = {};\n    for (const part of (value || '').split(',')) {\n      const [rawName, rawValue] = part.split('=');\n      const name = rawName.trim().toLowerCase();\n      if (name) out[name] = rawValue === undefined ? true : rawValue.trim();\n    }\n    return out;\n  };\n  const method = request.method.toUpperCase();\n  if (method !== 'GET' && method !== 'HEAD') return 'fetch';\n  if (!stored) return 'fetch';\n  const req = parse((request.headers || {})['cache-control']);\n  const res = parse(stored.headers['cache-control']);\n  if (req['no-store'] || res['no-store']) return 'fetch';\n  const hasValidator = Boolean(stored.headers.etag || stored.headers['last-modified']);\n  if (req['no-cache'] || res['no-cache']) return hasValidator ? 'revalidate' : 'fetch';\n  const parsedDate = stored.headers.date ? Date.parse(stored.headers.date) : NaN;\n  const dateMs = Number.isNaN(parsedDate) ? stored.receivedAt : parsedDate;\n  let lifetime = 0;\n  if (res['max-age'] !== undefined) lifetime = Number(res['max-age']) || 0;\n  else if (stored.headers.expires !== undefined) {\n    const expiresMs = Date.parse(stored.headers.expires);\n    lifetime = Number.isNaN(expiresMs) ? 0 : Math.max(0, (expiresMs - dateMs) / 1000);\n  }\n  const age = Math.max((stored.receivedAt - dateMs) / 1000, Number(stored.headers.age) || 0, 0) + (now - stored.receivedAt) / 1000;\n  if (lifetime > age) return 'use-cached';\n  return hasValidator ? 'revalidate' : 'fetch';\n}\n",
      tests: `
const T = Date.parse('Tue, 03 Dec 2024 10:00:00 GMT');
const date = 'Tue, 03 Dec 2024 10:00:00 GMT';
const get = { method: 'GET', headers: {} };
const entry = (headers) => ({ headers: { date, ...headers }, receivedAt: T });

test('non-GET requests and empty cache go to the network', () => {
  expect(cacheDecision(entry({ 'cache-control': 'max-age=600' }), { method: 'POST', headers: {} }, T)).toBe('fetch');
  expect(cacheDecision(null, get, T)).toBe('fetch');
});

test('fresh responses are reused', () => {
  expect(cacheDecision(entry({ 'cache-control': 'max-age=600' }), get, T + 60000)).toBe('use-cached');
  expect(cacheDecision(entry({ 'cache-control': 'max-age=600' }), { method: 'head', headers: {} }, T)).toBe('use-cached');
});

test('stale responses revalidate only with a validator', () => {
  expect(cacheDecision(entry({ 'cache-control': 'max-age=60', etag: '"v1"' }), get, T + 120000)).toBe('revalidate');
  expect(cacheDecision(entry({ 'cache-control': 'max-age=60', 'last-modified': date }), get, T + 120000)).toBe('revalidate');
  expect(cacheDecision(entry({ 'cache-control': 'max-age=60' }), get, T + 120000)).toBe('fetch');
});

test('no-cache forces revalidation even when fresh', () => {
  expect(cacheDecision(entry({ 'cache-control': 'no-cache, max-age=600', etag: '"v1"' }), get, T)).toBe('revalidate');
  expect(cacheDecision(entry({ 'cache-control': 'max-age=600', etag: '"v1"' }), { method: 'GET', headers: { 'cache-control': 'no-cache' } }, T)).toBe('revalidate');
  expect(cacheDecision(entry({ 'cache-control': 'no-cache' }), get, T)).toBe('fetch');
});

test('no-store on either side bypasses the cache', () => {
  expect(cacheDecision(entry({ 'cache-control': 'no-store', etag: '"v1"' }), get, T)).toBe('fetch');
  expect(cacheDecision(entry({ 'cache-control': 'max-age=600' }), { method: 'GET', headers: { 'cache-control': 'no-store' } }, T)).toBe('fetch');
});

test('Age and Expires are taken into account', () => {
  expect(cacheDecision(entry({ 'cache-control': 'max-age=300', age: '290', etag: '"v1"' }), get, T + 20000)).toBe('revalidate');
  expect(cacheDecision(entry({ expires: 'Tue, 03 Dec 2024 11:00:00 GMT' }), get, T + 60000)).toBe('use-cached');
  expect(cacheDecision(entry({ expires: '0', etag: '"v1"' }), get, T)).toBe('revalidate');
});
`,
      hints: [
        { ru: 'Сначала все ранние выходы (метод, отсутствие записи, `no-store`, `no-cache`), затем расчёт свежести, как в задаче про свежесть.', en: 'Do the early exits first (method, missing entry, `no-store`, `no-cache`), then compute freshness as in the freshness task.' },
      ],
    },
  ],
};
