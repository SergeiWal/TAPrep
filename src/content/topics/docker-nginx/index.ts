import type { QuestionDef, TaskDef, TopicDef } from '../../types';
import { dockerBasics } from './docker-basics/section';
import { dockerfile } from './dockerfile/section';
import { imageOptimization } from './image-optimization/section';
import { nginxConfig } from './nginx-config/section';
import { nginxProduction } from './nginx-production/section';
import { nginxProxy } from './nginx-proxy/section';
import { runtimeCompose } from './runtime-compose/section';

const quiz: QuestionDef[] = [
  {
    id: 'localhost-in-container',
    kind: 'single',
    prompt: {
      ru: 'В Compose-проекте два сервиса: `web` (nginx) и `api` (Node.js на порту 3000). В конфиге nginx написано `proxy_pass http://localhost:3000;`, и все запросы получают `502 Bad Gateway`, хотя `api` работает. В чём причина?',
      en: 'A Compose project has two services: `web` (nginx) and `api` (Node.js on port 3000). The nginx config says `proxy_pass http://localhost:3000;`, and every request gets `502 Bad Gateway` although `api` is running. What is the cause?',
    },
    options: [
      {
        id: 'a',
        text: {
          ru: '`localhost` внутри контейнера — это сам контейнер nginx; к `api` нужно обращаться по имени сервиса: `http://api:3000`',
          en: '`localhost` inside a container is the nginx container itself; `api` must be reached by its service name: `http://api:3000`',
        },
      },
      {
        id: 'b',
        text: {
          ru: 'У `api` не опубликован порт `3000:3000` на хосте',
          en: 'The `api` service does not publish port `3000:3000` on the host',
        },
      },
      {
        id: 'c',
        text: {
          ru: 'Nginx не умеет проксировать на HTTP без TLS внутри Docker',
          en: 'Nginx cannot proxy to plain HTTP inside Docker',
        },
      },
      {
        id: 'd',
        text: {
          ru: 'Нужно добавить `network_mode: bridge` в оба сервиса',
          en: 'Both services need `network_mode: bridge`',
        },
      },
    ],
    correct: ['a'],
    explanation: {
      ru: 'У каждого контейнера своё сетевое пространство имён, и `localhost` в нём указывает на него самого. Compose создаёт пользовательскую bridge-сеть со встроенным DNS, поэтому сервисы находят друг друга по имени и обращаются к порту контейнера. Публикация порта на хосте нужна только для доступа снаружи и на связь контейнеров между собой не влияет. `network_mode: bridge` переводит сервисы в сеть по умолчанию, где DNS по именам нет.',
      en: 'Each container has its own network namespace, and `localhost` there points at the container itself. Compose creates a user-defined bridge network with built-in DNS, so services find each other by name and connect to the container port. Publishing a port on the host only matters for access from outside and does not affect container-to-container traffic. `network_mode: bridge` moves the services to the default network, which has no DNS by name.',
    },
    difficulty: 1,
  },
  {
    id: 'stale-upstream-ip',
    kind: 'multiple',
    prompt: {
      ru: 'Nginx проксирует на `proxy_pass http://api:3000;`. После `docker compose up -d --force-recreate api` новый контейнер получил другой IP, и nginx отвечает `502`, пока его не перезапустят. Какие утверждения верны?',
      en: 'Nginx proxies with `proxy_pass http://api:3000;`. After `docker compose up -d --force-recreate api` the new container got a different IP, and nginx answers `502` until it is restarted. Which statements are true?',
    },
    options: [
      {
        id: 'a',
        text: {
          ru: 'Имя в `proxy_pass` без переменных nginx разрешает один раз — при запуске или перезагрузке конфигурации',
          en: 'Nginx resolves a name in a `proxy_pass` without variables once, at startup or configuration reload',
        },
      },
      {
        id: 'b',
        text: {
          ru: '`nginx -s reload` в контейнере `web` заставит заново разрешить имя',
          en: '`nginx -s reload` in the `web` container makes it resolve the name again',
        },
      },
      {
        id: 'c',
        text: {
          ru: '`resolver 127.0.0.11 valid=10s;` вместе с переменной в `proxy_pass` заставляет nginx разрешать имя во время работы через DNS Docker',
          en: '`resolver 127.0.0.11 valid=10s;` together with a variable in `proxy_pass` makes nginx resolve the name at run time through Docker DNS',
        },
      },
      {
        id: 'd',
        text: {
          ru: 'Nginx повторяет DNS-запрос перед каждым запросом к upstream при любой конфигурации',
          en: 'Nginx repeats the DNS lookup before every upstream request in any configuration',
        },
      },
    ],
    correct: ['a', 'b', 'c'],
    explanation: {
      ru: 'Статическое имя в `proxy_pass` или `upstream` разрешается при чтении конфигурации, и полученный IP используется до перезагрузки. Перезагрузка перечитывает конфиг и разрешает имя заново. Чтобы разрешать имя во время работы, нужен `resolver` (в Docker — `127.0.0.11`) и переменная в `proxy_pass`, например `set $api http://api:3000; proxy_pass $api;`; в новых версиях открытого nginx есть ещё параметр `resolve` у `server` в `upstream`. Поэтому вариант «при любой конфигурации» неверен.',
      en: 'A static name in `proxy_pass` or `upstream` is resolved when the configuration is read, and that IP is used until a reload. A reload rereads the config and resolves the name again. To resolve at run time nginx needs a `resolver` (`127.0.0.11` in Docker) and a variable in `proxy_pass`, for example `set $api http://api:3000; proxy_pass $api;`; recent open-source nginx versions also offer the `resolve` parameter on a `server` inside `upstream`. That is why "in any configuration" is wrong.',
    },
    difficulty: 3,
  },
  {
    id: 'frontend-final-image',
    kind: 'single',
    prompt: {
      ru: 'Что окажется в итоговом образе после такой сборки?\n\n```dockerfile\nFROM node:22-alpine AS build\nWORKDIR /app\nCOPY package.json package-lock.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM nginx:1.27-alpine\nCOPY --from=build /app/dist /usr/share/nginx/html\n```',
      en: 'What ends up in the final image after this build?\n\n```dockerfile\nFROM node:22-alpine AS build\nWORKDIR /app\nCOPY package.json package-lock.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM nginx:1.27-alpine\nCOPY --from=build /app/dist /usr/share/nginx/html\n```',
    },
    options: [
      {
        id: 'a',
        text: {
          ru: 'Слои `nginx:1.27-alpine` и один слой с содержимым `dist`',
          en: 'The `nginx:1.27-alpine` layers and one layer with the contents of `dist`',
        },
      },
      {
        id: 'b',
        text: {
          ru: 'Всё из стадии `build`, включая `node_modules`, плюс nginx',
          en: 'Everything from the `build` stage, including `node_modules`, plus nginx',
        },
      },
      {
        id: 'c',
        text: {
          ru: '`dist` и исходники, но без `node_modules`',
          en: '`dist` and the sources, but no `node_modules`',
        },
      },
      {
        id: 'd',
        text: {
          ru: 'Node.js и nginx, потому что `COPY --from` тянет базовый образ стадии',
          en: 'Node.js and nginx, because `COPY --from` pulls in the stage base image',
        },
      },
    ],
    correct: ['a'],
    explanation: {
      ru: 'Итоговый образ строится от последнего `FROM`. `COPY --from=build` копирует только указанный путь, а слои стадии `build` — Node.js, `node_modules`, исходники — в итоговый образ не попадают. Поэтому образ фронтенда весит десятки мегабайт, а не сотни, и в нём нет инструментов сборки.',
      en: 'The final image is built from the last `FROM`. `COPY --from=build` copies only the given path, and the layers of the `build` stage (Node.js, `node_modules`, the sources) do not reach the final image. That is why a frontend image weighs tens of megabytes rather than hundreds and contains no build tools.',
    },
    difficulty: 1,
  },
  {
    id: 'client-ip-behind-proxy',
    kind: 'single',
    prompt: {
      ru: 'Node.js-приложение за nginx в Docker логирует один и тот же IP `172.18.0.5` для всех клиентов. Как получить настоящий адрес клиента?',
      en: 'A Node.js app behind nginx in Docker logs the same IP `172.18.0.5` for every client. How do you get the real client address?',
    },
    options: [
      {
        id: 'a',
        text: {
          ru: 'Nginx передаёт `X-Real-IP $remote_addr` и `X-Forwarded-For $proxy_add_x_forwarded_for`, а приложение доверяет этим заголовкам только от прокси',
          en: 'Nginx sends `X-Real-IP $remote_addr` and `X-Forwarded-For $proxy_add_x_forwarded_for`, and the app trusts these headers only from the proxy',
        },
      },
      {
        id: 'b',
        text: {
          ru: 'Опубликовать порт приложения на хосте, тогда Docker передаст адрес клиента',
          en: 'Publish the app port on the host so Docker passes the client address through',
        },
      },
      {
        id: 'c',
        text: {
          ru: 'Включить `proxy_buffering off`',
          en: 'Turn on `proxy_buffering off`',
        },
      },
      {
        id: 'd',
        text: {
          ru: 'Читать `X-Forwarded-For` в приложении от любого источника без настройки nginx',
          en: 'Read `X-Forwarded-For` in the app from any source without configuring nginx',
        },
      },
    ],
    correct: ['a'],
    explanation: {
      ru: '`172.18.0.5` — адрес контейнера nginx: TCP-соединение к приложению открывает он. Адрес клиента nginx знает как `$remote_addr` и передаёт его в заголовках. Приложение должно доверять заголовкам только от известного прокси (в Express — `app.set(\'trust proxy\', ...)`), иначе клиент подставит любой `X-Forwarded-For` сам. Публикация порта приложения обходит прокси и не решает задачу, а буферизация на адрес не влияет.',
      en: '`172.18.0.5` is the nginx container address: nginx opens the TCP connection to the app. Nginx knows the client address as `$remote_addr` and passes it in headers. The app must trust these headers only from the known proxy (in Express, `app.set(\'trust proxy\', ...)`), otherwise a client can send any `X-Forwarded-For` itself. Publishing the app port bypasses the proxy and does not solve the problem, and buffering has nothing to do with the address.',
    },
    difficulty: 2,
  },
  {
    id: 'nginx-stopsignal',
    kind: 'single',
    prompt: {
      ru: 'Почему в официальном образе nginx указано `STOPSIGNAL SIGQUIT`, а не стандартный `SIGTERM`?',
      en: 'Why does the official nginx image declare `STOPSIGNAL SIGQUIT` instead of the default `SIGTERM`?',
    },
    options: [
      {
        id: 'a',
        text: {
          ru: 'Для nginx `SIGQUIT` — плавное завершение: воркеры дообслуживают текущие запросы, а `SIGTERM` — быстрое завершение с обрывом соединений',
          en: 'For nginx `SIGQUIT` is a graceful shutdown where workers finish current requests, while `SIGTERM` is a fast shutdown that drops connections',
        },
      },
      {
        id: 'b',
        text: {
          ru: 'Nginx игнорирует `SIGTERM`, и без этого контейнер убивался бы по `SIGKILL`',
          en: 'Nginx ignores `SIGTERM`, so without it the container would be killed with `SIGKILL`',
        },
      },
      {
        id: 'c',
        text: {
          ru: '`SIGQUIT` заставляет nginx перечитать конфигурацию перед остановкой',
          en: '`SIGQUIT` makes nginx reread its configuration before stopping',
        },
      },
      {
        id: 'd',
        text: {
          ru: 'Так Docker не ждёт grace period и останавливает контейнер мгновенно',
          en: 'This way Docker skips the grace period and stops the container instantly',
        },
      },
    ],
    correct: ['a'],
    explanation: {
      ru: 'По документации nginx `TERM` и `INT` означают быстрое завершение, `QUIT` — плавное, а перечитывание конфигурации — это `HUP`. `docker stop` отправляет `STOPSIGNAL` процессу с PID 1, ждёт grace period (по умолчанию 10 с) и только потом шлёт `SIGKILL`. С `SIGQUIT` nginx за это время закрывает слушающие сокеты и завершает активные запросы.',
      en: 'Per the nginx docs, `TERM` and `INT` mean fast shutdown, `QUIT` means graceful shutdown, and rereading the configuration is `HUP`. `docker stop` sends `STOPSIGNAL` to PID 1, waits for the grace period (10 s by default) and only then sends `SIGKILL`. With `SIGQUIT` nginx uses that time to close listening sockets and finish active requests.',
    },
    difficulty: 2,
  },
  {
    id: 'ports-in-stack',
    kind: 'multiple',
    prompt: {
      ru: 'Дан Compose-файл. Какие утверждения верны?\n\n```yaml\nservices:\n  web:\n    image: nginx:1.27-alpine\n    ports:\n      - "8080:80"\n  api:\n    build: ./api\n    # Node.js слушает 0.0.0.0:3000, ports не указаны\n```',
      en: 'Given the Compose file, which statements are true?\n\n```yaml\nservices:\n  web:\n    image: nginx:1.27-alpine\n    ports:\n      - "8080:80"\n  api:\n    build: ./api\n    # Node.js listens on 0.0.0.0:3000, no ports declared\n```',
    },
    options: [
      {
        id: 'a',
        text: {
          ru: 'Браузер на хосте открывает nginx по `http://localhost:8080`',
          en: 'A browser on the host reaches nginx at `http://localhost:8080`',
        },
      },
      {
        id: 'b',
        text: {
          ru: 'Nginx достучится до приложения по `http://api:3000`',
          en: 'Nginx reaches the app at `http://api:3000`',
        },
      },
      {
        id: 'c',
        text: {
          ru: 'Браузер на хосте открывает приложение по `http://localhost:3000`',
          en: 'A browser on the host reaches the app at `http://localhost:3000`',
        },
      },
      {
        id: 'd',
        text: {
          ru: 'Nginx должен слушать порт 8080 внутри контейнера, чтобы публикация работала',
          en: 'Nginx must listen on port 8080 inside the container for the publishing to work',
        },
      },
    ],
    correct: ['a', 'b'],
    explanation: {
      ru: '`"8080:80"` означает «порт 8080 хоста → порт 80 контейнера», поэтому nginx слушает 80 внутри, а снаружи доступен на 8080. Сервисы одного Compose-проекта видят друг друга по имени и порту контейнера, публикация для этого не нужна. У `api` порт не опубликован, поэтому с хоста он недоступен — и это хорошо: всё входящее идёт через nginx.',
      en: '`"8080:80"` means "host port 8080 → container port 80", so nginx listens on 80 inside and is reachable on 8080 from outside. Services of one Compose project see each other by name and container port; no publishing is needed for that. The `api` port is not published, so it is unreachable from the host, which is good: all incoming traffic goes through nginx.',
    },
    difficulty: 1,
  },
  {
    id: 'blank-page-after-deploy',
    kind: 'single',
    prompt: {
      ru: 'После деплоя нового образа фронтенда часть пользователей видит пустую страницу: браузер запрашивает `/assets/index-3f2a1c.js`, а такого файла в новом образе нет. Какая политика кэширования это предотвращает?',
      en: 'After a new frontend image is deployed, some users see a blank page: the browser requests `/assets/index-3f2a1c.js`, and the new image has no such file. Which caching policy prevents this?',
    },
    options: [
      {
        id: 'a',
        text: {
          ru: '`index.html` — `Cache-Control: no-cache`, файлы с хешем в имени — `max-age=31536000, immutable`',
          en: '`index.html` gets `Cache-Control: no-cache`, files with a hash in the name get `max-age=31536000, immutable`',
        },
      },
      {
        id: 'b',
        text: {
          ru: 'Всем файлам, включая `index.html`, — `expires 1y`',
          en: '`expires 1y` for every file, including `index.html`',
        },
      },
      {
        id: 'c',
        text: {
          ru: 'Отключить хеши в именах файлов, чтобы имена не менялись',
          en: 'Drop hashes from file names so the names never change',
        },
      },
      {
        id: 'd',
        text: {
          ru: '`gzip_static on`, чтобы браузер получал сжатые файлы',
          en: '`gzip_static on` so the browser gets compressed files',
        },
      },
    ],
    correct: ['a'],
    explanation: {
      ru: 'Пользователь держит закэшированный старый `index.html`, который ссылается на чанки прошлой сборки. Если `index.html` всегда перепроверяется (`no-cache`), браузер получает новую версию со ссылками на новые чанки, а сами чанки можно кэшировать навсегда: при изменении содержимого меняется имя. Год на `index.html` и есть причина проблемы. Без хешей браузер не узнает об изменении файлов, а сжатие на кэширование не влияет.',
      en: 'The user holds a cached old `index.html` that references the chunks of the previous build. If `index.html` is always revalidated (`no-cache`), the browser gets the new version that links the new chunks, and the chunks themselves can be cached forever: a content change changes the name. A year on `index.html` is exactly what causes the problem. Without hashes the browser cannot tell a file changed, and compression does not affect caching.',
    },
    difficulty: 2,
  },
];

