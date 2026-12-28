import type { SectionDef } from '../../../types';

export const loadersPlugins: SectionDef = {
  id: 'loaders-plugins',
  title: { ru: 'Лоадеры и плагины', en: 'Loaders and plugins' },
  summary: {
    ru: 'Цепочки лоадеров и pitching, плагины на хуках tapable и жизненный цикл Compiler и Compilation.',
    en: 'Loader chains and pitching, plugins on tapable hooks and the Compiler and Compilation lifecycle.',
  },
  articles: [
    {
      id: 'loaders',
      title: { ru: 'Лоадеры и правила', en: 'Loaders and rules' },
      summary: {
        ru: 'Контракт лоадера, module.rules, порядок справа налево, enforce и inline-префиксы, встроенные лоадеры Rspack.',
        en: 'The loader contract, module.rules, right-to-left order, enforce and inline prefixes, Rspack built-in loaders.',
      },
      sources: [
        { title: 'webpack — Loaders (concepts)', url: 'https://webpack.js.org/concepts/loaders/' },
        { title: 'webpack — Loader Interface', url: 'https://webpack.js.org/api/loaders/' },
        { title: 'webpack — Module rules', url: 'https://webpack.js.org/configuration/module/#rule' },
        { title: 'Rspack — Loader', url: 'https://rspack.rs/guide/features/loader' },
        { title: 'Rspack — builtin:swc-loader', url: 'https://rspack.rs/guide/features/builtin-swc-loader' },
      ],
      quiz: [
        {
          id: 'use-order',
          kind: 'single',
          prompt: {
            ru: 'В каком порядке выполняются normal-функции лоадеров?\n\n```js\n{ test: /\\.scss$/, use: ["style-loader", "css-loader", "sass-loader"] }\n```',
            en: 'In what order do the normal functions of the loaders run?\n\n```js\n{ test: /\\.scss$/, use: ["style-loader", "css-loader", "sass-loader"] }\n```',
          },
          options: [
            { id: 'a', text: '`sass-loader → css-loader → style-loader`' },
            { id: 'b', text: '`style-loader → css-loader → sass-loader`' },
            { id: 'c', text: { ru: 'Параллельно', en: 'In parallel' } },
            { id: 'd', text: '`css-loader → sass-loader → style-loader`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Лоадеры применяются как композиция функций: `use: [a, b, c]` — это `a(b(c(source)))`. SCSS сначала компилируется в CSS, затем превращается в JS-модуль, затем оборачивается в код вставки стилей.',
            en: 'Loaders compose like functions: `use: [a, b, c]` means `a(b(c(source)))`. SCSS is first compiled to CSS, then turned into a JS module, then wrapped into style injection code.',
          },
          difficulty: 1,
        },
        {
          id: 'enforce-groups',
          kind: 'single',
          prompt: {
            ru: 'В каком порядке выполняются группы лоадеров в normal-фазе?',
            en: 'In what order do loader groups run in the normal phase?',
          },
          options: [
            { id: 'a', text: '`pre → normal → inline → post`' },
            { id: 'b', text: '`post → inline → normal → pre`' },
            { id: 'c', text: '`inline → pre → normal → post`' },
            { id: 'd', text: '`normal → pre → post → inline`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Pre-лоадеры (например, линтер) видят исходный файл первыми, post — получают результат последними. Порядок `post → inline → normal → pre` — это порядок фазы pitching.',
            en: 'Pre loaders (a linter, for example) see the original file first and post loaders get the result last. `post → inline → normal → pre` is the order of the pitching phase.',
          },
          difficulty: 2,
        },
        {
          id: 'inline-prefix',
          kind: 'single',
          prompt: {
            ru: 'Какие лоадеры применятся к `import x from "!!raw-loader!./file.txt"`, если в конфигурации есть правила с pre-, normal- и post-лоадерами для `.txt`?',
            en: 'Which loaders apply to `import x from "!!raw-loader!./file.txt"` if the config has pre, normal and post rules for `.txt`?',
          },
          options: [
            { id: 'a', text: { ru: 'Только `raw-loader`', en: 'Only `raw-loader`' } },
            { id: 'b', text: { ru: '`raw-loader` и post-лоадеры', en: '`raw-loader` and the post loaders' } },
            { id: 'c', text: { ru: 'Все лоадеры из конфигурации и `raw-loader`', en: 'All configured loaders and `raw-loader`' } },
            { id: 'd', text: { ru: '`raw-loader` и pre-лоадеры', en: '`raw-loader` and the pre loaders' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`!!` отключает pre, normal и post — остаются только inline-лоадеры. `-!` оставил бы post-лоадеры, `!` — pre и post.',
            en: '`!!` disables pre, normal and post: only inline loaders remain. `-!` would keep post loaders, `!` would keep pre and post.',
          },
          difficulty: 2,
        },
        {
          id: 'async-loader',
          kind: 'single',
          prompt: {
            ru: 'Как лоадеру вернуть результат асинхронно в API webpack/Rspack?',
            en: 'How does a loader return a result asynchronously in the webpack/Rspack API?',
          },
          options: [
            { id: 'a', text: { ru: 'Вызвать `this.async()` и позже вызвать полученный колбэк `(err, content, map, meta)`', en: 'Call `this.async()` and later call the returned callback `(err, content, map, meta)`' } },
            { id: 'b', text: { ru: 'Вернуть `setTimeout`', en: 'Return a `setTimeout`' } },
            { id: 'c', text: { ru: 'Использовать `process.nextTick` и ничего не возвращать', en: 'Use `process.nextTick` and return nothing' } },
            { id: 'd', text: { ru: 'Асинхронные лоадеры не поддерживаются', en: 'Asynchronous loaders are not supported' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`this.async()` сообщает раннеру, что результат придёт позже, и возвращает колбэк. Лоадер также может вернуть Promise. Без этого возвращённое `undefined` будет считаться пустым результатом.',
            en: '`this.async()` tells the runner the result will come later and returns a callback. A loader may also return a Promise. Without either, the returned `undefined` is treated as the result.',
          },
          difficulty: 2,
        },
        {
          id: 'rspack-builtin-loader',
          kind: 'multiple',
          prompt: {
            ru: 'Что верно про `builtin:swc-loader` в Rspack 2?',
            en: 'What is true about `builtin:swc-loader` in Rspack 2?',
          },
          options: [
            { id: 'a', text: { ru: 'Работает в Rust и не пересекает границу Rust ↔ JavaScript на каждый модуль', en: 'It runs in Rust and does not cross the Rust ↔ JavaScript boundary per module' } },
            { id: 'b', text: { ru: 'Берёт целевые браузеры из верхнеуровневого `target` по умолчанию', en: 'It takes browser targets from the top-level `target` by default' } },
            { id: 'c', text: { ru: 'Читает настройки из `.swcrc`', en: 'It reads its settings from `.swcrc`' } },
            { id: 'd', text: { ru: 'Проверяет типы TypeScript', en: 'It type-checks TypeScript' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'В Rspack 2 встроенный SWC-лоадер наследует `target` и больше не читает `.swcrc` — опции задаются в конфигурации. SWC удаляет типы, но не проверяет их; для проверки нужен `tsc` или отдельный плагин.',
            en: 'In Rspack 2 the built-in SWC loader inherits `target` and no longer reads `.swcrc`; options live in the config. SWC strips types but does not check them; type checking needs `tsc` or a separate plugin.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'loader-execution-order',
          title: { ru: 'Порядок выполнения лоадеров', en: 'Loader execution order' },
          description: {
            ru: 'Напишите `executionOrder(rules, request)`, которая возвращает имена лоадеров в порядке выполнения normal-фазы.\n\n- `rules` — массив `{ test: RegExp, use: string[], enforce?: "pre" | "post" }`; правило применяется, если `test` совпадает с путём ресурса.\n- `request` — строка импорта: необязательный префикс (`!`, `-!` или `!!`), затем inline-лоадеры через `!`, последним идёт ресурс. Например, `"-!a!b!./file.css"`.\n- `!` отключает normal-лоадеры, `-!` — pre и normal, `!!` — pre, normal и post.\n- Полный список строится как `[...post, ...inline, ...normal, ...pre]` (внутри групп — в порядке правил и `use`), а выполняется справа налево.',
            en: 'Write `executionOrder(rules, request)` that returns loader names in the order their normal functions run.\n\n- `rules` is an array of `{ test: RegExp, use: string[], enforce?: "pre" | "post" }`; a rule applies when `test` matches the resource path.\n- `request` is the import string: an optional prefix (`!`, `-!` or `!!`), then inline loaders separated by `!`, and the resource last. For example `"-!a!b!./file.css"`.\n- `!` disables normal loaders, `-!` disables pre and normal, `!!` disables pre, normal and post.\n- The full list is `[...post, ...inline, ...normal, ...pre]` (within a group in rule and `use` order), and it runs right to left.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function executionOrder(rules, request) {\n  return [];\n}\n',
          solution: `function executionOrder(rules, request) {
  let prefix = '';
  for (const candidate of ['!!', '-!', '!']) {
    if (request.startsWith(candidate)) {
      prefix = candidate;
      request = request.slice(candidate.length);
      break;
    }
  }
  const parts = request.split('!');
  const resource = parts.pop();
  const inline = parts;
  const groups = { pre: [], normal: [], post: [] };
  for (const rule of rules) {
    if (rule.test.test(resource)) groups[rule.enforce ?? 'normal'].push(...rule.use);
  }
  const pre = prefix === '' || prefix === '!' ? groups.pre : [];
  const normal = prefix === '' ? groups.normal : [];
  const post = prefix === '!!' ? [] : groups.post;
  return [...post, ...inline, ...normal, ...pre].reverse();
}
`,
          tests: `
const rules = [
  { test: /\\.css$/, use: ['style-loader', 'css-loader'] },
  { test: /\\.css$/, use: ['postcss-loader'] },
  { test: /\\.css$/, use: ['lint-loader'], enforce: 'pre' },
  { test: /\\.css$/, use: ['report-loader'], enforce: 'post' },
  { test: /\\.js$/, use: ['babel-loader'] },
];

test('a single rule runs right to left', () => {
  expect(executionOrder([{ test: /\\.scss$/, use: ['style', 'css', 'sass'] }], './a.scss')).toEqual(['sass', 'css', 'style']);
});

test('pre, normal (later rule first), post', () => {
  expect(executionOrder(rules, './app.css')).toEqual(['lint-loader', 'postcss-loader', 'css-loader', 'style-loader', 'report-loader']);
});

test('inline loaders run between normal and post', () => {
  expect(executionOrder(rules, 'a-loader!b-loader!./app.css')).toEqual([
    'lint-loader', 'postcss-loader', 'css-loader', 'style-loader', 'b-loader', 'a-loader', 'report-loader',
  ]);
});

test('! disables normal loaders', () => {
  expect(executionOrder(rules, '!inline!./app.css')).toEqual(['lint-loader', 'inline', 'report-loader']);
});

test('-! disables pre and normal loaders', () => {
  expect(executionOrder(rules, '-!inline!./app.css')).toEqual(['inline', 'report-loader']);
});

test('!! keeps only inline loaders', () => {
  expect(executionOrder(rules, '!!css-loader!./app.css')).toEqual(['css-loader']);
});

test('only matching rules apply', () => {
  expect(executionOrder(rules, './main.js')).toEqual(['babel-loader']);
});
`,
          hints: [
            {
              ru: 'Сначала отрежьте префикс (проверяйте `!!` и `-!` раньше `!`), затем разбейте остаток по `!`: последний элемент — ресурс. Соберите группы, обнулите отключённые и разверните итоговый список.',
              en: 'Strip the prefix first (check `!!` and `-!` before `!`), then split the rest by `!`: the last item is the resource. Build the groups, empty the disabled ones and reverse the final list.',
            },
          ],
        },
      ],
    },
    {
      id: 'pitching-loaders',
      title: { ru: 'Pitching-лоадеры', en: 'Pitching loaders' },
      summary: {
        ru: 'Фаза pitch слева направо, короткое замыкание цепочки, this.data и как на этом построен style-loader.',
        en: 'The left-to-right pitch phase, short-circuiting the chain, this.data and how style-loader is built on it.',
      },
      sources: [
        { title: 'webpack — Loader Interface: Pitching Loader', url: 'https://webpack.js.org/api/loaders/#pitching-loader' },
        { title: 'webpack — style-loader', url: 'https://webpack.js.org/loaders/style-loader/' },
        { title: 'Rspack — Loader API', url: 'https://rspack.rs/api/loader-api/' },
      ],
      quiz: [
        {
          id: 'pitch-order',
          kind: 'single',
          prompt: {
            ru: 'Ни один `pitch` ничего не возвращает. В каком порядке выполняется всё для `use: [a, b, c]`?',
            en: 'No `pitch` returns anything. In what order does everything run for `use: [a, b, c]`?',
          },
          options: [
            { id: 'a', text: '`a.pitch, b.pitch, c.pitch, file, c, b, a`' },
            { id: 'b', text: '`c.pitch, b.pitch, a.pitch, file, a, b, c`' },
            { id: 'c', text: '`file, c, b, a, a.pitch, b.pitch, c.pitch`' },
            { id: 'd', text: '`a.pitch, a, b.pitch, b, c.pitch, c, file`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Pitching идёт слева направо, затем читается ресурс, затем normal-функции идут справа налево.',
            en: 'Pitching goes left to right, then the resource is read, then the normal functions go right to left.',
          },
          difficulty: 1,
        },
        {
          id: 'pitch-short-circuit',
          kind: 'single',
          prompt: {
            ru: '`use: [a, b, c]`, `b.pitch` возвращает строку. Что выполнится после этого?',
            en: '`use: [a, b, c]`, `b.pitch` returns a string. What runs after that?',
          },
          options: [
            { id: 'a', text: { ru: 'Только normal-функция `a` со строкой из `b.pitch`', en: 'Only the normal function of `a`, with the string from `b.pitch`' } },
            { id: 'b', text: { ru: 'Normal-функции `b` и `a`', en: 'The normal functions of `b` and `a`' } },
            { id: 'c', text: { ru: '`c.pitch`, чтение файла, затем `c`, `b`, `a`', en: '`c.pitch`, reading the file, then `c`, `b`, `a`' } },
            { id: 'd', text: { ru: 'Ничего, строка становится результатом модуля', en: 'Nothing, the string becomes the module result' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Возврат из `pitch` пропускает всё правее (включая чтение файла) и normal-функцию самого `b`. Результат идёт в normal-функцию лоадера слева — `a`. Если бы `pitch` вернул первый лоадер, значение стало бы результатом модуля.',
            en: 'Returning from `pitch` skips everything to the right (including reading the file) and `b`\'s own normal function. The result goes to the normal function of the loader on the left, `a`. If the first loader pitched, the value would become the module result.',
          },
          difficulty: 2,
        },
        {
          id: 'style-loader-request',
          kind: 'single',
          prompt: {
            ru: 'Зачем `style-loader` в своём `pitch` импортирует файл с префиксом `!!css-loader!…`?',
            en: 'Why does `style-loader` import the file with a `!!css-loader!…` prefix in its `pitch`?',
          },
          options: [
            { id: 'a', text: { ru: '`!!` отключает лоадеры из конфигурации, поэтому `style-loader` не применится к файлу повторно и не возникнет бесконечной рекурсии', en: '`!!` disables configured loaders, so `style-loader` does not apply to the file again and there is no infinite recursion' } },
            { id: 'b', text: { ru: 'Чтобы CSS загрузился быстрее', en: 'To load the CSS faster' } },
            { id: 'c', text: { ru: '`!!` включает минификацию', en: '`!!` enables minification' } },
            { id: 'd', text: { ru: 'Так требует синтаксис CSS Modules', en: 'CSS Modules syntax requires it' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Без `!!` второй импорт `./file.css` снова совпал бы с правилом и снова попал бы в `style-loader`. Inline-запрос явно перечисляет оставшиеся лоадеры и отключает конфигурацию.',
            en: 'Without `!!` the second import of `./file.css` would match the rule again and go through `style-loader` again. The inline request lists the remaining loaders explicitly and disables the config.',
          },
          difficulty: 3,
        },
        {
          id: 'pitch-data',
          kind: 'single',
          prompt: {
            ru: 'Как передать значение из `pitch` в normal-функцию того же лоадера?',
            en: 'How do you pass a value from `pitch` to the normal function of the same loader?',
          },
          options: [
            { id: 'a', text: { ru: 'Записать в третий аргумент `data` в `pitch` и прочитать `this.data` в normal-функции', en: 'Write it to the third `data` argument in `pitch` and read `this.data` in the normal function' } },
            { id: 'b', text: { ru: 'Через глобальную переменную — другого способа нет', en: 'Through a global variable; there is no other way' } },
            { id: 'c', text: { ru: 'Вернуть значение из `pitch`', en: 'Return it from `pitch`' } },
            { id: 'd', text: { ru: 'Через `this.getOptions()`', en: 'Through `this.getOptions()`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'У каждого лоадера свой объект `data` на модуль. Возврат значения из `pitch` — это не передача данных, а короткое замыкание цепочки.',
            en: 'Each loader has its own `data` object per module. Returning a value from `pitch` is not passing data; it short-circuits the chain.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'loader-runner',
          title: { ru: 'Раннер лоадеров с pitching', en: 'Loader runner with pitching' },
          description: {
            ru: 'Напишите `runLoaders(loaders, resource, readResource)`.\n\n- `loaders` — массив `{ name, normal?, pitch? }` в порядке `use`.\n- Сначала вызывайте `pitch(remainingRequest, precedingRequest, data)` слева направо. `remainingRequest` — имена лоадеров правее текущего и `resource` через `!`; `precedingRequest` — имена левее через `!` (пустая строка, если их нет). `data` — объект, свой для каждого лоадера.\n- Если `pitch` вернул не `undefined`, остановите pitching: ресурс не читается, а значение передаётся в normal-функции лоадеров **левее** текущего, справа налево.\n- Иначе прочитайте `readResource(resource)` и вызовите normal-функции всех лоадеров справа налево.\n- Normal-функция вызывается как `normal(content, { data, resource })`, где `data` — тот же объект, что получил `pitch` этого лоадера. Лоадер без `normal` пропускает значение дальше.\n- Верните итоговое значение.',
            en: 'Write `runLoaders(loaders, resource, readResource)`.\n\n- `loaders` is an array of `{ name, normal?, pitch? }` in `use` order.\n- First call `pitch(remainingRequest, precedingRequest, data)` left to right. `remainingRequest` is the names of the loaders to the right of the current one plus `resource`, joined with `!`; `precedingRequest` is the names to the left joined with `!` (an empty string if none). `data` is an object of its own for every loader.\n- If a `pitch` returns anything but `undefined`, stop pitching: the resource is not read and the value is passed to the normal functions of the loaders **to the left** of the current one, right to left.\n- Otherwise read `readResource(resource)` and call every normal function right to left.\n- A normal function is called as `normal(content, { data, resource })` where `data` is the same object that loader\'s `pitch` received. A loader without `normal` passes the value through.\n- Return the final value.',
          },
          difficulty: 3,
          language: 'javascript',
          starter: `function runLoaders(loaders, resource, readResource) {
  let content = readResource(resource);
  for (const loader of loaders) {
    if (loader.normal) content = loader.normal(content, { data: {}, resource });
  }
  return content;
}
`,
          solution: `function runLoaders(loaders, resource, readResource) {
  const data = loaders.map(() => ({}));
  const names = loaders.map((loader) => loader.name);
  let start = loaders.length - 1;
  let content;
  let pitched = false;
  for (let i = 0; i < loaders.length; i++) {
    const { pitch } = loaders[i];
    if (!pitch) continue;
    const remaining = [...names.slice(i + 1), resource].join('!');
    const preceding = names.slice(0, i).join('!');
    const result = pitch(remaining, preceding, data[i]);
    if (result !== undefined) {
      content = result;
      start = i - 1;
      pitched = true;
      break;
    }
  }
  if (!pitched) content = readResource(resource);
  for (let i = start; i >= 0; i--) {
    const { normal } = loaders[i];
    if (normal) content = normal(content, { data: data[i], resource });
  }
  return content;
}
`,
          tests: `
const wrap = (name) => ({ name, normal: (content) => name + '(' + content + ')' });

test('normal functions run right to left', () => {
  expect(runLoaders([wrap('a'), wrap('b'), wrap('c')], 'file.txt', () => 'src')).toBe('a(b(c(src)))');
});

test('full order of pitch and normal calls', () => {
  const log = [];
  const make = (name) => ({
    name,
    pitch: () => { log.push(name + '.pitch'); },
    normal: (content) => { log.push(name); return content; },
  });
  runLoaders([make('a'), make('b'), make('c')], 'file', () => { log.push('read'); return ''; });
  expect(log).toEqual(['a.pitch', 'b.pitch', 'c.pitch', 'read', 'c', 'b', 'a']);
});

test('pitch receives remaining and preceding requests', () => {
  const calls = [];
  const make = (name) => ({ name, pitch: (remaining, preceding) => { calls.push([name, remaining, preceding]); } });
  runLoaders([make('a'), make('b'), make('c')], './x.css', () => '');
  expect(calls).toEqual([
    ['a', 'b!c!./x.css', ''],
    ['b', 'c!./x.css', 'a'],
    ['c', './x.css', 'a!b'],
  ]);
});

test('a returning pitch short-circuits the chain', () => {
  const read = fn(() => 'src');
  const c = { name: 'c', normal: fn((content) => content), pitch: fn() };
  const b = { name: 'b', normal: fn((content) => content), pitch: () => 'from-b' };
  const result = runLoaders([wrap('a'), b, c], 'file', read);
  expect(result).toBe('a(from-b)');
  expect(read).toHaveBeenCalledTimes(0);
  expect(c.pitch).toHaveBeenCalledTimes(0);
  expect(c.normal).toHaveBeenCalledTimes(0);
  expect(b.normal).toHaveBeenCalledTimes(0);
});

test('the first loader pitching gives the final result', () => {
  expect(runLoaders([{ name: 'a', pitch: () => 'done', normal: () => 'never' }, wrap('b')], 'f', () => 'src')).toBe('done');
});

test('data is shared between pitch and normal of one loader only', () => {
  const a = { name: 'a', pitch: (r, p, data) => { data.mark = 'A'; }, normal: (content, ctx) => content + ctx.data.mark };
  const b = { name: 'b', normal: (content, ctx) => content + String(ctx.data.mark) };
  expect(runLoaders([a, b], 'f', () => '')).toBe('undefinedA');
});

test('loaders without normal pass the value through', () => {
  expect(runLoaders([wrap('a'), { name: 'noop' }], 'f', () => 'src')).toBe('a(src)');
});
`,
          hints: [
            {
              ru: 'Запомните индекс лоадера, чей `pitch` вернул значение: normal-проход начинается с `index - 1`. Если никто не вернул, начинайте с последнего лоадера после чтения ресурса.',
              en: 'Remember the index of the loader whose `pitch` returned a value: the normal pass starts at `index - 1`. If none did, start from the last loader after reading the resource.',
            },
          ],
        },
      ],
    },
    {
      id: 'plugins-tapable',
      title: { ru: 'Плагины и хуки tapable', en: 'Plugins and tapable hooks' },
      summary: {
        ru: 'Плагин как apply(compiler), типы хуков tapable, tap/tapAsync/tapPromise, stage и плагины в Rspack.',
        en: 'A plugin as apply(compiler), tapable hook types, tap/tapAsync/tapPromise, stage and plugins in Rspack.',
      },
      sources: [
        { title: 'webpack — Plugins (concepts)', url: 'https://webpack.js.org/concepts/plugins/' },
        { title: 'webpack — Writing a Plugin', url: 'https://webpack.js.org/contribute/writing-a-plugin/' },
        { title: 'tapable — README', url: 'https://github.com/webpack/tapable' },
        { title: 'Rspack — Plugin API', url: 'https://rspack.rs/api/plugin-api/' },
      ],
      quiz: [
        {
          id: 'loader-vs-plugin',
          kind: 'single',
          prompt: { ru: 'Чем плагин отличается от лоадера?', en: 'How does a plugin differ from a loader?' },
          options: [
            { id: 'a', text: { ru: 'Лоадер преобразует исходник одного модуля, плагин подписывается на хуки и может влиять на любой этап сборки', en: 'A loader transforms the source of one module; a plugin taps hooks and can affect any stage of the build' } },
            { id: 'b', text: { ru: 'Плагины работают только в продакшене', en: 'Plugins work only in production' } },
            { id: 'c', text: { ru: 'Лоадеры могут добавлять ассеты, а плагины нет', en: 'Loaders can add assets and plugins cannot' } },
            { id: 'd', text: { ru: 'Это одно и то же с разным синтаксисом', en: 'They are the same thing with different syntax' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Лоадер — функция «исходник → исходник» для модулей, совпавших с правилом. Плагин получает компилятор и через хуки управляет графом, чанками, ассетами и статистикой.',
            en: 'A loader is a source-to-source function for modules matched by a rule. A plugin receives the compiler and controls the graph, chunks, assets and stats through hooks.',
          },
          difficulty: 1,
        },
        {
          id: 'bail-hook',
          kind: 'single',
          prompt: {
            ru: 'Что вернёт `hook.call()`?\n\n```js\nconst hook = new SyncBailHook([]);\nhook.tap("A", () => undefined);\nhook.tap("B", () => "b");\nhook.tap("C", () => "c");\n```',
            en: 'What does `hook.call()` return?\n\n```js\nconst hook = new SyncBailHook([]);\nhook.tap("A", () => undefined);\nhook.tap("B", () => "b");\nhook.tap("C", () => "c");\n```',
          },
          options: [
            { id: 'a', text: '`"b"`' },
            { id: 'b', text: '`"c"`' },
            { id: 'c', text: '`undefined`' },
            { id: 'd', text: '`["b", "c"]`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Bail-хук останавливается на первом подписчике, вернувшем не-`undefined`. `A` вернул `undefined`, поэтому цепочка дошла до `B`, а `C` не вызывается.',
            en: 'A bail hook stops at the first tap that returns non-`undefined`. `A` returned `undefined`, so the chain reached `B`, and `C` is never called.',
          },
          difficulty: 1,
        },
        {
          id: 'waterfall-hook',
          kind: 'single',
          prompt: {
            ru: 'Что вернёт `hook.call(1)`?\n\n```js\nconst hook = new SyncWaterfallHook(["value"]);\nhook.tap("double", (v) => v * 2);\nhook.tap("inc", (v) => v + 1);\n```',
            en: 'What does `hook.call(1)` return?\n\n```js\nconst hook = new SyncWaterfallHook(["value"]);\nhook.tap("double", (v) => v * 2);\nhook.tap("inc", (v) => v + 1);\n```',
          },
          options: [
            { id: 'a', text: '`3`' },
            { id: 'b', text: '`4`' },
            { id: 'c', text: '`2`' },
            { id: 'd', text: '`undefined`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Waterfall передаёт результат каждого подписчика следующему: `1 * 2 = 2`, затем `2 + 1 = 3`.',
            en: 'A waterfall passes each tap\'s result to the next one: `1 * 2 = 2`, then `2 + 1 = 3`.',
          },
          difficulty: 1,
        },
        {
          id: 'tap-methods',
          kind: 'multiple',
          prompt: {
            ru: 'Какими методами можно подписаться на `AsyncSeriesHook`?',
            en: 'Which methods can tap an `AsyncSeriesHook`?',
          },
          options: [
            { id: 'a', text: '`tap`' },
            { id: 'b', text: '`tapAsync`' },
            { id: 'c', text: '`tapPromise`' },
            { id: 'd', text: '`callAsync`' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Асинхронный хук принимает синхронных подписчиков (`tap`), подписчиков с колбэком (`tapAsync`) и с Promise (`tapPromise`). `callAsync` — метод для владельца хука, он вызывает подписчиков, а не подписывается.',
            en: 'An async hook accepts sync taps (`tap`), callback taps (`tapAsync`) and promise taps (`tapPromise`). `callAsync` is for the hook owner: it calls the taps rather than tapping.',
          },
          difficulty: 2,
        },
        {
          id: 'stage-order',
          kind: 'single',
          prompt: {
            ru: 'Плагины подключены в порядке `[A, B]`. `A` подписывается с `{ name: "A", stage: 10 }`, `B` — просто `"B"`. Кто выполнится первым?',
            en: 'Plugins are registered as `[A, B]`. `A` taps with `{ name: "A", stage: 10 }`, `B` with just `"B"`. Which runs first?',
          },
          options: [
            { id: 'a', text: '`B`' },
            { id: 'b', text: '`A`' },
            { id: 'c', text: { ru: 'Порядок не определён', en: 'The order is undefined' } },
            { id: 'd', text: { ru: 'Оба одновременно', en: 'Both at once' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'У `B` stage по умолчанию `0`, меньший stage выполняется раньше. Порядок регистрации решает только при равных stage.',
            en: '`B` has the default stage `0`, and a lower stage runs earlier. Registration order decides only between equal stages.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'tiny-tapable',
          title: { ru: 'Маленький tapable', en: 'A tiny tapable' },
          description: {
            ru: 'Реализуйте три класса хуков.\n\n- `SyncHook`: `tap(nameOrOptions, fn)` и `call(...args)` — вызывает всех подписчиков по очереди, возвращает `undefined`.\n- `SyncBailHook`: то же, но `call` останавливается на первом подписчике, вернувшем не-`undefined`, и возвращает это значение.\n- `AsyncSeriesHook`: `tap(nameOrOptions, fn)`, `tapAsync(nameOrOptions, fn)` (последний аргумент `fn` — колбэк `(err) => void`), `tapPromise(nameOrOptions, fn)` и `promise(...args)` — вызывает подписчиков строго по очереди, дожидаясь каждого; возвращает Promise, который отклоняется первой ошибкой (и дальше подписчики не вызываются).\n\n`nameOrOptions` — строка или `{ name, stage = 0 }`. Подписчики упорядочены по `stage` по возрастанию, при равных — по порядку регистрации. Конструктор принимает массив имён аргументов (его можно игнорировать).',
            en: 'Implement three hook classes.\n\n- `SyncHook`: `tap(nameOrOptions, fn)` and `call(...args)`, which calls every tap in turn and returns `undefined`.\n- `SyncBailHook`: the same, but `call` stops at the first tap that returns non-`undefined` and returns that value.\n- `AsyncSeriesHook`: `tap(nameOrOptions, fn)`, `tapAsync(nameOrOptions, fn)` (the last argument of `fn` is a callback `(err) => void`), `tapPromise(nameOrOptions, fn)` and `promise(...args)`, which calls the taps strictly one after another, waiting for each; it returns a Promise that rejects with the first error (later taps are not called).\n\n`nameOrOptions` is a string or `{ name, stage = 0 }`. Taps are ordered by ascending `stage`, and by registration order for equal stages. The constructor takes an array of argument names (it may be ignored).',
          },
          difficulty: 3,
          language: 'javascript',
          starter: `class SyncHook {
  constructor(args = []) {}
  tap(options, fn) {}
  call(...args) {}
}

class SyncBailHook {
  constructor(args = []) {}
  tap(options, fn) {}
  call(...args) {}
}

class AsyncSeriesHook {
  constructor(args = []) {}
  tap(options, fn) {}
  tapAsync(options, fn) {}
  tapPromise(options, fn) {}
  promise(...args) {
    return Promise.resolve();
  }
}
`,
          solution: `class BaseHook {
  constructor(args = []) {
    this.args = args;
    this.taps = [];
  }
  insert(options, type, fn) {
    const tap = typeof options === 'string' ? { name: options, stage: 0 } : { stage: 0, ...options };
    tap.type = type;
    tap.fn = fn;
    let index = this.taps.length;
    while (index > 0 && this.taps[index - 1].stage > tap.stage) index--;
    this.taps.splice(index, 0, tap);
  }
  tap(options, fn) {
    this.insert(options, 'sync', fn);
  }
}

class SyncHook extends BaseHook {
  call(...args) {
    for (const tap of this.taps) tap.fn(...args);
  }
}

class SyncBailHook extends BaseHook {
  call(...args) {
    for (const tap of this.taps) {
      const result = tap.fn(...args);
      if (result !== undefined) return result;
    }
    return undefined;
  }
}

class AsyncSeriesHook extends BaseHook {
  tapAsync(options, fn) {
    this.insert(options, 'async', fn);
  }
  tapPromise(options, fn) {
    this.insert(options, 'promise', fn);
  }
  async promise(...args) {
    for (const tap of this.taps) {
      if (tap.type === 'sync') tap.fn(...args);
      else if (tap.type === 'promise') await tap.fn(...args);
      else await new Promise((resolve, reject) => tap.fn(...args, (error) => (error ? reject(error) : resolve())));
    }
  }
}
`,
          tests: `
test('SyncHook calls taps in order with arguments', () => {
  const hook = new SyncHook(['a', 'b']);
  const log = [];
  hook.tap('first', (a, b) => log.push('first:' + (a + b)));
  hook.tap('second', (a, b) => log.push('second:' + a * b));
  expect(hook.call(2, 3)).toBeUndefined();
  expect(log).toEqual(['first:5', 'second:6']);
});

test('stage orders taps, registration order breaks ties', () => {
  const hook = new SyncHook([]);
  const log = [];
  hook.tap({ name: 'late', stage: 10 }, () => log.push('late'));
  hook.tap('default-1', () => log.push('default-1'));
  hook.tap({ name: 'early', stage: -5 }, () => log.push('early'));
  hook.tap('default-2', () => log.push('default-2'));
  hook.call();
  expect(log).toEqual(['early', 'default-1', 'default-2', 'late']);
});

test('SyncBailHook stops at the first non-undefined result', () => {
  const hook = new SyncBailHook(['x']);
  const last = fn(() => 'never');
  hook.tap('skip', () => undefined);
  hook.tap('answer', (x) => x * 10);
  hook.tap('last', last);
  expect(hook.call(4)).toBe(40);
  expect(last).toHaveBeenCalledTimes(0);
});

test('SyncBailHook treats false and 0 as answers', () => {
  const hook = new SyncBailHook([]);
  hook.tap('zero', () => 0);
  hook.tap('other', () => 1);
  expect(hook.call()).toBe(0);
});

test('SyncBailHook returns undefined when nobody answers', () => {
  const hook = new SyncBailHook([]);
  hook.tap('a', () => undefined);
  expect(hook.call()).toBeUndefined();
});

test('AsyncSeriesHook runs mixed taps strictly in series', async () => {
  const hook = new AsyncSeriesHook(['compilation']);
  const log = [];
  hook.tapPromise('slow', async (c) => { await sleep(20); log.push('slow:' + c); });
  hook.tapAsync('callback', (c, done) => { setTimeout(() => { log.push('callback:' + c); done(); }, 5); });
  hook.tap('sync', (c) => log.push('sync:' + c));
  await hook.promise('x');
  expect(log).toEqual(['slow:x', 'callback:x', 'sync:x']);
});

test('AsyncSeriesHook rejects with the first error and stops', async () => {
  const hook = new AsyncSeriesHook([]);
  const after = fn();
  hook.tapAsync('fails', (done) => done(new Error('boom')));
  hook.tap('after', after);
  let caught;
  try {
    await hook.promise();
  } catch (error) {
    caught = error;
  }
  expect(caught && caught.message).toBe('boom');
  expect(after).toHaveBeenCalledTimes(0);
});

test('AsyncSeriesHook respects stage', async () => {
  const hook = new AsyncSeriesHook([]);
  const log = [];
  hook.tapPromise({ name: 'b', stage: 1 }, async () => log.push('b'));
  hook.tapPromise('a', async () => log.push('a'));
  await hook.promise();
  expect(log).toEqual(['a', 'b']);
});
`,
          hints: [
            {
              ru: 'Общий базовый класс хранит подписчиков с `type` (`sync`, `async`, `promise`) и вставляет новый перед первым подписчиком с большим `stage`. `promise()` — это `async`-функция с `for…of` и `await`.',
              en: 'A shared base class stores taps with a `type` (`sync`, `async`, `promise`) and inserts a new one before the first tap with a greater `stage`. `promise()` is an `async` function with `for…of` and `await`.',
            },
          ],
        },
      ],
    },
    {
      id: 'compilation-lifecycle',
      title: { ru: 'Жизненный цикл компиляции', en: 'The compilation lifecycle' },
      summary: {
        ru: 'Compiler и Compilation, порядок хуков от run до done, processAssets и его стадии, дочерние компиляции.',
        en: 'Compiler and Compilation, the hook order from run to done, processAssets and its stages, child compilations.',
      },
      sources: [
        { title: 'webpack — Compiler Hooks', url: 'https://webpack.js.org/api/compiler-hooks/' },
        { title: 'webpack — Compilation Hooks', url: 'https://webpack.js.org/api/compilation-hooks/' },
        { title: 'webpack — Compilation Object', url: 'https://webpack.js.org/api/compilation-object/' },
        { title: 'Rspack — Compiler hooks', url: 'https://rspack.rs/api/plugin-api/compiler-hooks' },
      ],
      quiz: [
        {
          id: 'compiler-vs-compilation',
          kind: 'single',
          prompt: {
            ru: 'Что пересоздаётся при каждой пересборке в watch-режиме?',
            en: 'What is recreated on every rebuild in watch mode?',
          },
          options: [
            { id: 'a', text: '`Compilation`' },
            { id: 'b', text: '`Compiler`' },
            { id: 'c', text: { ru: 'Оба', en: 'Both' } },
            { id: 'd', text: { ru: 'Ни один', en: 'Neither' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`Compiler` живёт весь процесс и хранит опции, watcher и кэши. Каждая пересборка — новый `Compilation` с новым графом, чанками и ассетами.',
            en: '`Compiler` lives for the whole process and holds options, the watcher and caches. Every rebuild is a new `Compilation` with a new graph, chunks and assets.',
          },
          difficulty: 1,
        },
        {
          id: 'hook-order',
          kind: 'single',
          prompt: {
            ru: 'Какой порядок хуков компилятора верный?',
            en: 'Which compiler hook order is correct?',
          },
          options: [
            { id: 'a', text: '`run → compile → make → emit → done`' },
            { id: 'b', text: '`compile → run → emit → make → done`' },
            { id: 'c', text: '`run → make → compile → done → emit`' },
            { id: 'd', text: '`make → run → compile → emit → done`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`run` запускает сборку, `compile` создаёт параметры компиляции, `make` строит граф, затем идут seal, `emit` записывает ассеты, `done` сообщает статистику.',
            en: '`run` starts the build, `compile` creates the compilation params, `make` builds the graph, then seal happens, `emit` writes the assets and `done` reports stats.',
          },
          difficulty: 1,
        },
        {
          id: 'process-assets',
          kind: 'single',
          prompt: {
            ru: 'Плагин добавляет файл `manifest.json` со списком итоговых имён файлов. Где это правильно делать в webpack 5 и Rspack?',
            en: 'A plugin adds a `manifest.json` listing the final file names. Where is the right place in webpack 5 and Rspack?',
          },
          options: [
            { id: 'a', text: { ru: '`compilation.hooks.processAssets` со стадией `PROCESS_ASSETS_STAGE_SUMMARIZE` и `compilation.emitAsset`', en: '`compilation.hooks.processAssets` at stage `PROCESS_ASSETS_STAGE_SUMMARIZE` with `compilation.emitAsset`' } },
            { id: 'b', text: { ru: 'Записать файл в `compiler.hooks.done` через `fs.writeFileSync`', en: 'Write the file in `compiler.hooks.done` with `fs.writeFileSync`' } },
            { id: 'c', text: { ru: 'Мутировать `compilation.assets` в `emit`', en: 'Mutate `compilation.assets` in `emit`' } },
            { id: 'd', text: { ru: 'В `compiler.hooks.environment`', en: 'In `compiler.hooks.environment`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Стадия SUMMARIZE идёт после оптимизаций и хеширования ассетов, поэтому имена уже итоговые, а файл попадает в обычный поток ассетов (dev-сервер, статистика). Мутация в `emit` устарела, а прямая запись на диск обходит dev-сервер с файлами в памяти.',
            en: 'The SUMMARIZE stage runs after optimizations and asset hashing, so the names are final, and the file joins the normal asset flow (dev server, stats). Mutating in `emit` is deprecated, and writing to disk directly bypasses an in-memory dev server.',
          },
          difficulty: 2,
        },
        {
          id: 'this-compilation',
          kind: 'single',
          prompt: {
            ru: 'Чем `compiler.hooks.thisCompilation` отличается от `compiler.hooks.compilation`?',
            en: 'How does `compiler.hooks.thisCompilation` differ from `compiler.hooks.compilation`?',
          },
          options: [
            { id: 'a', text: { ru: '`thisCompilation` не вызывается для дочерних компиляций', en: '`thisCompilation` is not called for child compilations' } },
            { id: 'b', text: { ru: '`thisCompilation` вызывается после `done`', en: '`thisCompilation` is called after `done`' } },
            { id: 'c', text: { ru: '`compilation` вызывается только в продакшене', en: '`compilation` is called only in production' } },
            { id: 'd', text: { ru: 'Ничем, это алиасы', en: 'Nothing, they are aliases' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Дочерние компиляции (например, у `html-webpack-plugin`) тоже вызывают `compilation`. Чтобы обработать только главную сборку, подписываются на `thisCompilation`.',
            en: 'Child compilations (for example in `html-webpack-plugin`) also trigger `compilation`. To handle only the main build, tap `thisCompilation`.',
          },
          difficulty: 3,
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'loader-or-plugin',
      kind: 'multiple',
      prompt: {
        ru: 'Какие задачи требуют плагина, а не лоадера?',
        en: 'Which tasks need a plugin rather than a loader?',
      },
      options: [
        { id: 'a', text: { ru: 'Записать `manifest.json` со всеми итоговыми файлами', en: 'Write a `manifest.json` with all final files' } },
        { id: 'b', text: { ru: 'Уронить сборку, если entry-чанк больше 200 КБ', en: 'Fail the build when an entry chunk exceeds 200 KB' } },
        { id: 'c', text: { ru: 'Компилировать `.scss` в CSS', en: 'Compile `.scss` to CSS' } },
        { id: 'd', text: { ru: 'Удалить типы из `.ts`-файла', en: 'Strip types from a `.ts` file' } },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: 'Манифест и бюджет размера требуют знать все чанки и ассеты — это уровень компиляции, то есть плагин. Компиляция SCSS и удаление типов — преобразование одного файла, это работа лоадера.',
        en: 'A manifest and a size budget need all chunks and assets, which is compilation level, so a plugin. Compiling SCSS and stripping types transform one file, which is a loader\'s job.',
      },
      difficulty: 1,
    },
    {
      id: 'style-loader-phases',
      kind: 'single',
      prompt: {
        ru: 'Что делает `MiniCssExtractPlugin` (и `CssExtractRspackPlugin`), чего не может один лоадер?',
        en: 'What does `MiniCssExtractPlugin` (and `CssExtractRspackPlugin`) do that a loader alone cannot?',
      },
      options: [
        { id: 'a', text: { ru: 'Группирует CSS модулей по чанкам и записывает отдельные `.css`-ассеты; лоадер плагина только передаёт ему CSS каждого модуля', en: 'Groups module CSS by chunk and emits separate `.css` assets; the plugin\'s loader only hands it each module\'s CSS' } },
        { id: 'b', text: { ru: 'Компилирует Sass', en: 'Compiles Sass' } },
        { id: 'c', text: { ru: 'Вставляет `<style>` в браузере', en: 'Inserts `<style>` in the browser' } },
        { id: 'd', text: { ru: 'Проверяет синтаксис CSS', en: 'Validates CSS syntax' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Лоадер видит один модуль и не знает, в какой чанк тот попадёт. Чанки существуют только на этапе seal, поэтому сборкой `.css`-файлов занимается плагин. Вставка `<style>` в браузере — работа `style-loader`.',
        en: 'A loader sees one module and does not know which chunk it lands in. Chunks exist only in the seal phase, so a plugin assembles the `.css` files. Inserting `<style>` in the browser is `style-loader`\'s job.',
      },
      difficulty: 2,
    },
    {
      id: 'hooks-everywhere',
      kind: 'single',
      prompt: {
        ru: 'Почему один и тот же плагин часто работает и в webpack 5, и в Rspack без изменений?',
        en: 'Why does the same plugin often work in both webpack 5 and Rspack unchanged?',
      },
      options: [
        { id: 'a', text: { ru: 'Rspack предоставляет те же имена хуков, порядок жизненного цикла и `compiler.webpack` с совместимыми `Compilation` и `sources`', en: 'Rspack exposes the same hook names, lifecycle order and `compiler.webpack` with compatible `Compilation` and `sources`' } },
        { id: 'b', text: { ru: 'Rspack запускает внутри себя webpack', en: 'Rspack runs webpack internally' } },
        { id: 'c', text: { ru: 'Плагины компилируются в Rust', en: 'Plugins are compiled to Rust' } },
        { id: 'd', text: { ru: 'Rspack не поддерживает плагины', en: 'Rspack does not support plugins' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Ядро Rspack написано на Rust, но реализует API плагинов webpack: хуки, их порядок и объект `compiler.webpack`. Webpack внутри не запускается; плагины, завязанные на отсутствующие хуки, требуют встроенных аналогов.',
        en: 'Rspack\'s core is written in Rust but implements webpack\'s plugin API: hooks, their order and the `compiler.webpack` object. Webpack does not run inside it; plugins that rely on missing hooks need built-in alternatives.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'manifest-plugin',
      title: { ru: 'Плагин манифеста', en: 'Manifest plugin' },
      description: {
        ru: 'Напишите класс `ManifestPlugin` с конструктором `({ fileName = "manifest.json" } = {})` и методом `apply(compiler)`, используя API webpack/Rspack:\n\n1. Подпишитесь на `compiler.hooks.thisCompilation`.\n2. В нём подпишитесь на `compilation.hooks.processAssets` с `{ name: "ManifestPlugin", stage: compiler.webpack.Compilation.PROCESS_ASSETS_STAGE_SUMMARIZE }`.\n3. Для каждого чанка из `compilation.chunks` (`{ name, files: string[] }`) и каждого его файла, кроме `.map`, добавьте запись `"<имя чанка><расширение>": "<publicPath><файл>"`, где расширение — часть имени файла от последней точки (`.js`, `.css`), а `publicPath` — `compilation.outputOptions.publicPath`. Чанки без имени пропускайте.\n4. Выпустите ассет: `compilation.emitAsset(fileName, new compiler.webpack.sources.RawSource(json))`, где `json` — `JSON.stringify` объекта с ключами, отсортированными по алфавиту, с отступом 2.',
        en: 'Write a `ManifestPlugin` class with a constructor `({ fileName = "manifest.json" } = {})` and an `apply(compiler)` method using the webpack/Rspack API:\n\n1. Tap `compiler.hooks.thisCompilation`.\n2. Inside it, tap `compilation.hooks.processAssets` with `{ name: "ManifestPlugin", stage: compiler.webpack.Compilation.PROCESS_ASSETS_STAGE_SUMMARIZE }`.\n3. For every chunk in `compilation.chunks` (`{ name, files: string[] }`) and each of its files except `.map`, add an entry `"<chunk name><extension>": "<publicPath><file>"`, where the extension is the part of the file name from the last dot (`.js`, `.css`) and `publicPath` is `compilation.outputOptions.publicPath`. Skip chunks without a name.\n4. Emit the asset: `compilation.emitAsset(fileName, new compiler.webpack.sources.RawSource(json))` where `json` is `JSON.stringify` of an object with alphabetically sorted keys and an indent of 2.',
      },
      difficulty: 2,
      language: 'javascript',
      starter: `class ManifestPlugin {
  constructor({ fileName = 'manifest.json' } = {}) {
    this.fileName = fileName;
  }

  apply(compiler) {
    // your code
  }
}
`,
      solution: `class ManifestPlugin {
  constructor({ fileName = 'manifest.json' } = {}) {
    this.fileName = fileName;
  }

  apply(compiler) {
    const { Compilation, sources } = compiler.webpack;
    compiler.hooks.thisCompilation.tap('ManifestPlugin', (compilation) => {
      compilation.hooks.processAssets.tap(
        { name: 'ManifestPlugin', stage: Compilation.PROCESS_ASSETS_STAGE_SUMMARIZE },
        () => {
          const publicPath = compilation.outputOptions.publicPath;
          const entries = {};
          for (const chunk of compilation.chunks) {
            if (!chunk.name) continue;
            for (const file of chunk.files) {
              if (file.endsWith('.map')) continue;
              entries[chunk.name + file.slice(file.lastIndexOf('.'))] = publicPath + file;
            }
          }
          const sorted = Object.fromEntries(Object.keys(entries).sort().map((key) => [key, entries[key]]));
          compilation.emitAsset(this.fileName, new sources.RawSource(JSON.stringify(sorted, null, 2)));
        },
      );
    });
  }
}
`,
      tests: `
const makeHook = () => {
  const taps = [];
  return { taps, tap: (options, fn) => taps.push({ options, fn }), call: (...args) => taps.forEach((t) => t.fn(...args)) };
};

class RawSource {
  constructor(value) { this.value = value; }
  source() { return this.value; }
}

function build(plugin, chunks, publicPath = '/static/') {
  const compiler = {
    hooks: { thisCompilation: makeHook(), compilation: makeHook(), emit: makeHook() },
    webpack: { Compilation: { PROCESS_ASSETS_STAGE_SUMMARIZE: 1000 }, sources: { RawSource } },
  };
  const emitted = {};
  const compilation = {
    hooks: { processAssets: makeHook() },
    chunks,
    outputOptions: { publicPath },
    emitAsset: (name, source) => { emitted[name] = source.source(); },
  };
  plugin.apply(compiler);
  compiler.hooks.thisCompilation.call(compilation, {});
  compiler.hooks.compilation.call(compilation, {});
  compilation.hooks.processAssets.call({});
  return { compiler, compilation, emitted };
}

const chunks = [
  { name: 'main', files: ['main.1a2b.js', 'main.3c4d.css', 'main.1a2b.js.map'] },
  { name: 'admin', files: ['admin.9f9f.js'] },
  { name: null, files: ['481.aaaa.js'] },
];

test('taps processAssets at the SUMMARIZE stage', () => {
  const { compilation } = build(new ManifestPlugin(), chunks);
  expect(compilation.hooks.processAssets.taps).toHaveLength(1);
  expect(compilation.hooks.processAssets.taps[0].options).toEqual({ name: 'ManifestPlugin', stage: 1000 });
});

test('emits a sorted manifest without source maps and unnamed chunks', () => {
  const { emitted } = build(new ManifestPlugin(), chunks);
  expect(Object.keys(emitted)).toEqual(['manifest.json']);
  expect(JSON.parse(emitted['manifest.json'])).toEqual({
    'admin.js': '/static/admin.9f9f.js',
    'main.css': '/static/main.3c4d.css',
    'main.js': '/static/main.1a2b.js',
  });
  expect(Object.keys(JSON.parse(emitted['manifest.json']))).toEqual(['admin.js', 'main.css', 'main.js']);
});

test('uses a two-space indent', () => {
  const { emitted } = build(new ManifestPlugin(), [{ name: 'a', files: ['a.js'] }], '/');
  expect(emitted['manifest.json']).toBe(JSON.stringify({ 'a.js': '/a.js' }, null, 2));
});

test('custom file name and public path', () => {
  const { emitted } = build(new ManifestPlugin({ fileName: 'assets.json' }), [{ name: 'app', files: ['app.js'] }], 'https://cdn.example.com/');
  expect(JSON.parse(emitted['assets.json'])).toEqual({ 'app.js': 'https://cdn.example.com/app.js' });
});

`,
      hints: [
        {
          ru: 'Возьмите `Compilation` и `sources` из `compiler.webpack`, а не из импорта. Отсортированный объект удобно собрать через `Object.fromEntries(Object.keys(o).sort().map(…))`.',
          en: 'Take `Compilation` and `sources` from `compiler.webpack`, not from an import. A sorted object is easy to build with `Object.fromEntries(Object.keys(o).sort().map(…))`.',
        },
      ],
    },
  ],
};
