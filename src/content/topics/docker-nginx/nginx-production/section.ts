import type { SectionDef } from '../../../types';

export const nginxProduction: SectionDef = {
  id: 'nginx-production',
  title: { ru: 'Nginx в продакшене', en: 'Nginx in production' },
  summary: {
    ru: 'TLS и HTTP/2, ограничение частоты запросов и раздача собранного фронтенда из Docker-образа с nginx.',
    en: 'TLS and HTTP/2, request rate limiting and serving a built frontend from an nginx Docker image.',
  },
  articles: [
    {
      id: 'tls-http2',
      title: { ru: 'TLS и HTTP/2', en: 'TLS and HTTP/2' },
      summary: {
        ru: 'Сертификаты и цепочка, протоколы, кэш сессий, редирект на HTTPS, HSTS, включение HTTP/2 и OCSP stapling.',
        en: 'Certificates and the chain, protocols, the session cache, the HTTPS redirect, HSTS, enabling HTTP/2 and OCSP stapling.',
      },
      sources: [
        { title: 'nginx — Configuring HTTPS servers', url: 'https://nginx.org/en/docs/http/configuring_https_servers.html' },
        { title: 'nginx — Module ngx_http_ssl_module', url: 'https://nginx.org/en/docs/http/ngx_http_ssl_module.html' },
        { title: 'nginx — Module ngx_http_v2_module', url: 'https://nginx.org/en/docs/http/ngx_http_v2_module.html' },
        { title: 'nginx — Module ngx_http_headers_module (add_header)', url: 'https://nginx.org/en/docs/http/ngx_http_headers_module.html' },
        { title: 'Mozilla SSL Configuration Generator', url: 'https://ssl-config.mozilla.org/' },
      ],
      quiz: [
        {
          id: 'full-chain',
          kind: 'single',
          prompt: {
            ru: 'В `ssl_certificate` указан только сертификат сервера без промежуточных. Сайт открывается в браузере, но `curl` и мобильное приложение получают ошибку проверки. В чём причина?',
            en: '`ssl_certificate` holds only the server certificate without intermediates. The site opens in a browser, but `curl` and a mobile app fail verification. What is the cause?',
          },
          options: [
            { id: 'a', text: { ru: 'Клиенты не могут построить цепочку до доверенного корня без промежуточных сертификатов', en: 'Clients cannot build a chain to a trusted root without the intermediate certificates' } },
            { id: 'b', text: { ru: '`curl` не поддерживает TLS 1.3', en: '`curl` does not support TLS 1.3' } },
            { id: 'c', text: { ru: 'Не включён `http2`', en: '`http2` is not enabled' } },
            { id: 'd', text: { ru: 'Закрытый ключ лежит не в том каталоге', en: 'The private key is in the wrong directory' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Сервер обязан отдавать цепочку до корня (кроме самого корня). Браузеры часто достраивают её сами из кэша или по ссылке в сертификате, а `curl` и большинство библиотек — нет. HTTP/2 и расположение ключа на проверку цепочки не влияют, а ошибка ключа не дала бы nginx стартовать.',
            en: 'The server must send the chain up to the root (excluding the root itself). Browsers often complete it from cache or from a link in the certificate; `curl` and most libraries do not. HTTP/2 and the key location do not affect chain verification, and a key error would stop nginx from starting.',
          },
          difficulty: 2,
        },
        {
          id: 'redirect-form',
          kind: 'single',
          prompt: {
            ru: 'Какая директива в `server` на порту 80 перенаправляет на HTTPS, сохраняя домен, путь и строку запроса?',
            en: 'Which directive in the port-80 `server` redirects to HTTPS keeping the domain, the path and the query string?',
          },
          options: [
            { id: 'a', text: '`return 301 https://$host$uri;`' },
            { id: 'b', text: '`return 301 https://$host$request_uri;`' },
            { id: 'c', text: '`return 301 https://$host;`' },
            { id: 'd', text: '`proxy_pass https://$host$request_uri;`' },
          ],
          correct: ['b'],
          explanation: {
            ru: '`$request_uri` — исходный URI вместе со строкой запроса. `$uri` нормализован и аргументов не содержит, поэтому `?page=2` потеряется. Вариант без URI отправит всех на главную, а `proxy_pass` проксирует запрос, а не перенаправляет клиента.',
            en: '`$request_uri` is the original URI including the query string. `$uri` is normalized and has no arguments, so `?page=2` is lost. The variant without a URI sends everyone to the home page, and `proxy_pass` proxies the request instead of redirecting the client.',
          },
          difficulty: 1,
        },
        {
          id: 'hsts-purpose',
          kind: 'multiple',
          prompt: { ru: 'Какие утверждения о HSTS верны?', en: 'Which statements about HSTS are true?' },
          options: [
            { id: 'a', text: { ru: 'Браузер, получивший заголовок, сам переходит на HTTPS даже по ссылке `http://`', en: 'A browser that received the header switches to HTTPS on its own, even for an `http://` link' } },
            { id: 'b', text: { ru: 'Без параметра `always` заголовок не попадёт в ответы с кодами вроде 404 и 500', en: 'Without the `always` parameter the header is missing from responses such as 404 and 500' } },
            { id: 'c', text: { ru: 'HSTS заменяет редирект с порта 80, и его можно удалить', en: 'HSTS replaces the port-80 redirect, so the redirect can be removed' } },
            { id: 'd', text: { ru: 'Слишком большой `max-age` нельзя отменить у клиентов до истечения срока', en: 'An overly large `max-age` cannot be revoked on clients before it expires' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'HSTS работает на стороне браузера и только после первого ответа по HTTPS, поэтому редирект для первого визита всё равно нужен. `add_header` без `always` добавляется лишь к успешным ответам и редиректам. Браузер помнит политику `max-age` секунд, поэтому срок повышают постепенно.',
            en: 'HSTS works in the browser and only after a first HTTPS response, so the redirect is still needed for the first visit. `add_header` without `always` applies only to successful responses and redirects. The browser remembers the policy for `max-age` seconds, which is why the value is raised gradually.',
          },
          difficulty: 2,
        },
        {
          id: 'add-header-inheritance',
          kind: 'single',
          prompt: {
            ru: 'Какие из этих заголовков будут в ответе на `/static/app.js`?\n\n```nginx\nserver {\n    listen 443 ssl;\n    add_header Strict-Transport-Security "max-age=31536000" always;\n\n    location /static/ {\n        add_header Cache-Control "public, max-age=31536000";\n    }\n}\n```',
            en: 'Which of these headers does the response to `/static/app.js` carry?\n\n```nginx\nserver {\n    listen 443 ssl;\n    add_header Strict-Transport-Security "max-age=31536000" always;\n\n    location /static/ {\n        add_header Cache-Control "public, max-age=31536000";\n    }\n}\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Оба', en: 'Both' } },
            { id: 'b', text: { ru: 'Только `Cache-Control`', en: 'Only `Cache-Control`' } },
            { id: 'c', text: { ru: 'Только `Strict-Transport-Security`', en: 'Only `Strict-Transport-Security`' } },
            { id: 'd', text: { ru: 'Ни одного', en: 'Neither' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`add_header` наследуется с верхнего уровня, только если на текущем уровне нет своих `add_header`. В `location /static/` есть свой, поэтому HSTS из `server` теряется. Нужно повторить его в `location` или вынести общие заголовки в подключаемый файл.',
            en: '`add_header` is inherited from the outer level only when the current level has none of its own. `location /static/` has one, so the HSTS header from `server` is lost. Repeat it in the `location` or move shared headers into an included file.',
          },
          difficulty: 3,
        },
        {
          id: 'enable-http2',
          kind: 'multiple',
          prompt: {
            ru: 'Какие способы включения HTTP/2 для браузеров корректны?',
            en: 'Which ways of enabling HTTP/2 for browsers are correct?',
          },
          options: [
            { id: 'a', text: { ru: 'В nginx 1.25.1 и новее: `listen 443 ssl;` и директива `http2 on;`', en: 'In nginx 1.25.1 and later: `listen 443 ssl;` plus the `http2 on;` directive' } },
            { id: 'b', text: { ru: 'В nginx до 1.25.1: `listen 443 ssl http2;`', en: 'In nginx before 1.25.1: `listen 443 ssl http2;`' } },
            { id: 'c', text: { ru: '`listen 80; http2 on;` — браузеры будут использовать HTTP/2 без TLS', en: '`listen 80; http2 on;` so browsers use HTTP/2 without TLS' } },
            { id: 'd', text: { ru: '`ssl_protocols HTTP2;`', en: '`ssl_protocols HTTP2;`' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'С версии 1.25.1 HTTP/2 включается отдельной директивой, а параметр `listen ... http2` устарел, но работал в прежних версиях. Браузеры поддерживают HTTP/2 только поверх TLS, выбирая протокол через ALPN. `ssl_protocols` перечисляет версии TLS, а не HTTP.',
            en: 'Since 1.25.1 HTTP/2 is enabled by a separate directive, and the `listen ... http2` parameter is deprecated but worked in earlier versions. Browsers support HTTP/2 only over TLS, choosing the protocol through ALPN. `ssl_protocols` lists TLS versions, not HTTP ones.',
          },
          difficulty: 2,
        },
        {
          id: 'session-cache',
          kind: 'single',
          prompt: {
            ru: 'Что даёт `ssl_session_cache shared:SSL:10m;`?',
            en: 'What does `ssl_session_cache shared:SSL:10m;` give you?',
          },
          options: [
            { id: 'a', text: { ru: 'Кэш ответов бэкенда объёмом 10 МБ', en: 'A 10 MB cache of backend responses' } },
            { id: 'b', text: { ru: 'Общий для рабочих процессов кэш TLS-сессий: повторное подключение пропускает полное рукопожатие', en: 'A TLS session cache shared by worker processes: a reconnect skips the full handshake' } },
            { id: 'c', text: { ru: 'Хранение закрытого ключа в разделяемой памяти', en: 'Storing the private key in shared memory' } },
            { id: 'd', text: { ru: 'Кэш OCSP-ответов', en: 'A cache of OCSP responses' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Кэш сессий хранит параметры уже согласованных сессий, и клиент возобновляет их без дорогой асимметричной криптографии. `shared` делает кэш общим: клиент, попавший при переподключении на другой рабочий процесс, всё равно найдёт сессию. Ответы бэкенда кэширует `proxy_cache`.',
            en: 'The session cache stores parameters of negotiated sessions, so clients resume them without expensive asymmetric cryptography. `shared` makes the cache common: a client that reconnects to another worker process still finds its session. Backend responses are cached by `proxy_cache`.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'https-server',
          title: { ru: 'HTTPS-сервер с редиректом, HSTS и HTTP/2', en: 'HTTPS server with a redirect, HSTS and HTTP/2' },
          description: {
            ru: 'Переделайте конфигурацию для `shop.example.com` (nginx 1.25.1 и новее):\n\n1. Сервер на порту 80 отвечает `301` на `https://` с тем же доменом и URI вместе со строкой запроса (`$host`, `$request_uri`).\n2. Сервер на `listen 443 ssl;` с директивой `http2 on;`.\n3. Сертификат `/etc/nginx/certs/fullchain.pem`, ключ `/etc/nginx/certs/privkey.pem`.\n4. `ssl_protocols` — только TLSv1.2 и TLSv1.3.\n5. Заголовок `Strict-Transport-Security` с `max-age` не меньше `31536000` и параметром `always`.\n6. `location /` проксирует на `http://app:3000`.',
            en: 'Rework the configuration for `shop.example.com` (nginx 1.25.1 and later):\n\n1. A server on port 80 answers `301` to `https://` with the same domain and URI including the query string (`$host`, `$request_uri`).\n2. A server on `listen 443 ssl;` with the `http2 on;` directive.\n3. Certificate `/etc/nginx/certs/fullchain.pem`, key `/etc/nginx/certs/privkey.pem`.\n4. `ssl_protocols` limited to TLSv1.2 and TLSv1.3.\n5. A `Strict-Transport-Security` header with `max-age` of at least `31536000` and the `always` parameter.\n6. `location /` proxies to `http://app:3000`.',
          },
          difficulty: 2,
          language: 'text',
          syntax: 'nginx',
          starter:
            'server {\n    listen 80;\n    server_name shop.example.com;\n\n    location / {\n        proxy_pass http://app:3000;\n    }\n}\n',
          solution:
            'server {\n    listen 80;\n    server_name shop.example.com;\n    return 301 https://$host$request_uri;\n}\n\nserver {\n    listen 443 ssl;\n    http2 on;\n    server_name shop.example.com;\n\n    ssl_certificate     /etc/nginx/certs/fullchain.pem;\n    ssl_certificate_key /etc/nginx/certs/privkey.pem;\n    ssl_protocols TLSv1.2 TLSv1.3;\n    ssl_session_cache shared:SSL:10m;\n\n    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains" always;\n\n    location / {\n        proxy_pass http://app:3000;\n    }\n}\n',
          tests: String.raw`
const config = source.replace(/#.*$/gm, '');

test('port 80 redirects to https with host and request_uri', () => {
  expect(config).toMatch(/listen\s+80\s*;/);
  expect(config).toMatch(/return\s+301\s+https:\/\/\$host\$request_uri\s*;/);
});

test('port 443 uses ssl and http2 on', () => {
  expect(config).toMatch(/listen\s+443\s+ssl\s*;/);
  expect(config).toMatch(/http2\s+on\s*;/);
});

test('certificate and key paths', () => {
  expect(config).toMatch(/ssl_certificate\s+\/etc\/nginx\/certs\/fullchain\.pem\s*;/);
  expect(config).toMatch(/ssl_certificate_key\s+\/etc\/nginx\/certs\/privkey\.pem\s*;/);
});

test('only TLSv1.2 and TLSv1.3', () => {
  const match = config.match(/ssl_protocols\s+([^;]+);/);
  expect(match).not.toBeNull();
  const protocols = match[1].trim().split(/\s+/).sort();
  expect(protocols).toEqual(['TLSv1.2', 'TLSv1.3']);
});

test('HSTS with a long max-age and always', () => {
  const match = config.match(/add_header\s+Strict-Transport-Security\s+["']max-age=(\d+)[^"']*["']\s+always\s*;/);
  expect(match).not.toBeNull();
  expect(Number(match[1])).toBeGreaterThanOrEqual(31536000);
});

test('the https server proxies to the app', () => {
  const httpsPart = config.slice(config.search(/listen\s+443/));
  expect(httpsPart).toMatch(/location\s+\/\s*\{[^}]*proxy_pass\s+http:\/\/app:3000\s*;/);
});
`,
          hints: [
            {
              ru: 'Нужны два блока `server`: один только с `return 301`, второй со всеми директивами TLS и `location /`.',
              en: 'You need two `server` blocks: one with just `return 301`, the other with all TLS directives and `location /`.',
            },
          ],
        },
      ],
    },
    {
      id: 'rate-limiting',
      title: { ru: 'Ограничение частоты запросов', en: 'Rate limiting' },
      summary: {
        ru: '`limit_req_zone` и `limit_req`, алгоритм leaky bucket, `burst`, `nodelay` и `delay`, коды ответа и `limit_conn`.',
        en: '`limit_req_zone` and `limit_req`, the leaky bucket, `burst`, `nodelay` and `delay`, status codes and `limit_conn`.',
      },
      sources: [
        { title: 'nginx — Module ngx_http_limit_req_module', url: 'https://nginx.org/en/docs/http/ngx_http_limit_req_module.html' },
        { title: 'nginx — Module ngx_http_limit_conn_module', url: 'https://nginx.org/en/docs/http/ngx_http_limit_conn_module.html' },
        { title: 'nginx — Module ngx_http_realip_module', url: 'https://nginx.org/en/docs/http/ngx_http_realip_module.html' },
        { title: 'NGINX blog — Rate Limiting with NGINX', url: 'https://blog.nginx.org/blog/rate-limiting-nginx' },
      ],
      quiz: [
        {
          id: 'no-burst',
          kind: 'single',
          prompt: {
            ru: 'Зона задана с `rate=10r/s`, в `location` стоит `limit_req zone=api;` без `burst`. С одного IP одновременно приходят 5 запросов. Сколько будет обслужено?',
            en: 'A zone has `rate=10r/s` and the `location` has `limit_req zone=api;` without `burst`. Five requests arrive at once from one IP. How many are served?',
          },
          options: [
            { id: 'a', text: '`5`' },
            { id: 'b', text: '`1`' },
            { id: 'c', text: '`0`' },
            { id: 'd', text: '`10`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'nginx считает с точностью до миллисекунд: `10r/s` значит не чаще одного запроса в 100 мс. Без `burst` очереди нет, поэтому первый запрос проходит, а остальные четыре сразу отклоняются. Это не «10 запросов в секунду в любом порядке».',
            en: 'nginx tracks with millisecond granularity: `10r/s` means no more than one request per 100 ms. Without `burst` there is no queue, so the first request passes and the other four are rejected at once. It is not "10 requests per second in any pattern".',
          },
          difficulty: 2,
        },
        {
          id: 'burst-nodelay',
          kind: 'single',
          prompt: {
            ru: 'Правило `limit_req zone=one burst=5 nodelay;`, `rate=1r/s`. Одновременно приходят 10 запросов. Что произойдёт?',
            en: 'The rule is `limit_req zone=one burst=5 nodelay;` with `rate=1r/s`. Ten requests arrive at once. What happens?',
          },
          options: [
            { id: 'a', text: { ru: '6 обслуживаются сразу, 4 отклоняются', en: '6 are served at once, 4 are rejected' } },
            { id: 'b', text: { ru: '1 сразу, 5 с задержкой до 5 секунд, 4 отклоняются', en: '1 at once, 5 delayed up to 5 seconds, 4 rejected' } },
            { id: 'c', text: { ru: 'Все 10 обслуживаются сразу', en: 'All 10 are served at once' } },
            { id: 'd', text: { ru: '5 обслуживаются сразу, 5 отклоняются', en: '5 are served at once, 5 are rejected' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Первый запрос укладывается в норму, ещё 5 занимают места `burst`; с `nodelay` они проходят без ожидания. Оставшиеся 4 превышают `burst` и отклоняются. Вариант с задержками описывает правило без `nodelay`. Места в `burst` освобождаются со скоростью один запрос в секунду.',
            en: 'The first request fits the rate and 5 more take the `burst` slots; with `nodelay` they pass without waiting. The remaining 4 exceed `burst` and are rejected. The delayed variant describes the rule without `nodelay`. The `burst` slots free up at one request per second.',
          },
          difficulty: 2,
        },
        {
          id: 'default-status',
          kind: 'single',
          prompt: {
            ru: 'Какой код ответа получают отклонённые `limit_req` запросы, если `limit_req_status` не задан?',
            en: 'Which status code do requests rejected by `limit_req` get when `limit_req_status` is not set?',
          },
          options: [
            { id: 'a', text: '`429`' },
            { id: 'b', text: '`503`' },
            { id: 'c', text: '`403`' },
            { id: 'd', text: '`502`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Значение по умолчанию — `503 Service Unavailable`. Его легко спутать с падением бэкенда в мониторинге, поэтому обычно задают `limit_req_status 429;`, который прямо говорит клиенту, что он превысил лимит.',
            en: 'The default is `503 Service Unavailable`. Monitoring easily confuses it with a backend outage, so `limit_req_status 429;` is usually set; it tells the client directly that it exceeded the limit.',
          },
          difficulty: 1,
        },
        {
          id: 'behind-balancer',
          kind: 'single',
          prompt: {
            ru: 'nginx стоит за облачным балансировщиком, лимит задан по `$binary_remote_addr`. При обычной нагрузке все пользователи начали получать 429. Как исправить?',
            en: 'nginx sits behind a cloud load balancer, and the limit is keyed by `$binary_remote_addr`. Under normal load all users started getting 429. How do you fix it?',
          },
          options: [
            { id: 'a', text: { ru: 'Увеличить `rate` в десять раз', en: 'Increase `rate` tenfold' } },
            { id: 'b', text: { ru: 'Восстановить адрес клиента модулем `realip` (`set_real_ip_from`, `real_ip_header X-Forwarded-For`)', en: 'Restore the client address with the `realip` module (`set_real_ip_from`, `real_ip_header X-Forwarded-For`)' } },
            { id: 'c', text: { ru: 'Использовать ключ `$http_x_forwarded_for` без проверки источника', en: 'Key by `$http_x_forwarded_for` without checking the source' } },
            { id: 'd', text: { ru: 'Удалить `limit_req_zone`', en: 'Remove `limit_req_zone`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'За балансировщиком `$binary_remote_addr` — адрес балансировщика, и все пользователи делят один счётчик. `realip` подставляет адрес клиента из заголовка, но только для запросов от доверенных адресов из `set_real_ip_from`. Ключ по сырому `X-Forwarded-For` клиент может подделать и обойти лимит.',
            en: 'Behind a balancer `$binary_remote_addr` is the balancer\'s address, so all users share one counter. `realip` takes the client address from the header, but only for requests from trusted addresses in `set_real_ip_from`. A key on the raw `X-Forwarded-For` can be forged by the client to bypass the limit.',
          },
          difficulty: 2,
        },
        {
          id: 'zone-facts',
          kind: 'multiple',
          prompt: { ru: 'Какие утверждения о `limit_req` верны?', en: 'Which statements about `limit_req` are true?' },
          options: [
            { id: 'a', text: { ru: '`limit_req_zone` объявляется в контексте `http`', en: '`limit_req_zone` is declared in the `http` context' } },
            { id: 'b', text: { ru: 'Состояния хранятся в разделяемой памяти, общей для рабочих процессов', en: 'States are kept in shared memory common to worker processes' } },
            { id: 'c', text: { ru: 'Если в `location` есть свой `limit_req`, правила `limit_req` уровня `server` в нём не действуют', en: 'If a `location` has its own `limit_req`, the `server`-level `limit_req` rules do not apply in it' } },
            { id: 'd', text: { ru: 'Каждый рабочий процесс считает лимит отдельно, поэтому лимит умножается на `worker_processes`', en: 'Each worker process counts separately, so the limit is multiplied by `worker_processes`' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Зона — это разделяемая память, поэтому все рабочие процессы одного nginx видят один счётчик. Директивы `limit_req` наследуются, только если на текущем уровне нет своих. Умножение лимита происходит между разными экземплярами nginx, а не между рабочими процессами одного.',
            en: 'A zone is shared memory, so all worker processes of one nginx see one counter. `limit_req` directives are inherited only when the current level has none of its own. The limit multiplies across separate nginx instances, not across the workers of one.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'limit-req-config',
          title: { ru: 'Лимиты для API и логина', en: 'Limits for the API and login' },
          description: {
            ru: 'Добавьте в конфигурацию ограничение частоты запросов:\n\n1. В контексте `http` объявите зону `api` по `$binary_remote_addr` размером `10m` со скоростью `10r/s` и зону `login` по `$binary_remote_addr` размером `10m` со скоростью `5r/m`.\n2. В `location /api/` примените зону `api` с `burst=20` и `nodelay`.\n3. В `location /login` примените зону `login` с `burst=3` **без** `nodelay`, чтобы лишние попытки задерживались.\n4. Отклонённые запросы должны получать код `429`.',
            en: 'Add request rate limiting to the configuration:\n\n1. In the `http` context declare a zone `api` keyed by `$binary_remote_addr`, size `10m`, rate `10r/s`, and a zone `login` keyed by `$binary_remote_addr`, size `10m`, rate `5r/m`.\n2. In `location /api/` apply zone `api` with `burst=20` and `nodelay`.\n3. In `location /login` apply zone `login` with `burst=3` and **without** `nodelay`, so extra attempts are delayed.\n4. Rejected requests must get status `429`.',
          },
          difficulty: 2,
          language: 'text',
          syntax: 'nginx',
          starter:
            'http {\n    upstream backend {\n        server app:3000;\n    }\n\n    server {\n        listen 80;\n\n        location /api/ {\n            proxy_pass http://backend;\n        }\n\n        location /login {\n            proxy_pass http://backend;\n        }\n    }\n}\n',
          solution:
            'http {\n    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;\n    limit_req_zone $binary_remote_addr zone=login:10m rate=5r/m;\n    limit_req_status 429;\n\n    upstream backend {\n        server app:3000;\n    }\n\n    server {\n        listen 80;\n\n        location /api/ {\n            limit_req zone=api burst=20 nodelay;\n            proxy_pass http://backend;\n        }\n\n        location /login {\n            limit_req zone=login burst=3;\n            proxy_pass http://backend;\n        }\n    }\n}\n',
          tests: String.raw`
const config = source.replace(/#.*$/gm, '');

function block(pattern) {
  const match = config.match(pattern);
  return match ? match[1] : '';
}

function limitReq(body) {
  const match = body.match(/limit_req\s+([^;]*);/);
  return match ? match[1].trim().split(/\s+/) : [];
}

test('api zone is declared', () => {
  expect(config).toMatch(/limit_req_zone\s+\$binary_remote_addr\s+zone=api:10m\s+rate=10r\/s\s*;/);
});

test('login zone is declared', () => {
  expect(config).toMatch(/limit_req_zone\s+\$binary_remote_addr\s+zone=login:10m\s+rate=5r\/m\s*;/);
});

test('zones are declared in http, outside server', () => {
  const zoneAt = config.search(/limit_req_zone/);
  expect(zoneAt).toBeGreaterThan(config.search(/http\s*\{/));
  expect(zoneAt).toBeLessThan(config.search(/server\s*\{/));
});

test('/api/ uses zone api with burst=20 nodelay', () => {
  const params = limitReq(block(/location\s+\/api\/\s*\{([^}]*)\}/));
  expect(params).toContain('zone=api');
  expect(params).toContain('burst=20');
  expect(params).toContain('nodelay');
});

test('/login uses zone login with burst=3 and no nodelay', () => {
  const params = limitReq(block(/location\s+(?:=\s*)?\/login\s*\{([^}]*)\}/));
  expect(params).toContain('zone=login');
  expect(params).toContain('burst=3');
  expect(params).not.toContain('nodelay');
});

test('rejected requests get 429', () => {
  expect(config).toMatch(/limit_req_status\s+429\s*;/);
});
`,
          hints: [
            {
              ru: '`limit_req_zone` допустим только в `http`; `limit_req_status` можно задать в `http`, и он унаследуется всеми `location`.',
              en: '`limit_req_zone` is allowed only in `http`; `limit_req_status` can be set in `http`, and every `location` inherits it.',
            },
          ],
        },
        {
          id: 'leaky-bucket',
          title: { ru: 'Модель leaky bucket из limit_req', en: 'The limit_req leaky bucket model' },
          description: {
            ru: 'Смоделируйте алгоритм `limit_req` для одного ключа. Напишите `createLimiter({ rate, burst = 0, nodelay = false })`, где `rate` — запросов в секунду. Она возвращает функцию `hit(timeMs)`, которую вызывают с неубывающими метками времени в миллисекундах. Результат:\n\n- `{ status: \'accept\' }` — обслужить сразу;\n- `{ status: \'delay\', delayMs }` — обслужить через `delayMs` мс;\n- `{ status: \'reject\' }` — отклонить.\n\nАлгоритм: храните `excess` (сколько запросов сверх нормы накоплено) и время последнего принятого запроса. Первый вызов принимается с `excess = 0`. Для следующих: `next = max(0, excess - rate * elapsedMs / 1000 + 1)`. Если `next > burst` — `reject`, состояние не меняется. Иначе сохраните `excess = next` и время; при `next === 0` или `nodelay` верните `accept`, иначе `delay` с `delayMs = next * 1000 / rate`.\n\nnginx хранит `excess` в тысячных долях запроса, чтобы считать в целых числах; так можно сделать и здесь.',
            en: 'Model the `limit_req` algorithm for a single key. Write `createLimiter({ rate, burst = 0, nodelay = false })`, where `rate` is requests per second. It returns a function `hit(timeMs)` called with non-decreasing timestamps in milliseconds. The result is:\n\n- `{ status: \'accept\' }` to serve at once;\n- `{ status: \'delay\', delayMs }` to serve after `delayMs` ms;\n- `{ status: \'reject\' }` to reject.\n\nThe algorithm: keep `excess` (how many requests above the rate have accumulated) and the time of the last accepted request. The first call is accepted with `excess = 0`. For the following ones: `next = max(0, excess - rate * elapsedMs / 1000 + 1)`. If `next > burst`, return `reject` and leave the state unchanged. Otherwise store `excess = next` and the time; when `next === 0` or `nodelay` is set return `accept`, otherwise `delay` with `delayMs = next * 1000 / rate`.\n\nnginx keeps `excess` in thousandths of a request to compute with integers; you can do the same.',
          },
          difficulty: 3,
          language: 'javascript',
          starter: "function createLimiter({ rate, burst = 0, nodelay = false }) {\n  return function hit(timeMs) {\n    return { status: 'accept' };\n  };\n}\n",
          solution:
            "function createLimiter({ rate, burst = 0, nodelay = false }) {\n  let excess = null; // thousandths of a request\n  let last = 0;\n  return function hit(timeMs) {\n    if (excess === null) {\n      excess = 0;\n      last = timeMs;\n      return { status: 'accept' };\n    }\n    const next = Math.max(0, excess - rate * (timeMs - last) + 1000);\n    if (next > burst * 1000) return { status: 'reject' };\n    excess = next;\n    last = timeMs;\n    if (next === 0 || nodelay) return { status: 'accept' };\n    return { status: 'delay', delayMs: next / rate };\n  };\n}\n",
          tests: `
test('without burst only one request per interval passes', () => {
  const hit = createLimiter({ rate: 10 });
  expect(hit(0)).toEqual({ status: 'accept' });
  expect(hit(0)).toEqual({ status: 'reject' });
  expect(hit(50)).toEqual({ status: 'reject' });
  expect(hit(100)).toEqual({ status: 'accept' });
});

test('burst queues requests with growing delays', () => {
  const hit = createLimiter({ rate: 1, burst: 2 });
  expect(hit(0)).toEqual({ status: 'accept' });
  expect(hit(0)).toEqual({ status: 'delay', delayMs: 1000 });
  expect(hit(0)).toEqual({ status: 'delay', delayMs: 2000 });
  expect(hit(0)).toEqual({ status: 'reject' });
});

test('nodelay serves burst requests immediately', () => {
  const hit = createLimiter({ rate: 1, burst: 2, nodelay: true });
  expect(hit(0)).toEqual({ status: 'accept' });
  expect(hit(0)).toEqual({ status: 'accept' });
  expect(hit(0)).toEqual({ status: 'accept' });
  expect(hit(0)).toEqual({ status: 'reject' });
});

test('the bucket leaks at the configured rate', () => {
  const hit = createLimiter({ rate: 2, burst: 2, nodelay: true });
  hit(0);
  hit(0);
  hit(0);
  expect(hit(0)).toEqual({ status: 'reject' });
  expect(hit(500)).toEqual({ status: 'accept' });
  expect(hit(500)).toEqual({ status: 'reject' });
  expect(hit(1500)).toEqual({ status: 'accept' });
  expect(hit(1500)).toEqual({ status: 'accept' });
});

test('excess never goes below zero after idle time', () => {
  const hit = createLimiter({ rate: 1 });
  expect(hit(0)).toEqual({ status: 'accept' });
  expect(hit(10000)).toEqual({ status: 'accept' });
  expect(hit(10000)).toEqual({ status: 'reject' });
});

test('a rejected request does not change the state', () => {
  const hit = createLimiter({ rate: 10, burst: 1 });
  expect(hit(0)).toEqual({ status: 'accept' });
  expect(hit(0)).toEqual({ status: 'delay', delayMs: 100 });
  expect(hit(0)).toEqual({ status: 'reject' });
  expect(hit(0)).toEqual({ status: 'reject' });
  expect(hit(100)).toEqual({ status: 'delay', delayMs: 100 });
});

test('limiters are independent', () => {
  const a = createLimiter({ rate: 1 });
  const b = createLimiter({ rate: 1 });
  expect(a(0)).toEqual({ status: 'accept' });
  expect(b(0)).toEqual({ status: 'accept' });
});
`,
          hints: [
            {
              ru: 'Отдельно обработайте первый вызов, а `excess` храните в тысячных: тогда «протекание» за `elapsedMs` равно ровно `rate * elapsedMs`.',
              en: 'Handle the first call separately and keep `excess` in thousandths: then the leak over `elapsedMs` is exactly `rate * elapsedMs`.',
            },
          ],
        },
      ],
    },
    {
      id: 'frontend-in-docker',
      title: { ru: 'Фронтенд в Docker с nginx', en: 'A frontend in Docker with nginx' },
      summary: {
        ru: 'Многостадийный образ для SPA, конфигурация nginx, заголовки кэширования, конфигурация при запуске, запуск без root и healthcheck.',
        en: 'A multi-stage image for an SPA, the nginx config, caching headers, startup configuration, running without root and a healthcheck.',
      },
      sources: [
        { title: 'Docker Hub — nginx official image (templates, entrypoint scripts)', url: 'https://hub.docker.com/_/nginx' },
        { title: 'Docker Docs — Multi-stage builds', url: 'https://docs.docker.com/build/building/multi-stage/' },
        { title: 'nginx — try_files', url: 'https://nginx.org/en/docs/http/ngx_http_core_module.html#try_files' },
        { title: 'MDN — Cache-Control', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cache-Control' },
        { title: 'GitHub — nginxinc/docker-nginx-unprivileged', url: 'https://github.com/nginxinc/docker-nginx-unprivileged' },
      ],
      quiz: [
        {
          id: 'final-image',
          kind: 'single',
          prompt: {
            ru: 'Что попадает в итоговый образ при многостадийной сборке `FROM node AS build` → `FROM nginx` с `COPY --from=build /app/dist /usr/share/nginx/html`?',
            en: 'What ends up in the final image of a multi-stage build `FROM node AS build` → `FROM nginx` with `COPY --from=build /app/dist /usr/share/nginx/html`?',
          },
          options: [
            { id: 'a', text: { ru: 'Базовый образ nginx и содержимое `dist`', en: 'The nginx base image and the contents of `dist`' } },
            { id: 'b', text: { ru: 'Всё из обеих стадий, включая `node_modules`', en: 'Everything from both stages, `node_modules` included' } },
            { id: 'c', text: { ru: 'Node.js и собранные файлы', en: 'Node.js and the built files' } },
            { id: 'd', text: { ru: 'Только `dist`, без nginx', en: 'Only `dist`, without nginx' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Итоговый образ строится от последнего `FROM`. Из стадии `build` в него переносится только то, что явно скопировано через `COPY --from`. Node, исходники и `node_modules` остаются в промежуточной стадии.',
            en: 'The final image is built from the last `FROM`. Only what is explicitly copied with `COPY --from` moves over from the `build` stage. Node, the sources and `node_modules` stay in the intermediate stage.',
          },
          difficulty: 1,
        },
        {
          id: 'cache-headers',
          kind: 'single',
          prompt: {
            ru: 'Как правильно настроить кэширование для SPA с бандлами вида `app.3f9a1c.js`?',
            en: 'How should caching be configured for an SPA with bundles named like `app.3f9a1c.js`?',
          },
          options: [
            { id: 'a', text: { ru: 'Бандлы — `max-age=31536000, immutable`, `index.html` — `no-cache`', en: 'Bundles get `max-age=31536000, immutable`, `index.html` gets `no-cache`' } },
            { id: 'b', text: { ru: 'Всё — `max-age=31536000`', en: 'Everything gets `max-age=31536000`' } },
            { id: 'c', text: { ru: 'Всё — `no-store`', en: 'Everything gets `no-store`' } },
            { id: 'd', text: { ru: 'Бандлы — `no-cache`, `index.html` — `max-age=31536000`', en: 'Bundles get `no-cache`, `index.html` gets `max-age=31536000`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Хэш в имени меняется вместе с содержимым, поэтому бандл можно кэшировать навсегда. `index.html` ссылается на актуальные имена и должен перепроверяться при каждом заходе. Долгий кэш `index.html` оставит пользователей со старой версией после деплоя, а `no-store` для всего лишает смысла хэши.',
            en: 'The hash in the name changes with the content, so a bundle can be cached forever. `index.html` references the current names and must be revalidated on every visit. A long cache on `index.html` leaves users on the old version after a deploy, and `no-store` everywhere makes the hashes pointless.',
          },
          difficulty: 1,
        },
        {
          id: 'envsubst-host',
          kind: 'single',
          prompt: {
            ru: 'В шаблоне `/etc/nginx/templates/default.conf.template` есть `proxy_pass ${API_UPSTREAM};` и `proxy_set_header Host $host;`. Контейнер запущен с `-e API_UPSTREAM=http://api:8080`. Что окажется в итоговом конфиге?',
            en: 'The template `/etc/nginx/templates/default.conf.template` contains `proxy_pass ${API_UPSTREAM};` and `proxy_set_header Host $host;`. The container runs with `-e API_UPSTREAM=http://api:8080`. What ends up in the generated config?',
          },
          options: [
            { id: 'a', text: { ru: '`proxy_pass http://api:8080;` и `proxy_set_header Host $host;`', en: '`proxy_pass http://api:8080;` and `proxy_set_header Host $host;`' } },
            { id: 'b', text: { ru: '`proxy_pass http://api:8080;` и `proxy_set_header Host ;`', en: '`proxy_pass http://api:8080;` and `proxy_set_header Host ;`' } },
            { id: 'c', text: { ru: '`proxy_pass ${API_UPSTREAM};` и `proxy_set_header Host $host;`', en: '`proxy_pass ${API_UPSTREAM};` and `proxy_set_header Host $host;`' } },
            { id: 'd', text: { ru: 'nginx не запустится: шаблоны не поддерживаются', en: 'nginx fails to start: templates are not supported' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Скрипт официального образа вызывает `envsubst` только для переменных, определённых в окружении. `API_UPSTREAM` задана и подставляется, а переменной окружения `host` нет, поэтому `$host` остаётся для nginx. Голый `envsubst` без списка переменных заменил бы `$host` на пустую строку.',
            en: 'The official image script runs `envsubst` only for variables defined in the environment. `API_UPSTREAM` is set and substituted, while there is no `host` environment variable, so `$host` stays for nginx. A bare `envsubst` without a variable list would replace `$host` with an empty string.',
          },
          difficulty: 2,
        },
        {
          id: 'assets-404',
          kind: 'single',
          prompt: {
            ru: 'Зачем для `location /assets/` писать `try_files $uri =404;`, если в `location /` уже есть `try_files $uri $uri/ /index.html;`?',
            en: 'Why write `try_files $uri =404;` for `location /assets/` when `location /` already has `try_files $uri $uri/ /index.html;`?',
          },
          options: [
            { id: 'a', text: { ru: 'Чтобы отсутствующий бандл вернул 404, а не `index.html` с кодом 200', en: 'So a missing bundle returns 404 rather than `index.html` with status 200' } },
            { id: 'b', text: { ru: 'Без этого nginx не найдёт существующие файлы в `/assets/`', en: 'Without it nginx cannot find existing files in `/assets/`' } },
            { id: 'c', text: { ru: 'Это включает сжатие для ассетов', en: 'It enables compression for assets' } },
            { id: 'd', text: { ru: 'Это обязательный синтаксис для префиксных `location`', en: 'It is required syntax for prefix `location` blocks' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Fallback на `index.html` нужен только для маршрутов клиентского роутера. Для запроса старого бандла он вернёт HTML с кодом 200, и браузер упадёт с ошибкой разбора JS, а CDN ещё и закэширует этот ответ. Существующие файлы nginx находит и без `try_files`.',
            en: 'The `index.html` fallback is only for client-router routes. For a request to an old bundle it returns HTML with status 200, the browser fails with a JS parse error, and a CDN may even cache that response. nginx finds existing files without `try_files` anyway.',
          },
          difficulty: 2,
        },
        {
          id: 'runtime-config',
          kind: 'multiple',
          prompt: {
            ru: 'Как передать адрес API в уже собранный образ фронтенда без пересборки?',
            en: 'How do you pass the API address to an already built frontend image without rebuilding it?',
          },
          options: [
            { id: 'a', text: { ru: 'Шаблон в `/etc/nginx/templates/` и переменная окружения при `docker run`', en: 'A template in `/etc/nginx/templates/` plus an environment variable at `docker run`' } },
            { id: 'b', text: { ru: 'Скрипт в `/docker-entrypoint.d/`, генерирующий `env.js`, который подключает `index.html`', en: 'A script in `/docker-entrypoint.d/` that generates an `env.js` loaded by `index.html`' } },
            { id: 'c', text: { ru: '`ARG API_URL` в Dockerfile', en: '`ARG API_URL` in the Dockerfile' } },
            { id: 'd', text: { ru: 'Положить приватный API-ключ в `env.js` вместе с адресом', en: 'Put the private API key into `env.js` along with the address' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Шаблоны и entrypoint-скрипты выполняются при старте контейнера, поэтому один образ работает в любом окружении. `ARG` доступен только во время сборки и требует новой сборки. Всё, что отдаётся в браузер, публично, поэтому приватный ключ в `env.js` — утечка.',
            en: 'Templates and entrypoint scripts run at container start, so one image works in any environment. `ARG` exists only at build time and needs a rebuild. Everything served to the browser is public, so a private key in `env.js` is a leak.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'frontend-dockerfile',
          title: { ru: 'Многостадийный Dockerfile для SPA', en: 'Multi-stage Dockerfile for an SPA' },
          description: {
            ru: 'Сейчас образ содержит Node, исходники и `node_modules` и отдаёт файлы через `npx serve`. Перепишите Dockerfile:\n\n1. Стадия сборки `FROM node:22-alpine AS build`, `WORKDIR /app`.\n2. Сначала скопируйте `package.json` и `package-lock.json` и выполните `npm ci`, затем скопируйте остальное (`COPY . .`) и выполните `npm run build`.\n3. Итоговая стадия на образе `nginx` (любой тег).\n4. Скопируйте `nginx.conf` в `/etc/nginx/conf.d/default.conf` и `COPY --from=build /app/dist /usr/share/nginx/html`.\n5. `EXPOSE 80` и `HEALTHCHECK` с командой проверки.\n\n`npm install` и `npx serve` в результате быть не должно.',
            en: 'The image now contains Node, the sources and `node_modules` and serves files with `npx serve`. Rewrite the Dockerfile:\n\n1. A build stage `FROM node:22-alpine AS build` with `WORKDIR /app`.\n2. Copy `package.json` and `package-lock.json` first and run `npm ci`, then copy the rest (`COPY . .`) and run `npm run build`.\n3. A final stage on the `nginx` image (any tag).\n4. Copy `nginx.conf` to `/etc/nginx/conf.d/default.conf` and `COPY --from=build /app/dist /usr/share/nginx/html`.\n5. `EXPOSE 80` and a `HEALTHCHECK` with a check command.\n\nThe result must not contain `npm install` or `npx serve`.',
          },
          difficulty: 2,
          language: 'text',
          syntax: 'dockerfile',
          starter:
            'FROM node:22-alpine\nWORKDIR /app\nCOPY . .\nRUN npm install\nRUN npm run build\nEXPOSE 3000\nCMD ["npx", "serve", "-s", "dist"]\n',
          solution:
            'FROM node:22-alpine AS build\nWORKDIR /app\nCOPY package.json package-lock.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM nginx:1.27-alpine\nCOPY nginx.conf /etc/nginx/conf.d/default.conf\nCOPY --from=build /app/dist /usr/share/nginx/html\nEXPOSE 80\nHEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/ || exit 1\n',
          tests: String.raw`
const lines = source
  .split('\n')
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith('#'));
const fromLines = lines.filter((line) => /^FROM\s/i.test(line));
const indexOf = (pattern) => lines.findIndex((line) => pattern.test(line));

test('build stage is named build on node', () => {
  expect(fromLines.length).toBeGreaterThanOrEqual(2);
  expect(fromLines[0]).toMatch(/^FROM\s+node:\S+\s+AS\s+build$/i);
});

test('final stage is nginx', () => {
  expect(fromLines[fromLines.length - 1]).toMatch(/^FROM\s+nginx(:\S+)?$/i);
});

test('manifests are copied and npm ci runs before the sources are copied', () => {
  const manifests = indexOf(/^COPY\s+.*package-lock\.json/i);
  const install = indexOf(/^RUN\s+npm\s+ci\b/i);
  const sources = indexOf(/^COPY\s+\.\s+\S+$/i);
  expect(manifests).toBeGreaterThanOrEqual(0);
  expect(lines[manifests]).toMatch(/package(\*)?\.json/);
  expect(install).toBeGreaterThan(manifests);
  expect(sources).toBeGreaterThan(install);
  expect(indexOf(/^RUN\s+npm\s+run\s+build/i)).toBeGreaterThan(sources);
});

test('the final stage copies dist and the nginx config', () => {
  const finalStart = indexOf(/^FROM\s+nginx/i);
  const finalLines = lines.slice(finalStart);
  expect(finalLines.some((line) => /^COPY\s+--from=build\s+\/app\/dist\/?\s+\/usr\/share\/nginx\/html\/?$/i.test(line))).toBe(true);
  expect(finalLines.some((line) => /^COPY\s+nginx\.conf\s+\/etc\/nginx\/conf\.d\/default\.conf$/i.test(line))).toBe(true);
});

test('exposes 80 and has a healthcheck', () => {
  expect(indexOf(/^EXPOSE\s+80$/i)).toBeGreaterThanOrEqual(0);
  expect(indexOf(/^HEALTHCHECK\s+.*CMD\s+\S+/i)).toBeGreaterThanOrEqual(0);
});

test('no npm install and no npx serve', () => {
  expect(source).not.toMatch(/npm\s+install/);
  expect(source).not.toMatch(/npx[",\s]+serve/);
});
`,
          hints: [
            {
              ru: 'Официальный образ nginx уже содержит `CMD`, запускающий nginx на переднем плане, поэтому свой `CMD` в итоговой стадии не нужен.',
              en: 'The official nginx image already has a `CMD` that runs nginx in the foreground, so the final stage needs no `CMD` of its own.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'hsts-on-429',
      kind: 'single',
      prompt: {
        ru: 'В `server` задан `add_header Strict-Transport-Security "max-age=31536000";` без `always`, а в `http` — `limit_req_status 429;`. Будет ли заголовок HSTS в ответе на отклонённый лимитом запрос?',
        en: '`server` has `add_header Strict-Transport-Security "max-age=31536000";` without `always`, and `http` has `limit_req_status 429;`. Does a request rejected by the limit get the HSTS header?',
      },
      options: [
        { id: 'a', text: { ru: 'Да, `add_header` действует на все ответы', en: 'Yes, `add_header` applies to every response' } },
        { id: 'b', text: { ru: 'Нет: без `always` заголовок добавляется только к успешным ответам и редиректам', en: 'No: without `always` the header is added only to successful responses and redirects' } },
        { id: 'c', text: { ru: 'Да, но только по HTTP/2', en: 'Yes, but only over HTTP/2' } },
        { id: 'd', text: { ru: 'Нет, потому что `limit_req` отключает все заголовки', en: 'No, because `limit_req` disables all headers' } },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Без `always` `add_header` срабатывает для кодов 200, 201, 204, 206, 301, 302, 303, 304, 307 и 308. Ответ 429 в этот список не входит, поэтому заголовок пропадёт. `limit_req` сам заголовки не отключает, а версия HTTP на это правило не влияет.',
        en: 'Without `always`, `add_header` fires for codes 200, 201, 204, 206, 301, 302, 303, 304, 307 and 308. A 429 response is not on that list, so the header is missing. `limit_req` does not disable headers itself, and the HTTP version does not affect this rule.',
      },
      difficulty: 3,
    },
    {
      id: 'edge-vs-container',
      kind: 'single',
      prompt: {
        ru: 'Контейнер фронтенда на `nginx-unprivileged` слушает 8080 во внутренней сети, а перед ним стоит пограничный nginx с сертификатом. Где настраивать `http2`, `ssl_*` и HSTS?',
        en: 'A frontend container on `nginx-unprivileged` listens on 8080 in the internal network, behind an edge nginx that holds the certificate. Where do you configure `http2`, `ssl_*` and HSTS?',
      },
      options: [
        { id: 'a', text: { ru: 'На пограничном nginx, который завершает TLS', en: 'On the edge nginx that terminates TLS' } },
        { id: 'b', text: { ru: 'В контейнере фронтенда', en: 'In the frontend container' } },
        { id: 'c', text: { ru: 'На обоих одинаково', en: 'On both identically' } },
        { id: 'd', text: { ru: 'Нигде: внутренняя сеть уже защищена', en: 'Nowhere: the internal network is already safe' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Браузер общается только с узлом, который завершает TLS: там согласуются протокол и ALPN, и оттуда приходит HSTS. Контейнер получает обычный HTTP от пограничного nginx, поэтому TLS-директивы в нём ничего не дают браузеру. Пограничный узел при этом остаётся обязательным.',
        en: 'The browser talks only to the node that terminates TLS: that is where the protocol and ALPN are negotiated and where HSTS comes from. The container receives plain HTTP from the edge nginx, so TLS directives there give the browser nothing. The edge node remains mandatory.',
      },
      difficulty: 2,
    },
    {
      id: 'spa-rate-limit',
      kind: 'multiple',
      prompt: {
        ru: 'В `server` фронтенда добавили `limit_req zone=perip;` с `rate=5r/s` без `burst`. При первом заходе SPA загружает `index.html` и 30 бандлов и картинок. Какие утверждения верны?',
        en: 'The frontend `server` got `limit_req zone=perip;` with `rate=5r/s` and no `burst`. On a first visit the SPA loads `index.html` plus 30 bundles and images. Which statements are true?',
      },
      options: [
        { id: 'a', text: { ru: 'Большая часть запросов за ассетами будет отклонена', en: 'Most asset requests will be rejected' } },
        { id: 'b', text: { ru: 'HTTP/2 мультиплексирует запросы, поэтому они считаются как один', en: 'HTTP/2 multiplexes the requests, so they count as one' } },
        { id: 'c', text: { ru: 'Лимит нужно перенести в `location /api/` или добавить `burst` с `nodelay`', en: 'The limit should move to `location /api/` or get a `burst` with `nodelay`' } },
        { id: 'd', text: { ru: 'Кэш браузера защищает от проблемы при первом заходе', en: 'The browser cache prevents the problem on a first visit' } },
      ],
      correct: ['a', 'c'],
      explanation: {
        ru: '`limit_req` считает запросы, а не соединения, поэтому мультиплексирование HTTP/2 ничего не меняет. Без `burst` пропускается один запрос в 200 мс, и почти все ассеты получат ошибку. При первом заходе кэша ещё нет. Лимит уместен на API и логине, а для страниц — с `burst` и `nodelay`.',
        en: '`limit_req` counts requests, not connections, so HTTP/2 multiplexing changes nothing. Without `burst` one request per 200 ms passes, and almost every asset fails. On a first visit there is no cache yet. The limit belongs on the API and login, and for pages only with `burst` and `nodelay`.',
      },
      difficulty: 2,
    },
    {
      id: 'unexpected-token',
      kind: 'single',
      prompt: {
        ru: 'После деплоя часть пользователей видит белый экран и в консоли `Uncaught SyntaxError: Unexpected token \'<\'`. В конфиге `location / { try_files $uri $uri/ /index.html; }`, и `index.html` отдаётся с `Cache-Control: max-age=86400`. Что произошло?',
        en: "After a deploy some users see a blank page and `Uncaught SyntaxError: Unexpected token '<'` in the console. The config has `location / { try_files $uri $uri/ /index.html; }`, and `index.html` is served with `Cache-Control: max-age=86400`. What happened?",
      },
      options: [
        {
          id: 'a',
          text: {
            ru: 'Закэшированный старый `index.html` ссылается на удалённый бандл, а `try_files` отдаёт вместо него HTML',
            en: 'A cached old `index.html` references a removed bundle, and `try_files` serves HTML in its place',
          },
        },
        { id: 'b', text: { ru: 'nginx не поддерживает HTTP/2 для JS-файлов', en: 'nginx does not support HTTP/2 for JS files' } },
        { id: 'c', text: { ru: 'Сломался gzip', en: 'gzip broke' } },
        { id: 'd', text: { ru: 'Бандлы кэшируются как `immutable`', en: 'Bundles are cached as `immutable`' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Браузер берёт `index.html` из кэша и запрашивает бандл прошлой сборки. Файла уже нет, и `try_files` возвращает `index.html` с кодом 200; браузер пытается выполнить HTML как JS и спотыкается о `<`. Лечится `no-cache` для `index.html` и `try_files $uri =404` для ассетов. `immutable` для хэшированных бандлов безопасен.',
        en: 'The browser takes `index.html` from cache and requests a bundle from the previous build. The file is gone, and `try_files` returns `index.html` with status 200; the browser tries to run HTML as JS and trips over `<`. The fix is `no-cache` for `index.html` and `try_files $uri =404` for assets. `immutable` on hashed bundles is safe.',
      },
      difficulty: 3,
    },
  ],
};
