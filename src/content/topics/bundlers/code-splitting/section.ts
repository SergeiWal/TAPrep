import type { SectionDef } from '../../../types';

export const codeSplitting: SectionDef = {
  id: 'code-splitting',
  title: { ru: 'Разделение кода', en: 'Code splitting' },
  summary: {
    ru: 'Динамический import() и граф чанков, SplitChunksPlugin и cache groups, Module Federation между сборками.',
    en: 'Dynamic import() and the chunk graph, SplitChunksPlugin and cache groups, Module Federation across builds.',
  },
  articles: [
    {
      id: 'dynamic-import',
      title: { ru: 'Динамический import() и граф чанков', en: 'Dynamic import() and the chunk graph' },
      summary: {
        ru: 'Как import() создаёт асинхронный чанк, какие модули в него попадают, магические комментарии и context-модули.',
        en: 'How import() creates an async chunk, which modules go into it, magic comments and context modules.',
      },
      sources: [
        { title: 'webpack — Code Splitting', url: 'https://webpack.js.org/guides/code-splitting/' },
        { title: 'webpack — Module Methods: import()', url: 'https://webpack.js.org/api/module-methods/#import-1' },
        { title: 'webpack — Lazy Loading', url: 'https://webpack.js.org/guides/lazy-loading/' },
        { title: 'Rspack — Code splitting', url: 'https://rspack.rs/guide/optimization/code-splitting' },
      ],
      quiz: [
        {
          id: 'parent-available',
          kind: 'single',
          prompt: {
            ru: '`main.js` статически импортирует `lodash` и делает `import("./chart.js")`. `chart.js` тоже импортирует `lodash`. Где окажется `lodash` без настроек splitChunks?',
            en: '`main.js` statically imports `lodash` and calls `import("./chart.js")`. `chart.js` also imports `lodash`. Where does `lodash` end up without splitChunks settings?',
          },
          options: [
            { id: 'a', text: { ru: 'Только в чанке `main`', en: 'Only in the `main` chunk' } },
            { id: 'b', text: { ru: 'И в `main`, и в асинхронном чанке', en: 'In both `main` and the async chunk' } },
            { id: 'c', text: { ru: 'Только в асинхронном чанке', en: 'Only in the async chunk' } },
            { id: 'd', text: { ru: 'В отдельном vendor-чанке', en: 'In a separate vendor chunk' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Асинхронный чанк загружается только после `main`, поэтому модули родителя считаются доступными и не копируются. Отдельный vendor-чанк — работа splitChunks, а не построения графа чанков.',
            en: 'The async chunk loads only after `main`, so the parent\'s modules count as available and are not copied. A separate vendor chunk is splitChunks\' job, not chunk graph building.',
          },
          difficulty: 2,
        },
        {
          id: 'sibling-duplication',
          kind: 'single',
          prompt: {
            ru: 'Два асинхронных чанка, `a` и `b`, оба импортируют `d3`, а `main` — нет. Что будет без splitChunks?',
            en: 'Two async chunks, `a` and `b`, both import `d3`, while `main` does not. What happens without splitChunks?',
          },
          options: [
            { id: 'a', text: { ru: '`d3` продублируется в оба асинхронных чанка', en: '`d3` is duplicated into both async chunks' } },
            { id: 'b', text: { ru: '`d3` попадёт в `main`', en: '`d3` goes into `main`' } },
            { id: 'c', text: { ru: '`d3` попадёт только в первый загруженный чанк', en: '`d3` goes only into the first loaded chunk' } },
            { id: 'd', text: { ru: 'Сборка упадёт', en: 'The build fails' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Соседние чанки не гарантируют друг другу загрузку, поэтому каждый получает свою копию. SplitChunksPlugin вынес бы общий модуль в чанк, который загрузят обе группы.',
            en: 'Sibling chunks do not guarantee each other\'s loading, so each gets its own copy. SplitChunksPlugin would move the shared module into a chunk both groups load.',
          },
          difficulty: 2,
        },
        {
          id: 'prefetch-vs-preload',
          kind: 'single',
          prompt: {
            ru: 'Чем `webpackPrefetch` отличается от `webpackPreload`?',
            en: 'How does `webpackPrefetch` differ from `webpackPreload`?',
          },
          options: [
            { id: 'a', text: { ru: 'Prefetch скачивает чанк в простое для будущей навигации; preload грузит его параллельно с родителем, потому что он нужен сейчас', en: 'Prefetch downloads the chunk in idle time for a future navigation; preload loads it in parallel with the parent because it is needed now' } },
            { id: 'b', text: { ru: 'Prefetch выполняет код сразу, preload — нет', en: 'Prefetch executes the code immediately, preload does not' } },
            { id: 'c', text: { ru: 'Это синонимы', en: 'They are synonyms' } },
            { id: 'd', text: { ru: 'Preload работает только в Node.js', en: 'Preload only works in Node.js' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Оба только скачивают файл, выполнение начнётся при вызове `import()`. Prefetch имеет низкий приоритет и стартует после загрузки родителя, preload — высокий приоритет параллельно с ним.',
            en: 'Both only download the file; execution starts when `import()` runs. Prefetch is low priority and starts after the parent loads; preload is high priority and runs in parallel with it.',
          },
          difficulty: 2,
        },
        {
          id: 'context-module',
          kind: 'single',
          prompt: {
            ru: 'Что сделает бандлер с ``import(`./locales/${lang}.json`)``?',
            en: 'What does the bundler do with ``import(`./locales/${lang}.json`)``?',
          },
          options: [
            { id: 'a', text: { ru: 'Создаст context-модуль со всеми файлами `./locales/*.json` и по умолчанию отдельным чанком на файл', en: 'Create a context module with every `./locales/*.json` file and, by default, one chunk per file' } },
            { id: 'b', text: { ru: 'Выдаст ошибку: выражение не статично', en: 'Fail: the expression is not static' } },
            { id: 'c', text: { ru: 'Оставит импорт браузеру', en: 'Leave the import to the browser' } },
            { id: 'd', text: { ru: 'Включит все JSON-файлы проекта в главный чанк', en: 'Put every JSON file of the project into the main chunk' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Статическая часть шаблона (`./locales/` и `.json`) задаёт папку и фильтр. Режим `lazy` по умолчанию даёт чанк на каждый подходящий файл; `lazy-once` собрал бы их в один.',
            en: 'The static parts of the template (`./locales/` and `.json`) set the folder and the filter. The default `lazy` mode gives one chunk per matching file; `lazy-once` would put them in one.',
          },
          difficulty: 2,
        },
        {
          id: 'static-import-defeats',
          kind: 'single',
          prompt: {
            ru: 'Страница загружает `Settings` через `React.lazy(() => import("./Settings"))`, но в бандле анализатор показывает `Settings` в начальном чанке. Самая вероятная причина?',
            en: 'A page loads `Settings` via `React.lazy(() => import("./Settings"))`, but the analyzer shows `Settings` in the initial chunk. The most likely cause?',
          },
          options: [
            { id: 'a', text: { ru: 'Какой-то модуль начального чанка импортирует `./Settings` статически', en: 'Some module of the initial chunk imports `./Settings` statically' } },
            { id: 'b', text: { ru: '`React.lazy` не поддерживается бандлером', en: 'The bundler does not support `React.lazy`' } },
            { id: 'c', text: { ru: 'Не указан `webpackChunkName`', en: '`webpackChunkName` is missing' } },
            { id: 'd', text: { ru: 'Включён `mode: "production"`', en: '`mode: "production"` is on' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Модуль, достижимый из точки входа по синхронному ребру, обязан быть в начальном чанке, и асинхронный импорт его уже не вынесет. `webpackChunkName` влияет только на имя.',
            en: 'A module reachable from the entry through a synchronous edge must be in the initial chunk, and the async import can no longer move it out. `webpackChunkName` only affects the name.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'assign-chunks',
          title: { ru: 'Распределение модулей по чанкам', en: 'Assigning modules to chunks' },
          description: {
            ru: 'Напишите `assignChunks(modules, entry)`. `modules` — `{ [path]: { deps: string[], async?: string[] } }`: `deps` — статические импорты, `async` — цели `import()`.\n\n- Чанк `"main"` содержит все модули, достижимые из `entry` по статическим рёбрам.\n- Каждая цель `import()` создаёт чанк с именем, равным пути цели. В него попадают модули, достижимые из цели по статическим рёбрам, **кроме доступных**: тех, что лежат в родительском чанке или его предках.\n- Цели `import()` собираются с модулей, попавших в чанк, и обрабатываются рекурсивно. Цель, которая уже доступна или для которой чанк уже создан, новый чанк не создаёт.\n- Верните объект `{ [chunkName]: string[] }`, модули внутри чанка отсортированы по алфавиту.',
            en: 'Write `assignChunks(modules, entry)`. `modules` is `{ [path]: { deps: string[], async?: string[] } }`: `deps` are static imports and `async` are `import()` targets.\n\n- Chunk `"main"` contains every module reachable from `entry` through static edges.\n- Every `import()` target creates a chunk named after the target path. It gets the modules reachable from the target through static edges **except available ones**: those in the parent chunk or its ancestors.\n- `import()` targets are collected from the modules placed into a chunk and processed recursively. A target that is already available, or already has a chunk, creates no new chunk.\n- Return an object `{ [chunkName]: string[] }` with the modules of each chunk sorted alphabetically.',
          },
          difficulty: 3,
          language: 'javascript',
          starter: `function assignChunks(modules, entry) {
  const main = new Set();
  const walk = (path) => {
    if (main.has(path)) return;
    main.add(path);
    const mod = modules[path];
    [...mod.deps, ...(mod.async || [])].forEach(walk);
  };
  walk(entry);
  return { main: [...main].sort() };
}
`,
          solution: `function assignChunks(modules, entry) {
  const chunks = {};
  const build = (name, root, available) => {
    const own = new Set();
    const targets = [];
    const walk = (path) => {
      if (available.has(path) || own.has(path)) return;
      own.add(path);
      const mod = modules[path];
      mod.deps.forEach(walk);
      targets.push(...(mod.async || []));
    };
    walk(root);
    chunks[name] = [...own].sort();
    const next = new Set([...available, ...own]);
    for (const target of targets) {
      if (!next.has(target) && !chunks[target]) build(target, target, next);
    }
  };
  build('main', entry, new Set());
  return chunks;
}
`,
          tests: `
test('static imports stay in main, import() makes a chunk', () => {
  const modules = {
    index: { deps: ['app'] },
    app: { deps: ['utils'], async: ['chart'] },
    utils: { deps: [] },
    chart: { deps: ['d3'] },
    d3: { deps: [] },
  };
  expect(assignChunks(modules, 'index')).toEqual({ main: ['app', 'index', 'utils'], chart: ['chart', 'd3'] });
});

test('modules available in the parent are not duplicated', () => {
  const modules = {
    index: { deps: ['lodash'], async: ['chart'] },
    lodash: { deps: [] },
    chart: { deps: ['lodash', 'd3'] },
    d3: { deps: [] },
  };
  expect(assignChunks(modules, 'index')).toEqual({ main: ['index', 'lodash'], chart: ['chart', 'd3'] });
});

test('sibling async chunks duplicate shared modules', () => {
  const modules = {
    index: { deps: [], async: ['a', 'b'] },
    a: { deps: ['d3'] },
    b: { deps: ['d3'] },
    d3: { deps: [] },
  };
  expect(assignChunks(modules, 'index')).toEqual({ main: ['index'], a: ['a', 'd3'], b: ['b', 'd3'] });
});

test('nested async chunks see all ancestors', () => {
  const modules = {
    index: { deps: ['react'], async: ['page'] },
    react: { deps: [] },
    page: { deps: ['form'], async: ['modal'] },
    form: { deps: [] },
    modal: { deps: ['react', 'form', 'portal'] },
    portal: { deps: [] },
  };
  expect(assignChunks(modules, 'index')).toEqual({
    main: ['index', 'react'],
    page: ['form', 'page'],
    modal: ['modal', 'portal'],
  });
});

test('importing an already available module creates no chunk', () => {
  const modules = {
    index: { deps: ['utils'], async: ['utils'] },
    utils: { deps: [] },
  };
  expect(assignChunks(modules, 'index')).toEqual({ main: ['index', 'utils'] });
});
`,
          hints: [
            {
              ru: 'Рекурсивная функция `build(name, root, available)` обходит статические рёбра, пропуская доступные модули, и собирает цели `import()`; для каждой цели вызывайте её с `available ∪ own`.',
              en: 'A recursive `build(name, root, available)` walks static edges, skipping available modules, and collects `import()` targets; call it for each target with `available ∪ own`.',
            },
          ],
        },
      ],
    },
    {
      id: 'split-chunks',
      title: { ru: 'SplitChunksPlugin', en: 'SplitChunksPlugin' },
      summary: {
        ru: 'Как плагин выделяет общие и vendor-чанки, значения по умолчанию, chunks: async/all, cache groups и maxSize.',
        en: 'How the plugin extracts shared and vendor chunks, the defaults, chunks: async/all, cache groups and maxSize.',
      },
      sources: [
        { title: 'webpack — SplitChunksPlugin', url: 'https://webpack.js.org/plugins/split-chunks-plugin/' },
        { title: 'Rspack — optimization.splitChunks', url: 'https://rspack.rs/plugins/webpack/split-chunks-plugin' },
        { title: 'Rspack — Announcing 2.0', url: 'https://rspack.rs/blog/announcing-2-0' },
      ],
      quiz: [
        {
          id: 'chunks-async-default',
          kind: 'single',
          prompt: {
            ru: 'Две точки входа, `a` и `b`, обе статически импортируют большую библиотеку. Конфигурация splitChunks по умолчанию. Что получится?',
            en: 'Two entries, `a` and `b`, both statically import a large library. splitChunks is at its defaults. What happens?',
          },
          options: [
            { id: 'a', text: { ru: 'Библиотека продублируется в оба entry-чанка: по умолчанию `chunks: "async"`', en: 'The library is duplicated into both entry chunks: the default is `chunks: "async"`' } },
            { id: 'b', text: { ru: 'Библиотека будет вынесена в общий vendor-чанк', en: 'The library is moved into a shared vendor chunk' } },
            { id: 'c', text: { ru: 'Сборка упадёт из-за дублирования', en: 'The build fails because of duplication' } },
            { id: 'd', text: { ru: 'Библиотека попадёт только в `a`', en: 'The library goes into `a` only' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'По умолчанию делятся только асинхронные чанки. Чтобы вынести общий код из точек входа, нужен `chunks: "all"` (или `dependOn`).',
            en: 'By default only async chunks are split. Moving shared code out of entries needs `chunks: "all"` (or `dependOn`).',
          },
          difficulty: 2,
        },
        {
          id: 'default-conditions',
          kind: 'multiple',
          prompt: {
            ru: 'Какие условия по умолчанию проверяет SplitChunksPlugin перед созданием нового чанка?',
            en: 'Which default conditions does SplitChunksPlugin check before creating a new chunk?',
          },
          options: [
            { id: 'a', text: { ru: 'Модули из `node_modules` или общие хотя бы для двух чанков', en: 'Modules come from `node_modules` or are shared by at least two chunks' } },
            { id: 'b', text: { ru: 'Новый чанк больше `minSize` (20 000 байт в production)', en: 'The new chunk is larger than `minSize` (20,000 bytes in production)' } },
            { id: 'c', text: { ru: 'Число параллельных запросов не превысит `maxAsyncRequests` / `maxInitialRequests`', en: 'Parallel requests stay within `maxAsyncRequests` / `maxInitialRequests`' } },
            { id: 'd', text: { ru: 'Модули написаны на TypeScript', en: 'The modules are written in TypeScript' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Плагин учитывает происхождение и общность модулей, размер и число запросов. Язык исходника на решение не влияет.',
            en: 'The plugin weighs module origin and sharing, size and request count. The source language does not matter.',
          },
          difficulty: 2,
        },
        {
          id: 'cache-group-priority',
          kind: 'single',
          prompt: {
            ru: 'Модуль `node_modules/react/index.js` подходит под группы `react` (`priority: 20`) и `vendors` (`priority: 10`). Куда он попадёт?',
            en: 'Module `node_modules/react/index.js` matches groups `react` (`priority: 20`) and `vendors` (`priority: 10`). Where does it go?',
          },
          options: [
            { id: 'a', text: { ru: 'В чанк группы `react`', en: 'Into the `react` group chunk' } },
            { id: 'b', text: { ru: 'В чанк группы `vendors`', en: 'Into the `vendors` group chunk' } },
            { id: 'c', text: { ru: 'В оба', en: 'Into both' } },
            { id: 'd', text: { ru: 'В ту группу, что объявлена первой', en: 'Into whichever group is declared first' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'При совпадении нескольких групп выигрывает наибольший `priority`; модуль попадает только в одну группу.',
            en: 'When several groups match, the highest `priority` wins; a module goes into one group only.',
          },
          difficulty: 1,
        },
        {
          id: 'named-vendors-downside',
          kind: 'single',
          prompt: {
            ru: 'Чем плох `cacheGroups.vendors = { test: /node_modules/, name: "vendors", chunks: "all" }` в большом приложении со многими страницами?',
            en: 'What is wrong with `cacheGroups.vendors = { test: /node_modules/, name: "vendors", chunks: "all" }` in a large app with many pages?',
          },
          options: [
            { id: 'a', text: { ru: 'Каждая страница скачивает все библиотеки приложения, даже не нужные ей, а любое обновление зависимости сбрасывает кэш всего чанка', en: 'Every page downloads every library of the app, even unused ones, and any dependency update busts the cache of the whole chunk' } },
            { id: 'b', text: { ru: 'Фиксированное имя запрещено в production', en: 'Fixed names are forbidden in production' } },
            { id: 'c', text: { ru: 'Библиотеки перестанут tree-shake-иться', en: 'Libraries stop being tree-shaken' } },
            { id: 'd', text: { ru: 'Ничем, это рекомендуемая конфигурация', en: 'Nothing, it is the recommended config' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Фиксированное `name` собирает все подходящие модули в один чанк независимо от того, какие чанки их используют. Без имени создаются чанки по комбинациям, и страница грузит только своё.',
            en: 'A fixed `name` puts every matching module into one chunk regardless of which chunks use them. Without a name, chunks are created per combination and a page loads only what it needs.',
          },
          difficulty: 2,
        },
        {
          id: 'max-size',
          kind: 'single',
          prompt: {
            ru: 'Что гарантирует `splitChunks.maxSize: 100000`?',
            en: 'What does `splitChunks.maxSize: 100000` guarantee?',
          },
          options: [
            { id: 'a', text: { ru: 'Ничего жёсткого: плагин попытается разрезать больший чанк по границам модулей, но модуль больше лимита останется целым', en: 'Nothing strict: the plugin tries to split a larger chunk along module boundaries, but a module above the limit stays whole' } },
            { id: 'b', text: { ru: 'Ни один файл не превысит 100 000 байт', en: 'No file will exceed 100,000 bytes' } },
            { id: 'c', text: { ru: 'Сборка упадёт, если чанк больше лимита', en: 'The build fails if a chunk exceeds the limit' } },
            { id: 'd', text: { ru: 'Модули больше лимита будут удалены', en: 'Modules above the limit are removed' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`maxSize` — подсказка, а не лимит: модули не режутся на части, и `minSize` имеет приоритет. Для жёстких ограничений используют `performance.maxAssetSize` или бюджеты в анализаторе.',
            en: '`maxSize` is a hint, not a limit: modules are never cut, and `minSize` takes precedence. Hard limits use `performance.maxAssetSize` or budgets in an analyzer.',
          },
          difficulty: 3,
        },
      ],
      tasks: [
        {
          id: 'split-common-modules',
          title: { ru: 'Выделение общих модулей', en: 'Extracting shared modules' },
          description: {
            ru: 'Напишите `splitCommon(chunks, sizes, options = {})` — упрощённый SplitChunksPlugin.\n\n- `chunks` — `{ [chunkName]: string[] }`, `sizes` — `{ [module]: number }` (нет записи — размер 0), `options` — `{ minChunks = 2, minSize = 0 }`.\n- Модуль, который лежит минимум в `minChunks` чанках, — кандидат. Кандидаты группируются по **набору** чанков, где они лежат; имя группы — отсортированные имена этих чанков через `~` (например, `"a~b"`).\n- Группа с суммарным размером `>= minSize` становится новым чанком (модули отсортированы), а её модули удаляются из исходных чанков (порядок оставшихся сохраняется).\n- Верните новый объект: исходные чанки и созданные. Входные данные не мутируйте.',
            en: 'Write `splitCommon(chunks, sizes, options = {})`, a simplified SplitChunksPlugin.\n\n- `chunks` is `{ [chunkName]: string[] }`, `sizes` is `{ [module]: number }` (a missing entry means 0), `options` is `{ minChunks = 2, minSize = 0 }`.\n- A module present in at least `minChunks` chunks is a candidate. Candidates are grouped by the **set** of chunks they are in; a group\'s name is the sorted names of those chunks joined with `~` (for example `"a~b"`).\n- A group whose total size is `>= minSize` becomes a new chunk (modules sorted), and its modules are removed from the original chunks (the order of the rest is kept).\n- Return a new object with the original chunks and the created ones. Do not mutate the input.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function splitCommon(chunks, sizes, options = {}) {\n  return { ...chunks };\n}\n',
          solution: `function splitCommon(chunks, sizes, options = {}) {
  const { minChunks = 2, minSize = 0 } = options;
  const owners = new Map();
  for (const [name, modules] of Object.entries(chunks)) {
    for (const mod of modules) {
      if (!owners.has(mod)) owners.set(mod, []);
      owners.get(mod).push(name);
    }
  }
  const groups = new Map();
  for (const [mod, names] of owners) {
    if (names.length < minChunks) continue;
    const key = [...names].sort().join('~');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(mod);
  }
  const moved = new Set();
  const created = {};
  for (const [key, modules] of groups) {
    const size = modules.reduce((sum, mod) => sum + (sizes[mod] ?? 0), 0);
    if (size < minSize) continue;
    created[key] = [...modules].sort();
    modules.forEach((mod) => moved.add(mod));
  }
  const result = {};
  for (const [name, modules] of Object.entries(chunks)) result[name] = modules.filter((mod) => !moved.has(mod));
  return { ...result, ...created };
}
`,
          tests: `
test('groups shared modules by their chunk set', () => {
  const chunks = { a: ['x', 'y', 'z'], b: ['x', 'y', 'w'], c: ['x', 'v'] };
  expect(splitCommon(chunks, {})).toEqual({
    a: ['z'],
    b: ['w'],
    c: ['v'],
    'a~b~c': ['x'],
    'a~b': ['y'],
  });
});

test('minChunks raises the bar', () => {
  const chunks = { a: ['x', 'y'], b: ['x', 'y'], c: ['x'] };
  expect(splitCommon(chunks, {}, { minChunks: 3 })).toEqual({ a: ['y'], b: ['y'], c: [], 'a~b~c': ['x'] });
});

test('groups below minSize stay duplicated', () => {
  const chunks = { a: ['react', 'tiny', 'pageA'], b: ['react', 'tiny', 'pageB'], c: ['tiny'] };
  const sizes = { react: 40000, tiny: 300 };
  expect(splitCommon(chunks, sizes, { minSize: 20000 })).toEqual({
    a: ['tiny', 'pageA'],
    b: ['tiny', 'pageB'],
    c: ['tiny'],
    'a~b': ['react'],
  });
});

test('sizes of a group are summed', () => {
  const chunks = { a: ['m1', 'm2'], b: ['m2', 'm1'] };
  expect(splitCommon(chunks, { m1: 6, m2: 5 }, { minSize: 10 })).toEqual({ a: [], b: [], 'a~b': ['m1', 'm2'] });
});

test('chunk names in the key are sorted', () => {
  const chunks = { zeta: ['s'], alpha: ['s'] };
  expect(Object.keys(splitCommon(chunks, {}))).toContain('alpha~zeta');
});

test('does not mutate the input', () => {
  const chunks = { a: ['x'], b: ['x'] };
  splitCommon(chunks, {});
  expect(chunks).toEqual({ a: ['x'], b: ['x'] });
});
`,
          hints: [
            {
              ru: 'Сначала постройте `Map` «модуль → список чанков», затем `Map` «ключ набора → модули». Удалите перенесённые модули фильтром по `Set`.',
              en: 'First build a `Map` of module → chunk list, then a `Map` of set key → modules. Remove the moved modules with a filter against a `Set`.',
            },
          ],
        },
      ],
    },
    {
      id: 'module-federation',
      title: { ru: 'Module Federation', en: 'Module Federation' },
      summary: {
        ru: 'Host и remote, remoteEntry.js и share scope, singleton и requiredVersion, асинхронная граница, MF 2.0 в Rspack.',
        en: 'Host and remote, remoteEntry.js and the share scope, singleton and requiredVersion, the async boundary, MF 2.0 in Rspack.',
      },
      sources: [
        { title: 'webpack — Module Federation', url: 'https://webpack.js.org/concepts/module-federation/' },
        { title: 'Rspack — Module Federation', url: 'https://rspack.rs/guide/advanced/module-federation' },
        { title: 'Rspack — ModuleFederationPlugin', url: 'https://rspack.rs/plugins/module-federation-plugin' },
        { title: 'Module Federation 2.0', url: 'https://module-federation.io/' },
      ],
      quiz: [
        {
          id: 'remote-entry',
          kind: 'single',
          prompt: { ru: 'Что такое `remoteEntry.js`?', en: 'What is `remoteEntry.js`?' },
          options: [
            { id: 'a', text: { ru: 'Контейнер remote: знает его чанки и предоставляет `init(shareScope)` и `get(module)`', en: 'The remote\'s container: it knows its chunks and exposes `init(shareScope)` and `get(module)`' } },
            { id: 'b', text: { ru: 'Полный бандл remote со всеми модулями', en: 'The full remote bundle with all modules' } },
            { id: 'c', text: { ru: 'Файл конфигурации host', en: 'The host\'s config file' } },
            { id: 'd', text: { ru: 'Сервер, который отдаёт модули по API', en: 'A server that serves modules over an API' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Контейнер маленький: модули remote лежат в его обычных чанках и загружаются только по `get`. `init` подключает контейнер к общей share scope.',
            en: 'The container is small: the remote\'s modules live in its ordinary chunks and load only on `get`. `init` connects the container to the shared share scope.',
          },
          difficulty: 1,
        },
        {
          id: 'singleton-react',
          kind: 'single',
          prompt: {
            ru: 'Почему React в федерации обычно объявляют с `singleton: true`?',
            en: 'Why is React usually declared with `singleton: true` in federation?',
          },
          options: [
            { id: 'a', text: { ru: 'Две копии React на странице ломают хуки и контекст: компоненты remote должны использовать тот же экземпляр, что и host', en: 'Two copies of React on a page break hooks and context: remote components must use the same instance as the host' } },
            { id: 'b', text: { ru: 'Без singleton React не tree-shake-ится', en: 'Without singleton React is not tree-shaken' } },
            { id: 'c', text: { ru: 'Singleton ускоряет сборку', en: 'Singleton speeds up the build' } },
            { id: 'd', text: { ru: 'Это требование лицензии React', en: 'React\'s license requires it' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Хуки и контекст опираются на внутреннее состояние модуля `react`. Если host и remote получат разные экземпляры, компонент remote внутри дерева host упадёт с ошибкой о неверном вызове хука.',
            en: 'Hooks and context rely on the internal state of the `react` module. If host and remote get different instances, a remote component inside the host tree fails with an invalid hook call error.',
          },
          difficulty: 2,
        },
        {
          id: 'eager-consumption',
          kind: 'single',
          prompt: {
            ru: 'Host падает с «Shared module is not available for eager consumption». Как это обычно исправляют?',
            en: 'The host fails with "Shared module is not available for eager consumption". What is the usual fix?',
          },
          options: [
            { id: 'a', text: { ru: 'Сделать точку входа `import("./bootstrap")`, перенеся приложение в `bootstrap.js`', en: 'Make the entry `import("./bootstrap")` and move the app into `bootstrap.js`' } },
            { id: 'b', text: { ru: 'Убрать React из `shared`', en: 'Remove React from `shared`' } },
            { id: 'c', text: { ru: 'Включить `mode: "development"`', en: 'Switch to `mode: "development"`' } },
            { id: 'd', text: { ru: 'Переименовать `remoteEntry.js`', en: 'Rename `remoteEntry.js`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Согласование общих модулей асинхронно. Динамический импорт в точке входа даёт рантайму момент, чтобы заполнить share scope до выполнения кода, использующего React. Альтернатива — `eager: true`.',
            en: 'Shared module negotiation is asynchronous. A dynamic import in the entry gives the runtime a moment to fill the share scope before code that uses React runs. The alternative is `eager: true`.',
          },
          difficulty: 2,
        },
        {
          id: 'version-choice',
          kind: 'single',
          prompt: {
            ru: 'В share scope есть `lodash` версий `4.17.20` и `4.17.21`. Потребитель объявил `requiredVersion: "^4.17.0"` без `singleton`. Что он получит?',
            en: 'The share scope has `lodash` `4.17.20` and `4.17.21`. A consumer declares `requiredVersion: "^4.17.0"` without `singleton`. What does it get?',
          },
          options: [
            { id: 'a', text: '`4.17.21`' },
            { id: 'b', text: '`4.17.20`' },
            { id: 'c', text: { ru: 'Свою собранную копию', en: 'Its own bundled copy' } },
            { id: 'd', text: { ru: 'Ошибку', en: 'An error' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Обе версии подходят под `^4.17.0`, рантайм берёт наибольшую подходящую. Своя копия используется, только если ни одна версия не подходит.',
            en: 'Both versions satisfy `^4.17.0`, and the runtime picks the highest matching one. The own copy is used only when no version matches.',
          },
          difficulty: 2,
        },
        {
          id: 'rspack-mf-plugins',
          kind: 'multiple',
          prompt: {
            ru: 'Что верно про Module Federation в Rspack?',
            en: 'What is true about Module Federation in Rspack?',
          },
          options: [
            { id: 'a', text: { ru: '`rspack.container.ModuleFederationPlugin` встроен и не требует дополнительных пакетов', en: '`rspack.container.ModuleFederationPlugin` is built in and needs no extra packages' } },
            { id: 'b', text: { ru: 'Версия 2.0 подключается через `@module-federation/enhanced/rspack`', en: 'Version 2.0 comes from `@module-federation/enhanced/rspack`' } },
            { id: 'c', text: { ru: 'Rspack 2 добавил `treeShaking` для общих зависимостей', en: 'Rspack 2 added `treeShaking` for shared dependencies' } },
            { id: 'd', text: { ru: 'Rspack не может быть host для remote, собранного webpack', en: 'Rspack cannot host a remote built with webpack' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Rspack поставляет встроенный плагин (набор возможностей v1.5), версия 2.0 берётся из `@module-federation/enhanced`, а Rspack 2 добавил `shared.treeShaking`. Контейнеры совместимы по протоколу, поэтому webpack- и Rspack-сборки можно смешивать.',
            en: 'Rspack ships a built-in plugin (the v1.5 feature set), version 2.0 comes from `@module-federation/enhanced`, and Rspack 2 added `shared.treeShaking`. Containers share one protocol, so webpack and Rspack builds can be mixed.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'resolve-shared-version',
          title: { ru: 'Выбор версии общей зависимости', en: 'Choosing a shared dependency version' },
          description: {
            ru: 'Напишите `resolveShared(scope, name, { requiredVersion, singleton = false })`.\n\n- `scope` — `{ [packageName]: { [version]: { from: string } } }`, версии вида `"x.y.z"`.\n- Диапазоны: `^x.y.z` — та же мажорная версия и не меньше указанной (если `x === 0` — та же `0.y` и не меньше); `~x.y.z` — те же `x.y` и не меньше; иначе — точное совпадение.\n- Без `singleton`: верните наибольшую версию, подходящую под диапазон, как `{ version, from, satisfied: true }`, или `null`, если подходящих нет.\n- С `singleton`: верните наибольшую версию из всех как `{ version, from, satisfied }`, где `satisfied` показывает, подходит ли она под диапазон; `null`, если пакета нет в scope.\n- Сравнивайте версии численно (`1.10.0 > 1.9.0`).',
            en: 'Write `resolveShared(scope, name, { requiredVersion, singleton = false })`.\n\n- `scope` is `{ [packageName]: { [version]: { from: string } } }` with versions like `"x.y.z"`.\n- Ranges: `^x.y.z` means the same major and not lower (when `x === 0`, the same `0.y` and not lower); `~x.y.z` means the same `x.y` and not lower; anything else is an exact match.\n- Without `singleton`: return the highest version that satisfies the range as `{ version, from, satisfied: true }`, or `null` if none does.\n- With `singleton`: return the highest version of all as `{ version, from, satisfied }`, where `satisfied` says whether it matches the range; `null` if the package is not in the scope.\n- Compare versions numerically (`1.10.0 > 1.9.0`).',
          },
          difficulty: 2,
          language: 'javascript',
          starter: `function resolveShared(scope, name, { requiredVersion, singleton = false }) {
  const versions = Object.keys(scope[name] || {});
  if (versions.length === 0) return null;
  const version = versions.sort().pop();
  return { version, from: scope[name][version].from, satisfied: true };
}
`,
          solution: `function resolveShared(scope, name, { requiredVersion, singleton = false }) {
  const parse = (version) => version.split('.').map(Number);
  const compare = (a, b) => {
    const [x, y] = [parse(a), parse(b)];
    for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i];
    return 0;
  };
  const satisfies = (version, range) => {
    const v = parse(version);
    if (range.startsWith('^') || range.startsWith('~')) {
      const base = range.slice(1);
      const r = parse(base);
      const sameLine = range[0] === '^' && r[0] > 0 ? v[0] === r[0] : v[0] === r[0] && v[1] === r[1];
      return sameLine && compare(version, base) >= 0;
    }
    return compare(version, range) === 0;
  };
  const entries = scope[name] || {};
  const versions = Object.keys(entries).sort(compare);
  if (versions.length === 0) return null;
  if (singleton) {
    const version = versions[versions.length - 1];
    return { version, from: entries[version].from, satisfied: satisfies(version, requiredVersion) };
  }
  const matching = versions.filter((version) => satisfies(version, requiredVersion));
  if (matching.length === 0) return null;
  const version = matching[matching.length - 1];
  return { version, from: entries[version].from, satisfied: true };
}
`,
          tests: `
const scope = {
  react: { '18.3.1': { from: 'checkout' }, '19.1.0': { from: 'shell' }, '19.0.2': { from: 'profile' } },
  lodash: { '4.9.0': { from: 'a' }, '4.10.0': { from: 'b' } },
  zod: { '0.3.1': { from: 'a' }, '0.4.0': { from: 'b' } },
};

test('caret picks the highest matching version', () => {
  expect(resolveShared(scope, 'react', { requiredVersion: '^19.0.0' })).toEqual({ version: '19.1.0', from: 'shell', satisfied: true });
});

test('versions compare numerically', () => {
  expect(resolveShared(scope, 'lodash', { requiredVersion: '^4.0.0' })).toEqual({ version: '4.10.0', from: 'b', satisfied: true });
});

test('caret on 0.x keeps the minor', () => {
  expect(resolveShared(scope, 'zod', { requiredVersion: '^0.3.0' })).toEqual({ version: '0.3.1', from: 'a', satisfied: true });
});

test('tilde keeps major and minor', () => {
  expect(resolveShared(scope, 'react', { requiredVersion: '~19.0.0' })).toEqual({ version: '19.0.2', from: 'profile', satisfied: true });
});

test('exact version', () => {
  expect(resolveShared(scope, 'react', { requiredVersion: '18.3.1' })).toEqual({ version: '18.3.1', from: 'checkout', satisfied: true });
});

test('no match without singleton gives null', () => {
  expect(resolveShared(scope, 'react', { requiredVersion: '^17.0.0' })).toBe(null);
});

test('singleton takes the highest version and reports the mismatch', () => {
  expect(resolveShared(scope, 'react', { requiredVersion: '^18.0.0', singleton: true })).toEqual({
    version: '19.1.0',
    from: 'shell',
    satisfied: false,
  });
});

test('unknown package', () => {
  expect(resolveShared(scope, 'vue', { requiredVersion: '^3.0.0', singleton: true })).toBe(null);
});
`,
          hints: [
            {
              ru: 'Сортируйте версии функцией сравнения по трём числам, а не строковой сортировкой: строки сравнят `4.10.0` и `4.9.0` неправильно.',
              en: 'Sort versions with a comparator over the three numbers, not a string sort: strings compare `4.10.0` and `4.9.0` the wrong way.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'which-tool',
      kind: 'single',
      prompt: {
        ru: 'Админ-панель с тяжёлым редактором открывает его лишь 5% пользователей. Какой инструмент даст наибольший выигрыш в начальной загрузке?',
        en: 'An admin panel has a heavy editor that only 5% of users open. Which tool gives the biggest win for the initial load?',
      },
      options: [
        { id: 'a', text: { ru: 'Динамический `import()` редактора', en: 'A dynamic `import()` of the editor' } },
        { id: 'b', text: { ru: '`splitChunks` с `chunks: "all"`', en: '`splitChunks` with `chunks: "all"`' } },
        { id: 'c', text: { ru: 'Module Federation', en: 'Module Federation' } },
        { id: 'd', text: { ru: 'Отдельная точка входа, подключённая на той же странице', en: 'A separate entry included on the same page' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Только динамический импорт убирает код из начальной загрузки. `splitChunks` лишь перекладывает модули между файлами, которые всё равно загрузятся; федерация решает задачу независимых выкладок, а не размера.',
        en: 'Only a dynamic import removes code from the initial load. `splitChunks` just moves modules between files that still load; federation solves independent deploys, not size.',
      },
      difficulty: 1,
    },
    {
      id: 'chunk-group-requests',
      kind: 'single',
      prompt: {
        ru: 'После `splitChunks` вызов `import("./page")` в рантайме превращается в `Promise.all([__webpack_require__.e(12), __webpack_require__.e(40)])`. Почему два чанка?',
        en: 'After `splitChunks`, `import("./page")` becomes `Promise.all([__webpack_require__.e(12), __webpack_require__.e(40)])` in the runtime. Why two chunks?',
      },
      options: [
        { id: 'a', text: { ru: 'Группа чанков для `page` теперь состоит из чанка страницы и выделенного общего чанка, и нужны оба', en: 'The chunk group for `page` now consists of the page chunk and an extracted shared chunk, and both are needed' } },
        { id: 'b', text: { ru: 'Второй чанк — source map', en: 'The second chunk is a source map' } },
        { id: 'c', text: { ru: 'Рантайм всегда грузит чанки парами', en: 'The runtime always loads chunks in pairs' } },
        { id: 'd', text: { ru: 'Это prefetch следующей страницы', en: 'It is a prefetch of the next page' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Каждый `import()` соответствует группе чанков. SplitChunksPlugin выносит часть модулей в новый чанк и добавляет его во все группы, которым эти модули нужны, поэтому рантайм грузит их параллельно.',
        en: 'Every `import()` maps to a chunk group. SplitChunksPlugin moves some modules into a new chunk and adds it to every group that needs them, so the runtime loads them in parallel.',
      },
      difficulty: 2,
    },
    {
      id: 'federation-vs-split',
      kind: 'multiple',
      prompt: {
        ru: 'Что Module Federation даёт по сравнению с обычным code splitting?',
        en: 'What does Module Federation add compared to ordinary code splitting?',
      },
      options: [
        { id: 'a', text: { ru: 'Загрузку модулей из другой, независимо выложенной сборки', en: 'Loading modules from another, independently deployed build' } },
        { id: 'b', text: { ru: 'Согласование версий общих библиотек во время выполнения', en: 'Run-time negotiation of shared library versions' } },
        { id: 'c', text: { ru: 'Проверку совместимости API remote во время сборки host', en: 'Compile-time checking of the remote API in the host build' } },
        { id: 'd', text: { ru: 'Автоматическое уменьшение начального бандла без изменений кода', en: 'Automatic shrinking of the initial bundle with no code changes' } },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: 'Федерация расширяет асинхронные чанки на чужие сборки и добавляет share scope. Совместимость API проверяется только во время выполнения (MF 2.0 добавляет подсказки типов, но не гарантирует), и размер сам по себе не уменьшается.',
        en: 'Federation extends async chunks to other builds and adds a share scope. API compatibility is checked only at run time (MF 2.0 adds type hints, not guarantees), and size does not shrink by itself.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'chunks-to-load',
      title: { ru: 'Какие чанки загрузить для import()', en: 'Which chunks to load for import()' },
      description: {
        ru: 'После `splitChunks` модули асинхронной группы разложены по нескольким чанкам. Напишите `chunksToLoad(neededModules, chunks, loadedChunks)`:\n\n- `neededModules` — модули, которые нужны для `import()`;\n- `chunks` — `{ [chunkName]: string[] }`, каждый модуль лежит ровно в одном чанке;\n- `loadedChunks` — массив имён уже загруженных чанков.\n\nВерните отсортированный массив имён чанков, которые содержат хотя бы один нужный модуль и ещё не загружены. Если нужного модуля нет ни в одном чанке, бросьте `Error` с текстом `Module not in any chunk: <module>`.',
        en: 'After `splitChunks`, the modules of an async group are spread over several chunks. Write `chunksToLoad(neededModules, chunks, loadedChunks)`:\n\n- `neededModules` are the modules the `import()` needs;\n- `chunks` is `{ [chunkName]: string[] }`, every module is in exactly one chunk;\n- `loadedChunks` is an array of names of already loaded chunks.\n\nReturn a sorted array of names of chunks that contain at least one needed module and are not loaded yet. If a needed module is in no chunk, throw an `Error` with the text `Module not in any chunk: <module>`.',
      },
      difficulty: 1,
      language: 'javascript',
      starter: 'function chunksToLoad(neededModules, chunks, loadedChunks) {\n  return Object.keys(chunks);\n}\n',
      solution: `function chunksToLoad(neededModules, chunks, loadedChunks) {
  const owner = new Map();
  for (const [name, modules] of Object.entries(chunks)) modules.forEach((mod) => owner.set(mod, name));
  const loaded = new Set(loadedChunks);
  const result = new Set();
  for (const mod of neededModules) {
    const name = owner.get(mod);
    if (name === undefined) throw new Error('Module not in any chunk: ' + mod);
    if (!loaded.has(name)) result.add(name);
  }
  return [...result].sort();
}
`,
      tests: `
const chunks = {
  main: ['index', 'react'],
  page: ['page', 'form'],
  'page~settings': ['d3', 'chart'],
  settings: ['settings'],
};

test('loads the page chunk and the shared chunk', () => {
  expect(chunksToLoad(['page', 'form', 'd3', 'chart', 'react'], chunks, ['main'])).toEqual(['page', 'page~settings']);
});

test('skips chunks that are already loaded', () => {
  expect(chunksToLoad(['settings', 'd3'], chunks, ['main', 'page~settings'])).toEqual(['settings']);
});

test('nothing to load', () => {
  expect(chunksToLoad(['react'], chunks, ['main'])).toEqual([]);
});

test('unknown module', () => {
  expect(() => chunksToLoad(['ghost'], chunks, [])).toThrow('Module not in any chunk: ghost');
});
`,
      hints: [
        {
          ru: 'Постройте обратный индекс «модуль → чанк», затем соберите `Set` имён, исключив загруженные.',
          en: 'Build a reverse index module → chunk, then collect a `Set` of names excluding loaded ones.',
        },
      ],
    },
  ],
};
