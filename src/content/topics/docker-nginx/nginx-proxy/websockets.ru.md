## Как начинается WebSocket-соединение

WebSocket начинается как обычный запрос HTTP/1.1 с двумя особыми заголовками:

```http
GET /ws HTTP/1.1
Host: example.com
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==
Sec-WebSocket-Version: 13
```

Сервер отвечает `101 Switching Protocols`, и дальше по тому же TCP-соединению в обе стороны идут WebSocket-фреймы. Для nginx соединение становится туннелем: он копирует байты между клиентом и бэкендом, пока одна из сторон его не закроет.

## Почему обычного `proxy_pass` мало

`Upgrade` и `Connection` — **hop-by-hop**-заголовки: по спецификации HTTP они описывают одно соединение, и прокси их не пересылает. Nginx следует правилу, поэтому при обычном `proxy_pass` бэкенд получает простой запрос без `Upgrade` и отвечает 200 или 400 вместо 101. Кроме того, по умолчанию nginx говорит с бэкендами по HTTP/1.0, а переключение протокола есть только в HTTP/1.1.

Прокси должен явно передать запрос на переключение:

```nginx
location /ws/ {
    proxy_pass http://app:3000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
}
```

`$http_upgrade` — значение заголовка `Upgrade` от клиента.

## `map` для заголовка `Connection`

Жёстко заданный `Connection: upgrade` отправляется для каждого запроса в этот location, включая обычные HTTP-запросы (например, транспорт polling в Socket.IO). Описанный в документации приём вычисляет значение по запросу:

```nginx
map $http_upgrade $connection_upgrade {
    default upgrade;
    ''      close;
}

server {
    listen 80;

    location /ws/ {
        proxy_pass http://app:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade    $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
        proxy_set_header Host       $host;
        proxy_read_timeout 1h;
    }
}
```

Если клиент прислал `Upgrade`, `$connection_upgrade` равна `upgrade`; если заголовок пуст — `close`, как у обычного проксируемого запроса. `map` допустим только в контексте `http`, поэтому в Docker-образах его пишут в начале файла из `conf.d/`, вне `server`.

Если location работает с `upstream`, где включён `keepalive`, вместо `close` сопоставьте `''` пустой строке, чтобы обычные запросы не закрывали соединение.

## Таймауты простаивающих сокетов

`proxy_read_timeout` (по умолчанию 60 секунд) действует и на WebSocket: если бэкенд 60 секунд ничего не отправляет, nginx закрывает туннель. Чат, в котором минуту тихо, отключает всех клиентов. Два решения, обычно вместе:

- увеличить `proxy_read_timeout` (и `proxy_send_timeout`) для WebSocket-location, например до `1h`;
- отправлять с сервера ping-фреймы чаще таймаута. Ping заодно выявляет мёртвых клиентов, пропавших без закрытия соединения.

## Не забудьте остальные заголовки

`proxy_set_header` в location отменяет все `proxy_set_header`, унаследованные из `server` и `http`. Как только WebSocket-location задаёт `Upgrade` и `Connection`, он теряет `Host`, `X-Forwarded-For` и остальные, объявленные выше. Повторите их в location или вынесите общие в подключаемый файл.

## Балансировка WebSocket

WebSocket — одно долгоживущее соединение, поэтому балансировка происходит один раз, при открытии. При round-robin соединение остаётся на сервере, принявшем рукопожатие. Два следствия:

- если клиентская библиотека сначала использует HTTP long polling (так делает Socket.IO), все её запросы должны попадать на один бэкенд: используйте `ip_hash` или `hash` по ключу сессии;
- `least_conn` обычно подходит лучше round-robin: число открытых соединений и есть реальная нагрузка WebSocket-сервера.

Рассылка между клиентами, подключёнными к разным бэкендам, требует общей шины вроде Redis pub/sub — nginx эту задачу не решает.

## Проверка настройки

Заголовки можно проверить через `curl`:

```bash
curl -i -N \
  -H "Connection: Upgrade" -H "Upgrade: websocket" \
  -H "Sec-WebSocket-Version: 13" -H "Sec-WebSocket-Key: SGVsbG8sIHdvcmxkIQ==" \
  http://localhost/ws/
```

`HTTP/1.1 101 Switching Protocols` означает, что переключение прошло через nginx. Ответ `400` или `200` от бэкенда обычно значит, что не передан `Upgrade` или не включён HTTP/1.1.

## Что спрашивают на собеседовании

- Почему обычный `proxy_pass` ломает WebSocket-соединения?
- Что делает `map $http_upgrade $connection_upgrade` и почему не задать `Connection: upgrade` жёстко?
- Почему WebSocket-соединения рвутся ровно через минуту тишины?
- Как наследование `proxy_set_header` влияет на WebSocket-location?
- Как балансировать WebSocket-соединения и почему подходит `least_conn`?
