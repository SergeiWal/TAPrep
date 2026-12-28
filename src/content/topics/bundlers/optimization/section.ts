import type { SectionDef } from '../../../types';

export const optimization: SectionDef = {
  id: 'optimization',
  title: { ru: 'Tree shaking и оптимизация', en: 'Tree shaking and optimization' },
  summary: {
    ru: 'Как бандлер удаляет неиспользуемый код: usedExports, sideEffects, scope hoisting, цели транспиляции и минификация.',
    en: 'How the bundler removes unused code: usedExports, sideEffects, scope hoisting, transpilation targets and minification.',
  },
  articles: [
    {
      id: 'tree-shaking',
      title: { ru: 'Tree shaking', en: 'Tree shaking' },
      summary: {
        ru: 'Шаги tree shaking, почему нужны ES-модули, inner graph, `/*#__PURE__*/` и что мешает удалению кода.',
        en: 'The steps of tree shaking, why ES modules matter, the inner graph, `/*#__PURE__*/` and what blocks removal.',
      },
      sources: [
        { title: 'webpack — Tree Shaking', url: 'https://webpack.js.org/guides/tree-shaking/' },
        { title: 'webpack — optimization.usedExports, innerGraph', url: 'https://webpack.js.org/configuration/optimization/#optimizationusedexports' },
        { title: 'Rspack — Tree shaking', url: 'https://rspack.rs/guide/optimization/tree-shaking' },
        { title: 'Rspack — Announcing 2.0', url: 'https://rspack.rs/blog/announcing-2-0' },
      ],
      quiz: [
        {
          id: 'who-deletes',
          kind: 'single',
          prompt: {
            ru: 'Кто физически удаляет код неиспользуемой экспортированной функции при tree shaking в webpack?',
            en: 'Who physically deletes the code of an unused exported function during tree shaking in webpack?',
          },
          options: [
            { id: 'a', text: { ru: 'Минификатор, после того как webpack перестал её экспортировать', en: 'The minifier, after webpack stopped exporting it' } },
            { id: 'b', text: { ru: 'Парсер webpack на этапе make', en: 'The webpack parser during make' } },
            { id: 'c', text: { ru: 'Лоадер', en: 'A loader' } },
            { id: 'd', text: { ru: 'Браузер при загрузке', en: 'The browser at load time' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Webpack помечает экспорт неиспользуемым (`unused harmony export`) и не создаёт для него геттер. Сама функция остаётся в коде, пока минификатор не увидит, что на неё нет ссылок, и не удалит её.',
            en: 'Webpack marks the export unused (`unused harmony export`) and creates no getter for it. The function stays in the code until the minifier sees no references to it and deletes it.',
          },
          difficulty: 2,
        },
        {
          id: 'cjs-transpile',
          kind: 'single',
          prompt: {
            ru: 'Tree shaking в проекте не работает. В конфиге Babel стоит `["@babel/preset-env", { modules: "commonjs" }]`. В чём дело?',
            en: 'Tree shaking does not work in a project. The Babel config has `["@babel/preset-env", { modules: "commonjs" }]`. What is wrong?',
          },
          options: [
            { id: 'a', text: { ru: 'Babel превращает `import`/`export` в `require`/`exports` до бандлера, и статическая структура теряется', en: 'Babel turns `import`/`export` into `require`/`exports` before the bundler, and the static structure is lost' } },
            { id: 'b', text: { ru: 'preset-env несовместим с webpack', en: 'preset-env is incompatible with webpack' } },
            { id: 'c', text: { ru: 'Нужно включить `mode: "development"`', en: 'You need `mode: "development"`' } },
            { id: 'd', text: { ru: 'Babel удаляет все экспорты', en: 'Babel removes all exports' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Бандлеру нужно получить настоящие ES-модули. `modules: false` оставляет `import`/`export` нетронутыми.',
            en: 'The bundler needs to receive real ES modules. `modules: false` leaves `import`/`export` untouched.',
          },
          difficulty: 1,
        },
        {
          id: 'default-object',
          kind: 'single',
          prompt: {
            ru: 'Что останется в бандле после tree shaking?\n\n```js\n// utils.js\nconst a = () => 1;\nconst b = () => 2;\nexport default { a, b };\n// index.js\nimport utils from "./utils";\nconsole.log(utils.a());\n```',
            en: 'What remains in the bundle after tree shaking?\n\n```js\n// utils.js\nconst a = () => 1;\nconst b = () => 2;\nexport default { a, b };\n// index.js\nimport utils from "./utils";\nconsole.log(utils.a());\n```',
          },
          options: [
            { id: 'a', text: { ru: 'И `a`, и `b`: объект — один экспорт, его свойства не отслеживаются как отдельные экспорты', en: 'Both `a` and `b`: the object is one export, its properties are not tracked as separate exports' } },
            { id: 'b', text: { ru: 'Только `a`', en: 'Only `a`' } },
            { id: 'c', text: { ru: 'Ничего', en: 'Nothing' } },
            { id: 'd', text: { ru: 'Только `b`', en: 'Only `b`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Используется экспорт `default`, а это целый объект, который ссылается на обе функции. С именованными экспортами `export { a, b }` удалилась бы `b`.',
            en: 'The `default` export is used, and it is a whole object referencing both functions. With named exports `export { a, b }`, `b` would be removed.',
          },
          difficulty: 2,
        },
        {
          id: 'pure-annotation',
          kind: 'single',
          prompt: {
            ru: 'Зачем писать `const Button = /*#__PURE__*/ styled("button")`?',
            en: 'Why write `const Button = /*#__PURE__*/ styled("button")`?',
          },
          options: [
            { id: 'a', text: { ru: 'Чтобы минификатор мог удалить вызов, если `Button` не используется', en: 'So that the minifier can drop the call when `Button` is unused' } },
            { id: 'b', text: { ru: 'Чтобы вызов выполнился во время сборки', en: 'So that the call runs at build time' } },
            { id: 'c', text: { ru: 'Чтобы функция стала чистой и перестала иметь побочные эффекты', en: 'To make the function pure and remove its side effects' } },
            { id: 'd', text: { ru: 'Чтобы включить scope hoisting', en: 'To enable scope hoisting' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Аннотация — обещание минификатору, что вызов можно выбросить без последствий. Она ничего не меняет в самой функции и не выполняет её во время сборки.',
            en: 'The annotation promises the minifier that the call can be dropped safely. It changes nothing in the function itself and does not run it at build time.',
          },
          difficulty: 1,
        },
        {
          id: 'inner-graph',
          kind: 'single',
          prompt: {
            ru: 'Модуль экспортирует `used` и `unused`; только `unused` вызывает импортированную `heavy` из модуля без побочных эффектов. Приложение импортирует `used`. Что позволяет выбросить модуль с `heavy`?',
            en: 'A module exports `used` and `unused`; only `unused` calls `heavy`, imported from a side-effect-free module. The app imports `used`. What allows dropping the module with `heavy`?',
          },
          options: [
            { id: 'a', text: '`optimization.innerGraph`' },
            { id: 'b', text: '`optimization.runtimeChunk`' },
            { id: 'c', text: '`optimization.splitChunks`' },
            { id: 'd', text: '`output.clean`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Inner graph отслеживает зависимости между символами верхнего уровня и экспортами. Он видит, что импорт `heavy` нужен только неиспользуемому `unused`, и делает этот импорт неиспользуемым.',
            en: 'The inner graph tracks dependencies between top-level symbols and exports. It sees that the `heavy` import is needed only by the unused `unused` and marks the import unused.',
          },
          difficulty: 3,
        },
      ],
      tasks: [
        {
          id: 'mark-used-exports',
          title: { ru: 'Пометить используемые экспорты', en: 'Mark used exports' },
          description: {
            ru: 'Напишите `markUsedExports(modules, entry)`. `modules` — `{ [path]: { exports: string[], imports?: { from, names }[], reexports?: { from, names }[] } }`:\n\n- `exports` — имена, которые модуль объявляет сам;\n- `imports` — что модуль импортирует; `names: ["*"]` означает импорт пространства имён (используются все экспорты цели);\n- `reexports` — `export { names } from "from"`: эти имена тоже экспорты модуля, а их использование делает используемыми те же имена в `from`.\n\nДостижимые модули — `entry` и все `from` из `imports`/`reexports` достижимых модулей. Все экспорты `entry` (свои и реэкспортированные) считаются используемыми. Верните `{ [path]: string[] }` для каждого достижимого модуля — отсортированные используемые имена (пустой массив, если ничего).',
            en: 'Write `markUsedExports(modules, entry)`. `modules` is `{ [path]: { exports: string[], imports?: { from, names }[], reexports?: { from, names }[] } }`:\n\n- `exports` are the names the module declares itself;\n- `imports` are what the module imports; `names: ["*"]` is a namespace import (every export of the target is used);\n- `reexports` are `export { names } from "from"`: those names are exports of the module too, and using them makes the same names in `from` used.\n\nReachable modules are `entry` and every `from` in the `imports`/`reexports` of reachable modules. Every export of `entry` (own and re-exported) is used. Return `{ [path]: string[] }` for every reachable module: the sorted used names (an empty array if none).',
          },
          difficulty: 3,
          language: 'javascript',
          starter: `function markUsedExports(modules, entry) {
  const result = {};
  for (const [path, mod] of Object.entries(modules)) result[path] = [...mod.exports].sort();
  return result;
}
`,
          solution: `function markUsedExports(modules, entry) {
  const used = {};
  const order = [];
  const stack = [entry];
  while (stack.length > 0) {
    const path = stack.pop();
    if (used[path]) continue;
    used[path] = new Set();
    order.push(path);
    const mod = modules[path];
    for (const edge of [...(mod.imports || []), ...(mod.reexports || [])]) stack.push(edge.from);
  }
  const allNames = (path) => {
    const mod = modules[path];
    return [...mod.exports, ...(mod.reexports || []).flatMap((edge) => edge.names)];
  };
  const mark = (path, name) => {
    if (name === '*') {
      allNames(path).forEach((each) => mark(path, each));
      return;
    }
    if (used[path].has(name)) return;
    used[path].add(name);
    for (const edge of modules[path].reexports || []) {
      if (edge.names.includes(name)) mark(edge.from, name);
    }
  };
  mark(entry, '*');
  for (const path of order) {
    for (const edge of modules[path].imports || []) edge.names.forEach((name) => mark(edge.from, name));
  }
  return Object.fromEntries(order.map((path) => [path, [...used[path]].sort()]));
}
`,
          tests: `
test('only imported names are used', () => {
  const modules = {
    index: { exports: [], imports: [{ from: 'utils', names: ['formatDate'] }] },
    utils: { exports: ['formatDate', 'parseCsv'] },
  };
  expect(markUsedExports(modules, 'index')).toEqual({ index: [], utils: ['formatDate'] });
});

test('entry exports are all used', () => {
  const modules = { lib: { exports: ['b', 'a'] } };
  expect(markUsedExports(modules, 'lib')).toEqual({ lib: ['a', 'b'] });
});

test('namespace import uses everything', () => {
  const modules = {
    index: { exports: [], imports: [{ from: 'math', names: ['*'] }] },
    math: { exports: ['sum', 'max'] },
  };
  expect(markUsedExports(modules, 'index').math).toEqual(['max', 'sum']);
});

test('re-exports pass usage through a barrel', () => {
  const modules = {
    app: { exports: [], imports: [{ from: 'ui', names: ['Button'] }] },
    ui: { exports: ['VERSION'], reexports: [{ from: 'button', names: ['Button'] }, { from: 'chart', names: ['Chart'] }] },
    button: { exports: ['Button', 'ButtonGroup'] },
    chart: { exports: ['Chart'] },
  };
  expect(markUsedExports(modules, 'app')).toEqual({
    app: [],
    ui: ['Button'],
    button: ['Button'],
    chart: [],
  });
});

test('usage from several importers accumulates', () => {
  const modules = {
    index: { exports: [], imports: [{ from: 'a', names: ['x'] }, { from: 'b', names: [] }] },
    a: { exports: ['x', 'y', 'z'] },
    b: { exports: [], imports: [{ from: 'a', names: ['z'] }] },
  };
  expect(markUsedExports(modules, 'index').a).toEqual(['x', 'z']);
});

test('chained re-exports', () => {
  const modules = {
    index: { exports: [], imports: [{ from: 'outer', names: ['deep'] }] },
    outer: { exports: [], reexports: [{ from: 'inner', names: ['deep'] }] },
    inner: { exports: [], reexports: [{ from: 'leaf', names: ['deep'] }] },
    leaf: { exports: ['deep', 'other'] },
  };
  expect(markUsedExports(modules, 'index').leaf).toEqual(['deep']);
});

test('unreachable modules are not listed', () => {
  const modules = { index: { exports: [] }, orphan: { exports: ['x'] } };
  expect(markUsedExports(modules, 'index')).toEqual({ index: [] });
});
`,
          hints: [
            {
              ru: 'Сначала найдите достижимые модули, затем рекурсивной функцией `mark(path, name)` помечайте имена: для `"*"` — все имена модуля, а для реэкспортированного имени — то же имя в источнике.',
              en: 'First find the reachable modules, then mark names with a recursive `mark(path, name)`: for `"*"` mark all names of the module, and for a re-exported name mark the same name in its source.',
            },
          ],
        },
      ],
    },
    {
      id: 'side-effects',
      title: { ru: 'Флаг sideEffects', en: 'The sideEffects flag' },
      summary: {
        ru: 'Что такое побочный эффект для бандлера, как sideEffects убирает barrel-файлы и почему исчезает глобальный CSS.',
        en: 'What a side effect is for the bundler, how sideEffects removes barrel files and why global CSS disappears.',
      },
      sources: [
        { title: 'webpack — Tree Shaking: sideEffects', url: 'https://webpack.js.org/guides/tree-shaking/#mark-the-file-as-side-effect-free' },
        { title: 'webpack — optimization.sideEffects', url: 'https://webpack.js.org/configuration/optimization/#optimizationsideeffects' },
        { title: 'Rspack — Tree shaking', url: 'https://rspack.rs/guide/optimization/tree-shaking' },
      ],
      quiz: [
        {
          id: 'barrel-without-flag',
          kind: 'single',
          prompt: {
            ru: 'Библиотека без поля `sideEffects` экспортирует 50 компонентов через `index.js`. Приложение делает `import { Button } from "lib"`. Что попадёт в бандл?',
            en: 'A library without a `sideEffects` field exports 50 components through `index.js`. The app does `import { Button } from "lib"`. What ends up in the bundle?',
          },
          options: [
            { id: 'a', text: { ru: 'Все модули, которые импортирует `index.js`: их нужно выполнить, хотя экспорты не используются', en: 'Every module `index.js` imports: they must run even though their exports are unused' } },
            { id: 'b', text: { ru: 'Только `Button`', en: 'Only `Button`' } },
            { id: 'c', text: { ru: 'Только `index.js`', en: 'Only `index.js`' } },
            { id: 'd', text: { ru: 'Ничего, импорт удаляется', en: 'Nothing, the import is removed' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Без флага бандлер не может доказать, что модули ничего не делают при выполнении, поэтому оставляет их. Неиспользуемые экспорты внутри них удалятся, но код верхнего уровня останется.',
            en: 'Without the flag the bundler cannot prove the modules do nothing when they run, so it keeps them. Unused exports inside them are removed, but top-level code stays.',
          },
          difficulty: 2,
        },
        {
          id: 'css-disappears',
          kind: 'single',
          prompt: {
            ru: 'После добавления `"sideEffects": false` в `package.json` приложения пропали глобальные стили из `import "./global.css"`. Как исправить?',
            en: 'After adding `"sideEffects": false` to the app\'s `package.json`, the global styles from `import "./global.css"` are gone. How do you fix it?',
          },
          options: [
            { id: 'a', text: '`"sideEffects": ["*.css"]`' },
            { id: 'b', text: '`optimization.usedExports: false`' },
            { id: 'c', text: '`mode: "development"`' },
            { id: 'd', text: { ru: 'Переименовать файл в `.scss`', en: 'Rename the file to `.scss`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Импорт CSS ничего не использует по имени, его смысл только в побочном эффекте. Перечислите такие файлы в массиве `sideEffects`, чтобы бандлер их сохранил.',
            en: 'A CSS import uses nothing by name; its only point is the side effect. List such files in the `sideEffects` array so the bundler keeps them.',
          },
          difficulty: 1,
        },
        {
          id: 'what-is-side-effect',
          kind: 'multiple',
          prompt: {
            ru: 'Какой код верхнего уровня модуля делает его модулем с побочными эффектами?',
            en: 'Which top-level code makes a module side-effectful?',
          },
          options: [
            { id: 'a', text: '`customElements.define("x-button", XButton);`' },
            { id: 'b', text: '`Array.prototype.last = function () { return this.at(-1); };`' },
            { id: 'c', text: '`import "./theme.css";`' },
            { id: 'd', text: '`export const PI = 3.14;`' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Регистрация элемента, патч прототипа и импорт CSS меняют внешнее состояние при выполнении. Объявление константы ничего не меняет и может быть удалено, если не используется.',
            en: 'Registering an element, patching a prototype and importing CSS change outside state when executed. Declaring a constant changes nothing and can be removed when unused.',
          },
          difficulty: 1,
        },
        {
          id: 'used-vs-side',
          kind: 'single',
          prompt: {
            ru: 'Чем `optimization.sideEffects` отличается от `optimization.usedExports`?',
            en: 'How does `optimization.sideEffects` differ from `optimization.usedExports`?',
          },
          options: [
            { id: 'a', text: { ru: '`sideEffects` удаляет модули целиком и не обходит их зависимости; `usedExports` удаляет неиспользуемые экспорты внутри включённых модулей', en: '`sideEffects` removes whole modules and skips their dependencies; `usedExports` removes unused exports inside included modules' } },
            { id: 'b', text: { ru: 'Это одна и та же опция', en: 'They are the same option' } },
            { id: 'c', text: { ru: '`usedExports` удаляет CSS, `sideEffects` — JS', en: '`usedExports` removes CSS, `sideEffects` removes JS' } },
            { id: 'd', text: { ru: '`sideEffects` работает только в development', en: '`sideEffects` works only in development' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Это две разные гранулярности: модуль целиком и экспорт внутри модуля. Вместе они дают максимальный эффект.',
            en: 'These are two granularities: the whole module and an export inside it. Together they give the full effect.',
          },
          difficulty: 2,
        },
        {
          id: 'fix-third-party',
          kind: 'single',
          prompt: {
            ru: 'Сторонний пакет без побочных эффектов не объявил `sideEffects`. Как помочь бандлеру, не форкая пакет?',
            en: 'A third-party package has no side effects but does not declare `sideEffects`. How do you help the bundler without forking the package?',
          },
          options: [
            { id: 'a', text: { ru: 'Правило `{ test: /node_modules[\\\\/]pkg/, sideEffects: false }` в `module.rules`', en: 'A rule `{ test: /node_modules[\\\\/]pkg/, sideEffects: false }` in `module.rules`' } },
            { id: 'b', text: { ru: 'Добавить пакет в `externals`', en: 'Add the package to `externals`' } },
            { id: 'c', text: { ru: 'Включить `optimization.concatenateModules`', en: 'Enable `optimization.concatenateModules`' } },
            { id: 'd', text: { ru: 'Это невозможно', en: 'It is not possible' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Поле правила `sideEffects` переопределяет флаг для подходящих модулей. `externals` вообще убирает пакет из сборки, а конкатенация не решает, какие модули выбросить.',
            en: 'The rule-level `sideEffects` overrides the flag for matching modules. `externals` removes the package from the build entirely, and concatenation does not decide which modules to drop.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'included-modules',
          title: { ru: 'Какие модули попадут в бандл', en: 'Which modules end up in the bundle' },
          description: {
            ru: 'Напишите `includedModules(modules, entry)`. `modules` — `{ [path]: { sideEffects: boolean, imports?: { from, names }[], exports?: { [name]: string | null } } }`; в `exports` значение `null` значит «объявлено здесь», строка — «реэкспорт из этого модуля».\n\nПравила:\n\n1. `entry` включается всегда. Включённый модуль обрабатывает свои `imports`.\n2. Для импорта `{ from, names }`: каждое имя разрешается по цепочке реэкспортов до модуля, который его объявляет; этот модуль включается. Модули цепочки (реэкспортёры, включая `from`) включаются, только если у них `sideEffects: true`.\n3. Модуль из `from` с `sideEffects: true` включается, даже если `names` пуст (`import "./polyfill"`); с `sideEffects: false` такой импорт ничего не включает.\n4. Включённый модуль также включает каждый модуль, из которого он что-то реэкспортирует, если у того `sideEffects: true`.\n\nВерните отсортированный массив включённых путей. Все имена существуют.',
            en: 'Write `includedModules(modules, entry)`. `modules` is `{ [path]: { sideEffects: boolean, imports?: { from, names }[], exports?: { [name]: string | null } } }`; in `exports`, `null` means "declared here" and a string means "re-exported from that module".\n\nRules:\n\n1. `entry` is always included. An included module processes its `imports`.\n2. For an import `{ from, names }`: each name is resolved through the re-export chain to the module that declares it, and that module is included. Modules on the chain (re-exporters, `from` included) are included only if they have `sideEffects: true`.\n3. A `from` module with `sideEffects: true` is included even when `names` is empty (`import "./polyfill"`); with `sideEffects: false` such an import includes nothing.\n4. An included module also includes every module it re-exports from, if that module has `sideEffects: true`.\n\nReturn a sorted array of included paths. Every name exists.',
          },
          difficulty: 3,
          language: 'javascript',
          starter: `function includedModules(modules, entry) {
  const included = new Set();
  const visit = (path) => {
    if (included.has(path)) return;
    included.add(path);
    const mod = modules[path];
    (mod.imports || []).forEach((edge) => visit(edge.from));
    Object.values(mod.exports || {}).filter(Boolean).forEach(visit);
  };
  visit(entry);
  return [...included].sort();
}
`,
          solution: `function includedModules(modules, entry) {
  const included = new Set();
  const include = (path) => {
    if (included.has(path)) return;
    included.add(path);
    const mod = modules[path];
    for (const source of Object.values(mod.exports || {})) {
      if (source !== null && modules[source].sideEffects) include(source);
    }
    for (const edge of mod.imports || []) handleImport(edge);
  };
  const handleImport = ({ from, names }) => {
    if (modules[from].sideEffects) include(from);
    for (const name of names) {
      let path = from;
      while (modules[path].exports[name] !== null) {
        if (modules[path].sideEffects) include(path);
        path = modules[path].exports[name];
      }
      include(path);
    }
  };
  include(entry);
  return [...included].sort();
}
`,
          tests: `
test('a side-effect-free barrel is skipped', () => {
  const modules = {
    app: { sideEffects: true, imports: [{ from: 'ui', names: ['Button'] }] },
    ui: { sideEffects: false, exports: { Button: 'button', Chart: 'chart' } },
    button: { sideEffects: false, exports: { Button: null } },
    chart: { sideEffects: false, exports: { Chart: null }, imports: [{ from: 'd3', names: ['scale'] }] },
    d3: { sideEffects: false, exports: { scale: null } },
  };
  expect(includedModules(modules, 'app')).toEqual(['app', 'button']);
});

test('a side-effectful barrel drags in what it re-exports from', () => {
  const modules = {
    app: { sideEffects: true, imports: [{ from: 'ui', names: ['Button'] }] },
    ui: { sideEffects: true, exports: { Button: 'button', Chart: 'chart' } },
    button: { sideEffects: false, exports: { Button: null } },
    chart: { sideEffects: true, exports: { Chart: null } },
  };
  expect(includedModules(modules, 'app')).toEqual(['app', 'button', 'chart', 'ui']);
});

test('side-effect imports are kept only for side-effectful modules', () => {
  const modules = {
    app: { sideEffects: true, imports: [{ from: 'polyfills', names: [] }, { from: 'global.css', names: [] }] },
    polyfills: { sideEffects: true },
    'global.css': { sideEffects: false },
  };
  expect(includedModules(modules, 'app')).toEqual(['app', 'polyfills']);
});

test('imports of included modules are followed', () => {
  const modules = {
    app: { sideEffects: true, imports: [{ from: 'page', names: ['Page'] }] },
    page: { sideEffects: false, exports: { Page: null }, imports: [{ from: 'format', names: ['date'] }] },
    format: { sideEffects: false, exports: { date: null, money: null } },
  };
  expect(includedModules(modules, 'app')).toEqual(['app', 'format', 'page']);
});

test('chains of re-exports resolve to the declaring module', () => {
  const modules = {
    app: { sideEffects: true, imports: [{ from: 'outer', names: ['x'] }] },
    outer: { sideEffects: false, exports: { x: 'middle' } },
    middle: { sideEffects: true, exports: { x: 'leaf' } },
    leaf: { sideEffects: false, exports: { x: null } },
  };
  expect(includedModules(modules, 'app')).toEqual(['app', 'leaf', 'middle']);
});
`,
          hints: [
            {
              ru: 'Две взаимно рекурсивные функции: `include(path)` и `handleImport(edge)`. Разрешение имени — цикл `while` по `exports[name]`, пока значение не станет `null`.',
              en: 'Two mutually recursive functions: `include(path)` and `handleImport(edge)`. Resolving a name is a `while` loop over `exports[name]` until the value is `null`.',
            },
          ],
        },
      ],
    },
    {
      id: 'scope-hoisting',
      title: { ru: 'Scope hoisting', en: 'Scope hoisting' },
      summary: {
        ru: 'Конкатенация ES-модулей в одну область видимости: выгода, условия, причины отказа и связь с tree shaking.',
        en: 'Concatenating ES modules into one scope: benefits, conditions, bailout reasons and the link to tree shaking.',
      },
      sources: [
        { title: 'webpack — ModuleConcatenationPlugin', url: 'https://webpack.js.org/plugins/module-concatenation-plugin/' },
        { title: 'webpack — optimization.concatenateModules', url: 'https://webpack.js.org/configuration/optimization/#optimizationconcatenatemodules' },
        { title: 'Rspack — Output: library.type modern-module', url: 'https://rspack.rs/config/output#outputlibrary' },
      ],
      quiz: [
        {
          id: 'hoisting-benefit',
          kind: 'multiple',
          prompt: { ru: 'Что даёт scope hoisting?', en: 'What does scope hoisting give?' },
          options: [
            { id: 'a', text: { ru: 'Меньше обёрток модулей и вызовов `__webpack_require__`', en: 'Fewer module wrappers and `__webpack_require__` calls' } },
            { id: 'b', text: { ru: 'Возможность для минификатора оптимизировать сквозь границы модулей', en: 'A chance for the minifier to optimize across module boundaries' } },
            { id: 'c', text: { ru: 'Более быстрый старт приложения', en: 'Faster application startup' } },
            { id: 'd', text: { ru: 'Более быструю сборку в development', en: 'Faster development builds' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Слияние модулей уменьшает код и число функций, а минификатор видит больше контекста. Сборку оно замедляет и в development выключено.',
            en: 'Merging modules shrinks code and the number of functions, and the minifier sees more context. It slows the build down and is off in development.',
          },
          difficulty: 1,
        },
        {
          id: 'bailout-cases',
          kind: 'multiple',
          prompt: {
            ru: 'В каких случаях модуль не будет присоединён к корневому модулю?',
            en: 'In which cases is a module not concatenated into the root module?',
          },
          options: [
            { id: 'a', text: { ru: 'Это CommonJS-модуль', en: 'It is a CommonJS module' } },
            { id: 'b', text: { ru: 'Его импортирует модуль из другого чанка', en: 'A module from another chunk imports it' } },
            { id: 'c', text: { ru: 'Он вызывает `eval()`', en: 'It calls `eval()`' } },
            { id: 'd', text: { ru: 'У него больше трёх экспортов', en: 'It has more than three exports' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'CommonJS требует настоящих объектов модуля, импорт извне группы — отдельного модуля, а `eval` запрещает переименование переменных. Число экспортов значения не имеет.',
            en: 'CommonJS needs real module objects, an importer outside the group needs a separate module, and `eval` forbids renaming variables. The number of exports does not matter.',
          },
          difficulty: 2,
        },
        {
          id: 'bailout-where',
          kind: 'single',
          prompt: {
            ru: 'Где webpack сообщает, почему модуль не был сконкатенирован?',
            en: 'Where does webpack report why a module was not concatenated?',
          },
          options: [
            { id: 'a', text: { ru: 'В `stats` с опцией `optimizationBailout`', en: 'In `stats` with the `optimizationBailout` option' } },
            { id: 'b', text: { ru: 'В консоли браузера', en: 'In the browser console' } },
            { id: 'c', text: { ru: 'В `package.json`', en: 'In `package.json`' } },
            { id: 'd', text: { ru: 'Нигде, причины не сохраняются', en: 'Nowhere, reasons are not kept' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Каждый модуль хранит список причин отказа от оптимизаций; `stats.optimizationBailout` их выводит. Rsdoctor показывает их в интерфейсе.',
            en: 'Each module keeps a list of optimization bailout reasons; `stats.optimizationBailout` prints them. Rsdoctor shows them in its UI.',
          },
          difficulty: 2,
        },
        {
          id: 'dev-disabled',
          kind: 'single',
          prompt: {
            ru: 'Почему `concatenateModules` выключен в development?',
            en: 'Why is `concatenateModules` off in development?',
          },
          options: [
            { id: 'a', text: { ru: 'Слитые модули нельзя заменять по отдельности через HMR, а сама оптимизация замедляет пересборку', en: 'Merged modules cannot be replaced one by one through HMR, and the optimization itself slows rebuilds down' } },
            { id: 'b', text: { ru: 'Браузеры не поддерживают слитые модули в development', en: 'Browsers do not support merged modules in development' } },
            { id: 'c', text: { ru: 'Это ограничение лицензии', en: 'It is a license restriction' } },
            { id: 'd', text: { ru: 'Слияние ломает source maps', en: 'Merging breaks source maps' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'HMR работает на уровне функций отдельных модулей. Source maps при конкатенации продолжают работать, это не причина.',
            en: 'HMR works at the level of individual module functions. Source maps still work with concatenation, so that is not the reason.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'concatenation-group',
          title: { ru: 'Группа конкатенации', en: 'Concatenation group' },
          description: {
            ru: 'Напишите `concatenationGroup(modules, root)`. `modules` — `{ [path]: { esm: boolean, deps: string[], importers: string[], chunks: string[], dynamic?: boolean, usesEval?: boolean } }`.\n\nЕсли корень не ESM или использует `eval`, верните `[root]`. Иначе начните с группы `{ root }` и повторяйте, пока группа растёт: зависимость `d` модуля из группы присоединяется, если `d` — ESM, не `dynamic`, не `usesEval`, её `chunks` совпадают с `chunks` корня как множества, и **все** её `importers` уже в группе. Верните отсортированный массив модулей группы.',
            en: 'Write `concatenationGroup(modules, root)`. `modules` is `{ [path]: { esm: boolean, deps: string[], importers: string[], chunks: string[], dynamic?: boolean, usesEval?: boolean } }`.\n\nIf the root is not ESM or uses `eval`, return `[root]`. Otherwise start with the group `{ root }` and repeat while it grows: a dependency `d` of a group module joins if `d` is ESM, not `dynamic`, not `usesEval`, its `chunks` equal the root\'s `chunks` as sets, and **all** its `importers` are already in the group. Return the sorted group.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: `function concatenationGroup(modules, root) {
  return [root, ...modules[root].deps].sort();
}
`,
          solution: `function concatenationGroup(modules, root) {
  const rootMod = modules[root];
  if (!rootMod.esm || rootMod.usesEval) return [root];
  const chunkKey = (mod) => [...mod.chunks].sort().join(',');
  const rootChunks = chunkKey(rootMod);
  const group = new Set([root]);
  const canJoin = (path) => {
    const mod = modules[path];
    return (
      mod.esm &&
      !mod.dynamic &&
      !mod.usesEval &&
      chunkKey(mod) === rootChunks &&
      mod.importers.every((importer) => group.has(importer))
    );
  };
  let changed = true;
  while (changed) {
    changed = false;
    for (const path of [...group]) {
      for (const dep of modules[path].deps) {
        if (!group.has(dep) && canJoin(dep)) {
          group.add(dep);
          changed = true;
        }
      }
    }
  }
  return [...group].sort();
}
`,
          tests: `
const esm = (deps, importers, extra = {}) => ({ esm: true, deps, importers, chunks: ['main'], ...extra });

test('a chain of ESM modules merges', () => {
  const modules = { index: esm(['a'], []), a: esm(['b'], ['index']), b: esm([], ['a']) };
  expect(concatenationGroup(modules, 'index')).toEqual(['a', 'b', 'index']);
});

test('CommonJS dependency bails out', () => {
  const modules = { index: esm(['legacy', 'a'], []), legacy: { ...esm([], ['index']), esm: false }, a: esm([], ['index']) };
  expect(concatenationGroup(modules, 'index')).toEqual(['a', 'index']);
});

test('an importer outside the group blocks a module', () => {
  const modules = {
    index: esm(['shared'], []),
    shared: esm([], ['index', 'other']),
    other: esm(['shared'], []),
  };
  expect(concatenationGroup(modules, 'index')).toEqual(['index']);
});

test('an importer that joins later unlocks a module', () => {
  const modules = {
    index: esm(['b', 'a'], []),
    b: esm([], ['index', 'a']),
    a: esm(['b'], ['index']),
  };
  expect(concatenationGroup(modules, 'index')).toEqual(['a', 'b', 'index']);
});

test('different chunks, dynamic imports and eval bail out', () => {
  const modules = {
    index: esm(['x', 'y', 'z'], []),
    x: esm([], ['index'], { chunks: ['main', 'admin'] }),
    y: esm([], ['index'], { dynamic: true }),
    z: esm([], ['index'], { usesEval: true }),
  };
  expect(concatenationGroup(modules, 'index')).toEqual(['index']);
});

test('chunk sets compare regardless of order', () => {
  const modules = {
    index: esm(['a'], [], { chunks: ['b', 'a'] }),
    a: esm([], ['index'], { chunks: ['a', 'b'] }),
  };
  expect(concatenationGroup(modules, 'index')).toEqual(['a', 'index']);
});

test('a CommonJS root stays alone', () => {
  const modules = { index: { ...esm(['a'], []), esm: false }, a: esm([], ['index']) };
  expect(concatenationGroup(modules, 'index')).toEqual(['index']);
});
`,
          hints: [
            {
              ru: 'Цикл «пока что-то добавилось»: модуль, отклонённый на одном проходе, может подойти на следующем, когда в группу войдут все его импортёры.',
              en: 'Loop "while something was added": a module rejected on one pass may fit on the next, once all its importers have joined.',
            },
          ],
        },
      ],
    },
    {
      id: 'targets-minification',
      title: { ru: 'Цели транспиляции и минификация', en: 'Transpilation targets and minification' },
      summary: {
        ru: 'Browserslist и target, преобразования синтаксиса и полифилы, минификаторы webpack и Rspack, DefinePlugin и мёртвые ветки.',
        en: 'Browserslist and target, syntax transforms and polyfills, webpack and Rspack minifiers, DefinePlugin and dead branches.',
      },
      sources: [
        { title: 'webpack — Target', url: 'https://webpack.js.org/configuration/target/' },
        { title: 'webpack — Optimization: minimizer', url: 'https://webpack.js.org/configuration/optimization/#optimizationminimizer' },
        { title: 'Rspack — Target', url: 'https://rspack.rs/config/target' },
        { title: 'Rspack — SwcJsMinimizerRspackPlugin', url: 'https://rspack.rs/plugins/rspack/swc-js-minimizer-rspack-plugin' },
        { title: 'Browserslist', url: 'https://github.com/browserslist/browserslist' },
      ],
      quiz: [
        {
          id: 'transform-vs-polyfill',
          kind: 'single',
          prompt: {
            ru: 'Целевые браузеры не поддерживают `Array.prototype.findLast`. Что нужно?',
            en: 'The target browsers lack `Array.prototype.findLast`. What is needed?',
          },
          options: [
            { id: 'a', text: { ru: 'Полифил: это встроенный API, а не синтаксис', en: 'A polyfill: it is a built-in API, not syntax' } },
            { id: 'b', text: { ru: 'Преобразование синтаксиса в SWC', en: 'A syntax transform in SWC' } },
            { id: 'c', text: { ru: 'Префикс Lightning CSS', en: 'A Lightning CSS prefix' } },
            { id: 'd', text: { ru: 'Ничего, бандлер добавит метод сам', en: 'Nothing, the bundler adds the method itself' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Синтаксис (`?.`, `class`, `async`) можно переписать на этапе сборки. Отсутствующий метод можно только добавить во время выполнения — это работа core-js.',
            en: 'Syntax (`?.`, `class`, `async`) can be rewritten at build time. A missing method can only be added at run time, which is core-js\'s job.',
          },
          difficulty: 1,
        },
        {
          id: 'rspack-target',
          kind: 'single',
          prompt: {
            ru: 'Откуда в Rspack 2 `builtin:swc-loader` по умолчанию берёт целевые браузеры?',
            en: 'Where does `builtin:swc-loader` in Rspack 2 take its target browsers from by default?',
          },
          options: [
            { id: 'a', text: { ru: 'Из верхнеуровневого `target` конфигурации', en: 'From the top-level `target` of the config' } },
            { id: 'b', text: { ru: 'Из `.swcrc`', en: 'From `.swcrc`' } },
            { id: 'c', text: { ru: 'Всегда компилирует в ES5', en: 'It always compiles to ES5' } },
            { id: 'd', text: { ru: 'Из `tsconfig.json`', en: 'From `tsconfig.json`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В Rspack 2 встроенные лоадеры и минификаторы наследуют `target`, а `.swcrc` больше не читается.',
            en: 'In Rspack 2 the built-in loaders and minimizers inherit `target`, and `.swcrc` is no longer read.',
          },
          difficulty: 2,
        },
        {
          id: 'exclude-node-modules',
          kind: 'single',
          prompt: {
            ru: 'Сайт ломается в старом Safari с `SyntaxError` на `??=`. Свой код транспилируется, правило лоадера содержит `exclude: /node_modules/`. Вероятная причина?',
            en: 'The site breaks in an old Safari with a `SyntaxError` on `??=`. Your code is transpiled and the loader rule has `exclude: /node_modules/`. The likely cause?',
          },
          options: [
            { id: 'a', text: { ru: 'Зависимость опубликована с современным синтаксисом, а её не транспилируют', en: 'A dependency is published with modern syntax and is not transpiled' } },
            { id: 'b', text: { ru: 'Не хватает полифила core-js', en: 'A core-js polyfill is missing' } },
            { id: 'c', text: { ru: 'Минификатор добавил `??=`', en: 'The minifier added `??=`' } },
            { id: 'd', text: { ru: 'Неверный `publicPath`', en: 'A wrong `publicPath`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`??=` — синтаксис, полифилом его не исправить. Если цели включают старые браузеры, нужно транспилировать и такие зависимости, сузив `exclude`.',
            en: '`??=` is syntax; a polyfill cannot fix it. If targets include old browsers, such dependencies must be transpiled too, with a narrower `exclude`.',
          },
          difficulty: 2,
        },
        {
          id: 'define-plugin',
          kind: 'single',
          prompt: {
            ru: 'Что попадёт в бандл?\n\n```js\nnew DefinePlugin({ API_URL: "https://api.example.com" })\n// в коде:\nfetch(API_URL)\n```',
            en: 'What ends up in the bundle?\n\n```js\nnew DefinePlugin({ API_URL: "https://api.example.com" })\n// in the code:\nfetch(API_URL)\n```',
          },
          options: [
            { id: 'a', text: { ru: '`fetch(https://api.example.com)` — синтаксическая ошибка, значение нужно обернуть в `JSON.stringify`', en: '`fetch(https://api.example.com)`, a syntax error: the value must be wrapped in `JSON.stringify`' } },
            { id: 'b', text: '`fetch("https://api.example.com")`' },
            { id: 'c', text: '`fetch(API_URL)`' },
            { id: 'd', text: '`fetch(undefined)`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'DefinePlugin подставляет значение как фрагмент кода. Строка без кавычек становится кодом; `JSON.stringify("https://…")` даёт строковый литерал.',
            en: 'DefinePlugin inserts the value as a code fragment. A string without quotes becomes code; `JSON.stringify("https://…")` gives a string literal.',
          },
          difficulty: 2,
        },
        {
          id: 'default-minimizers',
          kind: 'multiple',
          prompt: {
            ru: 'Что верно про минификаторы по умолчанию?',
            en: 'What is true about the default minimizers?',
          },
          options: [
            { id: 'a', text: { ru: 'Webpack 5 по умолчанию минифицирует JS через `TerserPlugin`', en: 'Webpack 5 minifies JS with `TerserPlugin` by default' } },
            { id: 'b', text: { ru: 'Rspack по умолчанию использует `SwcJsMinimizerRspackPlugin` и `LightningCssMinimizerRspackPlugin`', en: 'Rspack uses `SwcJsMinimizerRspackPlugin` and `LightningCssMinimizerRspackPlugin` by default' } },
            { id: 'c', text: { ru: '`"..."` в `optimization.minimizer` сохраняет минификаторы по умолчанию', en: '`"..."` in `optimization.minimizer` keeps the default minimizers' } },
            { id: 'd', text: { ru: 'Webpack 5 по умолчанию минифицирует CSS', en: 'Webpack 5 minifies CSS by default' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'У webpack 5 нет встроенного CSS-минификатора — его добавляют через `css-minimizer-webpack-plugin`. Rspack минифицирует и JS, и CSS из коробки.',
            en: 'Webpack 5 has no built-in CSS minimizer; it is added via `css-minimizer-webpack-plugin`. Rspack minifies both JS and CSS out of the box.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'features-to-transform',
          title: { ru: 'Какие возможности транспилировать', en: 'Which features to transpile' },
          description: {
            ru: 'Напишите `featuresToTransform(features, support, targets)` — упрощённую логику preset-env.\n\n- `features` — возможности, использованные в коде (`["optional-chaining", "class-fields"]`), возможны повторы;\n- `support` — `{ [feature]: { [browser]: number } }`: минимальная версия браузера с поддержкой;\n- `targets` — `{ [browser]: number }`: целевые версии.\n\nВозможность нужно преобразовать, если хотя бы для одного целевого браузера её минимальная версия больше целевой или браузер отсутствует в записи возможности. Возможность, которой нет в `support`, считается базовой и не преобразуется. Верните список без повторов в порядке первого появления.',
            en: 'Write `featuresToTransform(features, support, targets)`, a simplified preset-env decision.\n\n- `features` are the features used in the code (`["optional-chaining", "class-fields"]`), possibly repeated;\n- `support` is `{ [feature]: { [browser]: number } }`: the minimal browser version with support;\n- `targets` is `{ [browser]: number }`: the target versions.\n\nA feature must be transformed if for at least one target browser its minimal version is greater than the target, or the browser is missing from the feature entry. A feature missing from `support` is baseline and never transformed. Return the list without duplicates in first-occurrence order.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function featuresToTransform(features, support, targets) {\n  return [...new Set(features)];\n}\n',
          solution: `function featuresToTransform(features, support, targets) {
  const result = [];
  for (const feature of features) {
    if (result.includes(feature) || !support[feature]) continue;
    const entry = support[feature];
    const unsupported = Object.entries(targets).some(([browser, version]) => !(browser in entry) || entry[browser] > version);
    if (unsupported) result.push(feature);
  }
  return result;
}
`,
          tests: `
const support = {
  'optional-chaining': { chrome: 80, firefox: 74, safari: 13.1 },
  'class-fields': { chrome: 72, firefox: 69, safari: 14.1 },
  'logical-assignment': { chrome: 85, firefox: 79, safari: 14 },
  'top-level-await': { chrome: 89, firefox: 89 },
};

test('modern targets need nothing', () => {
  expect(featuresToTransform(['optional-chaining', 'class-fields'], support, { chrome: 120, safari: 17 })).toEqual([]);
});

test('one old browser is enough to transform', () => {
  expect(featuresToTransform(['optional-chaining', 'class-fields', 'logical-assignment'], support, { chrome: 120, safari: 14 })).toEqual(['class-fields']);
});

test('a browser missing from the entry means unsupported', () => {
  expect(featuresToTransform(['top-level-await'], support, { chrome: 120, safari: 17 })).toEqual(['top-level-await']);
});

test('the minimal version itself is supported', () => {
  expect(featuresToTransform(['logical-assignment'], support, { chrome: 85, firefox: 79 })).toEqual([]);
});

test('duplicates and unknown features', () => {
  expect(featuresToTransform(['arrow-functions', 'logical-assignment', 'logical-assignment'], support, { chrome: 80 })).toEqual(['logical-assignment']);
});
`,
          hints: [
            {
              ru: 'Для каждой возможности проверьте `Object.entries(targets).some(…)`: браузера нет в записи или его минимальная версия больше целевой.',
              en: 'For each feature check `Object.entries(targets).some(…)`: the browser is missing from the entry or its minimal version is above the target.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'dev-bundle-large',
      kind: 'single',
      prompt: {
        ru: 'Разработчик замечает, что в dev-сборке есть неиспользуемые функции, и делает вывод, что tree shaking сломан. Прав ли он?',
        en: 'A developer sees unused functions in the dev build and concludes tree shaking is broken. Are they right?',
      },
      options: [
        { id: 'a', text: { ru: 'Не обязательно: в development нет минификации, конкатенации и по умолчанию `usedExports`, проверять нужно production-сборку', en: 'Not necessarily: development has no minification, no concatenation and no `usedExports` by default; check a production build' } },
        { id: 'b', text: { ru: 'Да, в dev-сборке код всегда должен быть удалён', en: 'Yes, the code must always be removed in a dev build' } },
        { id: 'c', text: { ru: 'Да, нужно включить HMR', en: 'Yes, HMR must be enabled' } },
        { id: 'd', text: { ru: 'Нет, tree shaking работает только в Rspack', en: 'No, tree shaking works only in Rspack' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Оптимизации удаления кода — продакшен-настройки. Dev-сборка оптимизирована для скорости пересборки и HMR.',
        en: 'Code removal optimizations are production settings. A dev build is optimized for rebuild speed and HMR.',
      },
      difficulty: 1,
    },
    {
      id: 'order-of-optimizations',
      kind: 'single',
      prompt: {
        ru: 'Какая последовательность продакшен-оптимизаций соответствует работе webpack/Rspack?',
        en: 'Which sequence of production optimizations matches how webpack/Rspack work?',
      },
      options: [
        { id: 'a', text: { ru: 'sideEffects и usedExports анализируются при seal → модули конкатенируются → минификатор удаляет мёртвый код в processAssets', en: 'sideEffects and usedExports are analysed during seal → modules are concatenated → the minifier deletes dead code in processAssets' } },
        { id: 'b', text: { ru: 'Минификатор → tree shaking → лоадеры', en: 'Minifier → tree shaking → loaders' } },
        { id: 'c', text: { ru: 'Конкатенация → лоадеры → sideEffects', en: 'Concatenation → loaders → sideEffects' } },
        { id: 'd', text: { ru: 'Все оптимизации выполняются лоадерами', en: 'All optimizations are done by loaders' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Анализ графа и конкатенация идут на этапе seal, а минификатор — плагин стадии `PROCESS_ASSETS_STAGE_OPTIMIZE_SIZE`, он работает с готовыми ассетами.',
        en: 'Graph analysis and concatenation happen during seal, while the minifier is a plugin at the `PROCESS_ASSETS_STAGE_OPTIMIZE_SIZE` stage working on finished assets.',
      },
      difficulty: 2,
    },
    {
      id: 'library-checklist',
      kind: 'multiple',
      prompt: {
        ru: 'Что должен сделать автор библиотеки, чтобы потребители получали хороший tree shaking?',
        en: 'What should a library author do so that consumers get good tree shaking?',
      },
      options: [
        { id: 'a', text: { ru: 'Публиковать ES-модули (`exports` с условием `import`)', en: 'Publish ES modules (`exports` with an `import` condition)' } },
        { id: 'b', text: { ru: 'Честно объявить `sideEffects`, перечислив CSS и полифилы', en: 'Declare `sideEffects` truthfully, listing CSS and polyfills' } },
        { id: 'c', text: { ru: 'Использовать именованные экспорты вместо объекта по умолчанию', en: 'Use named exports instead of a default object' } },
        { id: 'd', text: { ru: 'Собрать всё в один минифицированный UMD-файл', en: 'Bundle everything into one minified UMD file' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'ESM, честный `sideEffects` и именованные экспорты дают бандлеру статическую структуру. Один UMD-файл — противоположность: анализировать нечего.',
        en: 'ESM, a truthful `sideEffects` and named exports give the bundler static structure. One UMD file is the opposite: there is nothing to analyse.',
      },
      difficulty: 1,
    },
  ],
  tasks: [
    {
      id: 'side-effects-field',
      title: { ru: 'Поле sideEffects для UI-библиотеки', en: 'The sideEffects field for a UI library' },
      description: {
        ru: 'Напишите `package.json` библиотеки `ui-kit` с `"name": "ui-kit"` и полем `sideEffects`, чтобы бандлер мог выбрасывать неиспользуемые модули, но сохранил те, у которых есть побочные эффекты:\n\n- `src/polyfills.js` и `src/register-elements.js` — побочные эффекты есть;\n- любой `.css` и `.scss` файл в любой папке — побочные эффекты есть;\n- все остальные JS-модули (например, `src/button/Button.js`, `src/css-utils.js`) — чистые.\n\nШаблоны проверяются как в webpack: шаблон без `/` сравнивается с именем файла, с `/` — с путём от корня пакета (ведущий `./` допустим); `*` — любые символы кроме `/`, `**` — любые символы.',
        en: 'Write the `package.json` of library `ui-kit` with `"name": "ui-kit"` and a `sideEffects` field so that the bundler can drop unused modules but keeps the side-effectful ones:\n\n- `src/polyfills.js` and `src/register-elements.js` have side effects;\n- every `.css` and `.scss` file in any folder has side effects;\n- all other JS modules (for example `src/button/Button.js`, `src/css-utils.js`) are pure.\n\nPatterns are checked as in webpack: a pattern without `/` is matched against the file name, a pattern with `/` against the path from the package root (a leading `./` is allowed); `*` matches any characters except `/`, `**` matches any characters.',
      },
      difficulty: 1,
      language: 'text',
      syntax: 'json',
      starter: '{\n  "name": "ui-kit",\n  "version": "1.0.0",\n  "type": "module",\n  "sideEffects": false\n}\n',
      solution:
        '{\n  "name": "ui-kit",\n  "version": "1.0.0",\n  "type": "module",\n  "sideEffects": ["*.css", "*.scss", "./src/polyfills.js", "./src/register-elements.js"]\n}\n',
      tests: `
const pkg = JSON.parse(source);

function globMatch(pattern, text) {
  if (pattern === '') return text === '';
  if (pattern.startsWith('**')) {
    for (let i = 0; i <= text.length; i++) if (globMatch(pattern.slice(2), text.slice(i))) return true;
    return false;
  }
  if (pattern[0] === '*') {
    for (let i = 0; i <= text.length; i++) {
      if (i > 0 && text[i - 1] === '/') break;
      if (globMatch(pattern.slice(1), text.slice(i))) return true;
    }
    return false;
  }
  return text.length > 0 && pattern[0] === text[0] && globMatch(pattern.slice(1), text.slice(1));
}

function hasSideEffects(file) {
  if (!Array.isArray(pkg.sideEffects)) return pkg.sideEffects !== false;
  return pkg.sideEffects.some((pattern) => {
    if (!pattern.includes('/')) return globMatch(pattern, file.split('/').pop());
    return globMatch(pattern.replace(/^[.][/]/, ''), file);
  });
}

test('name is ui-kit', () => {
  expect(pkg.name).toBe('ui-kit');
});

test('sideEffects is a list of patterns', () => {
  expect(Array.isArray(pkg.sideEffects)).toBe(true);
});

test('polyfills and registration keep their side effects', () => {
  expect(hasSideEffects('src/polyfills.js')).toBe(true);
  expect(hasSideEffects('src/register-elements.js')).toBe(true);
});

test('styles in any folder keep their side effects', () => {
  expect(hasSideEffects('src/global.css')).toBe(true);
  expect(hasSideEffects('src/button/button.css')).toBe(true);
  expect(hasSideEffects('src/theme/deep/vars.scss')).toBe(true);
});

test('ordinary modules are pure', () => {
  expect(hasSideEffects('src/button/Button.js')).toBe(false);
  expect(hasSideEffects('src/index.js')).toBe(false);
  expect(hasSideEffects('src/css-utils.js')).toBe(false);
  expect(hasSideEffects('src/polyfills.test.js')).toBe(false);
});
`,
      hints: [
        {
          ru: 'Шаблоны `"*.css"` без слэша совпадают с файлом в любой папке, а конкретные файлы удобно перечислить путями `./src/…`.',
          en: 'Patterns like `"*.css"` without a slash match a file in any folder, and specific files are easiest to list as `./src/…` paths.',
        },
      ],
    },
  ],
};
