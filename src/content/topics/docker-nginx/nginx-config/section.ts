import type { SectionDef } from '../../../types';

export const nginxConfig: SectionDef = {
  id: 'nginx-config',
  title: { ru: 'Конфигурация Nginx', en: 'Nginx configuration' },
  summary: {
    ru: 'Процессы и контексты, наследование директив, выбор виртуального сервера и location, отдача статики и SPA.',
    en: 'Processes and contexts, directive inheritance, choosing a virtual server and a location, serving static files and an SPA.',
  },
  articles: [
    {
      id: 'config-structure',
      title: { ru: 'Структура конфигурации', en: 'Configuration structure' },
      summary: {
        ru: 'Master и worker-процессы, простые и блочные директивы, контексты, наследование, include и перезагрузка.',
        en: 'Master and worker processes, simple and block directives, contexts, inheritance, include and reloading.',
      },
      sources: [
        { title: 'nginx — Beginner’s Guide', url: 'https://nginx.org/en/docs/beginners_guide.html' },
        { title: 'nginx — Controlling nginx', url: 'https://nginx.org/en/docs/control.html' },
        { title: 'nginx — ngx_http_headers_module (add_header)', url: 'https://nginx.org/en/docs/http/ngx_http_headers_module.html#add_header' },
      ],
      quiz: [
        {
          id: 'worker-role',
          kind: 'single',
          prompt: {
            ru: 'Какой процесс nginx принимает соединения и обрабатывает HTTP-запросы?',
            en: 'Which nginx process accepts connections and processes HTTP requests?',
          },
          options: [
            { id: 'a', text: { ru: 'Master-процесс', en: 'The master process' } },
            { id: 'b', text: { ru: 'Worker-процессы', en: 'The worker processes' } },
            { id: 'c', text: { ru: 'Отдельный поток на каждое соединение', en: 'A separate thread per connection' } },
            { id: 'd', text: { ru: 'Cache manager', en: 'The cache manager' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Master читает конфигурацию, открывает сокеты и управляет воркерами. Запросы обрабатывают воркеры, каждый — в цикле событий, без потока на соединение.',
            en: 'The master reads the configuration, opens sockets and manages workers. Requests are processed by workers, each in an event loop, with no thread per connection.',
          },
          difficulty: 1,
        },
        {
          id: 'add-header-inheritance',
          kind: 'single',
          prompt: {
            ru: 'Какие заголовки получит ответ на `/assets/app.js`?\n\n```nginx\nserver {\n    add_header X-Frame-Options DENY;\n    location /assets/ {\n        add_header Cache-Control "max-age=31536000";\n    }\n}\n```',
            en: 'Which headers does the response to `/assets/app.js` get?\n\n```nginx\nserver {\n    add_header X-Frame-Options DENY;\n    location /assets/ {\n        add_header Cache-Control "max-age=31536000";\n    }\n}\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Оба: `X-Frame-Options` и `Cache-Control`', en: 'Both `X-Frame-Options` and `Cache-Control`' } },
            { id: 'b', text: { ru: 'Только `Cache-Control`', en: 'Only `Cache-Control`' } },
            { id: 'c', text: { ru: 'Только `X-Frame-Options`', en: 'Only `X-Frame-Options`' } },
            { id: 'd', text: { ru: 'Ошибка конфигурации: `add_header` нельзя повторять', en: 'A configuration error: `add_header` cannot be repeated' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`add_header` наследуется с верхнего уровня, только если на текущем уровне нет ни одного `add_header`. В location он есть, поэтому `X-Frame-Options` пропадает. Ожидание «оба» — самая частая ошибка.',
            en: '`add_header` is inherited from the upper level only if the current level has no `add_header` at all. The location has one, so `X-Frame-Options` is dropped. Expecting "both" is the most common mistake.',
          },
          difficulty: 2,
        },
        {
          id: 'reload-broken-config',
          kind: 'single',
          prompt: {
            ru: 'В конфигурации опечатка, и вы выполнили `nginx -s reload`. Что произойдёт?',
            en: 'The configuration has a typo and you run `nginx -s reload`. What happens?',
          },
          options: [
            { id: 'a', text: { ru: 'Nginx останавливается, сайт недоступен', en: 'Nginx stops and the site is down' } },
            { id: 'b', text: { ru: 'Master пишет ошибку в лог и продолжает работать со старой конфигурацией', en: 'The master logs the error and keeps running with the old configuration' } },
            { id: 'c', text: { ru: 'Воркеры перезапускаются, ошибочные директивы игнорируются', en: 'Workers restart and the broken directives are ignored' } },
            { id: 'd', text: { ru: 'Активные соединения обрываются, затем загружается старая конфигурация', en: 'Active connections are dropped, then the old configuration is loaded' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'При reload master сначала проверяет новую конфигурацию. Если она некорректна, новые воркеры не запускаются, старые продолжают работать. Частичного применения с пропуском ошибочных директив не бывает.',
            en: 'On reload the master validates the new configuration first. If it is invalid, no new workers start and the old ones keep working. There is no partial apply that skips the broken directives.',
          },
          difficulty: 2,
        },
        {
          id: 'contexts',
          kind: 'multiple',
          prompt: {
            ru: 'Какие утверждения о контекстах верны?',
            en: 'Which statements about contexts are true?',
          },
          options: [
            { id: 'a', text: { ru: '`upstream` объявляется внутри `http`', en: '`upstream` is declared inside `http`' } },
            { id: 'b', text: { ru: '`location` может быть вложен в другой `location`', en: '`location` can be nested in another `location`' } },
            { id: 'c', text: { ru: '`worker_connections` задаётся внутри `http`', en: '`worker_connections` is set inside `http`' } },
            { id: 'd', text: { ru: 'Файл из `include /etc/nginx/conf.d/*.conf` внутри `http` может содержать блоки `server`', en: 'A file from `include /etc/nginx/conf.d/*.conf` inside `http` can contain `server` blocks' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: '`upstream` живёт в `http`, location вкладываются, подключённый файл разбирается в контексте `include`. `worker_connections` допустим только в `events`.',
            en: '`upstream` lives in `http`, locations can nest, and an included file is parsed in the context of the `include`. `worker_connections` is valid only in `events`.',
          },
          difficulty: 1,
        },
        {
          id: 'graceful-commands',
          kind: 'multiple',
          prompt: {
            ru: 'Какие команды не обрывают запросы, которые уже обрабатываются?',
            en: 'Which commands do not cut off requests that are already being processed?',
          },
          options: [
            { id: 'a', text: '`nginx -s reload`' },
            { id: 'b', text: '`nginx -s quit`' },
            { id: 'c', text: '`nginx -s stop`' },
            { id: 'd', text: '`nginx -t`' },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: '`reload` (HUP) и `quit` (QUIT) дают воркерам дообслужить начатые запросы. `nginx -t` только проверяет конфигурацию и работающий сервер не трогает. `stop` (TERM) завершает работу немедленно.',
            en: '`reload` (HUP) and `quit` (QUIT) let workers finish the requests in progress. `nginx -t` only tests the configuration and does not touch the running server. `stop` (TERM) shuts down immediately.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'server-selection',
      title: { ru: 'Выбор виртуального сервера', en: 'Choosing a virtual server' },
      summary: {
        ru: 'listen и server_name: точные имена, маски, регулярки, порядок поиска и сервер по умолчанию.',
        en: 'listen and server_name: exact names, wildcards, regexes, matching order and the default server.',
      },
      sources: [
        { title: 'nginx — How nginx processes a request', url: 'https://nginx.org/en/docs/http/request_processing.html' },
        { title: 'nginx — Server names', url: 'https://nginx.org/en/docs/http/server_names.html' },
      ],
      quiz: [
        {
          id: 'name-order',
          kind: 'single',
          prompt: {
            ru: 'Какой сервер обработает запрос с `Host: www.example.org`?\n\n```nginx\nserver { listen 80; server_name ~^www\\..+$; }      # A\nserver { listen 80; server_name *.example.org; }    # B\nserver { listen 80; server_name www.example.*; }    # C\n```',
            en: 'Which server handles a request with `Host: www.example.org`?\n\n```nginx\nserver { listen 80; server_name ~^www\\..+$; }      # A\nserver { listen 80; server_name *.example.org; }    # B\nserver { listen 80; server_name www.example.*; }    # C\n```',
          },
          options: [
            { id: 'a', text: 'A' },
            { id: 'b', text: 'B' },
            { id: 'c', text: 'C' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Точного имени нет. Затем проверяется маска со звёздочкой в начале (B), потом в конце (C), и только потом регулярки (A). Порядок в файле для масок не важен.',
            en: 'There is no exact name. Next comes the wildcard starting with an asterisk (B), then the one ending with an asterisk (C), and only then regexes (A). File order does not matter for wildcards.',
          },
          difficulty: 2,
        },
        {
          id: 'no-default',
          kind: 'single',
          prompt: {
            ru: 'На порту 80 три сервера, ни у одного нет `default_server`. Куда попадёт запрос с незнакомым `Host`?',
            en: 'Port 80 has three servers, none with `default_server`. Where does a request with an unknown `Host` go?',
          },
          options: [
            { id: 'a', text: { ru: 'В первый сервер этого порта в конфигурации', en: 'To the first server on that port in the configuration' } },
            { id: 'b', text: { ru: 'В последний сервер', en: 'To the last server' } },
            { id: 'c', text: { ru: 'Nginx ответит 404 без выбора сервера', en: 'Nginx answers 404 without choosing a server' } },
            { id: 'd', text: { ru: 'В сервер с `server_name _`', en: 'To the server with `server_name _`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Без явного `default_server` сервером по умолчанию становится первый сервер, слушающий этот адрес и порт. `server_name _` ничего особенного не значит: `_` — просто имя, которое не совпадёт.',
            en: 'Without an explicit `default_server`, the first server listening on that address and port is the default. `server_name _` has no special meaning: `_` is just a name that will not match.',
          },
          difficulty: 1,
        },
        {
          id: 'default-server-where',
          kind: 'single',
          prompt: {
            ru: 'Где указывается, что сервер — сервер по умолчанию?',
            en: 'Where do you mark a server as the default one?',
          },
          options: [
            { id: 'a', text: { ru: 'Параметром `default_server` директивы `listen`', en: 'With the `default_server` parameter of `listen`' } },
            { id: 'b', text: { ru: 'Значением `server_name default`', en: 'With `server_name default`' } },
            { id: 'c', text: { ru: 'Значением `server_name _`', en: 'With `server_name _`' } },
            { id: 'd', text: { ru: 'Директивой `default_type`', en: 'With the `default_type` directive' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`default_server` — свойство пары адрес:порт в `listen`. `_` и `default` в `server_name` — обычные имена, а `default_type` задаёт MIME-тип по умолчанию.',
            en: '`default_server` is a property of the address:port pair in `listen`. `_` and `default` in `server_name` are ordinary names, and `default_type` sets the default MIME type.',
          },
          difficulty: 1,
        },
        {
          id: 'wildcard-matches',
          kind: 'multiple',
          prompt: {
            ru: 'Какие имена совпадут с `server_name *.example.org`?',
            en: 'Which names match `server_name *.example.org`?',
          },
          options: [
            { id: 'a', text: '`www.example.org`' },
            { id: 'b', text: '`a.b.example.org`' },
            { id: 'c', text: '`example.org`' },
            { id: 'd', text: '`www.example.org.ru`' },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Маска в начале подходит для любого количества поддоменов, но не для самого `example.org`: для этого нужна особая форма `.example.org` или отдельное имя. `www.example.org.ru` оканчивается не на `.example.org`.',
            en: 'A leading wildcard matches any number of subdomains, but not `example.org` itself: that needs the special form `.example.org` or a separate name. `www.example.org.ru` does not end with `.example.org`.',
          },
          difficulty: 2,
        },
        {
          id: 'listen-first',
          kind: 'single',
          prompt: {
            ru: 'Запрос пришёл на `10.0.0.5:80` с `Host: api.example.org`. Сервер с `server_name api.example.org` слушает `127.0.0.1:80`. Обработает ли он запрос?',
            en: 'A request arrives at `10.0.0.5:80` with `Host: api.example.org`. The server with `server_name api.example.org` listens on `127.0.0.1:80`. Will it handle the request?',
          },
          options: [
            { id: 'a', text: { ru: 'Да, имя совпало точно', en: 'Yes, the name matched exactly' } },
            { id: 'b', text: { ru: 'Нет: сначала выбираются серверы по адресу и порту, и этот сервер не участвует', en: 'No: servers are first filtered by address and port, and this one does not take part' } },
            { id: 'c', text: { ru: 'Только если у него `default_server`', en: 'Only if it has `default_server`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Имя сравнивается только среди серверов, чей `listen` совпал с адресом и портом соединения. Точное имя в другом `listen` не поможет, и `default_server` тоже: он действует в пределах своего адреса.',
            en: 'The name is compared only among servers whose `listen` matches the connection address and port. An exact name on another `listen` does not help, and neither does `default_server`: it applies within its own address.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'select-server',
          title: { ru: 'Выбор сервера по Host', en: 'Pick a server by Host' },
          description: {
            ru: 'Реализуйте `selectServer(servers, host)` — выбор виртуального сервера среди серверов одного порта.\n\n`servers` — массив `{ id, names, defaultServer? }`, где `names` — значения `server_name` в нижнем регистре: точное имя (`example.org`), маска в начале (`*.example.org`), маска в конце (`mail.*`) или регулярка, начинающаяся с `~` (`~^api[0-9]+[.]example[.]org$`). Верните `id` выбранного сервера.\n\nПравила:\n1. `host` приводится к нижнему регистру, порт (`:8080`) отбрасывается.\n2. Порядок: точное имя → самая длинная маска в начале → самая длинная маска в конце → первая подошедшая регулярка в порядке серверов и имён.\n3. Маска `*.example.org` подходит для `a.example.org` и `a.b.example.org`, но не для `example.org`. Маска `mail.*` подходит для имён, начинающихся с `mail.`, после которого есть ещё символы.\n4. Если ничего не подошло — сервер с `defaultServer: true`, а если такого нет — первый в массиве.',
            en: 'Implement `selectServer(servers, host)` that chooses a virtual server among the servers of one port.\n\n`servers` is an array of `{ id, names, defaultServer? }`, where `names` are lower-case `server_name` values: an exact name (`example.org`), a leading wildcard (`*.example.org`), a trailing wildcard (`mail.*`) or a regex starting with `~` (`~^api[0-9]+[.]example[.]org$`). Return the `id` of the chosen server.\n\nRules:\n1. `host` is lower-cased and the port (`:8080`) is dropped.\n2. Order: exact name → longest leading wildcard → longest trailing wildcard → first matching regex in server and name order.\n3. `*.example.org` matches `a.example.org` and `a.b.example.org`, but not `example.org`. `mail.*` matches names that start with `mail.` followed by more characters.\n4. If nothing matches, return the server with `defaultServer: true`, or the first one in the array if there is none.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function selectServer(servers, host) {\n  // your code\n}\n',
          solution: `function selectServer(servers, host) {
  const name = host.toLowerCase().replace(/:\\d+$/, '');
  const exact = servers.find((server) => server.names.includes(name));
  if (exact) return exact.id;

  const longest = (matches) => {
    let best = null;
    let bestLength = -1;
    for (const server of servers) {
      for (const pattern of server.names) {
        if (matches(pattern) && pattern.length > bestLength) {
          best = server;
          bestLength = pattern.length;
        }
      }
    }
    return best;
  };

  const leading = longest((pattern) => pattern.startsWith('*.') && name.endsWith(pattern.slice(1)));
  if (leading) return leading.id;

  const trailing = longest((pattern) => {
    if (!pattern.endsWith('.*')) return false;
    const prefix = pattern.slice(0, -1);
    return name.startsWith(prefix) && name.length > prefix.length;
  });
  if (trailing) return trailing.id;

  for (const server of servers) {
    for (const pattern of server.names) {
      if (pattern.startsWith('~') && new RegExp(pattern.slice(1)).test(name)) return server.id;
    }
  }

  const fallback = servers.find((server) => server.defaultServer) || servers[0];
  return fallback.id;
}
`,
          tests: String.raw`
const servers = [
  { id: 'regex-www', names: ['~^www[.].+$'] },
  { id: 'wild-org', names: ['*.example.org'] },
  { id: 'wild-mail-org', names: ['*.mail.example.org'] },
  { id: 'exact', names: ['www.example.org', 'example.org'] },
  { id: 'trailing', names: ['mail.*'] },
  { id: 'trailing-long', names: ['mail.example.*'] },
  { id: 'api', names: ['~^api[0-9]+[.]example[.]org$'] },
];

test('exact name wins over a regex declared earlier', () => {
  expect(selectServer(servers, 'www.example.org')).toBe('exact');
});

test('host is lower-cased and the port is dropped', () => {
  expect(selectServer(servers, 'Example.ORG:8080')).toBe('exact');
});

test('leading wildcard beats a regex', () => {
  expect(selectServer(servers, 'shop.example.org')).toBe('wild-org');
});

test('the longest leading wildcard wins', () => {
  expect(selectServer(servers, 'smtp.mail.example.org')).toBe('wild-mail-org');
});

test('the longest trailing wildcard wins', () => {
  expect(selectServer(servers, 'mail.example.com')).toBe('trailing-long');
  expect(selectServer(servers, 'mail.other.net')).toBe('trailing');
});

test('regexes are checked in order after wildcards', () => {
  expect(selectServer(servers, 'www.example.net')).toBe('regex-www');
  expect(selectServer(servers, 'api7.example.org')).toBe('wild-org');
});

test('a regex matches when no wildcard does', () => {
  const list = [{ id: 'a', names: ['example.net'] }, { id: 'api', names: ['~^api[0-9]+[.]example[.]org$'] }];
  expect(selectServer(list, 'api7.example.org')).toBe('api');
});

test('falls back to the first server without default_server', () => {
  expect(selectServer(servers, 'unknown.test')).toBe('regex-www');
});

test('falls back to the default_server', () => {
  const list = [{ id: 'site', names: ['example.org'] }, { id: 'catch-all', names: ['_'], defaultServer: true }];
  expect(selectServer(list, 'scanner.test')).toBe('catch-all');
  expect(selectServer(list, 'example.org')).toBe('site');
});
`,
          hints: [
            {
              ru: 'Делайте четыре прохода по порядку и выходите при первом результате. Для масок храните длину лучшего шаблона.',
              en: 'Make four passes in order and return on the first result. For wildcards keep the length of the best pattern.',
            },
          ],
        },
      ],
    },
    {
      id: 'location-matching',
      title: { ru: 'Выбор location', en: 'Location matching' },
      summary: {
        ru: 'Точное совпадение, самый длинный префикс, ^~, регулярки в порядке конфигурации и именованные location.',
        en: 'Exact match, longest prefix, ^~, regexes in configuration order and named locations.',
      },
      sources: [
        { title: 'nginx — location directive', url: 'https://nginx.org/en/docs/http/ngx_http_core_module.html#location' },
        { title: 'nginx — How nginx processes a request', url: 'https://nginx.org/en/docs/http/request_processing.html' },
      ],
      quiz: [
        {
          id: 'documents-jpg',
          kind: 'single',
          prompt: {
            ru: 'Какой location обработает `/documents/photo.jpg`?\n\n```nginx\nlocation / { }                     # A\nlocation /documents/ { }           # B\nlocation ^~ /images/ { }           # C\nlocation ~* \\.(gif|jpg|jpeg)$ { }  # D\n```',
            en: 'Which location handles `/documents/photo.jpg`?\n\n```nginx\nlocation / { }                     # A\nlocation /documents/ { }           # B\nlocation ^~ /images/ { }           # C\nlocation ~* \\.(gif|jpg|jpeg)$ { }  # D\n```',
          },
          options: [
            { id: 'a', text: 'A' },
            { id: 'b', text: 'B' },
            { id: 'c', text: 'C' },
            { id: 'd', text: 'D' },
          ],
          correct: ['d'],
          explanation: {
            ru: 'Самый длинный префикс — B, но без `^~` он только запоминается. Затем проверяются регулярки, D подходит и побеждает.',
            en: 'The longest prefix is B, but without `^~` it is only remembered. Regexes are checked next; D matches and wins.',
          },
          difficulty: 2,
        },
        {
          id: 'images-jpg',
          kind: 'single',
          prompt: {
            ru: 'В той же конфигурации какой location обработает `/images/photo.jpg`?\n\n```nginx\nlocation / { }                     # A\nlocation /documents/ { }           # B\nlocation ^~ /images/ { }           # C\nlocation ~* \\.(gif|jpg|jpeg)$ { }  # D\n```',
            en: 'In the same configuration, which location handles `/images/photo.jpg`?\n\n```nginx\nlocation / { }                     # A\nlocation /documents/ { }           # B\nlocation ^~ /images/ { }           # C\nlocation ~* \\.(gif|jpg|jpeg)$ { }  # D\n```',
          },
          options: [
            { id: 'a', text: 'A' },
            { id: 'b', text: 'B' },
            { id: 'c', text: 'C' },
            { id: 'd', text: 'D' },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Самый длинный подходящий префикс — C с `^~`, поэтому регулярки не проверяются вовсе, и D не получает шанса.',
            en: 'The longest matching prefix is C with `^~`, so regexes are not checked at all and D gets no chance.',
          },
          difficulty: 2,
        },
        {
          id: 'regex-order',
          kind: 'single',
          prompt: {
            ru: 'Что вернёт запрос `/admin/index.php`?\n\n```nginx\nlocation ~ \\.php$   { return 200 "php"; }\nlocation ~ ^/admin/ { return 200 "admin"; }\n```',
            en: 'What does a request to `/admin/index.php` return?\n\n```nginx\nlocation ~ \\.php$   { return 200 "php"; }\nlocation ~ ^/admin/ { return 200 "admin"; }\n```',
          },
          options: [
            { id: 'a', text: '`php`' },
            { id: 'b', text: '`admin`' },
            { id: 'c', text: { ru: '404: две регулярки подходят одновременно', en: '404: two regexes match at once' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Регулярки проверяются в порядке появления, побеждает первая подошедшая. Длина совпадения для регулярок значения не имеет.',
            en: 'Regexes are checked in order of appearance and the first match wins. Match length does not matter for regexes.',
          },
          difficulty: 1,
        },
        {
          id: 'order-matters',
          kind: 'multiple',
          prompt: {
            ru: 'Для каких location порядок в конфигурации влияет на результат?',
            en: 'For which locations does the order in the configuration affect the result?',
          },
          options: [
            { id: 'a', text: '`location ~ regex`' },
            { id: 'b', text: '`location ~* regex`' },
            { id: 'c', text: '`location /prefix/`' },
            { id: 'd', text: '`location ^~ /prefix/`' },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Среди префиксов (с `^~` и без) побеждает самый длинный независимо от порядка. Регулярки проверяются сверху вниз до первого совпадения.',
            en: 'Among prefixes (with or without `^~`) the longest wins regardless of order. Regexes are checked top to bottom until the first match.',
          },
          difficulty: 1,
        },
        {
          id: 'named-location',
          kind: 'multiple',
          prompt: {
            ru: 'Что верно про `location @backend`?',
            en: 'What is true about `location @backend`?',
          },
          options: [
            { id: 'a', text: { ru: 'Запрос `/@backend` попадёт в него', en: 'A request to `/@backend` goes to it' } },
            { id: 'b', text: { ru: 'Он может быть последним параметром `try_files`', en: 'It can be the last parameter of `try_files`' } },
            { id: 'c', text: { ru: 'Он может быть целью `error_page`', en: 'It can be the target of `error_page`' } },
            { id: 'd', text: { ru: 'Он участвует в поиске самого длинного префикса', en: 'It takes part in the longest prefix search' } },
          ],
          correct: ['b', 'c'],
          explanation: {
            ru: 'Именованный location не сравнивается с URI и используется только для внутренних перенаправлений: из `try_files`, `error_page` и подобных директив.',
            en: 'A named location is never compared with a URI and is used only for internal redirects: from `try_files`, `error_page` and similar directives.',
          },
          difficulty: 2,
        },
        {
          id: 'exact-root',
          kind: 'single',
          prompt: {
            ru: 'Есть `location = /` и `location /`. Какой обработает `/index.html`?',
            en: 'There are `location = /` and `location /`. Which handles `/index.html`?',
          },
          options: [
            { id: 'a', text: '`location = /`' },
            { id: 'b', text: '`location /`' },
          ],
          correct: ['b'],
          explanation: {
            ru: '`=` требует полного совпадения URI, а `/index.html` не равен `/`. Подходит префикс `/`. Запрос к самому `/` попал бы в `= /`.',
            en: '`=` requires the whole URI to match, and `/index.html` is not `/`. The prefix `/` matches. A request to `/` itself would land in `= /`.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'match-location',
          title: { ru: 'Симулятор выбора location', en: 'Location matching simulator' },
          description: {
            ru: 'Реализуйте `matchLocation(locations, uri)`, которая возвращает строку выбранного location или `null`.\n\nКаждый элемент `locations` — строка в порядке конфигурации:\n- `\'= /path\'` — точное совпадение;\n- `\'^~ /path/\'` — префикс, отключающий регулярки;\n- `\'/path/\'` — обычный префикс;\n- `\'~ regex\'` и `\'~* regex\'` — регулярки с учётом и без учёта регистра (передайте текст после модификатора в `new RegExp`);\n- `\'@name\'` — именованный location, по URI не выбирается.\n\nАлгоритм nginx: точное совпадение `=` побеждает сразу; иначе ищется самый длинный подходящий префикс (`^~` и обычные); если у него `^~` — он и возвращается; иначе регулярки проверяются по порядку, первая подошедшая побеждает; если ни одна не подошла — возвращается запомненный префикс.',
            en: 'Implement `matchLocation(locations, uri)` that returns the string of the chosen location or `null`.\n\nEach item of `locations` is a string, in configuration order:\n- `\'= /path\'` — exact match;\n- `\'^~ /path/\'` — a prefix that disables regexes;\n- `\'/path/\'` — an ordinary prefix;\n- `\'~ regex\'` and `\'~* regex\'` — case-sensitive and case-insensitive regexes (pass the text after the modifier to `new RegExp`);\n- `\'@name\'` — a named location, never chosen by a URI.\n\nThe nginx algorithm: an exact `=` match wins immediately; otherwise find the longest matching prefix (`^~` and ordinary); if it has `^~`, return it; otherwise check regexes in order and the first match wins; if none matches, return the remembered prefix.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function matchLocation(locations, uri) {\n  // your code\n}\n',
          solution: `function matchLocation(locations, uri) {
  const parsed = locations
    .filter((raw) => !raw.startsWith('@'))
    .map((raw) => {
      const match = raw.match(/^(=|\\^~|~\\*|~)\\s+(.+)$/);
      return match ? { raw, modifier: match[1], path: match[2] } : { raw, modifier: '', path: raw };
    });

  const exact = parsed.find((location) => location.modifier === '=' && location.path === uri);
  if (exact) return exact.raw;

  let prefix = null;
  for (const location of parsed) {
    const isPrefix = location.modifier === '' || location.modifier === '^~';
    if (isPrefix && uri.startsWith(location.path) && (!prefix || location.path.length > prefix.path.length)) {
      prefix = location;
    }
  }
  if (prefix && prefix.modifier === '^~') return prefix.raw;

  for (const location of parsed) {
    if (location.modifier === '~' && new RegExp(location.path).test(uri)) return location.raw;
    if (location.modifier === '~*' && new RegExp(location.path, 'i').test(uri)) return location.raw;
  }
  return prefix ? prefix.raw : null;
}
`,
          tests: String.raw`
const config = [
  '= /',
  '/',
  '/documents/',
  '^~ /images/',
  '~* [.](gif|jpg|jpeg)$',
  '@fallback',
];

test('exact match wins', () => {
  expect(matchLocation(config, '/')).toBe('= /');
});

test('longest prefix when no regex matches', () => {
  expect(matchLocation(config, '/index.html')).toBe('/');
  expect(matchLocation(config, '/documents/report.pdf')).toBe('/documents/');
});

test('a regex beats an ordinary prefix', () => {
  expect(matchLocation(config, '/documents/photo.jpg')).toBe('~* [.](gif|jpg|jpeg)$');
});

test('^~ on the longest prefix disables regexes', () => {
  expect(matchLocation(config, '/images/photo.jpg')).toBe('^~ /images/');
});

test('~* is case-insensitive, ~ is case-sensitive', () => {
  expect(matchLocation(config, '/documents/PHOTO.JPG')).toBe('~* [.](gif|jpg|jpeg)$');
  const strict = ['/', '~ [.]php$'];
  expect(matchLocation(strict, '/index.PHP')).toBe('/');
  expect(matchLocation(strict, '/index.php')).toBe('~ [.]php$');
});

test('the first matching regex wins', () => {
  const list = ['~ [.]php$', '~ ^/admin/'];
  expect(matchLocation(list, '/admin/index.php')).toBe('~ [.]php$');
  expect(matchLocation([...list].reverse(), '/admin/index.php')).toBe('~ ^/admin/');
});

test('prefix order does not matter, the longest wins', () => {
  expect(matchLocation(['/api/v1/', '/api/'], '/api/v1/users')).toBe('/api/v1/');
  expect(matchLocation(['/api/', '/api/v1/'], '/api/v1/users')).toBe('/api/v1/');
});

test('a shorter ^~ prefix does not stop regexes when a longer prefix matches', () => {
  const list = ['^~ /static/', '/static/img/', '~ [.]png$'];
  expect(matchLocation(list, '/static/img/a.png')).toBe('~ [.]png$');
  expect(matchLocation(list, '/static/a.png')).toBe('^~ /static/');
});

test('named locations are never matched and null means nothing matched', () => {
  expect(matchLocation(['@fallback', '/api/'], '/other')).toBeNull();
});
`,
          hints: [
            {
              ru: 'Разберите каждую строку на модификатор и путь регуляркой `^(=|\\^~|~\\*|~)\\s+(.+)$`. Строка без модификатора — обычный префикс.',
              en: 'Split each string into a modifier and a path with `^(=|\\^~|~\\*|~)\\s+(.+)$`. A string without a modifier is an ordinary prefix.',
            },
          ],
        },
      ],
    },
    {
      id: 'static-and-spa',
      title: { ru: 'Статика и SPA', en: 'Static files and SPA' },
      summary: {
        ru: 'root и alias, index, try_files, fallback для одностраничных приложений и кэширование ассетов.',
        en: 'root and alias, index, try_files, the single-page application fallback and asset caching.',
      },
      sources: [
        { title: 'nginx — Serving static content', url: 'https://nginx.org/en/docs/beginners_guide.html#static' },
        { title: 'nginx — try_files', url: 'https://nginx.org/en/docs/http/ngx_http_core_module.html#try_files' },
        { title: 'nginx — alias', url: 'https://nginx.org/en/docs/http/ngx_http_core_module.html#alias' },
        { title: 'nginx — expires', url: 'https://nginx.org/en/docs/http/ngx_http_headers_module.html#expires' },
      ],
      quiz: [
        {
          id: 'root-vs-alias',
          kind: 'single',
          prompt: {
            ru: 'Какой файл отдаст nginx на запрос `/static/app.js`?\n\n```nginx\nlocation /static/ {\n    alias /var/www/build/;\n}\n```',
            en: 'Which file does nginx serve for `/static/app.js`?\n\n```nginx\nlocation /static/ {\n    alias /var/www/build/;\n}\n```',
          },
          options: [
            { id: 'a', text: '`/var/www/build/app.js`' },
            { id: 'b', text: '`/var/www/build/static/app.js`' },
            { id: 'c', text: '`/var/www/build/static/static/app.js`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`alias` заменяет совпавший префикс `/static/` на путь. `root` дописал бы URI целиком и дал бы `/var/www/build/static/app.js`.',
            en: '`alias` replaces the matched prefix `/static/` with the path. `root` would append the whole URI and give `/var/www/build/static/app.js`.',
          },
          difficulty: 1,
        },
        {
          id: 'try-files-fallback-status',
          kind: 'single',
          prompt: {
            ru: 'Файла `/profile/42` нет. Что получит браузер при `try_files $uri $uri/ /index.html`?',
            en: 'There is no `/profile/42` file. What does the browser get with `try_files $uri $uri/ /index.html`?',
          },
          options: [
            { id: 'a', text: { ru: 'Редирект 302 на `/index.html`', en: 'A 302 redirect to `/index.html`' } },
            { id: 'b', text: { ru: 'Содержимое `index.html` со статусом 200, адрес не меняется', en: 'The content of `index.html` with status 200; the URL stays the same' } },
            { id: 'c', text: { ru: '404 с телом `index.html`', en: '404 with `index.html` as the body' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Последний параметр `try_files` — внутреннее перенаправление, а не HTTP-редирект. Браузер видит исходный адрес и обычный ответ 200, после чего клиентский роутер рисует нужную страницу.',
            en: 'The last `try_files` parameter is an internal redirect, not an HTTP redirect. The browser sees the original URL and a normal 200, and the client router renders the page.',
          },
          difficulty: 1,
        },
        {
          id: 'assets-no-fallback',
          kind: 'single',
          prompt: {
            ru: 'Почему для `/assets/` пишут `try_files $uri =404`, а не общий fallback на `index.html`?',
            en: 'Why do you write `try_files $uri =404` for `/assets/` instead of the shared fallback to `index.html`?',
          },
          options: [
            { id: 'a', text: { ru: 'Иначе отсутствующий скрипт вернётся как HTML со статусом 200, и браузер упадёт с `Unexpected token \'<\'`', en: 'Otherwise a missing script comes back as HTML with status 200 and the browser fails with `Unexpected token \'<\'`' } },
            { id: 'b', text: { ru: '`try_files` не работает в location с `expires`', en: '`try_files` does not work in a location with `expires`' } },
            { id: 'c', text: { ru: 'Так быстрее: nginx не читает диск', en: 'It is faster: nginx does not read the disk' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Fallback нужен маршрутам страниц. Для ассетов он маскирует настоящую ошибку (старый хеш после деплоя) и отдаёт HTML под видом JS или CSS. `try_files` и `expires` совместимы, а диск проверяется в обоих случаях.',
            en: 'The fallback is for page routes. For assets it hides a real error (an old hash after a deploy) and serves HTML as if it were JS or CSS. `try_files` and `expires` work together, and the disk is checked in both cases.',
          },
          difficulty: 2,
        },
        {
          id: 'cache-headers',
          kind: 'multiple',
          prompt: {
            ru: 'Какие правила кэширования подходят для SPA со сборкой, добавляющей хеш в имена файлов?',
            en: 'Which caching rules fit an SPA whose build adds a hash to file names?',
          },
          options: [
            { id: 'a', text: '`/assets/app.3f9a1c.js` — `Cache-Control: max-age=31536000, immutable`' },
            { id: 'b', text: '`/index.html` — `Cache-Control: no-cache`' },
            { id: 'c', text: { ru: '`/index.html` — `max-age=31536000`, чтобы не нагружать сервер', en: '`/index.html` — `max-age=31536000` to save server load' } },
            { id: 'd', text: { ru: '`/assets/*` — `no-store`, чтобы пользователи всегда получали свежий код', en: '`/assets/*` — `no-store` so users always get fresh code' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Новая версия ассета получает новое имя, поэтому его можно кэшировать навсегда. `index.html` должен перепроверяться, иначе пользователи год будут видеть старые хеши. `no-store` для ассетов лишь заставляет скачивать их заново.',
            en: 'A new asset version gets a new name, so it can be cached forever. `index.html` must be revalidated, or users will see old hashes for a year. `no-store` for assets only forces re-downloading them.',
          },
          difficulty: 2,
        },
        {
          id: 'alias-context',
          kind: 'multiple',
          prompt: {
            ru: 'Какие утверждения верны?',
            en: 'Which statements are true?',
          },
          options: [
            { id: 'a', text: { ru: '`root` можно задать в `server`', en: '`root` can be set in `server`' } },
            { id: 'b', text: { ru: '`alias` можно задать в `server`', en: '`alias` can be set in `server`' } },
            { id: 'c', text: { ru: 'Последним параметром `try_files` может быть `=404`', en: 'The last parameter of `try_files` can be `=404`' } },
            { id: 'd', text: { ru: 'Запрос к каталогу без индексного файла и без `autoindex` возвращает 403', en: 'A directory request without an index file and without `autoindex` returns 403' } },
          ],
          correct: ['a', 'c', 'd'],
          explanation: {
            ru: '`alias` допустим только в `location`. `root` — в `http`, `server` и `location`. `=код` в конце `try_files` возвращает ошибку, а каталог без индекса и автоиндекса даёт 403.',
            en: '`alias` is allowed only in `location`. `root` works in `http`, `server` and `location`. `=code` at the end of `try_files` returns an error, and a directory without an index file and autoindex gives 403.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'spa-config',
          title: { ru: 'Конфигурация для SPA', en: 'SPA server config' },
          description: {
            ru: 'Допишите блок `server` для одностраничного приложения, собранного в `/usr/share/nginx/html`:\n\n1. `listen 80;` и `root /usr/share/nginx/html;`.\n2. `location /` — `try_files $uri $uri/ /index.html;`, чтобы прямые заходы на маршруты отдавали оболочку приложения.\n3. `location /assets/` — `try_files $uri =404;` (без fallback на HTML) и кэш на год: `expires 1y;` (или `max-age=31536000` в `Cache-Control`).\n4. `location = /index.html` — `add_header Cache-Control "no-cache";`.',
            en: 'Complete the `server` block for a single-page application built into `/usr/share/nginx/html`:\n\n1. `listen 80;` and `root /usr/share/nginx/html;`.\n2. `location /` — `try_files $uri $uri/ /index.html;` so direct visits to routes get the application shell.\n3. `location /assets/` — `try_files $uri =404;` (no HTML fallback) and a one-year cache: `expires 1y;` (or `max-age=31536000` in `Cache-Control`).\n4. `location = /index.html` — `add_header Cache-Control "no-cache";`.',
          },
          difficulty: 1,
          language: 'text',
          syntax: 'nginx',
          starter: `server {
    listen 80;
    root /usr/share/nginx/html;

    location / {
    }
}
`,
          solution: `server {
    listen 80;
    root /usr/share/nginx/html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /assets/ {
        try_files $uri =404;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location = /index.html {
        add_header Cache-Control "no-cache";
    }
}
`,
          tests: String.raw`
const block = (header) => {
  const match = source.match(new RegExp(header + '\\s*\\{([^}]*)\\}'));
  return match ? match[1] : '';
};

test('listens on 80 and serves from the build directory', () => {
  expect(source).toMatch(/listen\s+80\s*;/);
  expect(source).toMatch(/root\s+\/usr\/share\/nginx\/html\/?\s*;/);
});

test('location / falls back to index.html', () => {
  expect(block('location\\s+\\/')).toMatch(/try_files\s+\$uri\s+\$uri\/\s+\/index\.html\s*;/);
});

test('/assets/ returns 404 for missing files instead of HTML', () => {
  const assets = block('location\\s+(?:\\^~\\s+)?\\/assets\\/');
  expect(assets).toMatch(/try_files\s+\$uri\s+=404\s*;/);
  expect(assets).not.toMatch(/index\.html/);
});

test('/assets/ is cached for a year', () => {
  expect(block('location\\s+(?:\\^~\\s+)?\\/assets\\/')).toMatch(/expires\s+(1y|365d|12M|max)\s*;|max-age=31536000/);
});

test('index.html is revalidated', () => {
  expect(block('location\\s*=\\s*\\/index\\.html')).toMatch(/add_header\s+Cache-Control\s+["']?no-cache/);
});
`,
          hints: [
            {
              ru: 'Ассеты — отдельный `location /assets/` с собственным `try_files`, а `index.html` — точный `location = /index.html`.',
              en: 'Assets get their own `location /assets/` with its own `try_files`, and `index.html` an exact `location = /index.html`.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'request-path',
      kind: 'single',
      prompt: {
        ru: 'В каком порядке nginx принимает решения для входящего HTTP-запроса?',
        en: 'In what order does nginx make decisions for an incoming HTTP request?',
      },
      options: [
        { id: 'a', text: '`listen` → `server_name` → `location` → `try_files`/`root`' },
        { id: 'b', text: '`location` → `server_name` → `listen` → `root`' },
        { id: 'c', text: '`server_name` → `listen` → `root` → `location`' },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Сначала серверы отбираются по адресу и порту, затем по `Host`, потом внутри сервера выбирается location, и уже его директивы (`try_files`, `root`, `proxy_pass`) определяют ответ.',
        en: 'Servers are first filtered by address and port, then by `Host`; then a location is chosen inside the server, and its directives (`try_files`, `root`, `proxy_pass`) produce the response.',
      },
      difficulty: 1,
    },
    {
      id: 'internal-redirect-location',
      kind: 'single',
      prompt: {
        ru: 'Запрос `/profile` не нашёл файла и через `try_files $uri /index.html` ушёл на `/index.html`. Какой location применит заголовки к ответу?\n\n```nginx\nlocation / {\n    try_files $uri /index.html;\n    add_header X-From root;\n}\nlocation = /index.html {\n    add_header Cache-Control "no-cache";\n}\n```',
        en: 'A request to `/profile` found no file and went to `/index.html` through `try_files $uri /index.html`. Which location applies headers to the response?\n\n```nginx\nlocation / {\n    try_files $uri /index.html;\n    add_header X-From root;\n}\nlocation = /index.html {\n    add_header Cache-Control "no-cache";\n}\n```',
      },
      options: [
        { id: 'a', text: '`location /`' },
        { id: 'b', text: '`location = /index.html`' },
        { id: 'c', text: { ru: 'Оба: заголовки складываются', en: 'Both: the headers add up' } },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Внутреннее перенаправление запускает выбор location заново для нового URI. `/index.html` попадает в точный location, и ответ получает только `Cache-Control: no-cache`. Директивы исходного location не переносятся.',
        en: 'An internal redirect runs location selection again for the new URI. `/index.html` lands in the exact location, and the response gets only `Cache-Control: no-cache`. Directives of the original location are not carried over.',
      },
      difficulty: 3,
    },
    {
      id: 'security-headers-lost',
      kind: 'multiple',
      prompt: {
        ru: 'В `server` объявлены заголовки безопасности через `add_header`. Какие изменения сохранят их в ответах на `/assets/`, которым нужен ещё и долгий кэш?',
        en: 'The `server` level declares security headers with `add_header`. Which changes keep them in responses to `/assets/`, which also need a long cache?',
      },
      options: [
        { id: 'a', text: { ru: 'Повторить заголовки безопасности внутри `location /assets/` рядом с `add_header Cache-Control`', en: 'Repeat the security headers inside `location /assets/` next to `add_header Cache-Control`' } },
        { id: 'b', text: { ru: 'Вынести их в файл и подключить `include` и в `server`, и в `location /assets/`', en: 'Move them to a file and `include` it both in `server` and in `location /assets/`' } },
        { id: 'c', text: { ru: 'Задать кэш через `expires 1y` вместо `add_header Cache-Control`', en: 'Set caching with `expires 1y` instead of `add_header Cache-Control`' } },
        { id: 'd', text: { ru: 'Перенести `add_header Cache-Control` в контекст `http`', en: 'Move `add_header Cache-Control` to the `http` context' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Наследование `add_header` ломается, только если в location есть свой `add_header`. Повтор или `include` восстанавливают список, а `expires` — другая директива и унаследованные `add_header` не отменяет. `add_header` в `http` не дойдёт даже до `server`, где объявлены свои `add_header`, — кэш-заголовок просто потеряется.',
        en: '`add_header` inheritance breaks only when the location has its own `add_header`. Repeating or `include` restores the list, and `expires` is a different directive that does not cancel inherited `add_header`. An `add_header` in `http` would not even reach `server`, which declares its own `add_header`, so the cache header would simply be lost.',
      },
      difficulty: 3,
    },
    {
      id: 'catch-all-design',
      kind: 'multiple',
      prompt: {
        ru: 'Какие элементы делают блок-ловушку для незнакомых `Host` на порту 80?',
        en: 'Which elements make a catch-all block for unknown `Host` values on port 80?',
      },
      options: [
        { id: 'a', text: '`listen 80 default_server;`' },
        { id: 'b', text: { ru: 'Имя, которое не совпадёт с реальным доменом, например `server_name _;`', en: 'A name that never matches a real domain, e.g. `server_name _;`' } },
        { id: 'c', text: { ru: '`return 444;` или `return 404;` в блоке', en: '`return 444;` or `return 404;` in the block' } },
        { id: 'd', text: { ru: '`location ~ .*` с `deny all` в основном сервере, без `default_server`', en: '`location ~ .*` with `deny all` in the main server, without `default_server`' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Ловушку делает `default_server`; имя `_` гарантирует, что настоящие домены уйдут в свои серверы, а `return` не пускает трафик дальше. Location в основном сервере не отличит незнакомый `Host` от настоящего и закроет сайт целиком.',
        en: '`default_server` makes the block a catch-all; the `_` name makes sure real domains go to their own servers, and `return` stops the traffic. A location in the main server cannot tell an unknown `Host` from the real one and would block the whole site.',
      },
      difficulty: 2,
    },
  ],
};
