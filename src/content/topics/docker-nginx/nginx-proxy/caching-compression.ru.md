## Сжатие gzip

Текстовые ответы (HTML, CSS, JavaScript, JSON, SVG) gzip уменьшает в несколько раз. Модуль `ngx_http_gzip_module` сжимает ответы на лету для клиентов, приславших `Accept-Encoding: gzip`:

```nginx
http {
    gzip on;
    gzip_types text/css application/javascript application/json image/svg+xml;
    gzip_min_length 1024;
    gzip_comp_level 5;
    gzip_vary on;
    gzip_proxied any;
}
```

| Директива | По умолчанию | Смысл |
|---|---|---|
| `gzip` | `off` | включает сжатие |
| `gzip_types` | `text/html` | MIME-типы для сжатия; `text/html` сжимается всегда |
| `gzip_min_length` | `20` | ответы короче этого (по `Content-Length`) не сжимаются |
| `gzip_comp_level` | `1` | 1–9; выше 5–6 размер почти не уменьшается, а нагрузка на CPU растёт |
| `gzip_vary` | `off` | добавляет `Vary: Accept-Encoding`, чтобы общие кэши хранили сжатую и обычную копии отдельно |
| `gzip_proxied` | `off` | сжимать ли ответы на запросы, пришедшие через прокси (с заголовком `Via`) |

Не перечисляйте уже сжатые форматы (JPEG, PNG, WOFF2, ZIP, видео): их сжатие тратит CPU и может даже увеличить размер. Очень короткому ответу сжатие тоже ничего не даёт — отсюда `gzip_min_length`.

### Заранее сжатые файлы: `gzip_static`

Сжатие на лету тратит CPU на каждый запрос. Для статики, собираемой один раз, сборка может положить `app.js.gz` рядом с `app.js`, а `gzip_static on;` (модуль `ngx_http_gzip_static_module`, есть в официальных пакетах) заставит nginx отдавать `.gz`-файл клиентам, принимающим gzip. Тогда файлы можно сжать на максимальном уровне без затрат во время работы. Brotli в nginx не входит: нужен сторонний модуль `ngx_brotli`.

## Кэш проксирования

Nginx может сохранять ответы бэкенда на диск и отдавать повторные запросы, не обращаясь к бэкенду. Настройка состоит из двух частей: зона кэша в `http` и её использование в location.

```nginx
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=api_cache:10m
                 max_size=1g inactive=60m use_temp_path=off;

server {
    location /api/ {
        proxy_pass http://backend;
        proxy_cache api_cache;
        proxy_cache_valid 200 302 10m;
        proxy_cache_valid 404 1m;
        proxy_cache_use_stale error timeout updating http_500 http_502 http_503 http_504;
        proxy_cache_background_update on;
        proxy_cache_lock on;
        add_header X-Cache-Status $upstream_cache_status;
    }
}
```

- `keys_zone=api_cache:10m` — разделяемая память для ключей и метаданных; мегабайт вмещает около 8 тысяч ключей. Имя связывает `proxy_cache_path` и `proxy_cache`.
- `levels=1:2` — двухуровневая иерархия каталогов, чтобы в одном каталоге не лежали миллионы файлов.
- `max_size` — предел на диске; сверх него cache manager удаляет давно не использованные записи.
- `inactive=60m` — записи, которые не запрашивали 60 минут, удаляются независимо от свежести.
- `proxy_cache_key` по умолчанию равен `$scheme$proxy_host$request_uri`.

### Свежесть и заголовки бэкенда

`proxy_cache_valid` задаёт, сколько ответы с указанными кодами считаются свежими. Если указано только время, оно действует для 200, 301 и 302. Но приоритет у заголовков бэкенда: `X-Accel-Expires`, затем `Expires` и `Cache-Control`. Ответ с `Cache-Control: private`, `no-cache` или `no-store` не кэшируется, как и ответ с `Set-Cookie` или `Vary: *`. Поэтому «кэш не работает» обычно означает, что приложение отправляет `Set-Cookie` или `Cache-Control: no-cache`. `proxy_ignore_headers` это переопределяет, но пользуйтесь им осторожно: закэшированный `Set-Cookie` раздаст сессию одного пользователя всем.

По умолчанию кэшируются только `GET` и `HEAD`. Запросы, которые нельзя кэшировать никогда (например, с заголовком `Authorization`), исключают через `proxy_cache_bypass` и `proxy_no_cache`.

### Устаревшие записи и «толпа» запросов

- `proxy_cache_use_stale` отдаёт просроченную запись, когда бэкенд упал или не ответил вовремя. С `updating` устаревшая запись отдаётся и пока она обновляется.
- `proxy_cache_background_update on` обновляет запись фоновым подзапросом, а клиент получает устаревшую копию.
- `proxy_cache_lock on` разрешает заполнять отсутствующую запись только одному запросу; остальные ждут его, а не бьют в бэкенд одновременно («thundering herd» после очистки кэша).

### `$upstream_cache_status`

| Значение | Смысл |
|---|---|
| `MISS` | в кэше нет, получено с бэкенда |
| `HIT` | отдано из кэша |
| `EXPIRED` | запись истекла, получена заново |
| `STALE` | отдана устаревшая запись благодаря `proxy_cache_use_stale` |
| `UPDATING` | отдана устаревшая запись, пока она обновляется |
| `REVALIDATED` | запись перепроверена у бэкенда (`proxy_cache_revalidate`) |
| `BYPASS` | кэш пропущен из-за `proxy_cache_bypass` |

Выведите статус в заголовок ответа на стейджинге или пишите в лог — это самый быстрый способ понять, работает ли кэш.

## Кэш браузера и кэш прокси

`proxy_cache` хранит ответы на стороне nginx, общие для всех клиентов. `expires` и `add_header Cache-Control` управляют кэшем в **браузере** и в CDN. Они независимы: ответ можно кэшировать в nginx на 10 секунд, а в браузерах не кэшировать вовсе.

## Что спрашивают на собеседовании

- Какие типы содержимого стоит сжимать и зачем нужна минимальная длина?
- Что добавляет `gzip_vary on` и почему это важно для CDN?
- Чем `gzip` отличается от `gzip_static`?
- Почему nginx может не закэшировать ответ бэкенда, хотя `proxy_cache_valid` задан?
- От чего защищают `proxy_cache_use_stale updating` и `proxy_cache_lock`?
