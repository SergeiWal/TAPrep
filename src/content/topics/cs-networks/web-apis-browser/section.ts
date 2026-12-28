import type { SectionDef } from '../../../types';

export const webApisBrowser: SectionDef = {
  id: 'web-apis-browser',
  title: { ru: 'API, real-time и браузер', en: 'APIs, real-time and the browser' },
  summary: {
    ru: 'Опрос, SSE и WebSocket, REST, GraphQL и gRPC, путь от URL до страницы и конвейер рендеринга браузера.',
    en: 'Polling, SSE and WebSockets, REST, GraphQL and gRPC, the path from a URL to a page and the browser rendering pipeline.',
  },
  articles: [
    {
      id: 'realtime-transports',
      title: { ru: 'WebSocket, SSE и long polling', en: 'WebSockets, SSE and long polling' },
      summary: {
        ru: 'Короткий и длинный опрос, формат text/event-stream и Last-Event-ID, рукопожатие WebSocket, переподключение, heartbeat и выбор транспорта.',
        en: 'Short and long polling, the text/event-stream format and Last-Event-ID, the WebSocket handshake, reconnection, heartbeats and choosing a transport.',
      },
      sources: [
        { title: 'HTML Standard — Server-sent events', url: 'https://html.spec.whatwg.org/multipage/server-sent-events.html' },
        { title: 'RFC 6455 — The WebSocket Protocol', url: 'https://www.rfc-editor.org/rfc/rfc6455' },
        { title: 'MDN — Using server-sent events', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events' },
        { title: 'MDN — The WebSocket API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API' },
      ],
      quiz: [
        {
          id: 'pick-transport',
          kind: 'single',
          prompt: {
            ru: 'Нужно показывать уведомления и ленту обновлений; клиент только слушает, важно автоматическое переподключение с досылкой пропущенного. Что проще всего?',
            en: 'You need to show notifications and an update feed; the client only listens, and automatic reconnection with replay of missed events matters. What is simplest?',
          },
          options: [
            { id: 'a', text: { ru: 'SSE через `EventSource`', en: 'SSE via `EventSource`' } },
            { id: 'b', text: { ru: 'WebSocket', en: 'WebSocket' } },
            { id: 'c', text: { ru: 'Короткий опрос раз в секунду', en: 'Short polling every second' } },
            { id: 'd', text: { ru: 'gRPC с двунаправленным потоком', en: 'gRPC bidirectional streaming' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'SSE — односторонний поток поверх HTTP, `EventSource` сам переподключается и отправляет `Last-Event-ID`. WebSocket справится, но переподключение и досылку придётся писать вручную; опрос расточителен; gRPC в браузере напрямую недоступен.',
            en: 'SSE is a one-way stream over HTTP, and `EventSource` reconnects by itself and sends `Last-Event-ID`. WebSocket works too, but reconnection and replay are manual; polling is wasteful; gRPC is not directly available in browsers.',
          },
          difficulty: 1,
        },
        {
          id: 'ws-handshake',
          kind: 'single',
          prompt: {
            ru: 'Каким ответом сервер принимает рукопожатие WebSocket?',
            en: 'Which response does a server use to accept a WebSocket handshake?',
          },
          options: [
            { id: 'a', text: '`101 Switching Protocols` + `Sec-WebSocket-Accept`' },
            { id: 'b', text: '`200 OK` + `Content-Type: websocket`' },
            { id: 'c', text: '`204 No Content`' },
            { id: 'd', text: '`426 Upgrade Required`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Клиент отправляет GET с `Upgrade: websocket` и `Sec-WebSocket-Key`, сервер отвечает 101 и `Sec-WebSocket-Accept`, вычисленным из ключа. После этого по соединению идут кадры WebSocket. `426` сервер вернул бы, требуя апгрейда.',
            en: 'The client sends a GET with `Upgrade: websocket` and `Sec-WebSocket-Key`; the server answers 101 with `Sec-WebSocket-Accept` derived from the key. WebSocket frames follow on the connection. `426` is what a server returns to demand an upgrade.',
          },
          difficulty: 1,
        },
        {
          id: 'sse-format',
          kind: 'single',
          prompt: {
            ru: 'Какое событие получит `EventSource` из этого фрагмента потока?\n\n```\nevent: tick\ndata: a\ndata: b\n\n```',
            en: 'Which event does `EventSource` receive from this stream fragment?\n\n```\nevent: tick\ndata: a\ndata: b\n\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Событие типа `tick` с `data` = `"a\\nb"`', en: 'An event of type `tick` with `data` = `"a\\nb"`' } },
            { id: 'b', text: { ru: 'Два события `message`: `a` и `b`', en: 'Two `message` events: `a` and `b`' } },
            { id: 'c', text: { ru: 'Событие `tick` с `data` = `"b"`', en: 'A `tick` event with `data` = `"b"`' } },
            { id: 'd', text: { ru: 'Ничего: нет поля `id`', en: 'Nothing: there is no `id` field' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Событие завершает пустая строка. Несколько строк `data` склеиваются через перевод строки, `event` задаёт тип (иначе был бы `message`). Поле `id` необязательно.',
            en: 'A blank line ends the event. Several `data` lines are joined with a newline, and `event` sets the type (otherwise it would be `message`). The `id` field is optional.',
          },
          difficulty: 2,
        },
        {
          id: 'ws-not-builtin',
          kind: 'multiple',
          prompt: {
            ru: 'Что приложению с WebSocket нужно реализовать самому?',
            en: 'What must an application using WebSocket implement itself?',
          },
          options: [
            { id: 'a', text: { ru: 'Переподключение с экспоненциальной задержкой', en: 'Reconnection with exponential backoff' } },
            { id: 'b', text: { ru: 'Досылку пропущенных сообщений после переподключения', en: 'Recovering missed messages after reconnecting' } },
            { id: 'c', text: { ru: 'Проверку `Origin` на сервере', en: 'Checking `Origin` on the server' } },
            { id: 'd', text: { ru: 'Разбиение на кадры и маскирование', en: 'Framing and masking' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Кадры и маскирование делает браузер и библиотека сервера. Переподключение, восстановление состояния и защита от межсайтового перехвата (проверка `Origin`, ведь CORS к WebSocket не применяется) — задача приложения.',
            en: 'The browser and the server library handle framing and masking. Reconnection, state recovery and protection from cross-site hijacking (checking `Origin`, since CORS does not apply to WebSocket) are up to the application.',
          },
          difficulty: 2,
        },
        {
          id: 'thundering-herd',
          kind: 'single',
          prompt: {
            ru: 'После перезапуска сервера 100 000 клиентов переподключаются ровно через 1, 2, 4, 8 с. Что не так?',
            en: 'After a server restart 100,000 clients reconnect at exactly 1, 2, 4, 8 s. What is wrong?',
          },
          options: [
            { id: 'a', text: { ru: 'Все приходят одновременно волнами; нужен случайный разброс (jitter)', en: 'Everyone arrives at the same moments in waves; jitter is needed' } },
            { id: 'b', text: { ru: 'Задержки должны уменьшаться', en: 'The delays should decrease' } },
            { id: 'c', text: { ru: 'Переподключаться нужно мгновенно', en: 'Reconnection should be instant' } },
            { id: 'd', text: { ru: 'Ничего, это правильная экспоненциальная задержка', en: 'Nothing, this is correct exponential backoff' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Экспоненциальная задержка без случайности синхронизирует клиентов, и сервер получает пики нагрузки. «Полный jitter» — случайная задержка от 0 до текущего предела — размазывает переподключения по времени.',
            en: 'Exponential backoff without randomness keeps clients in sync, so the server gets load spikes. "Full jitter" — a random delay between 0 and the current cap — spreads reconnections over time.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'sse-parser',
          title: { ru: 'Парсер потока SSE', en: 'SSE stream parser' },
          description: {
            ru: 'Напишите `createSseParser(onEvent)`, возвращающую объект с методом `push(chunk)`. Куски текста приходят как угодно разрезанными, даже посреди строки или между `\\r` и `\\n`. Строки заканчиваются `\\n` или `\\r\\n`. Правила:\n\n- строка, начинающаяся с `:`, — комментарий, игнорируется;\n- иначе поле — часть до первого `:`, значение — после него (один ведущий пробел удаляется); строка без `:` — поле с пустым значением;\n- `data` добавляет строку данных; `event` задаёт тип; `id` задаёт последний id (он сохраняется между событиями); остальные поля игнорируются;\n- пустая строка: если строк данных не было — просто сбросить тип; иначе вызвать `onEvent({ type, data, id })`, где `type` — тип или `\'message\'`, `data` — строки данных через `\\n`, `id` — последний id или `\'\'`; затем сбросить данные и тип.',
            en: "Write `createSseParser(onEvent)` returning an object with a `push(chunk)` method. Chunks of text arrive split anywhere, even mid-line or between `\\r` and `\\n`. Lines end with `\\n` or `\\r\\n`. Rules:\n\n- a line starting with `:` is a comment and is ignored;\n- otherwise the field is the part before the first `:` and the value is the part after it (one leading space removed); a line without `:` is a field with an empty value;\n- `data` appends a data line; `event` sets the type; `id` sets the last id (it persists across events); other fields are ignored;\n- a blank line: if there were no data lines, just reset the type; otherwise call `onEvent({ type, data, id })` where `type` is the type or `'message'`, `data` is the data lines joined with `\\n`, `id` is the last id or `''`; then reset the data and the type.",
          },
          difficulty: 3,
          language: 'javascript',
          starter: "function createSseParser(onEvent) {\n  return {\n    push(chunk) {\n      for (const block of chunk.split('\\n\\n')) {\n        const data = block.replace('data: ', '');\n        if (data) onEvent({ type: 'message', data, id: '' });\n      }\n    },\n  };\n}\n",
          solution:
            "function createSseParser(onEvent) {\n  let buffer = '';\n  let dataLines = [];\n  let type = '';\n  let lastId = '';\n  const processLine = (line) => {\n    if (line === '') {\n      if (dataLines.length > 0) onEvent({ type: type || 'message', data: dataLines.join('\\n'), id: lastId });\n      dataLines = [];\n      type = '';\n      return;\n    }\n    if (line.startsWith(':')) return;\n    const colon = line.indexOf(':');\n    const field = colon === -1 ? line : line.slice(0, colon);\n    let value = colon === -1 ? '' : line.slice(colon + 1);\n    if (value.startsWith(' ')) value = value.slice(1);\n    if (field === 'data') dataLines.push(value);\n    else if (field === 'event') type = value;\n    else if (field === 'id') lastId = value;\n  };\n  return {\n    push(chunk) {\n      buffer += chunk;\n      let newline;\n      while ((newline = buffer.indexOf('\\n')) !== -1) {\n        let line = buffer.slice(0, newline);\n        buffer = buffer.slice(newline + 1);\n        if (line.endsWith('\\r')) line = line.slice(0, -1);\n        processLine(line);\n      }\n    },\n  };\n}\n",
          tests: `
const collect = () => { const events = []; return { events, parser: createSseParser((e) => events.push(e)) }; };

test('a simple event', () => {
  const { events, parser } = collect();
  parser.push('data: hello\\n\\n');
  expect(events).toEqual([{ type: 'message', data: 'hello', id: '' }]);
});

test('event type, id and multi-line data', () => {
  const { events, parser } = collect();
  parser.push('id: 7\\nevent: price\\ndata: line 1\\ndata: line 2\\n\\n');
  expect(events).toEqual([{ type: 'price', data: 'line 1\\nline 2', id: '7' }]);
});

test('chunks split anywhere, including CRLF', () => {
  const { events, parser } = collect();
  const stream = 'data: {"a":1}\\r\\n\\r\\nevent: up\\r\\ndata: x\\r\\n\\r\\n';
  for (const char of stream) parser.push(char);
  expect(events).toEqual([
    { type: 'message', data: '{"a":1}', id: '' },
    { type: 'up', data: 'x', id: '' },
  ]);
});

test('comments, unknown fields and blank lines without data', () => {
  const { events, parser } = collect();
  parser.push(': heartbeat\\n\\nretry: 3000\\nfoo: bar\\n\\nevent: lonely\\n\\ndata: after\\n\\n');
  expect(events).toEqual([{ type: 'message', data: 'after', id: '' }]);
});

test('the id persists and the type resets', () => {
  const { events, parser } = collect();
  parser.push('id: 1\\nevent: a\\ndata: one\\n\\ndata: two\\n\\n');
  expect(events).toEqual([
    { type: 'a', data: 'one', id: '1' },
    { type: 'message', data: 'two', id: '1' },
  ]);
});

test('only one leading space is removed; no colon means an empty value', () => {
  const { events, parser } = collect();
  parser.push('data:  two spaces\\ndata\\ndata:no-space\\n\\n');
  expect(events).toEqual([{ type: 'message', data: ' two spaces\\n\\nno-space', id: '' }]);
});

test('an incomplete event is not dispatched yet', () => {
  const { events, parser } = collect();
  parser.push('data: partial\\n');
  expect(events).toEqual([]);
  parser.push('\\n');
  expect(events).toHaveLength(1);
});
`,
          hints: [
            { ru: 'Копите входящий текст в буфере и обрабатывайте только полные строки до `\\n`; у строки отрезайте завершающий `\\r`.', en: 'Accumulate input in a buffer and process only complete lines up to `\\n`; strip a trailing `\\r` from each line.' },
          ],
        },
        {
          id: 'backoff-jitter',
          title: { ru: 'Задержки переподключения с jitter', en: 'Reconnect delays with jitter' },
          description: {
            ru: 'Напишите `backoffDelays(attempts, { base, max, random })`: вернуть массив из `attempts` задержек в мс по схеме «полный jitter». Для попытки `i` (с нуля) предел `cap = Math.min(max, base * 2 ** i)`, задержка `Math.floor(random() * cap)`. `random` — функция, возвращающая число в `[0, 1)` (тесты передают предсказуемую).',
            en: 'Write `backoffDelays(attempts, { base, max, random })`: return an array of `attempts` delays in ms using "full jitter". For attempt `i` (zero-based) the cap is `cap = Math.min(max, base * 2 ** i)` and the delay is `Math.floor(random() * cap)`. `random` is a function returning a number in `[0, 1)` (the tests pass a predictable one).',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function backoffDelays(attempts, { base, max, random }) {\n  return Array.from({ length: attempts }, (_, i) => base * 2 ** i);\n}\n',
          solution:
            'function backoffDelays(attempts, { base, max, random }) {\n  return Array.from({ length: attempts }, (_, i) => Math.floor(random() * Math.min(max, base * 2 ** i)));\n}\n',
          tests: `
test('caps grow exponentially and stop at max', () => {
  expect(backoffDelays(6, { base: 100, max: 1000, random: () => 0.999999 })).toEqual([99, 199, 399, 799, 999, 999]);
});

test('jitter scales each cap', () => {
  expect(backoffDelays(4, { base: 1000, max: 30000, random: () => 0.5 })).toEqual([500, 1000, 2000, 4000]);
});

test('uses a fresh random value per attempt', () => {
  const values = [0.1, 0.9, 0.25];
  let i = 0;
  const random = () => values[i++];
  expect(backoffDelays(3, { base: 1000, max: 10000, random })).toEqual([100, 1800, 1000]);
});

test('zero attempts', () => {
  expect(backoffDelays(0, { base: 1, max: 1, random: Math.random })).toEqual([]);
});
`,
          hints: [
            { ru: 'Сначала вычислите предел попытки, затем умножьте его на `random()` и округлите вниз.', en: 'Compute the cap for the attempt first, then multiply it by `random()` and round down.' },
          ],
        },
      ],
    },
    {
      id: 'api-styles',
      title: { ru: 'REST, GraphQL и gRPC', en: 'REST, GraphQL and gRPC' },
      summary: {
        ru: 'Ресурсы и ограничения REST, схема и издержки GraphQL (кэш, N+1), gRPC и gRPC-Web, пагинация смещением и курсором.',
        en: 'REST resources and constraints, the GraphQL schema and its costs (caching, N+1), gRPC and gRPC-Web, offset and cursor pagination.',
      },
      sources: [
        { title: 'Roy Fielding — REST (dissertation, chapter 5)', url: 'https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm' },
        { title: 'GraphQL — Learn', url: 'https://graphql.org/learn/' },
        { title: 'gRPC — Introduction', url: 'https://grpc.io/docs/what-is-grpc/introduction/' },
        { title: 'RFC 8288 — Web Linking', url: 'https://www.rfc-editor.org/rfc/rfc8288' },
      ],
      quiz: [
        {
          id: 'over-under',
          kind: 'single',
          prompt: {
            ru: 'Экрану нужны имя пользователя и названия трёх последних заказов. REST отдаёт полный профиль (40 полей) и требует отдельных запросов за заказами и товарами. Как называются эти проблемы?',
            en: 'A screen needs a user’s name and the titles of their last three orders. REST returns the full profile (40 fields) and requires separate requests for orders and products. What are these problems called?',
          },
          options: [
            { id: 'a', text: { ru: 'Избыточная и недостаточная выборка', en: 'Over-fetching and under-fetching' } },
            { id: 'b', text: { ru: 'Проблема N+1 и гонка данных', en: 'The N+1 problem and a data race' } },
            { id: 'c', text: { ru: 'Блокировка начала очереди', en: 'Head-of-line blocking' } },
            { id: 'd', text: { ru: 'Отравление кэша', en: 'Cache poisoning' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Лишние поля — избыточная выборка, необходимость нескольких кругов — недостаточная. GraphQL решает обе: клиент запрашивает ровно нужную форму за один запрос. N+1 — проблема резолверов на сервере.',
            en: 'Extra fields are over-fetching; needing several round trips is under-fetching. GraphQL addresses both: the client asks for exactly the needed shape in one request. N+1 is a server-side resolver problem.',
          },
          difficulty: 1,
        },
        {
          id: 'n-plus-one',
          kind: 'single',
          prompt: {
            ru: 'Запрос GraphQL получает 50 пользователей, и для каждого резолвер `orders` делает отдельный SQL-запрос. Как это исправляют?',
            en: 'A GraphQL query fetches 50 users, and the `orders` resolver runs a separate SQL query for each one. How is this fixed?',
          },
          options: [
            { id: 'a', text: { ru: 'DataLoader: собирает id за один тик и делает один пакетный запрос `WHERE user_id IN (...)`', en: 'DataLoader: collects ids within one tick and makes one batched `WHERE user_id IN (...)` query' } },
            { id: 'b', text: { ru: 'Кэшированием ответа на CDN', en: 'Caching the response on a CDN' } },
            { id: 'c', text: { ru: 'Переходом на HTTP/2', en: 'Switching to HTTP/2' } },
            { id: 'd', text: { ru: 'Увеличением пула соединений с базой', en: 'Increasing the database connection pool' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Это проблема N+1: 1 запрос за списком и N за связанными данными. DataLoader группирует загрузки в рамках запроса. CDN, HTTP/2 и пул соединений не уменьшают число SQL-запросов.',
            en: 'This is N+1: 1 query for the list and N for related data. DataLoader batches loads within a request. A CDN, HTTP/2 and a bigger pool do not reduce the number of SQL queries.',
          },
          difficulty: 2,
        },
        {
          id: 'graphql-caching',
          kind: 'single',
          prompt: {
            ru: 'Почему ответы GraphQL сложно кэшировать на CDN и что помогает?',
            en: 'Why are GraphQL responses hard to cache on a CDN, and what helps?',
          },
          options: [
            { id: 'a', text: { ru: 'Запросы обычно идут POST на один URL; persisted queries (хеш запроса через GET) делают их кэшируемыми', en: 'Queries usually go as POST to one URL; persisted queries (a query hash via GET) make them cacheable' } },
            { id: 'b', text: { ru: 'GraphQL запрещает заголовок `Cache-Control`', en: 'GraphQL forbids the `Cache-Control` header' } },
            { id: 'c', text: { ru: 'Ответы GraphQL двоичные', en: 'GraphQL responses are binary' } },
            { id: 'd', text: { ru: 'CDN не поддерживают JSON', en: 'CDNs do not support JSON' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Ключ кэша HTTP — метод и URL, а у POST-запросов к `/graphql` он одинаков и тело не учитывается. Persisted queries превращают запрос в GET с коротким идентификатором и заодно запрещают произвольные запросы.',
            en: 'An HTTP cache key is method plus URL, which is the same for every POST to `/graphql`, and the body is ignored. Persisted queries turn the query into a GET with a short id and also block arbitrary queries.',
          },
          difficulty: 2,
        },
        {
          id: 'grpc-browser',
          kind: 'multiple',
          prompt: {
            ru: 'Какие утверждения о gRPC верны?',
            en: 'Which statements about gRPC are true?',
          },
          options: [
            { id: 'a', text: { ru: 'Работает поверх HTTP/2 и сериализует сообщения в Protocol Buffers', en: 'It runs over HTTP/2 and serialises messages with Protocol Buffers' } },
            { id: 'b', text: { ru: 'Поддерживает унарные вызовы и три вида потоков', en: 'It supports unary calls and three kinds of streaming' } },
            { id: 'c', text: { ru: 'Браузер вызывает его напрямую через `fetch` без прокси и специальных протоколов', en: 'Browsers call it directly with `fetch` without a proxy or a special protocol' } },
            { id: 'd', text: { ru: 'Контракт описывается в файлах `.proto`', en: 'The contract is described in `.proto` files' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Браузерные API не дают управлять кадрами и трейлерами HTTP/2, поэтому нужен gRPC-Web через прокси или протокол Connect. Остальное — основа gRPC.',
            en: 'Browser APIs do not expose HTTP/2 frames and trailers, so gRPC-Web through a proxy or the Connect protocol is needed. The rest describes gRPC’s core.',
          },
          difficulty: 2,
        },
        {
          id: 'offset-pagination',
          kind: 'single',
          prompt: {
            ru: 'Лента новостей использует `?offset=20&limit=20`. Пока пользователь читал первую страницу, вверху появились 3 новых поста. Что он увидит на второй странице?',
            en: 'A news feed uses `?offset=20&limit=20`. While the user read page one, 3 new posts appeared at the top. What does page two show?',
          },
          options: [
            { id: 'a', text: { ru: 'Три последних поста первой страницы повторятся', en: 'The last three posts of page one appear again' } },
            { id: 'b', text: { ru: 'Ровно следующие 20 постов', en: 'Exactly the next 20 posts' } },
            { id: 'c', text: { ru: 'Три поста будут пропущены', en: 'Three posts are skipped' } },
            { id: 'd', text: { ru: 'Ошибку 409', en: 'A 409 error' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Новые посты сдвинули всё вниз на 3, и позиции 21–23 теперь занимают уже показанные посты. Курсорная пагинация («после поста с id X») устойчива к вставкам. Пропуски случаются при удалениях.',
            en: 'New posts shifted everything down by 3, so positions 21–23 now hold posts already shown. Cursor pagination ("after post id X") is stable under inserts. Skips happen on deletions.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'parse-link-header',
          title: { ru: 'Разбор заголовка Link', en: 'Parse the Link header' },
          description: {
            ru: 'Напишите `parseLinkHeader(header)` для заголовка пагинации `Link` (RFC 8288), например `<https://api.example.com/items?page=3>; rel="next", <https://api.example.com/items?page=9>; rel="last"`. Вернуть объект `{ [rel]: url }`. Правила: URL — внутри `<…>` и может содержать запятые и `;`; параметры через `;`, имя параметра без учёта регистра, значение `rel` в кавычках или без; `rel` может содержать несколько значений через пробел (`rel="next last"`) — каждое получает этот URL; значения `rel` приводятся к нижнему регистру; при повторе `rel` побеждает первое вхождение; записи без `rel` пропускаются; пустой или отсутствующий заголовок даёт `{}`.',
            en: 'Write `parseLinkHeader(header)` for the pagination `Link` header (RFC 8288), e.g. `<https://api.example.com/items?page=3>; rel="next", <https://api.example.com/items?page=9>; rel="last"`. Return an object `{ [rel]: url }`. Rules: the URL is inside `<…>` and may contain commas and `;`; parameters are separated by `;`, parameter names are case-insensitive, the `rel` value is quoted or not; `rel` may hold several space-separated values (`rel="next last"`), each of which maps to that URL; `rel` values are lower-cased; for a repeated `rel` the first occurrence wins; entries without `rel` are skipped; an empty or missing header gives `{}`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: "function parseLinkHeader(header) {\n  const result = {};\n  for (const part of (header || '').split(',')) {\n    const [url, rel] = part.split(';');\n    if (rel) result[rel.trim().slice(5, -1)] = url.trim().slice(1, -1);\n  }\n  return result;\n}\n",
          solution:
            "function parseLinkHeader(header) {\n  const result = {};\n  if (!header) return result;\n  const entry = /<([^>]*)>((?:\\s*;\\s*[^;,=\\s]+\\s*(?:=\\s*(?:\"[^\"]*\"|[^;,]*))?)*)/g;\n  let match;\n  while ((match = entry.exec(header)) !== null) {\n    const url = match[1];\n    const params = match[2];\n    const relMatch = /;\\s*rel\\s*=\\s*(?:\"([^\"]*)\"|([^;,\\s]+))/i.exec(params);\n    if (!relMatch) continue;\n    const relValue = relMatch[1] !== undefined ? relMatch[1] : relMatch[2];\n    for (const rel of relValue.trim().toLowerCase().split(/\\s+/)) {\n      if (rel && !(rel in result)) result[rel] = url;\n    }\n  }\n  return result;\n}\n",
          tests: `
test('next and last', () => {
  const header = '<https://api.example.com/items?page=3>; rel="next", <https://api.example.com/items?page=9>; rel="last"';
  expect(parseLinkHeader(header)).toEqual({
    next: 'https://api.example.com/items?page=3',
    last: 'https://api.example.com/items?page=9',
  });
});

test('URLs with commas and semicolons', () => {
  const header = '<https://api.example.com/search?q=a,b;c&page=2>; rel=next';
  expect(parseLinkHeader(header)).toEqual({ next: 'https://api.example.com/search?q=a,b;c&page=2' });
});

test('several rels, extra params, case and spacing', () => {
  const header = '<https://x.test/p/1>;title="First, page";REL="First Prev" ,  <https://x.test/p/5> ; type="text/html"; rel = "Next"';
  expect(parseLinkHeader(header)).toEqual({
    first: 'https://x.test/p/1',
    prev: 'https://x.test/p/1',
    next: 'https://x.test/p/5',
  });
});

test('first occurrence wins, entries without rel are skipped', () => {
  const header = '<https://a.test/1>; rel="next", <https://a.test/2>; rel="next", <https://a.test/3>; title="x"';
  expect(parseLinkHeader(header)).toEqual({ next: 'https://a.test/1' });
});

test('empty input', () => {
  expect(parseLinkHeader('')).toEqual({});
  expect(parseLinkHeader(undefined)).toEqual({});
});
`,
          hints: [
            { ru: 'Не делите строку по запятым: ищите записи регулярным выражением, начинающимся с `<([^>]*)>`, а параметр `rel` — внутри хвоста записи.', en: 'Do not split on commas: find entries with a regex starting with `<([^>]*)>`, then look for the `rel` parameter in the entry’s tail.' },
          ],
        },
      ],
    },
    {
      id: 'url-to-page',
      title: { ru: 'Что происходит, когда вы вводите URL', en: 'What happens when you type a URL' },
      summary: {
        ru: 'Путь от адресной строки до пикселей: HSTS и service worker, DNS, TCP и TLS, запрос и редиректы, разбор, сканер предзагрузки и события загрузки.',
        en: 'The path from the address bar to pixels: HSTS and service workers, DNS, TCP and TLS, the request and redirects, parsing, the preload scanner and load events.',
      },
      sources: [
        { title: 'MDN — How browsers work', url: 'https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work' },
        { title: 'Chrome for Developers — Inside look at modern web browser (part 2)', url: 'https://developer.chrome.com/blog/inside-browser-part2' },
        { title: 'web.dev — Critical rendering path', url: 'https://web.dev/learn/performance/understanding-the-critical-path' },
        { title: 'What happens when… (GitHub)', url: 'https://github.com/alex/what-happens-when' },
      ],
      quiz: [
        {
          id: 'order-of-steps',
          kind: 'single',
          prompt: {
            ru: 'Пользователь вводит `example.com`, сайт с HSTS в preload-списке, без кэшей. Какой порядок верен?',
            en: 'A user types `example.com`, an HSTS-preloaded site, with empty caches. Which order is correct?',
          },
          options: [
            { id: 'a', text: { ru: 'Замена на `https://` → DNS → TCP → TLS → HTTP-запрос → разбор HTML', en: 'Rewrite to `https://` → DNS → TCP → TLS → HTTP request → HTML parsing' } },
            { id: 'b', text: { ru: 'DNS → HTTP-запрос по `http://` → редирект 301 → TLS', en: 'DNS → HTTP request over `http://` → 301 redirect → TLS' } },
            { id: 'c', text: { ru: 'TLS → DNS → TCP → HTTP', en: 'TLS → DNS → TCP → HTTP' } },
            { id: 'd', text: { ru: 'Разбор HTML → DNS → TCP', en: 'HTML parsing → DNS → TCP' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Preload-список применяется до сети: незашифрованного запроса не будет вовсе. Затем IP через DNS, соединение TCP, поверх него TLS и запрос. Вариант с редиректом — путь сайта без HSTS.',
            en: 'The preload list applies before any network activity, so no plain request is made. Then DNS for the IP, a TCP connection, TLS on top and the request. The redirect path is what a site without HSTS gets.',
          },
          difficulty: 1,
        },
        {
          id: 'redirect-cost',
          kind: 'single',
          prompt: {
            ru: 'Ссылка ведёт на `http://example.com`, оттуда 301 на `https://example.com`, оттуда 301 на `https://www.example.com`. Почему это дорого на мобильной сети?',
            en: 'A link points to `http://example.com`, which 301s to `https://example.com`, which 301s to `https://www.example.com`. Why is that expensive on mobile?',
          },
          options: [
            { id: 'a', text: { ru: 'Каждый шаг — новые RTT: соединения, рукопожатия TLS и, для `www`, ещё один DNS-запрос', en: 'Every hop costs RTTs: connections, TLS handshakes and, for `www`, another DNS lookup' } },
            { id: 'b', text: { ru: 'Браузеры кэшируют только последний редирект', en: 'Browsers only cache the last redirect' } },
            { id: 'c', text: { ru: '301 запрещён для HTTPS', en: '301 is forbidden for HTTPS' } },
            { id: 'd', text: { ru: 'Это не дорого: редиректы обрабатываются локально', en: 'It is not expensive: redirects are handled locally' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Переход на новую схему или хост — новое соединение со всеми рукопожатиями; при RTT 100 мс цепочка легко добавляет полсекунды до первого байта HTML. Ссылайтесь сразу на конечный URL и включите HSTS.',
            en: 'A new scheme or host means a new connection with all its handshakes; at a 100 ms RTT the chain easily adds half a second before the first HTML byte. Link to the final URL and enable HSTS.',
          },
          difficulty: 2,
        },
        {
          id: 'preload-scanner',
          kind: 'single',
          prompt: {
            ru: 'Что делает сканер предзагрузки (preload scanner)?',
            en: 'What does the preload scanner do?',
          },
          options: [
            { id: 'a', text: { ru: 'Пока основной парсер заблокирован скриптом, просматривает разметку дальше и заранее запускает загрузку найденных ресурсов', en: 'While the main parser is blocked by a script, it reads ahead in the markup and starts fetching discovered resources early' } },
            { id: 'b', text: { ru: 'Выполняет скрипты с атрибутом `async`', en: 'It executes `async` scripts' } },
            { id: 'c', text: { ru: 'Строит CSSOM', en: 'It builds the CSSOM' } },
            { id: 'd', text: { ru: 'Проверяет сертификат', en: 'It checks the certificate' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Сканер не строит DOM и не выполняет код — он только находит `src` и `href` в сырой разметке. Поэтому ресурсы, которые вставляет JavaScript или прячет CSS (`background-image`), он не видит, и для них полезен `preload`.',
            en: 'The scanner builds no DOM and runs no code; it only finds `src` and `href` in raw markup. Resources inserted by JavaScript or hidden in CSS (`background-image`) are invisible to it, which is where `preload` helps.',
          },
          difficulty: 2,
        },
        {
          id: 'dcl-vs-load',
          kind: 'single',
          prompt: {
            ru: 'Чем `DOMContentLoaded` отличается от `load`?',
            en: 'How does `DOMContentLoaded` differ from `load`?',
          },
          options: [
            { id: 'a', text: { ru: '`DOMContentLoaded` — HTML разобран и отложенные скрипты выполнены; `load` — загружены и все подресурсы (картинки, iframe, стили)', en: '`DOMContentLoaded` — HTML parsed and deferred scripts run; `load` — all subresources (images, iframes, styles) are loaded too' } },
            { id: 'b', text: { ru: 'Это одно и то же событие', en: 'They are the same event' } },
            { id: 'c', text: { ru: '`load` срабатывает раньше', en: '`load` fires earlier' } },
            { id: 'd', text: { ru: '`DOMContentLoaded` ждёт картинок', en: '`DOMContentLoaded` waits for images' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`DOMContentLoaded` не ждёт картинок и iframe, но ждёт скриптов с `defer`. `load` наступает позже, когда загружено всё.',
            en: '`DOMContentLoaded` does not wait for images and iframes but does wait for `defer` scripts. `load` comes later, when everything has loaded.',
          },
          difficulty: 1,
        },
        {
          id: 'reuse',
          kind: 'multiple',
          prompt: {
            ru: 'Что сокращает время до первого байта для ресурсов со стороннего источника `https://cdn.example.net`?',
            en: 'What shortens the time to first byte for resources from a third-party origin `https://cdn.example.net`?',
          },
          options: [
            { id: 'a', text: '`<link rel="preconnect" href="https://cdn.example.net">`' },
            { id: 'b', text: { ru: 'Поддержка HTTP/3 на CDN', en: 'HTTP/3 support on the CDN' } },
            { id: 'c', text: { ru: 'Раздача ресурсов с собственного источника, к которому уже есть соединение', en: 'Serving the resources from your own origin, which already has a connection' } },
            { id: 'd', text: { ru: 'Добавление ещё одного шарда `cdn2.example.net`', en: 'Adding another shard `cdn2.example.net`' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Preconnect делает DNS, TCP и TLS заранее, HTTP/3 объединяет рукопожатия, а собственный источник использует уже открытое соединение. Новый шард, наоборот, добавляет ещё одну тройку рукопожатий.',
            en: 'Preconnect does DNS, TCP and TLS early, HTTP/3 merges the handshakes, and your own origin reuses an open connection. A new shard adds yet another set of handshakes.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'parse-url',
          title: { ru: 'Разбор URL без URL()', en: 'Parse a URL without URL()' },
          description: {
            ru: 'Напишите `parseUrl(text)` без `URL`/`URL.parse`. Формат: `scheme://[userinfo@]host[:port][path][?query][#fragment]`. Вернуть `{ protocol, hostname, port, pathname, search, hash }`: `protocol` — схема в нижнем регистре с `:` (`\'https:\'`); `hostname` в нижнем регистре, IPv6 вместе со скобками (`[::1]`), `userinfo@` отбрасывается; `port` — число; если порт не указан — 80 для `http`/`ws`, 443 для `https`/`wss`, иначе `null`; `pathname` — путь или `\'/\'`; `search` — с `?` или `\'\'`; `hash` — с `#` или `\'\'`. Фрагмент начинается с первого `#`, запрос — с первого `?` до фрагмента, хост заканчивается на первом `/`, `?` или `#`. Без `://` или с нечисловым портом выбросить `Error`.',
            en: "Write `parseUrl(text)` without `URL`/`URL.parse`. Format: `scheme://[userinfo@]host[:port][path][?query][#fragment]`. Return `{ protocol, hostname, port, pathname, search, hash }`: `protocol` is the lower-cased scheme with `:` (`'https:'`); `hostname` is lower-cased, IPv6 keeps its brackets (`[::1]`), `userinfo@` is dropped; `port` is a number; without a port, 80 for `http`/`ws`, 443 for `https`/`wss`, otherwise `null`; `pathname` is the path or `'/'`; `search` includes `?` or is `''`; `hash` includes `#` or is `''`. The fragment starts at the first `#`, the query at the first `?` before the fragment, and the host ends at the first `/`, `?` or `#`. Without `://` or with a non-numeric port, throw an `Error`.",
          },
          difficulty: 2,
          language: 'javascript',
          starter: "function parseUrl(text) {\n  const [protocol, rest] = text.split('://');\n  const [host, ...path] = rest.split('/');\n  const [hostname, port] = host.split(':');\n  return { protocol: protocol + ':', hostname, port: Number(port), pathname: '/' + path.join('/'), search: '', hash: '' };\n}\n",
          solution:
            "function parseUrl(text) {\n  const schemeEnd = text.indexOf('://');\n  if (schemeEnd <= 0) throw new Error('Missing scheme');\n  const scheme = text.slice(0, schemeEnd).toLowerCase();\n  let rest = text.slice(schemeEnd + 3);\n  let hash = '';\n  const hashIndex = rest.indexOf('#');\n  if (hashIndex !== -1) {\n    hash = rest.slice(hashIndex);\n    rest = rest.slice(0, hashIndex);\n  }\n  let search = '';\n  const queryIndex = rest.indexOf('?');\n  if (queryIndex !== -1) {\n    search = rest.slice(queryIndex);\n    rest = rest.slice(0, queryIndex);\n  }\n  const slash = rest.indexOf('/');\n  let authority = slash === -1 ? rest : rest.slice(0, slash);\n  const pathname = slash === -1 ? '/' : rest.slice(slash);\n  const at = authority.lastIndexOf('@');\n  if (at !== -1) authority = authority.slice(at + 1);\n  let hostname = authority;\n  let portText = '';\n  if (authority.startsWith('[')) {\n    const close = authority.indexOf(']');\n    hostname = authority.slice(0, close + 1);\n    const after = authority.slice(close + 1);\n    if (after.startsWith(':')) portText = after.slice(1);\n  } else {\n    const colon = authority.lastIndexOf(':');\n    if (colon !== -1) {\n      hostname = authority.slice(0, colon);\n      portText = authority.slice(colon + 1);\n    }\n  }\n  const defaults = { http: 80, ws: 80, https: 443, wss: 443 };\n  let port;\n  if (portText === '') port = scheme in defaults ? defaults[scheme] : null;\n  else if (/^\\d+$/.test(portText)) port = Number(portText);\n  else throw new Error('Invalid port');\n  return { protocol: scheme + ':', hostname: hostname.toLowerCase(), port, pathname, search, hash };\n}\n",
          tests: `
test('a full URL', () => {
  expect(parseUrl('https://Shop.Example.com:8443/cart/items?id=7&x=1#summary')).toEqual({
    protocol: 'https:',
    hostname: 'shop.example.com',
    port: 8443,
    pathname: '/cart/items',
    search: '?id=7&x=1',
    hash: '#summary',
  });
});

test('defaults', () => {
  expect(parseUrl('HTTP://example.com')).toEqual({ protocol: 'http:', hostname: 'example.com', port: 80, pathname: '/', search: '', hash: '' });
  expect(parseUrl('wss://chat.example.com/socket').port).toBe(443);
  expect(parseUrl('ftp://files.example.com/a').port).toBeNull();
});

const pick = (url, keys) => Object.fromEntries(keys.map((key) => [key, parseUrl(url)[key]]));

test('query and fragment boundaries', () => {
  expect(pick('https://a.test?q=1', ['pathname', 'search', 'hash'])).toEqual({ pathname: '/', search: '?q=1', hash: '' });
  expect(pick('https://a.test/p#frag?not-query', ['pathname', 'search', 'hash'])).toEqual({ pathname: '/p', search: '', hash: '#frag?not-query' });
  expect(pick('https://a.test#top', ['hostname', 'pathname', 'hash'])).toEqual({ hostname: 'a.test', pathname: '/', hash: '#top' });
});

test('userinfo and IPv6', () => {
  expect(pick('https://user:pa:ss@example.com/x', ['hostname', 'port', 'pathname'])).toEqual({ hostname: 'example.com', port: 443, pathname: '/x' });
  expect(pick('http://[::1]:3000/api', ['hostname', 'port', 'pathname'])).toEqual({ hostname: '[::1]', port: 3000, pathname: '/api' });
  expect(pick('https://[2001:DB8::1]/', ['hostname', 'port'])).toEqual({ hostname: '[2001:db8::1]', port: 443 });
});

test('errors and no URL constructor', () => {
  expect(() => parseUrl('example.com/path')).toThrow();
  expect(() => parseUrl('https://example.com:80a/')).toThrow();
  expect(source).not.toMatch(/new\\s+URL\\b|URL\\.parse/);
});
`,
          hints: [
            { ru: 'Отрезайте части с конца к началу: сначала `#…`, потом `?…`, затем путь от первого `/`; в оставшемся authority уберите `userinfo@` и разберите порт.', en: 'Cut pieces from the end: first `#…`, then `?…`, then the path from the first `/`; in the remaining authority drop `userinfo@` and parse the port.' },
          ],
        },
      ],
    },
    {
      id: 'rendering-pipeline',
      title: { ru: 'Конвейер рендеринга браузера', en: 'Browser rendering pipeline' },
      summary: {
        ru: 'DOM и CSSOM, блокирующие CSS и скрипты, async/defer, style–layout–paint–composite, layout thrashing и Core Web Vitals.',
        en: 'DOM and CSSOM, render-blocking CSS and scripts, async/defer, style–layout–paint–composite, layout thrashing and Core Web Vitals.',
      },
      sources: [
        { title: 'web.dev — Rendering performance', url: 'https://web.dev/articles/rendering-performance' },
        { title: 'web.dev — Avoid large, complex layouts and layout thrashing', url: 'https://web.dev/articles/avoid-large-complex-layouts-and-layout-thrashing' },
        { title: 'MDN — Critical rendering path', url: 'https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Critical_rendering_path' },
        { title: 'web.dev — Web Vitals', url: 'https://web.dev/articles/vitals' },
      ],
      quiz: [
        {
          id: 'cheap-animation',
          kind: 'single',
          prompt: {
            ru: 'Какие свойства лучше анимировать для плавной анимации 60 fps?',
            en: 'Which properties should you animate for a smooth 60 fps animation?',
          },
          options: [
            { id: 'a', text: '`transform` and `opacity`' },
            { id: 'b', text: '`top` and `left`' },
            { id: 'c', text: '`width` and `height`' },
            { id: 'd', text: '`margin` and `padding`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`transform` и `opacity` обрабатываются на этапе композиции, часто в отдельном потоке на GPU, без layout и paint. Остальные свойства меняют геометрию и запускают layout в каждом кадре.',
            en: '`transform` and `opacity` are handled at the composite stage, often on a separate thread on the GPU, without layout or paint. The others change geometry and trigger layout every frame.',
          },
          difficulty: 1,
        },
        {
          id: 'async-defer',
          kind: 'single',
          prompt: {
            ru: 'Три скрипта: `a.js` с `defer`, `b.js` с `defer`, `c.js` с `async`. Что гарантировано?',
            en: 'Three scripts: `a.js` with `defer`, `b.js` with `defer`, `c.js` with `async`. What is guaranteed?',
          },
          options: [
            { id: 'a', text: { ru: '`a.js` выполнится раньше `b.js`, оба — после разбора HTML; момент `c.js` не определён', en: '`a.js` runs before `b.js`, both after HTML parsing; the timing of `c.js` is not fixed' } },
            { id: 'b', text: { ru: 'Все три выполнятся в порядке документа', en: 'All three run in document order' } },
            { id: 'c', text: { ru: '`c.js` всегда выполнится последним', en: '`c.js` always runs last' } },
            { id: 'd', text: { ru: 'Все три блокируют разбор', en: 'All three block parsing' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Отложенные скрипты выполняются после разбора в порядке документа. `async` выполняется, как только загрузится, — до, между или после них. Ни один из трёх не блокирует разбор при загрузке.',
            en: 'Deferred scripts run after parsing in document order. `async` runs as soon as it loads: before, between or after them. None of the three blocks parsing while downloading.',
          },
          difficulty: 2,
        },
        {
          id: 'thrashing',
          kind: 'single',
          prompt: {
            ru: 'Почему этот цикл медленный?\n\n```js\nfor (const el of cards) {\n  el.style.height = el.offsetWidth * 0.75 + \'px\';\n}\n```',
            en: "Why is this loop slow?\n\n```js\nfor (const el of cards) {\n  el.style.height = el.offsetWidth * 0.75 + 'px';\n}\n```",
          },
          options: [
            { id: 'a', text: { ru: 'Чтение `offsetWidth` после записи стиля на прошлой итерации каждый раз вызывает принудительный синхронный layout', en: 'Reading `offsetWidth` after the previous iteration’s style write forces a synchronous layout every time' } },
            { id: 'b', text: { ru: '`style.height` работает только в `requestAnimationFrame`', en: '`style.height` only works inside `requestAnimationFrame`' } },
            { id: 'c', text: { ru: 'Умножение на 0.75 дорого', en: 'Multiplying by 0.75 is expensive' } },
            { id: 'd', text: { ru: 'Он не медленный', en: 'It is not slow' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Запись делает layout устаревшим, а следующее чтение геометрии заставляет пересчитать его немедленно — это layout thrashing. Решение: сначала прочитать все ширины, потом записать все высоты (или CSS `aspect-ratio`).',
            en: 'A write invalidates layout and the next geometry read forces it to be recomputed immediately: layout thrashing. Fix: read all widths first, then write all heights (or use CSS `aspect-ratio`).',
          },
          difficulty: 2,
        },
        {
          id: 'render-blocking',
          kind: 'multiple',
          prompt: {
            ru: 'Что задерживает первую отрисовку страницы?',
            en: 'What delays the first paint of a page?',
          },
          options: [
            { id: 'a', text: '`<link rel="stylesheet" href="app.css">` in `<head>`' },
            { id: 'b', text: '`<script src="app.js"></script>` in `<head>` without `async`/`defer`' },
            { id: 'c', text: '`<link rel="stylesheet" href="print.css" media="print">`' },
            { id: 'd', text: '`<script type="module" src="app.js"></script>`' },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Обычная таблица стилей блокирует отрисовку, классический скрипт в `<head>` блокирует парсер, а значит, и отрисовку. Таблица с неподходящим `media` и модульный скрипт (отложенный по умолчанию) отрисовку не задерживают.',
            en: 'A regular stylesheet blocks rendering, and a classic script in `<head>` blocks the parser and therefore rendering. A stylesheet with a non-matching `media` and a module script (deferred by default) do not delay painting.',
          },
          difficulty: 2,
        },
        {
          id: 'web-vitals',
          kind: 'single',
          prompt: {
            ru: 'После загрузки страницы картинки без размеров подгружаются и сдвигают текст, по которому пользователь собирался кликнуть. Какая метрика ухудшается?',
            en: 'After load, images without dimensions arrive and push down the text the user was about to click. Which metric gets worse?',
          },
          options: [
            { id: 'a', text: 'CLS (Cumulative Layout Shift)' },
            { id: 'b', text: 'LCP (Largest Contentful Paint)' },
            { id: 'c', text: 'INP (Interaction to Next Paint)' },
            { id: 'd', text: 'TTFB (Time to First Byte)' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Неожиданные сдвиги контента измеряет CLS. Решение — `width`/`height` или `aspect-ratio` у медиа и резервирование места под баннеры. LCP — о появлении основного контента, INP — о задержке реакции на ввод.',
            en: 'Unexpected content movement is CLS. Fix it with `width`/`height` or `aspect-ratio` on media and reserved space for banners. LCP is about when main content appears, INP about input responsiveness.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'layout-thrashing',
          title: { ru: 'Подсчёт и устранение layout thrashing', en: 'Count and fix layout thrashing' },
          description: {
            ru: 'Операции с DOM заданы массивом `{ type: \'read\' | \'write\', id }`. Layout изначально актуален; `write` делает его устаревшим; `read` при устаревшем layout вызывает **принудительный layout** (после чего layout снова актуален). Напишите `countForcedLayouts(ops)` — число принудительных layout, и `batchDomOps(ops)` — новый массив, где все чтения идут перед всеми записями с сохранением их относительного порядка (исходный массив не менять).',
            en: "DOM operations are given as an array of `{ type: 'read' | 'write', id }`. Layout starts up to date; a `write` invalidates it; a `read` while layout is invalid causes a **forced layout** (after which layout is up to date again). Write `countForcedLayouts(ops)` — the number of forced layouts — and `batchDomOps(ops)` — a new array with all reads before all writes, keeping their relative order (do not mutate the input).",
          },
          difficulty: 1,
          language: 'javascript',
          starter: "function countForcedLayouts(ops) {\n  return ops.filter((op) => op.type === 'read').length;\n}\n\nfunction batchDomOps(ops) {\n  return ops;\n}\n",
          solution:
            "function countForcedLayouts(ops) {\n  let dirty = false;\n  let forced = 0;\n  for (const op of ops) {\n    if (op.type === 'write') dirty = true;\n    else if (dirty) {\n      forced++;\n      dirty = false;\n    }\n  }\n  return forced;\n}\n\nfunction batchDomOps(ops) {\n  return [...ops.filter((op) => op.type === 'read'), ...ops.filter((op) => op.type === 'write')];\n}\n",
          tests: `
const r = (id) => ({ type: 'read', id });
const w = (id) => ({ type: 'write', id });

test('interleaved reads and writes force a layout per read', () => {
  expect(countForcedLayouts([r(1), w(1), r(2), w(2), r(3), w(3)])).toBe(2);
});

test('consecutive reads after a write force only one layout', () => {
  expect(countForcedLayouts([w(1), w(2), r(1), r(2), r(3)])).toBe(1);
  expect(countForcedLayouts([r(1), r(2)])).toBe(0);
  expect(countForcedLayouts([])).toBe(0);
});

test('batching puts reads first and keeps order', () => {
  const ops = [r(1), w(1), r(2), w(2), r(3), w(3)];
  expect(batchDomOps(ops)).toEqual([r(1), r(2), r(3), w(1), w(2), w(3)]);
  expect(ops).toEqual([r(1), w(1), r(2), w(2), r(3), w(3)]);
});

test('a batched sequence forces no layouts', () => {
  const ops = [w(1), r(1), w(2), r(2), w(3), r(3)];
  expect(countForcedLayouts(ops)).toBe(3);
  expect(countForcedLayouts(batchDomOps(ops))).toBe(0);
});
`,
          hints: [
            { ru: 'Храните флаг «layout устарел»: запись ставит его, чтение при поднятом флаге увеличивает счётчик и сбрасывает флаг.', en: 'Keep a "layout is stale" flag: a write sets it, a read with the flag set increments the counter and clears it.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'sse-h1-limit',
      kind: 'single',
      prompt: {
        ru: 'Приложение открывает SSE-поток в каждой вкладке. На HTTP/1.1 после пятой вкладки страницы перестают грузиться. Почему?',
        en: 'An app opens an SSE stream in every tab. Over HTTP/1.1, after the fifth tab pages stop loading. Why?',
      },
      options: [
        { id: 'a', text: { ru: 'Браузер держит около 6 соединений на источник, и долгоживущие потоки их исчерпали; HTTP/2 мультиплексирует потоки в одном соединении', en: 'The browser keeps about 6 connections per origin and the long-lived streams used them up; HTTP/2 multiplexes streams on one connection' } },
        { id: 'b', text: { ru: 'SSE разрешено только в одной вкладке', en: 'SSE is allowed in one tab only' } },
        { id: 'c', text: { ru: 'Сервер ограничивает пять клиентов', en: 'The server limits five clients' } },
        { id: 'd', text: { ru: 'Закончилась память', en: 'Memory ran out' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Лимит соединений HTTP/1.1 общий для всех вкладок источника; каждый поток SSE занимает соединение навсегда. На HTTP/2 поток — это просто ещё один stream. Альтернатива — один поток на все вкладки через SharedWorker или BroadcastChannel.',
        en: 'The HTTP/1.1 connection limit is shared by all tabs of an origin, and each SSE stream holds a connection permanently. On HTTP/2 it is just another stream. Another fix is one stream for all tabs via a SharedWorker or BroadcastChannel.',
      },
      difficulty: 2,
    },
    {
      id: 'graphql-over-ws',
      kind: 'multiple',
      prompt: {
        ru: 'Какие сочетания технологий встречаются на практике?',
        en: 'Which technology combinations are common in practice?',
      },
      options: [
        { id: 'a', text: { ru: 'Подписки GraphQL поверх WebSocket', en: 'GraphQL subscriptions over WebSocket' } },
        { id: 'b', text: { ru: 'Потоковая выдача ответа LLM через SSE или потоковый `fetch`', en: 'Streaming LLM responses over SSE or a streaming `fetch`' } },
        { id: 'c', text: { ru: 'REST со снимком данных плюс поток обновлений с номерами версий', en: 'A REST snapshot plus an update stream with version numbers' } },
        { id: 'd', text: { ru: 'Нативный gRPC из браузера через `XMLHttpRequest`', en: 'Native gRPC from the browser via `XMLHttpRequest`' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Подписки GraphQL обычно идут по WebSocket, ответы моделей — потоком по SSE, а «снимок + обновления» — стандартный шаблон для живых данных. Нативный gRPC в браузере недоступен — только gRPC-Web или Connect.',
        en: 'GraphQL subscriptions usually run over WebSocket, model responses stream over SSE, and "snapshot + updates" is the standard pattern for live data. Native gRPC is unavailable in browsers — only gRPC-Web or Connect.',
      },
      difficulty: 2,
    },
    {
      id: 'ttfb-vs-render',
      kind: 'single',
      prompt: {
        ru: 'TTFB документа 120 мс, но первая отрисовка — через 2,5 с. Где искать причину в первую очередь?',
        en: 'The document TTFB is 120 ms, but the first paint is at 2.5 s. Where do you look first?',
      },
      options: [
        { id: 'a', text: { ru: 'В блокирующих отрисовку CSS и скриптах в `<head>` и их загрузке со сторонних источников', en: 'At render-blocking CSS and scripts in `<head>` and their loading from third-party origins' } },
        { id: 'b', text: { ru: 'В DNS основного домена', en: 'At the main domain’s DNS' } },
        { id: 'c', text: { ru: 'В рукопожатии TLS основного домена', en: 'At the main domain’s TLS handshake' } },
        { id: 'd', text: { ru: 'В скорости сервера', en: 'At server speed' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Быстрый TTFB означает, что DNS, TCP, TLS и сервер для документа уже отработали. Задержка после — это критический путь рендеринга: блокирующие ресурсы, новые соединения к их источникам, тяжёлый JS.',
        en: 'A fast TTFB means DNS, TCP, TLS and the server already did their part for the document. The delay after that is the critical rendering path: blocking resources, new connections to their origins, heavy JS.',
      },
      difficulty: 2,
    },
    {
      id: 'reconnect-resume',
      kind: 'single',
      prompt: {
        ru: 'Клиент получил снимок данных версии 120 через REST и подписался на поток событий. Первое событие пришло с версией 123. Что делать?',
        en: 'A client got a data snapshot at version 120 via REST and subscribed to an event stream. The first event arrives with version 123. What should it do?',
      },
      options: [
        { id: 'a', text: { ru: 'Обнаружен разрыв (нет 121 и 122): перезапросить снимок или пропущенные события', en: 'A gap is detected (121 and 122 are missing): refetch the snapshot or the missed events' } },
        { id: 'b', text: { ru: 'Применить событие 123', en: 'Apply event 123' } },
        { id: 'c', text: { ru: 'Отбросить событие', en: 'Drop the event' } },
        { id: 'd', text: { ru: 'Закрыть соединение навсегда', en: 'Close the connection for good' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Номера версий нужны именно для этого: применять события только последовательно, старые пропускать, а при разрыве восстанавливать состояние. Применение 123 поверх 120 потеряет изменения 121 и 122.',
        en: 'Version numbers exist exactly for this: apply events only in sequence, skip old ones, and recover state on a gap. Applying 123 on top of 120 loses the changes of 121 and 122.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'apply-versioned-updates',
      title: { ru: 'Снимок плюс поток обновлений', en: 'Snapshot plus update stream' },
      description: {
        ru: 'Напишите `applyUpdates(snapshot, events)`. `snapshot` — `{ version, items }`, где `items` — объект `{ [id]: value }` (получен через REST). `events` — массив `{ version, id, value }` из потока (SSE/WebSocket) в произвольном порядке; `value: null` означает удаление. Отсортируйте события по версии, пропустите версии `<=` текущей (дубликаты и уже учтённые), применяйте события строго подряд (`version === текущая + 1`). Если встретился разрыв, остановитесь. Вернуть `{ version, items, needsRefetch }`, где `items` — новый объект (исходный не менять), `needsRefetch` — был ли разрыв.',
        en: 'Write `applyUpdates(snapshot, events)`. `snapshot` is `{ version, items }` where `items` is an object `{ [id]: value }` (fetched via REST). `events` is an array of `{ version, id, value }` from a stream (SSE/WebSocket) in any order; `value: null` means deletion. Sort the events by version, skip versions `<=` the current one (duplicates and already included ones), apply events strictly in sequence (`version === current + 1`). On a gap, stop. Return `{ version, items, needsRefetch }` where `items` is a new object (do not mutate the input) and `needsRefetch` says whether there was a gap.',
      },
      difficulty: 2,
      language: 'javascript',
      starter: 'function applyUpdates(snapshot, events) {\n  const items = snapshot.items;\n  let version = snapshot.version;\n  for (const e of events) {\n    items[e.id] = e.value;\n    version = e.version;\n  }\n  return { version, items, needsRefetch: false };\n}\n',
      solution:
        'function applyUpdates(snapshot, events) {\n  const items = { ...snapshot.items };\n  let version = snapshot.version;\n  let needsRefetch = false;\n  const sorted = [...events].sort((a, b) => a.version - b.version);\n  for (const event of sorted) {\n    if (event.version <= version) continue;\n    if (event.version !== version + 1) {\n      needsRefetch = true;\n      break;\n    }\n    if (event.value === null) delete items[event.id];\n    else items[event.id] = event.value;\n    version = event.version;\n  }\n  return { version, items, needsRefetch };\n}\n',
      tests: `
const snapshot = () => ({ version: 10, items: { a: 1, b: 2 } });

test('applies consecutive events, including deletions', () => {
  const result = applyUpdates(snapshot(), [
    { version: 11, id: 'a', value: 5 },
    { version: 12, id: 'c', value: 3 },
    { version: 13, id: 'b', value: null },
  ]);
  expect(result).toEqual({ version: 13, items: { a: 5, c: 3 }, needsRefetch: false });
});

test('sorts out-of-order events and skips old or duplicate ones', () => {
  const result = applyUpdates(snapshot(), [
    { version: 12, id: 'a', value: 7 },
    { version: 9, id: 'a', value: 0 },
    { version: 11, id: 'b', value: 4 },
    { version: 11, id: 'b', value: 4 },
    { version: 10, id: 'z', value: 9 },
  ]);
  expect(result).toEqual({ version: 12, items: { a: 7, b: 4 }, needsRefetch: false });
});

test('stops at a gap and asks for a refetch', () => {
  const result = applyUpdates(snapshot(), [
    { version: 11, id: 'a', value: 6 },
    { version: 14, id: 'b', value: 8 },
  ]);
  expect(result).toEqual({ version: 11, items: { a: 6, b: 2 }, needsRefetch: true });
});

test('does not mutate the snapshot', () => {
  const snap = snapshot();
  applyUpdates(snap, [{ version: 11, id: 'a', value: 100 }]);
  expect(snap).toEqual({ version: 10, items: { a: 1, b: 2 } });
});
`,
      hints: [
        { ru: 'Скопируйте `items`, отсортируйте копию событий и идите по ней: `<=` — пропустить, `=== version + 1` — применить, иначе — разрыв.', en: 'Copy `items`, sort a copy of the events and walk it: `<=` skip, `=== version + 1` apply, anything else is a gap.' },
      ],
    },
  ],
};