const tasks: TaskDef[] = [
  {
    id: 'proxied-uri',
    title: { ru: 'Какой URI получит upstream', en: 'Which URI the upstream receives' },
    description: {
      ru: 'Напишите `proxiedUri(location, proxyPass, requestUri)`, которая повторяет правило `proxy_pass` для префиксного `location` и возвращает полный URL запроса к upstream.\n\n- `location` — префикс, с которого гарантированно начинается путь `requestUri` (например, `/api/`).\n- `proxyPass` — значение директивы: `http://host[:port]` с необязательной URI-частью (всё, начиная с первого `/` после хоста, даже один `/`).\n- Без URI-части `requestUri` передаётся без изменений: `origin + requestUri`.\n- С URI-частью совпавший с `location` префикс пути заменяется на эту URI-часть: `origin + uri + остаток пути`.\n- Строка запроса (`?…`) сохраняется как есть в обоих случаях.\n\nНичего не нормализуйте: двойной слеш или склеенные сегменты — именно то, что сделает nginx.',
      en: 'Write `proxiedUri(location, proxyPass, requestUri)` that follows the `proxy_pass` rule for a prefix `location` and returns the full URL of the upstream request.\n\n- `location` is a prefix that the path of `requestUri` is guaranteed to start with (for example `/api/`).\n- `proxyPass` is the directive value: `http://host[:port]` with an optional URI part (everything from the first `/` after the host, even a single `/`).\n- Without a URI part `requestUri` is passed unchanged: `origin + requestUri`.\n- With a URI part the path prefix that matched `location` is replaced with that URI part: `origin + uri + rest of the path`.\n- The query string (`?…`) is kept as is in both cases.\n\nDo not normalize anything: a double slash or glued segments are exactly what nginx would produce.',
    },
    difficulty: 2,
    language: 'javascript',
    starter: 'function proxiedUri(location, proxyPass, requestUri) {\n  return proxyPass + requestUri;\n}\n',
    solution:
      "function proxiedUri(location, proxyPass, requestUri) {\n  const match = /^(https?:\\/\\/[^/]+)(\\/.*)?$/.exec(proxyPass);\n  if (!match) throw new Error('Invalid proxy_pass: ' + proxyPass);\n  const [, origin, uri] = match;\n  if (uri === undefined) return origin + requestUri;\n  const queryStart = requestUri.indexOf('?');\n  const path = queryStart === -1 ? requestUri : requestUri.slice(0, queryStart);\n  const query = queryStart === -1 ? '' : requestUri.slice(queryStart);\n  return origin + uri + path.slice(location.length) + query;\n}\n",
    tests: `
test('without a URI part the request URI is passed unchanged', () => {
  expect(proxiedUri('/api/', 'http://backend:3000', '/api/users?id=1')).toBe('http://backend:3000/api/users?id=1');
});

test('a single slash replaces the location prefix', () => {
  expect(proxiedUri('/api/', 'http://backend:3000/', '/api/users?id=1')).toBe('http://backend:3000/users?id=1');
});

test('a longer URI part replaces the prefix', () => {
  expect(proxiedUri('/api/', 'http://backend/v2/', '/api/orders/5')).toBe('http://backend/v2/orders/5');
});

test('location without a trailing slash produces a double slash', () => {
  expect(proxiedUri('/api', 'http://backend/', '/api/users')).toBe('http://backend//users');
});

test('a URI part without a trailing slash glues segments', () => {
  expect(proxiedUri('/static/', 'http://cdn/assets', '/static/app.js')).toBe('http://cdn/assetsapp.js');
});

test('the root location', () => {
  expect(proxiedUri('/', 'http://app/', '/')).toBe('http://app/');
  expect(proxiedUri('/', 'http://app', '/login?next=%2F')).toBe('http://app/login?next=%2F');
});
`,
    hints: [
      {
        ru: 'Отделите origin (`схема://хост:порт`) от URI-части регулярным выражением; URI-часть начинается с первого `/` после хоста.',
        en: 'Split the origin (`scheme://host:port`) from the URI part with a regular expression; the URI part starts at the first `/` after the host.',
      },
      {
        ru: 'Замена касается только пути: отрежьте строку запроса до замены и добавьте её обратно в конце.',
        en: 'The replacement touches only the path: cut the query string off before replacing and append it back at the end.',
      },
    ],
  },
  {
    id: 'nginx-compose-stack',
    title: { ru: 'Compose: nginx перед API', en: 'Compose: nginx in front of an API' },
    description: {
      ru: 'Перепишите `compose.yaml` так, чтобы наружу смотрел только nginx, а он стартовал после того, как API стал здоровым. Отступы — два пробела.\n\n- `web`: образ `nginx` с конкретным тегом (например, `nginx:1.27-alpine`), публикует порт контейнера `80` (например, `"8080:80"`), монтирует `./nginx.conf` в `/etc/nginx/conf.d/default.conf` только для чтения (`:ro`), зависит от `api` с `condition: service_healthy`.\n- `api`: собирается из `./api`, **не** публикует порты, имеет `healthcheck` с `test`, `interval` и `retries`.',
      en: 'Rewrite `compose.yaml` so that only nginx is exposed and it starts after the API is healthy. Use two-space indentation.\n\n- `web`: an `nginx` image with a specific tag (for example `nginx:1.27-alpine`), publishes container port `80` (for example `"8080:80"`), mounts `./nginx.conf` at `/etc/nginx/conf.d/default.conf` read-only (`:ro`), depends on `api` with `condition: service_healthy`.\n- `api`: built from `./api`, does **not** publish ports, has a `healthcheck` with `test`, `interval` and `retries`.',
    },
    difficulty: 2,
    language: 'text',
    syntax: 'yaml',
    starter:
      'services:\n  web:\n    image: nginx\n    ports:\n      - "8080:80"\n    volumes:\n      - ./nginx.conf:/etc/nginx/conf.d/default.conf\n    depends_on:\n      - api\n  api:\n    build: ./api\n    ports:\n      - "3000:3000"\n',
    solution:
      'services:\n  web:\n    image: nginx:1.27-alpine\n    ports:\n      - "8080:80"\n    volumes:\n      - ./nginx.conf:/etc/nginx/conf.d/default.conf:ro\n    depends_on:\n      api:\n        condition: service_healthy\n    restart: unless-stopped\n  api:\n    build: ./api\n    environment:\n      PORT: "3000"\n    healthcheck:\n      test: ["CMD", "wget", "-qO-", "http://localhost:3000/health"]\n      interval: 10s\n      timeout: 3s\n      retries: 5\n      start_period: 10s\n    restart: unless-stopped\n',
    tests: String.raw`
const lines = source.replace(/\r/g, '').split('\n');

function block(name) {
  const start = lines.findIndex((line) => line === '  ' + name + ':' || line.startsWith('  ' + name + ': '));
  if (start === -1) return '';
  const body = [];
  for (let i = start + 1; i < lines.length; i++) {
    if (/^ {0,2}\S/.test(lines[i])) break;
    body.push(lines[i]);
  }
  return body.join('\n');
}

test('declares both services under services:', () => {
  expect(source).toMatch(/^services:\s*$/m);
  expect(block('web')).not.toBe('');
  expect(block('api')).not.toBe('');
});

test('web uses a pinned nginx image and publishes port 80', () => {
  const web = block('web');
  expect(web).toMatch(/^\s+image:\s*["']?nginx:[\w.-]+["']?\s*$/m);
  expect(web).toMatch(/^\s+-\s*["']?(?:[\d.]+:)?\d+:80["']?\s*$/m);
});

test('web mounts nginx.conf read-only', () => {
  expect(block('web')).toMatch(/\.\/nginx\.conf:\/etc\/nginx\/conf\.d\/default\.conf:ro\b/);
});

test('web waits for a healthy api', () => {
  expect(block('web')).toMatch(/depends_on:\s*\n\s+api:\s*\n\s+condition:\s*service_healthy/);
});

test('api is built from ./api and publishes no ports', () => {
  const api = block('api');
  expect(api).toMatch(/^\s+build:\s*["']?\.\/api["']?\s*$/m);
  expect(api).not.toMatch(/^\s+ports:/m);
});

test('api has a healthcheck with test, interval and retries', () => {
  const api = block('api');
  expect(api).toMatch(/^\s+healthcheck:\s*$/m);
  expect(api).toMatch(/^\s+test:\s*\S/m);
  expect(api).toMatch(/^\s+interval:\s*\d+(?:ms|s|m)\s*$/m);
  expect(api).toMatch(/^\s+retries:\s*\d+\s*$/m);
});
`,
    hints: [
      {
        ru: 'Короткая форма `depends_on: [api]` ждёт только запуска контейнера; для условия нужна длинная форма с `condition`.',
        en: 'The short form `depends_on: [api]` waits only for the container to start; a condition needs the long form with `condition`.',
      },
      {
        ru: 'Сервисы одной Compose-сети видят друг друга по имени, поэтому `api` не нужен `ports`.',
        en: 'Services on one Compose network see each other by name, so `api` needs no `ports`.',
      },
    ],
  },
];

export const dockerNginx: TopicDef = {
  id: 'docker-nginx',
  title: { ru: 'Docker и Nginx', en: 'Docker & Nginx' },
  summary: {
    ru: 'Контейнеры, образы и слои, Dockerfile, multi-stage, Compose, сети; Nginx: конфигурация, проксирование, кэш, TLS.',
    en: 'Containers, images and layers, Dockerfile, multi-stage builds, Compose, networking; Nginx: configuration, proxying, caching, TLS.',
  },
  badge: 'Dk',
  hue: 200,
  sections: [dockerBasics, dockerfile, imageOptimization, runtimeCompose, nginxConfig, nginxProxy, nginxProduction],
  quiz,
  tasks,
};
