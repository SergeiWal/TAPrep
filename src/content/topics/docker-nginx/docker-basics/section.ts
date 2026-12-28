import type { SectionDef } from '../../../types';

export const dockerBasics: SectionDef = {
  id: 'docker-basics',
  title: { ru: 'Основы контейнеров', en: 'Container basics' },
  summary: {
    ru: 'Что такое контейнер на уровне ядра, из чего состоит образ, как контейнер живёт, останавливается и как его отлаживать.',
    en: 'What a container is at the kernel level, what an image is made of, how a container lives and stops, and how to debug it.',
  },
  articles: [
    {
      id: 'containers-vs-vms',
      title: { ru: 'Контейнеры и виртуальные машины', en: 'Containers vs virtual machines' },
      summary: {
        ru: 'Namespaces, cgroups, общее ядро, containerd и runc, Docker Desktop на macOS и Windows.',
        en: 'Namespaces, cgroups, the shared kernel, containerd and runc, Docker Desktop on macOS and Windows.',
      },
      sources: [
        { title: 'Docker docs — What is a container?', url: 'https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/' },
        { title: 'Docker docs — Resource constraints', url: 'https://docs.docker.com/engine/containers/resource_constraints/' },
        { title: 'man7 — namespaces(7)', url: 'https://man7.org/linux/man-pages/man7/namespaces.7.html' },
      ],
      quiz: [
        {
          id: 'shared-kernel',
          kind: 'single',
          prompt: {
            ru: 'Что принципиально отличает контейнер от виртуальной машины?',
            en: 'What fundamentally distinguishes a container from a virtual machine?',
          },
          options: [
            { id: 'a', text: { ru: 'Контейнер использует ядро хоста, у VM своё гостевое ядро', en: 'A container uses the host kernel; a VM has its own guest kernel' } },
            { id: 'b', text: { ru: 'Контейнер эмулирует процессор через гипервизор', en: 'A container emulates the CPU through a hypervisor' } },
            { id: 'c', text: { ru: 'В контейнере работает облегчённая копия ядра Linux', en: 'A container runs a lightweight copy of the Linux kernel' } },
            { id: 'd', text: { ru: 'Контейнер не может ограничить потребление памяти', en: 'A container cannot limit memory consumption' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Контейнер — процесс хоста, изолированный namespaces и ограниченный cgroups; ядро общее. Гипервизор и гостевое ядро — признаки VM. Память контейнера ограничивается через cgroups (`--memory`).',
            en: 'A container is a host process isolated by namespaces and limited by cgroups; the kernel is shared. A hypervisor and a guest kernel belong to VMs. Container memory is limited through cgroups (`--memory`).',
          },
          difficulty: 1,
        },
        {
          id: 'namespace-vs-cgroup',
          kind: 'multiple',
          prompt: {
            ru: 'Какие утверждения о namespaces и cgroups верны?',
            en: 'Which statements about namespaces and cgroups are true?',
          },
          options: [
            { id: 'a', text: { ru: 'net namespace позволяет двум контейнерам слушать один и тот же порт внутри себя', en: 'The net namespace lets two containers both listen on the same port inside themselves' } },
            { id: 'b', text: { ru: 'cgroups ограничивают память, CPU и число процессов', en: 'cgroups limit memory, CPU and the number of processes' } },
            { id: 'c', text: { ru: 'pid namespace ограничивает, сколько процессов можно создать', en: 'The pid namespace limits how many processes can be created' } },
            { id: 'd', text: { ru: 'user namespace может отобразить root контейнера в непривилегированного пользователя хоста', en: 'The user namespace can map the container root to an unprivileged host user' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Namespaces отвечают за видимость: сеть, процессы, UID. Количество процессов ограничивает cgroup (`--pids-limit`), а pid namespace только даёт свою нумерацию, где главный процесс — PID 1.',
            en: 'Namespaces control visibility: network, processes, UIDs. The process count is limited by a cgroup (`--pids-limit`); the pid namespace only gives its own numbering where the main process is PID 1.',
          },
          difficulty: 2,
        },
        {
          id: 'memory-limit',
          kind: 'single',
          prompt: {
            ru: 'Контейнер запущен с `--memory=256m` и пытается занять 400 МБ. Что произойдёт?',
            en: 'A container runs with `--memory=256m` and tries to use 400 MB. What happens?',
          },
          options: [
            { id: 'a', text: { ru: 'Процесс замедлится, как при ограничении CPU', en: 'The process slows down, as with a CPU limit' } },
            { id: 'b', text: { ru: 'OOM killer завершит процесс, код выхода 137', en: 'The OOM killer terminates the process, exit code 137' } },
            { id: 'c', text: { ru: 'Docker автоматически увеличит лимит', en: 'Docker raises the limit automatically' } },
            { id: 'd', text: { ru: 'Контейнер получит `SIGTERM` и 10 секунд на выход', en: 'The container gets `SIGTERM` and 10 seconds to exit' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Превышение лимита памяти cgroup приводит к OOM kill сигналом `SIGKILL`: 128 + 9 = 137, а `State.OOMKilled` становится `true`. Замедление (throttling) — поведение лимита CPU, `SIGTERM` с ожиданием — поведение `docker stop`.',
            en: 'Exceeding a cgroup memory limit leads to an OOM kill with `SIGKILL`: 128 + 9 = 137, and `State.OOMKilled` becomes `true`. Slowing down (throttling) is how a CPU limit behaves; `SIGTERM` with a wait is how `docker stop` behaves.',
          },
          difficulty: 2,
        },
        {
          id: 'runtime-chain',
          kind: 'single',
          prompt: {
            ru: 'Какой компонент непосредственно создаёт namespaces и cgroups и запускает процесс контейнера?',
            en: 'Which component directly creates the namespaces and cgroups and starts the container process?',
          },
          options: [
            { id: 'a', text: '`docker` CLI' },
            { id: 'b', text: '`dockerd`' },
            { id: 'c', text: '`containerd`' },
            { id: 'd', text: '`runc`' },
          ],
          correct: ['d'],
          explanation: {
            ru: 'Цепочка: CLI → `dockerd` → `containerd` → shim → `runc`. `containerd` управляет образами и жизненным циклом, а низкоуровневую работу с ядром по OCI runtime spec выполняет `runc`.',
            en: 'The chain is CLI → `dockerd` → `containerd` → shim → `runc`. `containerd` manages images and lifecycles, while `runc` does the low-level kernel work defined by the OCI runtime spec.',
          },
          difficulty: 2,
        },
        {
          id: 'docker-desktop',
          kind: 'single',
          prompt: {
            ru: 'Как Docker Desktop запускает Linux-контейнеры на macOS?',
            en: 'How does Docker Desktop run Linux containers on macOS?',
          },
          options: [
            { id: 'a', text: { ru: 'Транслирует системные вызовы Linux в вызовы ядра macOS', en: 'It translates Linux system calls into macOS kernel calls' } },
            { id: 'b', text: { ru: 'Запускает их в лёгкой виртуальной машине с Linux', en: 'It runs them inside a lightweight Linux virtual machine' } },
            { id: 'c', text: { ru: 'Использует namespaces ядра macOS', en: 'It uses macOS kernel namespaces' } },
            { id: 'd', text: { ru: 'Пересобирает образ под macOS при `pull`', en: 'It rebuilds the image for macOS on `pull`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Linux-контейнерам нужно ядро Linux, поэтому Docker Desktop поднимает Linux VM и запускает контейнеры в ней. Отсюда медленные bind mounts и отдельный `host.docker.internal` для доступа к хосту.',
            en: 'Linux containers need a Linux kernel, so Docker Desktop starts a Linux VM and runs the containers inside it. That is why bind mounts are slower and `host.docker.internal` is needed to reach the host.',
          },
          difficulty: 1,
        },
      ],
    },
    {
      id: 'images-and-layers',
      title: { ru: 'Образы и слои', en: 'Images and layers' },
      summary: {
        ru: 'Слои и конфигурация образа, overlay2 и copy-on-write, записываемый слой, теги, digests и registry.',
        en: 'Image layers and configuration, overlay2 and copy-on-write, the writable layer, tags, digests and registries.',
      },
      sources: [
        { title: 'Docker docs — Understanding image layers', url: 'https://docs.docker.com/get-started/docker-concepts/building-images/understanding-image-layers/' },
        { title: 'Docker docs — Storage drivers', url: 'https://docs.docker.com/engine/storage/drivers/' },
        { title: 'Docker docs — docker image pull (digests)', url: 'https://docs.docker.com/reference/cli/docker/image/pull/' },
      ],
      quiz: [
        {
          id: 'layer-instructions',
          kind: 'multiple',
          prompt: {
            ru: 'Какие инструкции Dockerfile создают слой файловой системы?',
            en: 'Which Dockerfile instructions create a file system layer?',
          },
          options: [
            { id: 'a', text: '`RUN`' },
            { id: 'b', text: '`COPY`' },
            { id: 'c', text: '`ENV`' },
            { id: 'd', text: '`ADD`' },
            { id: 'e', text: '`CMD`' },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: '`RUN`, `COPY` и `ADD` меняют файлы и поэтому дают слой. `ENV` и `CMD` меняют только конфигурацию образа: они видны в `docker history` как пустые записи размером 0 B.',
            en: '`RUN`, `COPY` and `ADD` change files and therefore produce a layer. `ENV` and `CMD` change only the image configuration; they show up in `docker history` as empty 0 B entries.',
          },
          difficulty: 1,
        },
        {
          id: 'rm-later-layer',
          kind: 'single',
          prompt: {
            ru: 'Как изменится размер образа?\n\n```dockerfile\nFROM alpine:3.20\nCOPY big-archive.tar.gz /tmp/\nRUN tar -xzf /tmp/big-archive.tar.gz -C /opt\nRUN rm /tmp/big-archive.tar.gz\n```',
            en: 'How does this affect the image size?\n\n```dockerfile\nFROM alpine:3.20\nCOPY big-archive.tar.gz /tmp/\nRUN tar -xzf /tmp/big-archive.tar.gz -C /opt\nRUN rm /tmp/big-archive.tar.gz\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Архив не попадёт в образ: последний `RUN` его удалил', en: 'The archive does not ship: the last `RUN` deleted it' } },
            { id: 'b', text: { ru: 'Архив останется в слое `COPY`; последний `RUN` только скроет его', en: 'The archive stays in the `COPY` layer; the last `RUN` only hides it' } },
            { id: 'c', text: { ru: 'Сборка упадёт: нельзя удалить файл из предыдущего слоя', en: 'The build fails: a file from a previous layer cannot be deleted' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Слои неизменяемы. Удаление в верхнем слое записывает whiteout, который прячет файл, но байты остаются в нижнем слое и скачиваются при `pull`. Нужно скачать, распаковать и удалить в одном `RUN` или вынести распаковку в отдельную стадию multi-stage сборки.',
            en: 'Layers are immutable. Deleting in an upper layer writes a whiteout that hides the file, but the bytes stay in the lower layer and are downloaded on `pull`. Download, extract and delete in one `RUN`, or move the extraction to a separate multi-stage build stage.',
          },
          difficulty: 2,
        },
        {
          id: 'copy-on-write',
          kind: 'single',
          prompt: {
            ru: 'Процесс в контейнере меняет файл `/etc/app.conf`, пришедший из образа. Что происходит?',
            en: 'A process in a container modifies `/etc/app.conf`, which comes from the image. What happens?',
          },
          options: [
            { id: 'a', text: { ru: 'Файл меняется в слое образа, и это видят все контейнеры этого образа', en: 'The file changes in the image layer, and every container of that image sees it' } },
            { id: 'b', text: { ru: 'Файл копируется в записываемый слой контейнера и меняется там', en: 'The file is copied up into the container writable layer and modified there' } },
            { id: 'c', text: { ru: 'Запись запрещена: файловая система контейнера только для чтения', en: 'The write is denied: the container file system is read-only' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'overlay2 работает по copy-on-write: слои образа только для чтения, изменение идёт в `upperdir` конкретного контейнера. Другие контейнеры видят исходный файл. Read-only корень включается отдельно флагом `--read-only`.',
            en: "overlay2 uses copy-on-write: image layers are read-only, and the change goes into that container's `upperdir`. Other containers see the original file. A read-only root is a separate opt-in through `--read-only`.",
          },
          difficulty: 1,
        },
        {
          id: 'tag-vs-digest',
          kind: 'multiple',
          prompt: {
            ru: 'Какие утверждения о тегах и digests верны?',
            en: 'Which statements about tags and digests are true?',
          },
          options: [
            { id: 'a', text: { ru: '`nginx@sha256:…` всегда указывает на одно и то же содержимое', en: '`nginx@sha256:…` always refers to the same content' } },
            { id: 'b', text: { ru: 'Тег `latest` гарантирует самую свежую версию образа', en: 'The `latest` tag guarantees the newest image version' } },
            { id: 'c', text: { ru: 'Владелец репозитория может перенести тег `1.27` на другой образ', en: 'The repository owner can move the `1.27` tag to another image' } },
            { id: 'd', text: { ru: 'Тег многоплатформенного образа может указывать на index с манифестами для разных архитектур', en: 'A multi-platform image tag can point to an index with manifests for several architectures' } },
          ],
          correct: ['a', 'c', 'd'],
          explanation: {
            ru: 'Digest — хеш содержимого, поэтому неизменяем. Тег — изменяемый указатель, и `latest` — просто тег по умолчанию, а не «последняя версия». Для мультиплатформенности тег указывает на index, клиент выбирает манифест под свою платформу.',
            en: 'A digest is a content hash, so it is immutable. A tag is a mutable pointer, and `latest` is just the default tag, not "the newest version". For multi-platform images a tag points to an index, and the client picks the manifest for its platform.',
          },
          difficulty: 2,
        },
        {
          id: 'writable-layer-rm',
          kind: 'single',
          prompt: {
            ru: 'Приложение записало загруженные файлы в `/app/uploads` внутри контейнера без volume. Контейнер пересоздали через `docker rm` и `docker run`. Где файлы?',
            en: 'An application wrote uploaded files to `/app/uploads` inside a container without a volume. The container was recreated with `docker rm` and `docker run`. Where are the files?',
          },
          options: [
            { id: 'a', text: { ru: 'В новом контейнере: они сохранены в образе', en: 'In the new container: they were saved into the image' } },
            { id: 'b', text: { ru: 'Потеряны: записываемый слой удалён вместе с контейнером', en: 'Lost: the writable layer was removed with the container' } },
            { id: 'c', text: { ru: 'В анонимном volume, который Docker создал автоматически для любой записи', en: 'In an anonymous volume Docker created automatically for any write' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Записи без volume живут в записываемом слое контейнера и удаляются с ним. `docker restart` слой сохраняет, `docker rm` — нет. Анонимный volume создаётся только для путей, объявленных `VOLUME` или `-v`.',
            en: 'Writes without a volume live in the container writable layer and are removed with it. `docker restart` keeps the layer, `docker rm` does not. An anonymous volume is created only for paths declared by `VOLUME` or `-v`.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'merge-layers',
          title: { ru: 'Наложение слоёв', en: 'Stacking layers' },
          description: {
            ru: 'Смоделируйте union filesystem. Слой — объект `{ [path]: string | null }`: строка — содержимое файла, `null` — whiteout (удаление). Ключ, оканчивающийся на `/`, со значением `null` удаляет все пути с этим префиксом из нижних слоёв.\n\nНапишите две функции, принимающие массив слоёв снизу вверх:\n\n- `mergeLayers(layers)` — объект файлов, которые видит контейнер (`{ [path]: content }`);\n- `storedBytes(layers)` — сколько байт хранится в образе: сумма длин всех строк во всех слоях, включая скрытые файлы.',
            en: 'Model a union filesystem. A layer is an object `{ [path]: string | null }`: a string is file content, `null` is a whiteout (deletion). A key ending with `/` whose value is `null` deletes every path with that prefix from the lower layers.\n\nWrite two functions that take an array of layers from bottom to top:\n\n- `mergeLayers(layers)` — the files the container sees (`{ [path]: content }`);\n- `storedBytes(layers)` — how many bytes the image stores: the sum of all string lengths in all layers, hidden files included.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function mergeLayers(layers) {\n  // your code\n  return {};\n}\n\nfunction storedBytes(layers) {\n  // your code\n  return 0;\n}\n',
          solution:
            "function mergeLayers(layers) {\n  const view = {};\n  for (const layer of layers) {\n    for (const [path, content] of Object.entries(layer)) {\n      if (content !== null) {\n        view[path] = content;\n      } else if (path.endsWith('/')) {\n        for (const existing of Object.keys(view)) {\n          if (existing.startsWith(path)) delete view[existing];\n        }\n      } else {\n        delete view[path];\n      }\n    }\n  }\n  return view;\n}\n\nfunction storedBytes(layers) {\n  let total = 0;\n  for (const layer of layers) {\n    for (const content of Object.values(layer)) {\n      if (content !== null) total += content.length;\n    }\n  }\n  return total;\n}\n",
          tests: `
test('upper layers override lower ones', () => {
  const view = mergeLayers([{ '/etc/os': 'alpine', '/app/a.js': 'v1' }, { '/app/a.js': 'v2' }]);
  expect(view).toEqual({ '/etc/os': 'alpine', '/app/a.js': 'v2' });
});

test('a whiteout hides a file from lower layers', () => {
  const view = mergeLayers([{ '/tmp/big.tar': 'xxxxxxxxxx', '/bin/sh': 'sh' }, { '/tmp/big.tar': null }]);
  expect(view).toEqual({ '/bin/sh': 'sh' });
});

test('a directory whiteout hides everything under the prefix', () => {
  const view = mergeLayers([
    { '/var/cache/apk/a': '1', '/var/cache/apk/b': '2', '/var/log/x': '3' },
    { '/var/cache/apk/': null },
  ]);
  expect(view).toEqual({ '/var/log/x': '3' });
});

test('a file can be recreated after deletion', () => {
  const view = mergeLayers([{ '/a': '1' }, { '/a': null }, { '/a': '3' }]);
  expect(view).toEqual({ '/a': '3' });
});

test('deleted files still count in stored bytes', () => {
  const layers = [{ '/tmp/big.tar': 'xxxxxxxxxx', '/bin/sh': 'sh' }, { '/tmp/big.tar': null }];
  expect(storedBytes(layers)).toBe(12);
});

test('overridden files are stored in every layer', () => {
  expect(storedBytes([{ '/a.js': 'aaaa' }, { '/a.js': 'bb' }])).toBe(6);
});
`,
          hints: [
            {
              ru: 'Идите по слоям снизу вверх и меняйте один объект-представление: запись — присвоение, `null` — удаление.',
              en: 'Walk the layers bottom to top and mutate one view object: a write is an assignment, `null` is a deletion.',
            },
          ],
        },
      ],
    },
    {
      id: 'container-lifecycle-debugging',
      title: { ru: 'Жизненный цикл и отладка контейнеров', en: 'Container lifecycle and debugging' },
      summary: {
        ru: 'stop и kill, сигналы и grace period, коды выхода 137 и 143, logs, exec, inspect, stats, events и отладка упавшего контейнера.',
        en: 'stop and kill, signals and the grace period, exit codes 137 and 143, logs, exec, inspect, stats, events and debugging a crashed container.',
      },
      sources: [
        { title: 'Docker docs — docker container stop', url: 'https://docs.docker.com/reference/cli/docker/container/stop/' },
        { title: 'Docker docs — docker container run (exit status)', url: 'https://docs.docker.com/reference/cli/docker/container/run/' },
        { title: 'Docker docs — View container logs', url: 'https://docs.docker.com/engine/logging/' },
      ],
      quiz: [
        {
          id: 'stop-sequence',
          kind: 'single',
          prompt: {
            ru: 'Что делает `docker stop api` по умолчанию?',
            en: 'What does `docker stop api` do by default?',
          },
          options: [
            { id: 'a', text: { ru: 'Сразу отправляет `SIGKILL`', en: 'Sends `SIGKILL` immediately' } },
            { id: 'b', text: { ru: 'Отправляет `SIGTERM` (или `STOPSIGNAL`), ждёт 10 секунд, затем `SIGKILL`', en: 'Sends `SIGTERM` (or `STOPSIGNAL`), waits 10 seconds, then `SIGKILL`' } },
            { id: 'c', text: { ru: 'Замораживает процессы через cgroup freezer', en: 'Freezes the processes through the cgroup freezer' } },
            { id: 'd', text: { ru: 'Отправляет `SIGINT` и ждёт без ограничения', en: 'Sends `SIGINT` and waits indefinitely' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`docker stop` даёт процессу шанс завершиться: сигнал остановки, grace period (по умолчанию 10 с, меняется `-t`), потом `SIGKILL`. Сразу `SIGKILL` шлёт `docker kill`, заморозку делает `docker pause`.',
            en: '`docker stop` gives the process a chance to exit: the stop signal, a grace period (10 s by default, changed with `-t`), then `SIGKILL`. `docker kill` sends `SIGKILL` right away, and `docker pause` does the freezing.',
          },
          difficulty: 1,
        },
        {
          id: 'exit-137',
          kind: 'multiple',
          prompt: {
            ru: 'Контейнер завершился с кодом 137. Какие причины возможны?',
            en: 'A container exited with code 137. Which causes are possible?',
          },
          options: [
            { id: 'a', text: { ru: 'Его убил OOM killer из-за лимита памяти', en: 'The OOM killer killed it because of the memory limit' } },
            { id: 'b', text: { ru: 'Кто-то выполнил `docker kill`', en: 'Someone ran `docker kill`' } },
            { id: 'c', text: { ru: 'Процесс не завершился за grace period после `docker stop`', en: 'The process did not exit within the grace period after `docker stop`' } },
            { id: 'd', text: { ru: 'Команда из `CMD` не найдена', en: 'The `CMD` command was not found' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: '137 = 128 + 9, то есть процесс убит `SIGKILL`. Его отправляют OOM killer, `docker kill` и `docker stop` по истечении таймаута. Отличить OOM помогает `State.OOMKilled`. Ненайденная команда даёт 127.',
            en: '137 = 128 + 9, meaning the process was killed by `SIGKILL`. The OOM killer, `docker kill` and `docker stop` after its timeout all send it. `State.OOMKilled` tells an OOM kill apart. A command that is not found gives 127.',
          },
          difficulty: 2,
        },
        {
          id: 'exec-crashed',
          kind: 'single',
          prompt: {
            ru: 'Контейнер падает через секунду после старта, `docker exec -it app sh` выдаёт ошибку. Какой шаг позволит исследовать файловую систему образа?',
            en: 'A container crashes a second after start, and `docker exec -it app sh` fails. Which step lets you explore the image file system?',
          },
          options: [
            { id: 'a', text: '`docker run --rm -it --entrypoint sh my-app:1.0`' },
            { id: 'b', text: '`docker restart app && docker exec -it app sh`' },
            { id: 'c', text: '`docker attach app`' },
            { id: 'd', text: '`docker run --rm -it my-app:1.0 --shell`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`exec` работает только в запущенном контейнере. `--entrypoint sh` запускает вместо приложения оболочку и сбрасывает `CMD` образа. После `restart` контейнер снова упадёт, `attach` подключается к упавшему процессу, а `--shell` просто передаётся приложению как аргумент.',
            en: '`exec` works only in a running container. `--entrypoint sh` starts a shell instead of the application and clears the image `CMD`. After `restart` the container crashes again, `attach` connects to the crashing process, and `--shell` is just passed to the application as an argument.',
          },
          difficulty: 2,
        },
        {
          id: 'logs-source',
          kind: 'single',
          prompt: {
            ru: 'Откуда `docker logs` берёт данные?',
            en: 'Where does `docker logs` get its data from?',
          },
          options: [
            { id: 'a', text: { ru: 'Из `stdout` и `stderr` главного процесса контейнера', en: 'From the `stdout` and `stderr` of the container main process' } },
            { id: 'b', text: { ru: 'Из файлов в `/var/log` внутри контейнера', en: 'From files in `/var/log` inside the container' } },
            { id: 'c', text: { ru: 'Из syslog хоста', en: 'From the host syslog' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Logging driver собирает стандартные потоки PID 1. Файлы в `/var/log` он не читает — поэтому официальный образ nginx делает `access.log` и `error.log` симлинками на `/dev/stdout` и `/dev/stderr`.',
            en: 'The logging driver collects the standard streams of PID 1. It does not read files in `/var/log`, which is why the official nginx image symlinks `access.log` and `error.log` to `/dev/stdout` and `/dev/stderr`.',
          },
          difficulty: 1,
        },
        {
          id: 'exit-127-126',
          kind: 'single',
          prompt: {
            ru: 'Образ собран с `ENTRYPOINT ["/app/start.sh"]`, но файл скопирован без права на исполнение. Какой код выхода вероятен?',
            en: 'An image is built with `ENTRYPOINT ["/app/start.sh"]`, but the file was copied without the execute permission. Which exit code is likely?',
          },
          options: [
            { id: 'a', text: '`126`' },
            { id: 'b', text: '`127`' },
            { id: 'c', text: '`137`' },
            { id: 'd', text: '`143`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Файл найден, но запустить его нельзя — это 126. Код 127 означает «команда не найдена», 137 и 143 — завершение сигналами `SIGKILL` и `SIGTERM`.',
            en: 'The file exists but cannot be executed, which is 126. Code 127 means "command not found"; 137 and 143 mean termination by `SIGKILL` and `SIGTERM`.',
          },
          difficulty: 2,
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'restart-vs-rm',
      kind: 'single',
      prompt: {
        ru: 'Чем `docker restart app` отличается от `docker rm -f app && docker run … app` для данных, записанных вне volume?',
        en: 'How does `docker restart app` differ from `docker rm -f app && docker run … app` for data written outside a volume?',
      },
      options: [
        { id: 'a', text: { ru: 'Ничем: в обоих случаях данные теряются', en: 'No difference: the data is lost in both cases' } },
        { id: 'b', text: { ru: '`restart` сохраняет записываемый слой, пересоздание его теряет', en: '`restart` keeps the writable layer, recreation loses it' } },
        { id: 'c', text: { ru: 'Пересоздание сохраняет данные в образе', en: 'Recreation saves the data into the image' } },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Записываемый слой принадлежит контейнеру: перезапуск процесса его не трогает, а `docker rm` удаляет. Именно поэтому состояние хранят в volume — контейнеры должны быть заменяемыми.',
        en: 'The writable layer belongs to the container: restarting the process leaves it alone, while `docker rm` removes it. That is why state goes into volumes: containers should be disposable.',
      },
      difficulty: 1,
    },
    {
      id: 'pid1-exit',
      kind: 'multiple',
      prompt: {
        ru: 'Какие утверждения следуют из того, что контейнер — это процесс в своих namespaces?',
        en: 'Which statements follow from a container being a process in its own namespaces?',
      },
      options: [
        { id: 'a', text: { ru: 'Контейнер останавливается, когда завершается его PID 1', en: 'A container stops when its PID 1 exits' } },
        { id: 'b', text: { ru: 'Код выхода контейнера равен коду выхода его главного процесса', en: 'The container exit code equals its main process exit code' } },
        { id: 'c', text: { ru: '`docker exec` запускает новый процесс в тех же namespaces', en: '`docker exec` starts a new process in the same namespaces' } },
        { id: 'd', text: { ru: 'Внутри контейнера работает собственное ядро, поэтому можно загрузить модуль ядра', en: 'A container runs its own kernel, so it can load a kernel module' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Жизнь контейнера привязана к его главному процессу, а `exec` добавляет процесс в те же namespaces. Ядро общее с хостом, поэтому модули ядра контейнер не загружает (без особых привилегий это и запрещено).',
        en: "A container's life is tied to its main process, and `exec` adds a process to the same namespaces. The kernel is shared with the host, so a container does not load kernel modules (and is not allowed to without special privileges).",
      },
      difficulty: 2,
    },
    {
      id: 'pull-transfers',
      kind: 'single',
      prompt: {
        ru: 'На сервере уже есть `api:1.3`. Вы выкатываете `api:1.4`, в котором изменился только слой с кодом приложения. Что скачает `docker pull api:1.4`?',
        en: 'A server already has `api:1.3`. You roll out `api:1.4`, where only the application code layer changed. What does `docker pull api:1.4` download?',
      },
      options: [
        { id: 'a', text: { ru: 'Весь образ целиком', en: 'The whole image' } },
        { id: 'b', text: { ru: 'Манифест, конфигурацию и изменившийся слой', en: 'The manifest, the configuration and the changed layer' } },
        { id: 'c', text: { ru: 'Только разницу файлов внутри изменившегося слоя', en: 'Only the file diff inside the changed layer' } },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Слои адресуются хешем содержимого, совпадающие слои уже есть локально. Изменившийся слой скачивается целиком — внутри слоя дельты не считаются. Поэтому код приложения кладут в последние, небольшие слои.',
        en: 'Layers are addressed by content hash, and the matching layers are already local. The changed layer is downloaded whole: no delta is computed inside a layer. That is why application code goes into the last, small layers.',
      },
      difficulty: 2,
    },
    {
      id: 'oom-diagnosis',
      kind: 'single',
      prompt: {
        ru: 'Сервис периодически перезапускается с кодом 137, в логах приложения ошибок нет. Какая проверка подтвердит гипотезу о нехватке памяти быстрее всего?',
        en: 'A service restarts from time to time with exit code 137, and the application logs show no errors. Which check confirms a memory hypothesis fastest?',
      },
      options: [
        { id: 'a', text: "`docker inspect --format '{{.State.OOMKilled}}' api`" },
        { id: 'b', text: '`docker image history api`' },
        { id: 'c', text: '`docker exec api ps`' },
        { id: 'd', text: '`docker logs --tail 10 api`' },
      ],
      correct: ['a'],
      explanation: {
        ru: 'OOM kill не оставляет записей в логах приложения: `SIGKILL` нельзя перехватить. Флаг `State.OOMKilled` (и событие `oom` в `docker events`) прямо показывает причину; `docker stats` поможет увидеть рост памяти до лимита.',
        en: 'An OOM kill leaves nothing in the application logs: `SIGKILL` cannot be caught. The `State.OOMKilled` flag (and the `oom` event in `docker events`) shows the cause directly; `docker stats` shows memory growing towards the limit.',
      },
      difficulty: 2,
    },
  ],
};
