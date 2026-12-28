import type { SectionDef } from '../../../types';

export const nginxProxy: SectionDef = {
  id: 'nginx-proxy',
  title: { ru: 'Nginx как прокси', en: 'Nginx as a proxy' },
  summary: {
    ru: 'Обратное проксирование и заголовки, балансировка через upstream, WebSocket, сжатие и кэш проксирования.',
    en: 'Reverse proxying and headers, load balancing with upstream, WebSocket, compression and the proxy cache.',
  },
  articles: [
    {
      id: 'reverse-proxy',
      title: { ru: 'Обратный прокси', en: 'Reverse proxy' },
      summary: {
        ru: 'proxy_pass с URI и без, заголовки Host и X-Forwarded-*, буферизация, таймауты и версия HTTP.',
        en: 'proxy_pass with and without a URI, Host and X-Forwarded-* headers, buffering, timeouts and HTTP version.',
      },
      sources: [
        { title: 'nginx — ngx_http_proxy_module', url: 'https://nginx.org/en/docs/http/ngx_http_proxy_module.html' },
        { title: 'nginx — proxy_pass', url: 'https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_pass' },
        { title: 'nginx — ngx_http_realip_module', url: 'https://nginx.org/en/docs/http/ngx_http_realip_module.html' },
      ],
      quiz: [
        {
          id: 'trailing-slash',
          kind: 'single',
          prompt: {
            ru: 'Какой URI получит бэкенд на запрос `/api/users?page=2`?\n\n```nginx\nlocation /api/ {\n    proxy_pass http://app:3000/;\n}\n```',
            en: 'Which URI does the backend receive for `/api/users?page=2`?\n\n```nginx\nlocation /api/ {\n    proxy_pass http://app:3000/;\n}\n```',
          },
          options: [
            { id: 'a', text: '`/api/users?page=2`' },
            { id: 'b', text: '`/users?page=2`' },
            { id: 'c', text: '`//users?page=2`' },
            { id: 'd', text: '`/users`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'У `proxy_pass` есть URI-часть `/`, поэтому совпавший префикс `/api/` заменяется на `/`. Строка запроса сохраняется. Без слэша в `proxy_pass` бэкенд получил бы `/api/users?page=2`.',
            en: '`proxy_pass` has the URI part `/`, so the matched prefix `/api/` is replaced with `/`. The query string is kept. Without the slash in `proxy_pass` the backend would get `/api/users?page=2`.',
          },
          difficulty: 2,
        },
        {
          id: 'default-host',
          kind: 'single',
          prompt: {
            ru: 'Клиент запросил `https://shop.example.com/`, конфигурация — только `proxy_pass http://app:3000;`. Какой `Host` увидит бэкенд?',
            en: 'A client requested `https://shop.example.com/` and the configuration is just `proxy_pass http://app:3000;`. Which `Host` does the backend see?',
          },
          options: [
            { id: 'a', text: '`shop.example.com`' },
            { id: 'b', text: '`app:3000`' },
            { id: 'c', text: '`localhost`' },
            { id: 'd', text: { ru: 'Заголовка `Host` не будет', en: 'No `Host` header at all' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'По умолчанию nginx подставляет `Host: $proxy_host` — имя и порт из `proxy_pass`. Чтобы передать исходное имя, нужен `proxy_set_header Host $host;`.',
            en: 'By default nginx sends `Host: $proxy_host`, the name and port from `proxy_pass`. To pass the original name you need `proxy_set_header Host $host;`.',
          },
          difficulty: 1,
        },
        {
          id: 'client-identity',
          kind: 'multiple',
          prompt: {
            ru: 'Какие директивы помогут приложению узнать IP клиента и то, что запрос пришёл по HTTPS?',
            en: 'Which directives help the application learn the client IP and that the request came over HTTPS?',
          },
          options: [
            { id: 'a', text: '`proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;`' },
            { id: 'b', text: '`proxy_set_header X-Forwarded-Proto $scheme;`' },
            { id: 'c', text: '`proxy_set_header X-Real-IP $remote_addr;`' },
            { id: 'd', text: '`proxy_http_version 1.1;`' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: '`X-Forwarded-For` и `X-Real-IP` передают адрес клиента, `X-Forwarded-Proto` — схему. `proxy_http_version` влияет на протокол между nginx и бэкендом, а не на данные о клиенте.',
            en: '`X-Forwarded-For` and `X-Real-IP` carry the client address, and `X-Forwarded-Proto` carries the scheme. `proxy_http_version` affects the protocol between nginx and the backend, not client information.',
          },
          difficulty: 1,
        },
        {
          id: 'slow-report',
          kind: 'single',
          prompt: {
            ru: 'Бэкенд строит отчёт 90 секунд и всё это время ничего не отправляет. Таймауты по умолчанию. Что получит клиент?',
            en: 'The backend builds a report for 90 seconds and sends nothing during that time. Timeouts are default. What does the client get?',
          },
          options: [
            { id: 'a', text: '`502 Bad Gateway`' },
            { id: 'b', text: '`504 Gateway Timeout`' },
            { id: 'c', text: { ru: 'Отчёт через 90 секунд', en: 'The report after 90 seconds' } },
            { id: 'd', text: '`408 Request Timeout`' },
          ],
          correct: ['b'],
          explanation: {
            ru: '`proxy_read_timeout` по умолчанию 60 секунд между двумя чтениями. Он истекает, и nginx отвечает 504. 502 бывает, когда бэкенд отказал в соединении или сбросил его, а 408 — когда медлит клиент.',
            en: '`proxy_read_timeout` defaults to 60 seconds between two reads. It expires and nginx answers 504. A 502 happens when the backend refuses or resets the connection, and 408 when the client is slow.',
          },
          difficulty: 2,
        },
        {
          id: 'buffering',
          kind: 'multiple',
          prompt: {
            ru: 'Что верно про `proxy_buffering on` (значение по умолчанию)?',
            en: 'What is true about `proxy_buffering on` (the default)?',
          },
          options: [
            { id: 'a', text: { ru: 'Бэкенд освобождается быстро, даже если клиент медленный', en: 'The backend is freed quickly even when the client is slow' } },
            { id: 'b', text: { ru: 'Для Server-Sent Events буферизацию нужно отключить', en: 'Buffering has to be disabled for Server-Sent Events' } },
            { id: 'c', text: { ru: 'Приложение может отключить её для ответа заголовком `X-Accel-Buffering: no`', en: 'The application can disable it for a response with the `X-Accel-Buffering: no` header' } },
            { id: 'd', text: { ru: 'Она ускоряет доставку каждого события потокового ответа', en: 'It speeds up delivery of each event in a streaming response' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Nginx читает ответ в буферы и отдаёт клиенту в его темпе, освобождая бэкенд. Для потоков это вредно: события задерживаются в буфере, поэтому для SSE буферизацию отключают в конфигурации или заголовком ответа.',
            en: 'Nginx reads the response into buffers and sends it at the client’s pace, freeing the backend. For streams this hurts: events are held in the buffer, so for SSE buffering is disabled in the config or with a response header.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'upstream-load-balancing',
      title: { ru: 'Upstream и балансировка', en: 'Upstream and load balancing' },
      summary: {
        ru: 'Группы серверов, методы балансировки, веса, пассивные проверки, backup и keepalive к бэкендам.',
        en: 'Server groups, balancing methods, weights, passive health checks, backup servers and keepalive to upstreams.',
      },
      sources: [
        { title: 'nginx — Using nginx as HTTP load balancer', url: 'https://nginx.org/en/docs/http/load_balancing.html' },
        { title: 'nginx — ngx_http_upstream_module', url: 'https://nginx.org/en/docs/http/ngx_http_upstream_module.html' },
        { title: 'nginx — proxy_next_upstream', url: 'https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_next_upstream' },
      ],
      quiz: [
        {
          id: 'smooth-sequence',
          kind: 'single',
          prompt: {
            ru: 'В каком порядке nginx распределит 7 запросов?\n\n```nginx\nupstream backend {\n    server a weight=5;\n    server b;\n    server c;\n}\n```',
            en: 'In what order does nginx distribute 7 requests?\n\n```nginx\nupstream backend {\n    server a weight=5;\n    server b;\n    server c;\n}\n```',
          },
          options: [
            { id: 'a', text: '`a a a a a b c`' },
            { id: 'b', text: '`a a b a c a a`' },
            { id: 'c', text: '`a b c a a a a`' },
            { id: 'd', text: '`a b a c a a a`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Плавный взвешенный round-robin на каждом шаге добавляет к текущим весам их веса, выбирает максимум и вычитает из него сумму 7. Для 5, 1, 1 получается `a a b a c a a`: доли те же, но тяжёлый сервер не получает пять запросов подряд.',
            en: 'Smooth weighted round-robin adds each weight to its current weight on every step, picks the maximum and subtracts the total of 7 from it. For 5, 1, 1 that gives `a a b a c a a`: the same shares, but the heavy server does not get five requests in a row.',
          },
          difficulty: 3,
        },
        {
          id: 'least-conn-when',
          kind: 'single',
          prompt: {
            ru: 'Когда `least_conn` заметно лучше round-robin?',
            en: 'When is `least_conn` noticeably better than round-robin?',
          },
          options: [
            { id: 'a', text: { ru: 'Когда запросы сильно различаются по длительности', en: 'When requests vary a lot in duration' } },
            { id: 'b', text: { ru: 'Когда нужно привязать клиента к серверу', en: 'When a client must stick to one server' } },
            { id: 'c', text: { ru: 'Когда все запросы одинаково быстрые', en: 'When all requests are equally fast' } },
            { id: 'd', text: { ru: 'Когда в группе один сервер', en: 'When the group has a single server' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Round-robin считает запросы, а не нагрузку: сервер с несколькими долгими запросами продолжит получать новые. `least_conn` смотрит на активные соединения. Привязку даёт `ip_hash` или `hash`, а не `least_conn`.',
            en: 'Round-robin counts requests, not load: a server busy with several long requests keeps getting new ones. `least_conn` looks at active connections. Stickiness comes from `ip_hash` or `hash`, not `least_conn`.',
          },
          difficulty: 1,
        },
        {
          id: 'keepalive-upstream',
          kind: 'multiple',
          prompt: {
            ru: 'Что нужно, чтобы nginx переиспользовал соединения к бэкендам группы `backend`?',
            en: 'What is needed for nginx to reuse connections to the servers of the `backend` group?',
          },
          options: [
            { id: 'a', text: { ru: '`keepalive 32;` внутри `upstream backend`', en: '`keepalive 32;` inside `upstream backend`' } },
            { id: 'b', text: '`proxy_http_version 1.1;`' },
            { id: 'c', text: '`proxy_set_header Connection "";`' },
            { id: 'd', text: { ru: '`keepalive_timeout 65;` в `server`', en: '`keepalive_timeout 65;` in `server`' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Нужен кэш соединений в upstream, HTTP/1.1 и пустой `Connection`, иначе nginx отправит `Connection: close`. `keepalive_timeout` управляет keepalive-соединениями с клиентами, а не с бэкендами.',
            en: 'You need the connection cache in the upstream, HTTP/1.1 and an empty `Connection`, otherwise nginx sends `Connection: close`. `keepalive_timeout` controls keepalive connections with clients, not with backends.',
          },
          difficulty: 2,
        },
        {
          id: 'max-fails-default',
          kind: 'single',
          prompt: {
            ru: 'У сервера в `upstream` нет параметров. Запрос к нему завершился ошибкой соединения. Что дальше?',
            en: 'A server in an `upstream` has no parameters. A request to it failed with a connection error. What happens next?',
          },
          options: [
            { id: 'a', text: { ru: 'Сервер считается недоступным 10 секунд, запрос уходит на следующий сервер', en: 'The server is considered unavailable for 10 seconds and the request goes to the next server' } },
            { id: 'b', text: { ru: 'Ничего: nginx ждёт трёх ошибок подряд', en: 'Nothing: nginx waits for three errors in a row' } },
            { id: 'c', text: { ru: 'Сервер исключается до перезагрузки nginx', en: 'The server is excluded until nginx is reloaded' } },
            { id: 'd', text: { ru: 'Nginx запускает активную проверку `health_check`', en: 'Nginx starts an active `health_check` probe' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'По умолчанию `max_fails=1` и `fail_timeout=10s`: одна неудача выводит сервер из работы на 10 секунд, а `proxy_next_upstream error timeout` передаёт запрос следующему. Активные проверки есть только в NGINX Plus.',
            en: 'By default `max_fails=1` and `fail_timeout=10s`: one failure takes the server out for 10 seconds, and `proxy_next_upstream error timeout` passes the request to the next one. Active checks exist only in NGINX Plus.',
          },
          difficulty: 2,
        },
        {
          id: 'next-upstream',
          kind: 'multiple',
          prompt: {
            ru: 'Что верно про повтор запроса на другом сервере группы при настройках по умолчанию?',
            en: 'What is true about retrying a request on another server of the group with default settings?',
          },
          options: [
            { id: 'a', text: { ru: 'Повтор происходит при ошибке соединения или таймауте', en: 'A retry happens on a connection error or a timeout' } },
            { id: 'b', text: { ru: 'Ответ 500 от бэкенда не повторяется', en: 'A 500 response from the backend is not retried' } },
            { id: 'c', text: { ru: 'Уже отправленный POST не передаётся следующему серверу', en: 'A POST that was already sent is not passed to the next server' } },
            { id: 'd', text: { ru: 'Любой ответ 5xx повторяется на всех серверах по очереди', en: 'Any 5xx response is retried on every server in turn' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: '`proxy_next_upstream` по умолчанию `error timeout`; статусы вроде `http_502` нужно добавлять явно. Неидемпотентные запросы не повторяются без `non_idempotent`, чтобы операция не выполнилась дважды.',
            en: '`proxy_next_upstream` defaults to `error timeout`; statuses such as `http_502` have to be added explicitly. Non-idempotent requests are not retried without `non_idempotent`, so an operation is not executed twice.',
          },
          difficulty: 3,
        },
      ],
      tasks: [
        {
          id: 'smooth-balancer',
          title: { ru: 'Плавный взвешенный round-robin', en: 'Smooth weighted round-robin' },
          description: {
            ru: 'Реализуйте `createBalancer(servers)` — балансировщик, который выбирает серверы так же, как nginx по умолчанию.\n\n`servers` — массив `{ name, weight?, down? }`; `weight` по умолчанию 1, серверы с `down: true` не выбираются никогда. Функция возвращает объект с методом `next()`, который возвращает `name` следующего сервера.\n\nАлгоритм: у каждого сервера есть текущий вес, изначально 0. При каждом вызове `next()` к текущему весу каждого доступного сервера прибавляется его `weight`; выбирается сервер с наибольшим текущим весом (при равенстве — первый в массиве); из его текущего веса вычитается сумма весов всех доступных серверов.\n\nДля весов `a=5, b=1, c=1` первые семь вызовов дают `a a b a c a a`.',
            en: 'Implement `createBalancer(servers)` — a balancer that picks servers the same way nginx does by default.\n\n`servers` is an array of `{ name, weight?, down? }`; `weight` defaults to 1, and servers with `down: true` are never chosen. The function returns an object with a `next()` method that returns the `name` of the next server.\n\nAlgorithm: each server has a current weight, initially 0. On every `next()` call, each available server’s `weight` is added to its current weight; the server with the largest current weight is chosen (on a tie, the first in the array); the total weight of all available servers is subtracted from its current weight.\n\nFor weights `a=5, b=1, c=1` the first seven calls give `a a b a c a a`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function createBalancer(servers) {\n  let index = 0;\n  return {\n    next() {\n      const server = servers[index % servers.length];\n      index += 1;\n      return server.name;\n    },\n  };\n}\n',
          solution: `function createBalancer(servers) {
  const peers = servers
    .filter((server) => !server.down)
    .map((server) => ({ name: server.name, weight: server.weight ?? 1, current: 0 }));
  const total = peers.reduce((sum, peer) => sum + peer.weight, 0);

  return {
    next() {
      let best = null;
      for (const peer of peers) {
        peer.current += peer.weight;
        if (!best || peer.current > best.current) best = peer;
      }
      best.current -= total;
      return best.name;
    },
  };
}
`,
          tests: String.raw`
const take = (balancer, count) => Array.from({ length: count }, () => balancer.next());

test('weights 5, 1, 1 give the nginx sequence', () => {
  const balancer = createBalancer([{ name: 'a', weight: 5 }, { name: 'b', weight: 1 }, { name: 'c', weight: 1 }]);
  expect(take(balancer, 7).join(' ')).toBe('a a b a c a a');
});

test('the sequence repeats every cycle', () => {
  const balancer = createBalancer([{ name: 'a', weight: 5 }, { name: 'b', weight: 1 }, { name: 'c', weight: 1 }]);
  expect(take(balancer, 14).join(' ')).toBe('a a b a c a a a a b a c a a');
});

test('equal weights behave like plain round-robin', () => {
  const balancer = createBalancer([{ name: 'x' }, { name: 'y' }, { name: 'z' }]);
  expect(take(balancer, 6)).toEqual(['x', 'y', 'z', 'x', 'y', 'z']);
});

test('shares follow the weights', () => {
  const balancer = createBalancer([{ name: 'a', weight: 3 }, { name: 'b', weight: 2 }]);
  const picks = take(balancer, 50);
  expect(picks.filter((name) => name === 'a')).toHaveLength(30);
  expect(picks.filter((name) => name === 'b')).toHaveLength(20);
  expect(picks.slice(0, 5).join(' ')).toBe('a b a b a');
});

test('down servers are never chosen', () => {
  const balancer = createBalancer([{ name: 'a', weight: 5, down: true }, { name: 'b' }, { name: 'c' }]);
  expect(take(balancer, 4)).toEqual(['b', 'c', 'b', 'c']);
});

test('balancers are independent', () => {
  const list = [{ name: 'a', weight: 2 }, { name: 'b' }];
  const first = createBalancer(list);
  const second = createBalancer(list);
  first.next();
  first.next();
  expect(second.next()).toBe('a');
});
`,
          hints: [
            {
              ru: 'Храните текущий вес в отдельном объекте для каждого сервера, а не в исходном массиве — иначе два балансировщика повлияют друг на друга.',
              en: 'Keep the current weight in a separate object per server, not in the input array, or two balancers will affect each other.',
            },
          ],
        },
      ],
    },
    {
      id: 'websockets',
      title: { ru: 'Проксирование WebSocket', en: 'Proxying WebSocket' },
      summary: {
        ru: 'Hop-by-hop-заголовки Upgrade и Connection, map для $connection_upgrade, HTTP/1.1 и таймауты простаивающих соединений.',
        en: 'The hop-by-hop Upgrade and Connection headers, a map for $connection_upgrade, HTTP/1.1 and idle connection timeouts.',
      },
      sources: [
        { title: 'nginx — WebSocket proxying', url: 'https://nginx.org/en/docs/http/websocket.html' },
        { title: 'nginx — ngx_http_map_module', url: 'https://nginx.org/en/docs/http/ngx_http_map_module.html' },
        { title: 'RFC 6455 — The WebSocket Protocol', url: 'https://www.rfc-editor.org/rfc/rfc6455' },
      ],
      quiz: [
        {
          id: 'why-plain-fails',
          kind: 'multiple',
          prompt: {
            ru: 'Почему WebSocket не работает за `location /ws/ { proxy_pass http://app:3000; }`?',
            en: 'Why does WebSocket not work behind `location /ws/ { proxy_pass http://app:3000; }`?',
          },
          options: [
            { id: 'a', text: { ru: '`Upgrade` и `Connection` — hop-by-hop-заголовки, nginx их не пересылает', en: '`Upgrade` and `Connection` are hop-by-hop headers that nginx does not forward' } },
            { id: 'b', text: { ru: 'По умолчанию nginx говорит с бэкендом по HTTP/1.0, где нет переключения протокола', en: 'By default nginx talks HTTP/1.0 to the backend, which has no protocol switching' } },
            { id: 'c', text: { ru: 'Open-source nginx не умеет проксировать WebSocket', en: 'Open-source nginx cannot proxy WebSocket' } },
            { id: 'd', text: { ru: 'Нужен параметр `websocket` у директивы `listen`', en: 'The `listen` directive needs a `websocket` parameter' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Обе причины снимаются тремя строками: `proxy_http_version 1.1`, `Upgrade $http_upgrade` и `Connection` из `map`. WebSocket поддерживается в open-source nginx с версии 1.3.13, а параметра `websocket` у `listen` нет.',
            en: 'Both causes are fixed with three lines: `proxy_http_version 1.1`, `Upgrade $http_upgrade` and `Connection` from a `map`. Open-source nginx has supported WebSocket since 1.3.13, and `listen` has no `websocket` parameter.',
          },
          difficulty: 2,
        },
        {
          id: 'map-value',
          kind: 'single',
          prompt: {
            ru: 'Обычный HTTP-запрос без заголовка `Upgrade` пришёл в этот location. Какой `Connection` получит бэкенд?\n\n```nginx\nmap $http_upgrade $connection_upgrade {\n    default upgrade;\n    \'\'      close;\n}\n# ...\nproxy_set_header Connection $connection_upgrade;\n```',
            en: 'A plain HTTP request without an `Upgrade` header arrives at this location. Which `Connection` does the backend get?\n\n```nginx\nmap $http_upgrade $connection_upgrade {\n    default upgrade;\n    \'\'      close;\n}\n# ...\nproxy_set_header Connection $connection_upgrade;\n```',
          },
          options: [
            { id: 'a', text: '`upgrade`' },
            { id: 'b', text: '`close`' },
            { id: 'c', text: { ru: 'Пустой заголовок', en: 'An empty header' } },
            { id: 'd', text: '`keep-alive`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Без заголовка `$http_upgrade` — пустая строка, она совпадает с `\'\'`, и переменная равна `close`. `default upgrade` срабатывает для любого непустого значения.',
            en: 'Without the header `$http_upgrade` is an empty string, which matches `\'\'`, so the variable is `close`. `default upgrade` applies to any non-empty value.',
          },
          difficulty: 1,
        },
        {
          id: 'one-minute-drop',
          kind: 'single',
          prompt: {
            ru: 'WebSocket-соединения рвутся ровно через минуту, если в чате тихо. Какая директива за это отвечает?',
            en: 'WebSocket connections drop after exactly one minute of silence in the chat. Which directive is responsible?',
          },
          options: [
            { id: 'a', text: '`proxy_read_timeout`' },
            { id: 'b', text: '`keepalive_timeout`' },
            { id: 'c', text: '`proxy_connect_timeout`' },
            { id: 'd', text: '`client_body_timeout`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`proxy_read_timeout` (60 секунд) ограничивает паузу между чтениями из бэкенда и действует на туннель WebSocket. `proxy_connect_timeout` касается только установки соединения, `keepalive_timeout` — простаивающих HTTP-соединений с клиентом.',
            en: '`proxy_read_timeout` (60 seconds) limits the pause between reads from the backend and applies to the WebSocket tunnel. `proxy_connect_timeout` only covers establishing the connection, and `keepalive_timeout` covers idle HTTP connections with the client.',
          },
          difficulty: 1,
        },
        {
          id: 'map-context',
          kind: 'single',
          prompt: {
            ru: 'Где можно объявить `map $http_upgrade $connection_upgrade { ... }`?',
            en: 'Where can `map $http_upgrade $connection_upgrade { ... }` be declared?',
          },
          options: [
            { id: 'a', text: { ru: 'Только в контексте `http`', en: 'Only in the `http` context' } },
            { id: 'b', text: { ru: 'В `server` рядом с location', en: 'In `server`, next to the locations' } },
            { id: 'c', text: { ru: 'Внутри `location /ws/`', en: 'Inside `location /ws/`' } },
            { id: 'd', text: { ru: 'В любом контексте', en: 'In any context' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`map` допустим только в `http`. Файл из `conf.d/` подключается внутри `http`, поэтому `map` пишут в нём на верхнем уровне, вне блока `server`.',
            en: '`map` is allowed only in `http`. A file from `conf.d/` is included inside `http`, so the `map` goes at its top level, outside the `server` block.',
          },
          difficulty: 1,
        },
        {
          id: 'ws-balancing',
          kind: 'multiple',
          prompt: {
            ru: 'Что верно про балансировку WebSocket-соединений через `upstream`?',
            en: 'What is true about load balancing WebSocket connections through an `upstream`?',
          },
          options: [
            { id: 'a', text: { ru: 'Сервер выбирается один раз — при рукопожатии', en: 'The server is chosen once, at the handshake' } },
            { id: 'b', text: { ru: 'Если клиент начинает с long polling, нужна привязка (`ip_hash` или `hash`)', en: 'If the client starts with long polling, stickiness (`ip_hash` or `hash`) is needed' } },
            { id: 'c', text: { ru: '`least_conn` учитывает число открытых соединений — реальную нагрузку WebSocket-сервера', en: '`least_conn` accounts for open connections, the real load of a WebSocket server' } },
            { id: 'd', text: { ru: 'Round-robin перераспределяет каждое сообщение открытого сокета между серверами', en: 'Round-robin redistributes every message of an open socket across servers' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'После `101` nginx держит туннель к одному бэкенду до закрытия соединения; сообщения не балансируются. Привязка нужна HTTP-запросам polling, а `least_conn` выравнивает число сокетов.',
            en: 'After `101` nginx keeps the tunnel to one backend until the connection closes; messages are not balanced. Stickiness is needed for polling HTTP requests, and `least_conn` evens out the number of sockets.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'caching-compression',
      title: { ru: 'Сжатие и кэширование', en: 'Compression and caching' },
      summary: {
        ru: 'gzip и gzip_static, зона proxy_cache, свежесть и заголовки бэкенда, устаревшие записи и $upstream_cache_status.',
        en: 'gzip and gzip_static, the proxy_cache zone, freshness and backend headers, stale entries and $upstream_cache_status.',
      },
      sources: [
        { title: 'nginx — ngx_http_gzip_module', url: 'https://nginx.org/en/docs/http/ngx_http_gzip_module.html' },
        { title: 'nginx — ngx_http_gzip_static_module', url: 'https://nginx.org/en/docs/http/ngx_http_gzip_static_module.html' },
        { title: 'nginx — proxy_cache_path', url: 'https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_cache_path' },
        { title: 'nginx — proxy_cache_valid', url: 'https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_cache_valid' },
      ],
      quiz: [
        {
          id: 'gzip-default-types',
          kind: 'single',
          prompt: {
            ru: 'В конфигурации только `gzip on;`. Какие ответы будут сжаты?',
            en: 'The configuration has only `gzip on;`. Which responses are compressed?',
          },
          options: [
            { id: 'a', text: { ru: 'Только `text/html`', en: 'Only `text/html`' } },
            { id: 'b', text: { ru: 'Все текстовые: HTML, CSS, JS, JSON', en: 'All text types: HTML, CSS, JS, JSON' } },
            { id: 'c', text: { ru: 'Все ответы, включая картинки', en: 'All responses, including images' } },
            { id: 'd', text: { ru: 'Ничего, пока не задан `gzip_types`', en: 'Nothing until `gzip_types` is set' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`gzip_types` по умолчанию `text/html`, и этот тип сжимается всегда. CSS, JavaScript и JSON нужно перечислить явно, иначе они уйдут без сжатия.',
            en: '`gzip_types` defaults to `text/html`, and that type is always compressed. CSS, JavaScript and JSON must be listed explicitly, otherwise they go out uncompressed.',
          },
          difficulty: 1,
        },
        {
          id: 'gzip-vary',
          kind: 'single',
          prompt: {
            ru: 'Зачем `gzip_vary on;`?',
            en: 'What is `gzip_vary on;` for?',
          },
          options: [
            { id: 'a', text: { ru: 'Добавляет `Vary: Accept-Encoding`, чтобы кэши не отдали сжатую копию клиенту без поддержки gzip', en: 'It adds `Vary: Accept-Encoding` so caches do not serve a compressed copy to a client without gzip support' } },
            { id: 'b', text: { ru: 'Меняет уровень сжатия в зависимости от нагрузки', en: 'It varies the compression level with the load' } },
            { id: 'c', text: { ru: 'Включает сжатие для ответов на запросы через прокси', en: 'It enables compression for responses to proxied requests' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'CDN и общие кэши по `Vary` понимают, что у ответа несколько вариантов. Сжатие для проксированных запросов включает `gzip_proxied`, уровень задаёт `gzip_comp_level`.',
            en: 'CDNs and shared caches learn from `Vary` that the response has several variants. Compression for proxied requests is `gzip_proxied`, and the level is `gzip_comp_level`.',
          },
          difficulty: 1,
        },
        {
          id: 'not-cached',
          kind: 'multiple',
          prompt: {
            ru: 'Location настроен с `proxy_cache` и `proxy_cache_valid 200 10m`. Какие ответы nginx не сохранит в кэш при настройках по умолчанию?',
            en: 'A location has `proxy_cache` and `proxy_cache_valid 200 10m`. Which responses will nginx not store with default settings?',
          },
          options: [
            { id: 'a', text: { ru: 'Ответ 200 с заголовком `Set-Cookie`', en: 'A 200 response with a `Set-Cookie` header' } },
            { id: 'b', text: { ru: 'Ответ 200 с `Cache-Control: private`', en: 'A 200 response with `Cache-Control: private`' } },
            { id: 'c', text: { ru: 'Ответ на `POST`', en: 'A response to a `POST`' } },
            { id: 'd', text: { ru: 'Ответ 200 на `GET` с `Content-Type: application/json`', en: 'A 200 response to a `GET` with `Content-Type: application/json`' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Заголовки бэкенда важнее `proxy_cache_valid`: `Set-Cookie` и `private` запрещают кэширование. По умолчанию кэшируются только `GET` и `HEAD`. Тип содержимого на кэширование не влияет.',
            en: 'Backend headers take priority over `proxy_cache_valid`: `Set-Cookie` and `private` prevent caching. Only `GET` and `HEAD` are cached by default. The content type does not affect caching.',
          },
          difficulty: 2,
        },
        {
          id: 'cache-lock',
          kind: 'single',
          prompt: {
            ru: 'После очистки кэша на популярный адрес одновременно пришла тысяча запросов. Какая директива не даст всем им пойти в бэкенд?',
            en: 'After a cache flush a thousand requests for a popular URL arrive at once. Which directive keeps all of them from going to the backend?',
          },
          options: [
            { id: 'a', text: '`proxy_cache_lock on;`' },
            { id: 'b', text: '`proxy_cache_revalidate on;`' },
            { id: 'c', text: '`proxy_buffering on;`' },
            { id: 'd', text: '`proxy_cache_min_uses 1;`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`proxy_cache_lock` пускает в бэкенд один запрос на заполнение записи, остальные ждут результата. `proxy_cache_revalidate` перепроверяет истёкшие записи условными запросами, но не объединяет одновременные промахи.',
            en: '`proxy_cache_lock` lets one request populate the entry while the others wait for the result. `proxy_cache_revalidate` revalidates expired entries with conditional requests but does not merge concurrent misses.',
          },
          difficulty: 2,
        },
        {
          id: 'gzip-static',
          kind: 'single',
          prompt: {
            ru: 'Что делает `gzip_static on;`?',
            en: 'What does `gzip_static on;` do?',
          },
          options: [
            { id: 'a', text: { ru: 'Отдаёт заранее сжатый `файл.gz`, если он лежит рядом с файлом и клиент принимает gzip', en: 'It serves a precompressed `file.gz` if it sits next to the file and the client accepts gzip' } },
            { id: 'b', text: { ru: 'Сжимает файлы на диске при первом запросе и сохраняет `.gz`', en: 'It compresses files on disk on the first request and saves the `.gz`' } },
            { id: 'c', text: { ru: 'Включает brotli для статики', en: 'It enables brotli for static files' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Nginx сам `.gz` не создаёт — их готовит сборка. Модуль только находит готовый файл и отдаёт его без затрат CPU. Brotli требует стороннего модуля.',
            en: 'Nginx does not create `.gz` files itself; the build prepares them. The module only finds the ready file and serves it with no CPU cost. Brotli needs a third-party module.',
          },
          difficulty: 1,
        },
        {
          id: 'cache-status',
          kind: 'single',
          prompt: {
            ru: 'Запись истекла, бэкенд обновляет её, а клиент получил старую копию благодаря `proxy_cache_use_stale updating`. Какое значение `$upstream_cache_status`?',
            en: 'An entry expired, the backend is refreshing it, and the client got the old copy thanks to `proxy_cache_use_stale updating`. What is `$upstream_cache_status`?',
          },
          options: [
            { id: 'a', text: '`HIT`' },
            { id: 'b', text: '`EXPIRED`' },
            { id: 'c', text: '`UPDATING`' },
            { id: 'd', text: '`MISS`' },
          ],
          correct: ['c'],
          explanation: {
            ru: '`UPDATING` — отдана устаревшая запись, пока идёт обновление. `EXPIRED` означает, что запись истекла и этот запрос сам сходил в бэкенд.',
            en: '`UPDATING` means a stale entry was served while it is being refreshed. `EXPIRED` means the entry expired and this request itself went to the backend.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'cache-and-gzip',
          title: { ru: 'Кэш API и сжатие', en: 'API cache and compression' },
          description: {
            ru: 'Напишите файл, подключаемый в контекст `http` (как `conf.d/default.conf`):\n\n1. `proxy_cache_path` с `keys_zone=<имя>:<размер>`, `max_size` и `inactive`.\n2. Сжатие: `gzip on;`, `gzip_types` с `text/css`, `application/javascript` и `application/json` (без `image/jpeg` и `image/png`), `gzip_vary on;`, `gzip_min_length`.\n3. Блок `server` с `location /api/`, который проксирует на `http://backend` и использует кэш: `proxy_cache <имя той же зоны>;`, `proxy_cache_valid` для кода 200, `proxy_cache_use_stale` со значением `updating`, `proxy_cache_lock on;` и заголовок `add_header X-Cache-Status $upstream_cache_status;`.',
            en: 'Write a file included into the `http` context (like `conf.d/default.conf`):\n\n1. `proxy_cache_path` with `keys_zone=<name>:<size>`, `max_size` and `inactive`.\n2. Compression: `gzip on;`, `gzip_types` with `text/css`, `application/javascript` and `application/json` (without `image/jpeg` and `image/png`), `gzip_vary on;`, `gzip_min_length`.\n3. A `server` block with `location /api/` that proxies to `http://backend` and uses the cache: `proxy_cache <the same zone name>;`, `proxy_cache_valid` for code 200, `proxy_cache_use_stale` including `updating`, `proxy_cache_lock on;` and the header `add_header X-Cache-Status $upstream_cache_status;`.',
          },
          difficulty: 2,
          language: 'text',
          syntax: 'nginx',
          starter: `server {
    listen 80;

    location /api/ {
        proxy_pass http://backend;
    }
}
`,
          solution: `proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=api_cache:10m
                 max_size=1g inactive=60m use_temp_path=off;

gzip on;
gzip_types text/css application/javascript application/json image/svg+xml;
gzip_min_length 1024;
gzip_vary on;

server {
    listen 80;

    location /api/ {
        proxy_pass http://backend;
        proxy_cache api_cache;
        proxy_cache_valid 200 10m;
        proxy_cache_use_stale error timeout updating http_502 http_503;
        proxy_cache_lock on;
        add_header X-Cache-Status $upstream_cache_status;
    }
}
`,
          tests: String.raw`
const zone = (source.match(/proxy_cache_path\s[^;]*keys_zone=([\w-]+):\d+[kmKM]?/) || [])[1];
const api = (source.match(/location\s+(?:\^~\s+)?\/api\/\s*\{([^}]*)\}/) || [])[1] || '';
const gzipTypes = (source.match(/gzip_types\s+([^;]*);/) || [])[1] || '';

test('proxy_cache_path defines a named zone with limits', () => {
  expect(zone).toBeDefined();
  expect(source).toMatch(/proxy_cache_path\s[^;]*max_size=\d+[kmgKMG]?/);
  expect(source).toMatch(/proxy_cache_path\s[^;]*inactive=\d+[smhd]?/);
});

test('the location uses the same zone', () => {
  expect(api).toMatch(/proxy_pass\s+http:\/\/backend\/?\s*;/);
  expect(api).toMatch(new RegExp('proxy_cache\\s+' + zone + '\\s*;'));
});

test('200 responses are cached for some time', () => {
  expect(api).toMatch(/proxy_cache_valid\s+(\d{3}\s+)*200(\s+\d{3})*\s+\d+[smhd]?\s*;/);
});

test('stale entries are served while updating, and misses are locked', () => {
  expect(api).toMatch(/proxy_cache_use_stale\s[^;]*\bupdating\b/);
  expect(api).toMatch(/proxy_cache_lock\s+on\s*;/);
});

test('cache status is exposed', () => {
  expect(api).toMatch(/add_header\s+X-Cache-Status\s+\$upstream_cache_status/i);
});

test('gzip compresses text types only', () => {
  expect(source).toMatch(/(^|\n)\s*gzip\s+on\s*;/);
  for (const type of ['text/css', 'application/javascript', 'application/json']) {
    expect(gzipTypes).toContain(type);
  }
  expect(gzipTypes).not.toMatch(/image\/(jpeg|png)/);
  expect(source).toMatch(/gzip_vary\s+on\s*;/);
  expect(source).toMatch(/gzip_min_length\s+\d+\s*;/);
});
`,
          hints: [
            {
              ru: '`proxy_cache_path` и `gzip` объявляются вне `server`: файл и так попадает внутрь `http`. Имя из `keys_zone` повторите в `proxy_cache`.',
              en: '`proxy_cache_path` and `gzip` go outside `server`: the file already lands inside `http`. Repeat the `keys_zone` name in `proxy_cache`.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'location-headers-override',
      kind: 'single',
      prompt: {
        ru: 'Какие заголовки из перечисленных получит бэкенд на запрос `/ws/chat`?\n\n```nginx\nserver {\n    proxy_set_header Host $host;\n    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n\n    location /ws/ {\n        proxy_pass http://app:3000;\n        proxy_http_version 1.1;\n        proxy_set_header Upgrade $http_upgrade;\n        proxy_set_header Connection $connection_upgrade;\n    }\n}\n```',
        en: 'Which of the listed headers does the backend get for `/ws/chat`?\n\n```nginx\nserver {\n    proxy_set_header Host $host;\n    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n\n    location /ws/ {\n        proxy_pass http://app:3000;\n        proxy_http_version 1.1;\n        proxy_set_header Upgrade $http_upgrade;\n        proxy_set_header Connection $connection_upgrade;\n    }\n}\n```',
      },
      options: [
        { id: 'a', text: { ru: '`Upgrade`, `Connection`, исходный `Host` и `X-Forwarded-For`', en: '`Upgrade`, `Connection`, the original `Host` and `X-Forwarded-For`' } },
        { id: 'b', text: { ru: '`Upgrade` и `Connection`; `Host` будет `app:3000`, `X-Forwarded-For` не будет', en: '`Upgrade` and `Connection`; `Host` is `app:3000` and there is no `X-Forwarded-For`' } },
        { id: 'c', text: { ru: 'Только исходный `Host` и `X-Forwarded-For`', en: 'Only the original `Host` and `X-Forwarded-For`' } },
      ],
      correct: ['b'],
      explanation: {
        ru: '`proxy_set_header` в location отменяет все унаследованные из `server`. Остаются `Upgrade` и `Connection`, а `Host` возвращается к значению по умолчанию `$proxy_host`. Заголовки из `server` нужно повторить внутри location.',
        en: '`proxy_set_header` in the location cancels all those inherited from `server`. `Upgrade` and `Connection` remain, and `Host` falls back to the default `$proxy_host`. The `server` headers have to be repeated inside the location.',
      },
      difficulty: 3,
    },
    {
      id: 'ws-with-keepalive',
      kind: 'multiple',
      prompt: {
        ru: 'Location проксирует и WebSocket, и обычные запросы на `upstream` с `keepalive 16`. Что нужно в конфигурации?',
        en: 'A location proxies both WebSocket and ordinary requests to an `upstream` with `keepalive 16`. What does the configuration need?',
      },
      options: [
        { id: 'a', text: '`proxy_http_version 1.1;`' },
        { id: 'b', text: '`proxy_set_header Upgrade $http_upgrade;`' },
        { id: 'c', text: { ru: '`map`, где пустой `$http_upgrade` даёт пустой `Connection`, а непустой — `upgrade`', en: 'A `map` where an empty `$http_upgrade` gives an empty `Connection` and a non-empty one gives `upgrade`' } },
        { id: 'd', text: { ru: '`proxy_buffering off;` — иначе туннель WebSocket не установится', en: '`proxy_buffering off;` — otherwise the WebSocket tunnel is not established' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'HTTP/1.1 нужен и keepalive, и переключению протокола. Пустой `Connection` для обычных запросов сохраняет соединение с бэкендом, `upgrade` — для рукопожатия. Буферизация на туннель не влияет: после `101` nginx просто копирует байты.',
        en: 'HTTP/1.1 is needed both for keepalive and for protocol switching. An empty `Connection` for ordinary requests keeps the backend connection open, `upgrade` serves the handshake. Buffering does not affect the tunnel: after `101` nginx just copies bytes.',
      },
      difficulty: 3,
    },
    {
      id: 'cache-user-data',
      kind: 'multiple',
      prompt: {
        ru: 'Вы включили `proxy_cache` для `/api/`. Какие решения могут раздать данные одного пользователя другим?',
        en: 'You enabled `proxy_cache` for `/api/`. Which decisions can leak one user’s data to others?',
      },
      options: [
        { id: 'a', text: '`proxy_ignore_headers Set-Cookie Cache-Control;`' },
        { id: 'b', text: { ru: 'Кэшировать запросы с `Authorization`, оставив ключ по умолчанию `$scheme$proxy_host$request_uri`', en: 'Caching requests with `Authorization` while keeping the default key `$scheme$proxy_host$request_uri`' } },
        { id: 'c', text: '`proxy_cache_bypass $http_authorization;` + `proxy_no_cache $http_authorization;`' },
        { id: 'd', text: { ru: 'Отвечать на персональные запросы с `Cache-Control: private`', en: 'Answering personal requests with `Cache-Control: private`' } },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: 'Игнорирование `Set-Cookie` и `Cache-Control` снимает защиту, которую даёт бэкенд, а ключ без пользователя делает ответ на `/api/me` общим. `proxy_cache_bypass`/`proxy_no_cache` по `Authorization` и `private` от бэкенда как раз исключают персональные ответы.',
        en: 'Ignoring `Set-Cookie` and `Cache-Control` removes the protection the backend provides, and a key without the user makes the response to `/api/me` shared. `proxy_cache_bypass`/`proxy_no_cache` on `Authorization` and `private` from the backend are exactly what excludes personal responses.',
      },
      difficulty: 3,
    },
    {
      id: 'stale-dns-502',
      kind: 'single',
      prompt: {
        ru: 'Nginx в Docker проксирует на `upstream app { server app:3000; }`. После пересоздания контейнера `app` nginx отвечает 502, хотя приложение работает. Почему?',
        en: 'Nginx in Docker proxies to `upstream app { server app:3000; }`. After the `app` container is recreated nginx answers 502, although the application is running. Why?',
      },
      options: [
        { id: 'a', text: { ru: 'Nginx разрешил имя `app` при старте и продолжает слать запросы на старый IP', en: 'Nginx resolved the name `app` at startup and keeps sending requests to the old IP' } },
        { id: 'b', text: { ru: 'Docker блокирует трафик между контейнерами после перезапуска', en: 'Docker blocks traffic between containers after a restart' } },
        { id: 'c', text: { ru: '`max_fails` навсегда исключил сервер', en: '`max_fails` excluded the server forever' } },
        { id: 'd', text: { ru: 'Новый контейнер не принимает HTTP/1.0', en: 'The new container does not accept HTTP/1.0' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Имена в `upstream` разрешаются при загрузке конфигурации. Помогают `nginx -s reload`, переменная в `proxy_pass` с `resolver 127.0.0.11`, или параметр `resolve` в свежих версиях. `max_fails` выводит сервер только на `fail_timeout`.',
        en: 'Names in `upstream` are resolved when the configuration loads. A `nginx -s reload`, a variable in `proxy_pass` with `resolver 127.0.0.11`, or the `resolve` parameter in recent versions fixes it. `max_fails` takes a server out only for `fail_timeout`.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'proxy-with-websockets',
      title: { ru: 'Прокси с WebSocket', en: 'Proxy with WebSocket' },
      description: {
        ru: 'Напишите файл, подключаемый в контекст `http` (как `conf.d/default.conf`), для приложения на `http://app:3000`:\n\n1. `map $http_upgrade $connection_upgrade` с `default upgrade;` и `\'\' close;` — вне блока `server`.\n2. `server` на порту 80 с `location /` и `location /ws/`; оба проксируют на `http://app:3000` (или на `upstream app`).\n3. Для обоих location бэкенд должен получать `Host $host`, `X-Real-IP $remote_addr`, `X-Forwarded-For $proxy_add_x_forwarded_for` и `X-Forwarded-Proto $scheme`. Помните: `proxy_set_header` внутри location отменяет все унаследованные.\n4. В `location /ws/`: `proxy_http_version 1.1;`, `Upgrade $http_upgrade`, `Connection $connection_upgrade` и `proxy_read_timeout` больше 60 секунд.',
        en: 'Write a file included into the `http` context (like `conf.d/default.conf`) for an application at `http://app:3000`:\n\n1. `map $http_upgrade $connection_upgrade` with `default upgrade;` and `\'\' close;` — outside the `server` block.\n2. A `server` on port 80 with `location /` and `location /ws/`; both proxy to `http://app:3000` (or to an `upstream app`).\n3. For both locations the backend must receive `Host $host`, `X-Real-IP $remote_addr`, `X-Forwarded-For $proxy_add_x_forwarded_for` and `X-Forwarded-Proto $scheme`. Remember: `proxy_set_header` inside a location cancels all inherited ones.\n4. In `location /ws/`: `proxy_http_version 1.1;`, `Upgrade $http_upgrade`, `Connection $connection_upgrade` and a `proxy_read_timeout` longer than 60 seconds.',
      },
      difficulty: 3,
      language: 'text',
      syntax: 'nginx',
      starter: `server {
    listen 80;
    server_name example.com;

    location / {
        proxy_pass http://app:3000;
    }
}
`,
      solution: `map $http_upgrade $connection_upgrade {
    default upgrade;
    ''      close;
}

server {
    listen 80;
    server_name example.com;

    proxy_set_header Host              $host;
    proxy_set_header X-Real-IP         $remote_addr;
    proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;

    location / {
        proxy_pass http://app:3000;
    }

    location /ws/ {
        proxy_pass http://app:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade           $http_upgrade;
        proxy_set_header Connection        $connection_upgrade;
        proxy_set_header Host              $host;
        proxy_set_header X-Real-IP         $remote_addr;
        proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 1h;
    }
}
`,
      tests: String.raw`
const mapBody = (source.match(/map\s+\$http_upgrade\s+\$connection_upgrade\s*\{([^}]*)\}/) || [])[1] || '';
const locations = [...source.matchAll(/location\s+([^\s{]+)\s*\{([^}]*)\}/g)].map((m) => ({ path: m[1], body: m[2] }));
const serverLevel = source.replace(/map\s+[^{]*\{[^}]*\}/g, '').replace(/location\s+[^{]*\{[^}]*\}/g, '');
const effective = (body) => (/proxy_set_header/.test(body) ? body : serverLevel);
const root = locations.find((l) => l.path === '/') || { body: '' };
const ws = locations.find((l) => l.path === '/ws/') || { body: '' };
const forwarding = [
  /proxy_set_header\s+Host\s+\$host\s*;/i,
  /proxy_set_header\s+X-Real-IP\s+\$remote_addr\s*;/i,
  /proxy_set_header\s+X-Forwarded-For\s+\$proxy_add_x_forwarded_for\s*;/i,
  /proxy_set_header\s+X-Forwarded-Proto\s+\$scheme\s*;/i,
];
const seconds = (value, unit) => Number(value) * ({ s: 1, m: 60, h: 3600, d: 86400 }[unit || 's']);

test('map computes $connection_upgrade', () => {
  expect(mapBody).toMatch(/default\s+upgrade\s*;/);
  expect(mapBody).toMatch(/(''|"")\s+close\s*;/);
});

test('map is declared outside the server block', () => {
  const mapAt = source.search(/map\s+\$http_upgrade/);
  const serverAt = source.search(/server\s*\{/);
  expect(mapAt).toBeGreaterThanOrEqual(0);
  expect(mapAt).toBeLessThan(serverAt);
});

test('both locations proxy to the app', () => {
  for (const location of [root, ws]) {
    expect(location.body).toMatch(/proxy_pass\s+http:\/\/app(:3000)?\/?\s*;/);
  }
});

test('location / sends the forwarding headers', () => {
  for (const header of forwarding) expect(effective(root.body)).toMatch(header);
});

test('/ws/ passes the upgrade over HTTP/1.1', () => {
  expect(ws.body).toMatch(/proxy_http_version\s+1\.1\s*;/);
  expect(ws.body).toMatch(/proxy_set_header\s+Upgrade\s+\$http_upgrade\s*;/i);
  expect(ws.body).toMatch(/proxy_set_header\s+Connection\s+\$connection_upgrade\s*;/i);
});

test('/ws/ keeps the forwarding headers despite its own proxy_set_header', () => {
  for (const header of forwarding) expect(effective(ws.body)).toMatch(header);
});

test('/ws/ allows idle sockets longer than a minute', () => {
  const match = ws.body.match(/proxy_read_timeout\s+(\d+)([smhd])?\s*;/);
  expect(match).toBeTruthy();
  expect(seconds(match[1], match[2])).toBeGreaterThan(60);
});
`,
      hints: [
        {
          ru: 'Заголовки можно объявить в `server` для `location /`, но в `location /ws/` их придётся повторить: там есть свои `proxy_set_header`.',
          en: 'The headers can live in `server` for `location /`, but `location /ws/` has to repeat them because it has its own `proxy_set_header`.',
        },
      ],
    },
  ],
};
