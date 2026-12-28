import type { SectionDef } from '../../../types';

const fnv1a = `function fnv1a(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}
`;

export const cachingPerformance: SectionDef = {
  id: 'caching-performance',
  title: { ru: 'Кэширование и скорость сборки', en: 'Caching and build performance' },
  summary: {
    ru: 'Долгосрочное кэширование через contenthash, персистентный кэш сборки, скорость сборки и анализ бандла.',
    en: 'Long-term caching with contenthash, the persistent build cache, build speed and bundle analysis.',
  },
  articles: [
    {
      id: 'long-term-caching',
      title: { ru: 'Долгосрочное кэширование', en: 'Long-term caching' },
      summary: {
        ru: 'Хеши содержимого, заголовки Cache-Control, детерминированные id модулей, runtime-чанк и правила выкладки.',
        en: 'Content hashes, Cache-Control headers, deterministic module ids, the runtime chunk and deploy rules.',
      },
      sources: [
        { title: 'webpack — Caching', url: 'https://webpack.js.org/guides/caching/' },
        { title: 'webpack — optimization.moduleIds', url: 'https://webpack.js.org/configuration/optimization/#optimizationmoduleids' },
        { title: 'webpack — optimization.realContentHash', url: 'https://webpack.js.org/configuration/optimization/#optimizationrealcontenthash' },
        { title: 'Rspack — Optimization', url: 'https://rspack.rs/config/optimization' },
      ],
      quiz: [
        {
          id: 'cache-headers',
          kind: 'single',
          prompt: {
            ru: 'Какие заголовки кэширования правильны для `index.html` и `main.3f9a1c2e.js`?',
            en: 'Which caching headers are right for `index.html` and `main.3f9a1c2e.js`?',
          },
          options: [
            { id: 'a', text: { ru: 'HTML — `no-cache`, хешированный JS — `max-age=31536000, immutable`', en: 'HTML: `no-cache`; hashed JS: `max-age=31536000, immutable`' } },
            { id: 'b', text: { ru: 'Оба — `max-age=31536000`', en: 'Both: `max-age=31536000`' } },
            { id: 'c', text: { ru: 'Оба — `no-store`', en: 'Both: `no-store`' } },
            { id: 'd', text: { ru: 'HTML — `immutable`, JS — `no-cache`', en: 'HTML: `immutable`; JS: `no-cache`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Имя хешированного файла меняется вместе с содержимым, поэтому его можно кэшировать навсегда. HTML с тем же URL должен проверяться каждый раз, иначе пользователь не узнает новые имена файлов.',
            en: 'A hashed file name changes with its content, so it can be cached forever. The HTML keeps the same URL and must be revalidated every time, or users never learn the new file names.',
          },
          difficulty: 1,
        },
        {
          id: 'runtime-chunk-why',
          kind: 'single',
          prompt: {
            ru: 'Изменили один асинхронный чанк, а хеш entry-чанка `main` тоже поменялся. Что поможет?',
            en: 'One async chunk changed, and the hash of the `main` entry chunk changed too. What helps?',
          },
          options: [
            { id: 'a', text: '`optimization.runtimeChunk: "single"`' },
            { id: 'b', text: '`output.clean: true`' },
            { id: 'c', text: '`mode: "development"`' },
            { id: 'd', text: '`resolve.symlinks: false`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В рантайме лежит таблица имён файлов асинхронных чанков. Пока рантайм внутри `main`, любое изменение асинхронного чанка меняет `main`. Отдельный runtime-чанк забирает это изменение на себя.',
            en: 'The runtime holds the file name map of async chunks. While the runtime is inside `main`, any async chunk change changes `main`. A separate runtime chunk absorbs the change.',
          },
          difficulty: 2,
        },
        {
          id: 'deterministic-ids',
          kind: 'single',
          prompt: {
            ru: 'Что делает `optimization.moduleIds: "deterministic"`?',
            en: 'What does `optimization.moduleIds: "deterministic"` do?',
          },
          options: [
            { id: 'a', text: { ru: 'Выводит короткий числовой id из хеша пути модуля, поэтому id не зависит от порядка обхода', en: 'Derives a short numeric id from a hash of the module path, so the id does not depend on traversal order' } },
            { id: 'b', text: { ru: 'Нумерует модули по порядку обхода', en: 'Numbers modules in traversal order' } },
            { id: 'c', text: { ru: 'Использует полный путь как id', en: 'Uses the full path as the id' } },
            { id: 'd', text: { ru: 'Генерирует случайные id при каждой сборке', en: 'Generates random ids on every build' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Последовательные номера (как в webpack 4 по умолчанию) сдвигаются от любого нового импорта. Полный путь — это `"named"`, режим разработки.',
            en: 'Sequential numbers (the webpack 4 default) shift with any new import. The full path is `"named"`, the development mode.',
          },
          difficulty: 1,
        },
        {
          id: 'css-js-hash',
          kind: 'single',
          prompt: {
            ru: 'У чанка есть JS и извлечённый CSS с `[contenthash]`. Поменяли только стили. Что изменится?',
            en: 'A chunk has JS and extracted CSS with `[contenthash]`. Only styles changed. What changes?',
          },
          options: [
            { id: 'a', text: { ru: 'Только имя CSS-файла', en: 'Only the CSS file name' } },
            { id: 'b', text: { ru: 'Имена обоих файлов', en: 'Both file names' } },
            { id: 'c', text: { ru: 'Только имя JS-файла', en: 'Only the JS file name' } },
            { id: 'd', text: { ru: 'Ничего', en: 'Nothing' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`[contenthash]` считается для каждого ассета по его содержимому. JS-модуль CSS-файла после извлечения почти пуст и не меняется, поэтому хеш JS остаётся прежним.',
            en: '`[contenthash]` is computed per asset from its content. After extraction the JS module of a CSS file is nearly empty and does not change, so the JS hash stays.',
          },
          difficulty: 2,
        },
        {
          id: 'keep-old-assets',
          kind: 'single',
          prompt: {
            ru: 'После выкладки часть пользователей видит `ChunkLoadError`. Сервер очищает папку ассетов при каждой выкладке. В чём причина?',
            en: 'After a deploy some users get `ChunkLoadError`. The server wipes the asset folder on every deploy. What is the cause?',
          },
          options: [
            { id: 'a', text: { ru: 'Открытые вкладки со старым рантаймом запрашивают старые чанки, которых больше нет', en: 'Open tabs with the old runtime request old chunks that no longer exist' } },
            { id: 'b', text: { ru: 'Браузер не поддерживает `immutable`', en: 'The browser does not support `immutable`' } },
            { id: 'c', text: { ru: 'Хеши слишком короткие', en: 'The hashes are too short' } },
            { id: 'd', text: { ru: 'Не включён `realContentHash`', en: '`realContentHash` is off' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Страница, загруженная до выкладки, знает только старые имена файлов. Старые ассеты нужно хранить хотя бы один релиз или перехватывать ошибку и перезагружать страницу.',
            en: 'A page loaded before the deploy knows only the old file names. Keep old assets for at least one release, or catch the error and reload the page.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'stable-chunk-hashes',
          title: { ru: 'Стабильные хеши чанков', en: 'Stable chunk hashes' },
          description: {
            ru: 'Функция `fnv1a(text)` уже дана. Напишите `hashChunks(chunks, { runtimeChunk = false } = {})`. `chunks` — `{ [name]: { entry?: boolean, modules: { [path]: source } } }`.\n\n1. Id модуля — `fnv1a(path).slice(0, 4)`: зависит только от пути.\n2. Тело чанка — его модули, отсортированные по id (при равенстве — по пути), каждый как `id + ":" + source`, через `"\\n"`.\n3. Хеш неentry-чанка — `fnv1a(тело)`.\n4. Манифест — имена неentry-чанков по алфавиту, каждое как `name + "=" + hash`, через `","`.\n5. Без `runtimeChunk` хеш entry-чанка — `fnv1a(тело + "\\n" + манифест)` (рантайм внутри). С `runtimeChunk` хеш entry-чанка — `fnv1a(тело)`, а в результат добавляется `runtime: fnv1a(манифест)`.\n\nВерните `{ [name]: hash }`.',
            en: 'The `fnv1a(text)` function is given. Write `hashChunks(chunks, { runtimeChunk = false } = {})`. `chunks` is `{ [name]: { entry?: boolean, modules: { [path]: source } } }`.\n\n1. A module id is `fnv1a(path).slice(0, 4)`: it depends only on the path.\n2. A chunk body is its modules sorted by id (ties by path), each as `id + ":" + source`, joined with `"\\n"`.\n3. A non-entry chunk hash is `fnv1a(body)`.\n4. The manifest is the non-entry chunk names in alphabetical order, each as `name + "=" + hash`, joined with `","`.\n5. Without `runtimeChunk` an entry chunk hash is `fnv1a(body + "\\n" + manifest)` (the runtime is inside). With `runtimeChunk` an entry chunk hash is `fnv1a(body)`, and the result gets `runtime: fnv1a(manifest)`.\n\nReturn `{ [name]: hash }`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: `${fnv1a}
function hashChunks(chunks, { runtimeChunk = false } = {}) {
  let nextId = 0;
  const result = {};
  for (const [name, chunk] of Object.entries(chunks)) {
    const body = Object.values(chunk.modules).map((source) => nextId++ + ':' + source).join('\\n');
    result[name] = fnv1a(body);
  }
  return result;
}
`,
          solution: `${fnv1a}
function hashChunks(chunks, { runtimeChunk = false } = {}) {
  const moduleId = (path) => fnv1a(path).slice(0, 4);
  const body = (chunk) =>
    Object.entries(chunk.modules)
      .map(([path, source]) => ({ id: moduleId(path), path, source }))
      .sort((a, b) => (a.id === b.id ? (a.path < b.path ? -1 : 1) : a.id < b.id ? -1 : 1))
      .map((mod) => mod.id + ':' + mod.source)
      .join('\\n');
  const result = {};
  const asyncNames = Object.keys(chunks).filter((name) => !chunks[name].entry).sort();
  for (const name of asyncNames) result[name] = fnv1a(body(chunks[name]));
  const manifest = asyncNames.map((name) => name + '=' + result[name]).join(',');
  for (const [name, chunk] of Object.entries(chunks)) {
    if (!chunk.entry) continue;
    result[name] = runtimeChunk ? fnv1a(body(chunk)) : fnv1a(body(chunk) + '\\n' + manifest);
  }
  if (runtimeChunk) result.runtime = fnv1a(manifest);
  return result;
}
`,
          tests: `
const base = () => ({
  main: { entry: true, modules: { './src/index.js': 'render()', './src/app.js': 'app()' } },
  vendors: { modules: { 'react': 'React', 'react-dom': 'ReactDOM' } },
  settings: { modules: { './src/settings.js': 'settings()' } },
});

test('exact hash of a single async chunk', () => {
  const id = fnv1a('./a.js').slice(0, 4);
  expect(hashChunks({ a: { modules: { './a.js': 'A' } } })).toEqual({ a: fnv1a(id + ':A') });
});

test('module order inside a chunk does not matter', () => {
  const reordered = base();
  reordered.vendors.modules = { 'react-dom': 'ReactDOM', 'react': 'React' };
  expect(hashChunks(reordered).vendors).toBe(hashChunks(base()).vendors);
});

test('adding a module elsewhere keeps the vendor hash', () => {
  const changed = base();
  changed.main.modules['./src/new-feature.js'] = 'feature()';
  const before = hashChunks(base());
  const after = hashChunks(changed);
  expect(after.vendors).toBe(before.vendors);
  expect(after.settings).toBe(before.settings);
  expect(after.main).not.toBe(before.main);
});

test('without a runtime chunk, an async change invalidates the entry', () => {
  const changed = base();
  changed.settings.modules['./src/settings.js'] = 'settingsV2()';
  const before = hashChunks(base());
  const after = hashChunks(changed);
  expect(after.settings).not.toBe(before.settings);
  expect(after.main).not.toBe(before.main);
  expect(after.vendors).toBe(before.vendors);
});

test('with a runtime chunk, only runtime and the changed chunk move', () => {
  const changed = base();
  changed.settings.modules['./src/settings.js'] = 'settingsV2()';
  const before = hashChunks(base(), { runtimeChunk: true });
  const after = hashChunks(changed, { runtimeChunk: true });
  expect(Object.keys(after).sort()).toEqual(['main', 'runtime', 'settings', 'vendors']);
  expect(after.main).toBe(before.main);
  expect(after.runtime).not.toBe(before.runtime);
  expect(after.settings).not.toBe(before.settings);
});
`,
          hints: [
            {
              ru: 'Сначала посчитайте хеши неentry-чанков, затем соберите манифест и только потом — хеши entry-чанков: они зависят от манифеста.',
              en: 'Compute the non-entry chunk hashes first, then build the manifest, and only then the entry chunk hashes: they depend on the manifest.',
            },
          ],
        },
      ],
    },
    {
      id: 'persistent-cache',
      title: { ru: 'Персистентный кэш и скорость сборки', en: 'Persistent cache and build speed' },
      summary: {
        ru: 'Кэш в памяти и на диске, инвалидация через снимки, buildDependencies и version, кэш в CI и другие способы ускорить сборку.',
        en: 'Memory and disk caches, invalidation via snapshots, buildDependencies and version, caching in CI and other ways to speed builds up.',
      },
      sources: [
        { title: 'webpack — Cache', url: 'https://webpack.js.org/configuration/cache/' },
        { title: 'webpack — Build Performance', url: 'https://webpack.js.org/guides/build-performance/' },
        { title: 'Rspack — Cache', url: 'https://rspack.rs/config/cache' },
        { title: 'Rspack — Lazy compilation', url: 'https://rspack.rs/guide/advanced/lazy-compilation' },
        { title: 'Rspack — Migrating from Rspack 1.x', url: 'https://rspack.rs/guide/migration/rspack_1.x' },
      ],
      quiz: [
        {
          id: 'two-caches',
          kind: 'single',
          prompt: {
            ru: 'Чем кэш сборки отличается от долгосрочного кэширования?',
            en: 'How does the build cache differ from long-term caching?',
          },
          options: [
            { id: 'a', text: { ru: 'Кэш сборки хранит промежуточные результаты компиляции для разработчиков и CI; долгосрочное кэширование — это хеши в именах файлов для браузеров', en: 'The build cache stores intermediate compilation results for developers and CI; long-term caching is hashes in file names for browsers' } },
            { id: 'b', text: { ru: 'Это одно и то же', en: 'They are the same' } },
            { id: 'c', text: { ru: 'Кэш сборки хранится в браузере', en: 'The build cache lives in the browser' } },
            { id: 'd', text: { ru: 'Долгосрочное кэширование ускоряет сборку', en: 'Long-term caching speeds up the build' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Это два независимых механизма с разными потребителями: один ускоряет повторную сборку, другой — повторный визит пользователя.',
            en: 'They are independent mechanisms with different consumers: one speeds up the next build, the other the next user visit.',
          },
          difficulty: 1,
        },
        {
          id: 'rspack2-cache-option',
          kind: 'single',
          prompt: {
            ru: 'Как включить персистентный кэш в Rspack 2?',
            en: 'How do you enable the persistent cache in Rspack 2?',
          },
          options: [
            { id: 'a', text: '`cache: { type: "persistent" }`' },
            { id: 'b', text: '`experiments: { cache: { type: "persistent" } }`' },
            { id: 'c', text: '`cache: { type: "filesystem" }`' },
            { id: 'd', text: '`persistentCache: true`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В Rspack 2 опция переехала из `experiments.cache` на верхний уровень `cache`. `type: "filesystem"` — синтаксис webpack 5.',
            en: 'In Rspack 2 the option moved from `experiments.cache` to the top-level `cache`. `type: "filesystem"` is webpack 5 syntax.',
          },
          difficulty: 2,
        },
        {
          id: 'env-in-config',
          kind: 'single',
          prompt: {
            ru: 'Конфиг передаёт `process.env.API_URL` в `DefinePlugin`. Включён персистентный кэш. После смены `API_URL` в бандле осталось старое значение. Как исправить?',
            en: 'The config passes `process.env.API_URL` to `DefinePlugin`. The persistent cache is on. After changing `API_URL`, the bundle still has the old value. How do you fix it?',
          },
          options: [
            { id: 'a', text: { ru: 'Включить значение в `cache.version` (или `cache.name`), чтобы его смена сбрасывала кэш', en: 'Include the value in `cache.version` (or `cache.name`) so changing it discards the cache' } },
            { id: 'b', text: { ru: 'Добавить `.env` в `resolve.extensions`', en: 'Add `.env` to `resolve.extensions`' } },
            { id: 'c', text: { ru: 'Отключить минификацию', en: 'Disable minification' } },
            { id: 'd', text: { ru: 'Перезапустить компьютер', en: 'Restart the computer' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Бандлер видит изменения файлов, но не переменных окружения. `version` — способ сообщить ему о внешних входных данных.',
            en: 'The bundler sees file changes, not environment variables. `version` is how you tell it about external inputs.',
          },
          difficulty: 2,
        },
        {
          id: 'managed-paths',
          kind: 'single',
          prompt: {
            ru: 'Разработчик вручную поправил файл в `node_modules/lib`, но сборка с персистентным кэшем не видит изменения. Почему?',
            en: 'A developer edited a file in `node_modules/lib` by hand, but the build with a persistent cache does not see the change. Why?',
          },
          options: [
            { id: 'a', text: { ru: 'Пакеты в managed paths проверяются по версии в `package.json`, а не по содержимому каждого файла', en: 'Packages in managed paths are validated by the version in `package.json`, not by every file\'s content' } },
            { id: 'b', text: { ru: 'Бандлер никогда не читает `node_modules`', en: 'The bundler never reads `node_modules`' } },
            { id: 'c', text: { ru: 'Кэш хранится в браузере', en: 'The cache is stored in the browser' } },
            { id: 'd', text: { ru: 'Файлы в `node_modules` всегда только для чтения', en: 'Files in `node_modules` are always read-only' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Это осознанный компромисс ради скорости: проверять тысячи файлов зависимостей дорого. После ручного патча очищают кэш или используют `patch-package`, меняющий содержимое воспроизводимо.',
            en: 'It is a deliberate speed trade-off: checking thousands of dependency files is expensive. After a manual patch, clear the cache or use a patch tool that changes the content reproducibly.',
          },
          difficulty: 2,
        },
        {
          id: 'lazy-compilation',
          kind: 'single',
          prompt: {
            ru: 'Что делает ленивая компиляция (`lazyCompilation`) в dev-сервере?',
            en: 'What does lazy compilation (`lazyCompilation`) do in the dev server?',
          },
          options: [
            { id: 'a', text: { ru: 'Компилирует асинхронные чанки и точки входа, только когда браузер их запрашивает', en: 'Compiles async chunks and entries only when the browser requests them' } },
            { id: 'b', text: { ru: 'Откладывает минификацию до выкладки', en: 'Postpones minification until deploy' } },
            { id: 'c', text: { ru: 'Загружает модули в браузере лениво без бандлинга', en: 'Loads modules lazily in the browser without bundling' } },
            { id: 'd', text: { ru: 'Отключает HMR', en: 'Disables HMR' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В большом приложении разработчик открывает пару страниц; остальные чанки не нужно компилировать на старте. Код всё равно бандлится, просто по требованию.',
            en: 'In a big app a developer opens a couple of pages; other chunks need not be compiled at startup. Code is still bundled, just on demand.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'cached-build',
          title: { ru: 'Сборка с персистентным кэшем', en: 'A build with a persistent cache' },
          description: {
            ru: 'Напишите `runCachedBuild(files, cache, options, transform)`.\n\n- `files` — `{ [path]: source }`;\n- `cache` — обычный объект, который сохраняется между вызовами (первый раз — `{}`); функция читает и меняет его;\n- `options` — `{ version, buildDependencies }`, где `buildDependencies` — `{ [path]: content }` (например, содержимое конфига);\n- `transform(source, path)` — дорогой лоадер.\n\nПравила:\n\n1. Мета-ключ — `JSON.stringify([version, записи buildDependencies, отсортированные по пути])`. Если `cache.meta` с ним не совпадает, очистите записи и сохраните новый ключ.\n2. Для каждого файла (в порядке сортировки путей): если в `cache.entries[path]` лежит тот же `source`, переиспользуйте сохранённый результат; иначе вызовите `transform`, сохраните `{ source, output }` и добавьте путь в `rebuilt`.\n3. Удалите из кэша записи файлов, которых больше нет.\n\nВерните `{ outputs: { [path]: output }, rebuilt: string[] }`.',
            en: 'Write `runCachedBuild(files, cache, options, transform)`.\n\n- `files` is `{ [path]: source }`;\n- `cache` is a plain object kept between calls (`{}` the first time); the function reads and changes it;\n- `options` is `{ version, buildDependencies }`, where `buildDependencies` is `{ [path]: content }` (for example the config content);\n- `transform(source, path)` is an expensive loader.\n\nRules:\n\n1. The meta key is `JSON.stringify([version, buildDependencies entries sorted by path])`. If `cache.meta` differs, clear the entries and store the new key.\n2. For each file (in sorted path order): if `cache.entries[path]` holds the same `source`, reuse the stored output; otherwise call `transform`, store `{ source, output }` and add the path to `rebuilt`.\n3. Remove cache entries of files that no longer exist.\n\nReturn `{ outputs: { [path]: output }, rebuilt: string[] }`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: `function runCachedBuild(files, cache, options, transform) {
  const outputs = {};
  const rebuilt = [];
  for (const path of Object.keys(files).sort()) {
    outputs[path] = transform(files[path], path);
    rebuilt.push(path);
  }
  return { outputs, rebuilt };
}
`,
          solution: `function runCachedBuild(files, cache, options, transform) {
  const deps = Object.entries(options.buildDependencies || {}).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  const meta = JSON.stringify([options.version, deps]);
  if (cache.meta !== meta) {
    cache.meta = meta;
    cache.entries = {};
  }
  const outputs = {};
  const rebuilt = [];
  for (const path of Object.keys(files).sort()) {
    const source = files[path];
    const entry = cache.entries[path];
    if (entry && entry.source === source) {
      outputs[path] = entry.output;
      continue;
    }
    const output = transform(source, path);
    cache.entries[path] = { source, output };
    outputs[path] = output;
    rebuilt.push(path);
  }
  for (const path of Object.keys(cache.entries)) {
    if (!(path in files)) delete cache.entries[path];
  }
  return { outputs, rebuilt };
}
`,
          tests: `
const options = { version: '1', buildDependencies: { 'rspack.config.mjs': 'export default {}' } };
const upper = (source) => source.toUpperCase();

test('the first build transforms everything', () => {
  const cache = {};
  const result = runCachedBuild({ 'b.js': 'b', 'a.js': 'a' }, cache, options, upper);
  expect(result).toEqual({ outputs: { 'a.js': 'A', 'b.js': 'B' }, rebuilt: ['a.js', 'b.js'] });
});

test('a warm build transforms nothing', () => {
  const cache = {};
  runCachedBuild({ 'a.js': 'a', 'b.js': 'b' }, cache, options, upper);
  const transform = fn(upper);
  const result = runCachedBuild({ 'a.js': 'a', 'b.js': 'b' }, cache, options, transform);
  expect(result.rebuilt).toEqual([]);
  expect(transform).toHaveBeenCalledTimes(0);
  expect(result.outputs).toEqual({ 'a.js': 'A', 'b.js': 'B' });
});

test('only changed files are rebuilt', () => {
  const cache = {};
  runCachedBuild({ 'a.js': 'a', 'b.js': 'b' }, cache, options, upper);
  const result = runCachedBuild({ 'a.js': 'a', 'b.js': 'b2', 'c.js': 'c' }, cache, options, upper);
  expect(result.rebuilt).toEqual(['b.js', 'c.js']);
  expect(result.outputs).toEqual({ 'a.js': 'A', 'b.js': 'B2', 'c.js': 'C' });
});

test('a config change discards the whole cache', () => {
  const cache = {};
  runCachedBuild({ 'a.js': 'a' }, cache, options, upper);
  const changed = { version: '1', buildDependencies: { 'rspack.config.mjs': 'export default { mode: "production" }' } };
  expect(runCachedBuild({ 'a.js': 'a' }, cache, changed, upper).rebuilt).toEqual(['a.js']);
});

test('a version change discards the whole cache', () => {
  const cache = {};
  runCachedBuild({ 'a.js': 'a' }, cache, options, upper);
  expect(runCachedBuild({ 'a.js': 'a' }, cache, { ...options, version: '2' }, upper).rebuilt).toEqual(['a.js']);
});

test('build dependency order does not matter', () => {
  const cache = {};
  runCachedBuild({ 'a.js': 'a' }, cache, { version: '1', buildDependencies: { x: '1', y: '2' } }, upper);
  expect(runCachedBuild({ 'a.js': 'a' }, cache, { version: '1', buildDependencies: { y: '2', x: '1' } }, upper).rebuilt).toEqual([]);
});

test('deleted files leave the cache', () => {
  const cache = {};
  runCachedBuild({ 'a.js': 'a', 'old.js': 'o' }, cache, options, upper);
  runCachedBuild({ 'a.js': 'a' }, cache, options, upper);
  expect(Object.keys(cache.entries)).toEqual(['a.js']);
});
`,
          hints: [
            {
              ru: 'Сравнивайте мета-ключ до цикла по файлам; при несовпадении просто замените `cache.entries` пустым объектом.',
              en: 'Compare the meta key before the file loop; on mismatch simply replace `cache.entries` with an empty object.',
            },
          ],
        },
      ],
    },
    {
      id: 'bundle-analysis',
      title: { ru: 'Анализ бандла', en: 'Bundle analysis' },
      summary: {
        ru: 'Stat, parsed и gzip-размеры, Rsdoctor и другие анализаторы, дубликаты пакетов, бюджеты производительности в CI.',
        en: 'Stat, parsed and gzip sizes, Rsdoctor and other analyzers, duplicate packages, performance budgets in CI.',
      },
      sources: [
        { title: 'webpack — Bundle Analysis', url: 'https://webpack.js.org/guides/code-splitting/#bundle-analysis' },
        { title: 'webpack — Performance', url: 'https://webpack.js.org/configuration/performance/' },
        { title: 'Rsdoctor', url: 'https://rsdoctor.rs/' },
        { title: 'Rspack — Migrating from Rspack 1.x', url: 'https://rspack.rs/guide/migration/rspack_1.x' },
      ],
      quiz: [
        {
          id: 'which-size',
          kind: 'single',
          prompt: {
            ru: 'Какой размер лучше всего отражает стоимость разбора и выполнения JavaScript на телефоне?',
            en: 'Which size best reflects the cost of parsing and executing JavaScript on a phone?',
          },
          options: [
            { id: 'a', text: { ru: 'Parsed — размер минифицированного файла', en: 'Parsed: the size of the minified file' } },
            { id: 'b', text: { ru: 'Gzip', en: 'Gzip' } },
            { id: 'c', text: { ru: 'Stat — размер исходников', en: 'Stat: the source size' } },
            { id: 'd', text: { ru: 'Размер source map', en: 'The source map size' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Сжатие влияет только на сеть: браузер распаковывает файл и разбирает полный минифицированный код. Stat-размер — до минификации, его браузер не видит.',
            en: 'Compression affects only the network: the browser decompresses the file and parses the full minified code. Stat size is before minification; the browser never sees it.',
          },
          difficulty: 1,
        },
        {
          id: 'duplicates-cause',
          kind: 'single',
          prompt: {
            ru: 'Анализатор показывает `node_modules/lodash` и `node_modules/chart-lib/node_modules/lodash`. Что это значит?',
            en: 'The analyzer shows `node_modules/lodash` and `node_modules/chart-lib/node_modules/lodash`. What does it mean?',
          },
          options: [
            { id: 'a', text: { ru: 'Две версии lodash: диапазон `chart-lib` не пересекается с диапазоном приложения, и пакетный менеджер поставил вложенную копию', en: 'Two lodash versions: `chart-lib`\'s range does not overlap the app\'s, so the package manager installed a nested copy' } },
            { id: 'b', text: { ru: 'Бандлер ошибся в разрешении путей', en: 'The bundler resolved paths wrongly' } },
            { id: 'c', text: { ru: 'Это source map', en: 'It is a source map' } },
            { id: 'd', text: { ru: 'Lodash всегда включается дважды', en: 'Lodash is always included twice' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Резолвер честно берёт ближайший `node_modules`, а пакетный менеджер кладёт туда несовместимую версию. Исправляется дедупликацией, `overrides` или алиасом, если версии совместимы.',
            en: 'The resolver correctly takes the nearest `node_modules`, where the package manager put an incompatible version. Fix it with dedupe, `overrides` or an alias when the versions are compatible.',
          },
          difficulty: 2,
        },
        {
          id: 'rspack2-analyze',
          kind: 'single',
          prompt: {
            ru: 'Чем анализировать бандл в Rspack 2?',
            en: 'What do you analyse a bundle with in Rspack 2?',
          },
          options: [
            { id: 'a', text: { ru: 'Rsdoctor: встроенный `--analyze` в Rspack 2 удалён', en: 'Rsdoctor: the built-in `--analyze` was removed in Rspack 2' } },
            { id: 'b', text: { ru: 'Только флагом `rspack build --analyze`', en: 'Only with `rspack build --analyze`' } },
            { id: 'c', text: { ru: 'Rspack не выдаёт статистику', en: 'Rspack produces no stats' } },
            { id: 'd', text: { ru: 'Только через Chrome DevTools', en: 'Only through Chrome DevTools' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В Rspack 2 убраны флаг `--analyze` и встроенный анализатор; рекомендуемый инструмент — Rsdoctor. Stats JSON по-прежнему доступен для любых анализаторов.',
            en: 'Rspack 2 removed the `--analyze` flag and the built-in analyzer; the recommended tool is Rsdoctor. Stats JSON is still available for any analyzer.',
          },
          difficulty: 2,
        },
        {
          id: 'performance-hints',
          kind: 'multiple',
          prompt: {
            ru: 'Что верно про `performance` в webpack/Rspack?',
            en: 'What is true about `performance` in webpack/Rspack?',
          },
          options: [
            { id: 'a', text: { ru: '`hints: "error"` роняет сборку при превышении лимита', en: '`hints: "error"` fails the build when a limit is exceeded' } },
            { id: 'b', text: { ru: 'Лимиты по умолчанию — 250 000 байт', en: 'The default limits are 250,000 bytes' } },
            { id: 'c', text: { ru: '`maxEntrypointSize` считает сумму начальных ассетов точки входа', en: '`maxEntrypointSize` counts the sum of an entry point\'s initial assets' } },
            { id: 'd', text: { ru: 'Лимиты считаются по gzip-размеру', en: 'Limits are measured on gzip size' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Встроенные подсказки сравнивают несжатые размеры. Для сжатых размеров и времени выполнения используют внешние инструменты вроде `size-limit`.',
            en: 'The built-in hints compare uncompressed sizes. Compressed sizes and execution time need external tools such as `size-limit`.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'find-duplicate-packages',
          title: { ru: 'Найти дубликаты пакетов', en: 'Find duplicate packages' },
          description: {
            ru: 'Напишите `findDuplicates(modules, versions)`.\n\n- `modules` — массив `{ path, size }`. Пакет модуля определяется по **последнему** вхождению `/node_modules/`: дальше идёт имя пакета (один сегмент или два для `@scope/name`). Папка пакета — путь до конца имени включительно. Модули вне `node_modules` пропускайте.\n- `versions` — `{ [папка пакета]: версия }`.\n\nПакет дублирован, если у одного имени больше одной папки. Для каждого такого пакета верните `{ name, versions, wastedBytes }`: `versions` — уникальные версии его копий, отсортированные численно; `wastedBytes` — сумма размеров всех копий минус размер самой большой копии (размер копии — сумма её модулей). Отсортируйте результат по `wastedBytes` по убыванию, при равенстве — по имени.',
            en: 'Write `findDuplicates(modules, versions)`.\n\n- `modules` is an array of `{ path, size }`. A module\'s package is found from the **last** occurrence of `/node_modules/`: the package name follows (one segment, or two for `@scope/name`). The package folder is the path up to the end of the name. Skip modules outside `node_modules`.\n- `versions` is `{ [package folder]: version }`.\n\nA package is duplicated when one name has more than one folder. For each such package return `{ name, versions, wastedBytes }`: `versions` are the unique versions of its copies sorted numerically; `wastedBytes` is the total size of all copies minus the size of the largest copy (a copy\'s size is the sum of its modules). Sort the result by `wastedBytes` descending, then by name.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: `function findDuplicates(modules, versions) {
  return [];
}
`,
          solution: `function findDuplicates(modules, versions) {
  const marker = '/node_modules/';
  const byName = new Map();
  for (const { path, size } of modules) {
    const at = path.lastIndexOf(marker);
    if (at === -1) continue;
    const rest = path.slice(at + marker.length).split('/');
    const name = rest[0].startsWith('@') ? rest[0] + '/' + rest[1] : rest[0];
    const folder = path.slice(0, at + marker.length) + name;
    if (!byName.has(name)) byName.set(name, new Map());
    const folders = byName.get(name);
    folders.set(folder, (folders.get(folder) ?? 0) + size);
  }
  const compare = (a, b) => a.localeCompare(b, 'en', { numeric: true });
  const result = [];
  for (const [name, folders] of byName) {
    if (folders.size < 2) continue;
    const sizes = [...folders.values()];
    const wastedBytes = sizes.reduce((sum, size) => sum + size, 0) - Math.max(...sizes);
    const found = [...new Set([...folders.keys()].map((folder) => versions[folder]))].sort(compare);
    result.push({ name, versions: found, wastedBytes });
  }
  return result.sort((a, b) => b.wastedBytes - a.wastedBytes || (a.name < b.name ? -1 : 1));
}
`,
          tests: `
const modules = [
  { path: '/app/src/index.js', size: 500 },
  { path: '/app/node_modules/lodash/lodash.js', size: 70000 },
  { path: '/app/node_modules/chart/index.js', size: 9000 },
  { path: '/app/node_modules/chart/node_modules/lodash/lodash.js', size: 68000 },
  { path: '/app/node_modules/@scope/ui/button.js', size: 3000 },
  { path: '/app/node_modules/@scope/ui/input.js', size: 2000 },
  { path: '/app/node_modules/editor/node_modules/@scope/ui/button.js', size: 2800 },
  { path: '/app/node_modules/react/index.js', size: 7000 },
];
const versions = {
  '/app/node_modules/lodash': '4.17.21',
  '/app/node_modules/chart/node_modules/lodash': '4.9.0',
  '/app/node_modules/@scope/ui': '2.10.0',
  '/app/node_modules/editor/node_modules/@scope/ui': '2.9.1',
  '/app/node_modules/chart': '1.0.0',
  '/app/node_modules/react': '19.1.0',
};

test('finds duplicated packages sorted by wasted bytes', () => {
  expect(findDuplicates(modules, versions)).toEqual([
    { name: 'lodash', versions: ['4.9.0', '4.17.21'], wastedBytes: 68000 },
    { name: '@scope/ui', versions: ['2.9.1', '2.10.0'], wastedBytes: 2800 },
  ]);
});

test('no duplicates', () => {
  expect(findDuplicates([{ path: '/app/node_modules/react/index.js', size: 1 }], versions)).toEqual([]);
});

test('same version installed twice still wastes bytes', () => {
  const twins = [
    { path: '/a/node_modules/tslib/tslib.js', size: 10 },
    { path: '/a/node_modules/x/node_modules/tslib/tslib.js', size: 10 },
  ];
  const v = { '/a/node_modules/tslib': '2.8.1', '/a/node_modules/x/node_modules/tslib': '2.8.1' };
  expect(findDuplicates(twins, v)).toEqual([{ name: 'tslib', versions: ['2.8.1'], wastedBytes: 10 }]);
});

test('ties are sorted by name', () => {
  const tie = [
    { path: '/a/node_modules/b/i.js', size: 5 },
    { path: '/a/node_modules/x/node_modules/b/i.js', size: 5 },
    { path: '/a/node_modules/a/i.js', size: 5 },
    { path: '/a/node_modules/x/node_modules/a/i.js', size: 5 },
  ];
  expect(findDuplicates(tie, {}).map((d) => d.name)).toEqual(['a', 'b']);
});
`,
          hints: [
            {
              ru: 'Сгруппируйте размеры в `Map<имя, Map<папка, размер>>`. Для численной сортировки версий подойдёт `localeCompare` с `{ numeric: true }`.',
              en: 'Group sizes into a `Map<name, Map<folder, size>>`. `localeCompare` with `{ numeric: true }` sorts versions numerically.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'cache-vs-hash',
      kind: 'single',
      prompt: {
        ru: 'После включения персистентного кэша хеши ассетов перестали совпадать между холодной и тёплой сборкой одного и того же коммита. Что это говорит?',
        en: 'After enabling the persistent cache, asset hashes differ between a cold and a warm build of the same commit. What does it tell you?',
      },
      options: [
        { id: 'a', text: { ru: 'Кэш отдаёт устаревшие результаты: какой-то вход сборки не учтён в инвалидации, и это ошибка', en: 'The cache serves stale results: some build input is missing from invalidation, and that is a bug' } },
        { id: 'b', text: { ru: 'Так и должно быть: кэш меняет хеши', en: 'It is expected: the cache changes hashes' } },
        { id: 'c', text: { ru: 'Нужно использовать `[fullhash]`', en: 'You should use `[fullhash]`' } },
        { id: 'd', text: { ru: 'Браузер кэширует неправильно', en: 'The browser caches incorrectly' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Кэш сборки не должен влиять на результат: одинаковые входы дают одинаковые ассеты и хеши. Расхождение — признак того, что какой-то вход (переменная окружения, конфиг) не попал в `version` или `buildDependencies`.',
        en: 'The build cache must not affect the result: equal inputs give equal assets and hashes. A difference means some input (an environment variable, a config) is missing from `version` or `buildDependencies`.',
      },
      difficulty: 3,
    },
    {
      id: 'vendor-strategy',
      kind: 'multiple',
      prompt: {
        ru: 'Что нужно, чтобы vendor-чанк с React оставался в кэше браузера между выкладками, меняющими только код приложения?',
        en: 'What is needed for a vendor chunk with React to stay in the browser cache across deploys that change only app code?',
      },
      options: [
        { id: 'a', text: { ru: 'Отдельный чанк для React через `splitChunks`', en: 'A separate chunk for React via `splitChunks`' } },
        { id: 'b', text: { ru: 'Детерминированные id модулей', en: 'Deterministic module ids' } },
        { id: 'c', text: { ru: 'Отдельный runtime-чанк', en: 'A separate runtime chunk' } },
        { id: 'd', text: { ru: '`[fullhash]` в имени файла', en: '`[fullhash]` in the file name' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Отдельный чанк изолирует код React, детерминированные id не дают сдвигам изменить его содержимое, а вынос рантайма убирает из него таблицу чанков. `[fullhash]` менялся бы при каждой выкладке.',
        en: 'A separate chunk isolates React\'s code, deterministic ids keep shifts from changing its content, and extracting the runtime removes the chunk map from it. `[fullhash]` would change on every deploy.',
      },
      difficulty: 2,
    },
    {
      id: 'slow-ci',
      kind: 'single',
      prompt: {
        ru: 'Сборка в CI занимает 8 минут, локально тёплая — 40 секунд. Что даст наибольший эффект при минимуме изменений?',
        en: 'The CI build takes 8 minutes while a warm local build takes 40 seconds. What gives the biggest effect with the fewest changes?',
      },
      options: [
        { id: 'a', text: { ru: 'Включить персистентный кэш и сохранять его папку между запусками CI с ключом по lock-файлу и конфигу', en: 'Enable the persistent cache and keep its folder between CI runs, keyed on the lockfile and config' } },
        { id: 'b', text: { ru: 'Отключить source maps в разработке', en: 'Disable source maps in development' } },
        { id: 'c', text: { ru: 'Включить `lazyCompilation`', en: 'Enable `lazyCompilation`' } },
        { id: 'd', text: { ru: 'Убрать `[contenthash]`', en: 'Remove `[contenthash]`' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Разница между холодной и тёплой сборкой — это и есть работа, которую кэш позволяет не повторять. Ленивая компиляция полезна только dev-серверу, а хеши на скорость почти не влияют.',
        en: 'The gap between a cold and a warm build is exactly the work the cache lets you skip. Lazy compilation helps only the dev server, and hashes barely affect speed.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'downloads-after-deploy',
      title: { ru: 'Что скачает вернувшийся пользователь', en: 'What a returning user downloads' },
      description: {
        ru: 'Напишите `downloadsAfterDeploy(oldAssets, newAssets, needed)`. `oldAssets` и `newAssets` — `{ [chunkName]: fileName }` до и после выкладки, `needed` — имена чанков, нужных странице. Браузер уже хранит все файлы из `oldAssets`. Верните отсортированный список файлов из `newAssets` для нужных чанков, которых нет среди файлов `oldAssets` (сравнивайте имена файлов, а не чанков). Если нужного чанка нет в `newAssets`, бросьте `Error` с текстом `Unknown chunk: <name>`.',
        en: 'Write `downloadsAfterDeploy(oldAssets, newAssets, needed)`. `oldAssets` and `newAssets` are `{ [chunkName]: fileName }` before and after the deploy, and `needed` are the chunk names the page needs. The browser already holds every file of `oldAssets`. Return a sorted list of `newAssets` files for the needed chunks that are not among the files of `oldAssets` (compare file names, not chunk names). If a needed chunk is missing from `newAssets`, throw an `Error` with the text `Unknown chunk: <name>`.',
      },
      difficulty: 1,
      language: 'javascript',
      starter: 'function downloadsAfterDeploy(oldAssets, newAssets, needed) {\n  return needed.map((name) => newAssets[name]).sort();\n}\n',
      solution: `function downloadsAfterDeploy(oldAssets, newAssets, needed) {
  const cached = new Set(Object.values(oldAssets));
  const result = [];
  for (const name of needed) {
    if (!(name in newAssets)) throw new Error('Unknown chunk: ' + name);
    const file = newAssets[name];
    if (!cached.has(file)) result.push(file);
  }
  return [...new Set(result)].sort();
}
`,
      tests: `
const before = {
  runtime: 'runtime.aaaa1111.js',
  framework: 'framework.bbbb2222.js',
  main: 'main.cccc3333.js',
  settings: 'settings.dddd4444.js',
};

test('only changed files are downloaded', () => {
  const after = { ...before, runtime: 'runtime.eeee5555.js', settings: 'settings.ffff6666.js' };
  expect(downloadsAfterDeploy(before, after, ['runtime', 'framework', 'main'])).toEqual(['runtime.eeee5555.js']);
});

test('a renamed chunk with identical content is not downloaded', () => {
  const after = { runtime: 'runtime.aaaa1111.js', vendor: 'framework.bbbb2222.js', main: 'main.9999.js' };
  expect(downloadsAfterDeploy(before, after, ['runtime', 'vendor', 'main'])).toEqual(['main.9999.js']);
});

test('nothing changed', () => {
  expect(downloadsAfterDeploy(before, before, ['main', 'framework'])).toEqual([]);
});

test('unknown chunk', () => {
  expect(() => downloadsAfterDeploy(before, before, ['admin'])).toThrow('Unknown chunk: admin');
});
`,
      hints: [
        {
          ru: 'Положите все старые имена файлов в `Set` и проверяйте по нему новые имена нужных чанков.',
          en: 'Put every old file name into a `Set` and check the new file names of the needed chunks against it.',
        },
      ],
    },
  ],
};
