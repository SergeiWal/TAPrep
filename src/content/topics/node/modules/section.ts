import type { SectionDef } from '../../../types';

export const modules: SectionDef = {
  id: 'modules',
  title: { ru: 'Модули', en: 'Modules' },
  summary: {
    ru: 'CommonJS и ES-модули, алгоритм разрешения, поле exports и совместимость двух систем.',
    en: 'CommonJS and ES modules, the resolution algorithm, the exports field and interop between the two systems.',
  },
  articles: [
    {
      id: 'commonjs',
      title: { ru: 'CommonJS', en: 'CommonJS' },
      summary: {
        ru: 'require, обёртка модуля, кэш, module.exports против exports и циклические зависимости.',
        en: 'require, the module wrapper, the cache, module.exports versus exports and circular dependencies.',
      },
      sources: [
        { title: 'Node.js — Modules: CommonJS modules', url: 'https://nodejs.org/api/modules.html' },
      ],
      quiz: [
        {
          id: 'exports-reassign',
          kind: 'single',
          prompt: {
            ru: 'Что вернёт `require(\'./config\')`?\n\n```js\n// config.js\nexports.port = 3000;\nexports = { host: \'localhost\' };\n```',
            en: 'What does `require(\'./config\')` return?\n\n```js\n// config.js\nexports.port = 3000;\nexports = { host: \'localhost\' };\n```',
          },
          options: [
            { id: 'a', text: '`{ port: 3000 }`' },
            { id: 'b', text: '`{ host: \'localhost\' }`' },
            { id: 'c', text: '`{ port: 3000, host: \'localhost\' }`' },
            { id: 'd', text: '`{}`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`require` возвращает `module.exports`. Первая строка добавила свойство в этот объект через ссылку `exports`. Вторая лишь перенаправила локальную переменную `exports` на новый объект, и `module.exports` это не затронуло.',
            en: '`require` returns `module.exports`. The first line added a property to that object through the `exports` reference. The second only pointed the local `exports` variable at a new object, which did not affect `module.exports`.',
          },
          difficulty: 1,
        },
        {
          id: 'cache-once',
          kind: 'single',
          prompt: {
            ru: 'Модуль `db.js` при загрузке выводит `connect`. Что выведет код?\n\n```js\nconst a = require(\'./db\');\nconst b = require(\'./db\');\nconsole.log(a === b);\n```',
            en: 'Module `db.js` prints `connect` when loaded. What does the code print?\n\n```js\nconst a = require(\'./db\');\nconst b = require(\'./db\');\nconsole.log(a === b);\n```',
          },
          options: [
            { id: 'a', text: '`connect`, `true`' },
            { id: 'b', text: '`connect`, `connect`, `true`' },
            { id: 'c', text: '`connect`, `connect`, `false`' },
            { id: 'd', text: '`connect`, `false`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Модуль выполняется один раз; второй `require` берёт результат из кэша по полному пути файла и возвращает тот же объект `module.exports`.',
            en: 'A module runs once; the second `require` takes the result from the cache keyed by the full file path and returns the same `module.exports` object.',
          },
          difficulty: 1,
        },
        {
          id: 'cycle-partial',
          kind: 'single',
          prompt: {
            ru: 'Запускаем `node a.js`. Что выведет `b.js`?\n\n```js\n// a.js\nexports.done = false;\nrequire(\'./b\');\nexports.done = true;\n\n// b.js\nconst a = require(\'./a\');\nconsole.log(a.done);\n```',
            en: 'We run `node a.js`. What does `b.js` print?\n\n```js\n// a.js\nexports.done = false;\nrequire(\'./b\');\nexports.done = true;\n\n// b.js\nconst a = require(\'./a\');\nconsole.log(a.done);\n```',
          },
          options: [
            { id: 'a', text: '`false`' },
            { id: 'b', text: '`true`' },
            { id: 'c', text: '`undefined`' },
            { id: 'd', text: { ru: 'Ошибку бесконечной рекурсии', en: 'An infinite recursion error' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Модуль попадает в кэш до выполнения. Когда `b` требует `a`, он получает частично заполненный `module.exports` модуля `a`, где `done` пока `false`. Рекурсии нет именно благодаря раннему кэшированию.',
            en: 'A module enters the cache before it runs. When `b` requires `a`, it gets the partially filled `module.exports` of `a`, where `done` is still `false`. There is no recursion precisely because of the early caching.',
          },
          difficulty: 2,
        },
        {
          id: 'wrapper-params',
          kind: 'multiple',
          prompt: { ru: 'Какие имена в CommonJS-модуле — параметры обёртки модуля?', en: 'Which names in a CommonJS module are module wrapper parameters?' },
          options: [
            { id: 'a', text: '`__dirname`' },
            { id: 'b', text: '`require`' },
            { id: 'c', text: '`module`' },
            { id: 'd', text: '`process`' },
            { id: 'e', text: '`console`' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Обёртка — `function (exports, require, module, __filename, __dirname)`. `process` и `console` — настоящие глобальные объекты, они доступны и в ES-модулях, где обёртки нет.',
            en: 'The wrapper is `function (exports, require, module, __filename, __dirname)`. `process` and `console` are real globals, available in ES modules too, where there is no wrapper.',
          },
          difficulty: 1,
        },
        {
          id: 'require-lookup',
          kind: 'single',
          prompt: {
            ru: 'В каталоге есть только `utils/index.js`. Что загрузит `require(\'./utils\')`?',
            en: 'The directory contains only `utils/index.js`. What does `require(\'./utils\')` load?',
          },
          options: [
            { id: 'a', text: { ru: '`utils/index.js`: после неудачи с файлами `utils`, `utils.js`, `utils.json`, `utils.node` ищется каталог', en: '`utils/index.js`: after the files `utils`, `utils.js`, `utils.json`, `utils.node` fail, the directory is tried' } },
            { id: 'b', text: { ru: 'Ошибку `MODULE_NOT_FOUND`: расширение обязательно', en: 'A `MODULE_NOT_FOUND` error: the extension is required' } },
            { id: 'c', text: { ru: 'Пакет `utils` из `node_modules`', en: 'The `utils` package from `node_modules`' } },
            { id: 'd', text: { ru: 'Пустой объект', en: 'An empty object' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'CommonJS подбирает расширения, а затем пробует путь как каталог: `main` из его `package.json`, потом `index.js`. Обязательное расширение — правило ESM. В `node_modules` ищутся только голые имена, а `./utils` — относительный путь.',
            en: 'CommonJS tries extensions and then the path as a directory: `main` from its `package.json`, then `index.js`. A required extension is an ESM rule. Only bare names are looked up in `node_modules`, and `./utils` is a relative path.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'mini-require',
          title: { ru: 'Мини-require с кэшем и циклами', en: 'A mini require with a cache and cycles' },
          description: {
            ru: 'Напишите `makeRequire(registry)`. `registry` — объект `id → factory(module, exports, require)`. Функция возвращает `require(id)`, который ведёт себя как CommonJS:\n\n- создаёт `module = { id, exports: {}, loaded: false }`, **кладёт его в кэш до выполнения** фабрики, вызывает фабрику, ставит `loaded = true` и возвращает `module.exports`;\n- повторный `require` того же `id` возвращает `module.exports` из кэша без повторного выполнения;\n- при циклической зависимости модуль получает частично заполненный `exports`;\n- если фабрика бросила исключение, модуль удаляется из кэша и ошибка пробрасывается;\n- неизвестный `id` — ошибка с `code === \'MODULE_NOT_FOUND\'`;\n- кэш доступен как `require.cache` (объект `id → module`).',
            en: 'Write `makeRequire(registry)`. `registry` is an object `id → factory(module, exports, require)`. The function returns `require(id)` that behaves like CommonJS:\n\n- it creates `module = { id, exports: {}, loaded: false }`, **puts it in the cache before running** the factory, calls the factory, sets `loaded = true` and returns `module.exports`;\n- a repeated `require` of the same `id` returns `module.exports` from the cache without running it again;\n- in a circular dependency a module gets the partially filled `exports`;\n- if the factory throws, the module is removed from the cache and the error is rethrown;\n- an unknown `id` throws an error with `code === \'MODULE_NOT_FOUND\'`;\n- the cache is exposed as `require.cache` (an object `id → module`).',
          },
          difficulty: 2,
          language: 'javascript',
          starter:
            'function makeRequire(registry) {\n  function require(id) {\n    const module = { id, exports: {}, loaded: false };\n    registry[id](module, module.exports, require);\n    return module.exports;\n  }\n  require.cache = {};\n  return require;\n}\n',
          solution: `function makeRequire(registry) {
  const cache = {};
  const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

  function require(id) {
    if (has(cache, id)) return cache[id].exports;
    if (!has(registry, id)) {
      const error = new Error("Cannot find module '" + id + "'");
      error.code = 'MODULE_NOT_FOUND';
      throw error;
    }
    const module = { id, exports: {}, loaded: false };
    cache[id] = module;
    try {
      registry[id](module, module.exports, require);
    } catch (error) {
      delete cache[id];
      throw error;
    }
    module.loaded = true;
    return module.exports;
  }

  require.cache = cache;
  return require;
}
`,
          tests: `
test('runs a factory once and caches its exports', () => {
  const factory = fn((module, exports) => { exports.value = 42; });
  const require = makeRequire({ answer: factory });
  const first = require('answer');
  const second = require('answer');
  expect(first).toEqual({ value: 42 });
  expect(second).toBe(first);
  expect(factory).toHaveBeenCalledTimes(1);
});

test('module.exports can be replaced, reassigning exports cannot', () => {
  const require = makeRequire({
    fnModule: (module) => { module.exports = () => 'hi'; },
    lost: (module, exports) => { exports = { lost: true }; },
  });
  expect(require('fnModule')()).toBe('hi');
  expect(require('lost')).toEqual({});
});

test('a factory can require its dependencies', () => {
  const require = makeRequire({
    math: (module) => { module.exports = { add: (a, b) => a + b }; },
    app: (module, exports, req) => { exports.sum = req('math').add(2, 3); },
  });
  expect(require('app').sum).toBe(5);
});

test('a cycle sees partial exports', () => {
  const require = makeRequire({
    a: (module, exports, req) => {
      exports.done = false;
      exports.sawB = req('b').done;
      exports.done = true;
    },
    b: (module, exports, req) => {
      exports.done = false;
      exports.sawA = req('a').done;
      exports.aLoaded = req.cache.a.loaded;
      exports.done = true;
    },
  });
  expect(require('a')).toEqual({ done: true, sawB: true });
  expect(require('b')).toEqual({ done: true, sawA: false, aLoaded: false });
  expect(require.cache.a.loaded).toBe(true);
});

test('an unknown module throws MODULE_NOT_FOUND', () => {
  const require = makeRequire({});
  let code;
  try { require('missing'); } catch (error) { code = error.code; }
  expect(code).toBe('MODULE_NOT_FOUND');
});

test('a failed module is removed from the cache', () => {
  let attempts = 0;
  const require = makeRequire({
    flaky: (module, exports) => {
      attempts++;
      if (attempts === 1) throw new Error('boom');
      exports.ok = true;
    },
  });
  expect(() => require('flaky')).toThrow('boom');
  expect(require.cache.flaky).toBeUndefined();
  expect(require('flaky')).toEqual({ ok: true });
});
`,
          hints: [
            {
              ru: 'Запишите `cache[id] = module` до вызова фабрики — это и даёт частичный экспорт при цикле вместо бесконечной рекурсии.',
              en: 'Write `cache[id] = module` before calling the factory: that is what gives partial exports in a cycle instead of infinite recursion.',
            },
          ],
        },
      ],
    },
    {
      id: 'esm',
      title: { ru: 'ES-модули', en: 'ES modules' },
      summary: {
        ru: 'import и export, живые привязки, этапы загрузки, import.meta, top-level await и выбор формата файла.',
        en: 'import and export, live bindings, loading stages, import.meta, top-level await and how the file format is chosen.',
      },
      sources: [
        { title: 'Node.js — Modules: ECMAScript modules', url: 'https://nodejs.org/api/esm.html' },
        { title: 'Node.js — Modules: Packages (determining module system)', url: 'https://nodejs.org/api/packages.html#determining-module-system' },
        { title: 'MDN — JavaScript modules', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules' },
      ],
      quiz: [
        {
          id: 'live-binding',
          kind: 'single',
          prompt: {
            ru: 'Что выведет `app.mjs`?\n\n```js\n// counter.mjs\nexport let count = 0;\nexport function inc() { count++; }\n\n// app.mjs\nimport { count, inc } from \'./counter.mjs\';\ninc();\ninc();\nconsole.log(count);\n```',
            en: 'What does `app.mjs` print?\n\n```js\n// counter.mjs\nexport let count = 0;\nexport function inc() { count++; }\n\n// app.mjs\nimport { count, inc } from \'./counter.mjs\';\ninc();\ninc();\nconsole.log(count);\n```',
          },
          options: [
            { id: 'a', text: '`0`' },
            { id: 'b', text: '`2`' },
            { id: 'c', text: '`undefined`' },
            { id: 'd', text: '`TypeError`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Импорт в ESM — живая привязка к переменной экспортёра, а не копия. `inc` меняет `count` в модуле `counter.mjs`, и `app.mjs` видит актуальное значение. При деструктуризации `require` в CommonJS вышло бы `0`.',
            en: 'An ESM import is a live binding to the exporter\'s variable, not a copy. `inc` changes `count` in `counter.mjs`, and `app.mjs` sees the current value. Destructuring `require` in CommonJS would give `0`.',
          },
          difficulty: 2,
        },
        {
          id: 'format-detection',
          kind: 'single',
          prompt: {
            ru: 'В `package.json` указано `"type": "module"`. Какое утверждение верно?',
            en: '`package.json` says `"type": "module"`. Which statement is true?',
          },
          options: [
            { id: 'a', text: { ru: 'Файл `.cjs` всё равно загружается как CommonJS', en: 'A `.cjs` file still loads as CommonJS' } },
            { id: 'b', text: { ru: 'Все файлы пакета, включая `.cjs`, становятся ES-модулями', en: 'Every file of the package, `.cjs` included, becomes an ES module' } },
            { id: 'c', text: { ru: 'Файлы `.js` загружаются как CommonJS', en: '`.js` files load as CommonJS' } },
            { id: 'd', text: { ru: 'Поле влияет только на пакеты в `node_modules`', en: 'The field affects only packages in `node_modules`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`"type"` решает судьбу только файлов `.js`. Расширения `.mjs` и `.cjs` задают формат явно и поле не учитывают. С `"type": "module"` файлы `.js` — ES-модули.',
            en: '`"type"` decides only for `.js` files. The `.mjs` and `.cjs` extensions set the format explicitly and ignore the field. With `"type": "module"`, `.js` files are ES modules.',
          },
          difficulty: 1,
        },
        {
          id: 'missing-in-esm',
          kind: 'multiple',
          prompt: { ru: 'Что не определено на верхнем уровне ES-модуля в Node?', en: 'What is not defined at the top level of an ES module in Node?' },
          options: [
            { id: 'a', text: '`__dirname`' },
            { id: 'b', text: '`require`' },
            { id: 'c', text: '`module.exports`' },
            { id: 'd', text: '`import.meta.url`' },
            { id: 'e', text: '`process`' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: '`__dirname`, `require` и `module` — параметры обёртки CommonJS, в ESM их нет. `import.meta.url` — часть ESM, а `process` — глобальный объект Node, доступный везде.',
            en: '`__dirname`, `require` and `module` are CommonJS wrapper parameters, absent in ESM. `import.meta.url` is part of ESM, and `process` is a Node global available everywhere.',
          },
          difficulty: 1,
        },
        {
          id: 'extension-required',
          kind: 'single',
          prompt: {
            ru: 'В ES-модуле написано `import { x } from \'./utils\';`, рядом лежит `utils.js`. Что произойдёт?',
            en: 'An ES module contains `import { x } from \'./utils\';` and `utils.js` sits next to it. What happens?',
          },
          options: [
            { id: 'a', text: { ru: 'Ошибка `ERR_MODULE_NOT_FOUND`: ESM не подбирает расширения', en: 'An `ERR_MODULE_NOT_FOUND` error: ESM does not try extensions' } },
            { id: 'b', text: { ru: 'Загрузится `utils.js`', en: '`utils.js` is loaded' } },
            { id: 'c', text: { ru: 'Загрузится `utils/index.js`, если он есть, иначе `utils.js`', en: '`utils/index.js` loads if it exists, otherwise `utils.js`' } },
            { id: 'd', text: { ru: 'Node выведет предупреждение и загрузит `utils.js`', en: 'Node prints a warning and loads `utils.js`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'ESM-загрузчик работает с URL и требует точный путь: `./utils.js`. Подбор расширений и `index.js` — поведение `require` в CommonJS.',
            en: 'The ESM loader works with URLs and needs the exact path: `./utils.js`. Trying extensions and `index.js` is the behaviour of CommonJS `require`.',
          },
          difficulty: 1,
        },
        {
          id: 'link-error',
          kind: 'single',
          prompt: {
            ru: '`math.mjs` экспортирует только `add`. Что произойдёт при запуске?\n\n```js\n// app.mjs\nconsole.log(\'start\');\nimport { ad } from \'./math.mjs\';\n```',
            en: '`math.mjs` exports only `add`. What happens on launch?\n\n```js\n// app.mjs\nconsole.log(\'start\');\nimport { ad } from \'./math.mjs\';\n```',
          },
          options: [
            { id: 'a', text: { ru: '`SyntaxError` о несуществующем экспорте, `start` не выведется', en: 'A `SyntaxError` about a missing export, `start` is not printed' } },
            { id: 'b', text: { ru: 'Выведется `start`, `ad` будет `undefined`', en: '`start` is printed, `ad` is `undefined`' } },
            { id: 'c', text: { ru: 'Выведется `start`, затем `ReferenceError`', en: '`start` is printed, then a `ReferenceError`' } },
            { id: 'd', text: { ru: 'Ничего: ошибка появится только при обращении к `ad`', en: 'Nothing: the error appears only when `ad` is used' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Импорты поднимаются и связываются до выполнения кода. Несуществующее имя обнаруживается на этапе связывания, поэтому ни одна строка модуля не выполнится. В CommonJS деструктуризация несуществующего свойства дала бы `undefined`.',
            en: 'Imports are hoisted and linked before any code runs. A missing name is caught at the linking stage, so not a single line of the module runs. In CommonJS, destructuring a missing property would give `undefined`.',
          },
          difficulty: 2,
        },
        {
          id: 'top-level-await',
          kind: 'single',
          prompt: {
            ru: '`config.mjs` делает `export const config = await loadConfig();`, загрузка идёт 1 с. `app.mjs` импортирует `config.mjs`. Когда выполнится тело `app.mjs`?',
            en: '`config.mjs` does `export const config = await loadConfig();`, which takes 1 s. `app.mjs` imports `config.mjs`. When does the body of `app.mjs` run?',
          },
          options: [
            { id: 'a', text: { ru: 'После того как `config.mjs` завершит выполнение, примерно через 1 с', en: 'After `config.mjs` finishes evaluating, about 1 s later' } },
            { id: 'b', text: { ru: 'Сразу, а `config` будет `undefined`, пока загрузка не закончится', en: 'At once, with `config` `undefined` until loading finishes' } },
            { id: 'c', text: { ru: 'Сразу, а `config` будет промисом', en: 'At once, with `config` being a promise' } },
            { id: 'd', text: { ru: 'Никогда: top-level await запрещён в импортируемых модулях', en: 'Never: top-level await is forbidden in imported modules' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Модуль с top-level await выполняется асинхронно, и зависящие от него модули ждут его завершения. Поэтому `config` в `app.mjs` уже готов, но загрузка всего графа задерживается.',
            en: 'A module with top-level await evaluates asynchronously, and the modules depending on it wait until it finishes. So `config` in `app.mjs` is already ready, but loading of the whole graph is delayed.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'resolution-and-exports',
      title: { ru: 'Разрешение модулей и поле exports', en: 'Module resolution and the exports field' },
      summary: {
        ru: 'Поиск в node_modules, публичный интерфейс пакета через exports, условия, шаблоны подпутей и поле imports.',
        en: 'The node_modules lookup, a package\'s public interface through exports, conditions, subpath patterns and the imports field.',
      },
      sources: [
        { title: 'Node.js — Modules: Packages', url: 'https://nodejs.org/api/packages.html' },
        { title: 'Node.js — Modules: CommonJS — all together (resolution algorithm)', url: 'https://nodejs.org/api/modules.html#all-together' },
        { title: 'Node.js — ESM resolution algorithm', url: 'https://nodejs.org/api/esm.html#resolution-algorithm' },
      ],
      quiz: [
        {
          id: 'not-exported',
          kind: 'single',
          prompt: {
            ru: 'У пакета `my-lib` в `package.json` указано `"exports": { ".": "./dist/index.js" }`, а файл `dist/internal.js` существует. Что даст `require(\'my-lib/dist/internal.js\')`?',
            en: 'Package `my-lib` has `"exports": { ".": "./dist/index.js" }` in `package.json`, and `dist/internal.js` exists. What does `require(\'my-lib/dist/internal.js\')` do?',
          },
          options: [
            { id: 'a', text: { ru: 'Ошибку `ERR_PACKAGE_PATH_NOT_EXPORTED`', en: 'Throws `ERR_PACKAGE_PATH_NOT_EXPORTED`' } },
            { id: 'b', text: { ru: 'Загрузит файл: `exports` влияет только на `import`', en: 'Loads the file: `exports` affects only `import`' } },
            { id: 'c', text: { ru: 'Загрузит `dist/index.js`', en: 'Loads `dist/index.js`' } },
            { id: 'd', text: { ru: 'Загрузит файл с предупреждением', en: 'Loads the file with a warning' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Поле `exports` закрывает все подпути, которых в нём нет, и для `require`, и для `import`. Именно поэтому добавление `exports` в существующий пакет — ломающее изменение.',
            en: 'The `exports` field closes every subpath it does not list, for both `require` and `import`. That is why adding `exports` to an existing package is a breaking change.',
          },
          difficulty: 1,
        },
        {
          id: 'condition-key-order',
          kind: 'single',
          prompt: {
            ru: 'Какой файл получит `import \'pkg\'`?\n\n```json\n{\n  "exports": {\n    "default": "./a.js",\n    "import": "./b.mjs"\n  }\n}\n```',
            en: 'Which file does `import \'pkg\'` get?\n\n```json\n{\n  "exports": {\n    "default": "./a.js",\n    "import": "./b.mjs"\n  }\n}\n```',
          },
          options: [
            { id: 'a', text: '`./a.js`' },
            { id: 'b', text: '`./b.mjs`' },
            { id: 'c', text: { ru: 'Ошибку: `default` должен быть последним', en: 'An error: `default` must be last' } },
            { id: 'd', text: { ru: 'Ошибку: нет точки входа `.`', en: 'An error: there is no `.` entry point' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Условия перебираются в порядке ключей объекта, и выигрывает первое совпавшее. `default` совпадает всегда, поэтому `import` после него недостижим. Node не бросает ошибку — просто такой порядок бесполезен. Объект без ключей с точкой — сокращение для `"."`.',
            en: 'Conditions are tried in the order of the object\'s keys, and the first match wins. `default` always matches, so `import` after it is unreachable. Node does not throw; the order is simply useless. An object without dot keys is shorthand for `"."`.',
          },
          difficulty: 2,
        },
        {
          id: 'subpath-pattern',
          kind: 'single',
          prompt: {
            ru: 'Во что разрешится `pkg/features/auth/login.js`?\n\n```json\n{ "exports": { "./features/*.js": "./src/features/*.js" } }\n```',
            en: 'What does `pkg/features/auth/login.js` resolve to?\n\n```json\n{ "exports": { "./features/*.js": "./src/features/*.js" } }\n```',
          },
          options: [
            { id: 'a', text: '`./src/features/auth/login.js`' },
            { id: 'b', text: { ru: 'Ошибка: `*` не может содержать `/`', en: 'An error: `*` cannot contain `/`' } },
            { id: 'c', text: '`./src/features/auth/login.js.js`' },
            { id: 'd', text: '`./src/features/login.js`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Звёздочка совпала с `auth/login`; в шаблонах подпутей она может содержать `/`. Совпавшая часть подставляется в цель как есть, расширение уже есть в цели.',
            en: 'The asterisk matched `auth/login`; in subpath patterns it may contain `/`. The matched part is substituted into the target as is, and the extension is already in the target.',
          },
          difficulty: 2,
        },
        {
          id: 'node-modules-order',
          kind: 'single',
          prompt: {
            ru: 'Файл `/app/src/lib/a.js` делает `require(\'lodash\')`. Какой каталог проверяется первым?',
            en: 'File `/app/src/lib/a.js` calls `require(\'lodash\')`. Which directory is checked first?',
          },
          options: [
            { id: 'a', text: '`/app/src/lib/node_modules/lodash`' },
            { id: 'b', text: '`/app/node_modules/lodash`' },
            { id: 'c', text: '`/node_modules/lodash`' },
            { id: 'd', text: { ru: 'Глобальный каталог npm', en: 'The global npm directory' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Поиск идёт от каталога импортирующего файла вверх до корня, и в каждом каталоге проверяется `node_modules`. Глобальные пакеты npm в этот поиск не входят.',
            en: 'The search goes from the importing file\'s directory up to the root, checking `node_modules` in each. Global npm packages are not part of this search.',
          },
          difficulty: 1,
        },
        {
          id: 'imports-field',
          kind: 'multiple',
          prompt: { ru: 'Какие утверждения о поле `imports` в `package.json` верны?', en: 'Which statements about the `imports` field in `package.json` are true?' },
          options: [
            { id: 'a', text: { ru: 'Ключи начинаются с `#`', en: 'Keys start with `#`' } },
            { id: 'b', text: { ru: 'Псевдонимы видны только коду того же пакета', en: 'Aliases are visible only to code of the same package' } },
            { id: 'c', text: { ru: 'Значения могут быть объектами условий, как в `exports`', en: 'Values can be condition objects, as in `exports`' } },
            { id: 'd', text: { ru: 'Другие пакеты могут импортировать `\'my-lib/#config\'`', en: 'Other packages can import `\'my-lib/#config\'`' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: '`imports` — приватные псевдонимы пакета с префиксом `#`, поддерживающие условия и шаблоны. Снаружи они недоступны: публичный интерфейс задаёт только `exports`.',
            en: '`imports` holds a package\'s private aliases with a `#` prefix, supporting conditions and patterns. They are unreachable from outside: only `exports` defines the public interface.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'resolve-exports',
          title: { ru: 'Разрешение поля exports', en: 'Resolving the exports field' },
          description: {
            ru: 'Напишите `resolveExports(exportsField, subpath, conditions)` — упрощённый алгоритм Node для поля `exports`. `subpath` — `\'.\'` или `\'./…\'`, `conditions` — массив активных условий (например, `[\'node\', \'import\']`). Верните строку-цель или бросьте ошибку с `code === \'ERR_PACKAGE_PATH_NOT_EXPORTED\'`.\n\n1. Строка или объект без ключей, начинающихся с `.`, — сокращение для `{ \'.\': exportsField }`.\n2. Точный ключ без `*` важнее шаблонов. Шаблон содержит одну `*`: он совпадает, если `subpath` начинается с части до `*`, заканчивается частью после неё и совпавший фрагмент непустой. Из нескольких выбирается шаблон с более длинной частью до `*`, при равенстве — с более длинным ключом. Все `*` в цели заменяются совпавшим фрагментом.\n3. Цель-строка — результат. `null` — подпуть закрыт. Объект условий перебирается **в порядке ключей**: ключ подходит, если он `default` или есть в `conditions`; его значение разрешается рекурсивно; если результат — строка или `null`, он и возвращается, иначе перебор продолжается.\n4. Нет подходящего ключа, цель `null` или ни одно условие не подошло — ошибка.',
            en: 'Write `resolveExports(exportsField, subpath, conditions)`, a simplified version of Node\'s algorithm for the `exports` field. `subpath` is `\'.\'` or `\'./…\'`, `conditions` is an array of active conditions (for example `[\'node\', \'import\']`). Return the target string or throw an error with `code === \'ERR_PACKAGE_PATH_NOT_EXPORTED\'`.\n\n1. A string, or an object with no keys starting with `.`, is shorthand for `{ \'.\': exportsField }`.\n2. An exact key without `*` beats patterns. A pattern has one `*`: it matches if `subpath` starts with the part before `*`, ends with the part after it, and the matched fragment is non-empty. Among several, the pattern with the longer part before `*` wins, ties go to the longer key. Every `*` in the target is replaced with the matched fragment.\n3. A string target is the result. `null` means the subpath is closed. A condition object is walked **in key order**: a key fits if it is `default` or is in `conditions`; its value is resolved recursively; if the result is a string or `null`, it is returned, otherwise the walk continues.\n4. No matching key, a `null` target, or no fitting condition means an error.',
          },
          difficulty: 3,
          language: 'javascript',
          starter:
            'function resolveExports(exportsField, subpath, conditions) {\n  if (typeof exportsField === \'string\') return exportsField;\n  return exportsField[subpath];\n}\n',
          solution: `function resolveExports(exportsField, subpath, conditions) {
  const notExported = () => {
    const error = new Error("Package subpath '" + subpath + "' is not exported");
    error.code = 'ERR_PACKAGE_PATH_NOT_EXPORTED';
    return error;
  };

  const isSubpathMap =
    exportsField !== null &&
    typeof exportsField === 'object' &&
    Object.keys(exportsField).some((key) => key.startsWith('.'));
  const map = isSubpathMap ? exportsField : { '.': exportsField };

  const resolveTarget = (target, match) => {
    if (typeof target === 'string') return match === undefined ? target : target.split('*').join(match);
    if (target === null) return null;
    if (typeof target !== 'object') return undefined;
    for (const [key, value] of Object.entries(target)) {
      if (key !== 'default' && !conditions.includes(key)) continue;
      const resolved = resolveTarget(value, match);
      if (resolved !== undefined) return resolved;
    }
    return undefined;
  };

  let target;
  let match;
  if (!subpath.includes('*') && Object.prototype.hasOwnProperty.call(map, subpath)) {
    target = map[subpath];
  } else {
    let bestKey;
    let bestPrefix = -1;
    for (const key of Object.keys(map)) {
      const star = key.indexOf('*');
      if (star === -1) continue;
      const prefix = key.slice(0, star);
      const suffix = key.slice(star + 1);
      const fits = subpath.startsWith(prefix) && subpath.endsWith(suffix) && subpath.length >= key.length;
      if (!fits) continue;
      if (prefix.length > bestPrefix || (prefix.length === bestPrefix && key.length > bestKey.length)) {
        bestKey = key;
        bestPrefix = prefix.length;
        match = subpath.slice(prefix.length, subpath.length - suffix.length);
      }
    }
    if (bestKey === undefined) throw notExported();
    target = map[bestKey];
  }

  const resolved = resolveTarget(target, match);
  if (typeof resolved !== 'string') throw notExported();
  return resolved;
}
`,
          tests: `
const codeOf = (run) => {
  try { run(); } catch (error) { return error.code; }
  return 'no error';
};

test('a string is shorthand for the main entry', () => {
  expect(resolveExports('./index.js', '.', ['require'])).toBe('./index.js');
});

test('conditions follow key order, not the conditions array order', () => {
  const field = { '.': { require: './c.cjs', import: './e.mjs' } };
  expect(resolveExports(field, '.', ['import', 'require'])).toBe('./c.cjs');
  expect(resolveExports(field, '.', ['import'])).toBe('./e.mjs');
});

test('default is the fallback', () => {
  expect(resolveExports({ '.': { import: './e.mjs', default: './d.js' } }, '.', ['require'])).toBe('./d.js');
});

test('nested conditions', () => {
  const field = { '.': { node: { import: './node.mjs', default: './node.cjs' }, default: './browser.js' } };
  expect(resolveExports(field, '.', ['node', 'require'])).toBe('./node.cjs');
  expect(resolveExports(field, '.', ['node', 'import'])).toBe('./node.mjs');
  expect(resolveExports(field, '.', ['browser', 'import'])).toBe('./browser.js');
});

test('an object of conditions without dot keys is shorthand too', () => {
  expect(resolveExports({ import: './a.mjs', default: './a.js' }, '.', ['import'])).toBe('./a.mjs');
});

test('subpath patterns substitute the match, slashes included', () => {
  const field = { './features/*.js': './src/features/*.js' };
  expect(resolveExports(field, './features/auth/login.js', [])).toBe('./src/features/auth/login.js');
});

test('the more specific pattern wins and null closes a subpath', () => {
  const field = { './features/*': './src/*', './features/private/*': null };
  expect(resolveExports(field, './features/x', [])).toBe('./src/x');
  expect(codeOf(() => resolveExports(field, './features/private/key', []))).toBe('ERR_PACKAGE_PATH_NOT_EXPORTED');
});

test('an exact key beats a pattern', () => {
  const field = { './*': './dist/*.js', './package.json': './package.json' };
  expect(resolveExports(field, './package.json', [])).toBe('./package.json');
  expect(resolveExports(field, './utils', [])).toBe('./dist/utils.js');
});

test('unlisted subpaths and unmatched conditions are not exported', () => {
  expect(codeOf(() => resolveExports({ '.': './index.js' }, './internal', []))).toBe('ERR_PACKAGE_PATH_NOT_EXPORTED');
  expect(codeOf(() => resolveExports({ '.': { import: './e.mjs' } }, '.', ['require']))).toBe('ERR_PACKAGE_PATH_NOT_EXPORTED');
});
`,
          hints: [
            {
              ru: 'Разделите задачу на две функции: выбор ключа (точный или лучший шаблон) и рекурсивное разрешение цели по условиям. Различайте `undefined` («условие не подошло, ищем дальше») и `null` («закрыто»).',
              en: 'Split the job into two functions: picking the key (exact or the best pattern) and recursively resolving the target by conditions. Tell `undefined` ("no condition fit, keep looking") apart from `null` ("closed").',
            },
          ],
        },
      ],
    },
    {
      id: 'cjs-esm-interop',
      title: { ru: 'Совместимость CommonJS и ESM', en: 'CommonJS and ESM interop' },
      summary: {
        ru: 'Импорт CommonJS из ESM, require(esm) и import(), createRequire и опасность двойного пакета.',
        en: 'Importing CommonJS from ESM, require(esm) and import(), createRequire and the dual package hazard.',
      },
      sources: [
        { title: 'Node.js — ESM: Interoperability with CommonJS', url: 'https://nodejs.org/api/esm.html#interoperability-with-commonjs' },
        { title: 'Node.js — Loading ECMAScript modules using require()', url: 'https://nodejs.org/api/modules.html#loading-ecmascript-modules-using-require' },
        { title: 'Node.js — module.createRequire()', url: 'https://nodejs.org/api/module.html#modulecreaterequirefilename' },
        { title: 'Node.js — Packages: dual CommonJS/ES module packages', url: 'https://nodejs.org/api/packages.html#dual-commonjses-module-packages' },
      ],
      quiz: [
        {
          id: 'default-from-cjs',
          kind: 'single',
          prompt: {
            ru: 'Что окажется в `legacy`?\n\n```js\n// legacy.cjs\nmodule.exports = { greet() {}, version: 2 };\n\n// app.mjs\nimport legacy from \'./legacy.cjs\';\n```',
            en: 'What ends up in `legacy`?\n\n```js\n// legacy.cjs\nmodule.exports = { greet() {}, version: 2 };\n\n// app.mjs\nimport legacy from \'./legacy.cjs\';\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Объект `module.exports`: `{ greet, version: 2 }`', en: 'The `module.exports` object: `{ greet, version: 2 }`' } },
            { id: 'b', text: '`undefined`' },
            { id: 'c', text: { ru: 'Свойство `module.exports.default`', en: 'The `module.exports.default` property' } },
            { id: 'd', text: { ru: 'Ошибка: CommonJS нельзя импортировать из ESM', en: 'An error: CommonJS cannot be imported from ESM' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'При импорте CommonJS-модуля экспортом по умолчанию становится весь `module.exports`. Свойство `default` не ищется — это частая ошибка тех, кто привык к транспилированному коду с `__esModule`.',
            en: 'When a CommonJS module is imported, the whole `module.exports` becomes the default export. No `default` property is looked up; that is a common mistake of people used to transpiled code with `__esModule`.',
          },
          difficulty: 1,
        },
        {
          id: 'named-dynamic',
          kind: 'single',
          prompt: {
            ru: 'CommonJS-модуль заполняет экспорты в цикле: `for (const k of keys) exports[k] = make(k);`. Что будет при `import { a } from \'./dyn.cjs\'`?',
            en: 'A CommonJS module fills its exports in a loop: `for (const k of keys) exports[k] = make(k);`. What happens with `import { a } from \'./dyn.cjs\'`?',
          },
          options: [
            { id: 'a', text: { ru: 'Ошибка о том, что такого именованного экспорта нет; импорт по умолчанию работает', en: 'An error saying there is no such named export; the default import works' } },
            { id: 'b', text: { ru: 'Сработает: Node выполняет модуль до связывания', en: 'It works: Node runs the module before linking' } },
            { id: 'c', text: { ru: '`a` будет `undefined`', en: '`a` is `undefined`' } },
            { id: 'd', text: { ru: 'Сработает, но привязка будет живой', en: 'It works, with a live binding' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Именованные экспорты CommonJS Node находит статическим анализом исходника. Динамически вычисленные ключи анализ не видит, поэтому имя `a` не существует на этапе связывания. Остаётся `import dyn from \'./dyn.cjs\'` и `dyn.a`.',
            en: 'Node finds CommonJS named exports by statically analysing the source. Dynamically computed keys are invisible to the analysis, so the name `a` does not exist at the linking stage. What remains is `import dyn from \'./dyn.cjs\'` and `dyn.a`.',
          },
          difficulty: 2,
        },
        {
          id: 'require-esm-tla',
          kind: 'single',
          prompt: {
            ru: 'В Node 22.12+ CommonJS-код делает `require(\'./esm.mjs\')`, а `esm.mjs` содержит top-level await. Что произойдёт?',
            en: 'In Node 22.12+ CommonJS code calls `require(\'./esm.mjs\')`, and `esm.mjs` contains top-level await. What happens?',
          },
          options: [
            { id: 'a', text: { ru: 'Ошибка `ERR_REQUIRE_ASYNC_MODULE`', en: 'An `ERR_REQUIRE_ASYNC_MODULE` error' } },
            { id: 'b', text: { ru: '`require` вернёт промис', en: '`require` returns a promise' } },
            { id: 'c', text: { ru: '`require` заблокирует поток, пока await не завершится', en: '`require` blocks the thread until the await finishes' } },
            { id: 'd', text: { ru: 'Модуль загрузится, а await будет проигнорирован', en: 'The module loads and the await is ignored' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`require(esm)` синхронен и работает только с графами без top-level await. Асинхронный граф нужно загружать через `import()`, который возвращает промис.',
            en: '`require(esm)` is synchronous and works only with graphs without top-level await. An asynchronous graph must be loaded with `import()`, which returns a promise.',
          },
          difficulty: 2,
        },
        {
          id: 'dual-hazard',
          kind: 'multiple',
          prompt: {
            ru: 'Пакет публикует отдельные CommonJS- и ESM-сборки через `exports`, в приложении его загружают и через `import`, и через `require`. Чем это грозит?',
            en: 'A package publishes separate CommonJS and ESM builds via `exports`, and an application loads it both through `import` and through `require`. What are the risks?',
          },
          options: [
            { id: 'a', text: { ru: '`instanceof` с классом из другой копии вернёт `false`', en: '`instanceof` with a class from the other copy returns `false`' } },
            { id: 'b', text: { ru: 'Модульное состояние (кэш, реестр) существует в двух копиях', en: 'Module-level state (a cache, a registry) exists in two copies' } },
            { id: 'c', text: { ru: 'npm скачает пакет дважды', en: 'npm downloads the package twice' } },
            { id: 'd', text: { ru: 'Node откажется запускать приложение', en: 'Node refuses to start the application' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Пакет установлен один раз, но загрузчики получают разные файлы, и каждый файл — отдельный модуль со своим состоянием и своими классами. Node это не запрещает, ошибки проявляются только в поведении.',
            en: 'The package is installed once, but the loaders get different files, and each file is a separate module with its own state and its own classes. Node does not forbid it; the bugs show only in behaviour.',
          },
          difficulty: 2,
        },
        {
          id: 'create-require',
          kind: 'single',
          prompt: { ru: 'Зачем в ES-модуле вызывают `createRequire(import.meta.url)`?', en: 'Why do you call `createRequire(import.meta.url)` in an ES module?' },
          options: [
            { id: 'a', text: { ru: 'Чтобы получить `require` для CommonJS-модулей, JSON, аддонов `.node` и `require.resolve`', en: 'To get a `require` for CommonJS modules, JSON, `.node` addons and `require.resolve`' } },
            { id: 'b', text: { ru: 'Чтобы превратить ES-модуль в CommonJS', en: 'To turn the ES module into CommonJS' } },
            { id: 'c', text: { ru: 'Чтобы включить top-level await', en: 'To enable top-level await' } },
            { id: 'd', text: { ru: 'Чтобы отключить проверку поля `exports`', en: 'To disable the `exports` field check' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`createRequire` создаёт функцию `require`, которая разрешает пути относительно переданного файла. Формат модуля она не меняет, и `exports` пакетов по-прежнему соблюдается.',
            en: '`createRequire` creates a `require` function that resolves paths relative to the given file. It does not change the module\'s format, and packages\' `exports` is still honoured.',
          },
          difficulty: 1,
        },
        {
          id: 'require-esm-shape',
          kind: 'single',
          prompt: {
            ru: 'Что вернёт `require(\'./lib.mjs\')` в Node 22.12+?\n\n```js\n// lib.mjs\nexport default function hello() {}\nexport const answer = 42;\n```',
            en: 'What does `require(\'./lib.mjs\')` return in Node 22.12+?\n\n```js\n// lib.mjs\nexport default function hello() {}\nexport const answer = 42;\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Объект пространства имён: `{ default: hello, answer: 42 }`', en: 'The namespace object: `{ default: hello, answer: 42 }`' } },
            { id: 'b', text: { ru: 'Функцию `hello`', en: 'The `hello` function' } },
            { id: 'c', text: { ru: 'Промис объекта пространства имён', en: 'A promise of the namespace object' } },
            { id: 'd', text: '`42`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`require(esm)` синхронно возвращает объект пространства имён, где экспорт по умолчанию лежит в `default`. Вернуть другое значение модуль может, только экспортировав имя `"module.exports"`. Промис возвращает `import()`.',
            en: '`require(esm)` synchronously returns the namespace object, with the default export under `default`. A module can make it return something else only by exporting the name `"module.exports"`. `import()` is what returns a promise.',
          },
          difficulty: 2,
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'copy-vs-binding',
      kind: 'single',
      prompt: {
        ru: 'Один и тот же счётчик написан в двух форматах. Что выведут скрипты?\n\n```js\n// counter.cjs\nlet count = 0;\nmodule.exports = { count, inc() { count++; } };\n// app.cjs\nconst { count, inc } = require(\'./counter.cjs\');\ninc();\nconsole.log(count);\n\n// counter.mjs\nexport let count = 0;\nexport function inc() { count++; }\n// app.mjs\nimport { count, inc } from \'./counter.mjs\';\ninc();\nconsole.log(count);\n```',
        en: 'The same counter is written in two formats. What do the scripts print?\n\n```js\n// counter.cjs\nlet count = 0;\nmodule.exports = { count, inc() { count++; } };\n// app.cjs\nconst { count, inc } = require(\'./counter.cjs\');\ninc();\nconsole.log(count);\n\n// counter.mjs\nexport let count = 0;\nexport function inc() { count++; }\n// app.mjs\nimport { count, inc } from \'./counter.mjs\';\ninc();\nconsole.log(count);\n```',
      },
      options: [
        { id: 'a', text: { ru: '`app.cjs`: `0`, `app.mjs`: `1`', en: '`app.cjs`: `0`, `app.mjs`: `1`' } },
        { id: 'b', text: { ru: 'Оба выведут `1`', en: 'Both print `1`' } },
        { id: 'c', text: { ru: 'Оба выведут `0`', en: 'Both print `0`' } },
        { id: 'd', text: { ru: '`app.cjs`: `1`, `app.mjs`: `0`', en: '`app.cjs`: `1`, `app.mjs`: `0`' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'В CommonJS значение `count` скопировано в объект экспорта при загрузке, а потом ещё раз — при деструктуризации; `inc` меняет локальную переменную модуля. В ESM импорт — живая привязка к самой переменной.',
        en: 'In CommonJS the value of `count` was copied into the export object at load time, and again on destructuring; `inc` changes the module\'s local variable. In ESM the import is a live binding to the variable itself.',
      },
      difficulty: 2,
    },
    {
      id: 'which-files-esm',
      kind: 'multiple',
      prompt: {
        ru: 'В корневом `package.json` пакета указано `"type": "module"`, а в `lib/package.json` — `"type": "commonjs"`. Какие файлы загрузятся как ES-модули?',
        en: 'The package\'s root `package.json` says `"type": "module"`, and `lib/package.json` says `"type": "commonjs"`. Which files load as ES modules?',
      },
      options: [
        { id: 'a', text: '`src/app.js`' },
        { id: 'b', text: '`src/legacy.cjs`' },
        { id: 'c', text: '`lib/tool.mjs`' },
        { id: 'd', text: '`lib/helper.js`' },
      ],
      correct: ['a', 'c'],
      explanation: {
        ru: 'Для `.js` решает ближайший `package.json`: у `src/app.js` это корневой (`module`), у `lib/helper.js` — `lib/package.json` (`commonjs`). Расширения `.mjs` и `.cjs` задают формат независимо от поля.',
        en: 'For `.js` the nearest `package.json` decides: for `src/app.js` it is the root one (`module`), for `lib/helper.js` it is `lib/package.json` (`commonjs`). The `.mjs` and `.cjs` extensions set the format regardless of the field.',
      },
      difficulty: 2,
    },
    {
      id: 'loaders-differ',
      kind: 'multiple',
      prompt: { ru: 'Какие утверждения о загрузчиках CommonJS и ESM в Node верны?', en: 'Which statements about Node\'s CommonJS and ESM loaders are true?' },
      options: [
        { id: 'a', text: { ru: '`require(\'./utils\')` подбирает расширение, `import \'./utils\'` — нет', en: '`require(\'./utils\')` tries extensions, `import \'./utils\'` does not' } },
        { id: 'b', text: { ru: 'Оба соблюдают поле `exports` пакета', en: 'Both honour a package\'s `exports` field' } },
        { id: 'c', text: { ru: 'Динамический `import()` доступен и в CommonJS', en: 'Dynamic `import()` is available in CommonJS too' } },
        { id: 'd', text: { ru: 'Оба выполняют модуль при каждом импорте заново', en: 'Both run a module again on every import' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Подбор расширений — особенность CommonJS. `exports` учитывают оба загрузчика, только с разными условиями (`require` и `import`). `import()` работает в любом формате. Модуль в обоих случаях выполняется один раз и кэшируется.',
        en: 'Trying extensions is a CommonJS feature. Both loaders honour `exports`, just with different conditions (`require` and `import`). `import()` works in either format. In both cases a module runs once and is cached.',
      },
      difficulty: 2,
    },
    {
      id: 'singleton-split',
      kind: 'single',
      prompt: {
        ru: 'Пакет `registry` хранит реестр плагинов в переменной модуля и объявляет `"exports": { "import": "./index.mjs", "require": "./index.cjs" }` с независимыми реализациями. Плагин регистрируется через `require(\'registry\')`, а приложение читает реестр через `import`. Что увидит приложение?',
        en: 'Package `registry` keeps a plugin registry in a module variable and declares `"exports": { "import": "./index.mjs", "require": "./index.cjs" }` with independent implementations. A plugin registers through `require(\'registry\')`, and the application reads the registry through `import`. What does the application see?',
      },
      options: [
        { id: 'a', text: { ru: 'Пустой реестр: загружены два разных модуля с отдельным состоянием', en: 'An empty registry: two different modules with separate state were loaded' } },
        { id: 'b', text: { ru: 'Зарегистрированный плагин: кэш модулей общий', en: 'The registered plugin: the module cache is shared' } },
        { id: 'c', text: { ru: 'Ошибку `ERR_PACKAGE_PATH_NOT_EXPORTED`', en: 'An `ERR_PACKAGE_PATH_NOT_EXPORTED` error' } },
        { id: 'd', text: { ru: 'Ошибку `ERR_REQUIRE_ESM`', en: 'An `ERR_REQUIRE_ESM` error' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Условия отдали загрузчикам разные файлы, а кэш привязан к пути файла. Это классическая опасность двойного пакета. Ошибок разрешения нет: оба пути экспортированы, и `require` получает CommonJS-файл.',
        en: 'The conditions gave the loaders different files, and the cache is keyed by file path. That is the classic dual package hazard. There are no resolution errors: both paths are exported, and `require` gets the CommonJS file.',
      },
      difficulty: 3,
    },
  ],
};
