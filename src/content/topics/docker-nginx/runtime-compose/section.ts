import type { SectionDef } from '../../../types';

export const runtimeCompose: SectionDef = {
  id: 'runtime-compose',
  title: { ru: 'Данные, сети и Compose', en: 'Data, networking and Compose' },
  summary: {
    ru: 'Тома, bind mount и tmpfs, сети Docker и публикация портов, Compose, healthcheck, depends_on и политики перезапуска.',
    en: 'Volumes, bind mounts and tmpfs, Docker networks and port publishing, Compose, healthchecks, depends_on and restart policies.',
  },
  articles: [
    {
      id: 'volumes-bind-mounts',
      title: { ru: 'Тома и bind mount', en: 'Volumes and bind mounts' },
      summary: {
        ru: 'Слой записи контейнера, именованные и анонимные тома, bind mount, tmpfs, заполнение томов и права UID.',
        en: 'The container writable layer, named and anonymous volumes, bind mounts, tmpfs, volume pre-filling and UID permissions.',
      },
      sources: [
        { title: 'Docker Docs — Storage overview', url: 'https://docs.docker.com/engine/storage/' },
        { title: 'Docker Docs — Volumes', url: 'https://docs.docker.com/engine/storage/volumes/' },
        { title: 'Docker Docs — Bind mounts', url: 'https://docs.docker.com/engine/storage/bind-mounts/' },
        { title: 'Docker Docs — tmpfs mounts', url: 'https://docs.docker.com/engine/storage/tmpfs/' },
      ],
      quiz: [
        {
          id: 'writable-layer',
          kind: 'single',
          prompt: {
            ru: 'Postgres запущен без томов: `docker run -d --name db postgres:17`. Затем контейнер удалили и запустили заново той же командой. Что с данными?',
            en: 'Postgres is started without volumes: `docker run -d --name db postgres:17`. The container is then removed and started again with the same command. What happens to the data?',
          },
          options: [
            { id: 'a', text: { ru: 'Данные потеряны: они жили в слое записи удалённого контейнера', en: 'The data is lost: it lived in the writable layer of the removed container' } },
            { id: 'b', text: { ru: 'Данные сохранились в образе `postgres:17`', en: 'The data was saved into the `postgres:17` image' } },
            { id: 'c', text: { ru: 'Данные сохранились, потому что имя контейнера то же', en: 'The data survived because the container name is the same' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Образ неизменяем, а слой записи удаляется вместе с контейнером. Имя контейнера ни к каким данным не привязано. (Образ `postgres` объявляет `VOLUME`, поэтому файлы попали в анонимный том, но новый контейнер получит новый пустой анонимный том, и данные для него всё равно потеряны.)',
            en: 'The image is immutable, and the writable layer is removed with the container. The container name is not tied to any data. (The `postgres` image declares a `VOLUME`, so the files went to an anonymous volume, but the new container gets a fresh empty anonymous volume, so the data is lost to it anyway.)',
          },
          difficulty: 1,
        },
        {
          id: 'prefill-stale',
          kind: 'single',
          prompt: {
            ru: 'Статика фронтенда лежит в образе в `/usr/share/nginx/html`, и этот каталог смонтирован как именованный том `static`. После деплоя нового образа пользователи видят старую версию. Почему?',
            en: 'The frontend static files are in the image at `/usr/share/nginx/html`, and that directory is mounted as a named volume `static`. After deploying a new image, users still see the old version. Why?',
          },
          options: [
            { id: 'a', text: { ru: 'Docker копирует файлы образа в том только пока том пуст; дальше том хранит старые файлы', en: 'Docker copies image files into a volume only while the volume is empty; after that the volume keeps the old files' } },
            { id: 'b', text: { ru: 'Именованные тома доступны только на чтение', en: 'Named volumes are read-only' } },
            { id: 'c', text: { ru: 'Новый образ не скачался, потому что тег тот же', en: 'The new image was not pulled because the tag is the same' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Заполнение тома из образа происходит один раз, при первом монтировании пустого тома. Новый образ кладёт новые файлы в свой каталог, но том их закрывает. Статику не держат в томах; если нужно — том удаляют при деплое. Вариант про тег возможен в жизни, но условие говорит, что новый образ задеплоен.',
            en: 'Pre-filling from the image happens once, when an empty volume is first mounted. The new image has new files in its directory, but the volume covers them. Static files do not belong in volumes; if they must be there, the volume is removed on deploy. The tag option can happen in real life, but the question states the new image was deployed.',
          },
          difficulty: 2,
        },
        {
          id: 'bind-hides',
          kind: 'single',
          prompt: {
            ru: 'В образе в `/app/node_modules` установлены зависимости. Разработчик запускает `docker run -v "$PWD:/app" app`, а в `$PWD` нет `node_modules`. Что увидит процесс?',
            en: 'The image has dependencies installed in `/app/node_modules`. A developer runs `docker run -v "$PWD:/app" app`, and `$PWD` has no `node_modules`. What does the process see?',
          },
          options: [
            { id: 'a', text: { ru: 'Каталога `node_modules` нет: bind mount закрыл `/app` образа', en: 'No `node_modules` directory: the bind mount covered the image `/app`' } },
            { id: 'b', text: { ru: '`node_modules` из образа, объединённые с файлами хоста', en: '`node_modules` from the image merged with the host files' } },
            { id: 'c', text: { ru: 'Docker скопирует `node_modules` из образа в `$PWD`', en: 'Docker copies `node_modules` from the image into `$PWD`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Bind mount ничего не объединяет и не копирует — он подменяет каталог целиком. Копирование из образа бывает только у пустого именованного или анонимного тома. Обычное решение — дополнительный том `-v /app/node_modules`.',
            en: 'A bind mount neither merges nor copies: it replaces the directory entirely. Copying from the image happens only for an empty named or anonymous volume. The usual fix is an extra volume `-v /app/node_modules`.',
          },
          difficulty: 2,
        },
        {
          id: 'mount-kinds',
          kind: 'multiple',
          prompt: { ru: 'Какие утверждения верны?', en: 'Which statements are true?' },
          options: [
            { id: 'a', text: { ru: 'tmpfs хранит данные в памяти, и они исчезают при остановке контейнера', en: 'tmpfs keeps data in memory, and it disappears when the container stops' } },
            { id: 'b', text: { ru: 'Именованный том переживает `docker rm` контейнера', en: 'A named volume survives `docker rm` of the container' } },
            { id: 'c', text: { ru: '`docker run --rm` удаляет анонимные тома контейнера', en: '`docker run --rm` removes the anonymous volumes of the container' } },
            { id: 'd', text: { ru: 'Docker удаляет каталог bind mount на хосте, когда контейнер удалён', en: 'Docker deletes the bind-mounted host directory when the container is removed' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'tmpfs живёт в памяти и только пока работает контейнер; именованные тома удаляют явно; `--rm` чистит анонимные тома. Каталог bind mount принадлежит хосту, и Docker его никогда не удаляет.',
            en: 'tmpfs lives in memory and only while the container runs; named volumes are removed explicitly; `--rm` cleans up anonymous volumes. A bind-mounted directory belongs to the host, and Docker never deletes it.',
          },
          difficulty: 1,
        },
        {
          id: 'uid-permission',
          kind: 'single',
          prompt: {
            ru: 'Файлы в `./data` на хосте принадлежат UID 1000. Контейнер работает как `USER 10001` и падает с `EACCES` при записи в смонтированный `./data:/data`. В чём причина?',
            en: 'The files in `./data` on the host belong to UID 1000. The container runs as `USER 10001` and fails with `EACCES` when writing into the mounted `./data:/data`. What is the cause?',
          },
          options: [
            { id: 'a', text: { ru: 'Права проверяются по числовому UID, а bind mount сохраняет владельца с хоста', en: 'Permissions are checked by numeric UID, and a bind mount keeps the host owner' } },
            { id: 'b', text: { ru: 'Bind mount всегда только для чтения', en: 'Bind mounts are always read-only' } },
            { id: 'c', text: { ru: 'Пользователь 10001 не существует на хосте, поэтому Docker запрещает монтирование', en: 'User 10001 does not exist on the host, so Docker forbids the mount' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Ядро сравнивает UID процесса (10001) с владельцем файлов (1000) — это разные пользователи. Решения: `--user` с UID хоста, пользователь с тем же UID в образе или смена владельца каталога. Bind mount по умолчанию доступен на запись, только для чтения он становится с `:ro`.',
            en: 'The kernel compares the process UID (10001) with the file owner (1000): different users. Fixes: `--user` with the host UID, a user with the same UID in the image, or changing the directory owner. A bind mount is writable by default; it becomes read-only only with `:ro`.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'networking',
      title: { ru: 'Сети Docker', en: 'Docker networking' },
      summary: {
        ru: 'Сетевые драйверы, bridge по умолчанию и пользовательская сеть с DNS, публикация портов и трафик между контейнерами.',
        en: 'Network drivers, the default bridge versus a user-defined network with DNS, port publishing and container-to-container traffic.',
      },
      sources: [
        { title: 'Docker Docs — Networking overview', url: 'https://docs.docker.com/engine/network/' },
        { title: 'Docker Docs — Bridge network driver', url: 'https://docs.docker.com/engine/network/drivers/bridge/' },
        { title: 'Docker Docs — Port publishing and mapping', url: 'https://docs.docker.com/engine/network/port-publishing/' },
        { title: 'Docker Docs — Networking in Compose', url: 'https://docs.docker.com/compose/how-tos/networking/' },
      ],
      quiz: [
        {
          id: 'localhost-inside',
          kind: 'single',
          prompt: {
            ru: 'В Compose есть сервисы `api` и `db` (Postgres, порт 5432, опубликован как `5432:5432`). В `api` задано `DATABASE_HOST=localhost`, и подключение отклоняется. Как исправить?',
            en: 'A Compose project has services `api` and `db` (Postgres, port 5432, published as `5432:5432`). `api` has `DATABASE_HOST=localhost`, and the connection is refused. How do you fix it?',
          },
          options: [
            { id: 'a', text: { ru: '`DATABASE_HOST=db`: `localhost` в контейнере — это сам контейнер `api`', en: '`DATABASE_HOST=db`: `localhost` inside a container is the `api` container itself' } },
            { id: 'b', text: { ru: 'Опубликовать порт 5432 и у `api`', en: 'Publish port 5432 on `api` too' } },
            { id: 'c', text: { ru: 'Запустить `db` с `--network none`', en: 'Run `db` with `--network none`' } },
            { id: 'd', text: { ru: 'Заменить `localhost` на `0.0.0.0`', en: 'Replace `localhost` with `0.0.0.0`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'У каждого контейнера своё сетевое пространство имён и свой loopback. Compose регистрирует имя сервиса во встроенном DNS сети проекта, поэтому адрес базы — `db:5432`. Публикация портов касается доступа с хоста, а не между контейнерами.',
            en: 'Each container has its own network namespace and its own loopback. Compose registers the service name in the built-in DNS of the project network, so the database address is `db:5432`. Port publishing is about access from the host, not between containers.',
          },
          difficulty: 1,
        },
        {
          id: 'default-bridge-dns',
          kind: 'single',
          prompt: {
            ru: 'Два контейнера запущены без `--network`: `docker run -d --name db postgres:17` и `docker run -d --name api api`. Почему `api` не может подключиться к `db` по имени?',
            en: 'Two containers are started without `--network`: `docker run -d --name db postgres:17` and `docker run -d --name api api`. Why can `api` not connect to `db` by name?',
          },
          options: [
            { id: 'a', text: { ru: 'В сети bridge по умолчанию нет разрешения имён; нужна пользовательская сеть', en: 'The default bridge network has no name resolution; a user-defined network is needed' } },
            { id: 'b', text: { ru: 'Контейнеры без `--network` вообще не имеют сети', en: 'Containers without `--network` have no network at all' } },
            { id: 'c', text: { ru: 'Нужно опубликовать порт `db` через `-p`', en: 'The `db` port must be published with `-p`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Оба контейнера попали в сеть `bridge` по умолчанию и видят друг друга по IP, но встроенный DNS работает только в пользовательских сетях. `docker network create app-net` и `--network app-net` для обоих решают проблему. Сеть у них есть — это и есть `bridge`; без сети они были бы с `--network none`.',
            en: 'Both containers joined the default `bridge` network and can reach each other by IP, but the built-in DNS works only on user-defined networks. `docker network create app-net` and `--network app-net` on both solve it. They do have a network, the default `bridge`; no network would be `--network none`.',
          },
          difficulty: 2,
        },
        {
          id: 'publish-scope',
          kind: 'multiple',
          prompt: { ru: 'Что верно о публикации портов?', en: 'What is true about port publishing?' },
          options: [
            { id: 'a', text: { ru: '`-p 8080:80` слушает на всех интерфейсах хоста', en: '`-p 8080:80` listens on all host interfaces' } },
            { id: 'b', text: { ru: '`-p 127.0.0.1:8080:80` доступен только с самого хоста', en: '`-p 127.0.0.1:8080:80` is reachable only from the host itself' } },
            { id: 'c', text: { ru: '`EXPOSE 80` в Dockerfile публикует порт 80 на хосте', en: '`EXPOSE 80` in a Dockerfile publishes port 80 on the host' } },
            { id: 'd', text: { ru: 'С `--network host` флаг `-p` игнорируется', en: 'With `--network host` the `-p` flag is ignored' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Без IP порт публикуется на всех интерфейсах; с `127.0.0.1` — только на loopback хоста. `EXPOSE` лишь документирует порт (и используется `-P`). В режиме `host` контейнер слушает интерфейсы хоста напрямую, отображать нечего.',
            en: 'Without an IP the port is published on every interface; with `127.0.0.1`, only on the host loopback. `EXPOSE` only documents the port (and is used by `-P`). In `host` mode the container listens on the host interfaces directly, so there is nothing to map.',
          },
          difficulty: 1,
        },
        {
          id: 'container-port',
          kind: 'single',
          prompt: {
            ru: 'Сервис `api` слушает порт 3000 и опубликован как `"8080:3000"`. Какой адрес должен использовать сервис `web` из той же сети Compose?',
            en: 'Service `api` listens on port 3000 and is published as `"8080:3000"`. Which address should service `web` on the same Compose network use?',
          },
          options: [
            { id: 'a', text: '`http://api:3000`' },
            { id: 'b', text: '`http://api:8080`' },
            { id: 'c', text: '`http://localhost:8080`' },
            { id: 'd', text: '`http://localhost:3000`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Внутри сети контейнеры обращаются напрямую к порту контейнера, поэтому `api:3000`. Порт 8080 существует только на хосте, а `localhost` в `web` — это сам `web`.',
            en: 'Inside the network containers talk directly to the container port, so `api:3000`. Port 8080 exists only on the host, and `localhost` in `web` is `web` itself.',
          },
          difficulty: 1,
        },
        {
          id: 'firewall-bypass',
          kind: 'single',
          prompt: {
            ru: 'На Linux-сервере ufw запрещает всё, кроме 22 и 443. Redis запущен с `-p 6379:6379`. Доступен ли Redis из интернета?',
            en: 'On a Linux server ufw denies everything except 22 and 443. Redis runs with `-p 6379:6379`. Is Redis reachable from the internet?',
          },
          options: [
            { id: 'a', text: { ru: 'Может быть доступен: Docker пишет свои правила iptables, которые обходят правила ufw', en: 'It can be: Docker writes its own iptables rules, which bypass the ufw rules' } },
            { id: 'b', text: { ru: 'Нет, ufw всегда имеет приоритет', en: 'No, ufw always takes precedence' } },
            { id: 'c', text: { ru: 'Нет, Docker публикует порты только на localhost', en: 'No, Docker publishes ports only on localhost' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Опубликованные порты Docker обрабатывает в собственных цепочках iptables (NAT и `DOCKER`), до которых правила ufw не доходят. Без IP хоста порт слушает все интерфейсы. Защита — `-p 127.0.0.1:6379:6379` или вовсе не публиковать порт, оставив доступ только из сети контейнеров.',
            en: 'Docker handles published ports in its own iptables chains (NAT and `DOCKER`), which ufw rules do not reach. Without a host IP the port listens on every interface. The protection is `-p 127.0.0.1:6379:6379` or not publishing the port at all, keeping access within the container network.',
          },
          difficulty: 3,
        },
      ],
    },
    {
      id: 'compose',
      title: { ru: 'Docker Compose', en: 'Docker Compose' },
      summary: {
        ru: 'Сервисы, сборка, порты, переменные и интерполяция, тома и сети, профили, файлы переопределения и имя проекта.',
        en: 'Services, builds, ports, variables and interpolation, volumes and networks, profiles, override files and the project name.',
      },
      sources: [
        { title: 'Docker Docs — Compose file reference', url: 'https://docs.docker.com/reference/compose-file/' },
        { title: 'Docker Docs — Compose services', url: 'https://docs.docker.com/reference/compose-file/services/' },
        { title: 'Docker Docs — Interpolation', url: 'https://docs.docker.com/reference/compose-file/interpolation/' },
        { title: 'Docker Docs — Merge Compose files', url: 'https://docs.docker.com/compose/how-tos/multiple-compose-files/merge/' },
      ],
      quiz: [
        {
          id: 'env-vs-env-file',
          kind: 'single',
          prompt: {
            ru: 'В каталоге проекта лежит `.env` с `TAG=1.4.0`, в `compose.yaml` — `image: shop-api:${TAG}`, а у сервиса нет `env_file`. Что верно?',
            en: 'The project directory has `.env` with `TAG=1.4.0`, `compose.yaml` has `image: shop-api:${TAG}`, and the service has no `env_file`. What is true?',
          },
          options: [
            { id: 'a', text: { ru: 'Образ будет `shop-api:1.4.0`, но переменной `TAG` внутри контейнера нет', en: 'The image is `shop-api:1.4.0`, but there is no `TAG` variable inside the container' } },
            { id: 'b', text: { ru: 'Образ будет `shop-api:1.4.0`, и `TAG` доступна в контейнере', en: 'The image is `shop-api:1.4.0`, and `TAG` is available inside the container' } },
            { id: 'c', text: { ru: '`${TAG}` останется строкой, потому что нет `env_file`', en: '`${TAG}` stays a literal string because there is no `env_file`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`.env` в каталоге проекта используется для интерполяции файла Compose. В контейнер переменные попадают только через `environment` или `env_file`. Это два разных механизма.',
            en: '`.env` in the project directory feeds interpolation of the Compose file. Variables reach the container only through `environment` or `env_file`. These are two separate mechanisms.',
          },
          difficulty: 2,
        },
        {
          id: 'down-v',
          kind: 'single',
          prompt: {
            ru: 'Чем `docker compose down -v` отличается от `docker compose down`?',
            en: 'How does `docker compose down -v` differ from `docker compose down`?',
          },
          options: [
            { id: 'a', text: { ru: 'Дополнительно удаляет именованные тома, объявленные в файле, и анонимные тома', en: 'It also removes the named volumes declared in the file and anonymous volumes' } },
            { id: 'b', text: { ru: 'Дополнительно удаляет образы сервисов', en: 'It also removes the service images' } },
            { id: 'c', text: { ru: 'Выводит подробный лог остановки', en: 'It prints a verbose shutdown log' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`down` удаляет контейнеры и сети проекта, тома оставляет. `-v` удаляет ещё и тома — включая данные базы. Образы удаляет `--rmi`; `-v` здесь означает volumes, а не verbose.',
            en: '`down` removes the project containers and networks and keeps volumes. `-v` also removes volumes, database data included. Images are removed with `--rmi`; here `-v` means volumes, not verbose.',
          },
          difficulty: 1,
        },
        {
          id: 'project-name',
          kind: 'single',
          prompt: {
            ru: 'Два клона одного репозитория лежат в `~/a/shop` и `~/b/shop`, в `compose.yaml` нет ключа `name`. Оба запускают `docker compose up`. Что произойдёт с томом `pgdata`?',
            en: 'Two clones of one repository live in `~/a/shop` and `~/b/shop`, and `compose.yaml` has no `name` key. Both run `docker compose up`. What happens to the `pgdata` volume?',
          },
          options: [
            { id: 'a', text: { ru: 'Оба проекта называются `shop` и используют один том `shop_pgdata`', en: 'Both projects are named `shop` and use the same `shop_pgdata` volume' } },
            { id: 'b', text: { ru: 'Compose создаёт отдельный том для каждого полного пути', en: 'Compose creates a separate volume for each full path' } },
            { id: 'c', text: { ru: 'Второй запуск падает с ошибкой о занятом имени тома', en: 'The second run fails with a volume name conflict' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'По умолчанию имя проекта — имя каталога (`shop`), а оно же — префикс ресурсов. Второй запуск подключится к тем же ресурсам (и пересоздаст контейнеры первого). Разделить проекты можно через `-p`, `COMPOSE_PROJECT_NAME` или ключ `name`.',
            en: 'By default the project name is the directory name (`shop`), which prefixes the resources. The second run attaches to the same resources (and recreates the first one\'s containers). Separate them with `-p`, `COMPOSE_PROJECT_NAME` or the `name` key.',
          },
          difficulty: 3,
        },
        {
          id: 'profiles-override',
          kind: 'multiple',
          prompt: { ru: 'Что верно о профилях и файлах переопределения?', en: 'What is true about profiles and override files?' },
          options: [
            { id: 'a', text: { ru: 'Сервис с `profiles: [debug]` не стартует при обычном `docker compose up`', en: 'A service with `profiles: [debug]` does not start on a plain `docker compose up`' } },
            { id: 'b', text: { ru: '`compose.override.yaml` рядом с `compose.yaml` применяется автоматически', en: '`compose.override.yaml` next to `compose.yaml` is applied automatically' } },
            { id: 'c', text: { ru: 'При слиянии файлов списки `ports` из обоих файлов объединяются', en: 'When files merge, the `ports` lists from both files are combined' } },
            { id: 'd', text: { ru: 'Файл, указанный через `-f` последним, полностью заменяет предыдущие', en: 'The file passed last with `-f` fully replaces the earlier ones' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Сервисы с профилями стартуют только с `--profile`. Override-файл подхватывается сам. Слияние поэлементное: скаляры заменяются, а списки вроде `ports` складываются, так что последний файл не заменяет предыдущие целиком.',
            en: 'Services with profiles start only with `--profile`. The override file is picked up automatically. Merging is per key: scalars are replaced and lists such as `ports` are combined, so the last file does not replace the earlier ones wholesale.',
          },
          difficulty: 2,
        },
        {
          id: 'up-recreate',
          kind: 'single',
          prompt: {
            ru: 'Проект запущен. Вы поменяли `environment` только у сервиса `api` и снова выполнили `docker compose up -d`. Что произойдёт?',
            en: 'The project is running. You change `environment` of the `api` service only and run `docker compose up -d` again. What happens?',
          },
          options: [
            { id: 'a', text: { ru: 'Пересоздаётся только контейнер `api`, остальные продолжают работать', en: 'Only the `api` container is recreated; the others keep running' } },
            { id: 'b', text: { ru: 'Пересоздаются все контейнеры проекта', en: 'Every container in the project is recreated' } },
            { id: 'c', text: { ru: 'Ничего: изменения применяются только после `down`', en: 'Nothing: changes apply only after `down`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`up` сравнивает желаемую конфигурацию с запущенной и пересоздаёт только изменившиеся сервисы. `down` для этого не нужен. Переменные окружения нельзя поменять в живом контейнере, поэтому `api` именно пересоздаётся, а не перезапускается.',
            en: '`up` compares the desired configuration with what runs and recreates only the services that changed. No `down` is needed. Environment variables cannot change in a live container, so `api` is recreated, not just restarted.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'compose-start-order',
          title: { ru: 'Порядок запуска сервисов', en: 'Service start order' },
          description: {
            ru: 'Напишите `startOrder(services)`, где `services` — объект `{ [name]: { depends_on?: string[] | Record<string, { condition: string }> } }`, как в Compose (короткая форма-список или длинная форма-объект). Верните массив имён в порядке запуска: зависимость раньше зависимого. Если готовы к запуску сразу несколько сервисов, первым идёт меньший по алфавиту. Если сервис зависит от неизвестного имени, бросьте `Error` с текстом, содержащим `unknown service`; при циклической зависимости — `Error` с текстом, содержащим `cycle`.',
            en: 'Write `startOrder(services)`, where `services` is an object `{ [name]: { depends_on?: string[] | Record<string, { condition: string }> } }` as in Compose (the short list form or the long object form). Return the names in start order: a dependency before its dependent. When several services are ready at once, the alphabetically smaller one goes first. If a service depends on an unknown name, throw an `Error` whose message contains `unknown service`; on a dependency cycle, throw an `Error` whose message contains `cycle`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function startOrder(services) {\n  return Object.keys(services).sort();\n}\n',
          solution: String.raw`function startOrder(services) {
  const depsOf = (name) => {
    const deps = services[name].depends_on || [];
    return Array.isArray(deps) ? deps : Object.keys(deps);
  };
  const names = Object.keys(services);
  const pending = new Map();
  for (const name of names) {
    for (const dep of depsOf(name)) {
      if (!(dep in services)) throw new Error('unknown service ' + dep + ' in ' + name);
    }
    pending.set(name, new Set(depsOf(name)));
  }
  const order = [];
  while (pending.size > 0) {
    const ready = [...pending.keys()].filter((name) => pending.get(name).size === 0).sort();
    if (ready.length === 0) throw new Error('dependency cycle between ' + [...pending.keys()].join(', '));
    const next = ready[0];
    order.push(next);
    pending.delete(next);
    for (const deps of pending.values()) deps.delete(next);
  }
  return order;
}
`,
          tests: String.raw`
test('dependencies start first', () => {
  const services = {
    api: { depends_on: ['db', 'cache'] },
    cache: {},
    db: {},
    web: { depends_on: ['api'] },
  };
  expect(startOrder(services)).toEqual(['cache', 'db', 'api', 'web']);
});

test('the long depends_on form is supported', () => {
  const services = {
    api: { depends_on: { migrate: { condition: 'service_completed_successfully' }, db: { condition: 'service_healthy' } } },
    migrate: { depends_on: { db: { condition: 'service_healthy' } } },
    db: {},
  };
  expect(startOrder(services)).toEqual(['db', 'migrate', 'api']);
});

test('ties are broken alphabetically at every step', () => {
  const services = {
    zeta: {},
    alpha: { depends_on: ['zeta'] },
    beta: {},
  };
  expect(startOrder(services)).toEqual(['beta', 'zeta', 'alpha']);
});

test('services without dependencies are sorted', () => {
  expect(startOrder({ b: {}, c: {}, a: {} })).toEqual(['a', 'b', 'c']);
});

test('an unknown dependency throws', () => {
  expect(() => startOrder({ api: { depends_on: ['dbb'] }, db: {} })).toThrow(/unknown service/);
});

test('a cycle throws', () => {
  const services = { a: { depends_on: ['b'] }, b: { depends_on: ['c'] }, c: { depends_on: ['a'] }, d: {} };
  expect(() => startOrder(services)).toThrow(/cycle/);
});
`,
          hints: [
            {
              ru: 'Алгоритм Кана: на каждом шаге берите среди сервисов без незапущенных зависимостей наименьший по алфавиту.',
              en: 'Kahn\'s algorithm: at every step take the alphabetically smallest service whose dependencies have all started.',
            },
            {
              ru: 'Если сервисы ещё остались, а готовых нет, — это цикл.',
              en: 'If services remain but none is ready, that is a cycle.',
            },
          ],
        },
      ],
    },
    {
      id: 'healthchecks-restart',
      title: { ru: 'Healthcheck и политики перезапуска', en: 'Healthchecks and restart policies' },
      summary: {
        ru: 'HEALTHCHECK и его параметры, healthcheck в Compose, условия depends_on и политики no, on-failure, always, unless-stopped.',
        en: 'HEALTHCHECK and its options, healthchecks in Compose, depends_on conditions and the no, on-failure, always and unless-stopped policies.',
      },
      sources: [
        { title: 'Docker Docs — Dockerfile reference: HEALTHCHECK', url: 'https://docs.docker.com/reference/dockerfile/#healthcheck' },
        { title: 'Docker Docs — Compose services: healthcheck', url: 'https://docs.docker.com/reference/compose-file/services/#healthcheck' },
        { title: 'Docker Docs — Control startup order in Compose', url: 'https://docs.docker.com/compose/how-tos/startup-order/' },
        { title: 'Docker Docs — Start containers automatically', url: 'https://docs.docker.com/engine/containers/start-containers-automatically/' },
      ],
      quiz: [
        {
          id: 'unhealthy-restart',
          kind: 'single',
          prompt: {
            ru: 'Контейнер запущен с `--restart always` и стал `unhealthy`, но процесс продолжает работать. Что сделает обычный Docker Engine (без Swarm)?',
            en: 'A container runs with `--restart always` and became `unhealthy`, but its process keeps running. What does plain Docker Engine (no Swarm) do?',
          },
          options: [
            { id: 'a', text: { ru: 'Ничего: политика перезапуска реагирует на завершение процесса, а не на статус здоровья', en: 'Nothing: the restart policy reacts to the process exiting, not to the health status' } },
            { id: 'b', text: { ru: 'Перезапустит контейнер после `retries` неудач', en: 'It restarts the container after `retries` failures' } },
            { id: 'c', text: { ru: 'Удалит контейнер и создаст новый', en: 'It removes the container and creates a new one' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Статус `unhealthy` виден в `docker ps` и событиях, но Engine сам ничего не перезапускает. Заменяют нездоровые экземпляры Swarm и Kubernetes; в обычном Docker приложение должно завершиться само или по статусу должен действовать внешний инструмент.',
            en: 'The `unhealthy` status shows in `docker ps` and events, but the Engine restarts nothing by itself. Swarm and Kubernetes replace unhealthy instances; with plain Docker the app must exit on its own, or an external tool must act on the status.',
          },
          difficulty: 2,
        },
        {
          id: 'start-period',
          kind: 'single',
          prompt: {
            ru: 'Что делает `start_period: 30s` в healthcheck?',
            en: 'What does `start_period: 30s` do in a healthcheck?',
          },
          options: [
            { id: 'a', text: { ru: 'Первые 30 секунд неудачные проверки не засчитываются в `retries`, но успешная сразу делает контейнер `healthy`', en: 'For the first 30 seconds failed checks do not count toward `retries`, but a success marks the container `healthy` at once' } },
            { id: 'b', text: { ru: 'Откладывает первую проверку ровно на 30 секунд', en: 'Delays the first check by exactly 30 seconds' } },
            { id: 'c', text: { ru: 'Ограничивает длительность одной проверки 30 секундами', en: 'Limits one check to 30 seconds' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Период запуска даёт приложению время подняться: проверки идут (с `start_interval`), но неудачи не приближают `unhealthy`. Ограничение одной проверки — это `timeout`.',
            en: 'The start period gives the app time to come up: checks run (at `start_interval`), but failures do not bring it closer to `unhealthy`. The limit for one check is `timeout`.',
          },
          difficulty: 2,
        },
        {
          id: 'depends-conditions',
          kind: 'multiple',
          prompt: {
            ru: 'Сервис `api` должен стартовать после того, как база готова принимать подключения, а разовая задача `migrate` успешно завершилась. Что нужно?',
            en: 'Service `api` must start after the database accepts connections and a one-off `migrate` job has finished successfully. What is needed?',
          },
          options: [
            { id: 'a', text: { ru: 'У `db` — `healthcheck`, например на `pg_isready`', en: 'A `healthcheck` on `db`, for example with `pg_isready`' } },
            { id: 'b', text: { ru: '`depends_on: db: condition: service_healthy` у `api`', en: '`depends_on: db: condition: service_healthy` on `api`' } },
            { id: 'c', text: { ru: '`depends_on: migrate: condition: service_completed_successfully` у `api`', en: '`depends_on: migrate: condition: service_completed_successfully` on `api`' } },
            { id: 'd', text: { ru: '`restart: always` у `migrate`', en: '`restart: always` on `migrate`' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: '`service_healthy` требует healthcheck у зависимости, `service_completed_successfully` ждёт выхода с кодом 0. `restart: always` у разовой задачи заставил бы её выполняться снова и снова, и она бы никогда не «завершилась».',
            en: '`service_healthy` requires a healthcheck on the dependency, and `service_completed_successfully` waits for exit code 0. `restart: always` on a one-off job would rerun it forever, so it would never "complete".',
          },
          difficulty: 2,
        },
        {
          id: 'always-vs-unless',
          kind: 'single',
          prompt: {
            ru: 'Контейнер остановили вручную `docker stop`, затем перезапустился демон Docker (например, после перезагрузки сервера). Какая политика снова поднимет контейнер?',
            en: 'A container was stopped manually with `docker stop`, then the Docker daemon restarted (for example after a server reboot). Which policy brings the container back?',
          },
          options: [
            { id: 'a', text: '`always`' },
            { id: 'b', text: '`unless-stopped`' },
            { id: 'c', text: '`on-failure`' },
            { id: 'd', text: '`no`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`always` поднимает контейнер при старте демона, даже если его останавливали вручную. `unless-stopped` помнит ручную остановку и оставляет контейнер выключенным. `on-failure` на перезапуск демона не реагирует, `no` не перезапускает никогда.',
            en: '`always` brings the container up when the daemon starts, even after a manual stop. `unless-stopped` remembers the manual stop and keeps it down. `on-failure` does not react to a daemon restart, and `no` never restarts.',
          },
          difficulty: 2,
        },
        {
          id: 'healthcheck-tool',
          kind: 'single',
          prompt: {
            ru: 'Образ на distroless, healthcheck: `test: ["CMD", "curl", "-f", "http://localhost:3000/health"]`. Сервис отвечает на `/health`, но контейнер становится `unhealthy`. Почему?',
            en: 'The image is distroless, the healthcheck is `test: ["CMD", "curl", "-f", "http://localhost:3000/health"]`. The service answers on `/health`, but the container becomes `unhealthy`. Why?',
          },
          options: [
            { id: 'a', text: { ru: 'Команда выполняется внутри контейнера, а `curl` в distroless нет', en: 'The command runs inside the container, and distroless has no `curl`' } },
            { id: 'b', text: { ru: 'Healthcheck выполняется на хосте, где `localhost:3000` не опубликован', en: 'The healthcheck runs on the host, where `localhost:3000` is not published' } },
            { id: 'c', text: { ru: 'Exec-форма `CMD` в healthcheck не поддерживается', en: 'The exec form `CMD` is not supported in healthchecks' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Healthcheck — процесс внутри контейнера, и бинарник должен там быть. В distroless нет ни `curl`, ни shell; проверку пишут на рантайме (`["CMD", "node", "healthcheck.js"]`) или кладут маленький статический бинарник. Exec-форма поддерживается и предпочтительна.',
            en: 'A healthcheck is a process inside the container, so the binary must be there. Distroless has neither `curl` nor a shell; write the check with the runtime (`["CMD", "node", "healthcheck.js"]`) or add a small static binary. The exec form is supported and preferred.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'restart-policy',
          title: { ru: 'Решение о перезапуске', en: 'Restart decision' },
          description: {
            ru: 'Напишите `shouldRestart(policy, event)`, которая решает, перезапустит ли демон Docker контейнер.\n\n`policy` — `"no"`, `"always"`, `"unless-stopped"`, `"on-failure"` или `"on-failure:N"` (N — максимум перезапусков).\n\n`event` — одно из:\n\n- `{ type: "exit", code, restarts }` — процесс завершился сам, `restarts` — сколько раз контейнер уже перезапускали;\n- `{ type: "manual-stop" }` — `docker stop`;\n- `{ type: "daemon-restart", manuallyStopped }` — демон стартовал заново, `manuallyStopped` говорит, был ли контейнер перед этим остановлен вручную.\n\nПравила: `no` никогда не перезапускает; ручная остановка не вызывает перезапуск ни при какой политике; `always` и `unless-stopped` перезапускают при любом `exit`; `on-failure` — только при ненулевом коде и, если задан N, пока `restarts < N`; при `daemon-restart` `always` перезапускает всегда, `unless-stopped` — только если контейнер не останавливали вручную, а `on-failure` и `no` — нет.',
            en: 'Write `shouldRestart(policy, event)` that decides whether the Docker daemon restarts a container.\n\n`policy` is `"no"`, `"always"`, `"unless-stopped"`, `"on-failure"` or `"on-failure:N"` (N is the maximum number of restarts).\n\n`event` is one of:\n\n- `{ type: "exit", code, restarts }`: the process exited on its own, `restarts` is how many times the container has been restarted already;\n- `{ type: "manual-stop" }`: `docker stop`;\n- `{ type: "daemon-restart", manuallyStopped }`: the daemon started again, `manuallyStopped` tells whether the container had been stopped manually before.\n\nRules: `no` never restarts; a manual stop triggers no restart under any policy; `always` and `unless-stopped` restart on any `exit`; `on-failure` only on a non-zero code and, when N is given, while `restarts < N`; on `daemon-restart`, `always` always restarts, `unless-stopped` only if the container was not stopped manually, and `on-failure` and `no` do not.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: "function shouldRestart(policy, event) {\n  return policy !== 'no';\n}\n",
          solution: String.raw`function shouldRestart(policy, event) {
  const [name, limit] = policy.split(':');
  if (name === 'no' || event.type === 'manual-stop') return false;
  if (event.type === 'daemon-restart') {
    if (name === 'always') return true;
    if (name === 'unless-stopped') return !event.manuallyStopped;
    return false;
  }
  if (name === 'always' || name === 'unless-stopped') return true;
  if (name === 'on-failure') {
    if (event.code === 0) return false;
    return limit === undefined || event.restarts < Number(limit);
  }
  return false;
}
`,
          tests: String.raw`
const exit = (code, restarts = 0) => ({ type: 'exit', code, restarts });

test('no never restarts', () => {
  expect(shouldRestart('no', exit(1))).toBe(false);
  expect(shouldRestart('no', { type: 'daemon-restart', manuallyStopped: false })).toBe(false);
});

test('always and unless-stopped restart on any exit', () => {
  for (const policy of ['always', 'unless-stopped']) {
    expect(shouldRestart(policy, exit(0))).toBe(true);
    expect(shouldRestart(policy, exit(137, 50))).toBe(true);
  }
});

test('a manual stop never restarts', () => {
  for (const policy of ['no', 'always', 'unless-stopped', 'on-failure', 'on-failure:3']) {
    expect(shouldRestart(policy, { type: 'manual-stop' })).toBe(false);
  }
});

test('on-failure restarts only on a non-zero code', () => {
  expect(shouldRestart('on-failure', exit(0))).toBe(false);
  expect(shouldRestart('on-failure', exit(1, 100))).toBe(true);
});

test('on-failure:N respects the retry limit', () => {
  expect(shouldRestart('on-failure:3', exit(1, 2))).toBe(true);
  expect(shouldRestart('on-failure:3', exit(1, 3))).toBe(false);
  expect(shouldRestart('on-failure:3', exit(0, 0))).toBe(false);
});

test('daemon restart: always vs unless-stopped', () => {
  expect(shouldRestart('always', { type: 'daemon-restart', manuallyStopped: true })).toBe(true);
  expect(shouldRestart('unless-stopped', { type: 'daemon-restart', manuallyStopped: true })).toBe(false);
  expect(shouldRestart('unless-stopped', { type: 'daemon-restart', manuallyStopped: false })).toBe(true);
});

test('daemon restart does not trigger on-failure', () => {
  expect(shouldRestart('on-failure', { type: 'daemon-restart', manuallyStopped: false })).toBe(false);
  expect(shouldRestart('on-failure:5', { type: 'daemon-restart', manuallyStopped: false })).toBe(false);
});
`,
          hints: [
            {
              ru: 'Разберите политику через `split(\':\')`: имя и необязательный лимит.',
              en: 'Parse the policy with `split(\':\')`: a name and an optional limit.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'down-data',
      kind: 'single',
      prompt: {
        ru: 'В `compose.yaml` у `db` есть `volumes: ["pgdata:/var/lib/postgresql/data"]` и `pgdata` объявлен на верхнем уровне. После какой команды данные базы пропадут?',
        en: 'In `compose.yaml`, `db` has `volumes: ["pgdata:/var/lib/postgresql/data"]` and `pgdata` is declared at the top level. After which command is the database data gone?',
      },
      options: [
        { id: 'a', text: '`docker compose down`' },
        { id: 'b', text: '`docker compose down -v`' },
        { id: 'c', text: '`docker compose up -d --force-recreate`' },
        { id: 'd', text: '`docker compose restart db`' },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Именованный том переживает удаление и пересоздание контейнеров, поэтому `down`, `--force-recreate` и `restart` данные сохраняют. `down -v` удаляет тома, объявленные в файле.',
        en: 'A named volume survives removing and recreating containers, so `down`, `--force-recreate` and `restart` keep the data. `down -v` removes the volumes declared in the file.',
      },
      difficulty: 1,
    },
    {
      id: 'db-publish-needed',
      kind: 'single',
      prompt: {
        ru: 'В Compose `api` ходит в `db:5432`. У `db` указано `ports: ["5432:5432"]`. Что будет, если убрать `ports` у `db`?',
        en: 'In Compose, `api` connects to `db:5432`. `db` has `ports: ["5432:5432"]`. What happens if you remove `ports` from `db`?',
      },
      options: [
        { id: 'a', text: { ru: '`api` продолжит работать; пропадёт только доступ к базе с хоста', en: '`api` keeps working; only access to the database from the host goes away' } },
        { id: 'b', text: { ru: '`api` потеряет доступ к базе', en: '`api` loses access to the database' } },
        { id: 'c', text: { ru: '`db` перестанет попадать в DNS сети проекта', en: '`db` disappears from the project network DNS' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Контейнеры одной сети общаются напрямую по имени и порту контейнера; публикация нужна только для доступа извне. Для базы это даже безопаснее: порт без IP хоста слушает все интерфейсы. DNS-имя сервиса от `ports` не зависит.',
        en: 'Containers on one network talk directly by name and container port; publishing is only for outside access. For a database it is even safer: a port without a host IP listens on every interface. The service DNS name does not depend on `ports`.',
      },
      difficulty: 2,
    },
    {
      id: 'never-healthy',
      kind: 'single',
      prompt: {
        ru: '`api` зависит от `db` с `condition: service_healthy`. У `db` healthcheck `["CMD", "curl", "-f", "http://localhost:8080"]`, а в образе `db` нет `curl`. Что увидит разработчик при `docker compose up`?',
        en: '`api` depends on `db` with `condition: service_healthy`. The `db` healthcheck is `["CMD", "curl", "-f", "http://localhost:8080"]`, and the `db` image has no `curl`. What does the developer see on `docker compose up`?',
      },
      options: [
        { id: 'a', text: { ru: '`db` станет `unhealthy`, и `api` не запустится: Compose сообщит, что зависимость нездорова', en: '`db` becomes `unhealthy` and `api` does not start: Compose reports the dependency as unhealthy' } },
        { id: 'b', text: { ru: '`api` запустится сразу: healthcheck без бинарника пропускается', en: '`api` starts at once: a healthcheck without its binary is skipped' } },
        { id: 'c', text: { ru: '`db` будет перезапускаться в цикле', en: '`db` restarts in a loop' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Отсутствующий бинарник — неудачная проверка. После `retries` неудач `db` становится `unhealthy`, и Compose прерывает запуск зависимого сервиса. Перезапусков не будет: процесс базы жив, а политика перезапуска на статус здоровья не смотрит.',
        en: 'A missing binary is a failed check. After `retries` failures `db` becomes `unhealthy`, and Compose aborts starting the dependent service. There are no restarts: the database process is alive, and the restart policy ignores the health status.',
      },
      difficulty: 3,
    },
    {
      id: 'segmentation',
      kind: 'multiple',
      prompt: {
        ru: 'Нужно, чтобы nginx видел `api`, `api` видел `db`, а nginx не мог обратиться к `db`. Какая конфигурация Compose это даёт?',
        en: 'nginx must reach `api`, `api` must reach `db`, and nginx must not be able to reach `db`. Which Compose configuration achieves this?',
      },
      options: [
        { id: 'a', text: { ru: 'Объявить сети `frontend` и `backend`', en: 'Declare networks `frontend` and `backend`' } },
        { id: 'b', text: { ru: 'nginx — только в `frontend`, `db` — только в `backend`', en: 'nginx only on `frontend`, `db` only on `backend`' } },
        { id: 'c', text: { ru: '`api` — в обеих сетях', en: '`api` on both networks' } },
        { id: 'd', text: { ru: 'Убрать `ports` у nginx', en: 'Remove `ports` from nginx' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Контейнер видит только сети, к которым подключён, поэтому `api` в обеих сетях служит мостом, а nginx и `db` не пересекаются. Порты nginx нужны для доступа пользователей и к изоляции от `db` отношения не имеют.',
        en: 'A container sees only the networks it is attached to, so `api` on both networks acts as the bridge while nginx and `db` never meet. The nginx ports serve users and have nothing to do with isolating `db`.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'compose-healthcheck',
      title: { ru: 'Compose с healthcheck и томом', en: 'Compose with a healthcheck and a volume' },
      description: {
        ru: 'Допишите `compose.yaml`:\n\n1. сервис `db` на `postgres:17` хранит данные в именованном томе `pgdata` (`pgdata:/var/lib/postgresql/data`), том объявлен в верхнеуровневом `volumes:`;\n2. у `db` есть `healthcheck` с `test`, вызывающим `pg_isready`, и заданы `interval` и `retries`;\n3. сервис `api` собирается из `.` (`build`), публикует `3000:3000` и ждёт `db` через длинную форму `depends_on` с `condition: service_healthy`;\n4. у `api` `restart: unless-stopped`.\n\nСервисы — на один уровень отступа под `services:`.',
        en: 'Complete `compose.yaml`:\n\n1. service `db` on `postgres:17` keeps its data in a named volume `pgdata` (`pgdata:/var/lib/postgresql/data`), declared in the top-level `volumes:`;\n2. `db` has a `healthcheck` whose `test` calls `pg_isready`, with `interval` and `retries` set;\n3. service `api` is built from `.` (`build`), publishes `3000:3000` and waits for `db` through the long `depends_on` form with `condition: service_healthy`;\n4. `api` has `restart: unless-stopped`.\n\nServices sit one indentation level under `services:`.',
      },
      difficulty: 2,
      language: 'text',
      syntax: 'yaml',
      starter:
        'services:\n  db:\n    image: postgres:17\n    environment:\n      POSTGRES_PASSWORD: example\n\n  api:\n    build: .\n    ports:\n      - "3000:3000"\n    environment:\n      DATABASE_URL: postgres://postgres:example@db:5432/postgres\n    depends_on:\n      - db\n',
      solution:
        'services:\n  db:\n    image: postgres:17\n    environment:\n      POSTGRES_PASSWORD: example\n    volumes:\n      - pgdata:/var/lib/postgresql/data\n    healthcheck:\n      test: ["CMD-SHELL", "pg_isready -U postgres"]\n      interval: 5s\n      timeout: 3s\n      retries: 5\n      start_period: 10s\n\n  api:\n    build: .\n    ports:\n      - "3000:3000"\n    environment:\n      DATABASE_URL: postgres://postgres:example@db:5432/postgres\n    depends_on:\n      db:\n        condition: service_healthy\n    restart: unless-stopped\n\nvolumes:\n  pgdata:\n',
      tests: String.raw`
const lines = source.split('\n');
const indentOf = (line) => line.match(/^ */)[0].length;
const isContent = (line) => line.trim() !== '' && !line.trim().startsWith('#');

function blockAt(start) {
  if (start < 0) return '';
  const indent = indentOf(lines[start]);
  const out = [];
  for (let i = start + 1; i < lines.length; i++) {
    if (isContent(lines[i]) && indentOf(lines[i]) <= indent) break;
    out.push(lines[i]);
  }
  return out.join('\n');
}

const servicesAt = lines.findIndex((line) => /^services:\s*$/.test(line));
const serviceIndent = (() => {
  for (let i = servicesAt + 1; servicesAt >= 0 && i < lines.length; i++) if (isContent(lines[i])) return indentOf(lines[i]);
  return -1;
})();
const service = (name) =>
  blockAt(lines.findIndex((line, i) => i > servicesAt && indentOf(line) === serviceIndent && line.trim() === name + ':'));
const topLevel = (name) => blockAt(lines.findIndex((line) => line === name + ':' || line.startsWith(name + ': ') || line.startsWith(name + ':\t')));

const db = service('db');
const api = service('api');

test('db runs postgres:17', () => {
  expect(db).toMatch(/^\s*image:\s*["']?postgres:17["']?\s*$/m);
});

test('db stores data in the named volume pgdata', () => {
  expect(db).toMatch(/^\s*-\s*["']?pgdata:\/var\/lib\/postgresql\/data["']?\s*$/m);
});

test('pgdata is declared in the top-level volumes', () => {
  expect(topLevel('volumes')).toMatch(/^\s+pgdata:/m);
});

test('db has a pg_isready healthcheck with interval and retries', () => {
  const health = db.slice(db.search(/^\s*healthcheck:\s*$/m));
  expect(db).toMatch(/^\s*healthcheck:\s*$/m);
  expect(health).toMatch(/^\s*test:.*pg_isready/m);
  expect(health).toMatch(/^\s*interval:\s*\S+/m);
  expect(health).toMatch(/^\s*retries:\s*\d+/m);
});

test('api is built and publishes 3000', () => {
  expect(api).toMatch(/^\s*build:/m);
  expect(api).toMatch(/^\s*-\s*["']?(?:[\d.]+:)?3000:3000["']?\s*$/m);
});

test('api waits for a healthy db', () => {
  expect(api).toMatch(/^\s*depends_on:\s*\n\s+db:\s*\n\s+condition:\s*["']?service_healthy["']?\s*$/m);
});

test('api restarts unless stopped', () => {
  expect(api).toMatch(/^\s*restart:\s*["']?unless-stopped["']?\s*$/m);
});
`,
      hints: [
        {
          ru: 'Короткая форма `depends_on: [db]` ждёт только запуска; условие задаётся в длинной форме: `depends_on:` → `db:` → `condition: service_healthy`.',
          en: 'The short form `depends_on: [db]` waits only for the start; the condition goes in the long form: `depends_on:` → `db:` → `condition: service_healthy`.',
        },
        {
          ru: 'Для `pg_isready` удобна `CMD-SHELL`: `test: ["CMD-SHELL", "pg_isready -U postgres"]`.',
          en: '`CMD-SHELL` is handy for `pg_isready`: `test: ["CMD-SHELL", "pg_isready -U postgres"]`.',
        },
      ],
    },
  ],
};
