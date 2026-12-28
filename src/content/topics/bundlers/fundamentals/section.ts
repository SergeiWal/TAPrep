import type { SectionDef } from '../../../types';

export const fundamentals: SectionDef = {
  id: 'fundamentals',
  title: { ru: 'Основы бандлинга', en: 'Bundling fundamentals' },
  summary: {
    ru: 'Зачем бандлить, как строится граф модулей, что такое entry, output, чанки и ассеты и как устроен рантайм бандла.',
    en: 'Why bundle, how the module graph is built, what entry, output, chunks and assets are and how the bundle runtime works.',
  },
  articles: [
    {
      id: 'why-bundle',
      title: { ru: 'Зачем нужен бандлер', en: 'Why bundle' },
      summary: {
        ru: 'Форматы модулей, причины бандлить при нативных ES-модулях и фазы работы бандлера.',
        en: 'Module formats, reasons to bundle despite native ES modules and the phases of a bundler.',
      },
      sources: [
        { title: 'webpack — Concepts', url: 'https://webpack.js.org/concepts/' },
        { title: 'webpack — Why webpack', url: 'https://webpack.js.org/concepts/why-webpack/' },
        { title: 'Rspack — Introduction', url: 'https://rspack.rs/guide/start/introduction' },
      ],
      quiz: [
        {
          id: 'native-esm-still-bundle',
          kind: 'multiple',
          prompt: {
            ru: 'Почему продакшен-приложения бандлят, хотя все браузеры поддерживают `<script type="module">`?',
            en: 'Why are production apps bundled even though every browser supports `<script type="module">`?',
          },
          options: [
            { id: 'a', text: { ru: 'Глубокий граф импортов даёт водопад запросов: браузер узнаёт о зависимостях только после загрузки модуля', en: 'A deep import graph causes a request waterfall: the browser learns about dependencies only after loading a module' } },
            { id: 'b', text: { ru: 'Браузер не умеет разрешать голые спецификаторы вроде `react` без import map', en: 'The browser cannot resolve bare specifiers like `react` without an import map' } },
            { id: 'c', text: { ru: 'Tree shaking и минификация требуют видеть весь граф', en: 'Tree shaking and minification need to see the whole graph' } },
            { id: 'd', text: { ru: 'Нативные ES-модули не поддерживают `import()`', en: 'Native ES modules do not support `import()`' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Водопад запросов, разрешение npm-спецификаторов и оптимизации по всему графу — реальные причины. Динамический `import()` в браузерах работает нативно, так что последний вариант неверен.',
            en: 'The request waterfall, npm specifier resolution and whole-graph optimizations are the real reasons. Dynamic `import()` works natively in browsers, so the last option is false.',
          },
          difficulty: 1,
        },
        {
          id: 'cjs-vs-esm-analysis',
          kind: 'single',
          prompt: {
            ru: 'Почему ES-модули анализируются статически лучше, чем CommonJS?',
            en: 'Why can ES modules be analysed statically better than CommonJS?',
          },
          options: [
            { id: 'a', text: { ru: '`import`/`export` — объявления верхнего уровня со строковыми литералами, их видно без выполнения кода', en: '`import`/`export` are top-level declarations with string literals, visible without running the code' } },
            { id: 'b', text: { ru: 'ES-модули всегда меньше по размеру', en: 'ES modules are always smaller' } },
            { id: 'c', text: { ru: 'CommonJS не поддерживается бандлерами', en: 'Bundlers do not support CommonJS' } },
            { id: 'd', text: { ru: 'ES-модули выполняются синхронно', en: 'ES modules execute synchronously' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`require` — обычный вызов функции: аргумент может быть вычисляемым, вызов может стоять в условии, а `module.exports` можно менять во время выполнения. ESM-импорты и экспорты фиксированы синтаксисом. CommonJS бандлеры поддерживают, просто анализируют хуже.',
            en: '`require` is an ordinary function call: the argument can be computed, the call can sit in a condition, and `module.exports` can change at run time. ESM imports and exports are fixed by syntax. Bundlers do support CommonJS; they just analyse it less precisely.',
          },
          difficulty: 1,
        },
        {
          id: 'compilation-phases',
          kind: 'single',
          prompt: {
            ru: 'В каком порядке идут фазы компиляции webpack/Rspack?',
            en: 'In what order do the webpack/Rspack compilation phases go?',
          },
          options: [
            { id: 'a', text: { ru: 'make (граф модулей) → seal (чанки, оптимизация, ассеты) → emit (запись файлов)', en: 'make (module graph) → seal (chunks, optimization, assets) → emit (write files)' } },
            { id: 'b', text: { ru: 'seal → make → emit', en: 'seal → make → emit' } },
            { id: 'c', text: { ru: 'emit → make → seal', en: 'emit → make → seal' } },
            { id: 'd', text: { ru: 'make → emit → seal', en: 'make → emit → seal' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Сначала нужно построить граф модулей (make), затем его можно разбить на чанки и оптимизировать (seal), и только после этого записать ассеты на диск (emit).',
            en: 'The module graph must be built first (make), then it can be split into chunks and optimized (seal), and only then are the assets written to disk (emit).',
          },
          difficulty: 2,
        },
        {
          id: 'umd-purpose',
          kind: 'single',
          prompt: { ru: 'Для чего нужен формат UMD?', en: 'What is the UMD format for?' },
          options: [
            { id: 'a', text: { ru: 'Одна обёртка, которая работает как AMD, CommonJS или глобальная переменная в зависимости от окружения', en: 'One wrapper that works as AMD, CommonJS or a global variable depending on the environment' } },
            { id: 'b', text: { ru: 'Это формат, который включает tree shaking', en: 'It is a format that enables tree shaking' } },
            { id: 'c', text: { ru: 'Это бинарный формат модулей для WebAssembly', en: 'It is a binary module format for WebAssembly' } },
            { id: 'd', text: { ru: 'Это замена ES-модулей в Node.js', en: 'It replaces ES modules in Node.js' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'UMD определяет окружение во время выполнения и регистрирует модуль подходящим способом. Статически он анализируется плохо, поэтому tree shaking ему не помогает.',
            en: 'UMD detects the environment at run time and registers the module accordingly. It is hard to analyse statically, so it does not help tree shaking.',
          },
          difficulty: 1,
        },
      ],
    },
    {
      id: 'module-graph',
      title: { ru: 'Граф модулей и разрешение путей', en: 'Module graph and resolution' },
      summary: {
        ru: 'Виды зависимостей, алгоритм resolve, поле exports в package.json и циклические импорты.',
        en: 'Dependency kinds, the resolve algorithm, the package.json exports field and circular imports.',
      },
      sources: [
        { title: 'webpack — Module Resolution', url: 'https://webpack.js.org/concepts/module-resolution/' },
        { title: 'webpack — Resolve', url: 'https://webpack.js.org/configuration/resolve/' },
        { title: 'webpack — Dependency Graph', url: 'https://webpack.js.org/concepts/dependency-graph/' },
        { title: 'Rspack — Resolve', url: 'https://rspack.rs/config/resolve' },
      ],
      quiz: [
        {
          id: 'extensions-order',
          kind: 'single',
          prompt: {
            ru: 'В папке лежат `utils.js` и `utils.ts`. Какой файл подключит `import "./utils"` при такой конфигурации?\n\n```js\nresolve: { extensions: [".ts", ".js"] }\n```',
            en: 'A folder contains `utils.js` and `utils.ts`. Which file does `import "./utils"` pick with this config?\n\n```js\nresolve: { extensions: [".ts", ".js"] }\n```',
          },
          options: [
            { id: 'a', text: '`utils.ts`' },
            { id: 'b', text: '`utils.js`' },
            { id: 'c', text: { ru: 'Ошибку: неоднозначный импорт', en: 'An error: the import is ambiguous' } },
            { id: 'd', text: { ru: 'Оба файла', en: 'Both files' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Резолвер перебирает расширения по порядку и останавливается на первом существующем файле. Неоднозначности для него нет — выигрывает первое расширение в списке.',
            en: 'The resolver tries the extensions in order and stops at the first existing file. There is no ambiguity for it: the first extension in the list wins.',
          },
          difficulty: 1,
        },
        {
          id: 'exports-field',
          kind: 'single',
          prompt: {
            ru: 'У пакета `pkg` в `package.json` есть `"exports": { ".": "./index.js" }`. Что произойдёт с `import "pkg/lib/internal.js"`?',
            en: 'Package `pkg` has `"exports": { ".": "./index.js" }` in `package.json`. What happens to `import "pkg/lib/internal.js"`?',
          },
          options: [
            { id: 'a', text: { ru: 'Ошибка разрешения: путь не входит в публичные экспорты', en: 'A resolution error: the path is not among the public exports' } },
            { id: 'b', text: { ru: 'Файл подключится как обычно', en: 'The file is imported as usual' } },
            { id: 'c', text: { ru: 'Подключится `index.js`', en: '`index.js` is imported instead' } },
            { id: 'd', text: { ru: 'Подключится, но с предупреждением', en: 'It is imported with a warning' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Поле `exports` закрывает всё, что в нём не перечислено. Глубокие импорты работают, только если пакет явно объявил соответствующий подпуть.',
            en: 'The `exports` field closes everything it does not list. Deep imports work only when the package declares the matching subpath.',
          },
          difficulty: 2,
        },
        {
          id: 'async-edge',
          kind: 'single',
          prompt: {
            ru: 'Какое ребро графа модулей webpack/Rspack использует как границу нового чанка по умолчанию?',
            en: 'Which module graph edge do webpack/Rspack use as a new chunk boundary by default?',
          },
          options: [
            { id: 'a', text: '`import("./x")`' },
            { id: 'b', text: '`import x from "./x"`' },
            { id: 'c', text: '`require("./x")`' },
            { id: 'd', text: '`export * from "./x"`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Динамический импорт — асинхронное ребро: модуль может понадобиться позже, поэтому его выносят в отдельный чанк. Статические импорты и `require` синхронны — модуль должен быть доступен сразу.',
            en: 'A dynamic import is an asynchronous edge: the module may be needed later, so it goes into a separate chunk. Static imports and `require` are synchronous: the module must be available immediately.',
          },
          difficulty: 1,
        },
        {
          id: 'cycle-runtime',
          kind: 'single',
          prompt: {
            ru: '`a.js` импортирует `b.js`, `b.js` импортирует `a.js` и на верхнем уровне читает `export const name` из `a.js`. Выполнение начинается с `a.js`. Что получит `b.js`?',
            en: '`a.js` imports `b.js`, `b.js` imports `a.js` and reads `export const name` from `a.js` at the top level. Execution starts at `a.js`. What does `b.js` get?',
          },
          options: [
            { id: 'a', text: { ru: '`ReferenceError`: привязка ещё в временной мёртвой зоне', en: 'A `ReferenceError`: the binding is still in the temporal dead zone' } },
            { id: 'b', text: { ru: 'Значение `name`', en: 'The value of `name`' } },
            { id: 'c', text: { ru: 'Сборка падает с ошибкой цикла', en: 'The build fails with a cycle error' } },
            { id: 'd', text: { ru: 'Бесконечный цикл загрузки', en: 'An infinite loading loop' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`b.js` выполняется раньше, чем тело `a.js` дойдёт до `const name`. Для `const` это обращение в TDZ, отсюда `ReferenceError`. Бандлер циклы не запрещает, а кэш модулей не даёт загрузке зациклиться.',
            en: '`b.js` runs before the body of `a.js` reaches `const name`. For a `const` that is a TDZ access, hence a `ReferenceError`. Bundlers do not forbid cycles, and the module cache keeps loading from looping.',
          },
          difficulty: 3,
        },
        {
          id: 'module-identity',
          kind: 'multiple',
          prompt: {
            ru: 'Что входит в идентичность модуля в графе webpack/Rspack?',
            en: 'What makes up a module identity in the webpack/Rspack graph?',
          },
          options: [
            { id: 'a', text: { ru: 'Разрешённый абсолютный путь к файлу', en: 'The resolved absolute file path' } },
            { id: 'b', text: { ru: 'Применённые лоадеры', en: 'The applied loaders' } },
            { id: 'c', text: { ru: 'Query ресурса (`?raw`)', en: 'The resource query (`?raw`)' } },
            { id: 'd', text: { ru: 'Строка запроса в том виде, как её написали в импорте', en: 'The request string exactly as written in the import' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Модуль определяется путём, лоадерами и query. `./a` и `../src/a` из разных файлов дают один модуль, потому что разрешаются в один путь; а `a.svg` и `a.svg?raw` — два разных модуля.',
            en: 'A module is identified by the path, loaders and query. `./a` and `../src/a` from different files are one module because they resolve to one path, while `a.svg` and `a.svg?raw` are two modules.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'topological-order',
          title: { ru: 'Граф зависимостей и топологический порядок', en: 'Dependency graph and topological order' },
          description: {
            ru: 'Напишите `topoOrder(modules, entry)`. `modules` — объект `{ [path]: { deps: string[], code: string } }`. Обойдите граф от `entry` в глубину, заходя в зависимости в порядке `deps`, и верните массив путей: каждая зависимость раньше зависимого, каждый модуль ровно один раз, недостижимые модули не попадают.\n\n- Если зависимость отсутствует в `modules`, бросьте `Error` с сообщением `Missing module: <path>`.\n- Если найден цикл, бросьте `Error` с сообщением `Cycle: a -> b -> a` — путь от первого модуля цикла до повторного входа в него.',
            en: 'Write `topoOrder(modules, entry)`. `modules` is an object `{ [path]: { deps: string[], code: string } }`. Walk the graph depth-first from `entry`, visiting dependencies in `deps` order, and return an array of paths: every dependency before its dependent, every module exactly once, unreachable modules left out.\n\n- If a dependency is missing from `modules`, throw an `Error` with the message `Missing module: <path>`.\n- If there is a cycle, throw an `Error` with the message `Cycle: a -> b -> a`: the path from the first module of the cycle back to it.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function topoOrder(modules, entry) {\n  // your code\n}\n',
          solution: `function topoOrder(modules, entry) {
  const order = [];
  const done = new Set();
  const stack = [];
  const visit = (path) => {
    if (done.has(path)) return;
    const at = stack.indexOf(path);
    if (at !== -1) throw new Error('Cycle: ' + [...stack.slice(at), path].join(' -> '));
    const mod = modules[path];
    if (!mod) throw new Error('Missing module: ' + path);
    stack.push(path);
    for (const dep of mod.deps) visit(dep);
    stack.pop();
    done.add(path);
    order.push(path);
  };
  visit(entry);
  return order;
}
`,
          tests: `
const m = (deps) => ({ deps, code: '' });

test('linear chain', () => {
  expect(topoOrder({ a: m(['b']), b: m(['c']), c: m([]) }, 'a')).toEqual(['c', 'b', 'a']);
});

test('diamond: the shared dependency appears once', () => {
  const modules = { index: m(['left', 'right']), left: m(['shared']), right: m(['shared']), shared: m([]) };
  expect(topoOrder(modules, 'index')).toEqual(['shared', 'left', 'right', 'index']);
});

test('unreachable modules are left out', () => {
  expect(topoOrder({ a: m([]), orphan: m(['a']) }, 'a')).toEqual(['a']);
});

test('reports a cycle with its path', () => {
  const modules = { index: m(['a']), a: m(['b']), b: m(['c']), c: m(['a']) };
  expect(() => topoOrder(modules, 'index')).toThrow('Cycle: a -> b -> c -> a');
});

test('reports a self-import as a cycle', () => {
  expect(() => topoOrder({ a: m(['a']) }, 'a')).toThrow('Cycle: a -> a');
});

test('reports a missing module', () => {
  expect(() => topoOrder({ a: m(['ghost']) }, 'a')).toThrow('Missing module: ghost');
});
`,
          hints: [
            {
              ru: 'Держите стек модулей текущего пути обхода: встреча модуля, который уже в стеке, означает цикл. Модуль добавляйте в результат после обхода его зависимостей (post-order).',
              en: 'Keep a stack of the modules on the current path: meeting a module that is already on it means a cycle. Push a module to the result after visiting its dependencies (post-order).',
            },
          ],
        },
        {
          id: 'resolve-request',
          title: { ru: 'Мини-резолвер', en: 'Mini resolver' },
          description: {
            ru: 'Напишите `resolveRequest(from, request, files, options = {})`, где `from` — абсолютный путь импортирующего файла, `files` — массив существующих абсолютных путей, `options` — `{ extensions = [".js"], alias = {} }`. Верните абсолютный путь или `null`.\n\n1. Alias: если `request` равен ключу alias или начинается с `ключ/`, замените префикс значением alias (это абсолютный путь).\n2. `./` и `../` разрешаются от папки `from`; путь, начинающийся с `/`, абсолютный; остальные запросы ищутся в `/node_modules/<request>`.\n3. Нормализуйте `.` и `..`.\n4. Пробуйте по порядку: путь как есть, затем путь + каждое расширение, затем `путь/index` + каждое расширение.',
            en: 'Write `resolveRequest(from, request, files, options = {})` where `from` is the absolute path of the importing file, `files` an array of existing absolute paths and `options` is `{ extensions = [".js"], alias = {} }`. Return an absolute path or `null`.\n\n1. Alias: if `request` equals an alias key or starts with `key/`, replace that prefix with the alias value (an absolute path).\n2. `./` and `../` resolve against the directory of `from`; a path starting with `/` is absolute; any other request is looked up as `/node_modules/<request>`.\n3. Normalize `.` and `..`.\n4. Try in order: the path as is, then the path + each extension, then `path/index` + each extension.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function resolveRequest(from, request, files, options = {}) {\n  return null;\n}\n',
          solution: `function resolveRequest(from, request, files, options = {}) {
  const { extensions = ['.js'], alias = {} } = options;
  for (const [key, target] of Object.entries(alias)) {
    if (request === key || request.startsWith(key + '/')) {
      request = target + request.slice(key.length);
      break;
    }
  }
  let base;
  if (request.startsWith('./') || request.startsWith('../')) {
    base = from.slice(0, from.lastIndexOf('/')) + '/' + request;
  } else if (request.startsWith('/')) {
    base = request;
  } else {
    base = '/node_modules/' + request;
  }
  const parts = [];
  for (const part of base.split('/')) {
    if (part === '' || part === '.') continue;
    if (part === '..') parts.pop();
    else parts.push(part);
  }
  const path = '/' + parts.join('/');
  const existing = new Set(files);
  const candidates = [path, ...extensions.map((ext) => path + ext), ...extensions.map((ext) => path + '/index' + ext)];
  return candidates.find((candidate) => existing.has(candidate)) ?? null;
}
`,
          tests: `
const files = [
  '/src/app.js',
  '/src/utils.ts',
  '/src/utils.js',
  '/src/components/index.tsx',
  '/src/styles/main.css',
  '/node_modules/react/index.js',
  '/node_modules/lodash/debounce.js',
];

test('relative path with an extension list', () => {
  expect(resolveRequest('/src/app.js', './utils', files, { extensions: ['.ts', '.js'] })).toBe('/src/utils.ts');
});

test('extension order decides', () => {
  expect(resolveRequest('/src/app.js', './utils', files, { extensions: ['.js', '.ts'] })).toBe('/src/utils.js');
});

test('exact path wins', () => {
  expect(resolveRequest('/src/app.js', './styles/main.css', files)).toBe('/src/styles/main.css');
});

test('directory index', () => {
  expect(resolveRequest('/src/app.js', './components', files, { extensions: ['.ts', '.tsx'] })).toBe('/src/components/index.tsx');
});

test('parent directory', () => {
  expect(resolveRequest('/src/components/index.tsx', '../utils', files)).toBe('/src/utils.js');
});

test('bare specifiers go to node_modules', () => {
  expect(resolveRequest('/src/app.js', 'react', files)).toBe('/node_modules/react/index.js');
  expect(resolveRequest('/src/app.js', 'lodash/debounce', files)).toBe('/node_modules/lodash/debounce.js');
});

test('alias replaces a prefix', () => {
  expect(resolveRequest('/src/components/index.tsx', '@/utils', files, { alias: { '@': '/src' } })).toBe('/src/utils.js');
});

test('alias needs a whole segment', () => {
  expect(resolveRequest('/src/app.js', '@scope/pkg', files, { alias: { '@': '/src' } })).toBe(null);
});

test('not found', () => {
  expect(resolveRequest('/src/app.js', './missing', files)).toBe(null);
});
`,
          hints: [
            {
              ru: 'Соберите базовый путь, разбейте его по `/`, выбросьте пустые части и `.`, а на `..` удаляйте последнюю часть. Затем проверьте кандидатов по `Set` существующих файлов.',
              en: 'Build the base path, split it by `/`, drop empty parts and `.`, pop the last part on `..`. Then check the candidates against a `Set` of existing files.',
            },
          ],
        },
      ],
    },
    {
      id: 'entry-output-chunks',
      title: { ru: 'Entry, output, чанки и ассеты', en: 'Entry, output, chunks and assets' },
      summary: {
        ru: 'Термины модуль, чанк, ассет и бандл; настройка entry и output, плейсхолдеры имён, publicPath, mode и target.',
        en: 'The terms module, chunk, asset and bundle; entry and output config, file name placeholders, publicPath, mode and target.',
      },
      sources: [
        { title: 'webpack — Entry Points', url: 'https://webpack.js.org/concepts/entry-points/' },
        { title: 'webpack — Output', url: 'https://webpack.js.org/configuration/output/' },
        { title: 'webpack — Mode', url: 'https://webpack.js.org/configuration/mode/' },
        { title: 'webpack — Glossary', url: 'https://webpack.js.org/glossary/' },
        { title: 'Rspack — Output', url: 'https://rspack.rs/config/output' },
      ],
      quiz: [
        {
          id: 'chunk-vs-asset',
          kind: 'single',
          prompt: { ru: 'Чем чанк отличается от ассета?', en: 'How does a chunk differ from an asset?' },
          options: [
            { id: 'a', text: { ru: 'Чанк — внутренняя группа модулей компиляции; ассет — записанный файл. Один чанк может дать несколько ассетов', en: 'A chunk is an internal group of modules in the compilation; an asset is an emitted file. One chunk can produce several assets' } },
            { id: 'b', text: { ru: 'Это синонимы', en: 'They are synonyms' } },
            { id: 'c', text: { ru: 'Ассет — группа чанков', en: 'An asset is a group of chunks' } },
            { id: 'd', text: { ru: 'Чанки бывают только асинхронными', en: 'Chunks are always asynchronous' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Из одного чанка получаются, например, `.js`, извлечённый `.css` и `.map`. Чанки бывают и начальными (entry), и асинхронными.',
            en: 'One chunk can yield a `.js`, an extracted `.css` and a `.map`. Chunks can be initial (entry) as well as async.',
          },
          difficulty: 1,
        },
        {
          id: 'public-path-error',
          kind: 'single',
          prompt: {
            ru: 'После выкладки на CDN главный бандл грузится, но при переходе на страницу появляется `ChunkLoadError`. Что вероятнее всего настроено неверно?',
            en: 'After deploying to a CDN the main bundle loads, but navigating to a page throws `ChunkLoadError`. What is most likely misconfigured?',
          },
          options: [
            { id: 'a', text: '`output.publicPath`' },
            { id: 'b', text: '`resolve.extensions`' },
            { id: 'c', text: '`mode`' },
            { id: 'd', text: '`optimization.minimize`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Асинхронные чанки рантайм загружает по адресу `publicPath + имя файла`. Главный бандл подключён тегом в HTML и от `publicPath` не зависит, поэтому он грузится, а чанки — нет.',
            en: 'The runtime loads async chunks from `publicPath + file name`. The main bundle is referenced by a tag in the HTML and does not depend on `publicPath`, so it loads while the chunks do not.',
          },
          difficulty: 2,
        },
        {
          id: 'fullhash-vs-contenthash',
          kind: 'single',
          prompt: {
            ru: 'Почему для долгосрочного кэширования используют `[contenthash]`, а не `[fullhash]`?',
            en: 'Why is `[contenthash]` used for long-term caching rather than `[fullhash]`?',
          },
          options: [
            { id: 'a', text: { ru: '`[fullhash]` меняется у всех файлов при любом изменении в сборке', en: '`[fullhash]` changes for every file on any change in the build' } },
            { id: 'b', text: { ru: '`[fullhash]` не поддерживается в продакшене', en: '`[fullhash]` is not supported in production' } },
            { id: 'c', text: { ru: '`[contenthash]` короче', en: '`[contenthash]` is shorter' } },
            { id: 'd', text: { ru: '`[fullhash]` нельзя использовать в `filename`', en: '`[fullhash]` cannot be used in `filename`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`[fullhash]` — хеш всей компиляции, одинаковый для всех файлов. Изменение одного модуля сбрасывает кэш всех файлов. `[contenthash]` считается по содержимому конкретного ассета.',
            en: '`[fullhash]` is the hash of the whole compilation, the same for all files. Changing one module busts the cache of every file. `[contenthash]` is computed from the content of one asset.',
          },
          difficulty: 1,
        },
        {
          id: 'production-defaults',
          kind: 'multiple',
          prompt: {
            ru: 'Что включает `mode: "production"` по умолчанию?',
            en: 'What does `mode: "production"` enable by default?',
          },
          options: [
            { id: 'a', text: { ru: 'Минификацию', en: 'Minification' } },
            { id: 'b', text: { ru: '`process.env.NODE_ENV === "production"` в коде', en: '`process.env.NODE_ENV === "production"` in the code' } },
            { id: 'c', text: { ru: 'Tree shaking через `usedExports` и `sideEffects`', en: 'Tree shaking via `usedExports` and `sideEffects`' } },
            { id: 'd', text: { ru: 'Hot Module Replacement', en: 'Hot Module Replacement' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Продакшен-режим включает минификацию, подстановку `NODE_ENV`, tree shaking, scope hoisting и детерминированные id. HMR — инструмент разработки, его включает dev-сервер.',
            en: 'Production mode enables minification, `NODE_ENV` substitution, tree shaking, scope hoisting and deterministic ids. HMR is a development tool; the dev server enables it.',
          },
          difficulty: 1,
        },
        {
          id: 'depend-on',
          kind: 'single',
          prompt: {
            ru: 'Что делает `dependOn` в описании точки входа?',
            en: 'What does `dependOn` do in an entry description?',
          },
          options: [
            { id: 'a', text: { ru: 'Объявляет, что точка входа загружается после другой, и не дублирует её модули', en: 'Declares that the entry loads after another one and does not duplicate its modules' } },
            { id: 'b', text: { ru: 'Делает точку входа асинхронным чанком', en: 'Turns the entry into an async chunk' } },
            { id: 'c', text: { ru: 'Добавляет зависимость в `package.json`', en: 'Adds a dependency to `package.json`' } },
            { id: 'd', text: { ru: 'Задаёт порядок записи файлов на диск', en: 'Sets the order of writing files to disk' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`dependOn: "shared"` говорит компилятору, что модули `shared` уже будут загружены, поэтому в зависимый entry-чанк они не копируются.',
            en: '`dependOn: "shared"` tells the compiler that the modules of `shared` will already be loaded, so they are not copied into the dependent entry chunk.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'asset-modules',
      title: { ru: 'Asset-модули', en: 'Asset modules' },
      summary: {
        ru: 'Типы asset/resource, asset/inline, asset/source и asset, порог встраивания и new URL(…, import.meta.url).',
        en: 'The asset/resource, asset/inline, asset/source and asset types, the inlining threshold and new URL(…, import.meta.url).',
      },
      sources: [
        { title: 'webpack — Asset Modules', url: 'https://webpack.js.org/guides/asset-modules/' },
        { title: 'Rspack — Asset modules', url: 'https://rspack.rs/guide/features/asset-module' },
      ],
      quiz: [
        {
          id: 'asset-type-replaces',
          kind: 'single',
          prompt: {
            ru: 'Какой тип asset-модуля заменяет `file-loader`?',
            en: 'Which asset module type replaces `file-loader`?',
          },
          options: [
            { id: 'a', text: '`asset/resource`' },
            { id: 'b', text: '`asset/inline`' },
            { id: 'c', text: '`asset/source`' },
            { id: 'd', text: '`javascript/auto`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`asset/resource` записывает файл и экспортирует его URL — как `file-loader`. `asset/inline` заменяет `url-loader`, `asset/source` — `raw-loader`.',
            en: '`asset/resource` emits a file and exports its URL, like `file-loader`. `asset/inline` replaces `url-loader`, `asset/source` replaces `raw-loader`.',
          },
          difficulty: 1,
        },
        {
          id: 'asset-auto-choice',
          kind: 'single',
          prompt: {
            ru: 'Правило `{ test: /\\.png$/, type: "asset" }` без других опций. Картинка весит 20 КБ. Что экспортирует модуль?',
            en: 'Rule `{ test: /\\.png$/, type: "asset" }` with no other options. The image is 20 KB. What does the module export?',
          },
          options: [
            { id: 'a', text: { ru: 'URL записанного файла', en: 'The URL of an emitted file' } },
            { id: 'b', text: { ru: '`data:` URI в base64', en: 'A base64 `data:` URI' } },
            { id: 'c', text: { ru: 'Содержимое файла строкой', en: 'The file content as a string' } },
            { id: 'd', text: { ru: 'Ничего, нужен лоадер', en: 'Nothing, a loader is required' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Порог по умолчанию — 8 КБ. Файл больше порога записывается отдельно, и модуль экспортирует его URL. Встраиваются только файлы меньше порога.',
            en: 'The default threshold is 8 KB. A file above it is emitted separately and the module exports its URL. Only files below the threshold are inlined.',
          },
          difficulty: 1,
        },
        {
          id: 'inline-costs',
          kind: 'multiple',
          prompt: {
            ru: 'Чем плохо встраивание больших картинок в JS-чанк?',
            en: 'What is wrong with inlining large images into a JS chunk?',
          },
          options: [
            { id: 'a', text: { ru: 'base64 примерно на треть больше двоичного файла', en: 'base64 is about a third larger than the binary' } },
            { id: 'b', text: { ru: 'Изменение картинки инвалидирует кэш всего чанка', en: 'Changing the image invalidates the cache of the whole chunk' } },
            { id: 'c', text: { ru: 'Картинку нельзя загрузить лениво или параллельно', en: 'The image cannot be loaded lazily or in parallel' } },
            { id: 'd', text: { ru: 'Браузеры не показывают `data:` URI', en: 'Browsers do not display `data:` URIs' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Встраивание увеличивает размер, связывает кэш картинки и кода и лишает браузер ленивой и параллельной загрузки. `data:` URI браузеры показывают нормально.',
            en: 'Inlining increases size, ties the cache of the image to the code and removes lazy and parallel loading. Browsers display `data:` URIs fine.',
          },
          difficulty: 2,
        },
        {
          id: 'new-url-asset',
          kind: 'single',
          prompt: {
            ru: 'Что делают webpack 5 и Rspack с `new URL("./hero.webp", import.meta.url)`?',
            en: 'What do webpack 5 and Rspack do with `new URL("./hero.webp", import.meta.url)`?',
          },
          options: [
            { id: 'a', text: { ru: 'Распознают зависимость-ассет, записывают файл и подставляют его итоговый URL', en: 'Recognize an asset dependency, emit the file and substitute its final URL' } },
            { id: 'b', text: { ru: 'Оставляют код без изменений, файл не копируется', en: 'Leave the code as is; the file is not copied' } },
            { id: 'c', text: { ru: 'Встраивают файл как строку', en: 'Inline the file as a string' } },
            { id: 'd', text: { ru: 'Выдают ошибку: `import.meta` не поддерживается', en: 'Fail: `import.meta` is not supported' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Этот шаблон — стандартный способ сослаться на файл рядом с модулем. Бандлер видит его статически, добавляет ассет в граф и переписывает URL с учётом `publicPath`.',
            en: 'This pattern is the standard way to reference a file next to a module. The bundler sees it statically, adds the asset to the graph and rewrites the URL with `publicPath`.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'runtime',
      title: { ru: 'Рантайм бандла', en: 'The bundle runtime' },
      summary: {
        ru: 'Как устроены __webpack_require__, кэш модулей, живые привязки и JSONP-загрузка чанков.',
        en: 'How __webpack_require__, the module cache, live bindings and JSONP chunk loading work.',
      },
      sources: [
        { title: 'webpack — Manifest and runtime', url: 'https://webpack.js.org/concepts/manifest/' },
        { title: 'webpack — Module Methods', url: 'https://webpack.js.org/api/module-methods/' },
        { title: 'webpack — Output: chunkLoadingGlobal, uniqueName', url: 'https://webpack.js.org/configuration/output/#outputuniquename' },
      ],
      quiz: [
        {
          id: 'cache-before-run',
          kind: 'single',
          prompt: {
            ru: 'Почему `__webpack_require__` записывает модуль в кэш до выполнения его функции?',
            en: 'Why does `__webpack_require__` put a module into the cache before running its function?',
          },
          options: [
            { id: 'a', text: { ru: 'Чтобы циклический `require` вернул уже созданный объект экспортов вместо бесконечной рекурсии', en: 'So that a circular `require` returns the already created exports object instead of recursing forever' } },
            { id: 'b', text: { ru: 'Чтобы ускорить минификацию', en: 'To speed up minification' } },
            { id: 'c', text: { ru: 'Чтобы модуль выполнился дважды', en: 'So that the module executes twice' } },
            { id: 'd', text: { ru: 'Так требует спецификация CommonJS для браузеров', en: 'The CommonJS spec for browsers requires it' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Если бы модуль попадал в кэш после выполнения, цикл `a → b → a` снова запускал бы `a`. Ранняя запись даёт повторному вызову частично заполненный `exports`.',
            en: 'If the module entered the cache after running, the cycle `a → b → a` would start `a` again. Early registration gives the repeated call a partially filled `exports`.',
          },
          difficulty: 2,
        },
        {
          id: 'live-binding',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код после бандлинга (ESM, без scope hoisting)?\n\n```js\n// counter.js\nexport let count = 0;\nexport const inc = () => { count++; };\n// index.js\nimport { count, inc } from "./counter";\ninc();\nconsole.log(count);\n```',
            en: 'What does the code print after bundling (ESM, no scope hoisting)?\n\n```js\n// counter.js\nexport let count = 0;\nexport const inc = () => { count++; };\n// index.js\nimport { count, inc } from "./counter";\ninc();\nconsole.log(count);\n```',
          },
          options: [
            { id: 'a', text: '`1`' },
            { id: 'b', text: '`0`' },
            { id: 'c', text: '`undefined`' },
            { id: 'd', text: '`TypeError`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Экспорт превращается в геттер через `__webpack_require__.d`, и каждое чтение `count` идёт в живую переменную модуля. Поэтому бандл сохраняет семантику ESM: выведется `1`.',
            en: 'The export becomes a getter via `__webpack_require__.d`, and every read of `count` reaches the live module variable. The bundle keeps ESM semantics: it prints `1`.',
          },
          difficulty: 2,
        },
        {
          id: 'jsonp-push',
          kind: 'single',
          prompt: {
            ru: 'Что делает файл асинхронного чанка, когда браузер его выполняет?',
            en: 'What does an async chunk file do when the browser executes it?',
          },
          options: [
            { id: 'a', text: { ru: 'Кладёт свои функции модулей в глобальный массив, `push` которого перехватил рантайм', en: 'Pushes its module functions into a global array whose `push` the runtime has intercepted' } },
            { id: 'b', text: { ru: 'Сразу выполняет все свои модули', en: 'Executes all its modules immediately' } },
            { id: 'c', text: { ru: 'Заменяет главный бандл', en: 'Replaces the main bundle' } },
            { id: 'd', text: { ru: 'Отправляет модули на сервер', en: 'Sends the modules to the server' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Чанк только регистрирует модули. Перехваченный `push` копирует их в таблицу модулей и выполняет promise загрузки, а выполнение модуля начнётся, когда его запросит `__webpack_require__`.',
            en: 'A chunk only registers modules. The intercepted `push` copies them into the module table and resolves the loading promise; a module runs when `__webpack_require__` asks for it.',
          },
          difficulty: 2,
        },
        {
          id: 'unique-name',
          kind: 'single',
          prompt: {
            ru: 'На одной странице два независимо собранных приложения, и модули одного иногда «подменяются» модулями другого. Что поможет?',
            en: 'Two independently built apps run on one page, and modules of one sometimes get replaced by the other. What helps?',
          },
          options: [
            { id: 'a', text: { ru: 'Разные `output.uniqueName` (или `chunkLoadingGlobal`) у приложений', en: 'Different `output.uniqueName` (or `chunkLoadingGlobal`) for the apps' } },
            { id: 'b', text: { ru: '`mode: "production"`', en: '`mode: "production"`' } },
            { id: 'c', text: { ru: '`resolve.alias`', en: '`resolve.alias`' } },
            { id: 'd', text: { ru: 'Отключить минификацию', en: 'Disable minification' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Оба рантайма используют одну глобальную переменную для JSONP-загрузки, и чанки с одинаковыми id попадают не в тот рантайм. Уникальное имя разводит глобальные переменные.',
            en: 'Both runtimes use the same global for JSONP loading, and chunks with equal ids land in the wrong runtime. A unique name separates the globals.',
          },
          difficulty: 3,
        },
      ],
      tasks: [
        {
          id: 'mini-bundler',
          title: { ru: 'Мини-бандлер с рантаймом', en: 'Mini bundler with a runtime' },
          description: {
            ru: 'Напишите `bundle(modules, entry)`, которая возвращает **строку** с JavaScript-кодом. `modules` — объект `{ [id]: { code } }`, где `code` — тело CommonJS-модуля, использующее `require(id)`, `module` и `exports`; id в `require` совпадают с ключами `modules`.\n\nТест выполняет результат как `new Function(code)()`, и этот вызов должен **вернуть** `module.exports` модуля `entry`. Требования рантайма:\n\n- каждый модуль обёрнут в функцию `(module, exports, require)`;\n- модуль выполняется один раз, повторный `require` возвращает тот же объект;\n- модуль попадает в кэш до выполнения, поэтому циклы видят частичные экспорты;\n- `require` неизвестного id бросает `Error` с текстом `Cannot find module <id>`.\n\nId и код безопасно встраиваются через `JSON.stringify` (для id) и как тело функции (для кода).',
            en: 'Write `bundle(modules, entry)` that returns a JavaScript **string**. `modules` is an object `{ [id]: { code } }` where `code` is a CommonJS module body using `require(id)`, `module` and `exports`; ids passed to `require` equal the keys of `modules`.\n\nThe test runs the result as `new Function(code)()`, and that call must **return** the `module.exports` of `entry`. Runtime requirements:\n\n- every module is wrapped in a function `(module, exports, require)`;\n- a module runs once and a repeated `require` returns the same object;\n- a module enters the cache before it runs, so cycles see partial exports;\n- `require` of an unknown id throws an `Error` with the text `Cannot find module <id>`.\n\nEmbed ids safely with `JSON.stringify` and the code as a function body.',
          },
          difficulty: 3,
          language: 'javascript',
          starter: 'function bundle(modules, entry) {\n  // return the source code of the bundle\n}\n',
          solution: `function bundle(modules, entry) {
  const table = Object.entries(modules)
    .map(([id, mod]) => JSON.stringify(id) + ': function (module, exports, require) {\\n' + mod.code + '\\n}')
    .join(',\\n');
  return [
    'var modules = {' + table + '};',
    'var cache = {};',
    'function load(id) {',
    '  if (Object.prototype.hasOwnProperty.call(cache, id)) return cache[id].exports;',
    '  if (!Object.prototype.hasOwnProperty.call(modules, id)) throw new Error("Cannot find module " + id);',
    '  var module = (cache[id] = { exports: {} });',
    '  modules[id](module, module.exports, load);',
    '  return module.exports;',
    '}',
    'return load(' + JSON.stringify(entry) + ');',
  ].join('\\n');
}
`,
          tests: `
const run = (modules, entry) => new Function(bundle(modules, entry))();

test('returns the exports of the entry', () => {
  const modules = {
    './math.js': { code: 'exports.add = (a, b) => a + b;' },
    './index.js': { code: 'const math = require("./math.js"); module.exports = math.add(2, 3);' },
  };
  expect(run(modules, './index.js')).toBe(5);
});

test('a module runs once and its exports are shared', () => {
  const modules = {
    store: { code: 'exports.items = [];' },
    a: { code: 'require("store").items.push("a");' },
    b: { code: 'require("store").items.push("b");' },
    main: { code: 'require("a"); require("b"); require("a"); module.exports = require("store").items;' },
  };
  expect(run(modules, 'main')).toEqual(['a', 'b']);
});

test('cycles see partial exports instead of looping', () => {
  const modules = {
    a: { code: 'exports.early = 1; const b = require("b"); exports.fromB = b.sawEarly;' },
    b: { code: 'const a = require("a"); exports.sawEarly = a.early;' },
  };
  expect(run(modules, 'a')).toEqual({ early: 1, fromB: 1 });
});

test('module.exports can be replaced', () => {
  const modules = {
    greet: { code: 'module.exports = function (name) { return "hi " + name; };' },
    main: { code: 'module.exports = require("greet")("ann");' },
  };
  expect(run(modules, 'main')).toBe('hi ann');
});

test('ids with quotes are embedded safely', () => {
  const modules = {
    'weird"id': { code: 'module.exports = 42;' },
    main: { code: 'module.exports = require(\\'weird"id\\');' },
  };
  expect(run(modules, 'main')).toBe(42);
});

test('unknown module throws', () => {
  const modules = { main: { code: 'require("ghost");' } };
  expect(() => run(modules, 'main')).toThrow('Cannot find module ghost');
});

test('modules do not leak into each other scope', () => {
  const modules = {
    a: { code: 'var secret = 1; module.exports = typeof secret;' },
    main: { code: 'require("a"); module.exports = typeof secret;' },
  };
  expect(run(modules, 'main')).toBe('undefined');
});
`,
          hints: [
            {
              ru: 'Сгенерируйте объект `{ "id": function (module, exports, require) { …код… } }`, кэш и функцию `load(id)`, которая создаёт `{ exports: {} }`, кладёт его в кэш и только потом вызывает функцию модуля.',
              en: 'Generate an object `{ "id": function (module, exports, require) { …code… } }`, a cache and a `load(id)` function that creates `{ exports: {} }`, puts it into the cache and only then calls the module function.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'runtime-and-graph',
      kind: 'single',
      prompt: {
        ru: 'Граф модулей содержит цикл `a → b → a`. Что произойдёт при сборке и выполнении?',
        en: 'The module graph contains a cycle `a → b → a`. What happens at build and run time?',
      },
      options: [
        { id: 'a', text: { ru: 'Сборка проходит, каждый модуль включается один раз; при выполнении один из модулей может увидеть неполные экспорты другого', en: 'The build succeeds and each module is included once; at run time one module may see the other\'s incomplete exports' } },
        { id: 'b', text: { ru: 'Сборка падает с ошибкой', en: 'The build fails' } },
        { id: 'c', text: { ru: 'Модули дублируются в бандле', en: 'The modules are duplicated in the bundle' } },
        { id: 'd', text: { ru: 'Браузер зависает в бесконечном цикле', en: 'The browser hangs in an infinite loop' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Граф допускает циклы, модуль идентифицируется один раз. Рантайм кладёт модуль в кэш до выполнения, поэтому зацикливания нет, но порядок инициализации может дать `undefined` или TDZ-ошибку.',
        en: 'The graph allows cycles and a module is identified once. The runtime caches a module before running it, so there is no loop, but the initialization order may give `undefined` or a TDZ error.',
      },
      difficulty: 2,
    },
    {
      id: 'what-changes-chunk-url',
      kind: 'multiple',
      prompt: {
        ru: 'От чего зависит URL, по которому рантайм загружает асинхронный чанк?',
        en: 'What does the URL the runtime uses to load an async chunk depend on?',
      },
      options: [
        { id: 'a', text: '`output.publicPath`' },
        { id: 'b', text: '`output.chunkFilename`' },
        { id: 'c', text: { ru: 'Id чанка и его `[contenthash]`', en: 'The chunk id and its `[contenthash]`' } },
        { id: 'd', text: '`resolve.extensions`' },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Рантайм складывает `publicPath` и имя файла, построенное по шаблону `chunkFilename` из id и хеша. `resolve.extensions` влияет только на разрешение импортов во время сборки.',
        en: 'The runtime joins `publicPath` and the file name built from the `chunkFilename` template with the id and hash. `resolve.extensions` only affects import resolution at build time.',
      },
      difficulty: 2,
    },
    {
      id: 'asset-in-graph',
      kind: 'single',
      prompt: {
        ru: '`import logo from "./logo.png"` с `type: "asset/resource"`. Что окажется в JS-чанке?',
        en: '`import logo from "./logo.png"` with `type: "asset/resource"`. What ends up in the JS chunk?',
      },
      options: [
        { id: 'a', text: { ru: 'Крошечный модуль, экспортирующий строку URL; сама картинка — отдельный ассет', en: 'A tiny module exporting a URL string; the image itself is a separate asset' } },
        { id: 'b', text: { ru: 'Байты картинки в base64', en: 'The image bytes in base64' } },
        { id: 'c', text: { ru: 'Ничего, импорт удаляется', en: 'Nothing, the import is removed' } },
        { id: 'd', text: { ru: 'Тег `<img>`', en: 'An `<img>` tag' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Картинка — модуль графа, но её содержимое записывается отдельным файлом. В чанк попадает модуль из одной строки: `module.exports = __webpack_require__.p + "hash.png"`.',
        en: 'The image is a graph module, but its content is emitted as a separate file. The chunk gets a one-line module: `module.exports = __webpack_require__.p + "hash.png"`.',
      },
      difficulty: 1,
    },
  ],
  tasks: [
    {
      id: 'plan-output',
      title: { ru: 'План вывода: JS-модули и ассеты', en: 'Output plan: JS modules and assets' },
      description: {
        ru: 'Напишите `planOutput(modules, entry, maxInlineSize = 8192)`. `modules` — `{ [path]: { type: "js" | "asset", deps: string[], size?: number } }`. Обойдите граф от `entry` в глубину (зависимости в порядке `deps`, циклы допустимы — посещайте модуль один раз) и верните объект:\n\n- `js` — пути JS-модулей в post-order (зависимости раньше зависимых);\n- `inlined` — ассеты с `size < maxInlineSize`, в порядке первого посещения;\n- `emitted` — остальные ассеты, в порядке первого посещения.\n\nНедостижимые модули не включаются.',
        en: 'Write `planOutput(modules, entry, maxInlineSize = 8192)`. `modules` is `{ [path]: { type: "js" | "asset", deps: string[], size?: number } }`. Walk the graph depth-first from `entry` (dependencies in `deps` order; cycles are allowed — visit a module once) and return an object:\n\n- `js` — paths of JS modules in post-order (dependencies before dependents);\n- `inlined` — assets with `size < maxInlineSize`, in first-visit order;\n- `emitted` — the other assets, in first-visit order.\n\nUnreachable modules are left out.',
      },
      difficulty: 2,
      language: 'javascript',
      starter: 'function planOutput(modules, entry, maxInlineSize = 8192) {\n  return { js: [], inlined: [], emitted: [] };\n}\n',
      solution: `function planOutput(modules, entry, maxInlineSize = 8192) {
  const result = { js: [], inlined: [], emitted: [] };
  const seen = new Set();
  const visit = (path) => {
    if (seen.has(path)) return;
    seen.add(path);
    const mod = modules[path];
    if (mod.type === 'asset') {
      (mod.size < maxInlineSize ? result.inlined : result.emitted).push(path);
      return;
    }
    for (const dep of mod.deps) visit(dep);
    result.js.push(path);
  };
  visit(entry);
  return result;
}
`,
      tests: `
const modules = {
  'index.js': { type: 'js', deps: ['header.js', 'footer.js'] },
  'header.js': { type: 'js', deps: ['logo.svg', 'hero.jpg', 'utils.js'] },
  'footer.js': { type: 'js', deps: ['utils.js', 'icon.png'] },
  'utils.js': { type: 'js', deps: [] },
  'logo.svg': { type: 'asset', deps: [], size: 1200 },
  'hero.jpg': { type: 'asset', deps: [], size: 240000 },
  'icon.png': { type: 'asset', deps: [], size: 8192 },
  'unused.png': { type: 'asset', deps: [], size: 10 },
};

test('JS modules in post-order', () => {
  expect(planOutput(modules, 'index.js').js).toEqual(['utils.js', 'header.js', 'footer.js', 'index.js']);
});

test('small assets are inlined, the threshold itself is emitted', () => {
  const plan = planOutput(modules, 'index.js');
  expect(plan.inlined).toEqual(['logo.svg']);
  expect(plan.emitted).toEqual(['hero.jpg', 'icon.png']);
});

test('custom threshold', () => {
  const plan = planOutput(modules, 'index.js', 300000);
  expect(plan.inlined).toEqual(['logo.svg', 'hero.jpg', 'icon.png']);
  expect(plan.emitted).toEqual([]);
});

test('cycles are visited once', () => {
  const cyclic = {
    a: { type: 'js', deps: ['b'] },
    b: { type: 'js', deps: ['a', 'pic'] },
    pic: { type: 'asset', deps: [], size: 1 },
  };
  expect(planOutput(cyclic, 'a')).toEqual({ js: ['b', 'a'], inlined: ['pic'], emitted: [] });
});
`,
      hints: [
        {
          ru: 'Один обход в глубину с множеством `seen`: ассет кладите в нужный список сразу при посещении, JS-модуль — после обхода его зависимостей.',
          en: 'One depth-first walk with a `seen` set: put an asset into its list on visit and a JS module after visiting its dependencies.',
        },
      ],
    },
  ],
};
