import type { SectionDef } from '../../../types';

export const rspack: SectionDef = {
  id: 'rspack',
  title: { ru: 'Rspack: ядро на Rust, CSS и миграция', en: 'Rspack: Rust core, CSS and migration' },
  summary: {
    ru: 'Устройство Rspack и его встроенные инструменты, обработка CSS в webpack и Rspack 2, совместимость и миграция с webpack.',
    en: 'How Rspack is built and its built-in tools, CSS handling in webpack and Rspack 2, compatibility and migration from webpack.',
  },
  articles: [
    {
      id: 'rspack-architecture',
      title: { ru: 'Архитектура Rspack', en: 'Rspack architecture' },
      summary: {
        ru: 'Ядро на Rust, параллелизм, граница с JavaScript, встроенные инструменты, экосистема Rstack и изменения в Rspack 2.',
        en: 'The Rust core, parallelism, the JavaScript boundary, built-in tools, the Rstack ecosystem and changes in Rspack 2.',
      },
      sources: [
        { title: 'Rspack — Introduction', url: 'https://rspack.rs/guide/start/introduction' },
        { title: 'Rspack — Announcing 2.0', url: 'https://rspack.rs/blog/announcing-2-0' },
        { title: 'Rspack — Migrating from Rspack 1.x', url: 'https://rspack.rs/guide/migration/rspack_1.x' },
        { title: 'Rsbuild', url: 'https://rsbuild.rs/' },
      ],
      quiz: [
        {
          id: 'design-goal',
          kind: 'single',
          prompt: {
            ru: 'Чем цель Rspack отличается от целей большинства новых бандлеров?',
            en: 'How does Rspack\'s goal differ from that of most new bundlers?',
          },
          options: [
            { id: 'a', text: { ru: 'Сохранить модель и API webpack, но выполнять их быстрее', en: 'Keep webpack\'s model and API but run them faster' } },
            { id: 'b', text: { ru: 'Отказаться от бандлинга в разработке', en: 'Drop bundling in development' } },
            { id: 'c', text: { ru: 'Заменить лоадеры и плагины новой системой расширений', en: 'Replace loaders and plugins with a new extension system' } },
            { id: 'd', text: { ru: 'Поддерживать только TypeScript', en: 'Support only TypeScript' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Rspack намеренно повторяет архитектуру webpack — entry, лоадеры, плагины, чанки, рантайм — чтобы большие проекты могли мигрировать без переписывания конфигурации.',
            en: 'Rspack deliberately mirrors webpack\'s architecture (entries, loaders, plugins, chunks, the runtime) so large projects can migrate without rewriting their configs.',
          },
          difficulty: 1,
        },
        {
          id: 'speed-sources',
          kind: 'multiple',
          prompt: {
            ru: 'Что обеспечивает скорость Rspack?',
            en: 'What makes Rspack fast?',
          },
          options: [
            { id: 'a', text: { ru: 'Скомпилированный Rust вместо JavaScript для ядра сборки', en: 'Compiled Rust instead of JavaScript for the build core' } },
            { id: 'b', text: { ru: 'Параллельная работа на всех ядрах CPU', en: 'Parallel work on all CPU cores' } },
            { id: 'c', text: { ru: 'Встроенные SWC и Lightning CSS без промежуточного JavaScript', en: 'Built-in SWC and Lightning CSS without JavaScript in between' } },
            { id: 'd', text: { ru: 'Отказ от построения графа модулей', en: 'Skipping the module graph' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Rspack строит тот же граф модулей, что и webpack; ускорение даёт нативный код, параллелизм и встроенные инструменты, а также инкрементальность и кэши.',
            en: 'Rspack builds the same module graph as webpack; the speed comes from native code, parallelism and built-in tools, plus incrementality and caches.',
          },
          difficulty: 1,
        },
        {
          id: 'js-loader-cost',
          kind: 'single',
          prompt: {
            ru: 'После миграции на Rspack сборка ускорилась меньше ожидаемого. Профиль показывает, что основное время уходит в `babel-loader` с десятком плагинов. Почему?',
            en: 'After migrating to Rspack the build got faster than before, but less than expected. A profile shows most time in `babel-loader` with a dozen plugins. Why?',
          },
          options: [
            { id: 'a', text: { ru: 'JavaScript-лоадер выполняется в Node.js, и каждый вызов пересекает границу Rust ↔ JavaScript; параллельное ядро его ждёт', en: 'The JavaScript loader runs in Node.js and every call crosses the Rust ↔ JavaScript boundary; the parallel core waits for it' } },
            { id: 'b', text: { ru: 'Rspack не поддерживает Babel', en: 'Rspack does not support Babel' } },
            { id: 'c', text: { ru: 'Нужно включить `mode: "production"`', en: 'You need `mode: "production"`' } },
            { id: 'd', text: { ru: 'Rspack всегда медленнее webpack на Babel-проектах', en: 'Rspack is always slower than webpack on Babel projects' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Rspack запускает `babel-loader`, но не ускоряет его. Перевод на `builtin:swc-loader` (а Babel — только для файлов, где без плагинов не обойтись) снимает это узкое место.',
            en: 'Rspack runs `babel-loader` but cannot speed it up. Moving to `builtin:swc-loader` (with Babel only for files that truly need its plugins) removes the bottleneck.',
          },
          difficulty: 2,
        },
        {
          id: 'rsbuild-role',
          kind: 'single',
          prompt: { ru: 'Что такое Rsbuild?', en: 'What is Rsbuild?' },
          options: [
            { id: 'a', text: { ru: 'Инструмент сборки поверх Rspack с готовыми настройками и плагинами для фреймворков', en: 'A build tool on top of Rspack with ready defaults and framework plugins' } },
            { id: 'b', text: { ru: 'Форк webpack на Go', en: 'A Go fork of webpack' } },
            { id: 'c', text: { ru: 'Анализатор бандла', en: 'A bundle analyzer' } },
            { id: 'd', text: { ru: 'Тестовый раннер', en: 'A test runner' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Rsbuild прячет конфигурацию Rspack за разумными значениями по умолчанию. Анализатор — Rsdoctor, тестовый раннер — Rstest.',
            en: 'Rsbuild hides the Rspack config behind sensible defaults. The analyzer is Rsdoctor; the test runner is Rstest.',
          },
          difficulty: 1,
        },
        {
          id: 'rspack2-changes',
          kind: 'multiple',
          prompt: {
            ru: 'Какие изменения произошли в Rspack 2 по сравнению с 1.x?',
            en: 'Which changes happened in Rspack 2 compared to 1.x?',
          },
          options: [
            { id: 'a', text: { ru: '`experiments.cache` переехал в верхнеуровневый `cache`', en: '`experiments.cache` moved to the top-level `cache`' } },
            { id: 'b', text: { ru: '`experiments.css` удалён, CSS включается типом модуля в правиле', en: '`experiments.css` was removed; CSS is enabled by a module type in a rule' } },
            { id: 'c', text: { ru: 'Пакеты стали чистым ESM', en: 'Packages became pure ESM' } },
            { id: 'd', text: { ru: 'Поддержка лоадеров webpack удалена', en: 'Support for webpack loaders was removed' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Rspack 2 перенёс эксперименты в стабильные опции и перешёл на ESM-пакеты. Лоадеры webpack по-прежнему поддерживаются — это основа совместимости.',
            en: 'Rspack 2 promoted experiments to stable options and moved to ESM packages. Webpack loaders are still supported; they are the core of compatibility.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'css-handling',
      title: { ru: 'Обработка CSS', en: 'CSS handling' },
      summary: {
        ru: 'css-loader, style-loader и извлечение в файлы, CSS Modules, нативные типы CSS в Rspack 2, Lightning CSS и конфликты порядка.',
        en: 'css-loader, style-loader and extraction, CSS Modules, native CSS types in Rspack 2, Lightning CSS and order conflicts.',
      },
      sources: [
        { title: 'webpack — css-loader', url: 'https://webpack.js.org/loaders/css-loader/' },
        { title: 'webpack — MiniCssExtractPlugin', url: 'https://webpack.js.org/plugins/mini-css-extract-plugin/' },
        { title: 'Rspack — CSS', url: 'https://rspack.rs/guide/languages/css' },
        { title: 'Rspack — CssExtractRspackPlugin', url: 'https://rspack.rs/plugins/rspack/css-extract-rspack-plugin' },
        { title: 'CSS Modules', url: 'https://github.com/css-modules/css-modules' },
      ],
      quiz: [
        {
          id: 'why-extract',
          kind: 'multiple',
          prompt: {
            ru: 'Почему в продакшене CSS извлекают в отдельные файлы?',
            en: 'Why is CSS extracted into separate files in production?',
          },
          options: [
            { id: 'a', text: { ru: 'Файлы CSS скачиваются параллельно с JS и кэшируются отдельно', en: 'CSS files download in parallel with JS and are cached separately' } },
            { id: 'b', text: { ru: 'Стили применяются до выполнения JavaScript, без вспышки нестилизованного содержимого', en: 'Styles apply before JavaScript runs, without a flash of unstyled content' } },
            { id: 'c', text: { ru: 'Не тратится время выполнения JavaScript на вставку стилей', en: 'No JavaScript execution time is spent injecting styles' } },
            { id: 'd', text: { ru: 'Без извлечения CSS Modules не работают', en: 'CSS Modules do not work without extraction' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Извлечение выигрывает в загрузке, кэшировании и отрисовке. CSS Modules работают и со `style-loader` — это свойство `css-loader` или нативного типа, а не способа доставки.',
            en: 'Extraction wins on loading, caching and rendering. CSS Modules work with `style-loader` too; they come from `css-loader` or the native type, not from the delivery method.',
          },
          difficulty: 1,
        },
        {
          id: 'css-loader-job',
          kind: 'single',
          prompt: { ru: 'Что делает `css-loader`?', en: 'What does `css-loader` do?' },
          options: [
            { id: 'a', text: { ru: 'Превращает CSS в JS-модуль: `@import` и `url()` становятся зависимостями, классы CSS Modules — экспортами', en: 'Turns CSS into a JS module: `@import` and `url()` become dependencies, CSS Modules classes become exports' } },
            { id: 'b', text: { ru: 'Вставляет `<style>` на страницу', en: 'Inserts `<style>` into the page' } },
            { id: 'c', text: { ru: 'Компилирует SCSS', en: 'Compiles SCSS' } },
            { id: 'd', text: { ru: 'Минифицирует CSS', en: 'Minifies CSS' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Вставка — работа `style-loader`, SCSS — `sass-loader`, минификация — CSS-минификатора. `css-loader` делает CSS частью графа модулей.',
            en: 'Insertion is `style-loader`\'s job, SCSS is `sass-loader`\'s, minification is a CSS minimizer\'s. `css-loader` makes CSS part of the module graph.',
          },
          difficulty: 1,
        },
        {
          id: 'css-auto',
          kind: 'single',
          prompt: {
            ru: 'Правило `{ test: /\\.css$/, type: "css/auto" }` в Rspack 2. Как обработаются `Button.module.css` и `reset.css`?',
            en: 'Rule `{ test: /\\.css$/, type: "css/auto" }` in Rspack 2. How are `Button.module.css` and `reset.css` handled?',
          },
          options: [
            { id: 'a', text: { ru: '`Button.module.css` — как CSS Modules, `reset.css` — как обычный глобальный CSS', en: '`Button.module.css` as CSS Modules, `reset.css` as plain global CSS' } },
            { id: 'b', text: { ru: 'Оба как CSS Modules', en: 'Both as CSS Modules' } },
            { id: 'c', text: { ru: 'Оба как глобальный CSS', en: 'Both as global CSS' } },
            { id: 'd', text: { ru: 'Ошибка: нужен `css-loader`', en: 'An error: `css-loader` is required' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`css/auto` выбирает поведение по имени файла: `*.module.css` и `*.modules.css` — CSS Modules, остальные — обычный CSS. `css-loader` с нативными типами не используется.',
            en: '`css/auto` picks the behavior by file name: `*.module.css` and `*.modules.css` are CSS Modules, the rest is plain CSS. `css-loader` is not used with native types.',
          },
          difficulty: 2,
        },
        {
          id: 'global-selector',
          kind: 'single',
          prompt: {
            ru: 'Во что превратится селектор `:global(.dark) .title` в CSS-модуле?',
            en: 'What does the selector `:global(.dark) .title` become in a CSS module?',
          },
          options: [
            { id: 'a', text: { ru: '`.dark` останется как есть, `.title` получит сгенерированное локальное имя', en: '`.dark` stays as is, `.title` gets a generated local name' } },
            { id: 'b', text: { ru: 'Оба класса получат локальные имена', en: 'Both classes get local names' } },
            { id: 'c', text: { ru: 'Оба класса останутся глобальными', en: 'Both classes stay global' } },
            { id: 'd', text: { ru: 'Селектор будет удалён', en: 'The selector is removed' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`:global(...)` отключает изоляцию только для того, что внутри скобок. Остальная часть селектора локальна, как обычно.',
            en: '`:global(...)` turns scoping off only for what is inside the parentheses. The rest of the selector is local as usual.',
          },
          difficulty: 1,
        },
        {
          id: 'native-vs-extract',
          kind: 'single',
          prompt: {
            ru: 'Можно ли в Rspack 2 использовать `CssExtractRspackPlugin.loader` в правиле с `type: "css/auto"`?',
            en: 'Can `CssExtractRspackPlugin.loader` be used in a rule with `type: "css/auto"` in Rspack 2?',
          },
          options: [
            { id: 'a', text: { ru: 'Нет: нативные типы CSS не совмещаются с `CssExtractRspackPlugin`, для него нужен `type: "javascript/auto"` и `css-loader`', en: 'No: native CSS types do not combine with `CssExtractRspackPlugin`; it needs `type: "javascript/auto"` and `css-loader`' } },
            { id: 'b', text: { ru: 'Да, это рекомендуемая настройка', en: 'Yes, it is the recommended setup' } },
            { id: 'c', text: { ru: 'Да, но только в development', en: 'Yes, but only in development' } },
            { id: 'd', text: { ru: 'Нет, `CssExtractRspackPlugin` удалён в Rspack 2', en: 'No, `CssExtractRspackPlugin` was removed in Rspack 2' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Есть два пути: нативные типы (Rspack сам выпускает CSS-файлы) или цепочка в стиле webpack с `css-loader` и экстрактором. Смешивать их нельзя; сам плагин в Rspack 2 есть.',
            en: 'There are two paths: native types (Rspack emits CSS files itself) or a webpack-style chain with `css-loader` and the extractor. They cannot be mixed; the plugin itself still exists in Rspack 2.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'scope-css-module',
          title: { ru: 'Изоляция классов CSS Modules', en: 'Scoping CSS Modules classes' },
          description: {
            ru: 'Напишите `scopeCssModule(css, fileName)`, которая возвращает `{ css, locals }`.\n\n- Имя файла — последний сегмент `fileName` до первой точки (`src/Button.module.css` → `Button`). Локальное имя класса `x` — `<файл>__x`.\n- Меняются только **селекторы** — текст перед `{`. Текст перед `}` (объявления) не меняется. Прелюдия, начинающаяся с `@` (`@media …`), не меняется, но вложенные в неё правила обрабатываются.\n- В селекторе каждый класс `.имя` (имя начинается с буквы или `_`, дальше буквы, цифры, `_`, `-`) заменяется локальным именем и записывается в `locals` (`{ имя: локальноеИмя }`).\n- `:global(…)` снимается: его содержимое остаётся как есть.\n\nКомментариев и вложенных правил вне `@`-блоков во входе нет.',
            en: 'Write `scopeCssModule(css, fileName)` that returns `{ css, locals }`.\n\n- The file name is the last segment of `fileName` up to the first dot (`src/Button.module.css` → `Button`). The local name of class `x` is `<file>__x`.\n- Only **selectors** change: the text before `{`. Text before `}` (declarations) is unchanged. A prelude starting with `@` (`@media …`) is unchanged, but the rules nested in it are processed.\n- In a selector every class `.name` (the name starts with a letter or `_`, then letters, digits, `_`, `-`) is replaced with its local name and recorded in `locals` (`{ name: localName }`).\n- `:global(…)` is unwrapped: its content stays as is.\n\nThe input has no comments and no nested rules outside `@` blocks.',
          },
          difficulty: 3,
          language: 'javascript',
          starter: `function scopeCssModule(css, fileName) {
  const file = fileName.split('/').pop().split('.')[0];
  const locals = {};
  const out = css.replace(/\\.([A-Za-z_][\\w-]*)/g, (match, name) => {
    locals[name] = file + '__' + name;
    return '.' + locals[name];
  });
  return { css: out, locals };
}
`,
          solution: `function scopeCssModule(css, fileName) {
  const file = fileName.split('/').pop().split('.')[0];
  const locals = {};
  const scopeClasses = (text) =>
    text.replace(/\\.([A-Za-z_][\\w-]*)/g, (match, name) => {
      locals[name] = file + '__' + name;
      return '.' + locals[name];
    });
  const transformSelector = (prelude) => {
    let result = '';
    let last = 0;
    for (const match of prelude.matchAll(/:global\\(([^)]*)\\)/g)) {
      result += scopeClasses(prelude.slice(last, match.index)) + match[1];
      last = match.index + match[0].length;
    }
    return result + scopeClasses(prelude.slice(last));
  };
  let out = '';
  let buffer = '';
  for (const char of css) {
    if (char === '{') {
      out += (buffer.trim().startsWith('@') ? buffer : transformSelector(buffer)) + char;
      buffer = '';
    } else if (char === '}') {
      out += buffer + char;
      buffer = '';
    } else {
      buffer += char;
    }
  }
  return { css: out + buffer, locals };
}
`,
          tests: `
const lines = (...parts) => parts.join('\\n');

test('scopes class selectors and records locals', () => {
  const result = scopeCssModule('.root { padding: 8px; }', 'src/Button.module.css');
  expect(result).toEqual({ css: '.Button__root { padding: 8px; }', locals: { root: 'Button__root' } });
});

test('selector lists and pseudo-classes', () => {
  const result = scopeCssModule('.primary, .root:hover > .icon { color: blue; }', 'Button.module.css');
  expect(result.css).toBe('.Button__primary, .Button__root:hover > .Button__icon { color: blue; }');
  expect(result.locals).toEqual({ primary: 'Button__primary', root: 'Button__root', icon: 'Button__icon' });
});

test(':global keeps its content', () => {
  const result = scopeCssModule(':global(.dark) .title { color: white; }', 'Card.module.css');
  expect(result).toEqual({ css: '.dark .Card__title { color: white; }', locals: { title: 'Card__title' } });
});

test('declarations are not touched', () => {
  const css = '.icon { background: url(./icon.svg); width: 1.5em; opacity: .5; }';
  expect(scopeCssModule(css, 'Icon.module.css').css).toBe('.Icon__icon { background: url(./icon.svg); width: 1.5em; opacity: .5; }');
});

test('at-rules stay, nested rules are scoped', () => {
  const css = lines('.root { padding: 8px; }', '@media (max-width: 600.5px) { .root { padding: 4px; } }');
  expect(scopeCssModule(css, 'a/b/Panel.module.css').css).toBe(
    lines('.Panel__root { padding: 8px; }', '@media (max-width: 600.5px) { .Panel__root { padding: 4px; } }'),
  );
});

test('element and attribute selectors stay', () => {
  expect(scopeCssModule('a.link[target] { color: red; }', 'Nav.module.css').css).toBe('a.Nav__link[target] { color: red; }');
});
`,
          hints: [
            {
              ru: 'Идите по строке посимвольно, накапливая буфер: на `{` буфер — это прелюдия (селектор или `@`-правило), на `}` — объявления. Для `:global(…)` используйте `matchAll` и обрабатывайте куски между совпадениями.',
              en: 'Walk the string char by char with a buffer: on `{` the buffer is a prelude (a selector or an `@` rule), on `}` it is declarations. For `:global(…)` use `matchAll` and process the pieces between matches.',
            },
          ],
        },
      ],
    },
    {
      id: 'webpack-compatibility',
      title: { ru: 'Совместимость с webpack и миграция', en: 'webpack compatibility and migration' },
      summary: {
        ru: 'Уровни совместимости, шаги миграции, замены плагинов и лоадеров, конфигурация кэша и ожидаемые различия.',
        en: 'Levels of compatibility, migration steps, plugin and loader replacements, cache config and expected differences.',
      },
      sources: [
        { title: 'Rspack — Migrate from webpack', url: 'https://rspack.rs/guide/migration/webpack' },
        { title: 'Rspack — webpack plugin compatibility', url: 'https://rspack.rs/plugins/webpack-built-in-plugin-support' },
        { title: 'Rspack — Community plugin compatibility', url: 'https://rspack.rs/plugins/community-plugin-compatibility' },
      ],
      quiz: [
        {
          id: 'replace-html-plugin',
          kind: 'single',
          prompt: {
            ru: 'Чем при миграции на Rspack заменить `terser-webpack-plugin`?',
            en: 'What replaces `terser-webpack-plugin` when migrating to Rspack?',
          },
          options: [
            { id: 'a', text: '`rspack.SwcJsMinimizerRspackPlugin`' },
            { id: 'b', text: '`rspack.LightningCssMinimizerRspackPlugin`' },
            { id: 'c', text: '`builtin:swc-loader`' },
            { id: 'd', text: { ru: 'Ничем, Rspack не минифицирует JS', en: 'Nothing, Rspack does not minify JS' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'JS минифицирует встроенный SWC-минификатор, CSS — Lightning CSS. `builtin:swc-loader` — это транспиляция модулей, а не минификация ассетов.',
            en: 'JS is minified by the built-in SWC minimizer and CSS by Lightning CSS. `builtin:swc-loader` transpiles modules; it does not minify assets.',
          },
          difficulty: 1,
        },
        {
          id: 'cache-migration',
          kind: 'single',
          prompt: {
            ru: 'Во что превращается `cache: { type: "filesystem", buildDependencies: { config: [__filename] } }` в Rspack 2?',
            en: 'What does `cache: { type: "filesystem", buildDependencies: { config: [__filename] } }` become in Rspack 2?',
          },
          options: [
            { id: 'a', text: '`cache: { type: "persistent", buildDependencies: [__filename] }`' },
            { id: 'b', text: '`experiments: { cache: { type: "filesystem" } }`' },
            { id: 'c', text: { ru: 'Остаётся без изменений', en: 'It stays unchanged' } },
            { id: 'd', text: '`cache: true`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Тип называется `persistent`, а `buildDependencies` — плоский массив путей. `experiments.cache` — синтаксис Rspack 1.x, `cache: true` — кэш в памяти.',
            en: 'The type is `persistent`, and `buildDependencies` is a flat array of paths. `experiments.cache` is Rspack 1.x syntax; `cache: true` is the memory cache.',
          },
          difficulty: 2,
        },
        {
          id: 'url-loader-limit',
          kind: 'single',
          prompt: {
            ru: 'Как в Rspack выразить `{ loader: "url-loader", options: { limit: 4096 } }`?',
            en: 'How is `{ loader: "url-loader", options: { limit: 4096 } }` expressed in Rspack?',
          },
          options: [
            { id: 'a', text: '`{ type: "asset", parser: { dataUrlCondition: { maxSize: 4096 } } }`' },
            { id: 'b', text: '`{ type: "asset/inline" }`' },
            { id: 'c', text: '`{ type: "asset/resource" }`' },
            { id: 'd', text: '`{ loader: "builtin:url-loader", options: { limit: 4096 } }`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`limit` означает выбор по размеру: меньше — встроить, больше — записать файл. Это и есть `type: "asset"` с `dataUrlCondition.maxSize`. `asset/inline` встраивал бы всегда.',
            en: '`limit` means choosing by size: below it inline, above it emit a file. That is `type: "asset"` with `dataUrlCondition.maxSize`. `asset/inline` would always inline.',
          },
          difficulty: 1,
        },
        {
          id: 'type-checking',
          kind: 'single',
          prompt: {
            ru: 'После замены `ts-loader` на `builtin:swc-loader` ошибки типов перестали ронять сборку. Что делать?',
            en: 'After replacing `ts-loader` with `builtin:swc-loader`, type errors no longer fail the build. What should you do?',
          },
          options: [
            { id: 'a', text: { ru: 'Запускать проверку типов отдельно: `tsc --noEmit` в CI или `ts-checker-rspack-plugin`', en: 'Run type checking separately: `tsc --noEmit` in CI or `ts-checker-rspack-plugin`' } },
            { id: 'b', text: { ru: 'Включить опцию `typeCheck` в SWC', en: 'Enable the `typeCheck` option in SWC' } },
            { id: 'c', text: { ru: 'Вернуться на webpack', en: 'Go back to webpack' } },
            { id: 'd', text: { ru: 'Ничего, типы больше не нужны', en: 'Nothing, types are no longer needed' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'SWC только удаляет типы, проверку он не выполняет. Типы проверяют отдельным процессом — параллельно сборке или в CI.',
            en: 'SWC only strips types; it does not check them. Types are checked by a separate process, in parallel with the build or in CI.',
          },
          difficulty: 1,
        },
        {
          id: 'expected-differences',
          kind: 'multiple',
          prompt: {
            ru: 'Чего стоит ожидать сразу после миграции с webpack 5 на Rspack 2?',
            en: 'What should you expect right after migrating from webpack 5 to Rspack 2?',
          },
          options: [
            { id: 'a', text: { ru: 'Хеши файлов изменятся, и пользователи один раз скачают всё заново', en: 'File hashes change, and users download everything once more' } },
            { id: 'b', text: { ru: 'Отсутствующий именованный импорт станет ошибкой сборки (`exportsPresence: "error"`)', en: 'A missing named import becomes a build error (`exportsPresence: "error"`)' } },
            { id: 'c', text: { ru: 'Глобальная переменная загрузки чанков получит префикс `rspack`', en: 'The chunk loading global gets the `rspack` prefix' } },
            { id: 'd', text: { ru: 'Побайтно идентичный результат сборки', en: 'A byte-identical build output' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Rspack генерирует другой рантайм и порядок, поэтому результат и хеши отличаются; значения по умолчанию в Rspack 2 тоже свои. Побайтной идентичности никто не обещает.',
            en: 'Rspack generates a different runtime and order, so output and hashes differ; Rspack 2 also has its own defaults. Nobody promises byte-identical output.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'migrate-config',
          title: { ru: 'Миграция конфигурации webpack в Rspack', en: 'Migrating a webpack config to Rspack' },
          description: {
            ru: 'Напишите `migrateConfig(config)`, которая возвращает новый объект и не мутирует вход. Плагины и минификаторы описаны как `{ name, options }`.\n\n1. `cache` с `type: "filesystem"` → `{ type: "persistent", buildDependencies }`, где `buildDependencies` — все массивы из объекта `buildDependencies`, склеенные в один (пустой массив, если объекта нет). `name` и `version` переносятся, если заданы; `cacheDirectory` превращается в `storage: { type: "filesystem", directory }`. Другие значения `cache` не меняются.\n2. Правила `module.rules` по полю `loader` (поля `loader` и `options` убираются, остальные поля правила сохраняются):\n   - `babel-loader` → `loader: "builtin:swc-loader"`, `options: { detectSyntax: "auto" }`;\n   - `file-loader` → `type: "asset/resource"`;\n   - `raw-loader` → `type: "asset/source"`;\n   - `url-loader` с `options.limit` → `type: "asset"`, `parser: { dataUrlCondition: { maxSize: limit } }`; без `limit` → `type: "asset/inline"`;\n   - остальные правила не меняются.\n3. Имена в `plugins` и `optimization.minimizer`: `HtmlWebpackPlugin` → `HtmlRspackPlugin`, `CopyWebpackPlugin` → `CopyRspackPlugin`, `MiniCssExtractPlugin` → `CssExtractRspackPlugin`, `TerserPlugin` → `SwcJsMinimizerRspackPlugin`, `CssMinimizerPlugin` → `LightningCssMinimizerRspackPlugin`; остальные не меняются.',
            en: 'Write `migrateConfig(config)` that returns a new object and does not mutate the input. Plugins and minimizers are described as `{ name, options }`.\n\n1. A `cache` with `type: "filesystem"` → `{ type: "persistent", buildDependencies }`, where `buildDependencies` is every array of the `buildDependencies` object concatenated into one (an empty array if there is no object). `name` and `version` are carried over when set; `cacheDirectory` becomes `storage: { type: "filesystem", directory }`. Other `cache` values are unchanged.\n2. Rules in `module.rules` by their `loader` field (the `loader` and `options` fields are removed, the other rule fields are kept):\n   - `babel-loader` → `loader: "builtin:swc-loader"`, `options: { detectSyntax: "auto" }`;\n   - `file-loader` → `type: "asset/resource"`;\n   - `raw-loader` → `type: "asset/source"`;\n   - `url-loader` with `options.limit` → `type: "asset"`, `parser: { dataUrlCondition: { maxSize: limit } }`; without `limit` → `type: "asset/inline"`;\n   - other rules are unchanged.\n3. Names in `plugins` and `optimization.minimizer`: `HtmlWebpackPlugin` → `HtmlRspackPlugin`, `CopyWebpackPlugin` → `CopyRspackPlugin`, `MiniCssExtractPlugin` → `CssExtractRspackPlugin`, `TerserPlugin` → `SwcJsMinimizerRspackPlugin`, `CssMinimizerPlugin` → `LightningCssMinimizerRspackPlugin`; others are unchanged.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function migrateConfig(config) {\n  return config;\n}\n',
          solution: `const PLUGIN_NAMES = {
  HtmlWebpackPlugin: 'HtmlRspackPlugin',
  CopyWebpackPlugin: 'CopyRspackPlugin',
  MiniCssExtractPlugin: 'CssExtractRspackPlugin',
  TerserPlugin: 'SwcJsMinimizerRspackPlugin',
  CssMinimizerPlugin: 'LightningCssMinimizerRspackPlugin',
};

function migrateRule(rule) {
  const { loader, options, ...rest } = rule;
  switch (loader) {
    case 'babel-loader':
      return { ...rest, loader: 'builtin:swc-loader', options: { detectSyntax: 'auto' } };
    case 'file-loader':
      return { ...rest, type: 'asset/resource' };
    case 'raw-loader':
      return { ...rest, type: 'asset/source' };
    case 'url-loader':
      return options && options.limit !== undefined
        ? { ...rest, type: 'asset', parser: { dataUrlCondition: { maxSize: options.limit } } }
        : { ...rest, type: 'asset/inline' };
    default:
      return rule;
  }
}

function migrateConfig(config) {
  const renamePlugin = (plugin) => ({ ...plugin, name: PLUGIN_NAMES[plugin.name] ?? plugin.name });
  const result = { ...config };
  const cache = config.cache;
  if (cache && typeof cache === 'object' && cache.type === 'filesystem') {
    const next = { type: 'persistent', buildDependencies: Object.values(cache.buildDependencies || {}).flat() };
    if (cache.name !== undefined) next.name = cache.name;
    if (cache.version !== undefined) next.version = cache.version;
    if (cache.cacheDirectory !== undefined) next.storage = { type: 'filesystem', directory: cache.cacheDirectory };
    result.cache = next;
  }
  if (config.module) result.module = { ...config.module, rules: (config.module.rules || []).map(migrateRule) };
  if (config.plugins) result.plugins = config.plugins.map(renamePlugin);
  if (config.optimization) {
    result.optimization = { ...config.optimization };
    if (config.optimization.minimizer) result.optimization.minimizer = config.optimization.minimizer.map(renamePlugin);
  }
  return result;
}
`,
          tests: `
const webpackConfig = () => ({
  mode: 'production',
  entry: './src/index.ts',
  cache: {
    type: 'filesystem',
    buildDependencies: { config: ['/app/webpack.config.js'], extra: ['/app/babel.config.js'] },
    cacheDirectory: '/app/.cache/webpack',
    version: '3',
  },
  module: {
    rules: [
      { test: 'tsx', exclude: 'node_modules', loader: 'babel-loader', options: { presets: ['@babel/preset-react'] } },
      { test: 'png', loader: 'url-loader', options: { limit: 4096 } },
      { test: 'woff2', loader: 'file-loader' },
      { test: 'svg', loader: 'url-loader' },
      { test: 'txt', loader: 'raw-loader' },
      { test: 'scss', use: ['style-loader', 'css-loader', 'sass-loader'] },
    ],
  },
  plugins: [{ name: 'HtmlWebpackPlugin', options: { template: './index.html' } }, { name: 'DefinePlugin', options: { DEBUG: 'false' } }],
  optimization: { minimize: true, minimizer: [{ name: 'TerserPlugin', options: {} }, { name: 'CssMinimizerPlugin', options: {} }] },
});

test('cache becomes persistent', () => {
  expect(migrateConfig(webpackConfig()).cache).toEqual({
    type: 'persistent',
    buildDependencies: ['/app/webpack.config.js', '/app/babel.config.js'],
    version: '3',
    storage: { type: 'filesystem', directory: '/app/.cache/webpack' },
  });
});

test('loaders become built-ins and asset types', () => {
  expect(migrateConfig(webpackConfig()).module.rules).toEqual([
    { test: 'tsx', exclude: 'node_modules', loader: 'builtin:swc-loader', options: { detectSyntax: 'auto' } },
    { test: 'png', type: 'asset', parser: { dataUrlCondition: { maxSize: 4096 } } },
    { test: 'woff2', type: 'asset/resource' },
    { test: 'svg', type: 'asset/inline' },
    { test: 'txt', type: 'asset/source' },
    { test: 'scss', use: ['style-loader', 'css-loader', 'sass-loader'] },
  ]);
});

test('plugins and minimizers are renamed', () => {
  const result = migrateConfig(webpackConfig());
  expect(result.plugins).toEqual([
    { name: 'HtmlRspackPlugin', options: { template: './index.html' } },
    { name: 'DefinePlugin', options: { DEBUG: 'false' } },
  ]);
  expect(result.optimization).toEqual({
    minimize: true,
    minimizer: [{ name: 'SwcJsMinimizerRspackPlugin', options: {} }, { name: 'LightningCssMinimizerRspackPlugin', options: {} }],
  });
});

test('other fields are kept and the input is not mutated', () => {
  const input = webpackConfig();
  const result = migrateConfig(input);
  expect(result.mode).toBe('production');
  expect(result.entry).toBe('./src/index.ts');
  expect(input).toEqual(webpackConfig());
});

test('memory cache and missing sections stay as they are', () => {
  expect(migrateConfig({ cache: true, entry: './a.js' })).toEqual({ cache: true, entry: './a.js' });
});

test('filesystem cache without build dependencies', () => {
  expect(migrateConfig({ cache: { type: 'filesystem', name: 'client' } }).cache).toEqual({ type: 'persistent', buildDependencies: [], name: 'client' });
});
`,
          hints: [
            {
              ru: 'Деструктуризация `const { loader, options, ...rest } = rule` сразу отделяет поля, которые нужно убрать. Для имён плагинов удобна таблица и `?? plugin.name`.',
              en: 'Destructuring `const { loader, options, ...rest } = rule` separates the fields to drop in one step. A lookup table with `?? plugin.name` handles plugin names.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'css-pipeline-choice',
      kind: 'single',
      prompt: {
        ru: 'Новый проект на Rspack 2 с CSS Modules и Sass. Какая настройка самая простая и быстрая?',
        en: 'A new Rspack 2 project with CSS Modules and Sass. Which setup is the simplest and fastest?',
      },
      options: [
        { id: 'a', text: { ru: '`sass-loader` с `type: "css/auto"`: нативная обработка CSS, извлечение и HMR из коробки', en: '`sass-loader` with `type: "css/auto"`: native CSS handling, extraction and HMR out of the box' } },
        { id: 'b', text: { ru: '`style-loader` + `css-loader` + `sass-loader` с `type: "css/auto"`', en: '`style-loader` + `css-loader` + `sass-loader` with `type: "css/auto"`' } },
        { id: 'c', text: { ru: '`mini-css-extract-plugin` из webpack', en: '`mini-css-extract-plugin` from webpack' } },
        { id: 'd', text: { ru: 'Импортировать CSS через `fetch` во время выполнения', en: 'Import CSS via `fetch` at run time' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Нативные типы убирают JavaScript-лоадеры CSS и экстрактор. Совмещать `style-loader`/`css-loader` с нативными типами нельзя, а `mini-css-extract-plugin` в Rspack заменён встроенным `CssExtractRspackPlugin`.',
        en: 'Native types remove the CSS JavaScript loaders and the extractor. `style-loader`/`css-loader` cannot be combined with native types, and `mini-css-extract-plugin` is replaced in Rspack by the built-in `CssExtractRspackPlugin`.',
      },
      difficulty: 2,
    },
    {
      id: 'builtin-everywhere',
      kind: 'multiple',
      prompt: {
        ru: 'Какие замены при миграции дают выигрыш именно из-за того, что работа уходит из JavaScript в Rust?',
        en: 'Which migration replacements pay off precisely because work moves from JavaScript to Rust?',
      },
      options: [
        { id: 'a', text: { ru: '`babel-loader` → `builtin:swc-loader`', en: '`babel-loader` → `builtin:swc-loader`' } },
        { id: 'b', text: { ru: '`html-webpack-plugin` → `HtmlRspackPlugin`', en: '`html-webpack-plugin` → `HtmlRspackPlugin`' } },
        { id: 'c', text: { ru: '`css-minimizer-webpack-plugin` → `LightningCssMinimizerRspackPlugin`', en: '`css-minimizer-webpack-plugin` → `LightningCssMinimizerRspackPlugin`' } },
        { id: 'd', text: { ru: '`webpack-merge` → `rspack-merge`', en: '`webpack-merge` → `rspack-merge`' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Встроенные лоадеры, плагины и минификаторы выполняются в ядре без пересечения границы. `rspack-merge` работает с объектом конфигурации до сборки и на её скорость не влияет.',
        en: 'Built-in loaders, plugins and minimizers run in the core without crossing the boundary. `rspack-merge` works on the config object before the build and does not affect build speed.',
      },
      difficulty: 2,
    },
    {
      id: 'rspack-vs-webpack-same',
      kind: 'single',
      prompt: {
        ru: 'Какое утверждение о Rspack 2 и webpack 5 верно?',
        en: 'Which statement about Rspack 2 and webpack 5 is true?',
      },
      options: [
        { id: 'a', text: { ru: 'У них общая модель: граф модулей, чанки, лоадеры, плагины на хуках, рантайм с `__webpack_require__`-подобной загрузкой', en: 'They share one model: module graph, chunks, loaders, plugins on hooks, a runtime with `__webpack_require__`-style loading' } },
        { id: 'b', text: { ru: 'Rspack не поддерживает code splitting', en: 'Rspack does not support code splitting' } },
        { id: 'c', text: { ru: 'Webpack 5 по умолчанию использует SWC', en: 'Webpack 5 uses SWC by default' } },
        { id: 'd', text: { ru: 'Rspack требует переписать все лоадеры на Rust', en: 'Rspack requires rewriting every loader in Rust' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Именно общая модель делает миграцию дешёвой. Code splitting в Rspack есть, webpack по умолчанию использует Terser, а JavaScript-лоадеры работают в Rspack без переписывания.',
        en: 'The shared model is what makes migration cheap. Rspack has code splitting, webpack uses Terser by default, and JavaScript loaders run in Rspack without rewriting.',
      },
      difficulty: 1,
    },
  ],
};
