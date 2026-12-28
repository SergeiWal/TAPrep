## Минимальный сервер

```js
import http from 'node:http';

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('hello\n');
});

server.listen(3000, () => console.log('listening on 3000'));
```

`createServer` возвращает `http.Server` (это `EventEmitter`), а переданная функция — слушатель его события `'request'`. Она вызывается на каждый запрос с двумя объектами:

- `req` — `http.IncomingMessage`, поток **Readable** с телом запроса плюс `method`, `url`, `headers`, `httpVersion`;
- `res` — `http.ServerResponse`, поток **Writable** с телом ответа плюс методы для статуса и заголовков.

Express, Koa и Fastify построены на этих двух объектах; понимание их устройства объясняет, что фреймворки делают за вас.

## Стартовая строка и заголовки

`req.url` содержит только путь и строку запроса (`/users?page=2`), без хоста. Разбирайте его через WHATWG URL API: `new URL(req.url, 'http://localhost')`, затем `url.pathname` и `url.searchParams.get('page')`.

`req.headers` — объект с именами заголовков в **нижнем регистре**: `req.headers['content-type']`, как бы их ни написал клиент. Повторяющиеся заголовки объединяются: большинство склеиваются через `, `, `set-cookie` всегда массив, а для некоторых (например, `content-type`) дубликаты отбрасываются. Исходный порядок и регистр сохранены в `req.rawHeaders`.

## Статус и заголовки ответа

```js
res.statusCode = 201;
res.setHeader('Location', '/users/42');
res.setHeader('Content-Type', 'application/json');
res.end(JSON.stringify({ id: 42 }));
```

Заголовки отправляются вместе с первым байтом тела: первый `res.write()` или `res.end()` отправляет их неявно, `res.writeHead()` — явно. После этого `res.headersSent` равно `true`, а `setHeader` выбрасывает `ERR_HTTP_HEADERS_SENT`. Отсюда частая ошибка «Cannot set headers after they are sent» — обычно это обработчик, который отвечает дважды, например и в `catch`, и в основной ветке.

Каждый запрос должен завершиться вызовом `res.end()`. Забытый `end()` оставляет клиента ждать, пока не сработает тайм-аут. Если `Content-Length` не задан, Node отправляет ответы HTTP/1.1 с `Transfer-Encoding: chunked`.

## Чтение тела

Тело за вас никто не разбирает: оно приходит фрагментами потока.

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

Важные детали: ограничивайте размер (иначе клиент сможет залить в память гигабайты), склеивайте буферы до декодирования (символ UTF-8 может быть разрезан между фрагментами) и считайте ошибку `JSON.parse` ошибкой клиента (`400`), а не сервера.

## Маршрутизация и ошибки

Без фреймворка маршрутизация — это `switch` по `req.method` и `url.pathname`. Две вещи, которые добавляют фреймворки, стоит воспроизвести даже в маленьком сервере: `404` для неизвестных маршрутов и единую границу обработки ошибок.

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

`EventEmitter` игнорирует промис, который вернул слушатель, поэтому без `try/catch` отклонённый `await` превращается в необработанный отказ промиса, а клиент так и не получает ответ.

## Тайм-ауты и лимиты

| Настройка | По умолчанию | От чего защищает |
|---|---|---|
| `server.headersTimeout` | 60 с | Клиент очень медленно присылает заголовки (Slowloris) |
| `server.requestTimeout` | 300 с | Весь запрос (заголовки и тело) идёт слишком долго |
| `server.keepAliveTimeout` | 5 с | Простаивающие keep-alive соединения остаются открытыми |
| `server.timeout` | 0 (выключен) | Неактивность сокета |
| `maxHeaderSize` | 16 КиБ | Слишком большие заголовки |

В старых версиях значения другие, поэтому проверяйте их для своей. За обратным прокси (nginx, облачный балансировщик) прокси обычно применяет свои лимиты, но значения Node всё равно важны для соединений между прокси и Node.

## Фреймворки и голый http

| Задача | `node:http` | Express / Fastify |
|---|---|---|
| Маршруты с параметрами | Вручную | Встроено |
| Разбор тела и лимиты размера | Вручную | Middleware или встроено |
| Граница обработки ошибок | Вручную через `try/catch` | Error middleware или хуки |
| Накладные расходы | Нет | Небольшие (Fastify), заметные (Express) |

## Что спрашивают на собеседовании

- Какие типы у `req` и `res` и что следует из того, что это потоки?
- Почему `setHeader` выбрасывает `ERR_HTTP_HEADERS_SENT` и какая ошибка в обработчике обычно к этому приводит?
- Как правильно прочитать тело в формате JSON и что обязательно ограничить?
- Что получит клиент, если `async`-обработчик запроса выбросит исключение, которое никто не поймал?
- Какие тайм-ауты есть у сервера и от какой атаки защищает `headersTimeout`?
