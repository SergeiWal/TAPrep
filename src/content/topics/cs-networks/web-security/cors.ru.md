## Политика одного источника

**Источник** (origin) — это тройка *схема + хост + порт*: `https://app.example.com:443`. **Политика одного источника** (same-origin policy) позволяет странице отправлять в другие источники многие виды запросов (ссылки, формы, `<img>`, `<script>`), но **не** позволяет её JavaScript **читать** ответы из чужих источников. Без неё любой сайт мог бы вызвать `fetch('https://mail.example.com/inbox')` с вашими cookies и прочитать почту.

| URL по сравнению с `https://app.example.com` | Тот же источник? | Почему |
|---|---|---|
| `https://app.example.com/other/page` | да | путь не важен |
| `http://app.example.com` | нет | другая схема |
| `https://api.example.com` | нет | другой хост (хотя сайт тот же) |
| `https://app.example.com:8443` | нет | другой порт |

**CORS** (Cross-Origin Resource Sharing, описан в Fetch Standard) — контролируемое ослабление этой политики: **сервер** заголовками ответа сообщает, каким другим источникам можно читать его ответы. Применяет правила браузер.

## Простые запросы

Запрос «простой» (без preflight), если выполнено всё:

- метод `GET`, `HEAD` или `POST`;
- страница выставила только **CORS-safelisted** заголовки: `Accept`, `Accept-Language`, `Content-Language`, `Content-Type` (и простой `Range`);
- `Content-Type`, если есть, — один из `application/x-www-form-urlencoded`, `multipart/form-data`, `text/plain`.

Это ровно те запросы, которые HTML-форма умела отправлять ещё до CORS, поэтому разрешение их *отправлять* не создаёт нового риска. Браузер отправляет запрос с заголовком `Origin` и проверяет только ответ:

```http
GET /api/products HTTP/1.1
Origin: https://shop.example

HTTP/1.1 200 OK
Access-Control-Allow-Origin: https://shop.example
Vary: Origin
```

Если `Access-Control-Allow-Origin` не совпал, запрос **всё равно дошёл до сервера**, и его побочные эффекты случились; браузер лишь прячет ответ от JavaScript. Поэтому CORS не защищает сервер от CSRF.

## Запросы с preflight

Всё остальное — `PUT`, `DELETE`, `PATCH`, `Content-Type: application/json`, заголовок `Authorization` или `X-Request-Id` — сначала вызывает **preflight**: автоматический запрос `OPTIONS` с просьбой о разрешении.

```http
OPTIONS /api/orders/42 HTTP/1.1
Origin: https://shop.example
Access-Control-Request-Method: DELETE
Access-Control-Request-Headers: authorization, content-type

HTTP/1.1 204 No Content
Access-Control-Allow-Origin: https://shop.example
Access-Control-Allow-Methods: GET, POST, DELETE
Access-Control-Allow-Headers: authorization, content-type
Access-Control-Max-Age: 600
```

Только если preflight разрешил метод и заголовки, браузер отправит настоящий запрос. `Access-Control-Max-Age` кэширует разрешение (браузеры ограничивают срок, Chrome — двумя часами) и экономит круговой обход на каждом вызове. Поэтому JSON API, вызываемый из другого источника, платит лишним запросом, если preflight не закэширован.

## Заголовки ответа

| Заголовок | Значение |
|---|---|
| `Access-Control-Allow-Origin` | `*` или ровно один источник; не список |
| `Access-Control-Allow-Methods` | методы, разрешённые для настоящего запроса (preflight) |
| `Access-Control-Allow-Headers` | разрешённые заголовки запроса (preflight) |
| `Access-Control-Allow-Credentials: true` | ответ можно читать, хотя были отправлены cookies или HTTP-аутентификация |
| `Access-Control-Max-Age` | сколько секунд кэшировать результат preflight |
| `Access-Control-Expose-Headers` | заголовки ответа сверх safelisted, которые может читать JS (например, `X-Total-Count`) |

## Учётные данные

По умолчанию `fetch` отправляет cookies только в свой источник. С `fetch(url, { credentials: 'include' })` (или `xhr.withCredentials = true`) cookies уходят и в чужие источники, а правила становятся строгими:

- `Access-Control-Allow-Origin` должен быть **точным источником**, а не `*`;
- обязателен `Access-Control-Allow-Credentials: true`;
- `*` в `Allow-Headers` или `Allow-Methods` трактуется буквально, а не как подстановка.

Чтобы поддержать несколько источников, сервер сверяет `Origin` со списком разрешённых и возвращает его обратно, добавляя **`Vary: Origin`**, чтобы кэш не отдал ответ одного источника другому. Отражать любой `Origin` с разрешёнными учётными данными — серьёзная уязвимость: тогда любой сайт прочитает данные пользователя.

## Частые ошибки

- Считать ошибку CORS ошибкой фронтенда: исправляются заголовки сервера (или dev-прокси).
- Думать, что CORS защищает сервер: запросы из `curl`, с других серверов или простые отправки форм он не затрагивает. Авторизация и защита от CSRF по-прежнему нужны.
- Забыть ответить на `OPTIONS` (фреймворки, маршрутизирующие только GET/POST, возвращают 404 на preflight).
- Ждать, что собственные заголовки ответа будут доступны без `Access-Control-Expose-Headers`.
- `mode: 'no-cors'` не обходит CORS: он возвращает непрозрачный ответ, который JS не может прочитать.

## Что спрашивают на собеседовании

- Что такое источник и что именно запрещает политика одного источника?
- Когда запросу нужен preflight? Вызывает ли его `Content-Type: application/json`?
- Почему нельзя использовать `Access-Control-Allow-Origin: *` вместе с cookies?
- Значит ли ошибка CORS, что сервер не обработал запрос?
- От чего защищает `Vary: Origin`?
