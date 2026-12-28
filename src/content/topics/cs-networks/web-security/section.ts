import type { SectionDef } from '../../../types';

export const webSecurity: SectionDef = {
  id: 'web-security',
  title: { ru: 'Безопасность веба', en: 'Web security' },
  summary: {
    ru: 'TLS и сертификаты, политика одного источника и CORS, XSS и CSP, CSRF и SameSite, clickjacking и HSTS.',
    en: 'TLS and certificates, the same-origin policy and CORS, XSS and CSP, CSRF and SameSite, clickjacking and HSTS.',
  },
  articles: [
    {
      id: 'tls-certificates',
      title: { ru: 'TLS и сертификаты', en: 'TLS and certificates' },
      summary: {
        ru: 'Гарантии TLS, рукопожатие TLS 1.3 и прямая секретность, 0-RTT, SNI и ALPN, цепочка доверия и проверка сертификата.',
        en: 'What TLS guarantees, the TLS 1.3 handshake and forward secrecy, 0-RTT, SNI and ALPN, the chain of trust and certificate checks.',
      },
      sources: [
        { title: 'RFC 8446 — TLS 1.3', url: 'https://www.rfc-editor.org/rfc/rfc8446' },
        { title: 'Cloudflare — What happens in a TLS handshake?', url: 'https://www.cloudflare.com/learning/ssl/what-happens-in-a-tls-handshake/' },
        { title: 'MDN — Transport Layer Security', url: 'https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Transport_Layer_Security' },
        { title: 'RFC 6125 — Service identity in certificates', url: 'https://www.rfc-editor.org/rfc/rfc6125' },
      ],
      quiz: [
        {
          id: 'tls13-rtt',
          kind: 'single',
          prompt: {
            ru: 'Почему полное рукопожатие TLS 1.3 занимает один RTT, а не два, как в TLS 1.2?',
            en: 'Why does a full TLS 1.3 handshake take one RTT instead of two as in TLS 1.2?',
          },
          options: [
            { id: 'a', text: { ru: 'Клиент сразу отправляет свою долю ключа ECDHE в ClientHello, и сервер может завершить обмен ключами в первом же ответе', en: 'The client sends its ECDHE key share in ClientHello, so the server can complete the key exchange in its first reply' } },
            { id: 'b', text: { ru: 'TLS 1.3 не проверяет сертификат', en: 'TLS 1.3 skips certificate checks' } },
            { id: 'c', text: { ru: 'TLS 1.3 работает поверх UDP', en: 'TLS 1.3 runs over UDP' } },
            { id: 'd', text: { ru: 'TLS 1.3 не шифрует рукопожатие', en: 'TLS 1.3 does not encrypt the handshake' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Клиент угадывает группу и шлёт key share заранее; сервер отвечает своей долей, сертификатом, подписью и Finished за один проход. Сертификат по-прежнему проверяется, а большая часть рукопожатия в TLS 1.3, наоборот, зашифрована.',
            en: 'The client guesses the group and sends its key share up front; the server replies with its share, certificate, signature and Finished in one flight. The certificate is still checked, and most of the TLS 1.3 handshake is actually encrypted.',
          },
          difficulty: 2,
        },
        {
          id: 'forward-secrecy',
          kind: 'single',
          prompt: {
            ru: 'Атакующий записал HTTPS-трафик в 2024 году, а в 2026 украл закрытый ключ сертификата сервера. Сможет ли он расшифровать запись, если использовался TLS 1.3?',
            en: 'An attacker recorded HTTPS traffic in 2024 and stole the server certificate’s private key in 2026. Can they decrypt the recording if TLS 1.3 was used?',
          },
          options: [
            { id: 'a', text: { ru: 'Нет: ключи сессии получены из эфемерного ECDHE, а ключ сертификата только подписывал рукопожатие', en: 'No: session keys came from ephemeral ECDHE, and the certificate key only signed the handshake' } },
            { id: 'b', text: { ru: 'Да: ключ сертификата расшифровывает весь трафик', en: 'Yes: the certificate key decrypts all traffic' } },
            { id: 'c', text: { ru: 'Да, если сертификат ещё не истёк', en: 'Yes, if the certificate has not expired' } },
            { id: 'd', text: { ru: 'Только заголовки HTTP', en: 'Only the HTTP headers' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Это прямая секретность: эфемерные ключи Диффи — Хеллмана выбрасываются после сессии. Расшифровка ключом сертификата была возможна при статическом обмене RSA, который TLS 1.3 убрал.',
            en: 'That is forward secrecy: ephemeral Diffie-Hellman keys are discarded after the session. Decrypting with the certificate key was possible with static RSA key exchange, which TLS 1.3 removed.',
          },
          difficulty: 2,
        },
        {
          id: 'wildcard',
          kind: 'multiple',
          prompt: {
            ru: 'Каким хостам соответствует сертификат с SAN `*.example.com`?',
            en: 'Which hosts does a certificate with SAN `*.example.com` match?',
          },
          options: [
            { id: 'a', text: '`api.example.com`' },
            { id: 'b', text: '`WWW.Example.COM`' },
            { id: 'c', text: '`example.com`' },
            { id: 'd', text: '`a.b.example.com`' },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Wildcard заменяет ровно одну крайнюю левую метку, имена сравниваются без учёта регистра. Голый `example.com` и два уровня `a.b` не подходят — для них нужны отдельные записи SAN.',
            en: 'A wildcard replaces exactly one leftmost label, and names compare case-insensitively. The bare `example.com` and the two-level `a.b` do not match; they need their own SAN entries.',
          },
          difficulty: 2,
        },
        {
          id: 'missing-intermediate',
          kind: 'single',
          prompt: {
            ru: 'Сайт открывается в десктопном Chrome, но мобильное приложение и `curl` сообщают об ошибке сертификата. Наиболее вероятная причина?',
            en: 'A site opens in desktop Chrome, but a mobile app and `curl` report a certificate error. What is the most likely cause?',
          },
          options: [
            { id: 'a', text: { ru: 'Сервер не отправляет промежуточный сертификат; браузер нашёл его в кэше или загрузил сам', en: 'The server does not send the intermediate certificate; the browser had it cached or fetched it' } },
            { id: 'b', text: { ru: 'У сайта неверная запись DNS', en: 'The site has a wrong DNS record' } },
            { id: 'c', text: { ru: 'Сервер использует HTTP/2', en: 'The server uses HTTP/2' } },
            { id: 'd', text: { ru: 'Клиенты не поддерживают TLS', en: 'The clients do not support TLS' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Цепочка должна доходить до доверенного корня. Браузеры иногда достраивают её сами, а другие клиенты — нет. Решение — отдавать полную цепочку (fullchain).',
            en: 'The chain must reach a trusted root. Browsers sometimes complete it themselves, other clients do not. The fix is to serve the full chain.',
          },
          difficulty: 2,
        },
        {
          id: 'tls-limits',
          kind: 'multiple',
          prompt: {
            ru: 'От чего HTTPS **не** защищает?',
            en: 'What does HTTPS **not** protect against?',
          },
          options: [
            { id: 'a', text: { ru: 'XSS на самой странице', en: 'XSS on the page itself' } },
            { id: 'b', text: { ru: 'Взломанного сервера, который отдаёт вредоносный код', en: 'A compromised server serving malicious code' } },
            { id: 'c', text: { ru: 'Чтения трафика в публичном Wi-Fi', en: 'Reading traffic on public Wi-Fi' } },
            { id: 'd', text: { ru: 'Подмены ответа провайдером', en: 'Response tampering by an ISP' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'TLS защищает данные при передаче: от прослушивания и подмены по пути. Что делает сама страница или сервер, он не контролирует.',
            en: 'TLS protects data in transit: against eavesdropping and tampering on the path. It does not control what the page or the server itself does.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'certificate-hostname',
          title: { ru: 'Проверка имени в сертификате', en: 'Certificate hostname check' },
          description: {
            ru: 'Напишите `matchesHostname(certNames, host)`: `certNames` — массив имён из SAN, `host` — имя хоста. Вернуть `true`, если хотя бы одно имя подходит. Правила: сравнение без учёта регистра; wildcard допускается только как целая крайняя левая метка `*.` и соответствует ровно одной непустой метке (`*.example.com` подходит для `a.example.com`, но не для `example.com` и `a.b.example.com`); частичные шаблоны вроде `f*.example.com` и `*` без домена ничему не соответствуют.',
            en: 'Write `matchesHostname(certNames, host)`: `certNames` is an array of SAN names, `host` is a hostname. Return `true` if at least one name matches. Rules: comparison is case-insensitive; a wildcard is allowed only as the whole leftmost label `*.` and matches exactly one non-empty label (`*.example.com` matches `a.example.com` but not `example.com` or `a.b.example.com`); partial patterns like `f*.example.com` and a bare `*` match nothing.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: "function matchesHostname(certNames, host) {\n  return certNames.some((name) => host.endsWith(name.replace('*', '')));\n}\n",
          solution:
            "function matchesHostname(certNames, host) {\n  const target = host.toLowerCase();\n  return certNames.some((raw) => {\n    const name = raw.toLowerCase();\n    if (!name.includes('*')) return name === target;\n    if (!name.startsWith('*.') || name.indexOf('*', 1) !== -1) return false;\n    const suffix = name.slice(1);\n    if (!target.endsWith(suffix)) return false;\n    const label = target.slice(0, target.length - suffix.length);\n    return label.length > 0 && !label.includes('.');\n  });\n}\n",
          tests: `
test('exact names, case-insensitive', () => {
  expect(matchesHostname(['example.com', 'www.example.com'], 'WWW.example.COM')).toBe(true);
  expect(matchesHostname(['example.com'], 'api.example.com')).toBe(false);
});

test('a wildcard matches exactly one label', () => {
  expect(matchesHostname(['*.example.com'], 'api.example.com')).toBe(true);
  expect(matchesHostname(['*.example.com'], 'example.com')).toBe(false);
  expect(matchesHostname(['*.example.com'], 'a.b.example.com')).toBe(false);
});

test('suffix tricks do not match', () => {
  expect(matchesHostname(['*.example.com'], 'evilexample.com')).toBe(false);
  expect(matchesHostname(['example.com'], 'notexample.com')).toBe(false);
});

test('partial and bare wildcards match nothing', () => {
  expect(matchesHostname(['f*.example.com'], 'foo.example.com')).toBe(false);
  expect(matchesHostname(['*'], 'localhost')).toBe(false);
  expect(matchesHostname(['api.*.com'], 'api.example.com')).toBe(false);
});

test('any of several names', () => {
  expect(matchesHostname(['example.com', '*.example.com'], 'example.com')).toBe(true);
  expect(matchesHostname(['example.com', '*.example.com'], 'cdn.example.com')).toBe(true);
});
`,
          hints: [
            { ru: 'Для `*.example.com` отрежьте `.example.com` с конца хоста и проверьте, что осталась одна непустая метка без точек.', en: 'For `*.example.com` cut `.example.com` off the end of the host and check that one non-empty label without dots remains.' },
          ],
        },
      ],
    },
    {
      id: 'cors',
      title: { ru: 'CORS', en: 'CORS' },
      summary: {
        ru: 'Источник и политика одного источника, простые запросы и preflight, заголовки Access-Control-*, учётные данные и Vary: Origin.',
        en: 'Origins and the same-origin policy, simple and preflighted requests, Access-Control-* headers, credentials and Vary: Origin.',
      },
      sources: [
        { title: 'MDN — Cross-Origin Resource Sharing (CORS)', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS' },
        { title: 'Fetch Standard — CORS protocol', url: 'https://fetch.spec.whatwg.org/#http-cors-protocol' },
        { title: 'MDN — Same-origin policy', url: 'https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy' },
      ],
      quiz: [
        {
          id: 'json-preflight',
          kind: 'single',
          prompt: {
            ru: 'Страница `https://app.example` выполняет код. Будет ли preflight?\n\n```js\nfetch(\'https://api.example/items\', {\n  method: \'POST\',\n  headers: { \'Content-Type\': \'application/json\' },\n  body: JSON.stringify({ name: \'x\' }),\n});\n```',
            en: "A page on `https://app.example` runs this. Is there a preflight?\n\n```js\nfetch('https://api.example/items', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json' },\n  body: JSON.stringify({ name: 'x' }),\n});\n```",
          },
          options: [
            { id: 'a', text: { ru: 'Да: `application/json` не входит в три разрешённых для простых запросов типа', en: 'Yes: `application/json` is not one of the three content types allowed for simple requests' } },
            { id: 'b', text: { ru: 'Нет: POST — простой метод', en: 'No: POST is a simple method' } },
            { id: 'c', text: { ru: 'Нет: preflight бывает только для PUT и DELETE', en: 'No: preflights only happen for PUT and DELETE' } },
            { id: 'd', text: { ru: 'Да, но только если сервер на другом порту', en: 'Yes, but only if the server is on another port' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Метод простой, но `Content-Type` допускается только `application/x-www-form-urlencoded`, `multipart/form-data` или `text/plain`. JSON-запрос форма отправить не могла, поэтому браузер сначала спрашивает разрешения через OPTIONS.',
            en: 'The method is simple, but `Content-Type` may only be `application/x-www-form-urlencoded`, `multipart/form-data` or `text/plain`. A form could never send JSON, so the browser asks permission with OPTIONS first.',
          },
          difficulty: 1,
        },
        {
          id: 'credentials-star',
          kind: 'single',
          prompt: {
            ru: 'Запрос выполнен с `credentials: \'include\'`, сервер ответил `Access-Control-Allow-Origin: *` и `Access-Control-Allow-Credentials: true`. Что произойдёт?',
            en: "A request is made with `credentials: 'include'` and the server answers `Access-Control-Allow-Origin: *` and `Access-Control-Allow-Credentials: true`. What happens?",
          },
          options: [
            { id: 'a', text: { ru: 'Браузер заблокирует чтение ответа: с учётными данными нужен точный источник, а не `*`', en: 'The browser blocks reading the response: with credentials the exact origin is required, not `*`' } },
            { id: 'b', text: { ru: 'Ответ будет доступен', en: 'The response is readable' } },
            { id: 'c', text: { ru: 'Браузер не отправит запрос вовсе', en: 'The browser does not send the request at all' } },
            { id: 'd', text: { ru: 'Браузер отправит запрос без cookies и прочитает ответ', en: 'The browser sends it without cookies and reads the response' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Комбинация `*` и учётных данных запрещена: иначе любой сайт читал бы персональные данные. Запрос при этом ушёл (это простой GET или прошедший preflight), но JS получит ошибку CORS.',
            en: 'The `*` plus credentials combination is forbidden, otherwise any site could read personal data. The request itself was sent (a simple GET or a passed preflight), but JS gets a CORS error.',
          },
          difficulty: 2,
        },
        {
          id: 'cors-not-protection',
          kind: 'single',
          prompt: {
            ru: 'Простой межсайтовый POST формы на `https://api.example/delete` получил ответ без `Access-Control-Allow-Origin`. Что верно?',
            en: 'A simple cross-site form POST to `https://api.example/delete` got a response without `Access-Control-Allow-Origin`. What is true?',
          },
          options: [
            { id: 'a', text: { ru: 'Сервер выполнил запрос; браузер лишь не дал странице прочитать ответ', en: 'The server executed the request; the browser only kept the page from reading the response' } },
            { id: 'b', text: { ru: 'Браузер отменил запрос до отправки', en: 'The browser cancelled the request before sending it' } },
            { id: 'c', text: { ru: 'Сервер получил запрос без тела', en: 'The server received the request without its body' } },
            { id: 'd', text: { ru: 'CORS защитил сервер от CSRF', en: 'CORS protected the server from CSRF' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Простые запросы отправляются без предварительной проверки, и побочные эффекты происходят. CORS контролирует только чтение ответа. От CSRF защищают SameSite, токены и проверка Origin.',
            en: 'Simple requests are sent without a preflight, and their side effects happen. CORS controls only reading the response. CSRF needs SameSite, tokens and Origin checks.',
          },
          difficulty: 2,
        },
        {
          id: 'same-origin-table',
          kind: 'multiple',
          prompt: {
            ru: 'Какие URL относятся к тому же **источнику**, что и `https://shop.example.com`?',
            en: 'Which URLs have the same **origin** as `https://shop.example.com`?',
          },
          options: [
            { id: 'a', text: '`https://shop.example.com/cart?id=1`' },
            { id: 'b', text: '`https://shop.example.com:443/`' },
            { id: 'c', text: '`http://shop.example.com/`' },
            { id: 'd', text: '`https://api.shop.example.com/`' },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Источник — схема, хост и порт. Путь и строка запроса не важны, а 443 — порт по умолчанию для https. Другая схема или поддомен дают другой источник.',
            en: 'An origin is scheme, host and port. Path and query do not matter, and 443 is the default https port. A different scheme or a subdomain is a different origin.',
          },
          difficulty: 1,
        },
        {
          id: 'vary-origin',
          kind: 'single',
          prompt: {
            ru: 'Сервер отражает разрешённый `Origin` в `Access-Control-Allow-Origin`, а ответ кэшируется CDN. Зачем нужен `Vary: Origin`?',
            en: 'A server echoes an allowed `Origin` into `Access-Control-Allow-Origin`, and the response is cached by a CDN. Why is `Vary: Origin` needed?',
          },
          options: [
            { id: 'a', text: { ru: 'Чтобы CDN не отдал ответ с `Allow-Origin` одного сайта запросу с другого и не сломал CORS', en: 'So the CDN does not serve a response with one site’s `Allow-Origin` to a request from another and break CORS' } },
            { id: 'b', text: { ru: 'Чтобы браузер отправлял `Origin`', en: 'So the browser sends `Origin`' } },
            { id: 'c', text: { ru: 'Чтобы отключить preflight', en: 'To disable the preflight' } },
            { id: 'd', text: { ru: 'Это заменяет `Access-Control-Allow-Credentials`', en: 'It replaces `Access-Control-Allow-Credentials`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Ответ зависит от заголовка запроса `Origin`, значит, он должен входить в ключ кэша. Без `Vary` второй сайт получит чужой `Allow-Origin`, и браузер заблокирует ответ.',
            en: 'The response depends on the `Origin` request header, so it must be part of the cache key. Without `Vary` a second site gets someone else’s `Allow-Origin` and the browser blocks it.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'needs-preflight',
          title: { ru: 'Нужен ли preflight', en: 'Does it need a preflight' },
          description: {
            ru: 'Напишите `needsPreflight({ method, headers })` для межсайтового запроса. `headers` — объект заголовков, выставленных страницей (имена в любом регистре). Preflight **не нужен**, если метод (регистр любой) — `GET`, `HEAD` или `POST`, и каждый заголовок — один из `Accept`, `Accept-Language`, `Content-Language`, `Content-Type`, причём MIME-тип `Content-Type` (до `;`, без пробелов, без учёта регистра) — `application/x-www-form-urlencoded`, `multipart/form-data` или `text/plain`. Иначе вернуть `true`. `Range` в этой упрощённой модели не считается разрешённым.',
            en: 'Write `needsPreflight({ method, headers })` for a cross-origin request. `headers` is the object of headers set by the page (names in any case). **No** preflight is needed if the method (any case) is `GET`, `HEAD` or `POST`, and every header is one of `Accept`, `Accept-Language`, `Content-Language`, `Content-Type`, where the `Content-Type` MIME type (before `;`, trimmed, case-insensitive) is `application/x-www-form-urlencoded`, `multipart/form-data` or `text/plain`. Otherwise return `true`. `Range` is not safelisted in this simplified model.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: "function needsPreflight({ method, headers }) {\n  return !['GET', 'HEAD', 'POST'].includes(method);\n}\n",
          solution:
            "function needsPreflight({ method, headers = {} }) {\n  if (!['GET', 'HEAD', 'POST'].includes(method.toUpperCase())) return true;\n  const safelisted = ['accept', 'accept-language', 'content-language', 'content-type'];\n  const simpleTypes = ['application/x-www-form-urlencoded', 'multipart/form-data', 'text/plain'];\n  for (const [rawName, value] of Object.entries(headers)) {\n    const name = rawName.toLowerCase();\n    if (!safelisted.includes(name)) return true;\n    if (name === 'content-type') {\n      const mime = String(value).split(';')[0].trim().toLowerCase();\n      if (!simpleTypes.includes(mime)) return true;\n    }\n  }\n  return false;\n}\n",
          tests: `
test('simple requests', () => {
  expect(needsPreflight({ method: 'GET', headers: {} })).toBe(false);
  expect(needsPreflight({ method: 'post', headers: { 'Content-Type': 'application/x-www-form-urlencoded' } })).toBe(false);
  expect(needsPreflight({ method: 'POST', headers: { 'content-type': 'Text/Plain; charset=utf-8', Accept: 'application/json' } })).toBe(false);
});

test('non-simple methods', () => {
  expect(needsPreflight({ method: 'PUT', headers: {} })).toBe(true);
  expect(needsPreflight({ method: 'delete', headers: {} })).toBe(true);
  expect(needsPreflight({ method: 'PATCH', headers: {} })).toBe(true);
});

test('JSON content type needs a preflight', () => {
  expect(needsPreflight({ method: 'POST', headers: { 'Content-Type': 'application/json' } })).toBe(true);
});

test('custom and auth headers need a preflight', () => {
  expect(needsPreflight({ method: 'GET', headers: { Authorization: 'Bearer x' } })).toBe(true);
  expect(needsPreflight({ method: 'GET', headers: { 'X-Request-Id': '1' } })).toBe(true);
  expect(needsPreflight({ method: 'GET', headers: { Range: 'bytes=0-99' } })).toBe(true);
});
`,
          hints: [
            { ru: 'Приведите имена к нижнему регистру и отдельно разберите `Content-Type`: `value.split(\';\')[0].trim().toLowerCase()`.', en: "Lower-case the names and check `Content-Type` separately: `value.split(';')[0].trim().toLowerCase()`." },
          ],
        },
        {
          id: 'cors-response-allowed',
          title: { ru: 'Разрешит ли браузер прочитать ответ', en: 'Will the browser expose the response' },
          description: {
            ru: 'Напишите `isCorsResponseAllowed({ origin, credentials }, responseHeaders)`. `origin` — источник страницы (`"https://app.example"`), `credentials` — `true`, если запрос отправлен с cookies, `responseHeaders` — объект с именами в нижнем регистре. Без учётных данных ответ доступен, если `access-control-allow-origin` равен `*` или точно `origin`. С учётными данными — только если он точно равен `origin` (не `*`) и `access-control-allow-credentials` равен `"true"`. Значения сравниваются после обрезки пробелов.',
            en: 'Write `isCorsResponseAllowed({ origin, credentials }, responseHeaders)`. `origin` is the page origin (`"https://app.example"`), `credentials` is `true` if the request carried cookies, `responseHeaders` is an object with lower-case names. Without credentials the response is exposed if `access-control-allow-origin` is `*` or exactly `origin`. With credentials only if it exactly equals `origin` (not `*`) and `access-control-allow-credentials` is `"true"`. Values are compared after trimming.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: "function isCorsResponseAllowed({ origin, credentials }, responseHeaders) {\n  const allow = responseHeaders['access-control-allow-origin'];\n  return allow === '*' || allow === origin;\n}\n",
          solution:
            "function isCorsResponseAllowed({ origin, credentials }, responseHeaders) {\n  const allow = (responseHeaders['access-control-allow-origin'] || '').trim();\n  if (!credentials) return allow === '*' || allow === origin;\n  const allowCredentials = (responseHeaders['access-control-allow-credentials'] || '').trim();\n  return allow === origin && allowCredentials === 'true';\n}\n",
          tests: `
const page = 'https://app.example';

test('without credentials', () => {
  expect(isCorsResponseAllowed({ origin: page, credentials: false }, { 'access-control-allow-origin': '*' })).toBe(true);
  expect(isCorsResponseAllowed({ origin: page, credentials: false }, { 'access-control-allow-origin': 'https://app.example' })).toBe(true);
  expect(isCorsResponseAllowed({ origin: page, credentials: false }, { 'access-control-allow-origin': 'https://other.example' })).toBe(false);
  expect(isCorsResponseAllowed({ origin: page, credentials: false }, {})).toBe(false);
});

test('with credentials the star is not enough', () => {
  expect(isCorsResponseAllowed({ origin: page, credentials: true }, {
    'access-control-allow-origin': '*',
    'access-control-allow-credentials': 'true',
  })).toBe(false);
});

test('with credentials both headers are required', () => {
  expect(isCorsResponseAllowed({ origin: page, credentials: true }, { 'access-control-allow-origin': page })).toBe(false);
  expect(isCorsResponseAllowed({ origin: page, credentials: true }, {
    'access-control-allow-origin': ' https://app.example ',
    'access-control-allow-credentials': 'true',
  })).toBe(true);
});

test('origins must match exactly', () => {
  expect(isCorsResponseAllowed({ origin: page, credentials: false }, { 'access-control-allow-origin': 'https://app.example:8443' })).toBe(false);
  expect(isCorsResponseAllowed({ origin: page, credentials: false }, { 'access-control-allow-origin': 'http://app.example' })).toBe(false);
});
`,
          hints: [
            { ru: 'Разберите два случая отдельно: без учётных данных и с ними.', en: 'Handle the two cases separately: without credentials and with them.' },
          ],
        },
      ],
    },
    {
      id: 'xss-csp',
      title: { ru: 'XSS и Content Security Policy', en: 'XSS and Content Security Policy' },
      summary: {
        ru: 'Отражённый, хранимый и DOM XSS, кодирование по контексту, дыры во фреймворках, санитизация, строгая CSP с nonce и Trusted Types.',
        en: 'Reflected, stored and DOM XSS, context-aware encoding, framework escape hatches, sanitising, strict nonce-based CSP and Trusted Types.',
      },
      sources: [
        { title: 'OWASP — Cross Site Scripting Prevention Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html' },
        { title: 'MDN — Content Security Policy (CSP)', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP' },
        { title: 'web.dev — Mitigate XSS with a strict CSP', url: 'https://web.dev/articles/strict-csp' },
        { title: 'MDN — Trusted Types API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Trusted_Types_API' },
      ],
      quiz: [
        {
          id: 'xss-types',
          kind: 'single',
          prompt: {
            ru: 'Какой это тип XSS?\n\n```js\nconst name = new URLSearchParams(location.search).get(\'name\');\ndocument.querySelector(\'#greeting\').innerHTML = \'Привет, \' + name;\n```',
            en: "Which XSS type is this?\n\n```js\nconst name = new URLSearchParams(location.search).get('name');\ndocument.querySelector('#greeting').innerHTML = 'Hello, ' + name;\n```",
          },
          options: [
            { id: 'a', text: { ru: 'DOM-based: данные из URL попадают в опасный приёмник прямо в клиентском JS', en: 'DOM-based: URL data reaches a dangerous sink entirely in client JS' } },
            { id: 'b', text: { ru: 'Хранимый', en: 'Stored' } },
            { id: 'c', text: { ru: 'Это не XSS: `innerHTML` безопасен', en: 'Not XSS: `innerHTML` is safe' } },
            { id: 'd', text: { ru: 'CSRF', en: 'CSRF' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Сервер не участвует: источник — `location.search`, приёмник — `innerHTML`. `?name=<img src=x onerror=alert(1)>` выполнит код. Исправление — `textContent`. Хранимый XSS требует сохранения данных на сервере.',
            en: 'The server is not involved: the source is `location.search`, the sink is `innerHTML`. `?name=<img src=x onerror=alert(1)>` runs code. The fix is `textContent`. Stored XSS needs the data saved on the server.',
          },
          difficulty: 1,
        },
        {
          id: 'react-holes',
          kind: 'multiple',
          prompt: {
            ru: 'Где в React-приложении возможен XSS?',
            en: 'Where can XSS happen in a React application?',
          },
          options: [
            { id: 'a', text: '`<div dangerouslySetInnerHTML={{ __html: comment }} />`' },
            { id: 'b', text: '`<a href={profile.website}>site</a>` with a user-supplied URL' },
            { id: 'c', text: '`<p>{comment}</p>`' },
            { id: 'd', text: { ru: 'SSR, который вставляет `JSON.stringify(state)` в `<script>` без экранирования `<`', en: 'SSR that embeds `JSON.stringify(state)` into `<script>` without escaping `<`' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Интерполяция текста (`{comment}`) экранируется. Опасны явная вставка HTML, URL со схемой `javascript:` и сериализованное состояние, в котором строка `</script>` закрывает тег.',
            en: 'Text interpolation (`{comment}`) is escaped. Explicit HTML injection, `javascript:` URLs and serialised state where a `</script>` string closes the tag are dangerous.',
          },
          difficulty: 2,
        },
        {
          id: 'nonce-csp',
          kind: 'single',
          prompt: {
            ru: 'Политика: `script-src \'nonce-abc123\' \'strict-dynamic\'`. Атакующий внедрил `<script>steal()</script>` в комментарий. Выполнится ли скрипт?',
            en: "Policy: `script-src 'nonce-abc123' 'strict-dynamic'`. An attacker injected `<script>steal()</script>` into a comment. Does it run?",
          },
          options: [
            { id: 'a', text: { ru: 'Нет: у внедрённого тега нет правильного nonce, а nonce меняется в каждом ответе', en: 'No: the injected tag lacks the correct nonce, and the nonce changes on every response' } },
            { id: 'b', text: { ru: 'Да: встроенные скрипты всегда разрешены', en: 'Yes: inline scripts are always allowed' } },
            { id: 'c', text: { ru: 'Да: `strict-dynamic` разрешает всё', en: "Yes: `strict-dynamic` allows everything" } },
            { id: 'd', text: { ru: 'Только если страница загружена по HTTP', en: 'Only if the page was loaded over HTTP' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Выполняются только скрипты с nonce из текущего ответа. `strict-dynamic` передаёт доверие скриптам, которые загружает уже доверенный скрипт, но не произвольной разметке на странице.',
            en: 'Only scripts carrying the current response’s nonce run. `strict-dynamic` passes trust to scripts loaded by an already trusted script, not to arbitrary markup on the page.',
          },
          difficulty: 2,
        },
        {
          id: 'escape-order',
          kind: 'single',
          prompt: {
            ru: 'Почему в `escapeHtml` замену `&` выполняют первой?',
            en: 'Why does `escapeHtml` replace `&` first?',
          },
          options: [
            { id: 'a', text: { ru: 'Иначе амперсанды в уже созданных сущностях (`&lt;`) закодируются повторно в `&amp;lt;`', en: 'Otherwise ampersands in already produced entities (`&lt;`) would be encoded again into `&amp;lt;`' } },
            { id: 'b', text: { ru: 'Так быстрее', en: 'It is faster' } },
            { id: 'c', text: { ru: '`&` опаснее остальных символов', en: '`&` is more dangerous than the others' } },
            { id: 'd', text: { ru: 'Порядок не важен', en: 'The order does not matter' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Каждая замена `<`, `>`, `"` создаёт строку с `&`. Если кодировать `&` после них, сущности испортятся и пользователь увидит `&lt;` на экране.',
            en: 'Each replacement of `<`, `>`, `"` produces a string with `&`. Encoding `&` after them corrupts the entities and the user sees `&lt;` on screen.',
          },
          difficulty: 1,
        },
        {
          id: 'csp-rollout',
          kind: 'single',
          prompt: {
            ru: 'Как безопасно внедрить CSP на большом существующем сайте?',
            en: 'How do you safely roll out CSP on a large existing site?',
          },
          options: [
            { id: 'a', text: { ru: 'Сначала `Content-Security-Policy-Report-Only` с адресом отчётов, исправить нарушения, затем включить блокирующий заголовок', en: 'Start with `Content-Security-Policy-Report-Only` and a report endpoint, fix violations, then enable the enforcing header' } },
            { id: 'b', text: { ru: 'Сразу `default-src \'none\'` в продакшене', en: "Ship `default-src 'none'` straight to production" } },
            { id: 'c', text: { ru: 'Добавить `\'unsafe-inline\' \'unsafe-eval\'` везде', en: "Add `'unsafe-inline' 'unsafe-eval'` everywhere" } },
            { id: 'd', text: { ru: 'Поставить политику в `<meta>` только на главной', en: 'Put the policy in a `<meta>` tag on the home page only' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Report-Only ничего не блокирует, но присылает отчёты о нарушениях — так находят встроенные скрипты и сторонние источники до включения. `unsafe-inline` и `unsafe-eval` сводят защиту на нет.',
            en: 'Report-Only blocks nothing but sends violation reports, revealing inline scripts and third-party sources before enforcement. `unsafe-inline` and `unsafe-eval` defeat the protection.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'escape-html',
          title: { ru: 'Экранирование HTML', en: 'Escape HTML' },
          description: {
            ru: 'Напишите `escapeHtml(text)`, которая заменяет `&` → `&amp;`, `<` → `&lt;`, `>` → `&gt;`, `"` → `&quot;`, `\'` → `&#39;`. Результат должен быть безопасен для вставки в текст HTML и в атрибут в кавычках. Остальные символы, включая не-ASCII, не трогать.',
            en: "Write `escapeHtml(text)` that replaces `&` → `&amp;`, `<` → `&lt;`, `>` → `&gt;`, `\"` → `&quot;`, `'` → `&#39;`. The result must be safe to insert into HTML text and into a quoted attribute. Leave every other character, including non-ASCII, untouched.",
          },
          difficulty: 1,
          language: 'javascript',
          starter: "function escapeHtml(text) {\n  return text.replace('<', '&lt;').replace('>', '&gt;');\n}\n",
          solution:
            "function escapeHtml(text) {\n  return text\n    .replace(/&/g, '&amp;')\n    .replace(/</g, '&lt;')\n    .replace(/>/g, '&gt;')\n    .replace(/\"/g, '&quot;')\n    .replace(/'/g, '&#39;');\n}\n",
          tests: `
test('escapes markup', () => {
  expect(escapeHtml('<img src=x onerror=alert(1)>')).toBe('&lt;img src=x onerror=alert(1)&gt;');
});

test('escapes every occurrence', () => {
  expect(escapeHtml('<b><i>')).toBe('&lt;b&gt;&lt;i&gt;');
});

test('escapes quotes for attributes', () => {
  expect(escapeHtml('" onmouseover="x')).toBe('&quot; onmouseover=&quot;x');
  expect(escapeHtml("it's")).toBe('it&#39;s');
});

test('does not double-encode and leaves other text alone', () => {
  expect(escapeHtml('Tom & Jerry &lt;3')).toBe('Tom &amp; Jerry &amp;lt;3');
  expect(escapeHtml('Привет, мир')).toBe('Привет, мир');
});
`,
          hints: [
            { ru: 'Используйте глобальные регулярные выражения и замените `&` первым.', en: 'Use global regular expressions and replace `&` first.' },
          ],
        },
        {
          id: 'csp-script-check',
          title: { ru: 'Проверка скрипта по CSP', en: 'Check a script against CSP' },
          description: {
            ru: 'Напишите `isScriptAllowed(policy, { url, nonce, pageOrigin })` для упрощённой CSP. `policy` — строка директив через `;`; используется `script-src`, а если её нет — `default-src`; если нет обеих — скрипт разрешён. `url` — абсолютный URL внешнего скрипта или `null` для встроенного, `nonce` — атрибут nonce тега (может отсутствовать), `pageOrigin` — источник страницы. Поддерживаемые источники:\n\n- `\'none\'` — ничего не разрешено;\n- `\'nonce-X\'` — разрешён любой скрипт с `nonce === X`;\n- `\'unsafe-inline\'` — разрешает встроенные скрипты, **только если** в списке нет ни одного nonce-источника;\n- `\'self\'` — внешний скрипт того же источника, что `pageOrigin`;\n- `https:` (схема) — любой внешний скрипт с этой схемой;\n- `https://host` и `https://*.host` — внешний скрипт с той же схемой, портом по умолчанию и хостом (`*.` — один или больше поддоменов, но не сам `host`).\n\nИмена директив без учёта регистра.',
            en: "Write `isScriptAllowed(policy, { url, nonce, pageOrigin })` for a simplified CSP. `policy` is a `;`-separated directive string; use `script-src`, or `default-src` if it is absent; if both are absent the script is allowed. `url` is an absolute external script URL or `null` for an inline script, `nonce` is the tag’s nonce attribute (may be missing), `pageOrigin` is the page origin. Supported sources:\n\n- `'none'` — nothing is allowed;\n- `'nonce-X'` — any script with `nonce === X` is allowed;\n- `'unsafe-inline'` — allows inline scripts **only if** the list has no nonce source;\n- `'self'` — an external script from the same origin as `pageOrigin`;\n- `https:` (a scheme) — any external script with that scheme;\n- `https://host` and `https://*.host` — an external script with the same scheme, the default port and the host (`*.` means one or more subdomains, not `host` itself).\n\nDirective names are case-insensitive.",
          },
          difficulty: 3,
          language: 'javascript',
          starter: "function isScriptAllowed(policy, { url, nonce, pageOrigin }) {\n  return !policy.includes(\"'none'\");\n}\n",
          solution:
            "function isScriptAllowed(policy, { url, nonce, pageOrigin }) {\n  const directives = {};\n  for (const part of policy.split(';')) {\n    const tokens = part.trim().split(/\\s+/).filter(Boolean);\n    if (tokens.length === 0) continue;\n    const name = tokens[0].toLowerCase();\n    if (!(name in directives)) directives[name] = tokens.slice(1);\n  }\n  const sources = directives['script-src'] || directives['default-src'];\n  if (!sources) return true;\n  if (sources.includes(\"'none'\")) return false;\n  const nonceSources = sources.filter((s) => s.startsWith(\"'nonce-\"));\n  if (nonce && nonceSources.includes(\"'nonce-\" + nonce + \"'\")) return true;\n  if (url === null) return sources.includes(\"'unsafe-inline'\") && nonceSources.length === 0;\n  const target = new URL(url);\n  return sources.some((source) => {\n    if (source === \"'self'\") return target.origin === pageOrigin;\n    if (/^[a-z][a-z0-9+.-]*:$/i.test(source)) return target.protocol === source.toLowerCase();\n    const match = /^([a-z][a-z0-9+.-]*):\\/\\/(\\*\\.)?([^/:]+)$/i.exec(source);\n    if (!match) return false;\n    const [, scheme, wildcard, host] = match;\n    if (target.protocol !== scheme.toLowerCase() + ':' || target.port !== '') return false;\n    const hostname = target.hostname;\n    const base = host.toLowerCase();\n    return wildcard ? hostname.endsWith('.' + base) : hostname === base;\n  });\n}\n",
          tests: `
const page = 'https://app.example';
const policy = "default-src 'none'; script-src 'self' https://cdn.example.com 'nonce-r4nd0m'; img-src *";

test('self and listed hosts', () => {
  expect(isScriptAllowed(policy, { url: 'https://app.example/main.js', pageOrigin: page })).toBe(true);
  expect(isScriptAllowed(policy, { url: 'https://cdn.example.com/lib.js', pageOrigin: page })).toBe(true);
  expect(isScriptAllowed(policy, { url: 'https://evil.example/x.js', pageOrigin: page })).toBe(false);
  expect(isScriptAllowed(policy, { url: 'http://cdn.example.com/lib.js', pageOrigin: page })).toBe(false);
  expect(isScriptAllowed(policy, { url: 'https://cdn.example.com:8443/lib.js', pageOrigin: page })).toBe(false);
});

test('nonces allow inline and external scripts', () => {
  expect(isScriptAllowed(policy, { url: null, nonce: 'r4nd0m', pageOrigin: page })).toBe(true);
  expect(isScriptAllowed(policy, { url: null, nonce: 'guess', pageOrigin: page })).toBe(false);
  expect(isScriptAllowed(policy, { url: null, pageOrigin: page })).toBe(false);
  expect(isScriptAllowed(policy, { url: 'https://other.example/a.js', nonce: 'r4nd0m', pageOrigin: page })).toBe(true);
});

test('unsafe-inline is ignored when a nonce source is present', () => {
  expect(isScriptAllowed("script-src 'unsafe-inline'", { url: null, pageOrigin: page })).toBe(true);
  expect(isScriptAllowed("script-src 'unsafe-inline' 'nonce-a'", { url: null, pageOrigin: page })).toBe(false);
});

test('falls back to default-src and handles none', () => {
  expect(isScriptAllowed("DEFAULT-SRC 'self'", { url: 'https://app.example/a.js', pageOrigin: page })).toBe(true);
  expect(isScriptAllowed("default-src 'none'", { url: 'https://app.example/a.js', pageOrigin: page })).toBe(false);
  expect(isScriptAllowed('img-src *', { url: 'https://any.example/a.js', pageOrigin: page })).toBe(true);
});

test('scheme sources and wildcard hosts', () => {
  expect(isScriptAllowed('script-src https:', { url: 'https://anything.example/a.js', pageOrigin: page })).toBe(true);
  expect(isScriptAllowed('script-src https:', { url: 'http://anything.example/a.js', pageOrigin: page })).toBe(false);
  const wild = 'script-src https://*.example.com';
  expect(isScriptAllowed(wild, { url: 'https://a.b.example.com/x.js', pageOrigin: page })).toBe(true);
  expect(isScriptAllowed(wild, { url: 'https://example.com/x.js', pageOrigin: page })).toBe(false);
  expect(isScriptAllowed(wild, { url: 'https://badexample.com/x.js', pageOrigin: page })).toBe(false);
});
`,
          hints: [
            { ru: 'Разберите политику в словарь «директива → список источников». Сначала проверьте `\'none\'` и nonce, затем отдельно встроенный и внешний случаи; для URL используйте `new URL()`.', en: "Parse the policy into a \"directive → sources\" map. Check `'none'` and the nonce first, then the inline and external cases separately; use `new URL()` for the URL." },
          ],
        },
      ],
    },
    {
      id: 'csrf-clickjacking-hsts',
      title: { ru: 'CSRF, SameSite, clickjacking и HSTS', en: 'CSRF, SameSite, clickjacking and HSTS' },
      summary: {
        ru: 'Механизм CSRF и слои защиты, SameSite и понятие сайта, frame-ancestors против clickjacking, HSTS против SSL stripping.',
        en: 'How CSRF works and layered defences, SameSite and what a site is, frame-ancestors against clickjacking, HSTS against SSL stripping.',
      },
      sources: [
        { title: 'OWASP — Cross-Site Request Forgery Prevention Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html' },
        { title: 'web.dev — SameSite cookies explained', url: 'https://web.dev/articles/samesite-cookies-explained' },
        { title: 'OWASP — Clickjacking Defense Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Clickjacking_Defense_Cheat_Sheet.html' },
        { title: 'RFC 6797 — HTTP Strict Transport Security', url: 'https://www.rfc-editor.org/rfc/rfc6797' },
      ],
      quiz: [
        {
          id: 'csrf-read',
          kind: 'single',
          prompt: {
            ru: 'Почему при CSRF атакующему не нужно читать ответ сервера?',
            en: 'Why does a CSRF attacker not need to read the server’s response?',
          },
          options: [
            { id: 'a', text: { ru: 'Цель — побочный эффект запроса (перевод, смена почты), который происходит при отправке', en: 'The goal is the request’s side effect (a transfer, an email change), which happens on sending' } },
            { id: 'b', text: { ru: 'Ответ всё равно приходит атакующему', en: 'The response reaches the attacker anyway' } },
            { id: 'c', text: { ru: 'CSRF работает только с GET', en: 'CSRF only works with GET' } },
            { id: 'd', text: { ru: 'Атакующий знает пароль', en: 'The attacker knows the password' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Браузер прикладывает cookie жертвы, сервер выполняет действие. Политика одного источника не даёт прочитать ответ, но это не мешает атаке.',
            en: 'The browser attaches the victim’s cookie and the server performs the action. The same-origin policy blocks reading the response, which does not stop the attack.',
          },
          difficulty: 1,
        },
        {
          id: 'lax-behaviour',
          kind: 'multiple',
          prompt: {
            ru: 'Cookie `SameSite=Lax` выставлена `bank.example`. В каких запросах с `evil.example` она **будет** отправлена?',
            en: 'A `SameSite=Lax` cookie is set by `bank.example`. In which requests from `evil.example` **is** it sent?',
          },
          options: [
            { id: 'a', text: { ru: 'Пользователь кликнул обычную ссылку на `https://bank.example/`', en: 'The user clicks a plain link to `https://bank.example/`' } },
            { id: 'b', text: { ru: 'Автоматическая отправка формы `POST https://bank.example/transfer`', en: 'An auto-submitted form `POST https://bank.example/transfer`' } },
            { id: 'c', text: { ru: '`<img src="https://bank.example/avatar.png">`', en: '`<img src="https://bank.example/avatar.png">`' } },
            { id: 'd', text: { ru: '`fetch(\'https://bank.example/api\', { credentials: \'include\' })`', en: "`fetch('https://bank.example/api', { credentials: 'include' })`" } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`Lax` отправляет cookie только при межсайтовой навигации верхнего уровня безопасным методом. POST формы, подресурсы и fetch из чужого сайта идут без неё — это и блокирует классический CSRF.',
            en: '`Lax` sends the cookie only on cross-site top-level navigations with a safe method. Form POSTs, subresources and fetch from another site go without it, which blocks classic CSRF.',
          },
          difficulty: 2,
        },
        {
          id: 'public-suffix',
          kind: 'single',
          prompt: {
            ru: 'Один ли это сайт для `SameSite`: `https://alice.github.io` и `https://mallory.github.io`?',
            en: 'Are `https://alice.github.io` and `https://mallory.github.io` the same site for `SameSite`?',
          },
          options: [
            { id: 'a', text: { ru: 'Нет: `github.io` в Public Suffix List, поэтому регистрируемые домены разные', en: 'No: `github.io` is on the Public Suffix List, so the registrable domains differ' } },
            { id: 'b', text: { ru: 'Да: у них общий домен `github.io`', en: 'Yes: they share the domain `github.io`' } },
            { id: 'c', text: { ru: 'Да, если оба по HTTPS', en: 'Yes, if both use HTTPS' } },
            { id: 'd', text: { ru: 'Понятие сайта для поддоменов не определено', en: 'Site is undefined for subdomains' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Сайт — схема плюс eTLD+1. Для `github.io` публичным суффиксом считается сам `github.io`, поэтому сайты — `alice.github.io` и `mallory.github.io`. Иначе страницы разных пользователей могли бы обходить SameSite друг против друга.',
            en: 'A site is the scheme plus eTLD+1. `github.io` itself is a public suffix, so the sites are `alice.github.io` and `mallory.github.io`. Otherwise different users’ pages could bypass SameSite against each other.',
          },
          difficulty: 2,
        },
        {
          id: 'clickjacking-header',
          kind: 'single',
          prompt: {
            ru: 'Какой заголовок современным способом запрещает встраивать страницу в iframe на чужих сайтах?',
            en: 'Which header is the modern way to forbid embedding a page in an iframe on other sites?',
          },
          options: [
            { id: 'a', text: "`Content-Security-Policy: frame-ancestors 'self'`" },
            { id: 'b', text: "`Content-Security-Policy: frame-src 'self'`" },
            { id: 'c', text: '`Access-Control-Allow-Origin: self`' },
            { id: 'd', text: '`Strict-Transport-Security: max-age=31536000`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`frame-ancestors` говорит, кто может встраивать **эту** страницу. `frame-src` наоборот ограничивает, какие фреймы может встраивать сама страница. CORS и HSTS к встраиванию отношения не имеют. Устаревший аналог — `X-Frame-Options`.',
            en: '`frame-ancestors` says who may embed **this** page. `frame-src` instead limits which frames the page itself may embed. CORS and HSTS have nothing to do with framing. The legacy equivalent is `X-Frame-Options`.',
          },
          difficulty: 2,
        },
        {
          id: 'hsts-first-visit',
          kind: 'single',
          prompt: {
            ru: 'Сайт отдаёт `Strict-Transport-Security: max-age=31536000`. Какой визит остаётся уязвимым к SSL stripping и как это исправить?',
            en: 'A site sends `Strict-Transport-Security: max-age=31536000`. Which visit stays vulnerable to SSL stripping, and how is that fixed?',
          },
          options: [
            { id: 'a', text: { ru: 'Самый первый, до получения заголовка; исправляет включение домена в HSTS preload-список', en: 'The very first one, before the header is received; the HSTS preload list fixes it' } },
            { id: 'b', text: { ru: 'Каждый визит через год', en: 'Every visit after a year' } },
            { id: 'c', text: { ru: 'Никакой: HSTS защищает всегда', en: 'None: HSTS always protects' } },
            { id: 'd', text: { ru: 'Визиты по HTTPS; исправляет CSP', en: 'HTTPS visits; CSP fixes it' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Браузер узнаёт о HSTS только из ответа по HTTPS. До этого первый запрос может уйти по HTTP. Preload-список встроен в браузеры и защищает и первый визит.',
            en: 'The browser learns about HSTS only from an HTTPS response; before that the first request may go over HTTP. The preload list ships inside browsers and covers the first visit too.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'samesite-cookie-sending',
          title: { ru: 'Отправит ли браузер cookie', en: 'Will the browser send the cookie' },
          description: {
            ru: 'Напишите `shouldSendCookie(cookie, request)`. `cookie` — `{ sameSite, secure }`, где `sameSite` — `\'Strict\'`, `\'Lax\'`, `\'None\'` или `undefined`; `request` — `{ sameSite, topLevelNavigation, method, https }` (`sameSite: true` — запрос с того же сайта). Правила по порядку:\n\n1. `secure: true` и `https: false` → `false`;\n2. `sameSite: \'None\'` без `secure` — cookie отвергнута → `false`;\n3. отсутствующий `sameSite` считается `\'Lax\'`;\n4. запрос с того же сайта → `true`;\n5. межсайтовый: `Strict` → `false`; `Lax` → `true` только для навигации верхнего уровня методом `GET` или `HEAD` (регистр любой); `None` → `true`.',
            en: "Write `shouldSendCookie(cookie, request)`. `cookie` is `{ sameSite, secure }` where `sameSite` is `'Strict'`, `'Lax'`, `'None'` or `undefined`; `request` is `{ sameSite, topLevelNavigation, method, https }` (`sameSite: true` means a same-site request). Rules in order:\n\n1. `secure: true` and `https: false` → `false`;\n2. `sameSite: 'None'` without `secure` — the cookie is rejected → `false`;\n3. a missing `sameSite` counts as `'Lax'`;\n4. a same-site request → `true`;\n5. cross-site: `Strict` → `false`; `Lax` → `true` only for a top-level navigation with `GET` or `HEAD` (any case); `None` → `true`.",
          },
          difficulty: 2,
          language: 'javascript',
          starter: "function shouldSendCookie(cookie, request) {\n  if (request.sameSite) return true;\n  return cookie.sameSite !== 'Strict';\n}\n",
          solution:
            "function shouldSendCookie(cookie, request) {\n  if (cookie.secure && !request.https) return false;\n  const mode = cookie.sameSite || 'Lax';\n  if (mode === 'None' && !cookie.secure) return false;\n  if (request.sameSite) return true;\n  if (mode === 'Strict') return false;\n  if (mode === 'Lax') {\n    const method = request.method.toUpperCase();\n    return request.topLevelNavigation && (method === 'GET' || method === 'HEAD');\n  }\n  return true;\n}\n",
          tests: `
const req = (overrides) => ({ sameSite: false, topLevelNavigation: false, method: 'GET', https: true, ...overrides });

test('same-site requests carry every valid cookie', () => {
  expect(shouldSendCookie({ sameSite: 'Strict', secure: true }, req({ sameSite: true, method: 'POST' }))).toBe(true);
  expect(shouldSendCookie({ sameSite: 'Lax', secure: false }, req({ sameSite: true }))).toBe(true);
});

test('Strict is never sent cross-site', () => {
  expect(shouldSendCookie({ sameSite: 'Strict', secure: true }, req({ topLevelNavigation: true }))).toBe(false);
});

test('Lax only on safe top-level navigations', () => {
  const lax = { sameSite: 'Lax', secure: true };
  expect(shouldSendCookie(lax, req({ topLevelNavigation: true, method: 'get' }))).toBe(true);
  expect(shouldSendCookie(lax, req({ topLevelNavigation: true, method: 'POST' }))).toBe(false);
  expect(shouldSendCookie(lax, req({ topLevelNavigation: false }))).toBe(false);
});

test('a missing SameSite behaves like Lax', () => {
  expect(shouldSendCookie({ secure: true }, req({ topLevelNavigation: true }))).toBe(true);
  expect(shouldSendCookie({ secure: true }, req({ method: 'POST', topLevelNavigation: true }))).toBe(false);
});

test('None needs Secure; Secure needs HTTPS', () => {
  expect(shouldSendCookie({ sameSite: 'None', secure: true }, req({ method: 'POST' }))).toBe(true);
  expect(shouldSendCookie({ sameSite: 'None', secure: false }, req({}))).toBe(false);
  expect(shouldSendCookie({ sameSite: 'None', secure: false }, req({ sameSite: true }))).toBe(false);
  expect(shouldSendCookie({ sameSite: 'Lax', secure: true }, req({ sameSite: true, https: false }))).toBe(false);
});
`,
          hints: [
            { ru: 'Проверяйте правила строго по порядку: сначала отказы из-за `Secure`, потом режим по умолчанию, потом межсайтовые случаи.', en: 'Apply the rules strictly in order: first the `Secure` rejections, then the default mode, then the cross-site cases.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'which-defence',
      kind: 'single',
      prompt: {
        ru: 'Сопоставьте атаку и основную защиту. Какая пара неверна?',
        en: 'Match the attack with its main defence. Which pair is wrong?',
      },
      options: [
        { id: 'a', text: { ru: 'XSS — кодирование вывода по контексту и CSP', en: 'XSS — context-aware output encoding and CSP' } },
        { id: 'b', text: { ru: 'CSRF — SameSite-cookies и CSRF-токены', en: 'CSRF — SameSite cookies and CSRF tokens' } },
        { id: 'c', text: { ru: 'Clickjacking — `frame-ancestors`', en: 'Clickjacking — `frame-ancestors`' } },
        { id: 'd', text: { ru: 'SSL stripping — CORS', en: 'SSL stripping — CORS' } },
      ],
      correct: ['d'],
      explanation: {
        ru: 'От SSL stripping защищает HSTS (и preload-список). CORS управляет чтением межсайтовых ответов и к понижению HTTPS до HTTP отношения не имеет.',
        en: 'SSL stripping is prevented by HSTS (and the preload list). CORS controls reading cross-origin responses and has nothing to do with downgrading HTTPS to HTTP.',
      },
      difficulty: 1,
    },
    {
      id: 'httponly-xss',
      kind: 'single',
      prompt: {
        ru: 'Сессионная cookie помечена `HttpOnly; Secure; SameSite=Strict`. На странице нашли XSS. Что атакующий всё ещё может сделать?',
        en: 'The session cookie is `HttpOnly; Secure; SameSite=Strict`. An XSS is found on the page. What can the attacker still do?',
      },
      options: [
        { id: 'a', text: { ru: 'Выполнять запросы к API от имени пользователя прямо со страницы и читать ответы', en: 'Make API requests as the user from the page itself and read the responses' } },
        { id: 'b', text: { ru: 'Ничего: cookie защищена от всего', en: 'Nothing: the cookie is fully protected' } },
        { id: 'c', text: { ru: 'Только прочитать cookie', en: 'Only read the cookie' } },
        { id: 'd', text: { ru: 'Только перенаправить пользователя', en: 'Only redirect the user' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Скрипт работает в том же источнике: его запросы — запросы того же сайта, cookie прикладывается автоматически, ответы читаются. `HttpOnly` лишь не даёт унести саму cookie. Поэтому XSS устраняют, а не только смягчают флагами cookie.',
        en: 'The script runs in the same origin: its requests are same-site, the cookie is attached automatically and responses are readable. `HttpOnly` only prevents exfiltrating the cookie itself. That is why XSS must be fixed, not just mitigated by cookie flags.',
      },
      difficulty: 2,
    },
    {
      id: 'origin-vs-site-usage',
      kind: 'multiple',
      prompt: {
        ru: 'Какие механизмы опираются на **источник** (origin), а не на **сайт** (site)?',
        en: 'Which mechanisms are based on the **origin** rather than the **site**?',
      },
      options: [
        { id: 'a', text: { ru: 'Политика одного источника и CORS', en: 'The same-origin policy and CORS' } },
        { id: 'b', text: { ru: '`localStorage`', en: '`localStorage`' } },
        { id: 'c', text: { ru: 'Атрибут cookie `SameSite`', en: 'The `SameSite` cookie attribute' } },
        { id: 'd', text: { ru: 'CSP-источник `\'self\'`', en: "The CSP source `'self'`" } },
      ],
      correct: ['a', 'b', 'd'],
      explanation: {
        ru: 'SOP, CORS, хранилища и `\'self\'` работают с тройкой схема–хост–порт. `SameSite` использует более широкое понятие сайта (схема + eTLD+1), поэтому `api.example.com` и `app.example.com` для него «свои».',
        en: "SOP, CORS, storage and `'self'` use the scheme–host–port triple. `SameSite` uses the broader notion of site (scheme + eTLD+1), so `api.example.com` and `app.example.com` count as the same site for it.",
      },
      difficulty: 2,
    },
    {
      id: 'tls-plus-hsts',
      kind: 'single',
      prompt: {
        ru: 'Зачем сайту с действующим сертификатом и редиректом с HTTP на HTTPS ещё и HSTS?',
        en: 'Why does a site with a valid certificate and an HTTP→HTTPS redirect still need HSTS?',
      },
      options: [
        { id: 'a', text: { ru: 'Редирект происходит после первого запроса по HTTP, который можно перехватить; HSTS заставляет браузер сразу идти по HTTPS', en: 'The redirect happens after a first HTTP request that can be intercepted; HSTS makes the browser go straight to HTTPS' } },
        { id: 'b', text: { ru: 'HSTS ускоряет рукопожатие TLS', en: 'HSTS speeds up the TLS handshake' } },
        { id: 'c', text: { ru: 'HSTS заменяет сертификат', en: 'HSTS replaces the certificate' } },
        { id: 'd', text: { ru: 'HSTS нужен только для API', en: 'HSTS is only needed for APIs' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Атакующий в сети перехватывает начальный HTTP-запрос и не даёт случиться редиректу (SSL stripping). С HSTS браузер переписывает URL на HTTPS до отправки и не позволяет пропустить ошибку сертификата.',
        en: 'A network attacker intercepts the initial HTTP request and prevents the redirect (SSL stripping). With HSTS the browser rewrites the URL to HTTPS before sending and refuses to bypass certificate errors.',
      },
      difficulty: 1,
    },
  ],
  tasks: [
    {
      id: 'same-site-check',
      title: { ru: 'Тот же сайт или нет', en: 'Same site or not' },
      description: {
        ru: 'Напишите `isSameSite(urlA, urlB, publicSuffixes)`. Два URL относятся к одному сайту, если у них одинаковая схема и одинаковый регистрируемый домен (eTLD+1). `publicSuffixes` — массив публичных суффиксов (`[\'com\', \'co.uk\', \'github.io\']`); для хоста берётся **самый длинный** подходящий суффикс (хост равен ему или оканчивается на `.` + суффикс), а если подходящего нет — последняя метка. Регистрируемый домен — суффикс плюс одна метка слева; если хост сам является суффиксом, домен — весь хост. Для IP-адресов и хостов без точки (`localhost`) сравниваются хосты целиком. Порт не учитывается, хосты без учёта регистра. Можно использовать `new URL()`.',
        en: "Write `isSameSite(urlA, urlB, publicSuffixes)`. Two URLs are the same site if they have the same scheme and the same registrable domain (eTLD+1). `publicSuffixes` is an array of public suffixes (`['com', 'co.uk', 'github.io']`); for a host use the **longest** matching suffix (the host equals it or ends with `.` + suffix), and if none matches use the last label. The registrable domain is the suffix plus one label to its left; if the host is itself a suffix, the domain is the whole host. For IP addresses and hosts without a dot (`localhost`) compare whole hosts. Ports are ignored, hosts are case-insensitive. You may use `new URL()`.",
      },
      difficulty: 3,
      language: 'javascript',
      starter: "function isSameSite(urlA, urlB, publicSuffixes) {\n  const a = new URL(urlA);\n  const b = new URL(urlB);\n  const lastTwo = (host) => host.split('.').slice(-2).join('.');\n  return lastTwo(a.hostname) === lastTwo(b.hostname);\n}\n",
      solution:
        "function isSameSite(urlA, urlB, publicSuffixes) {\n  const a = new URL(urlA);\n  const b = new URL(urlB);\n  if (a.protocol !== b.protocol) return false;\n  const site = (host) => {\n    const h = host.toLowerCase();\n    if (!h.includes('.') || /^\\d+\\.\\d+\\.\\d+\\.\\d+$/.test(h) || h.startsWith('[')) return h;\n    let suffix = h.slice(h.lastIndexOf('.') + 1);\n    for (const candidate of publicSuffixes) {\n      const s = candidate.toLowerCase();\n      if ((h === s || h.endsWith('.' + s)) && s.length > suffix.length) suffix = s;\n    }\n    if (h === suffix) return h;\n    const rest = h.slice(0, h.length - suffix.length - 1);\n    return rest.slice(rest.lastIndexOf('.') + 1) + '.' + suffix;\n  };\n  return site(a.hostname) === site(b.hostname);\n}\n",
      tests: `
const suffixes = ['com', 'org', 'uk', 'co.uk', 'io', 'github.io'];

test('subdomains of one registrable domain are the same site', () => {
  expect(isSameSite('https://app.example.com', 'https://api.example.com:8443/x', suffixes)).toBe(true);
  expect(isSameSite('https://example.com', 'https://a.b.example.com', suffixes)).toBe(true);
});

test('scheme matters, port does not', () => {
  expect(isSameSite('http://example.com', 'https://example.com', suffixes)).toBe(false);
  expect(isSameSite('https://example.com:1', 'https://example.com:2', suffixes)).toBe(true);
});

test('multi-label public suffixes', () => {
  expect(isSameSite('https://shop.example.co.uk', 'https://www.example.co.uk', suffixes)).toBe(true);
  expect(isSameSite('https://example.co.uk', 'https://other.co.uk', suffixes)).toBe(false);
  expect(isSameSite('https://alice.github.io', 'https://mallory.github.io', suffixes)).toBe(false);
  expect(isSameSite('https://alice.github.io', 'https://docs.alice.github.io', suffixes)).toBe(true);
});

test('unknown TLDs fall back to the last label', () => {
  expect(isSameSite('https://a.example.dev', 'https://b.example.dev', suffixes)).toBe(true);
  expect(isSameSite('https://example.dev', 'https://example2.dev', suffixes)).toBe(false);
});

test('IP addresses and localhost compare whole hosts', () => {
  expect(isSameSite('http://127.0.0.1:3000', 'http://127.0.0.1:5173', suffixes)).toBe(true);
  expect(isSameSite('http://10.0.0.1', 'http://10.0.0.2', suffixes)).toBe(false);
  expect(isSameSite('http://localhost:3000', 'http://localhost:8080', suffixes)).toBe(true);
});
`,
      hints: [
        { ru: 'Найдите самый длинный суффикс из списка, которым оканчивается хост, и добавьте к нему одну метку слева.', en: 'Find the longest suffix from the list that the host ends with and prepend one label to it.' },
      ],
    },
  ],
};
