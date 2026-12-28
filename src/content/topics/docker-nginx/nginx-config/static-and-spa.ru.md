## `root`: откуда берутся файлы

`root` задаёт каталог, к которому дописывается **весь URI**, чтобы получить путь к файлу:

```nginx
server {
    root /usr/share/nginx/html;

    location /images/ {
        root /data;    # /images/cat.png → /data/images/cat.png
    }
}
```

`root` можно задать в `http`, `server` и `location`. Объявляйте его один раз на уровне `server`; `root`, повторённый в каждом location, — частый источник ошибок.

## `alias`: замена префикса

`alias` работает только в `location` и **заменяет** совпавшую часть URI, а не дописывает её:

```nginx
location /static/ {
    alias /var/www/build/;   # /static/app.js → /var/www/build/app.js
}
```

| | `root /var/www;` | `alias /var/www/;` |
|---|---|---|
| `location /static/`, запрос `/static/a.js` | `/var/www/static/a.js` | `/var/www/a.js` |
| Где допустим | `http`, `server`, `location` | только `location` |

Следите за слэшами: `location /static/` с `alias /var/www/build` (без слэша) даст `/var/www/buildapp.js`. Если префикс location совпадает с концом пути, проще `root`: `location /images/ { alias /data/images/; }` — то же самое, что `root /data;`.

## `index` и запросы к каталогам

Для URI, оканчивающегося на `/`, директива `index` перечисляет файлы, которые надо попробовать: `index index.html;`. Если файл есть, nginx делает на него внутреннее перенаправление. Без индексного файла и без `autoindex on` запрос к каталогу вернёт 403.

## `try_files`

`try_files` по очереди проверяет перечисленные файлы и отдаёт первый существующий. Последний параметр — запасной вариант: URI для внутреннего перенаправления, именованный location или `=код`:

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

Для `/about` nginx проверит файл `$root/about`, затем каталог `$root/about/` (и его индексный файл), а если нет ни того ни другого — сделает внутреннее перенаправление на `/index.html`. Статус ответа останется 200, адрес в браузере не изменится.

`=404` последним параметром возвращает ошибку вместо запасного файла: `try_files $uri =404;`.

## Fallback для SPA

У одностраничного приложения один HTML-файл, а `/profile/42` отрисовывает клиентский роутер. Когда пользователь открывает такой адрес напрямую или перезагружает страницу, nginx получает запрос к несуществующему файлу. Без fallback ответом будет 404, с `try_files $uri $uri/ /index.html` nginx вернёт оболочку приложения, и дальше работает роутер.

Применяйте fallback только к маршрутам страниц. Отсутствующий скрипт или картинка должны получить настоящий 404, иначе браузер получит HTML вместо JavaScript и выдаст непонятное `Unexpected token '<'`:

```nginx
server {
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
```

## Кэширование: ассеты с хешем и `index.html`

Сборщики добавляют в имена файлов хеш содержимого: `app.3f9a1c.js`. Когда код меняется, меняется и имя, поэтому такой файл можно кэшировать **навсегда**: `expires 1y` выставляет `Expires` и `Cache-Control: max-age=31536000`, а `immutable` говорит браузеру не перепроверять файл даже при перезагрузке.

`index.html` сохраняет имя и ссылается на актуальные хеши, поэтому надолго кэшировать его нельзя. `Cache-Control: no-cache` означает «храни, но перепроверяй перед каждым использованием»: с `ETag`/`Last-Modified`, которые nginx отправляет для статики, проверка — это дешёвый ответ `304 Not Modified`.

| Файл | Заголовок | Причина |
|---|---|---|
| `/assets/app.3f9a1c.js` | `max-age=31536000, immutable` | у новой версии новое имя |
| `/index.html` | `no-cache` | должен указывать на свежие хеши |
| `/favicon.ico`, `/robots.txt` | короткий `max-age` | имя не меняется |

Помните о правиле наследования: `add_header` в `location /assets/` отменяет для этого location директивы `add_header` уровня `server`.

## Эффективная отдача файлов

`sendfile on;` позволяет ядру копировать файл в сокет, минуя пространство пользователя. `tcp_nopush on;` вместе с `sendfile` отправляет заголовки и начало файла одним пакетом. `open_file_cache` кэширует дескрипторы и метаданные часто запрашиваемых файлов.

## Что спрашивают на собеседовании

- Чем `root` отличается от `alias` и где допустим каждый?
- Как работает `try_files $uri $uri/ /index.html` и с каким статусом отвечает fallback?
- Почему для `/assets/` не нужен fallback на `index.html`?
- Как кэшировать ассеты с хешем и `index.html` и почему по-разному?
- Что вернёт запрос к каталогу без индексного файла?
