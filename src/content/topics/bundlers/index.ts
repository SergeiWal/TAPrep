import type { TopicDef } from '../../types';
import { fundamentals } from './fundamentals/section';
import { loadersPlugins } from './loaders-plugins/section';
import { codeSplitting } from './code-splitting/section';
import { optimization } from './optimization/section';
import { cachingPerformance } from './caching-performance/section';
import { devExperience } from './dev-experience/section';
import { rspack } from './rspack/section';

export const bundlers: TopicDef = {
  id: 'bundlers',
  title: { ru: 'Бандлеры: Rspack и Webpack', en: 'Bundlers: Rspack & Webpack' },
  summary: {
    ru: 'Как устроены бандлеры: граф модулей, лоадеры, плагины, code splitting, tree shaking, HMR, Module Federation.',
    en: 'How bundlers work: module graph, loaders, plugins, code splitting, tree shaking, HMR, Module Federation.',
  },
  badge: 'Bn',
  hue: 20,
  sections: [fundamentals, loadersPlugins, codeSplitting, optimization, cachingPerformance, devExperience, rspack],
  quiz: [
    {
      id: 'whole-library-shipped',
      kind: 'multiple',
      prompt: {
        ru: 'Приложение использует одну функцию библиотеки, но в продакшен-бандле она лежит целиком. Какие причины возможны?',
        en: 'An app uses one function of a library, yet the whole library is in the production bundle. Which causes are possible?',
      },
      options: [
        { id: 'a', text: { ru: 'Библиотека опубликована только в CommonJS', en: 'The library is published as CommonJS only' } },
        { id: 'b', text: { ru: 'Импорт идёт через barrel-файл, а `sideEffects` не объявлен', en: 'The import goes through a barrel file and `sideEffects` is not declared' } },
        { id: 'c', text: { ru: 'Пространство имён библиотеки передаётся дальше как значение', en: 'The library namespace is passed around as a value' } },
        { id: 'd', text: { ru: 'Включён `moduleIds: "deterministic"`', en: '`moduleIds: "deterministic"` is on' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Tree shaking нужна статическая структура ESM, флаг `sideEffects`, чтобы пропустить модули barrel-файла, и статический доступ к экспортам. Способ назначения id влияет на кэширование, а не на удаление кода.',
        en: 'Tree shaking needs ESM static structure, the `sideEffects` flag to skip the modules of a barrel, and static access to exports. The id strategy affects caching, not code removal.',
      },
      difficulty: 2,
    },
    {
      id: 'pipeline-order',
      kind: 'single',
      prompt: {
        ru: 'Какой порядок шагов соответствует продакшен-сборке webpack/Rspack?',
        en: 'Which order of steps matches a webpack/Rspack production build?',
      },
      options: [
        { id: 'a', text: { ru: 'resolve и лоадеры → граф модулей → граф чанков и splitChunks → пометка экспортов и конкатенация → хеши → processAssets (минификация) → emit', en: 'resolve and loaders → module graph → chunk graph and splitChunks → export marking and concatenation → hashes → processAssets (minification) → emit' } },
        { id: 'b', text: { ru: 'минификация → лоадеры → граф модулей → emit', en: 'minification → loaders → module graph → emit' } },
        { id: 'c', text: { ru: 'граф чанков → resolve → лоадеры → хеши', en: 'chunk graph → resolve → loaders → hashes' } },
        { id: 'd', text: { ru: 'emit → processAssets → seal → make', en: 'emit → processAssets → seal → make' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Фаза make строит граф (resolve, лоадеры, парсинг), seal превращает его в чанки, оптимизирует и считает хеши, `processAssets` минифицирует готовые ассеты, `emit` записывает их.',
        en: 'The make phase builds the graph (resolve, loaders, parsing), seal turns it into chunks, optimizes and hashes, `processAssets` minifies the finished assets and `emit` writes them.',
      },
      difficulty: 2,
    },
    {
      id: 'one-util-change',
      kind: 'single',
      prompt: {
        ru: 'Поменяли одну строку в `utils/format.js`, который импортируют десять компонентов. Что пересчитается в продакшене при детерминированных id и отдельном runtime-чанке?',
        en: 'One line changed in `utils/format.js`, imported by ten components. What changes in production with deterministic ids and a separate runtime chunk?',
      },
      options: [
        { id: 'a', text: { ru: 'Хеш чанка, где лежит `format.js`, и runtime-чанка; чанки импортирующих компонентов не меняются, если `format.js` не лежит в них', en: 'The hash of the chunk containing `format.js` and of the runtime chunk; the importers\' chunks do not change unless `format.js` is in them' } },
        { id: 'b', text: { ru: 'Хеши всех чанков', en: 'The hashes of all chunks' } },
        { id: 'c', text: { ru: 'Хеши чанков всех десяти импортирующих компонентов', en: 'The hashes of the chunks of all ten importing components' } },
        { id: 'd', text: { ru: 'Ничего, пока не изменится `package.json`', en: 'Nothing until `package.json` changes' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Импортирующие модули ссылаются на `format.js` по стабильному id, их код не меняется. Меняется содержимое чанка с `format.js`, а значит, его имя и таблица имён в рантайме. В HMR, напротив, обновление всплывает к импортирующим модулям.',
        en: 'Importers reference `format.js` by a stable id, so their code does not change. The content of the chunk holding `format.js` changes, so do its name and the runtime\'s name map. In HMR, by contrast, the update bubbles to the importers.',
      },
      difficulty: 3,
    },
    {
      id: 'runtime-loads-chunks',
      kind: 'multiple',
      prompt: {
        ru: 'Какие механизмы во время выполнения загружают файлы по адресу из `publicPath`?',
        en: 'Which mechanisms load files at run time from a `publicPath`-based URL?',
      },
      options: [
        { id: 'a', text: { ru: 'Динамический `import()` асинхронного чанка', en: 'A dynamic `import()` of an async chunk' } },
        { id: 'b', text: { ru: 'Загрузка файлов `*.hot-update.js` при HMR', en: 'Loading `*.hot-update.js` files in HMR' } },
        { id: 'c', text: { ru: 'Asset-модуль `asset/resource`, экспортирующий URL', en: 'An `asset/resource` module exporting a URL' } },
        { id: 'd', text: { ru: 'Scope hoisting', en: 'Scope hoisting' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Асинхронные чанки, горячие обновления и URL ассетов строятся рантаймом как `publicPath + имя файла`. Scope hoisting — оптимизация на этапе сборки, она ничего не загружает.',
        en: 'Async chunks, hot updates and asset URLs are built by the runtime as `publicPath + file name`. Scope hoisting is a build-time optimization; it loads nothing.',
      },
      difficulty: 2,
    },
    {
      id: 'lazy-compilation-vs-splitting',
      kind: 'single',
      prompt: {
        ru: 'Чем ленивая компиляция отличается от code splitting?',
        en: 'How does lazy compilation differ from code splitting?',
      },
      options: [
        { id: 'a', text: { ru: 'Ленивая компиляция ускоряет dev-сервер, откладывая сборку чанков до запроса; code splitting меняет то, что скачивает пользователь', en: 'Lazy compilation speeds up the dev server by deferring chunk builds until requested; code splitting changes what the user downloads' } },
        { id: 'b', text: { ru: 'Это одно и то же', en: 'They are the same' } },
        { id: 'c', text: { ru: 'Ленивая компиляция уменьшает продакшен-бандл', en: 'Lazy compilation shrinks the production bundle' } },
        { id: 'd', text: { ru: 'Code splitting работает только в development', en: 'Code splitting works only in development' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Ленивая компиляция опирается на границы, которые создаёт code splitting (`import()` и точки входа), но влияет только на время сборки в разработке. Продакшен-бандл от неё не меняется.',
        en: 'Lazy compilation relies on the boundaries code splitting creates (`import()` and entries), but it only affects build time in development. The production bundle does not change.',
      },
      difficulty: 2,
    },
    {
      id: 'dev-prod-pairs',
      kind: 'multiple',
      prompt: {
        ru: 'Какие утверждения о взаимодействии настроек верны?',
        en: 'Which statements about how settings interact are true?',
      },
      options: [
        { id: 'a', text: { ru: '`sideEffects: false` без исключения для CSS выбрасывает импорты глобальных стилей', en: '`sideEffects: false` without a CSS exception drops global style imports' } },
        { id: 'b', text: { ru: 'Конкатенация модулей несовместима с HMR, поэтому в development выключена', en: 'Module concatenation is incompatible with HMR, so it is off in development' } },
        { id: 'c', text: { ru: 'Персистентный кэш без учёта переменных окружения в `version` может отдавать устаревший результат', en: 'A persistent cache that ignores environment variables in `version` can serve stale output' } },
        { id: 'd', text: { ru: 'Отдельный runtime-чанк ломает Module Federation', en: 'A separate runtime chunk breaks Module Federation' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Первые три — типичные связки из разных разделов: tree shaking и CSS, scope hoisting и HMR, кэш сборки и внешние входы. Отдельный runtime-чанк с федерацией совместим, это обычная настройка кэширования.',
        en: 'The first three are typical links between sections: tree shaking and CSS, scope hoisting and HMR, the build cache and external inputs. A separate runtime chunk is compatible with federation; it is an ordinary caching setting.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'change-impact',
      title: { ru: 'Последствия изменения модуля', en: 'Impact of a module change' },
      description: {
        ru: 'Напишите `changeImpact(graph, chunks, changed)`.\n\n- `graph` — `{ [module]: string[] }`: статические зависимости каждого модуля;\n- `chunks` — `{ [chunkName]: string[] }`: модули каждого чанка (модуль может лежать в нескольких чанках);\n- `changed` — массив изменённых модулей.\n\nВерните `{ reexecute, rehashed }`:\n\n- `reexecute` — изменённые модули и все модули, которые зависят от них транзитивно (их пришлось бы выполнить заново без HMR-границ);\n- `rehashed` — чанки, которые содержат хотя бы один изменённый модуль: при детерминированных id меняется только их содержимое.\n\nОба массива отсортированы. Циклы в графе возможны.',
        en: 'Write `changeImpact(graph, chunks, changed)`.\n\n- `graph` is `{ [module]: string[] }`: the static dependencies of each module;\n- `chunks` is `{ [chunkName]: string[] }`: the modules of each chunk (a module may be in several chunks);\n- `changed` is an array of changed modules.\n\nReturn `{ reexecute, rehashed }`:\n\n- `reexecute` — the changed modules and every module that depends on them transitively (they would have to run again without HMR boundaries);\n- `rehashed` — chunks that contain at least one changed module: with deterministic ids only their content changes.\n\nBoth arrays are sorted. The graph may contain cycles.',
      },
      difficulty: 2,
      language: 'javascript',
      starter: `function changeImpact(graph, chunks, changed) {
  const reexecute = new Set(changed);
  for (const [mod, deps] of Object.entries(graph)) {
    if (deps.some((dep) => reexecute.has(dep))) reexecute.add(mod);
  }
  const rehashed = Object.keys(chunks).filter((name) => chunks[name].some((mod) => reexecute.has(mod)));
  return { reexecute: [...reexecute].sort(), rehashed: rehashed.sort() };
}
`,
      solution: `function changeImpact(graph, chunks, changed) {
  const importers = {};
  for (const [mod, deps] of Object.entries(graph)) {
    for (const dep of deps) (importers[dep] ||= []).push(mod);
  }
  const reexecute = new Set();
  const queue = [...changed];
  while (queue.length > 0) {
    const mod = queue.shift();
    if (reexecute.has(mod)) continue;
    reexecute.add(mod);
    queue.push(...(importers[mod] || []));
  }
  const changedSet = new Set(changed);
  const rehashed = Object.keys(chunks).filter((name) => chunks[name].some((mod) => changedSet.has(mod)));
  return { reexecute: [...reexecute].sort(), rehashed: rehashed.sort() };
}
`,
      tests: `
const graph = {
  index: ['app'],
  app: ['header', 'page'],
  header: ['format'],
  page: ['format', 'chart'],
  chart: [],
  format: [],
};
const chunks = { main: ['index', 'app', 'header', 'format'], page: ['page'], chart: ['chart'] };

test('importers are re-executed transitively', () => {
  expect(changeImpact(graph, chunks, ['format']).reexecute).toEqual(['app', 'format', 'header', 'index', 'page']);
});

test('only chunks containing the changed module are rehashed', () => {
  expect(changeImpact(graph, chunks, ['format']).rehashed).toEqual(['main']);
  expect(changeImpact(graph, chunks, ['chart']).rehashed).toEqual(['chart']);
});

test('order of the graph does not matter', () => {
  const reversed = Object.fromEntries(Object.entries(graph).reverse());
  expect(changeImpact(reversed, chunks, ['chart']).reexecute).toEqual(['app', 'chart', 'index', 'page']);
});

test('cycles terminate', () => {
  const cyclic = { a: ['b'], b: ['a'], c: ['a'] };
  expect(changeImpact(cyclic, { x: ['a', 'b', 'c'] }, ['a'])).toEqual({ reexecute: ['a', 'b', 'c'], rehashed: ['x'] });
});

test('a module shared by two chunks rehashes both', () => {
  expect(changeImpact({ a: [], b: [] }, { one: ['a'], two: ['a', 'b'], three: ['b'] }, ['a']).rehashed).toEqual(['one', 'two']);
});
`,
      hints: [
        {
          ru: 'Постройте обратный граф «модуль → импортирующие» и обойдите его в ширину от изменённых модулей. Для `rehashed` нужны только сами изменённые модули, а не импортирующие.',
          en: 'Build the reverse graph module → importers and walk it breadth-first from the changed modules. `rehashed` needs only the changed modules themselves, not the importers.',
        },
      ],
    },
    {
      id: 'mini-build',
      title: { ru: 'Мини-сборка: лоадеры, граф и рантайм', en: 'Mini build: loaders, graph and runtime' },
      description: {
        ru: 'Напишите `miniBuild(files, entry, rules)`, которая возвращает строку с кодом бандла.\n\n1. `files` — `{ [path]: source }`; `rules` — массив `{ test: RegExp, use: Array<(source, path) => string> }`. Для файла берутся `use` всех совпавших правил (в порядке правил) и применяются **справа налево**.\n2. Зависимости ищутся в **преобразованном** коде по шаблону `require("…")` или `require(\'…\')`; строка внутри — точный ключ `files`. Отсутствующий ключ — `Error` с текстом `Missing module: <path>`.\n3. В бандл попадают только модули, достижимые из `entry`; каждый обрабатывается один раз (циклы возможны).\n4. Рантайм — как в мини-бандлере: функции `(module, exports, require)`, кэш до выполнения, один запуск модуля. `new Function(code)()` должен вернуть `module.exports` модуля `entry`.',
        en: 'Write `miniBuild(files, entry, rules)` that returns the bundle code as a string.\n\n1. `files` is `{ [path]: source }`; `rules` is an array of `{ test: RegExp, use: Array<(source, path) => string> }`. A file gets the `use` of every matching rule (in rule order), applied **right to left**.\n2. Dependencies are found in the **transformed** code by the pattern `require("…")` or `require(\'…\')`; the string is an exact key of `files`. A missing key throws an `Error` with the text `Missing module: <path>`.\n3. Only modules reachable from `entry` go into the bundle; each is processed once (cycles are possible).\n4. The runtime is as in the mini bundler: functions `(module, exports, require)`, caching before execution, one run per module. `new Function(code)()` must return the `module.exports` of `entry`.',
      },
      difficulty: 3,
      language: 'javascript',
      starter: `function miniBuild(files, entry, rules) {
  const table = Object.entries(files)
    .map(([path, source]) => JSON.stringify(path) + ': function (module, exports, require) {\\n' + source + '\\n}')
    .join(',\\n');
  return 'var modules = {' + table + '}; var cache = {};' +
    'function load(id) { if (cache[id]) return cache[id].exports; var module = (cache[id] = { exports: {} }); modules[id](module, module.exports, load); return module.exports; }' +
    'return load(' + JSON.stringify(entry) + ');';
}
`,
      solution: `function miniBuild(files, entry, rules) {
  const transformed = {};
  const visit = (path) => {
    if (path in transformed) return;
    if (!(path in files)) throw new Error('Missing module: ' + path);
    const loaders = rules.filter((rule) => rule.test.test(path)).flatMap((rule) => rule.use);
    let code = files[path];
    for (let i = loaders.length - 1; i >= 0; i--) code = loaders[i](code, path);
    transformed[path] = code;
    for (const match of code.matchAll(/require\\((["'])([^"']+)\\1\\)/g)) visit(match[2]);
  };
  visit(entry);
  const table = Object.entries(transformed)
    .map(([path, code]) => JSON.stringify(path) + ': function (module, exports, require) {\\n' + code + '\\n}')
    .join(',\\n');
  return [
    'var modules = {' + table + '};',
    'var cache = {};',
    'function load(id) {',
    '  if (Object.prototype.hasOwnProperty.call(cache, id)) return cache[id].exports;',
    '  var module = (cache[id] = { exports: {} });',
    '  modules[id](module, module.exports, load);',
    '  return module.exports;',
    '}',
    'return load(' + JSON.stringify(entry) + ');',
  ].join('\\n');
}
`,
      tests: `
const run = (files, entry, rules = []) => new Function(miniBuild(files, entry, rules))();
const jsonLoader = (source) => 'module.exports = ' + source + ';';

test('bundles reachable CommonJS modules', () => {
  const files = {
    'index.js': 'const add = require("./add.js"); module.exports = add(2, 3);',
    './add.js': 'module.exports = (a, b) => a + b;',
  };
  expect(run(files, 'index.js')).toBe(5);
});

test('loaders run right to left and their output is parsed for dependencies', () => {
  const files = {
    'index.js': 'module.exports = require("./config.json").name;',
    './config.json': '{ "name": "app" }',
  };
  const rules = [{ test: /[.]json$/, use: [jsonLoader] }];
  expect(run(files, 'index.js', rules)).toBe('app');
});

test('several rules compose in order', () => {
  const log = [];
  const tag = (name) => (source) => { log.push(name); return source; };
  const files = { 'a.js': 'module.exports = 1;' };
  const rules = [{ test: /[.]js$/, use: [tag('first'), tag('second')] }, { test: /a/, use: [tag('third')] }];
  run(files, 'a.js', rules);
  expect(log).toEqual(['third', 'second', 'first']);
});

test('a loader can introduce a dependency', () => {
  const files = {
    'page.js': 'module.exports = typeof injected;',
    './polyfill.js': 'module.exports = 1;',
  };
  const inject = (source) => 'var injected = require("./polyfill.js"); ' + source;
  const rules = [{ test: /page/, use: [inject] }];
  expect(run(files, 'page.js', rules)).toBe('number');
});

test('unreachable files are not bundled', () => {
  const files = { 'index.js': 'module.exports = "ok";', 'broken.js': 'this is not javascript (' };
  expect(run(files, 'index.js')).toBe('ok');
  expect(miniBuild(files, 'index.js', [])).not.toContain('broken.js');
});

test('cycles are processed once and see partial exports', () => {
  const files = {
    a: 'exports.early = 1; exports.seen = require("b").sawEarly;',
    b: "const a = require('a'); exports.sawEarly = a.early;",
  };
  expect(run(files, 'a')).toEqual({ early: 1, seen: 1 });
});

test('missing modules fail the build', () => {
  expect(() => miniBuild({ 'index.js': 'require("./ghost.js")' }, 'index.js', [])).toThrow('Missing module: ./ghost.js');
});
`,
      hints: [
        {
          ru: 'Сначала рекурсивно обойдите граф: прогоните файл через лоадеры, сохраните результат и найдите `require` через `matchAll`. Только потом сгенерируйте таблицу модулей из сохранённых результатов.',
          en: 'First walk the graph recursively: run each file through its loaders, store the result and find `require` calls with `matchAll`. Only then generate the module table from the stored results.',
        },
      ],
    },
  ],
};
