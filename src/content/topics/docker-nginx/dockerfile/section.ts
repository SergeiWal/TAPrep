import type { SectionDef } from '../../../types';

export const dockerfile: SectionDef = {
  id: 'dockerfile',
  title: { ru: 'Dockerfile', en: 'Dockerfile' },
  summary: {
    ru: 'Инструкции Dockerfile, CMD и ENTRYPOINT, сигналы и PID 1, ARG и ENV, секреты при сборке, build context и .dockerignore.',
    en: 'Dockerfile instructions, CMD and ENTRYPOINT, signals and PID 1, ARG and ENV, build-time secrets, the build context and .dockerignore.',
  },
  articles: [
    {
      id: 'instructions',
      title: { ru: 'Инструкции Dockerfile', en: 'Dockerfile instructions' },
      summary: {
        ru: 'FROM, RUN, COPY и ADD, WORKDIR, USER, EXPOSE, LABEL, SHELL, heredocs и то, какие инструкции создают слои.',
        en: 'FROM, RUN, COPY and ADD, WORKDIR, USER, EXPOSE, LABEL, SHELL, heredocs and which instructions create layers.',
      },
      sources: [
        { title: 'Docker docs — Dockerfile reference', url: 'https://docs.docker.com/reference/dockerfile/' },
        { title: 'Docker docs — Building best practices', url: 'https://docs.docker.com/build/building/best-practices/' },
      ],
      quiz: [
        {
          id: 'expose-publish',
          kind: 'single',
          prompt: {
            ru: 'В Dockerfile есть `EXPOSE 3000`, контейнер запущен командой `docker run -d app`. Откроется ли `http://localhost:3000` на хосте?',
            en: 'A Dockerfile has `EXPOSE 3000`, and the container was started with `docker run -d app`. Does `http://localhost:3000` open on the host?',
          },
          options: [
            { id: 'a', text: { ru: 'Да: `EXPOSE` публикует порт на тот же номер', en: 'Yes: `EXPOSE` publishes the port on the same number' } },
            { id: 'b', text: { ru: 'Нет: `EXPOSE` только документирует порт, нужен `-p 3000:3000` или `-P`', en: 'No: `EXPOSE` only documents the port; `-p 3000:3000` or `-P` is needed' } },
            { id: 'c', text: { ru: 'Да, но только на Linux', en: 'Yes, but only on Linux' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`EXPOSE` — метаданные образа. Публикацию порта на хост делает `docker run -p host:container`; флаг `-P` публикует все объявленные через `EXPOSE` порты, но на случайные порты хоста.',
            en: '`EXPOSE` is image metadata. Publishing a port to the host is done by `docker run -p host:container`; `-P` publishes every port declared with `EXPOSE`, but on random host ports.',
          },
          difficulty: 1,
        },
        {
          id: 'add-tar',
          kind: 'single',
          prompt: {
            ru: 'Что сделает инструкция `ADD vendor.tar.gz /opt/` с локальным архивом из build context?',
            en: 'What does `ADD vendor.tar.gz /opt/` do with a local archive from the build context?',
          },
          options: [
            { id: 'a', text: { ru: 'Скопирует архив в `/opt/vendor.tar.gz` как есть', en: 'Copies the archive to `/opt/vendor.tar.gz` as is' } },
            { id: 'b', text: { ru: 'Распакует содержимое архива в `/opt/`', en: 'Extracts the archive contents into `/opt/`' } },
            { id: 'c', text: { ru: 'Завершится ошибкой: `ADD` работает только с URL', en: 'Fails: `ADD` works only with URLs' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`ADD` автоматически распаковывает локальные tar-архивы (в том числе сжатые gzip, bzip2, xz). `COPY` скопировал бы файл как есть. Из-за этой неявности по умолчанию рекомендуют `COPY`.',
            en: '`ADD` automatically extracts local tar archives (including gzip, bzip2 and xz compressed ones). `COPY` would copy the file as is. Because of this implicit behaviour, `COPY` is the recommended default.',
          },
          difficulty: 1,
        },
        {
          id: 'run-cd',
          kind: 'single',
          prompt: {
            ru: 'Что выведет последний `RUN` при сборке?\n\n```dockerfile\nFROM alpine:3.20\nRUN mkdir /app && cd /app\nRUN pwd\n```',
            en: 'What does the last `RUN` print during the build?\n\n```dockerfile\nFROM alpine:3.20\nRUN mkdir /app && cd /app\nRUN pwd\n```',
          },
          options: [
            { id: 'a', text: '`/app`' },
            { id: 'b', text: '`/`' },
            { id: 'c', text: { ru: 'Ошибку: каталог `/app` не существует', en: 'An error: `/app` does not exist' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Каждый `RUN` запускается в новой оболочке из текущего `WORKDIR`, поэтому `cd` действует только до конца своей инструкции. Каталог `/app` при этом создан и остался в слое. Для смены директории используют `WORKDIR /app`.',
            en: 'Each `RUN` starts in a new shell from the current `WORKDIR`, so `cd` lasts only until the end of its instruction. The `/app` directory was created and stays in the layer. To change directories, use `WORKDIR /app`.',
          },
          difficulty: 1,
        },
        {
          id: 'workdir-user',
          kind: 'multiple',
          prompt: {
            ru: 'Какие утверждения о `WORKDIR`, `USER` и `COPY` верны?',
            en: 'Which statements about `WORKDIR`, `USER` and `COPY` are true?',
          },
          options: [
            { id: 'a', text: { ru: '`WORKDIR` создаёт каталог, если его нет', en: '`WORKDIR` creates the directory if it does not exist' } },
            { id: 'b', text: { ru: '`USER node` действует на следующие `RUN` и на процесс контейнера', en: '`USER node` applies to the following `RUN`s and to the container process' } },
            { id: 'c', text: { ru: 'После `USER node` файлы из `COPY` автоматически принадлежат `node`', en: 'After `USER node`, files from `COPY` are owned by `node` automatically' } },
            { id: 'd', text: { ru: '`COPY --chown=node:node` задаёт владельца без отдельного `RUN chown`', en: '`COPY --chown=node:node` sets the owner without a separate `RUN chown`' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: '`USER` влияет на `RUN`, `CMD` и `ENTRYPOINT`, но не на `COPY`: скопированные файлы принадлежат root, пока не указан `--chown`. Отдельный `RUN chown -R` ещё и дублирует файлы в новом слое.',
            en: '`USER` affects `RUN`, `CMD` and `ENTRYPOINT`, but not `COPY`: copied files belong to root unless `--chown` is given. A separate `RUN chown -R` also duplicates the files in a new layer.',
          },
          difficulty: 2,
        },
        {
          id: 'apt-same-run',
          kind: 'single',
          prompt: {
            ru: 'Почему `rm -rf /var/lib/apt/lists/*` пишут в том же `RUN`, что и `apt-get install`, а не отдельной инструкцией?',
            en: 'Why is `rm -rf /var/lib/apt/lists/*` written in the same `RUN` as `apt-get install` rather than as a separate instruction?',
          },
          options: [
            { id: 'a', text: { ru: 'Отдельный `RUN` не имеет прав на удаление', en: 'A separate `RUN` has no permission to delete' } },
            { id: 'b', text: { ru: 'Удаление в следующем слое не уменьшает образ: списки остаются в слое установки', en: 'Deleting in a later layer does not shrink the image: the lists stay in the install layer' } },
            { id: 'c', text: { ru: 'Так быстрее выполняется сборка, на размер это не влияет', en: 'It only makes the build faster and does not affect size' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Слой фиксируется в конце инструкции. Если очистить кэш в той же инструкции, в слой он не попадёт. Удаление позже лишь скрывает файлы whiteout-меткой.',
            en: 'A layer is committed at the end of an instruction. Cleaning the cache in the same instruction keeps it out of the layer. Deleting later only hides the files with a whiteout.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'parse-dockerfile',
          title: { ru: 'Разбор Dockerfile', en: 'Parsing a Dockerfile' },
          description: {
            ru: 'Напишите `parseDockerfile(text)`, которая возвращает массив `{ instruction, args, line }`:\n\n- `instruction` — первое слово инструкции в верхнем регистре;\n- `args` — остаток строки без крайних пробелов;\n- `line` — номер строки (с 1), где инструкция начинается.\n\nПравила: пустые строки и строки, первый непробельный символ которых `#`, пропускаются — в том числе внутри продолжения. Строка, оканчивающаяся на `\\`, продолжается следующей: части без `\\` и крайних пробелов склеиваются через один пробел.\n\nТакже напишите `countLayers(text)` — число инструкций, создающих слой файловой системы (`RUN`, `COPY`, `ADD`).',
            en: 'Write `parseDockerfile(text)` that returns an array of `{ instruction, args, line }`:\n\n- `instruction` — the first word of the instruction in upper case;\n- `args` — the rest of the line without surrounding spaces;\n- `line` — the 1-based line number where the instruction starts.\n\nRules: blank lines and lines whose first non-space character is `#` are skipped, including inside a continuation. A line ending with `\\` continues on the next one: the parts, without the `\\` and surrounding spaces, are joined with a single space.\n\nAlso write `countLayers(text)` — the number of instructions that create a file system layer (`RUN`, `COPY`, `ADD`).',
          },
          difficulty: 2,
          language: 'javascript',
          starter: "function parseDockerfile(text) {\n  return text\n    .split('\\n')\n    .filter((line) => line.trim() !== '')\n    .map((line, index) => {\n      const [instruction, ...rest] = line.trim().split(' ');\n      return { instruction, args: rest.join(' '), line: index + 1 };\n    });\n}\n\nfunction countLayers(text) {\n  return parseDockerfile(text).length;\n}\n",
          solution: String.raw`function parseDockerfile(text) {
  const result = [];
  let current = null;
  text.split('\n').forEach((raw, index) => {
    const trimmed = raw.trim();
    if (trimmed === '' || trimmed.startsWith('#')) return;
    const continues = trimmed.endsWith('\\');
    const piece = continues ? trimmed.slice(0, -1).trim() : trimmed;
    if (current) current.parts.push(piece);
    else current = { line: index + 1, parts: [piece] };
    if (!continues) {
      result.push(finish(current));
      current = null;
    }
  });
  if (current) result.push(finish(current));
  return result;
}

function finish({ line, parts }) {
  const joined = parts.filter(Boolean).join(' ');
  const match = joined.match(/^(\S+)\s*([\s\S]*)$/);
  return { instruction: match[1].toUpperCase(), args: match[2].trim(), line };
}

function countLayers(text) {
  return parseDockerfile(text).filter((item) => ['RUN', 'COPY', 'ADD'].includes(item.instruction)).length;
}
`,
          tests: String.raw`
const sample = [
  '# syntax=docker/dockerfile:1',
  'FROM node:22-alpine AS build',
  '',
  'workdir /app',
  'RUN apk add --no-cache \\',
  '    git \\',
  '    # tools for native modules',
  '    python3',
  'COPY . .',
  'CMD ["node", "server.js"]',
].join('\n');

test('parses simple instructions with line numbers', () => {
  const parsed = parseDockerfile('FROM alpine:3.20\nEXPOSE 80');
  expect(parsed).toEqual([
    { instruction: 'FROM', args: 'alpine:3.20', line: 1 },
    { instruction: 'EXPOSE', args: '80', line: 2 },
  ]);
});

test('skips comments and blank lines and upper-cases instructions', () => {
  const parsed = parseDockerfile(sample);
  expect(parsed.map((item) => item.instruction)).toEqual(['FROM', 'WORKDIR', 'RUN', 'COPY', 'CMD']);
  expect(parsed[0]).toEqual({ instruction: 'FROM', args: 'node:22-alpine AS build', line: 2 });
  expect(parsed[1]).toEqual({ instruction: 'WORKDIR', args: '/app', line: 4 });
});

test('joins continuation lines and drops comments inside them', () => {
  const run = parseDockerfile(sample)[2];
  expect(run).toEqual({ instruction: 'RUN', args: 'apk add --no-cache git python3', line: 5 });
});

test('keeps exec-form arguments intact', () => {
  expect(parseDockerfile(sample)[4]).toEqual({ instruction: 'CMD', args: '["node", "server.js"]', line: 10 });
});

test('a continuation at the end of the file still produces an instruction', () => {
  expect(parseDockerfile('RUN echo a \\\n  b \\')).toEqual([{ instruction: 'RUN', args: 'echo a b', line: 1 }]);
});

test('counts only layer-creating instructions', () => {
  expect(countLayers(sample)).toBe(2);
  expect(countLayers('FROM alpine\nADD a.tar /opt/\nENV A=1\nRUN true\nUSER app')).toBe(2);
});
`,
          hints: [
            {
              ru: 'Накапливайте части текущей инструкции, пока строка оканчивается на `\\`, и фиксируйте номер строки первой части.',
              en: 'Accumulate the parts of the current instruction while a line ends with `\\`, and remember the line number of the first part.',
            },
          ],
        },
      ],
    },
    {
      id: 'cmd-entrypoint',
      title: { ru: 'CMD и ENTRYPOINT', en: 'CMD and ENTRYPOINT' },
      summary: {
        ru: 'Exec- и shell-форма, как CMD становится аргументами ENTRYPOINT, PID 1 и сигналы, entrypoint-скрипт с `exec "$@"`, `--init`.',
        en: 'Exec and shell forms, how CMD becomes ENTRYPOINT arguments, PID 1 and signals, an entrypoint script with `exec "$@"`, `--init`.',
      },
      sources: [
        { title: 'Docker docs — Dockerfile reference: ENTRYPOINT', url: 'https://docs.docker.com/reference/dockerfile/#entrypoint' },
        { title: 'Docker docs — Understand how CMD and ENTRYPOINT interact', url: 'https://docs.docker.com/reference/dockerfile/#understand-how-cmd-and-entrypoint-interact' },
        { title: 'Docker docs — docker run --init', url: 'https://docs.docker.com/reference/cli/docker/container/run/#init' },
      ],
      quiz: [
        {
          id: 'run-args-replace-cmd',
          kind: 'single',
          prompt: {
            ru: 'Какой процесс запустит `docker run img -t`?\n\n```dockerfile\nENTRYPOINT ["nginx"]\nCMD ["-g", "daemon off;"]\n```',
            en: 'Which process does `docker run img -t` start?\n\n```dockerfile\nENTRYPOINT ["nginx"]\nCMD ["-g", "daemon off;"]\n```',
          },
          options: [
            { id: 'a', text: '`nginx -g "daemon off;" -t`' },
            { id: 'b', text: '`nginx -t`' },
            { id: 'c', text: '`-t`' },
            { id: 'd', text: '`/bin/sh -c "nginx -t"`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Аргументы `docker run` заменяют `CMD` целиком, а exec-форма `ENTRYPOINT` остаётся. Получается `nginx -t` — проверка конфигурации. Склейки с `CMD` не происходит.',
            en: 'The `docker run` arguments replace `CMD` entirely, and the exec-form `ENTRYPOINT` stays. The result is `nginx -t`, a config test. Nothing is merged with `CMD`.',
          },
          difficulty: 2,
        },
        {
          id: 'shell-form-stop',
          kind: 'single',
          prompt: {
            ru: 'Образ запускается с `CMD node server.js`, и в коде есть обработчик `SIGTERM`. Каждый `docker stop` длится 10 секунд и даёт код 137. Почему?',
            en: 'An image starts with `CMD node server.js`, and the code has a `SIGTERM` handler. Every `docker stop` takes 10 seconds and gives code 137. Why?',
          },
          options: [
            { id: 'a', text: { ru: 'Shell-форма делает PID 1 оболочкой `sh`, и `SIGTERM` не доходит до node', en: 'The shell form makes `sh` PID 1, and `SIGTERM` never reaches node' } },
            { id: 'b', text: { ru: 'Node.js не умеет обрабатывать `SIGTERM` внутри контейнера', en: 'Node.js cannot handle `SIGTERM` inside a container' } },
            { id: 'c', text: { ru: '`docker stop` всегда ждёт полный grace period', en: '`docker stop` always waits for the full grace period' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Shell-форма запускает `/bin/sh -c "node server.js"`. Сигнал получает `sh`, а он не пересылает его дочернему процессу. По истечении таймаута приходит `SIGKILL` (128 + 9 = 137). Exec-форма `CMD ["node", "server.js"]` делает node PID 1, и обработчик срабатывает.',
            en: 'The shell form starts `/bin/sh -c "node server.js"`. `sh` receives the signal and does not forward it to its child. When the timeout expires, `SIGKILL` arrives (128 + 9 = 137). The exec form `CMD ["node", "server.js"]` makes node PID 1, and the handler runs.',
          },
          difficulty: 2,
        },
        {
          id: 'exec-form-facts',
          kind: 'multiple',
          prompt: {
            ru: 'Какие утверждения об exec-форме верны?',
            en: 'Which statements about the exec form are true?',
          },
          options: [
            { id: 'a', text: { ru: '`CMD ["echo", "$HOME"]` не подставит значение переменной', en: '`CMD ["echo", "$HOME"]` does not substitute the variable value' } },
            { id: 'b', text: { ru: 'Exec-форма работает в образе без оболочки (`scratch`, distroless)', en: 'The exec form works in an image without a shell (`scratch`, distroless)' } },
            { id: 'c', text: { ru: '`CMD [\'node\', \'server.js\']` с одинарными кавычками будет разобран как shell-форма', en: '`CMD [\'node\', \'server.js\']` with single quotes is parsed as shell form' } },
            { id: 'd', text: { ru: 'Аргументы `docker run` добавляются к shell-форме `ENTRYPOINT`', en: 'The `docker run` arguments are appended to a shell-form `ENTRYPOINT`' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Exec-форма — JSON-массив без оболочки: нет подстановки переменных, зато не нужен `sh`. Невалидный JSON (одинарные кавычки) Docker считает shell-формой. Shell-форма `ENTRYPOINT` игнорирует и `CMD`, и аргументы `docker run`.',
            en: 'The exec form is a JSON array without a shell: no variable substitution, but no `sh` needed either. Docker treats invalid JSON (single quotes) as shell form. A shell-form `ENTRYPOINT` ignores both `CMD` and the `docker run` arguments.',
          },
          difficulty: 2,
        },
        {
          id: 'exec-dollar-at',
          kind: 'single',
          prompt: {
            ru: 'Зачем entrypoint-скрипт заканчивается строкой `exec "$@"`?',
            en: 'Why does an entrypoint script end with `exec "$@"`?',
          },
          options: [
            { id: 'a', text: { ru: 'Чтобы заменить процесс оболочки командой из `CMD` или `docker run`, сделав её PID 1', en: 'To replace the shell process with the command from `CMD` or `docker run`, making it PID 1' } },
            { id: 'b', text: { ru: 'Чтобы запустить команду в фоне и вернуть управление скрипту', en: 'To run the command in the background and return control to the script' } },
            { id: 'c', text: { ru: 'Чтобы выполнить все аргументы как отдельные команды по очереди', en: 'To run every argument as a separate command in turn' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`"$@"` — аргументы скрипта, то есть `CMD` или аргументы `docker run`. `exec` заменяет оболочку этим процессом, поэтому приложение получает сигналы напрямую. Без `exec` приложение было бы дочерним процессом скрипта.',
            en: '`"$@"` is the script arguments, that is, `CMD` or the `docker run` arguments. `exec` replaces the shell with that process, so the application receives signals directly. Without `exec` the application would be a child of the script.',
          },
          difficulty: 2,
        },
        {
          id: 'shell-entrypoint-ignores',
          kind: 'single',
          prompt: {
            ru: 'Что запустит `docker run app --port 8080`?\n\n```dockerfile\nENTRYPOINT node server.js\n```',
            en: 'What does `docker run app --port 8080` start?\n\n```dockerfile\nENTRYPOINT node server.js\n```',
          },
          options: [
            { id: 'a', text: '`node server.js --port 8080`' },
            { id: 'b', text: '`/bin/sh -c "node server.js"`' },
            { id: 'c', text: '`--port 8080`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Shell-форма `ENTRYPOINT` всегда выполняется как `/bin/sh -c "…"` и игнорирует `CMD` и аргументы `docker run`, так что `--port 8080` теряется. Чтобы аргументы добавлялись, нужна exec-форма `ENTRYPOINT ["node", "server.js"]`.',
            en: 'A shell-form `ENTRYPOINT` always runs as `/bin/sh -c "…"` and ignores `CMD` and the `docker run` arguments, so `--port 8080` is lost. For arguments to be appended, use the exec form `ENTRYPOINT ["node", "server.js"]`.',
          },
          difficulty: 2,
        },
        {
          id: 'init-flag',
          kind: 'single',
          prompt: {
            ru: 'Что делает флаг `docker run --init`?',
            en: 'What does the `docker run --init` flag do?',
          },
          options: [
            { id: 'a', text: { ru: 'Запускает миграции перед стартом приложения', en: 'Runs migrations before the application starts' } },
            { id: 'b', text: { ru: 'Делает PID 1 минимальный init (tini), который пересылает сигналы и собирает зомби-процессы', en: 'Makes a minimal init (tini) PID 1, which forwards signals and reaps zombie processes' } },
            { id: 'c', text: { ru: 'Запускает внутри контейнера systemd', en: 'Starts systemd inside the container' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`--init` подставляет `docker-init` (tini) первым процессом. Он передаёт сигналы приложению и забирает завершившиеся дочерние процессы — то, что PID 1 обязан делать, а обычное приложение не делает.',
            en: '`--init` injects `docker-init` (tini) as the first process. It forwards signals to the application and reaps exited children — duties of PID 1 that an ordinary application does not perform.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'entrypoint-exec-form',
          title: { ru: 'Entrypoint-скрипт в exec-форме', en: 'An exec-form entrypoint script' },
          description: {
            ru: 'Скрипт `docker-entrypoint.sh` готовит конфигурацию и заканчивается `exec "$@"`. Исправьте Dockerfile:\n\n- `ENTRYPOINT` запускает скрипт в exec-форме (`docker-entrypoint.sh` или `/usr/local/bin/docker-entrypoint.sh`);\n- `CMD` в exec-форме передаёт аргументы по умолчанию `node server.js`, чтобы `docker run app node worker.js` запускал воркер;\n- скрипт исполняемый: `COPY --chmod=755 …` или `RUN chmod +x …`;\n- `ENTRYPOINT` и `CMD` объявлены по одному разу, shell-формы не осталось.',
            en: 'The `docker-entrypoint.sh` script prepares the configuration and ends with `exec "$@"`. Fix the Dockerfile:\n\n- `ENTRYPOINT` runs the script in exec form (`docker-entrypoint.sh` or `/usr/local/bin/docker-entrypoint.sh`);\n- `CMD` in exec form passes the default arguments `node server.js`, so that `docker run app node worker.js` starts the worker;\n- the script is executable: `COPY --chmod=755 …` or `RUN chmod +x …`;\n- `ENTRYPOINT` and `CMD` are declared once each, with no shell form left.',
          },
          difficulty: 1,
          language: 'text',
          syntax: 'dockerfile',
          starter:
            'FROM node:22-alpine\nWORKDIR /app\nCOPY package.json package-lock.json ./\nRUN npm ci --omit=dev\nCOPY . .\nCOPY docker-entrypoint.sh /usr/local/bin/\nENTRYPOINT docker-entrypoint.sh\nCMD node server.js\n',
          solution:
            'FROM node:22-alpine\nWORKDIR /app\nCOPY package.json package-lock.json ./\nRUN npm ci --omit=dev\nCOPY . .\nCOPY --chmod=755 docker-entrypoint.sh /usr/local/bin/\nENTRYPOINT ["docker-entrypoint.sh"]\nCMD ["node", "server.js"]\n',
          tests: String.raw`
const lines = source.split('\n').map((line) => line.trim());
const entrypoints = lines.filter((line) => /^ENTRYPOINT\b/i.test(line));
const cmds = lines.filter((line) => /^CMD\b/i.test(line));

test('ENTRYPOINT is declared once', () => {
  expect(entrypoints).toHaveLength(1);
});

test('ENTRYPOINT runs the script in exec form', () => {
  expect(entrypoints[0] ?? '').toMatch(/^ENTRYPOINT\s*\[\s*"(\/usr\/local\/bin\/)?docker-entrypoint\.sh"\s*\]$/i);
});

test('CMD is declared once', () => {
  expect(cmds).toHaveLength(1);
});

test('CMD passes node server.js in exec form', () => {
  expect(cmds[0] ?? '').toMatch(/^CMD\s*\[\s*"node"\s*,\s*"server\.js"\s*\]$/i);
});

test('the script is executable', () => {
  const viaCopy = /^COPY\s+(--\S+\s+)*--chmod=(0?755|[ua]?\+x)\s+(--\S+\s+)*\S*docker-entrypoint\.sh/im;
  const viaRun = /^RUN\s+[^\n]*chmod\s+(0?755|[ua]?\+x)\s+\S*docker-entrypoint\.sh/im;
  expect(viaCopy.test(source) || viaRun.test(source)).toBe(true);
});

test('the image is still built from node and installs dependencies', () => {
  expect(source).toMatch(/^FROM\s+node:/m);
  expect(source).toMatch(/^RUN\s+npm ci/m);
});
`,
          hints: [
            {
              ru: 'Exec-форма — JSON-массив в двойных кавычках: `ENTRYPOINT ["…"]`, `CMD ["…", "…"]`.',
              en: 'The exec form is a JSON array with double quotes: `ENTRYPOINT ["…"]`, `CMD ["…", "…"]`.',
            },
          ],
        },
        {
          id: 'resolve-command',
          title: { ru: 'Итоговая команда контейнера', en: 'The final container command' },
          description: {
            ru: 'Напишите `resolveCommand(image, run = {})`, которая возвращает argv процесса, который запустит Docker.\n\n- `image.entrypoint` и `image.cmd` — `null`/`undefined`, массив (exec-форма) или строка (shell-форма, превращается в `["/bin/sh", "-c", строка]`).\n- `run.entrypoint` — строка из `--entrypoint`, `run.args` — массив аргументов `docker run`.\n\nПравила Docker:\n\n1. `run.entrypoint` заменяет `ENTRYPOINT` и сбрасывает `CMD` образа: результат — `[run.entrypoint, ...args]`.\n2. Shell-форма `ENTRYPOINT` игнорирует `CMD` и `run.args`.\n3. Иначе результат — `ENTRYPOINT` (если есть) плюс непустые `run.args`, а если их нет — `CMD`.\n4. Пустой результат — ошибка: бросьте `Error`.',
            en: 'Write `resolveCommand(image, run = {})` that returns the argv of the process Docker starts.\n\n- `image.entrypoint` and `image.cmd` are `null`/`undefined`, an array (exec form) or a string (shell form, which becomes `["/bin/sh", "-c", string]`).\n- `run.entrypoint` is the `--entrypoint` string, `run.args` is the array of `docker run` arguments.\n\nDocker rules:\n\n1. `run.entrypoint` replaces `ENTRYPOINT` and clears the image `CMD`: the result is `[run.entrypoint, ...args]`.\n2. A shell-form `ENTRYPOINT` ignores `CMD` and `run.args`.\n3. Otherwise the result is the `ENTRYPOINT` (if any) followed by non-empty `run.args`, or by `CMD` when there are none.\n4. An empty result is an error: throw an `Error`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function resolveCommand(image, run = {}) {\n  // your code\n}\n',
          solution:
            "function toArgv(value) {\n  if (value == null) return [];\n  return typeof value === 'string' ? ['/bin/sh', '-c', value] : [...value];\n}\n\nfunction resolveCommand(image, run = {}) {\n  const args = run.args ?? [];\n  let argv;\n  if (run.entrypoint !== undefined) {\n    argv = [run.entrypoint, ...args];\n  } else if (typeof image.entrypoint === 'string') {\n    argv = toArgv(image.entrypoint);\n  } else {\n    const tail = args.length > 0 ? [...args] : toArgv(image.cmd);\n    argv = [...toArgv(image.entrypoint), ...tail];\n  }\n  if (argv.length === 0) throw new Error('No command specified');\n  return argv;\n}\n",
          tests: `
const service = { entrypoint: ['docker-entrypoint.sh'], cmd: ['node', 'server.js'] };

test('CMD becomes the arguments of an exec-form ENTRYPOINT', () => {
  expect(resolveCommand(service)).toEqual(['docker-entrypoint.sh', 'node', 'server.js']);
});

test('docker run arguments replace CMD', () => {
  expect(resolveCommand(service, { args: ['node', 'worker.js'] })).toEqual(['docker-entrypoint.sh', 'node', 'worker.js']);
});

test('a shell-form CMD runs through /bin/sh -c', () => {
  expect(resolveCommand({ entrypoint: null, cmd: 'node server.js' })).toEqual(['/bin/sh', '-c', 'node server.js']);
});

test('without ENTRYPOINT the arguments replace CMD', () => {
  expect(resolveCommand({ cmd: ['node', 'server.js'] }, { args: ['npm', 'test'] })).toEqual(['npm', 'test']);
});

test('a shell-form ENTRYPOINT ignores CMD and run arguments', () => {
  const image = { entrypoint: 'node server.js', cmd: ['--port', '80'] };
  expect(resolveCommand(image, { args: ['--port', '8080'] })).toEqual(['/bin/sh', '-c', 'node server.js']);
});

test('an exec ENTRYPOINT with a shell CMD appends /bin/sh -c', () => {
  expect(resolveCommand({ entrypoint: ['e1', 'p1'], cmd: 'c1 p2' })).toEqual(['e1', 'p1', '/bin/sh', '-c', 'c1 p2']);
});

test('--entrypoint replaces ENTRYPOINT and clears CMD', () => {
  const image = { entrypoint: ['node'], cmd: ['server.js'] };
  expect(resolveCommand(image, { entrypoint: 'sh' })).toEqual(['sh']);
  expect(resolveCommand(image, { entrypoint: 'sh', args: ['-c', 'ls'] })).toEqual(['sh', '-c', 'ls']);
});

test('nothing to run is an error', () => {
  expect(() => resolveCommand({ entrypoint: null, cmd: null })).toThrow();
});

test('does not mutate the image', () => {
  const image = { entrypoint: ['tini', '--'], cmd: ['node', 'a.js'] };
  resolveCommand(image, { args: ['node', 'b.js'] });
  expect(image).toEqual({ entrypoint: ['tini', '--'], cmd: ['node', 'a.js'] });
});
`,
          hints: [
            {
              ru: 'Сведите обе формы к массиву вспомогательной функцией: строка → `["/bin/sh", "-c", строка]`, `null` → `[]`.',
              en: 'Normalize both forms to an array with a helper: a string → `["/bin/sh", "-c", string]`, `null` → `[]`.',
            },
          ],
        },
      ],
    },
    {
      id: 'arg-env',
      title: { ru: 'ARG, ENV и секреты сборки', en: 'ARG, ENV and build secrets' },
      summary: {
        ru: 'Чем сборочные аргументы отличаются от переменных окружения, область видимости ARG, влияние на кэш и секретные mount BuildKit.',
        en: 'How build arguments differ from environment variables, ARG scope, cache effects and BuildKit secret mounts.',
      },
      sources: [
        { title: 'Docker docs — Dockerfile reference: ARG', url: 'https://docs.docker.com/reference/dockerfile/#arg' },
        { title: 'Docker docs — Build variables', url: 'https://docs.docker.com/build/building/variables/' },
        { title: 'Docker docs — Build secrets', url: 'https://docs.docker.com/build/building/secrets/' },
      ],
      quiz: [
        {
          id: 'arg-before-from',
          kind: 'single',
          prompt: {
            ru: 'Что выведет `RUN` при сборке?\n\n```dockerfile\nARG NODE_VERSION=22\nFROM node:${NODE_VERSION}-alpine\nRUN echo "v=$NODE_VERSION"\n```',
            en: 'What does the `RUN` print during the build?\n\n```dockerfile\nARG NODE_VERSION=22\nFROM node:${NODE_VERSION}-alpine\nRUN echo "v=$NODE_VERSION"\n```',
          },
          options: [
            { id: 'a', text: '`v=22`' },
            { id: 'b', text: '`v=`' },
            { id: 'c', text: { ru: 'Ошибку сборки', en: 'A build error' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`ARG` до первого `FROM` видна только в строках `FROM`. Внутри стадии переменная пуста, пока её не объявят повторно строкой `ARG NODE_VERSION` без значения — тогда подставится 22.',
            en: 'An `ARG` before the first `FROM` is visible only in `FROM` lines. Inside the stage the variable is empty until it is declared again with `ARG NODE_VERSION` without a value; then 22 is used.',
          },
          difficulty: 2,
        },
        {
          id: 'arg-runtime',
          kind: 'single',
          prompt: {
            ru: 'В Dockerfile есть только `ARG APP_VERSION=1.0`, без `ENV`. Что покажет `docker run app printenv APP_VERSION`?',
            en: 'A Dockerfile has only `ARG APP_VERSION=1.0`, with no `ENV`. What does `docker run app printenv APP_VERSION` show?',
          },
          options: [
            { id: 'a', text: '`1.0`' },
            { id: 'b', text: { ru: 'Ничего: переменной нет в работающем контейнере', en: 'Nothing: the variable does not exist in the running container' } },
            { id: 'c', text: { ru: 'Значение, переданное через `--build-arg` при последней сборке на этой машине', en: 'The value passed via `--build-arg` in the last build on this machine' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`ARG` существует только во время сборки. Чтобы значение попало в контейнер, его копируют в `ENV`: `ENV APP_VERSION=$APP_VERSION`.',
            en: '`ARG` exists only during the build. To get the value into the container, copy it into `ENV`: `ENV APP_VERSION=$APP_VERSION`.',
          },
          difficulty: 1,
        },
        {
          id: 'secret-leaks',
          kind: 'multiple',
          prompt: {
            ru: 'Какие способы оставляют токен извлекаемым из готового образа?',
            en: 'Which approaches leave the token extractable from the final image?',
          },
          options: [
            { id: 'a', text: '`ENV NPM_TOKEN=abc123`' },
            { id: 'b', text: { ru: '`ARG NPM_TOKEN`, использованный в `RUN`', en: '`ARG NPM_TOKEN` used in a `RUN`' } },
            { id: 'c', text: { ru: '`COPY .npmrc .`, затем отдельный `RUN rm .npmrc`', en: '`COPY .npmrc .` followed by a separate `RUN rm .npmrc`' } },
            { id: 'd', text: '`RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci`' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: '`ENV` хранится в конфигурации образа, `ARG` в `RUN` попадает в историю сборки, а файл из `COPY` остаётся в своём слое после удаления. Секретный mount существует только во время одной инструкции и в слой не записывается.',
            en: '`ENV` is stored in the image configuration, an `ARG` used in `RUN` lands in the build history, and a file from `COPY` stays in its layer after deletion. A secret mount exists only for the duration of one instruction and is not written to a layer.',
          },
          difficulty: 2,
        },
        {
          id: 'env-wins',
          kind: 'single',
          prompt: {
            ru: 'Сборка: `docker build --build-arg MODE=test .` Что выведет последний `RUN`?\n\n```dockerfile\nFROM alpine:3.20\nARG MODE=dev\nENV MODE=prod\nRUN echo "$MODE"\n```',
            en: 'Build: `docker build --build-arg MODE=test .` What does the last `RUN` print?\n\n```dockerfile\nFROM alpine:3.20\nARG MODE=dev\nENV MODE=prod\nRUN echo "$MODE"\n```',
          },
          options: [
            { id: 'a', text: '`test`' },
            { id: 'b', text: '`dev`' },
            { id: 'c', text: '`prod`' },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Переменная, заданная `ENV`, всегда переопределяет `ARG` с тем же именем. `--build-arg` меняет только значение `ARG`, а `ENV MODE=prod` задан литералом.',
            en: 'A variable set with `ENV` always overrides an `ARG` of the same name. `--build-arg` changes only the `ARG` value, and `ENV MODE=prod` is a literal.',
          },
          difficulty: 2,
        },
        {
          id: 'arg-cache',
          kind: 'single',
          prompt: {
            ru: 'В начале Dockerfile стоит `ARG GIT_SHA` и сразу `RUN echo $GIT_SHA > /version`; при каждой сборке передаётся новый SHA. Что происходит с кэшем?',
            en: 'A Dockerfile starts with `ARG GIT_SHA` immediately followed by `RUN echo $GIT_SHA > /version`; every build passes a new SHA. What happens to the cache?',
          },
          options: [
            { id: 'a', text: { ru: 'Ничего: `ARG` не влияет на кэш', en: 'Nothing: `ARG` does not affect the cache' } },
            { id: 'b', text: { ru: 'Этот `RUN` и все шаги ниже пересобираются при каждом новом SHA', en: 'That `RUN` and every step below it are rebuilt for every new SHA' } },
            { id: 'c', text: { ru: 'Пересобирается только этот `RUN`, шаги ниже берутся из кэша', en: 'Only that `RUN` is rebuilt; the steps below come from the cache' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Новое значение инвалидирует первую использующую его инструкцию, а промах кэша распространяется на все следующие шаги. Такие аргументы переносят в конец Dockerfile.',
            en: 'A new value invalidates the first instruction that uses it, and a cache miss propagates to every later step. Move such arguments to the end of the Dockerfile.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'build-secret',
          title: { ru: 'Токен npm без утечки', en: 'An npm token without a leak' },
          description: {
            ru: 'Этот Dockerfile оставляет токен npm в образе. Перепишите его:\n\n- `NPM_TOKEN` не упоминается вовсе, `.npmrc` не копируется через `COPY`;\n- `npm ci` выполняется с секретным mount: `RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci …` (сборка: `docker build --secret id=npmrc,src=$HOME/.npmrc .`);\n- сборочный аргумент `APP_VERSION` со значением по умолчанию `dev` остаётся и доступен работающему контейнеру как переменная окружения `APP_VERSION` (объявите `ENV` после `ARG`).',
            en: 'This Dockerfile leaves the npm token in the image. Rewrite it:\n\n- `NPM_TOKEN` is not mentioned at all, and `.npmrc` is not copied with `COPY`;\n- `npm ci` runs with a secret mount: `RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci …` (build: `docker build --secret id=npmrc,src=$HOME/.npmrc .`);\n- the build argument `APP_VERSION` with the default `dev` stays and is available to the running container as the `APP_VERSION` environment variable (declare `ENV` after `ARG`).',
          },
          difficulty: 2,
          language: 'text',
          syntax: 'dockerfile',
          starter:
            'FROM node:22-alpine\nARG NPM_TOKEN\nENV NPM_TOKEN=$NPM_TOKEN\nWORKDIR /app\nCOPY package.json package-lock.json .npmrc ./\nRUN npm ci --omit=dev\nCOPY . .\nARG APP_VERSION=dev\nCMD ["node", "server.js"]\n',
          solution:
            'FROM node:22-alpine\nWORKDIR /app\nCOPY package.json package-lock.json ./\nRUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci --omit=dev\nCOPY . .\nARG APP_VERSION=dev\nENV APP_VERSION=$APP_VERSION\nCMD ["node", "server.js"]\n',
          tests: String.raw`
test('the token variable is gone', () => {
  expect(source).not.toMatch(/NPM_TOKEN/);
});

test('.npmrc is not copied into a layer', () => {
  expect(source).not.toMatch(/^\s*(COPY|ADD)[^\n]*\.npmrc/im);
});

test('npm ci uses the npmrc secret mounted at /root/.npmrc', () => {
  expect(source).toMatch(
    /^\s*RUN\s+--mount=(?=\S*type=secret)(?=\S*\bid=npmrc\b)(?=\S*\b(target|dst|destination)=\/root\/\.npmrc\b)\S+\s+[^\n]*\bnpm\s+ci\b/im,
  );
});

test('APP_VERSION keeps its default build argument', () => {
  expect(source).toMatch(/^\s*ARG\s+APP_VERSION=dev\s*$/m);
});

test('APP_VERSION reaches the running container through ENV', () => {
  const argAt = source.search(/^\s*ARG\s+APP_VERSION\b/m);
  const envAt = source.search(/^\s*ENV\s+APP_VERSION(\s*=\s*|\s+)"?\$\{?APP_VERSION\}?"?\s*$/m);
  expect(argAt).toBeGreaterThan(-1);
  expect(envAt).toBeGreaterThan(argAt);
});
`,
          hints: [
            {
              ru: 'Секрет монтируется только на время одной инструкции `RUN`, поэтому параметр `--mount` пишется прямо в строке с `npm ci`.',
              en: 'A secret is mounted only for one `RUN` instruction, so the `--mount` option goes on the same line as `npm ci`.',
            },
          ],
        },
      ],
    },
    {
      id: 'build-context-dockerignore',
      title: { ru: 'Build context и .dockerignore', en: 'Build context and .dockerignore' },
      summary: {
        ru: 'Что передаётся сборщику, почему COPY не видит файлов вне контекста, синтаксис .dockerignore, порядок правил и allowlist.',
        en: 'What is sent to the builder, why COPY cannot see files outside the context, .dockerignore syntax, rule order and the allowlist pattern.',
      },
      sources: [
        { title: 'Docker docs — Build context', url: 'https://docs.docker.com/build/concepts/context/' },
        { title: 'Docker docs — .dockerignore files', url: 'https://docs.docker.com/build/concepts/context/#dockerignore-files' },
      ],
      quiz: [
        {
          id: 'copy-outside-context',
          kind: 'single',
          prompt: {
            ru: 'Сборка `docker build -t api .` из каталога `services/api` падает на `COPY ../shared ./shared`. Почему?',
            en: 'The build `docker build -t api .` from `services/api` fails on `COPY ../shared ./shared`. Why?',
          },
          options: [
            { id: 'a', text: { ru: '`COPY` видит только файлы внутри build context, а путь выходит за его пределы', en: '`COPY` sees only files inside the build context, and the path leaves it' } },
            { id: 'b', text: { ru: '`COPY` не поддерживает каталоги, нужен `ADD`', en: '`COPY` does not support directories; `ADD` is needed' } },
            { id: 'c', text: { ru: 'Пути в `COPY` считаются от корня файловой системы хоста', en: 'Paths in `COPY` are relative to the host file system root' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Сборщик получает только контекст — здесь `services/api`. Решения: запускать сборку из корня с `-f services/api/Dockerfile .` или добавить именованный контекст `--build-context shared=../shared`.',
            en: 'The builder receives only the context, here `services/api`. Fixes: build from the root with `-f services/api/Dockerfile .`, or add a named context `--build-context shared=../shared`.',
          },
          difficulty: 1,
        },
        {
          id: 'ignore-order',
          kind: 'single',
          prompt: {
            ru: 'Попадёт ли `.env.example` в контекст?\n\n```gitignore\n!.env.example\n.env*\n```',
            en: 'Does `.env.example` get into the context?\n\n```gitignore\n!.env.example\n.env*\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Да: исключение `!` важнее любых правил', en: 'Yes: a `!` exception beats every rule' } },
            { id: 'b', text: { ru: 'Нет: побеждает последнее подходящее правило, а это `.env*`', en: 'No: the last matching rule wins, and that is `.env*`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Правила `.dockerignore` применяются по порядку, и итог определяет последнее совпавшее. Исключение `!.env.example` должно стоять после `.env*`.',
            en: '`.dockerignore` rules apply in order, and the last matching one decides. The `!.env.example` exception must come after `.env*`.',
          },
          difficulty: 2,
        },
        {
          id: 'no-dockerignore',
          kind: 'multiple',
          prompt: {
            ru: 'В проекте нет `.dockerignore`, а в Dockerfile есть `COPY . .`. Какие проблемы это вызывает?',
            en: 'A project has no `.dockerignore`, and its Dockerfile has `COPY . .`. Which problems does this cause?',
          },
          options: [
            { id: 'a', text: { ru: 'Файл `.env` с паролями попадает в образ', en: 'An `.env` file with passwords ends up in the image' } },
            { id: 'b', text: { ru: 'Слой `COPY . .` инвалидируется после каждого коммита из-за изменений в `.git`', en: 'The `COPY . .` layer is invalidated after every commit because `.git` changes' } },
            { id: 'c', text: { ru: 'Локальный `node_modules`, собранный под macOS, может перезаписать установленные в образе зависимости', en: 'A local `node_modules` built on macOS can overwrite the dependencies installed in the image' } },
            { id: 'd', text: { ru: 'Docker откажется собирать образ без `.dockerignore`', en: 'Docker refuses to build without a `.dockerignore`' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: '`.dockerignore` необязателен, но без него `COPY . .` тащит секреты, историю Git и хостовые артефакты. Изменения в `.git` ломают кэш, а нативные модули под другую ОС ломают приложение.',
            en: '`.dockerignore` is optional, but without it `COPY . .` pulls in secrets, the Git history and host artefacts. Changes in `.git` break the cache, and native modules built for another OS break the application.',
          },
          difficulty: 1,
        },
        {
          id: 'pattern-depth',
          kind: 'single',
          prompt: {
            ru: 'В `.dockerignore` записано `node_modules`. Исключится ли `packages/ui/node_modules`?',
            en: 'A `.dockerignore` contains `node_modules`. Is `packages/ui/node_modules` excluded?',
          },
          options: [
            { id: 'a', text: { ru: 'Да, как в `.gitignore`', en: 'Yes, as in `.gitignore`' } },
            { id: 'b', text: { ru: 'Нет: шаблон сопоставляется от корня контекста, нужен `**/node_modules`', en: 'No: the pattern matches from the context root; `**/node_modules` is needed' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'В `.dockerignore` шаблоны привязаны к корню контекста. Для любой глубины используют `**/`. В `.gitignore` шаблон без слеша совпадает на любом уровне — это частый источник путаницы.',
            en: 'In `.dockerignore` patterns are anchored to the context root. Use `**/` for any depth. In `.gitignore` a pattern without a slash matches at any level, which is a common source of confusion.',
          },
          difficulty: 2,
        },
        {
          id: 'dockerfile-flag-paths',
          kind: 'single',
          prompt: {
            ru: 'Команда `docker build -f docker/api.Dockerfile .` выполняется из корня репозитория. Относительно чего считаются пути в `COPY src ./src`?',
            en: 'The command `docker build -f docker/api.Dockerfile .` runs from the repository root. What are the paths in `COPY src ./src` relative to?',
          },
          options: [
            { id: 'a', text: { ru: 'Относительно каталога `docker/`, где лежит Dockerfile', en: 'The `docker/` directory where the Dockerfile lives' } },
            { id: 'b', text: { ru: 'Относительно корня контекста — корня репозитория', en: 'The context root, which is the repository root' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Расположение Dockerfile не влияет на пути: источники `COPY` всегда берутся от корня контекста. `-f` лишь указывает, какой файл инструкций использовать.',
            en: 'The Dockerfile location does not affect paths: `COPY` sources are always taken from the context root. `-f` only says which instruction file to use.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'write-dockerignore',
          title: { ru: '.dockerignore для Node.js-проекта', en: 'A .dockerignore for a Node.js project' },
          description: {
            ru: 'Напишите `.dockerignore` для проекта, где зависимости ставятся внутри образа, а Dockerfile делает `COPY . .`. Исключите:\n\n- `node_modules` на любой глубине (монорепозиторий);\n- `.git`;\n- результаты сборки и тестов: `dist`, `coverage`;\n- логи `*.log`;\n- `.env` и все файлы `.env.*`, но оставьте в контексте `.env.example`.\n\nКомментарии разрешены.',
            en: 'Write a `.dockerignore` for a project whose dependencies are installed inside the image and whose Dockerfile runs `COPY . .`. Exclude:\n\n- `node_modules` at any depth (a monorepo);\n- `.git`;\n- build and test output: `dist`, `coverage`;\n- `*.log` files;\n- `.env` and every `.env.*` file, but keep `.env.example` in the context.\n\nComments are allowed.',
          },
          difficulty: 1,
          language: 'text',
          starter: '# Keep the build context small\nnode_modules\n',
          solution: '# Dependencies are installed inside the image\n**/node_modules\n.git\ndist\ncoverage\n*.log\n.env\n.env.*\n!.env.example\n',
          tests: String.raw`
const rules = source
  .split('\n')
  .map((line) => line.trim())
  .filter((line) => line !== '' && !line.startsWith('#'));
const normalize = (rule) => rule.replace(/^!/, '').replace(/^\//, '').replace(/^\*\*\//, '').replace(/\/$/, '');
const excludeIndexes = (names) =>
  rules.map((rule, index) => (!rule.startsWith('!') && names.includes(normalize(rule)) ? index : -1)).filter((index) => index >= 0);
const excludes = (name) => excludeIndexes([name]).length > 0;

test('excludes node_modules at any depth', () => {
  expect(rules.some((rule) => /^\/?\*\*\/node_modules\/?$/.test(rule))).toBe(true);
});

test('excludes .git', () => {
  expect(excludes('.git')).toBe(true);
});

test('excludes build and test output', () => {
  expect(excludes('dist')).toBe(true);
  expect(excludes('coverage')).toBe(true);
});

test('excludes log files', () => {
  expect(excludes('*.log')).toBe(true);
});

test('excludes .env and every .env.* file', () => {
  expect(excludes('.env*') || (excludes('.env') && excludes('.env.*'))).toBe(true);
});

test('brings .env.example back after the .env rules', () => {
  const keep = rules.map((rule, index) => (rule.startsWith('!') && normalize(rule) === '.env.example' ? index : -1)).filter((index) => index >= 0);
  const envRules = excludeIndexes(['.env', '.env.*', '.env*']);
  expect(keep.length).toBeGreaterThan(0);
  expect(Math.max(...keep)).toBeGreaterThan(Math.max(-1, ...envRules));
});
`,
          hints: [
            {
              ru: 'Шаблон без `**/` совпадает только в корне контекста, а побеждает последнее подходящее правило.',
              en: 'A pattern without `**/` matches only at the context root, and the last matching rule wins.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'copy-then-rm-secret',
      kind: 'single',
      prompt: {
        ru: 'Безопасен ли такой Dockerfile, если образ публикуется в общий registry?\n\n```dockerfile\nCOPY .npmrc /root/.npmrc\nRUN npm ci && rm /root/.npmrc\n```',
        en: 'Is this Dockerfile safe if the image is pushed to a shared registry?\n\n```dockerfile\nCOPY .npmrc /root/.npmrc\nRUN npm ci && rm /root/.npmrc\n```',
      },
      options: [
        { id: 'a', text: { ru: 'Да: файл удалён в том же `RUN`, где использован', en: 'Yes: the file is deleted in the same `RUN` where it is used' } },
        { id: 'b', text: { ru: 'Нет: `.npmrc` остаётся в слое инструкции `COPY`', en: 'No: `.npmrc` stays in the layer of the `COPY` instruction' } },
        { id: 'c', text: { ru: 'Да, если добавить `.npmrc` в `.dockerignore`', en: 'Yes, if `.npmrc` is added to `.dockerignore`' } },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Удаление в `RUN` создаёт whiteout в новом слое, а слой `COPY` с файлом остаётся в образе. Добавление в `.dockerignore` просто сломает `COPY`. Правильно — `RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci`.',
        en: 'Deleting in `RUN` creates a whiteout in a new layer, while the `COPY` layer with the file stays in the image. Adding it to `.dockerignore` just breaks the `COPY`. The right way is `RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci`.',
      },
      difficulty: 2,
    },
    {
      id: 'entrypoint-without-exec',
      kind: 'single',
      prompt: {
        ru: 'Образ: `ENTRYPOINT ["docker-entrypoint.sh"]`, `CMD ["node", "server.js"]`. Скрипт заканчивается строкой `"$@"` без `exec`. Какое одно изменение позволит node получать `SIGTERM` от `docker stop`?',
        en: 'An image has `ENTRYPOINT ["docker-entrypoint.sh"]` and `CMD ["node", "server.js"]`. The script ends with `"$@"` without `exec`. Which single change lets node receive `SIGTERM` from `docker stop`?',
      },
      options: [
        { id: 'a', text: { ru: 'Заменить последнюю строку скрипта на `exec "$@"`', en: 'Change the script\'s last line to `exec "$@"`' } },
        { id: 'b', text: { ru: 'Переписать `CMD` в shell-форме', en: 'Rewrite `CMD` in shell form' } },
        { id: 'c', text: { ru: 'Увеличить grace period через `docker stop -t 60`', en: 'Increase the grace period with `docker stop -t 60`' } },
        { id: 'd', text: { ru: 'Добавить `EXPOSE 3000`', en: 'Add `EXPOSE 3000`' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Без `exec` PID 1 — оболочка скрипта, а node — её потомок, до которого сигнал не доходит. `exec` заменяет оболочку на node. Shell-форма `CMD` добавит ещё один уровень `sh -c`, а больший таймаут лишь отложит `SIGKILL`.',
        en: 'Without `exec`, PID 1 is the script shell and node is its child, which the signal never reaches. `exec` replaces the shell with node. A shell-form `CMD` adds another `sh -c` level, and a longer timeout only delays the `SIGKILL`.',
      },
      difficulty: 2,
    },
    {
      id: 'cache-two-fixes',
      kind: 'multiple',
      prompt: {
        ru: 'Каждый коммит меняет `GIT_SHA` и какие-то исходники, но редко `package.json`. Какие две правки вместе позволят брать `npm ci` из кэша?\n\n```dockerfile\nFROM node:22-alpine\nARG GIT_SHA\nRUN echo "$GIT_SHA" > /version\nWORKDIR /app\nCOPY . .\nRUN npm ci\n```',
        en: 'Every commit changes `GIT_SHA` and some sources, but rarely `package.json`. Which two changes together let `npm ci` come from the cache?\n\n```dockerfile\nFROM node:22-alpine\nARG GIT_SHA\nRUN echo "$GIT_SHA" > /version\nWORKDIR /app\nCOPY . .\nRUN npm ci\n```',
      },
      options: [
        { id: 'a', text: { ru: 'Перенести `ARG GIT_SHA` и `RUN echo …` в конец файла', en: 'Move `ARG GIT_SHA` and `RUN echo …` to the end of the file' } },
        { id: 'b', text: { ru: 'Сначала скопировать `package.json` и `package-lock.json`, выполнить `npm ci`, потом `COPY . .`', en: 'Copy `package.json` and `package-lock.json` first, run `npm ci`, then `COPY . .`' } },
        { id: 'c', text: { ru: 'Заменить `COPY . .` на `ADD . .`', en: 'Replace `COPY . .` with `ADD . .`' } },
        { id: 'd', text: { ru: 'Собирать с `--no-cache`', en: 'Build with `--no-cache`' } },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: 'Пока ранний шаг использует меняющийся `GIT_SHA`, кэш ниже всегда промахивается. Пока `npm ci` идёт после `COPY . .`, его инвалидирует любой исходник. Нужны обе правки. `ADD` кэшируется так же, а `--no-cache` отключает кэш совсем.',
        en: 'While an early step uses the changing `GIT_SHA`, the cache below always misses. While `npm ci` follows `COPY . .`, any source file invalidates it. Both changes are needed. `ADD` is cached the same way, and `--no-cache` disables the cache entirely.',
      },
      difficulty: 3,
    },
    {
      id: 'image-config-fields',
      kind: 'multiple',
      prompt: {
        ru: 'Какие из этих инструкций записывают значения в конфигурацию образа, видимую через `docker image inspect`?',
        en: 'Which of these instructions write values into the image configuration visible through `docker image inspect`?',
      },
      options: [
        { id: 'a', text: '`ENV NODE_ENV=production`' },
        { id: 'b', text: '`CMD ["node", "server.js"]`' },
        { id: 'c', text: '`USER node`' },
        { id: 'd', text: '`ARG BUILD_MODE=release`' },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: '`ENV`, `CMD`, `ENTRYPOINT`, `USER`, `WORKDIR`, `EXPOSE` попадают в `Config` образа и применяются при запуске контейнера. `ARG` существует только во время сборки и в конфигурацию не записывается.',
        en: '`ENV`, `CMD`, `ENTRYPOINT`, `USER`, `WORKDIR` and `EXPOSE` go into the image `Config` and apply when a container starts. `ARG` exists only during the build and is not written to the configuration.',
      },
      difficulty: 1,
    },
  ],
};
