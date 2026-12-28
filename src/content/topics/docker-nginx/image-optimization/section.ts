import type { SectionDef } from '../../../types';

export const imageOptimization: SectionDef = {
  id: 'image-optimization',
  title: { ru: 'Сборка и оптимизация образов', en: 'Building and optimizing images' },
  summary: {
    ru: 'Multi-stage сборки, кэш слоёв и его инвалидация, выбор базового образа, пользователь без root и секреты, которые не должны попасть в слои.',
    en: 'Multi-stage builds, the layer cache and its invalidation, choosing a base image, a non-root user and secrets that must stay out of layers.',
  },
  articles: [
    {
      id: 'multi-stage-builds',
      title: { ru: 'Multi-stage сборки', en: 'Multi-stage builds' },
      summary: {
        ru: 'Несколько стадий в одном Dockerfile: COPY --from, --target и какие стадии BuildKit пропускает.',
        en: 'Several stages in one Dockerfile: COPY --from, --target and which stages BuildKit skips.',
      },
      sources: [
        { title: 'Docker Docs — Multi-stage builds', url: 'https://docs.docker.com/build/building/multi-stage/' },
        { title: 'Docker Docs — Dockerfile reference: FROM', url: 'https://docs.docker.com/reference/dockerfile/#from' },
      ],
      quiz: [
        {
          id: 'what-ships',
          kind: 'single',
          prompt: {
            ru: 'Что попадает в итоговый образ при такой сборке?\n\n```dockerfile\nFROM node:22-alpine AS build\nWORKDIR /app\nCOPY . .\nRUN npm ci && npm run build\n\nFROM nginx:1.27-alpine\nCOPY --from=build /app/dist /usr/share/nginx/html\n```',
            en: 'What ends up in the resulting image of this build?\n\n```dockerfile\nFROM node:22-alpine AS build\nWORKDIR /app\nCOPY . .\nRUN npm ci && npm run build\n\nFROM nginx:1.27-alpine\nCOPY --from=build /app/dist /usr/share/nginx/html\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Слои `nginx:1.27-alpine` и слой со скопированной папкой `dist`', en: 'The `nginx:1.27-alpine` layers plus one layer with the copied `dist` folder' } },
            { id: 'b', text: { ru: 'Слои обеих стадий, но `node_modules` удаляется', en: 'The layers of both stages, with `node_modules` removed' } },
            { id: 'c', text: { ru: 'Слои `node:22-alpine` и `dist`, потому что стадия сборки идёт первой', en: 'The `node:22-alpine` layers and `dist`, because the build stage comes first' } },
            { id: 'd', text: { ru: 'Только папка `dist`, без базового образа', en: 'Only the `dist` folder, without a base image' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Итог сборки — последняя стадия: её база `nginx:1.27-alpine` и слой от `COPY --from`. Слои стадии `build` остаются в кэше сборщика и в образ не входят. Варианта «только dist» не бывает, если финальная стадия не `FROM scratch`.',
            en: 'The build result is the last stage: its base `nginx:1.27-alpine` and the layer from `COPY --from`. The `build` stage layers stay in the builder cache and are not part of the image. "Only dist" would require the final stage to be `FROM scratch`.',
          },
          difficulty: 1,
        },
        {
          id: 'skipped-stage',
          kind: 'single',
          prompt: {
            ru: 'Сборка идёт через BuildKit командой `docker build .`. Выполнится ли `npm test`?\n\n```dockerfile\nFROM node:22-alpine AS deps\nCOPY package*.json ./\nRUN npm ci\n\nFROM deps AS test\nCOPY . .\nRUN npm test\n\nFROM deps AS build\nCOPY . .\nRUN npm run build\n\nFROM nginx:1.27-alpine\nCOPY --from=build /dist /usr/share/nginx/html\n```',
            en: 'The build uses BuildKit via `docker build .`. Does `npm test` run?\n\n```dockerfile\nFROM node:22-alpine AS deps\nCOPY package*.json ./\nRUN npm ci\n\nFROM deps AS test\nCOPY . .\nRUN npm test\n\nFROM deps AS build\nCOPY . .\nRUN npm run build\n\nFROM nginx:1.27-alpine\nCOPY --from=build /dist /usr/share/nginx/html\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Да, стадии выполняются по порядку', en: 'Yes, stages run in order' } },
            { id: 'b', text: { ru: 'Нет: финальная стадия не зависит от `test`, и BuildKit её пропускает', en: 'No: the final stage does not depend on `test`, so BuildKit skips it' } },
            { id: 'c', text: { ru: 'Да, потому что `test` и `build` наследуются от одной стадии `deps`', en: 'Yes, because `test` and `build` both inherit from `deps`' } },
            { id: 'd', text: { ru: 'Нет, сборка падает: неиспользуемая стадия — ошибка', en: 'No, the build fails: an unused stage is an error' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'BuildKit идёт от цели назад по графу `FROM` и `COPY --from`. Финальная стадия зависит от `build`, а `build` — от `deps`; стадия `test` в этот граф не входит и пропускается. Общий родитель `deps` не связывает `test` с целью. Старый сборщик выполнял бы все стадии подряд.',
            en: 'BuildKit walks back from the target through `FROM` and `COPY --from`. The final stage depends on `build`, and `build` on `deps`; `test` is not in that graph and is skipped. A shared parent `deps` does not connect `test` to the target. The legacy builder would have run every stage in order.',
          },
          difficulty: 2,
        },
        {
          id: 'target-flag',
          kind: 'single',
          prompt: { ru: 'Что делает `docker build --target deps .`?', en: 'What does `docker build --target deps .` do?' },
          options: [
            { id: 'a', text: { ru: 'Собирает стадию `deps` и всё, от чего она зависит, и делает её результатом сборки', en: 'Builds the `deps` stage and everything it depends on and makes it the build result' } },
            { id: 'b', text: { ru: 'Собирает все стадии, но публикует только `deps`', en: 'Builds every stage but only pushes `deps`' } },
            { id: 'c', text: { ru: 'Пропускает стадию `deps`', en: 'Skips the `deps` stage' } },
            { id: 'd', text: { ru: 'Задаёт платформу сборки', en: 'Sets the build platform' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`--target` выбирает стадию, на которой сборка заканчивается; её файловая система и становится образом. Стадии после неё и не нужные ей не выполняются. Платформу задаёт `--platform`.',
            en: '`--target` picks the stage where the build stops; its filesystem becomes the image. Stages after it and stages it does not need are not run. The platform is set with `--platform`.',
          },
          difficulty: 1,
        },
        {
          id: 'copy-from-sources',
          kind: 'multiple',
          prompt: { ru: 'Откуда `COPY --from=...` может брать файлы?', en: 'Where can `COPY --from=...` take files from?' },
          options: [
            { id: 'a', text: { ru: 'Из предыдущей стадии по имени (`--from=build`)', en: 'From an earlier stage by name (`--from=build`)' } },
            { id: 'b', text: { ru: 'Из предыдущей стадии по номеру (`--from=0`)', en: 'From an earlier stage by index (`--from=0`)' } },
            { id: 'c', text: { ru: 'Из опубликованного образа (`--from=busybox:1.36`)', en: 'From a published image (`--from=busybox:1.36`)' } },
            { id: 'd', text: { ru: 'Из запущенного контейнера на хосте по его имени', en: 'From a running container on the host by its name' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: '`--from` принимает имя стадии, её номер или ссылку на образ. К запущенным контейнерам сборка доступа не имеет: для этого есть `docker cp`.',
            en: '`--from` accepts a stage name, a stage index or an image reference. A build has no access to running containers; that is what `docker cp` is for.',
          },
          difficulty: 2,
        },
        {
          id: 'build-arg-secret',
          kind: 'single',
          prompt: {
            ru: 'Токен для приватного npm-реестра передан как `--build-arg NPM_TOKEN=...` и используется только в стадии сборки. Финальная стадия его не упоминает. Верно ли, что токен нигде не сохранился?',
            en: 'A private npm registry token is passed as `--build-arg NPM_TOKEN=...` and used only in the build stage. The final stage never mentions it. Is it true that the token is stored nowhere?',
          },
          options: [
            { id: 'a', text: { ru: 'Да, multi-stage полностью изолирует стадии', en: 'Yes, multi-stage fully isolates stages' } },
            { id: 'b', text: { ru: 'Нет: он остаётся в кэше и истории стадии сборки; нужен `RUN --mount=type=secret`', en: 'No: it stays in the cache and history of the build stage; use `RUN --mount=type=secret`' } },
            { id: 'c', text: { ru: 'Нет: build-arg всегда попадает в финальный образ', en: 'No: a build arg always ends up in the final image' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Финальный образ токена не содержит, но слои и метаданные стадии сборки хранятся в кэше, а образ, собранный с `--target build`, покажет его в `docker history`. Секрет, смонтированный через `--mount=type=secret`, не сохраняется ни в одном слое. Утверждение «всегда в финальном образе» неверно: `ARG` виден только в стадии, где объявлен.',
            en: 'The final image does not contain the token, but the build stage layers and metadata sit in the cache, and an image built with `--target build` shows it in `docker history`. A secret mounted with `--mount=type=secret` is stored in no layer. "Always in the final image" is wrong: an `ARG` is visible only in the stage that declares it.',
          },
          difficulty: 3,
        },
      ],
    },
    {
      id: 'build-cache',
      title: { ru: 'Кэш сборки', en: 'Build cache' },
      summary: {
        ru: 'Ключ кэша каждой инструкции, каскадная инвалидация, порядок COPY, cache mount и кэш на CI.',
        en: 'The cache key of each instruction, cascading invalidation, COPY order, cache mounts and cache on CI.',
      },
      sources: [
        { title: 'Docker Docs — Docker build cache', url: 'https://docs.docker.com/build/cache/' },
        { title: 'Docker Docs — Cache invalidation', url: 'https://docs.docker.com/build/cache/invalidation/' },
        { title: 'Docker Docs — Optimize cache usage in builds', url: 'https://docs.docker.com/build/cache/optimize/' },
        { title: 'Docker Docs — Cache storage backends', url: 'https://docs.docker.com/build/cache/backends/' },
      ],
      quiz: [
        {
          id: 'cascade',
          kind: 'single',
          prompt: {
            ru: 'Изменился только файл `src/App.tsx`. Какие шаги выполнятся заново?\n\n```dockerfile\nFROM node:22-alpine\nWORKDIR /app\nCOPY . .\nRUN npm ci\nRUN npm run build\n```',
            en: 'Only `src/App.tsx` changed. Which steps run again?\n\n```dockerfile\nFROM node:22-alpine\nWORKDIR /app\nCOPY . .\nRUN npm ci\nRUN npm run build\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Только `RUN npm run build`', en: 'Only `RUN npm run build`' } },
            { id: 'b', text: { ru: '`COPY . .`, `RUN npm ci` и `RUN npm run build`', en: '`COPY . .`, `RUN npm ci` and `RUN npm run build`' } },
            { id: 'c', text: { ru: '`COPY . .` и `RUN npm run build`, а `npm ci` берётся из кэша', en: '`COPY . .` and `RUN npm run build`, while `npm ci` comes from the cache' } },
            { id: 'd', text: { ru: 'Все шаги, включая `FROM`', en: 'Every step, `FROM` included' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Контрольная сумма `COPY . .` изменилась, и все следующие инструкции пересобираются, даже если их текст не менялся: кэш — цепочка. Поэтому манифесты копируют и ставят зависимости до `COPY . .`.',
            en: 'The checksum of `COPY . .` changed, so every following instruction is rebuilt even though its text did not change: the cache is a chain. That is why the manifests are copied and dependencies installed before `COPY . .`.',
          },
          difficulty: 1,
        },
        {
          id: 'copy-key',
          kind: 'single',
          prompt: {
            ru: 'Разработчик выполнил `touch package.json`, не меняя содержимого. Что будет с шагом `COPY package.json package-lock.json ./`?',
            en: 'A developer ran `touch package.json` without changing its content. What happens to `COPY package.json package-lock.json ./`?',
          },
          options: [
            { id: 'a', text: { ru: 'Возьмётся из кэша: ключ строится по содержимому, а не по времени изменения', en: 'It is cached: the key is built from content, not from modification time' } },
            { id: 'b', text: { ru: 'Пересоберётся: изменилось время модификации', en: 'It is rebuilt: the modification time changed' } },
            { id: 'c', text: { ru: 'Пересоберётся, потому что `COPY` никогда не кэшируется', en: 'It is rebuilt, because `COPY` is never cached' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Для `COPY` и `ADD` сборщик считает контрольные суммы содержимого файлов; mtime в ключ не входит. Изменение хотя бы одного байта ключ меняет.',
            en: 'For `COPY` and `ADD` the builder computes checksums of file contents; mtime is not part of the key. Changing even one byte changes the key.',
          },
          difficulty: 2,
        },
        {
          id: 'apt-update',
          kind: 'single',
          prompt: {
            ru: 'Почему `apt-get update` и `apt-get install` пишут в одном `RUN`?',
            en: 'Why are `apt-get update` and `apt-get install` written in one `RUN`?',
          },
          options: [
            { id: 'a', text: { ru: 'Отдельный `RUN apt-get update` закэшируется навсегда, и изменённая установка пойдёт по устаревшему индексу', en: 'A separate `RUN apt-get update` is cached forever, and a changed install line then uses a stale index' } },
            { id: 'b', text: { ru: 'Docker запрещает больше одного `RUN` с apt', en: 'Docker forbids more than one `RUN` with apt' } },
            { id: 'c', text: { ru: 'Так команды выполняются параллельно', en: 'That way the commands run in parallel' } },
            { id: 'd', text: { ru: 'Иначе `apt-get install` не найдёт сеть', en: 'Otherwise `apt-get install` has no network' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Ключ `RUN` — строка команды. Слой `apt-get update` не меняется, пока не изменится сама строка, поэтому новая строка `install` выполнится со старым индексом и может получить 404. В одном `RUN` обновление выполняется заново каждый раз, когда меняется список пакетов.',
            en: 'The key of `RUN` is the command string. The `apt-get update` layer never changes until its own line does, so a new `install` line runs against an old index and may get a 404. In one `RUN` the update reruns whenever the package list changes.',
          },
          difficulty: 2,
        },
        {
          id: 'cache-mount',
          kind: 'multiple',
          prompt: {
            ru: 'Что верно про `RUN --mount=type=cache,target=/root/.npm npm ci`?',
            en: 'What is true about `RUN --mount=type=cache,target=/root/.npm npm ci`?',
          },
          options: [
            { id: 'a', text: { ru: 'Содержимое `/root/.npm` сохраняется между сборками на том же сборщике', en: 'The content of `/root/.npm` persists between builds on the same builder' } },
            { id: 'b', text: { ru: 'Каталог `/root/.npm` не попадает в слой образа', en: 'The `/root/.npm` directory is not saved in the image layer' } },
            { id: 'c', text: { ru: 'Шаг больше никогда не выполняется заново', en: 'The step never runs again' } },
            { id: 'd', text: { ru: 'Когда шаг всё же выполняется заново, уже скачанные пакеты берутся из каталога', en: 'When the step does rerun, already downloaded packages are taken from the directory' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Cache mount — это постоянный каталог сборщика, который монтируется на время одного `RUN` и в слой не сохраняется. Он не отменяет инвалидацию: при изменении lock-файла шаг выполнится, но быстрее, потому что пакеты уже лежат в кэше.',
            en: 'A cache mount is a persistent builder directory mounted for one `RUN` and not saved in the layer. It does not prevent invalidation: when the lockfile changes the step reruns, just faster, because the packages are already in the cache.',
          },
          difficulty: 2,
        },
        {
          id: 'ci-cache',
          kind: 'single',
          prompt: {
            ru: 'Раннер CI каждый раз стартует пустым, сборка multi-stage. Какой вариант даёт попадания в кэш и для промежуточных стадий?',
            en: 'The CI runner starts empty every time and the build is multi-stage. Which option gives cache hits for intermediate stages too?',
          },
          options: [
            { id: 'a', text: '`--cache-to type=inline`' },
            { id: 'b', text: '`--cache-to type=registry,ref=…:buildcache,mode=max` + `--cache-from type=registry,ref=…:buildcache`' },
            { id: 'c', text: '`--no-cache`' },
            { id: 'd', text: '`--pull`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Inline-кэш встраивается в итоговый образ и описывает только финальную стадию (как `mode=min`). Отдельный кэш в реестре с `mode=max` хранит слои всех стадий. `--no-cache` и `--pull` кэш не наполняют, а обходят.',
            en: 'Inline cache is embedded in the resulting image and covers only the final stage (like `mode=min`). A separate registry cache with `mode=max` stores the layers of every stage. `--no-cache` and `--pull` do not fill the cache; they bypass it.',
          },
          difficulty: 3,
        },
      ],
      tasks: [
        {
          id: 'cache-friendly-order',
          title: { ru: 'Порядок COPY, дружественный кэшу', en: 'Cache-friendly COPY order' },
          description: {
            ru: 'Перепишите Dockerfile так, чтобы правка исходников не перезапускала установку зависимостей:\n\n1. сначала `COPY` только `package.json` и `package-lock.json` (или `package*.json`);\n2. затем `RUN npm ci`;\n3. затем `COPY . .`;\n4. затем `RUN npm run build`.\n\nБаза — `node:22-alpine`, рабочий каталог — `/app`.',
            en: 'Rewrite the Dockerfile so that editing the source does not rerun the dependency install:\n\n1. first `COPY` only `package.json` and `package-lock.json` (or `package*.json`);\n2. then `RUN npm ci`;\n3. then `COPY . .`;\n4. then `RUN npm run build`.\n\nThe base is `node:22-alpine`, the working directory is `/app`.',
          },
          difficulty: 1,
          language: 'text',
          syntax: 'dockerfile',
          starter: 'FROM node:22-alpine\nWORKDIR /app\nCOPY . .\nRUN npm ci\nRUN npm run build\n',
          solution:
            'FROM node:22-alpine\nWORKDIR /app\nCOPY package.json package-lock.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n',
          tests: String.raw`
const at = (re) => source.search(re);
const manifests = /^[ \t]*COPY[ \t]+(?:--\S+[ \t]+)*(?:package\*\.json|package\.json[ \t]+package-lock\.json|package-lock\.json[ \t]+package\.json)[ \t]+\S+[ \t]*$/im;
const install = /^[ \t]*RUN[ \t]+npm[ \t]+ci\b/im;
const copyAll = /^[ \t]*COPY[ \t]+(?:--\S+[ \t]+)*\.[ \t]+\S+[ \t]*$/im;
const build = /^[ \t]*RUN[ \t]+npm[ \t]+run[ \t]+build\b/im;

test('uses node:22-alpine and /app', () => {
  expect(source).toMatch(/^[ \t]*FROM[ \t]+node:22-alpine\b/im);
  expect(source).toMatch(/^[ \t]*WORKDIR[ \t]+\/app\/?[ \t]*$/im);
});

test('copies only the manifests with the lockfile', () => {
  expect(source).toMatch(manifests);
});

test('installs dependencies right after copying the manifests', () => {
  expect(at(manifests)).toBeGreaterThan(-1);
  expect(at(install)).toBeGreaterThan(at(manifests));
});

test('copies the rest of the source after npm ci', () => {
  expect(at(install)).toBeGreaterThan(-1);
  expect(at(copyAll)).toBeGreaterThan(at(install));
});

test('builds after the source is copied', () => {
  expect(at(copyAll)).toBeGreaterThan(-1);
  expect(at(build)).toBeGreaterThan(at(copyAll));
});
`,
          hints: [
            {
              ru: 'Инструкция, чьё содержимое меняется реже, должна стоять выше: манифесты меняются реже исходников.',
              en: 'The instruction whose input changes less often goes higher: manifests change less often than source files.',
            },
          ],
        },
        {
          id: 'layer-cache-simulation',
          title: { ru: 'Симуляция кэша слоёв', en: 'Layer cache simulation' },
          description: {
            ru: 'Напишите `cacheHits(prev, next)`. Сборка — объект `{ steps: string[], files: Record<string, string> }`: строки Dockerfile и содержимое файлов контекста по путям (`"src/app.js"`). Верните массив той же длины, что `next.steps`, со значениями `"cached"` или `"rebuilt"`.\n\nШаг `i` берётся из кэша, только если:\n\n- все предыдущие шаги взяты из кэша;\n- `prev.steps[i]` существует и совпадает с `next.steps[i]` как строка;\n- для `COPY` и `ADD` — набор копируемых файлов и их содержимое в `prev.files` и `next.files` совпадают.\n\nАргументы `COPY`/`ADD`: флаги, начинающиеся с `--`, пропускаются, последний аргумент — назначение, остальные — источники. Источник `.` означает все файлы; иначе он совпадает с файлом по точному пути или с каталогом (`src` захватывает `src/app.js`).',
            en: 'Write `cacheHits(prev, next)`. A build is an object `{ steps: string[], files: Record<string, string> }`: Dockerfile lines and the content of context files by path (`"src/app.js"`). Return an array as long as `next.steps` holding `"cached"` or `"rebuilt"`.\n\nStep `i` is cached only if:\n\n- every previous step is cached;\n- `prev.steps[i]` exists and equals `next.steps[i]` as a string;\n- for `COPY` and `ADD`, the set of copied files and their content are the same in `prev.files` and `next.files`.\n\n`COPY`/`ADD` arguments: flags starting with `--` are skipped, the last argument is the destination, the rest are sources. Source `.` means every file; otherwise it matches a file by exact path or a directory (`src` covers `src/app.js`).',
          },
          difficulty: 2,
          language: 'javascript',
          starter:
            "function cacheHits(prev, next) {\n  // compares only the instruction text for now\n  return next.steps.map((step, i) => (prev.steps[i] === step ? 'cached' : 'rebuilt'));\n}\n",
          solution: String.raw`function copiedFiles(step, files) {
  const parts = step.trim().split(/\s+/);
  const op = parts[0].toUpperCase();
  if (op !== 'COPY' && op !== 'ADD') return '';
  const args = parts.slice(1).filter((part) => !part.startsWith('--'));
  const sources = args.slice(0, -1).map((src) => src.replace(/\/$/, ''));
  const matches = (name) => sources.some((src) => src === '.' || name === src || name.startsWith(src + '/'));
  const picked = Object.keys(files)
    .filter(matches)
    .sort()
    .map((name) => [name, files[name]]);
  return JSON.stringify(picked);
}

function cacheHits(prev, next) {
  let valid = true;
  return next.steps.map((step, i) => {
    valid =
      valid &&
      prev.steps[i] === step &&
      copiedFiles(step, prev.files) === copiedFiles(step, next.files);
    return valid ? 'cached' : 'rebuilt';
  });
}
`,
          tests: String.raw`
const good = [
  'FROM node:22-alpine',
  'WORKDIR /app',
  'COPY package.json package-lock.json ./',
  'RUN npm ci',
  'COPY . .',
  'RUN npm run build',
];
const files = {
  'package.json': '{"name":"app"}',
  'package-lock.json': 'lock-v1',
  'src/app.js': 'console.log(1)',
  'src/util.js': 'export {}',
};
const C = 'cached';
const R = 'rebuilt';

test('identical builds are fully cached', () => {
  expect(cacheHits({ steps: good, files }, { steps: good, files: { ...files } })).toEqual([C, C, C, C, C, C]);
});

test('a source change rebuilds from COPY . . onwards', () => {
  const next = { steps: good, files: { ...files, 'src/app.js': 'console.log(2)' } };
  expect(cacheHits({ steps: good, files }, next)).toEqual([C, C, C, C, R, R]);
});

test('a lockfile change rebuilds from the manifest COPY onwards', () => {
  const next = { steps: good, files: { ...files, 'package-lock.json': 'lock-v2' } };
  expect(cacheHits({ steps: good, files }, next)).toEqual([C, C, R, R, R, R]);
});

test('with COPY . . first, a source change reruns npm ci', () => {
  const bad = ['FROM node:22-alpine', 'WORKDIR /app', 'COPY . .', 'RUN npm ci', 'RUN npm run build'];
  const next = { steps: bad, files: { ...files, 'src/util.js': 'export const x = 1' } };
  expect(cacheHits({ steps: bad, files }, next)).toEqual([C, C, R, R, R]);
});

test('a new file is picked up by COPY . .', () => {
  const next = { steps: good, files: { ...files, 'README.md': 'hi' } };
  expect(cacheHits({ steps: good, files }, next)).toEqual([C, C, C, C, R, R]);
});

test('a changed RUN invalidates later steps even with unchanged files', () => {
  const steps = [...good];
  steps[3] = 'RUN npm ci --ignore-scripts';
  expect(cacheHits({ steps: good, files }, { steps, files })).toEqual([C, C, C, R, R, R]);
});

test('flags are skipped and directories match their files', () => {
  const steps = ['FROM node:22-alpine', 'COPY --chown=node:node src ./src', 'RUN echo done'];
  const changedReadme = { ...files, 'README.md': 'changed' };
  expect(cacheHits({ steps, files }, { steps, files: changedReadme })).toEqual([C, C, C]);
  const changedSrc = { ...files, 'src/util.js': 'changed' };
  expect(cacheHits({ steps, files }, { steps, files: changedSrc })).toEqual([C, R, R]);
});

test('extra steps in the next build are rebuilt', () => {
  const steps = [...good, 'EXPOSE 3000'];
  expect(cacheHits({ steps: good, files }, { steps, files })).toEqual([C, C, C, C, C, C, R]);
});
`,
          hints: [
            {
              ru: 'Держите флаг «цепочка ещё цела»: как только он стал ложным, все следующие шаги — `"rebuilt"`.',
              en: 'Keep a "chain still intact" flag: once it turns false, every later step is `"rebuilt"`.',
            },
            {
              ru: 'Для сравнения COPY соберите отсортированный список пар `[путь, содержимое]` для обеих сборок и сравните их строки JSON.',
              en: 'To compare a COPY, build a sorted list of `[path, content]` pairs for both builds and compare their JSON strings.',
            },
          ],
        },
      ],
    },
    {
      id: 'image-size-security',
      title: { ru: 'Размер и безопасность образа', en: 'Image size and security' },
      summary: {
        ru: 'Alpine, slim, distroless и scratch, пользователь без root, секреты в слоях, digest, сканирование и защита при запуске.',
        en: 'Alpine, slim, distroless and scratch, a non-root user, secrets in layers, digests, scanning and runtime hardening.',
      },
      sources: [
        { title: 'Docker Docs — Building best practices', url: 'https://docs.docker.com/build/building/best-practices/' },
        { title: 'Docker Docs — Build secrets', url: 'https://docs.docker.com/build/building/secrets/' },
        { title: 'Docker Docs — Dockerfile reference: USER', url: 'https://docs.docker.com/reference/dockerfile/#user' },
        { title: 'GoogleContainerTools — distroless', url: 'https://github.com/GoogleContainerTools/distroless' },
      ],
      quiz: [
        {
          id: 'whiteout',
          kind: 'single',
          prompt: {
            ru: 'Останется ли ключ в образе?\n\n```dockerfile\nCOPY id_rsa /root/.ssh/id_rsa\nRUN git clone git@example.com:org/private.git\nRUN rm /root/.ssh/id_rsa\n```',
            en: 'Does the key remain in the image?\n\n```dockerfile\nCOPY id_rsa /root/.ssh/id_rsa\nRUN git clone git@example.com:org/private.git\nRUN rm /root/.ssh/id_rsa\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Нет, `rm` удалил файл', en: 'No, `rm` deleted the file' } },
            { id: 'b', text: { ru: 'Да: слой от `COPY` хранит файл, а `rm` лишь добавляет маркер удаления в новый слой', en: 'Yes: the `COPY` layer keeps the file, and `rm` only adds a deletion marker in a new layer' } },
            { id: 'c', text: { ru: 'Только если образ собран без BuildKit', en: 'Only if the image is built without BuildKit' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Слои неизменяемы и только добавляются. В контейнере файла не видно, но любой, кто скачал образ, извлечёт его из слоя `COPY`. Нужен `RUN --mount=type=ssh` или `--mount=type=secret`, которые ничего не оставляют в слоях. BuildKit это поведение не меняет.',
            en: 'Layers are immutable and only added. The file is invisible inside the container, but anyone who pulls the image can extract it from the `COPY` layer. Use `RUN --mount=type=ssh` or `--mount=type=secret`, which leave nothing in layers. BuildKit does not change this behaviour.',
          },
          difficulty: 2,
        },
        {
          id: 'alpine-pitfalls',
          kind: 'multiple',
          prompt: {
            ru: 'Какие проблемы реально возникают при переходе с `node:22-slim` на `node:22-alpine`?',
            en: 'Which problems really occur when moving from `node:22-slim` to `node:22-alpine`?',
          },
          options: [
            { id: 'a', text: { ru: 'Нативные модули и бинарники, собранные под glibc, не запускаются на musl', en: 'Native modules and binaries built for glibc do not run on musl' } },
            { id: 'b', text: { ru: 'Отличия в поведении резолвера DNS musl', en: 'Differences in how the musl DNS resolver behaves' } },
            { id: 'c', text: { ru: 'В Alpine нет пакетного менеджера', en: 'Alpine has no package manager' } },
            { id: 'd', text: { ru: 'Alpine-образ запрещено запускать не от root', en: 'An Alpine image cannot run as a non-root user' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Alpine построен на musl, поэтому готовые сборки под glibc ломаются, а резолвер DNS и аллокатор ведут себя иначе. Пакетный менеджер в Alpine есть (`apk`), а пользователя создают через `adduser`.',
            en: 'Alpine is built on musl, so prebuilt glibc binaries break and the DNS resolver and allocator behave differently. Alpine does have a package manager (`apk`), and a user is created with `adduser`.',
          },
          difficulty: 2,
        },
        {
          id: 'distroless-debug',
          kind: 'single',
          prompt: {
            ru: 'Сервис собран на `gcr.io/distroless/nodejs22-debian12`. Почему `docker exec -it app sh` не работает?',
            en: 'A service is built on `gcr.io/distroless/nodejs22-debian12`. Why does `docker exec -it app sh` fail?',
          },
          options: [
            { id: 'a', text: { ru: 'В образе нет shell; для отладки берут вариант `:debug` или отдельный отладочный контейнер', en: 'The image has no shell; for debugging use a `:debug` variant or a separate debug container' } },
            { id: 'b', text: { ru: 'Distroless запрещает `docker exec` на уровне рантайма', en: 'Distroless forbids `docker exec` at the runtime level' } },
            { id: 'c', text: { ru: 'Контейнер запущен от root', en: 'The container runs as root' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Distroless содержит только рантайм и его библиотеки — ни `sh`, ни пакетного менеджера. `docker exec` работает, но запускать нечего. Варианты `:debug` добавляют busybox-shell, а `docker debug` или контейнер с общим PID-пространством дают инструменты снаружи.',
            en: 'Distroless contains only the runtime and its libraries: no `sh`, no package manager. `docker exec` works, there is just nothing to run. The `:debug` variants add a busybox shell, and `docker debug` or a container sharing the PID namespace bring tools from outside.',
          },
          difficulty: 1,
        },
        {
          id: 'digest-pin',
          kind: 'single',
          prompt: {
            ru: 'Зачем писать `FROM node:22-alpine@sha256:…` вместо `FROM node:22-alpine`?',
            en: 'Why write `FROM node:22-alpine@sha256:…` instead of `FROM node:22-alpine`?',
          },
          options: [
            { id: 'a', text: { ru: 'Тег переезжает на новые сборки, а digest всегда указывает на одно и то же содержимое', en: 'A tag moves to new builds, while a digest always points to the same content' } },
            { id: 'b', text: { ru: 'Digest уменьшает размер образа', en: 'A digest makes the image smaller' } },
            { id: 'c', text: { ru: 'С digest образ автоматически получает патчи безопасности', en: 'With a digest the image gets security patches automatically' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Digest — хэш манифеста, он неизменен, поэтому сборка воспроизводима. Обратная сторона: патчи сами не приходят, digest обновляют осознанно (Renovate, Dependabot). На размер это не влияет.',
            en: 'A digest is the hash of the manifest and never changes, so the build is reproducible. The flip side: patches do not arrive by themselves, the digest is updated deliberately (Renovate, Dependabot). Size is not affected.',
          },
          difficulty: 1,
        },
        {
          id: 'runtime-hardening',
          kind: 'multiple',
          prompt: {
            ru: 'Какие меры уменьшают ущерб, если злоумышленник выполнит код в контейнере?',
            en: 'Which measures reduce the damage if an attacker executes code in a container?',
          },
          options: [
            { id: 'a', text: { ru: '`USER` без root в Dockerfile', en: 'A non-root `USER` in the Dockerfile' } },
            { id: 'b', text: { ru: '`--read-only` с `tmpfs` для каталогов записи', en: '`--read-only` with a `tmpfs` for writable directories' } },
            { id: 'c', text: { ru: '`--cap-drop ALL` и `no-new-privileges`', en: '`--cap-drop ALL` and `no-new-privileges`' } },
            { id: 'd', text: { ru: 'Монтирование `/var/run/docker.sock`, чтобы контейнер мог перезапускать себя', en: 'Mounting `/var/run/docker.sock` so the container can restart itself' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Пользователь без root, файловая система только для чтения и урезанные capabilities ограничивают атакующего. Docker-сокет, наоборот, даёт полный контроль над хостом: через него можно запустить привилегированный контейнер.',
            en: 'A non-root user, a read-only filesystem and dropped capabilities limit the attacker. The Docker socket does the opposite: it gives full control of the host, since it can start a privileged container.',
          },
          difficulty: 2,
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'cleanup-where',
      kind: 'single',
      prompt: {
        ru: 'Какой вариант действительно уменьшает итоговый образ?',
        en: 'Which variant actually makes the resulting image smaller?',
      },
      options: [
        {
          id: 'a',
          text: { ru: '`RUN apt-get install -y gcc` и следом `RUN apt-get purge -y gcc`', en: '`RUN apt-get install -y gcc` followed by `RUN apt-get purge -y gcc`' },
        },
        {
          id: 'b',
          text: { ru: 'Компиляция в стадии `build` и `COPY --from=build` только бинарника в рантайм-стадию', en: 'Compiling in a `build` stage and `COPY --from=build` of only the binary into the runtime stage' },
        },
        {
          id: 'c',
          text: { ru: '`RUN rm -rf /usr/share/doc` отдельной инструкцией в конце', en: '`RUN rm -rf /usr/share/doc` as a separate last instruction' },
        },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Удаление в отдельном слое ничего не освобождает: байты остаются в предыдущем слое. Финальная стадия multi-stage сборки содержит только скопированный результат, поэтому компилятор в образ не попадает вовсе.',
        en: 'Deleting in a separate layer frees nothing: the bytes stay in the earlier layer. The final stage of a multi-stage build contains only the copied result, so the compiler never reaches the image.',
      },
      difficulty: 2,
    },
    {
      id: 'chown-layer',
      kind: 'single',
      prompt: {
        ru: 'Почему `COPY --chown=node:node . .` лучше, чем `COPY . .` и затем `RUN chown -R node:node /app`?',
        en: 'Why is `COPY --chown=node:node . .` better than `COPY . .` followed by `RUN chown -R node:node /app`?',
      },
      options: [
        { id: 'a', text: { ru: '`chown` в отдельном `RUN` создаёт слой с копией каждого изменённого файла, удваивая размер', en: '`chown` in a separate `RUN` creates a layer with a copy of every changed file, doubling the size' } },
        { id: 'b', text: { ru: '`RUN chown` не работает от root', en: '`RUN chown` does not work as root' } },
        { id: 'c', text: { ru: '`--chown` дополнительно запускает процесс от пользователя `node`', en: '`--chown` also runs the process as `node`' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Смена владельца — изменение метаданных файла, и overlay-слой хранит файл целиком заново. `--chown` выставляет владельца сразу при копировании, без второго слоя. Пользователя процесса задаёт только `USER`.',
        en: 'Changing the owner is a metadata change, and an overlay layer stores the whole file again. `--chown` sets the owner while copying, with no second layer. Only `USER` sets the user of the process.',
      },
      difficulty: 2,
    },
    {
      id: 'deps-stage-cache',
      kind: 'multiple',
      prompt: {
        ru: 'Dockerfile: стадия `deps` (`COPY package*.json` + `RUN npm ci`), стадия `build` `FROM deps` (`COPY . .` + `RUN npm run build`), рантайм копирует `dist`. Изменился только `src/index.ts`. Что верно?',
        en: 'Dockerfile: a `deps` stage (`COPY package*.json` + `RUN npm ci`), a `build` stage `FROM deps` (`COPY . .` + `RUN npm run build`), the runtime copies `dist`. Only `src/index.ts` changed. What is true?',
      },
      options: [
        { id: 'a', text: { ru: 'Стадия `deps` берётся из кэша целиком', en: 'The `deps` stage comes from the cache entirely' } },
        { id: 'b', text: { ru: '`COPY . .` и `npm run build` в стадии `build` выполняются заново', en: '`COPY . .` and `npm run build` in the `build` stage rerun' } },
        { id: 'c', text: { ru: 'Слой `COPY --from=build` в рантайме пересобирается, если содержимое `dist` изменилось', en: 'The `COPY --from=build` layer in the runtime is rebuilt if the content of `dist` changed' } },
        { id: 'd', text: { ru: '`npm ci` выполняется заново, потому что стадия `build` пересобирается', en: '`npm ci` reruns because the `build` stage is rebuilt' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Инвалидация распространяется вниз по цепочке, а не вверх: `deps` от исходников не зависит. `build` пересобирается с `COPY . .`, а рантайм-слой `COPY --from` зависит от содержимого скопированных файлов. `npm ci` лежит в родительской стадии и остаётся в кэше.',
        en: 'Invalidation travels down the chain, never up: `deps` does not depend on the source. `build` is rebuilt from `COPY . .`, and the runtime `COPY --from` layer depends on the content of the copied files. `npm ci` lives in the parent stage and stays cached.',
      },
      difficulty: 3,
    },
    {
      id: 'scratch-needs',
      kind: 'multiple',
      prompt: {
        ru: 'Go-сервис собран с `CGO_ENABLED=0` и копируется в `FROM scratch`. Что придётся добавить самостоятельно, если сервис ходит по HTTPS и работает с часовыми поясами?',
        en: 'A Go service is built with `CGO_ENABLED=0` and copied into `FROM scratch`. What must you add yourself if the service calls HTTPS endpoints and works with time zones?',
      },
      options: [
        { id: 'a', text: { ru: 'CA-сертификаты (`/etc/ssl/certs/ca-certificates.crt`)', en: 'CA certificates (`/etc/ssl/certs/ca-certificates.crt`)' } },
        { id: 'b', text: { ru: 'Базу часовых поясов (`/usr/share/zoneinfo`)', en: 'The time zone database (`/usr/share/zoneinfo`)' } },
        { id: 'c', text: 'glibc' },
        { id: 'd', text: { ru: 'Shell для запуска `CMD`', en: 'A shell to run `CMD`' } },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: '`scratch` пуст: сертификаты и zoneinfo копируют из стадии сборки через `COPY --from`. Статический бинарник не нуждается в glibc, а `CMD` в exec-форме запускается без shell.',
        en: '`scratch` is empty: certificates and zoneinfo are copied from the build stage with `COPY --from`. A static binary does not need glibc, and an exec-form `CMD` runs without a shell.',
      },
      difficulty: 3,
    },
  ],
  tasks: [
    {
      id: 'multi-stage-non-root',
      title: { ru: 'Multi-stage образ без root', en: 'Multi-stage image without root' },
      description: {
        ru: 'Сервис на Node.js собирается `npm run build` в каталог `dist` и запускается `node dist/server.js`. Напишите Dockerfile:\n\n1. первая стадия `FROM node:22-alpine AS build`: `npm ci` и `npm run build`;\n2. финальная стадия на `node:22-alpine`: только продакшен-зависимости (`npm ci --omit=dev`), `dist` копируется из стадии `build` через `COPY --from=build`, в финальной стадии нет `npm run build`;\n3. в финальной стадии `USER` — не root (например, встроенный `node`), и он стоит до `CMD`;\n4. `CMD` в exec-форме (`CMD ["node", "dist/server.js"]`).',
        en: 'A Node.js service is built with `npm run build` into `dist` and started with `node dist/server.js`. Write a Dockerfile:\n\n1. the first stage is `FROM node:22-alpine AS build`: `npm ci` and `npm run build`;\n2. the final stage on `node:22-alpine`: production dependencies only (`npm ci --omit=dev`), `dist` copied from the `build` stage with `COPY --from=build`, and no `npm run build` in the final stage;\n3. the final stage has a non-root `USER` (for example the built-in `node`) placed before `CMD`;\n4. `CMD` in exec form (`CMD ["node", "dist/server.js"]`).',
      },
      difficulty: 2,
      language: 'text',
      syntax: 'dockerfile',
      starter:
        'FROM node:22-alpine\nWORKDIR /app\nCOPY . .\nRUN npm ci\nRUN npm run build\nEXPOSE 3000\nCMD node dist/server.js\n',
      solution:
        'FROM node:22-alpine AS build\nWORKDIR /app\nCOPY package.json package-lock.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM node:22-alpine\nENV NODE_ENV=production\nWORKDIR /app\nCOPY package.json package-lock.json ./\nRUN npm ci --omit=dev\nCOPY --from=build /app/dist ./dist\nUSER node\nEXPOSE 3000\nCMD ["node", "dist/server.js"]\n',
      tests: String.raw`
const stages = source.split(/^[ \t]*FROM[ \t]+/im).slice(1);
const first = stages[0] || '';
const final = stages.length > 1 ? stages[stages.length - 1] : '';

test('has at least two stages', () => {
  expect(stages.length).toBeGreaterThanOrEqual(2);
});

test('the first stage is node:22-alpine named build', () => {
  expect(first).toMatch(/^node:22-alpine\S*[ \t]+AS[ \t]+build[ \t]*$/im);
});

test('the build stage installs and builds', () => {
  expect(first).toMatch(/^[ \t]*RUN[ \t]+npm[ \t]+ci\b/im);
  expect(first).toMatch(/^[ \t]*RUN[ \t]+.*npm[ \t]+run[ \t]+build\b/im);
});

test('the final stage runs on node:22-alpine', () => {
  expect(final).toMatch(/^node:22-alpine\b/i);
});

test('the final stage installs production dependencies only and does not build', () => {
  expect(final).toMatch(/npm[ \t]+ci\b[^\n]*--omit=dev/i);
  expect(final).not.toMatch(/npm\s+run\s+build/i);
});

test('the final stage copies dist from the build stage', () => {
  expect(final).toMatch(/^[ \t]*COPY\b[^\n]*--from=build\b[^\n]*dist/im);
});

test('the final stage switches to a non-root user before CMD', () => {
  const user = final.match(/^[ \t]*USER[ \t]+(\S+)/im);
  expect(user).not.toBeNull();
  expect(['root', '0', '0:0', 'root:root']).not.toContain(user[1]);
  expect(final.search(/^[ \t]*USER[ \t]+/im)).toBeLessThan(final.search(/^[ \t]*CMD\b/im));
});

test('CMD uses exec form', () => {
  expect(final).toMatch(/^[ \t]*CMD[ \t]+\[\s*"node"\s*,\s*"dist\/server\.js"\s*\]/im);
});
`,
      hints: [
        {
          ru: 'В финальной стадии повторите копирование манифестов, но установите зависимости с `--omit=dev`.',
          en: 'In the final stage copy the manifests again, but install dependencies with `--omit=dev`.',
        },
        {
          ru: 'В образах `node` уже есть пользователь `node` (UID 1000) — достаточно `USER node`.',
          en: 'The `node` images already contain the `node` user (UID 1000), so `USER node` is enough.',
        },
      ],
    },
  ],
};
