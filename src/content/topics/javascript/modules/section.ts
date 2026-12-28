import type { SectionDef } from '../../../types';

export const modules: SectionDef = {
  id: 'modules',
  title: { ru: 'Модули', en: 'Modules' },
  summary: {
    ru: 'ES-модули и CommonJS, фазы загрузки, живые привязки, порядок выполнения и циклы, динамический import() и разделение кода.',
    en: 'ES modules and CommonJS, loading phases, live bindings, evaluation order and cycles, dynamic import() and code splitting.',
  },
  articles: [
    {
      id: 'esm-vs-commonjs',
      title: { ru: 'ES-модули и CommonJS', en: 'ES modules vs CommonJS' },
      summary: {
        ru: 'Синтаксис, статическая и динамическая структура, кэш require, три фазы загрузки ESM, tree shaking, совместимость в Node.js.',
        en: 'Syntax, static vs dynamic structure, the require cache, the three ESM loading phases, tree shaking, interop in Node.js.',
      },
      sources: [
        { title: 'MDN — JavaScript modules', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules' },
        { title: 'Node.js — Modules: CommonJS modules', url: 'https://nodejs.org/api/modules.html' },
        { title: 'Node.js — Modules: ECMAScript modules', url: 'https://nodejs.org/api/esm.html' },
        { title: 'javascript.info — Modules, introduction', url: 'https://javascript.info/modules-intro' },
      ],
      quiz: [
        {
          id: 'static-imports',
          kind: 'multiple',
          prompt: {
            ru: 'Что следует из того, что `import`/`export` в ES-модулях статические?',
            en: 'What follows from `import`/`export` being static in ES modules?',
          },
          options: [
            { id: 'a', text: { ru: 'Сборщик может удалить неиспользуемые экспорты (tree shaking)', en: 'A bundler can drop unused exports (tree shaking)' } },
            { id: 'b', text: { ru: 'Отсутствующий именованный экспорт обнаруживается до выполнения кода', en: 'A missing named export is detected before any code runs' } },
            { id: 'c', text: { ru: '`import` можно писать внутри `if`', en: '`import` can be written inside an `if`' } },
            { id: 'd', text: { ru: 'Спецификатор в объявлении `import` может быть переменной', en: 'The specifier in an `import` declaration can be a variable' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Статическая структура позволяет построить и связать граф без запуска кода: так работают tree shaking и ранние ошибки связывания. Именно поэтому объявление `import` нельзя поставить в `if` и нельзя передать ему переменную — для этого есть `import()`.',
            en: 'The static structure lets the graph be built and linked without running code: that is what enables tree shaking and early linking errors. It is also why an `import` declaration cannot go inside an `if` or take a variable — that is what `import()` is for.',
          },
          difficulty: 1,
        },
        {
          id: 'exports-reassign',
          kind: 'single',
          prompt: {
            ru: 'Что вернёт `require(\'./a\')` в Node.js?\n\n```js\n// a.js (CommonJS)\nexports.x = 1;\nexports = { y: 2 };\n```',
            en: 'What does `require(\'./a\')` return in Node.js?\n\n```js\n// a.js (CommonJS)\nexports.x = 1;\nexports = { y: 2 };\n```',
          },
          options: [
            { id: 'a', text: '`{ x: 1 }`' },
            { id: 'b', text: '`{ y: 2 }`' },
            { id: 'c', text: '`{ x: 1, y: 2 }`' },
            { id: 'd', text: '`{}`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`exports` — параметр обёртки, ссылающийся на `module.exports`. Присваивание `exports = …` лишь перенаправляет локальный параметр, а `require` возвращает `module.exports`, где уже лежит `x: 1`.',
            en: '`exports` is a wrapper parameter that references `module.exports`. Assigning `exports = …` only redirects the local parameter, while `require` returns `module.exports`, which already holds `x: 1`.',
          },
          difficulty: 2,
        },
        {
          id: 'module-differences',
          kind: 'multiple',
          prompt: {
            ru: 'Что верно для ES-модулей, но не для CommonJS?',
            en: 'What is true for ES modules but not for CommonJS?',
          },
          options: [
            { id: 'a', text: { ru: 'Код всегда выполняется в строгом режиме', en: 'Code always runs in strict mode' } },
            { id: 'b', text: { ru: '`this` на верхнем уровне равен `undefined`', en: 'Top-level `this` is `undefined`' } },
            { id: 'c', text: { ru: 'Модуль выполняется один раз и кэшируется', en: 'A module runs once and is cached' } },
            { id: 'd', text: { ru: 'Разрешён `await` на верхнем уровне', en: 'Top-level `await` is allowed' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Строгий режим, `this === undefined` и top-level `await` — особенности ESM. Однократное выполнение с кэшем есть в обеих системах.',
            en: 'Strict mode, `this === undefined` and top-level `await` are ESM features. Running once and caching happen in both systems.',
          },
          difficulty: 1,
        },
        {
          id: 'type-field',
          kind: 'single',
          prompt: {
            ru: 'В `package.json` указано `"type": "module"`. Как Node.js загрузит `utils.cjs` и `index.js` из этого пакета?',
            en: '`package.json` has `"type": "module"`. How does Node.js load `utils.cjs` and `index.js` from this package?',
          },
          options: [
            { id: 'a', text: { ru: '`utils.cjs` — как CommonJS, `index.js` — как ES-модуль', en: '`utils.cjs` as CommonJS, `index.js` as an ES module' } },
            { id: 'b', text: { ru: 'Оба — как ES-модули', en: 'Both as ES modules' } },
            { id: 'c', text: { ru: 'Оба — как CommonJS', en: 'Both as CommonJS' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Расширения `.cjs` и `.mjs` задают формат явно и сильнее поля `"type"`. Поле влияет только на файлы `.js`.',
            en: 'The `.cjs` and `.mjs` extensions set the format explicitly and override the `"type"` field. The field affects only `.js` files.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'mini-require',
          title: { ru: 'Мини-загрузчик CommonJS', en: 'A mini CommonJS loader' },
          description: {
            ru: 'Напишите `createRequire(modules)`. `modules` — объект «id → фабрика `(module, exports, require) => void`». Возвращаемая функция `require(id)` выполняет фабрику один раз и кэширует `module.exports` (повторный `require` возвращает тот же объект). Модуль кладётся в кэш **до** выполнения фабрики, поэтому при циклической зависимости возвращается частично заполненный `exports`. Для неизвестного id бросайте `Error` с сообщением `Cannot find module \'<id>\'`.',
            en: 'Write `createRequire(modules)`. `modules` is an object "id → factory `(module, exports, require) => void`". The returned `require(id)` runs the factory once and caches `module.exports` (a repeated `require` returns the same object). The module goes into the cache **before** the factory runs, so a circular dependency returns a partially filled `exports`. For an unknown id throw an `Error` with the message `Cannot find module \'<id>\'`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function createRequire(modules) {\n  return function load(id) {\n    const module = { exports: {} };\n    modules[id](module, module.exports, load);\n    return module.exports;\n  };\n}\n',
          solution: `function createRequire(modules) {
  const cache = new Map();
  function load(id) {
    if (cache.has(id)) return cache.get(id).exports;
    const factory = modules[id];
    if (typeof factory !== 'function') throw new Error("Cannot find module '" + id + "'");
    const module = { exports: {} };
    cache.set(id, module);
    factory(module, module.exports, load);
    return module.exports;
  }
  return load;
}
`,
          tests: `
test('returns exports and supports module.exports replacement', () => {
  const load = createRequire({
    math: (module) => { module.exports = { add: (a, b) => a + b }; },
    app: (module, exports, req) => { exports.result = req('math').add(2, 3); },
  });
  expect(load('app').result).toBe(5);
});

test('runs each module once and caches it', () => {
  const factory = fn((module) => { module.exports = { created: {} }; });
  const load = createRequire({ once: factory });
  expect(load('once')).toBe(load('once'));
  expect(factory).toHaveBeenCalledTimes(1);
});

test('returns partial exports on cycles', () => {
  const seen = {};
  const load = createRequire({
    a: (module, exports, req) => {
      exports.early = 'a-early';
      seen.bFromA = req('b').value;
      exports.late = 'a-late';
    },
    b: (module, exports, req) => {
      const a = req('a');
      seen.aEarly = a.early;
      seen.aLate = a.late;
      exports.value = 'b';
    },
  });
  load('a');
  expect(seen).toEqual({ aEarly: 'a-early', aLate: undefined, bFromA: 'b' });
});

test('throws for unknown modules', () => {
  expect(() => createRequire({})('nope')).toThrow("Cannot find module 'nope'");
});
`,
          hints: [
            {
              ru: 'Храните кэш `id → module` в замыкании и добавляйте модуль в кэш перед вызовом фабрики.',
              en: 'Keep an `id → module` cache in the closure and add the module to it before calling the factory.',
            },
          ],
        },
      ],
    },
    {
      id: 'live-bindings',
      title: { ru: 'Живые привязки, порядок выполнения и циклы', en: 'Live bindings, evaluation order and cycles' },
      summary: {
        ru: 'Импорт как привязка только для чтения, копии значений в CommonJS, export default, объекты пространства имён, порядок выполнения, циклы.',
        en: 'Imports as read-only bindings, value copies in CommonJS, export default, namespace objects, evaluation order, cycles.',
      },
      sources: [
        { title: 'MDN — import', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import' },
        { title: 'MDN — export', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/export' },
        { title: 'Node.js — Modules: cycles', url: 'https://nodejs.org/api/modules.html#cycles' },
        { title: 'ECMAScript — Module Namespace Exotic Objects', url: 'https://tc39.es/ecma262/#sec-module-namespace-exotic-objects' },
      ],
      quiz: [
        {
          id: 'live-counter',
          kind: 'single',
          prompt: {
            ru: 'Что выведет `main.mjs`?\n\n```js\n// counter.mjs\nexport let count = 0;\nexport const inc = () => { count++; };\n\n// main.mjs\nimport { count, inc } from \'./counter.mjs\';\ninc();\ninc();\nconsole.log(count);\n```',
            en: 'What does `main.mjs` print?\n\n```js\n// counter.mjs\nexport let count = 0;\nexport const inc = () => { count++; };\n\n// main.mjs\nimport { count, inc } from \'./counter.mjs\';\ninc();\ninc();\nconsole.log(count);\n```',
          },
          options: [
            { id: 'a', text: '`0`' },
            { id: 'b', text: '`2`' },
            { id: 'c', text: { ru: 'Ошибку `TypeError`', en: 'A `TypeError`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Импорт — живая привязка к переменной `count` модуля `counter.mjs`, поэтому виден результат обоих инкрементов. Ошибка была бы при попытке присвоить `count` в `main.mjs`.',
            en: 'The import is a live binding to the `count` variable of `counter.mjs`, so both increments are visible. An error would happen only when assigning to `count` in `main.mjs`.',
          },
          difficulty: 1,
        },
        {
          id: 'cjs-copy',
          kind: 'single',
          prompt: {
            ru: 'Что выведет `main.cjs`?\n\n```js\n// counter.cjs\nlet count = 0;\nmodule.exports = { count, inc: () => { count++; } };\n\n// main.cjs\nconst counter = require(\'./counter.cjs\');\ncounter.inc();\nconsole.log(counter.count);\n```',
            en: 'What does `main.cjs` print?\n\n```js\n// counter.cjs\nlet count = 0;\nmodule.exports = { count, inc: () => { count++; } };\n\n// main.cjs\nconst counter = require(\'./counter.cjs\');\ncounter.inc();\nconsole.log(counter.count);\n```',
          },
          options: [
            { id: 'a', text: '`0`' },
            { id: 'b', text: '`1`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В объект `module.exports` скопировано значение `count` на момент создания объекта. `inc` меняет локальную переменную модуля, а не свойство объекта.',
            en: 'The `module.exports` object got a copy of `count` at the moment it was created. `inc` changes the module\'s local variable, not the object\'s property.',
          },
          difficulty: 2,
        },
        {
          id: 'default-expression',
          kind: 'single',
          prompt: {
            ru: 'Что увидит модуль, импортирующий `value` по умолчанию, после вызова `update()`?\n\n```js\nlet value = 1;\nexport default value;\nexport function update() { value = 2; }\n```',
            en: 'What does a module that default-imports `value` see after `update()` is called?\n\n```js\nlet value = 1;\nexport default value;\nexport function update() { value = 2; }\n```',
          },
          options: [
            { id: 'a', text: '`1`' },
            { id: 'b', text: '`2`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`export default` с выражением экспортирует значение, вычисленное один раз. Живую привязку дал бы `export { value as default }`.',
            en: '`export default` with an expression exports a value computed once. `export { value as default }` would give a live binding.',
          },
          difficulty: 2,
        },
        {
          id: 'eval-order',
          kind: 'single',
          prompt: {
            ru: '`main` импортирует `a`, затем `b`; `a` импортирует `c`; `b` импортирует `c`. Каждый модуль печатает своё имя на верхнем уровне. Что выведется?',
            en: '`main` imports `a`, then `b`; `a` imports `c`; `b` imports `c`. Each module prints its name at the top level. What is printed?',
          },
          options: [
            { id: 'a', text: '`c a b main`' },
            { id: 'b', text: '`main a c b c`' },
            { id: 'c', text: '`c a c b main`' },
            { id: 'd', text: '`main a b c`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Модули выполняются после своих зависимостей (обход в глубину, post-order), каждый один раз. `c` выполнится при обходе `a`, а для `b` он уже готов.',
            en: 'Modules run after their dependencies (depth-first, post-order), each exactly once. `c` runs while visiting `a`, and is already done when `b` needs it.',
          },
          difficulty: 2,
        },
        {
          id: 'esm-cycle',
          kind: 'single',
          prompt: {
            ru: 'Точка входа — `a.mjs`. Что произойдёт?\n\n```js\n// a.mjs\nimport { b } from \'./b.mjs\';\nexport const a = \'A\';\n\n// b.mjs\nimport { a } from \'./a.mjs\';\nconsole.log(a);\nexport const b = \'B\';\n```',
            en: 'The entry is `a.mjs`. What happens?\n\n```js\n// a.mjs\nimport { b } from \'./b.mjs\';\nexport const a = \'A\';\n\n// b.mjs\nimport { a } from \'./a.mjs\';\nconsole.log(a);\nexport const b = \'B\';\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Выведется `A`', en: 'It prints `A`' } },
            { id: 'b', text: { ru: 'Выведется `undefined`', en: 'It prints `undefined`' } },
            { id: 'c', text: { ru: '`ReferenceError`: `a` ещё не инициализирована', en: '`ReferenceError`: `a` is not initialized yet' } },
          ],
          correct: ['c'],
          explanation: {
            ru: '`b.mjs` выполняется первым, потому что это зависимость `a.mjs`. Привязка `a` уже связана, но `const a` ещё в TDZ, поэтому чтение бросает `ReferenceError`. В CommonJS аналогичный код молча дал бы `undefined`.',
            en: '`b.mjs` runs first because it is a dependency of `a.mjs`. The `a` binding is linked, but `const a` is still in its TDZ, so the read throws a `ReferenceError`. Equivalent CommonJS code would silently give `undefined`.',
          },
          difficulty: 3,
        },
      ],
      tasks: [
        {
          id: 'evaluation-order',
          title: { ru: 'Порядок выполнения модулей', en: 'Module evaluation order' },
          description: {
            ru: 'Напишите `evaluationOrder(graph, entry)`. `graph` — объект «id модуля → массив его импортов в порядке объявления». Верните массив id в порядке, в котором выполнились бы ES-модули: каждый модуль после всех своих зависимостей (обход в глубину, post-order), каждый ровно один раз. При цикле модуль, который уже в процессе обхода, повторно не посещается.',
            en: 'Write `evaluationOrder(graph, entry)`. `graph` is an object "module id → array of its imports in declaration order". Return the ids in the order ES modules would be evaluated: each module after all of its dependencies (depth-first, post-order), each exactly once. On a cycle, a module that is already being visited is not visited again.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function evaluationOrder(graph, entry) {\n  const order = [entry];\n  for (const dep of graph[entry] ?? []) order.push(dep);\n  return order;\n}\n',
          solution: `function evaluationOrder(graph, entry) {
  const order = [];
  const visited = new Set();
  const visit = (id) => {
    if (visited.has(id)) return;
    visited.add(id);
    for (const dep of graph[id] ?? []) visit(dep);
    order.push(id);
  };
  visit(entry);
  return order;
}
`,
          tests: `
test('dependencies first, shared dependency once', () => {
  const graph = { main: ['a', 'b'], a: ['c'], b: ['c'], c: [] };
  expect(evaluationOrder(graph, 'main')).toEqual(['c', 'a', 'b', 'main']);
});

test('respects import declaration order', () => {
  const graph = { main: ['b', 'a'], a: [], b: [] };
  expect(evaluationOrder(graph, 'main')).toEqual(['b', 'a', 'main']);
});

test('handles cycles', () => {
  const graph = { a: ['b'], b: ['a', 'c'], c: [] };
  expect(evaluationOrder(graph, 'a')).toEqual(['c', 'b', 'a']);
});

test('ignores modules unreachable from the entry', () => {
  const graph = { main: ['x'], x: [], unused: ['x'] };
  expect(evaluationOrder(graph, 'main')).toEqual(['x', 'main']);
});
`,
          hints: [
            {
              ru: 'Рекурсивный обход: отметьте модуль посещённым до обхода зависимостей, а в результат добавляйте после.',
              en: 'Recursive traversal: mark the module visited before visiting its dependencies, and add it to the result after.',
            },
          ],
        },
      ],
    },
    {
      id: 'dynamic-import',
      title: { ru: 'Динамический import()', en: 'Dynamic import()' },
      summary: {
        ru: 'import() и объект пространства имён, разделение кода и ленивая загрузка, кэширование, top-level await, import.meta, атрибуты импорта.',
        en: 'import() and the namespace object, code splitting and lazy loading, caching, top-level await, import.meta, import attributes.',
      },
      sources: [
        { title: 'MDN — import()', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import' },
        { title: 'MDN — import.meta', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import.meta' },
        { title: 'javascript.info — Dynamic imports', url: 'https://javascript.info/modules-dynamic-imports' },
      ],
      quiz: [
        {
          id: 'import-returns',
          kind: 'single',
          prompt: {
            ru: 'Как получить экспорт по умолчанию из `import(\'./chart.js\')`?',
            en: 'How do you get the default export from `import(\'./chart.js\')`?',
          },
          options: [
            { id: 'a', text: "`const Chart = await import('./chart.js')`" },
            { id: 'b', text: "`const { default: Chart } = await import('./chart.js')`" },
            { id: 'c', text: "`const Chart = import('./chart.js').default`" },
          ],
          correct: ['b'],
          explanation: {
            ru: '`import()` возвращает промис объекта пространства имён, где экспорт по умолчанию лежит под ключом `default`. Первый вариант даст весь объект, а третий читает `default` у промиса.',
            en: '`import()` returns a promise of the namespace object, where the default export lives under the `default` key. The first option gives the whole object, and the third reads `default` from the promise.',
          },
          difficulty: 1,
        },
        {
          id: 'import-anywhere',
          kind: 'multiple',
          prompt: { ru: 'Что верно для `import()`?', en: 'What is true for `import()`?' },
          options: [
            { id: 'a', text: { ru: 'Можно вызвать внутри функции или условия', en: 'It can be called inside a function or a condition' } },
            { id: 'b', text: { ru: 'Спецификатор может быть вычисляемым выражением', en: 'The specifier can be a computed expression' } },
            { id: 'c', text: { ru: 'Работает и в файлах CommonJS', en: 'It works in CommonJS files too' } },
            { id: 'd', text: { ru: 'Каждый вызов заново выполняет модуль', en: 'Each call evaluates the module again' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: '`import()` — выражение, доступное везде, в том числе в CommonJS. Модуль выполняется один раз; повторные вызовы возвращают тот же объект пространства имён.',
            en: '`import()` is an expression available everywhere, CommonJS included. The module is evaluated once; repeated calls return the same namespace object.',
          },
          difficulty: 1,
        },
        {
          id: 'code-splitting',
          kind: 'single',
          prompt: {
            ru: 'Что делает сборщик вроде Rspack с `import(\'./Editor\')` в коде приложения?',
            en: 'What does a bundler like Rspack do with `import(\'./Editor\')` in application code?',
          },
          options: [
            { id: 'a', text: { ru: 'Выносит `Editor` и его собственные зависимости в отдельный чанк, загружаемый при вызове', en: 'Moves `Editor` and its own dependencies into a separate chunk loaded when the call runs' } },
            { id: 'b', text: { ru: 'Встраивает модуль в основной бандл', en: 'Inlines the module into the main bundle' } },
            { id: 'c', text: { ru: 'Удаляет модуль как неиспользуемый', en: 'Removes the module as unused' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Каждый `import()` — точка разделения: модуль попадает в отдельный чанк и скачивается только при выполнении вызова. На этом построены ленивые маршруты и `React.lazy`.',
            en: 'Every `import()` is a split point: the module goes into its own chunk and is downloaded only when the call runs. Lazy routes and `React.lazy` are built on this.',
          },
          difficulty: 1,
        },
        {
          id: 'tla-effect',
          kind: 'single',
          prompt: {
            ru: 'Модуль `config.js` делает `await fetch(…)` на верхнем уровне. Что происходит с модулем `app.js`, который статически импортирует `config.js`?',
            en: 'Module `config.js` does `await fetch(…)` at the top level. What happens to `app.js`, which statically imports `config.js`?',
          },
          options: [
            { id: 'a', text: { ru: '`app.js` не начнёт выполняться, пока `config.js` не завершится', en: '`app.js` does not start evaluating until `config.js` finishes' } },
            { id: 'b', text: { ru: '`app.js` выполнится сразу и увидит `undefined` в импортах', en: '`app.js` runs at once and sees `undefined` imports' } },
            { id: 'c', text: { ru: 'Это синтаксическая ошибка', en: 'It is a syntax error' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Top-level await делает выполнение модуля асинхронным, и зависящие от него модули ждут его завершения. Поэтому медленный `await` верхнего уровня задерживает запуск всего, что от него зависит.',
            en: 'Top-level await makes the module\'s evaluation asynchronous, and modules depending on it wait for it to finish. That is why a slow top-level `await` delays everything that depends on it.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'lazy-loader',
          title: { ru: 'Ленивая загрузка с повтором', en: 'Lazy loading with retry' },
          description: {
            ru: 'Напишите `lazy(loader)`. `loader` — функция без аргументов, возвращающая промис (как `() => import(\'./x.js\')`). `lazy` возвращает функцию `load()`, которая при первом вызове вызывает `loader` и кэширует промис: повторные и одновременные вызовы получают тот же промис, а `loader` больше не вызывается. Если промис отклонился, кэш сбрасывается, и следующий `load()` снова вызывает `loader`.',
            en: 'Write `lazy(loader)`. `loader` is a no-argument function returning a promise (like `() => import(\'./x.js\')`). `lazy` returns a `load()` function that calls `loader` on the first call and caches the promise: repeated and concurrent calls get the same promise and `loader` is not called again. If the promise rejects, the cache is cleared and the next `load()` calls `loader` again.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function lazy(loader) {\n  return () => loader();\n}\n',
          solution: `function lazy(loader) {
  let promise = null;
  return function load() {
    if (!promise) {
      promise = loader().catch((error) => {
        promise = null;
        throw error;
      });
    }
    return promise;
  };
}
`,
          tests: `
test('calls the loader once and shares the promise', async () => {
  const loader = fn(() => Promise.resolve({ default: 'Editor' }));
  const load = lazy(loader);
  const [a, b] = await Promise.all([load(), load()]);
  await load();
  expect(a).toBe(b);
  expect(a.default).toBe('Editor');
  expect(loader).toHaveBeenCalledTimes(1);
});

test('does not call the loader before load()', () => {
  const loader = fn(() => Promise.resolve({}));
  lazy(loader);
  expect(loader).toHaveBeenCalledTimes(0);
});

test('retries after a failure', async () => {
  let attempt = 0;
  const loader = fn(() => (++attempt === 1 ? Promise.reject(new Error('network')) : Promise.resolve({ ok: true })));
  const load = lazy(loader);
  await expect(load()).rejects.toThrow('network');
  await expect(load()).resolves.toEqual({ ok: true });
  await load();
  expect(loader).toHaveBeenCalledTimes(2);
});
`,
          hints: [
            {
              ru: 'Храните промис в замыкании; в его `catch` обнулите кэш и бросьте ошибку дальше.',
              en: 'Keep the promise in the closure; in its `catch`, clear the cache and rethrow.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'cjs-vs-esm-cycle',
      kind: 'single',
      prompt: {
        ru: 'В циклической зависимости модуль читает экспорт, который ещё не задан. Чем различается результат?',
        en: 'In a circular dependency a module reads an export that is not set yet. How does the result differ?',
      },
      options: [
        { id: 'a', text: { ru: 'CommonJS: `undefined`; ESM с `const`: `ReferenceError`', en: 'CommonJS: `undefined`; ESM with `const`: `ReferenceError`' } },
        { id: 'b', text: { ru: 'Обе системы бросают `ReferenceError`', en: 'Both systems throw a `ReferenceError`' } },
        { id: 'c', text: { ru: 'Обе системы зацикливаются', en: 'Both systems loop forever' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'CommonJS отдаёт частично заполненный объект `exports`, где свойства ещё нет. В ESM привязка существует, но `const` до инициализации находится в TDZ. Ни одна система не зацикливается, потому что модуль регистрируется до выполнения.',
        en: 'CommonJS hands out a partially filled `exports` object that lacks the property. In ESM the binding exists, but a `const` is in its TDZ until initialized. Neither system loops, because the module is registered before it runs.',
      },
      difficulty: 2,
    },
    {
      id: 'tree-shaking',
      kind: 'multiple',
      prompt: {
        ru: 'Что мешает сборщику удалить неиспользуемый код (tree shaking)?',
        en: 'What prevents a bundler from removing unused code (tree shaking)?',
      },
      options: [
        { id: 'a', text: '`const lib = require(name)`' },
        { id: 'b', text: "`import { used } from './lib.js'`" },
        { id: 'c', text: { ru: 'Побочные эффекты на верхнем уровне модуля', en: 'Side effects at the module top level' } },
        { id: 'd', text: "`const lib = await import('./lib.js')`" },
      ],
      correct: ['a', 'c', 'd'],
      explanation: {
        ru: 'Динамический `require` и `import()` не говорят, какие экспорты нужны, поэтому модуль остаётся целиком. Побочные эффекты верхнего уровня нельзя выбросить, не изменив поведение. Статический именованный импорт — как раз то, что позволяет удалить остальное.',
        en: 'A dynamic `require` and `import()` do not say which exports are needed, so the module is kept whole. Top-level side effects cannot be dropped without changing behaviour. A static named import is exactly what lets the rest be removed.',
      },
      difficulty: 2,
    },
    {
      id: 'namespace-object',
      kind: 'multiple',
      prompt: {
        ru: 'Что верно для `ns` из `import * as ns from \'./m.mjs\'`?',
        en: 'What is true for `ns` from `import * as ns from \'./m.mjs\'`?',
      },
      options: [
        { id: 'a', text: { ru: 'Свойства `ns` живые: отражают текущие значения экспортов', en: '`ns` properties are live: they reflect current export values' } },
        { id: 'b', text: { ru: '`ns.newProp = 1` добавит свойство', en: '`ns.newProp = 1` adds a property' } },
        { id: 'c', text: { ru: 'Прототип `ns` равен `null`', en: 'The prototype of `ns` is `null`' } },
        { id: 'd', text: { ru: '`await import(\'./m.mjs\')` вернёт тот же объект', en: '`await import(\'./m.mjs\')` returns the same object' } },
      ],
      correct: ['a', 'c', 'd'],
      explanation: {
        ru: 'Объект пространства имён живой, нерасширяемый, без прототипа и один на модуль, поэтому `import()` того же модуля вернёт его же. Добавить свойство нельзя: в строгом коде модуля это `TypeError`.',
        en: 'A namespace object is live, non-extensible, has no prototype and is unique per module, so `import()` of the same module returns it. Adding a property is impossible: in strict module code it is a `TypeError`.',
      },
      difficulty: 3,
    },
  ],
  tasks: [
    {
      id: 'live-namespace',
      title: { ru: 'Живой объект пространства имён', en: 'A live namespace object' },
      description: {
        ru: 'Напишите `createNamespace(scope, names)`, имитирующую объект пространства имён ES-модуля. `scope` — объект с текущими значениями переменных модуля, `names` — массив имён экспортов. Результат: объект без прототипа, с перечисляемыми свойствами-геттерами для каждого имени в **отсортированном** порядке; геттер читает текущее значение `scope[name]`. Объект нерасширяемый, а присваивание и `defineProperty` его свойств не срабатывают (`Reflect.set` и `Reflect.defineProperty` возвращают `false`).',
        en: 'Write `createNamespace(scope, names)` that imitates an ES module namespace object. `scope` is an object holding the current values of the module\'s variables, `names` is the array of export names. The result is an object with no prototype and an enumerable getter property for every name, in **sorted** order; the getter reads the current `scope[name]`. The object is non-extensible, and assignment and `defineProperty` on its properties fail (`Reflect.set` and `Reflect.defineProperty` return `false`).',
      },
      difficulty: 2,
      language: 'javascript',
      starter: 'function createNamespace(scope, names) {\n  const ns = {};\n  for (const name of names) ns[name] = scope[name];\n  return Object.freeze(ns);\n}\n',
      solution: `function createNamespace(scope, names) {
  const ns = Object.create(null);
  for (const name of [...names].sort()) {
    Object.defineProperty(ns, name, {
      enumerable: true,
      configurable: false,
      get: () => scope[name],
    });
  }
  return Object.preventExtensions(ns);
}
`,
      tests: `
test('reads live values', () => {
  const scope = { count: 0 };
  const ns = createNamespace(scope, ['count']);
  scope.count = 2;
  expect(ns.count).toBe(2);
});

test('keys are sorted and enumerable, prototype is null', () => {
  const ns = createNamespace({ b: 1, a: 2, c: 3 }, ['c', 'a', 'b']);
  expect(Object.keys(ns)).toEqual(['a', 'b', 'c']);
  expect(Object.getPrototypeOf(ns)).toBeNull();
});

test('cannot be changed from outside', () => {
  const ns = createNamespace({ x: 1 }, ['x']);
  expect(Reflect.set(ns, 'x', 5)).toBe(false);
  expect(Reflect.defineProperty(ns, 'x', { value: 5 })).toBe(false);
  expect(Reflect.set(ns, 'extra', 1)).toBe(false);
  expect(Object.isExtensible(ns)).toBe(false);
  expect(ns.x).toBe(1);
});
`,
      hints: [
        {
          ru: '`Object.create(null)`, геттеры через `defineProperty` с `configurable: false`, затем `Object.preventExtensions`.',
          en: '`Object.create(null)`, getters via `defineProperty` with `configurable: false`, then `Object.preventExtensions`.',
        },
      ],
    },
  ],
};
