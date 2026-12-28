import type { SectionDef } from '../../../types';

export const devExperience: SectionDef = {
  id: 'dev-experience',
  title: { ru: 'Разработка: dev-сервер, HMR и source maps', en: 'Development: dev server, HMR and source maps' },
  summary: {
    ru: 'Как устроены dev-сервер и watch-режим, механика Hot Module Replacement и виды source maps.',
    en: 'How the dev server and watch mode work, the mechanics of Hot Module Replacement and the kinds of source maps.',
  },
  articles: [
    {
      id: 'dev-server',
      title: { ru: 'Dev-сервер', en: 'The dev server' },
      summary: {
        ru: 'Watch-режим, сборка в памяти, proxy, historyApiFallback, наблюдение за файлами и ускорение dev-сборки.',
        en: 'Watch mode, in-memory output, proxy, historyApiFallback, file watching and faster dev builds.',
      },
      sources: [
        { title: 'webpack — DevServer', url: 'https://webpack.js.org/configuration/dev-server/' },
        { title: 'webpack — Watch and WatchOptions', url: 'https://webpack.js.org/configuration/watch/' },
        { title: 'Rspack — Dev server', url: 'https://rspack.rs/guide/features/dev-server' },
        { title: 'Rspack — Lazy compilation', url: 'https://rspack.rs/guide/advanced/lazy-compilation' },
      ],
      quiz: [
        {
          id: 'in-memory',
          kind: 'single',
          prompt: {
            ru: 'Разработчик запустил dev-сервер и не находит собранных файлов в `dist/`. Почему?',
            en: 'A developer started the dev server and cannot find built files in `dist/`. Why?',
          },
          options: [
            { id: 'a', text: { ru: 'Dev-сервер отдаёт результат сборки из памяти и не пишет его на диск', en: 'The dev server serves the build output from memory and does not write it to disk' } },
            { id: 'b', text: { ru: 'Сборка упала', en: 'The build failed' } },
            { id: 'c', text: { ru: 'Файлы пишутся во временную папку ОС', en: 'Files are written to an OS temp folder' } },
            { id: 'd', text: { ru: 'Dev-сервер не собирает код', en: 'The dev server does not build code' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`webpack-dev-middleware` держит ассеты в памяти — это быстрее и не засоряет диск. Запись можно включить опцией `devMiddleware.writeToDisk`, если она действительно нужна.',
            en: '`webpack-dev-middleware` keeps assets in memory, which is faster and leaves the disk clean. Writing can be enabled with `devMiddleware.writeToDisk` when really needed.',
          },
          difficulty: 1,
        },
        {
          id: 'history-fallback',
          kind: 'single',
          prompt: {
            ru: 'SPA с клиентским роутером: обновление страницы на `/settings/profile` даёт 404 в dev-сервере. Что включить?',
            en: 'An SPA with a client-side router: refreshing `/settings/profile` gives 404 in the dev server. What should be enabled?',
          },
          options: [
            { id: 'a', text: '`devServer.historyApiFallback`' },
            { id: 'b', text: '`devServer.hot`' },
            { id: 'c', text: '`output.publicPath: "auto"`' },
            { id: 'd', text: '`devServer.compress`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Файла `/settings/profile` не существует — маршрут знает только клиентский роутер. Fallback отдаёт `index.html` на такие запросы, и роутер рисует нужную страницу.',
            en: 'There is no `/settings/profile` file: only the client router knows the route. The fallback serves `index.html` for such requests, and the router renders the page.',
          },
          difficulty: 1,
        },
        {
          id: 'proxy-purpose',
          kind: 'single',
          prompt: {
            ru: 'Зачем в разработке `proxy: [{ context: ["/api"], target: "http://localhost:8080" }]`?',
            en: 'Why use `proxy: [{ context: ["/api"], target: "http://localhost:8080" }]` in development?',
          },
          options: [
            { id: 'a', text: { ru: 'Браузер обращается к `/api` на том же origin, что и страница, поэтому не нужна настройка CORS', en: 'The browser calls `/api` on the same origin as the page, so no CORS setup is needed' } },
            { id: 'b', text: { ru: 'Чтобы ускорить сборку', en: 'To speed up the build' } },
            { id: 'c', text: { ru: 'Чтобы кэшировать ответы API', en: 'To cache API responses' } },
            { id: 'd', text: { ru: 'Чтобы включить HMR для API', en: 'To enable HMR for the API' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Dev-сервер пересылает запрос бэкенду сам, и для браузера это обычный запрос того же origin. Кэширования и ускорения сборки proxy не даёт.',
            en: 'The dev server forwards the request to the backend itself, and for the browser it is a same-origin request. The proxy neither caches nor speeds up builds.',
          },
          difficulty: 1,
        },
        {
          id: 'docker-watch',
          kind: 'single',
          prompt: {
            ru: 'Исходники смонтированы в Docker-контейнер, и dev-сервер внутри не замечает изменений. Что обычно помогает?',
            en: 'Sources are mounted into a Docker container, and the dev server inside does not notice changes. What usually helps?',
          },
          options: [
            { id: 'a', text: '`watchOptions.poll: 1000`' },
            { id: 'b', text: '`devServer.hot: false`' },
            { id: 'c', text: '`cache: false`' },
            { id: 'd', text: '`mode: "production"`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'События файловой системы через такие монтирования часто не доходят. Опрос (polling) периодически проверяет файлы сам — медленнее, но надёжно.',
            en: 'Filesystem events often do not cross such mounts. Polling checks the files periodically: slower, but reliable.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'route-dev-request',
          title: { ru: 'Маршрутизация запроса в dev-сервере', en: 'Routing a dev server request' },
          description: {
            ru: 'Напишите `routeDevRequest(request, files, options)`.\n\n- `request` — `{ method, url, accept }`; `url` может содержать query (`/main.js?v=1`).\n- `files` — массив путей в памяти (`["/index.html", "/main.js"]`).\n- `options` — `{ proxy = [], historyApiFallback = false, index = "/index.html" }`, `proxy` — массив `{ context: string[], target }`.\n\nПорядок (сравнивайте путь без query):\n\n1. Proxy: путь равен элементу `context` или начинается с `context + "/"` → `{ type: "proxy", url: target + исходный url }`.\n2. Файл в памяти → `{ type: "file", path }`.\n3. Fallback: если `historyApiFallback`, метод `GET`, `accept` содержит `text/html`, а последний сегмент пути без точки → `{ type: "file", path: index }`.\n4. Иначе `{ type: "not-found" }`.',
            en: 'Write `routeDevRequest(request, files, options)`.\n\n- `request` is `{ method, url, accept }`; `url` may contain a query (`/main.js?v=1`).\n- `files` is an array of in-memory paths (`["/index.html", "/main.js"]`).\n- `options` is `{ proxy = [], historyApiFallback = false, index = "/index.html" }`, where `proxy` is an array of `{ context: string[], target }`.\n\nOrder (compare the path without the query):\n\n1. Proxy: the path equals a `context` entry or starts with `context + "/"` → `{ type: "proxy", url: target + original url }`.\n2. An in-memory file → `{ type: "file", path }`.\n3. Fallback: if `historyApiFallback`, the method is `GET`, `accept` contains `text/html` and the last path segment has no dot → `{ type: "file", path: index }`.\n4. Otherwise `{ type: "not-found" }`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: `function routeDevRequest(request, files, options) {
  if (files.includes(request.url)) return { type: 'file', path: request.url };
  return { type: 'file', path: options.index || '/index.html' };
}
`,
          solution: `function routeDevRequest(request, files, options) {
  const { proxy = [], historyApiFallback = false, index = '/index.html' } = options;
  const path = request.url.split('?')[0];
  for (const rule of proxy) {
    if (rule.context.some((context) => path === context || path.startsWith(context + '/'))) {
      return { type: 'proxy', url: rule.target + request.url };
    }
  }
  if (files.includes(path)) return { type: 'file', path };
  const lastSegment = path.slice(path.lastIndexOf('/') + 1);
  const looksLikePage = request.method === 'GET' && request.accept.includes('text/html') && !lastSegment.includes('.');
  if (historyApiFallback && looksLikePage) return { type: 'file', path: index };
  return { type: 'not-found' };
}
`,
          tests: `
const files = ['/index.html', '/main.js', '/chunks/481.js'];
const options = {
  proxy: [{ context: ['/api', '/auth'], target: 'http://localhost:8080' }],
  historyApiFallback: true,
};
const page = (url) => ({ method: 'GET', url, accept: 'text/html,application/xhtml+xml' });
const script = (url) => ({ method: 'GET', url, accept: '*/*' });

test('proxy keeps the query', () => {
  expect(routeDevRequest(script('/api/users?page=2'), files, options)).toEqual({ type: 'proxy', url: 'http://localhost:8080/api/users?page=2' });
});

test('proxy context must match a whole segment', () => {
  expect(routeDevRequest(page('/apiary'), files, options)).toEqual({ type: 'file', path: '/index.html' });
  expect(routeDevRequest(script('/auth'), files, options)).toEqual({ type: 'proxy', url: 'http://localhost:8080/auth' });
});

test('in-memory files are served without the query', () => {
  expect(routeDevRequest(script('/main.js?v=3'), files, options)).toEqual({ type: 'file', path: '/main.js' });
});

test('client routes fall back to index.html', () => {
  expect(routeDevRequest(page('/settings/profile'), files, options)).toEqual({ type: 'file', path: '/index.html' });
});

test('a missing chunk is not swallowed by the fallback', () => {
  expect(routeDevRequest(script('/chunks/999.js'), files, options)).toEqual({ type: 'not-found' });
  expect(routeDevRequest(page('/chunks/999.js'), files, options)).toEqual({ type: 'not-found' });
});

test('POST never falls back', () => {
  expect(routeDevRequest({ method: 'POST', url: '/form', accept: 'text/html' }, files, options)).toEqual({ type: 'not-found' });
});

test('fallback disabled', () => {
  expect(routeDevRequest(page('/settings'), files, { historyApiFallback: false })).toEqual({ type: 'not-found' });
});

test('custom index', () => {
  expect(routeDevRequest(page('/admin/users'), ['/admin.html'], { historyApiFallback: true, index: '/admin.html' })).toEqual({ type: 'file', path: '/admin.html' });
});
`,
          hints: [
            {
              ru: 'Отрежьте query через `split("?")[0]`, но в URL для proxy подставляйте исходный `request.url`. «Похоже на страницу» = GET, `text/html` в `accept`, нет точки в последнем сегменте.',
              en: 'Strip the query with `split("?")[0]`, but use the original `request.url` in the proxy URL. "Looks like a page" = GET, `text/html` in `accept`, no dot in the last segment.',
            },
          ],
        },
      ],
    },
    {
      id: 'hmr',
      title: { ru: 'Hot Module Replacement', en: 'Hot Module Replacement' },
      summary: {
        ru: 'Файлы обновлений, API accept/dispose, всплытие обновления по графу, React Fast Refresh и утечки при HMR.',
        en: 'Update files, the accept/dispose API, bubbling through the graph, React Fast Refresh and HMR leaks.',
      },
      sources: [
        { title: 'webpack — Hot Module Replacement (concepts)', url: 'https://webpack.js.org/concepts/hot-module-replacement/' },
        { title: 'webpack — Hot Module Replacement API', url: 'https://webpack.js.org/api/hot-module-replacement/' },
        { title: 'Rspack — Hot module replacement', url: 'https://rspack.rs/api/runtime-api/hmr' },
        { title: 'Rspack — React Refresh', url: 'https://rspack.rs/guide/tech/react#fast-refresh' },
      ],
      quiz: [
        {
          id: 'who-decides',
          kind: 'single',
          prompt: {
            ru: 'Кто решает, можно ли заменить модуль горячо?',
            en: 'Who decides whether a module can be hot-replaced?',
          },
          options: [
            { id: 'a', text: { ru: 'Код приложения или плагин фреймворка через `accept`-обработчики', en: 'Application code or a framework plugin through `accept` handlers' } },
            { id: 'b', text: { ru: 'Браузер', en: 'The browser' } },
            { id: 'c', text: { ru: 'Dev-сервер по расширению файла', en: 'The dev server, by file extension' } },
            { id: 'd', text: { ru: 'Любой модуль заменяется автоматически', en: 'Any module is replaced automatically' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Рантайм умеет загрузить новый код, но только `accept` говорит, что модуль или его родитель знает, как применить замену. Без `accept` обновление всплывает до точки входа и страница перезагружается.',
            en: 'The runtime can load new code, but only `accept` says that the module or its parent knows how to apply the replacement. Without `accept` the update bubbles to the entry and the page reloads.',
          },
          difficulty: 1,
        },
        {
          id: 'bubbling-reload',
          kind: 'single',
          prompt: {
            ru: 'Граф: `index.js → app.js → utils.js`. Никто не вызывает `accept`. Изменился `utils.js`. Что произойдёт?',
            en: 'Graph: `index.js → app.js → utils.js`. Nobody calls `accept`. `utils.js` changed. What happens?',
          },
          options: [
            { id: 'a', text: { ru: 'Обновление всплывёт до `index.js`, не найдёт границы, и страница перезагрузится', en: 'The update bubbles up to `index.js`, finds no boundary, and the page reloads' } },
            { id: 'b', text: { ru: 'Заменится только `utils.js`', en: 'Only `utils.js` is replaced' } },
            { id: 'c', text: { ru: 'Ничего не произойдёт до ручного обновления', en: 'Nothing happens until a manual refresh' } },
            { id: 'd', text: { ru: 'Сборка упадёт', en: 'The build fails' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Если ни модуль, ни его импортирующие не принимают обновление, рантайм доходит до точки входа и откатывается к полной перезагрузке (при `liveReload`).',
            en: 'If neither the module nor its importers accept the update, the runtime reaches the entry and falls back to a full reload (with `liveReload`).',
          },
          difficulty: 1,
        },
        {
          id: 'dispose-leak',
          kind: 'single',
          prompt: {
            ru: 'Самопринимающий модуль делает `window.addEventListener("resize", onResize)`. После третьей правки `onResize` вызывается трижды. Как исправить?',
            en: 'A self-accepting module calls `window.addEventListener("resize", onResize)`. After the third edit `onResize` fires three times. How do you fix it?',
          },
          options: [
            { id: 'a', text: { ru: 'Добавить `dispose`, который снимает слушатель', en: 'Add a `dispose` handler that removes the listener' } },
            { id: 'b', text: { ru: 'Вызвать `decline()`', en: 'Call `decline()`' } },
            { id: 'c', text: { ru: 'Отключить HMR', en: 'Disable HMR' } },
            { id: 'd', text: { ru: 'Добавить `accept` второй раз', en: 'Add `accept` a second time' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Каждое выполнение новой версии модуля добавляет слушатель, а старые никто не снимает. `dispose` вызывается перед заменой и должен отменить побочные эффекты старой версии.',
            en: 'Every execution of the new module version adds a listener, and nobody removes the old ones. `dispose` runs before replacement and must undo the old version\'s side effects.',
          },
          difficulty: 2,
        },
        {
          id: 'fast-refresh-boundary',
          kind: 'single',
          prompt: {
            ru: 'Модуль экспортирует компонент `Header` и константу `HEADER_HEIGHT`. Почему правка в нём перезагружает страницу вместо Fast Refresh?',
            en: 'A module exports a `Header` component and a `HEADER_HEIGHT` constant. Why does editing it reload the page instead of Fast Refresh?',
          },
          options: [
            { id: 'a', text: { ru: 'Модуль экспортирует не только компоненты, поэтому не становится границей обновления', en: 'The module exports more than components, so it does not become an update boundary' } },
            { id: 'b', text: { ru: 'Fast Refresh работает только с классовыми компонентами', en: 'Fast Refresh works only with class components' } },
            { id: 'c', text: { ru: 'Константы запрещены в React', en: 'Constants are forbidden in React' } },
            { id: 'd', text: { ru: 'Нужно включить `mode: "production"`', en: 'You need `mode: "production"`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Импортирующие могли использовать константу вне React, и React не может безопасно применить её новое значение. Обновление всплывает выше; если никто не принимает, страница перезагружается.',
            en: 'Importers might use the constant outside React, and React cannot safely apply its new value. The update bubbles further; if nobody accepts it, the page reloads.',
          },
          difficulty: 2,
        },
        {
          id: 'update-files',
          kind: 'multiple',
          prompt: {
            ru: 'Что загружает HMR-рантайм после новой сборки?',
            en: 'What does the HMR runtime download after a new build?',
          },
          options: [
            { id: 'a', text: { ru: 'Манифест `*.hot-update.json` со списком обновлённых и удалённых чанков', en: 'A `*.hot-update.json` manifest listing updated and removed chunks' } },
            { id: 'b', text: { ru: 'Файлы `*.hot-update.js` с новыми функциями модулей', en: '`*.hot-update.js` files with new module functions' } },
            { id: 'c', text: { ru: 'Весь бандл заново', en: 'The whole bundle again' } },
            { id: 'd', text: { ru: 'Исходники `.tsx` для компиляции в браузере', en: 'The `.tsx` sources to compile in the browser' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Рантайм сначала узнаёт из манифеста, что изменилось, затем скачивает только обновлённые модули. Компилирует их сервер, а не браузер.',
            en: 'The runtime first learns from the manifest what changed, then downloads only the updated modules. The server compiles them, not the browser.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'plan-hot-update',
          title: { ru: 'Всплытие HMR-обновления', en: 'Bubbling a HMR update' },
          description: {
            ru: 'Напишите `planHotUpdate(graph, changed)`. `graph` — `{ [module]: { importers: string[], selfAccepts?: boolean, accepts?: string[] } }`, `changed` — массив изменённых модулей.\n\nОбойдите граф вверх очередью, начиная с `changed`, каждый модуль один раз:\n\n- посещённый модуль становится устаревшим;\n- если он `selfAccepts`, дальше не всплываем;\n- если у него нет импортирующих (точка входа) — обновление невозможно: верните `{ reload: true }`;\n- иначе для каждого импортирующего `P`: если `P.accepts` содержит модуль, запишите колбэк `"P:модуль"`; иначе добавьте `P` в очередь.\n\nВерните `{ reload: false, outdated, callbacks }` — оба массива отсортированы.',
            en: 'Write `planHotUpdate(graph, changed)`. `graph` is `{ [module]: { importers: string[], selfAccepts?: boolean, accepts?: string[] } }` and `changed` is an array of changed modules.\n\nWalk the graph upwards with a queue starting from `changed`, each module once:\n\n- a visited module becomes outdated;\n- if it `selfAccepts`, stop bubbling there;\n- if it has no importers (an entry), the update is impossible: return `{ reload: true }`;\n- otherwise, for each importer `P`: if `P.accepts` contains the module, record the callback `"P:module"`; otherwise enqueue `P`.\n\nReturn `{ reload: false, outdated, callbacks }` with both arrays sorted.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: `function planHotUpdate(graph, changed) {
  return { reload: false, outdated: [...changed].sort(), callbacks: [] };
}
`,
          solution: `function planHotUpdate(graph, changed) {
  const outdated = new Set();
  const callbacks = new Set();
  const queue = [...changed];
  while (queue.length > 0) {
    const id = queue.shift();
    if (outdated.has(id)) continue;
    outdated.add(id);
    const mod = graph[id];
    if (mod.selfAccepts) continue;
    if (mod.importers.length === 0) return { reload: true };
    for (const parent of mod.importers) {
      if ((graph[parent].accepts || []).includes(id)) callbacks.add(parent + ':' + id);
      else queue.push(parent);
    }
  }
  return { reload: false, outdated: [...outdated].sort(), callbacks: [...callbacks].sort() };
}
`,
          tests: `
test('a self-accepting module is its own boundary', () => {
  const graph = {
    index: { importers: [] },
    app: { importers: ['index'] },
    button: { importers: ['app'], selfAccepts: true },
  };
  expect(planHotUpdate(graph, ['button'])).toEqual({ reload: false, outdated: ['button'], callbacks: [] });
});

test('bubbles up to a parent that accepts', () => {
  const graph = {
    index: { importers: [] },
    app: { importers: ['index'], accepts: ['view'] },
    view: { importers: ['app'] },
    format: { importers: ['view'] },
  };
  expect(planHotUpdate(graph, ['format'])).toEqual({ reload: false, outdated: ['format', 'view'], callbacks: ['app:view'] });
});

test('reaching an entry means a full reload', () => {
  const graph = { index: { importers: [] }, app: { importers: ['index'] }, utils: { importers: ['app'] } };
  expect(planHotUpdate(graph, ['utils'])).toEqual({ reload: true });
});

test('every importer path must end at a boundary', () => {
  const graph = {
    index: { importers: [] },
    page: { importers: ['index'], selfAccepts: true },
    sidebar: { importers: ['index'] },
    theme: { importers: ['page', 'sidebar'] },
  };
  expect(planHotUpdate(graph, ['theme'])).toEqual({ reload: true });
});

test('several changed modules share the walk', () => {
  const graph = {
    index: { importers: [] },
    a: { importers: ['index'], selfAccepts: true },
    b: { importers: ['a'] },
    c: { importers: ['a', 'b'] },
  };
  expect(planHotUpdate(graph, ['c', 'b'])).toEqual({ reload: false, outdated: ['a', 'b', 'c'], callbacks: [] });
});

test('the entry itself may self-accept', () => {
  const graph = { index: { importers: [], selfAccepts: true } };
  expect(planHotUpdate(graph, ['index'])).toEqual({ reload: false, outdated: ['index'], callbacks: [] });
});
`,
          hints: [
            {
              ru: 'Проверка `selfAccepts` идёт раньше проверки «нет импортирующих»: самопринимающая точка входа обновляется без перезагрузки.',
              en: 'Check `selfAccepts` before "no importers": a self-accepting entry updates without a reload.',
            },
          ],
        },
      ],
    },
    {
      id: 'source-maps',
      title: { ru: 'Source maps', en: 'Source maps' },
      summary: {
        ru: 'Формат v3 и кодирование mappings в Base64 VLQ, значения devtool, выбор для разработки и продакшена.',
        en: 'The v3 format and Base64 VLQ mappings, devtool values, choices for development and production.',
      },
      sources: [
        { title: 'webpack — Devtool', url: 'https://webpack.js.org/configuration/devtool/' },
        { title: 'Rspack — Devtool', url: 'https://rspack.rs/config/devtool' },
        { title: 'Source Map specification (ECMA-426)', url: 'https://tc39.es/ecma426/' },
      ],
      quiz: [
        {
          id: 'cheap-meaning',
          kind: 'single',
          prompt: {
            ru: 'Что означает `cheap` в `devtool: "cheap-module-source-map"`?',
            en: 'What does `cheap` mean in `devtool: "cheap-module-source-map"`?',
          },
          options: [
            { id: 'a', text: { ru: 'Сопоставляются только строки, без колонок', en: 'Only lines are mapped, not columns' } },
            { id: 'b', text: { ru: 'Карта не содержит исходников', en: 'The map contains no sources' } },
            { id: 'c', text: { ru: 'Карта встраивается в бандл', en: 'The map is embedded in the bundle' } },
            { id: 'd', text: { ru: 'Карта не создаётся в production', en: 'No map is created in production' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Без колонок карта меньше и строится быстрее, а для отладки обычно достаточно строки. Отсутствие исходников — это `nosources`, встраивание — `inline`.',
            en: 'Without columns the map is smaller and faster to build, and the line is usually enough for debugging. No sources is `nosources`; embedding is `inline`.',
          },
          difficulty: 1,
        },
        {
          id: 'module-meaning',
          kind: 'single',
          prompt: {
            ru: 'Что даёт `module` в `cheap-module-source-map` по сравнению с `cheap-source-map`?',
            en: 'What does `module` in `cheap-module-source-map` add compared to `cheap-source-map`?',
          },
          options: [
            { id: 'a', text: { ru: 'Сопоставление проходит через карты лоадеров до исходника (TypeScript, JSX), а не до вывода лоадеров', en: 'Mappings go through loader maps back to the original source (TypeScript, JSX), not to loader output' } },
            { id: 'b', text: { ru: 'Отдельный файл карты на каждый модуль', en: 'A separate map file per module' } },
            { id: 'c', text: { ru: 'Поддержку ES-модулей', en: 'ES module support' } },
            { id: 'd', text: { ru: 'Сжатие карты', en: 'Map compression' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Без `module` DevTools покажет код после лоадеров — например, JavaScript, полученный из TypeScript. С `module` бандлер объединяет карты лоадеров и показывает исходный `.tsx`.',
            en: 'Without `module` DevTools shows code after loaders, for example the JavaScript produced from TypeScript. With `module` the bundler combines loader maps and shows the original `.tsx`.',
          },
          difficulty: 2,
        },
        {
          id: 'production-hidden',
          kind: 'single',
          prompt: {
            ru: 'Команда хочет читаемые стеки ошибок в Sentry, но не хочет, чтобы пользователи могли скачать исходники. Какой `devtool` выбрать?',
            en: 'The team wants readable stack traces in Sentry but does not want users to download the sources. Which `devtool`?',
          },
          options: [
            { id: 'a', text: { ru: '`hidden-source-map` и загрузка карт в Sentry при выкладке', en: '`hidden-source-map` and uploading the maps to Sentry on deploy' } },
            { id: 'b', text: '`inline-source-map`' },
            { id: 'c', text: '`eval`' },
            { id: 'd', text: '`false`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`hidden-` создаёт карты, но не оставляет в бандле ссылки на них. Карты загружаются в трекер и не выкладываются публично. `inline` раскрыл бы исходники всем, `false` лишил бы трекер карт.',
            en: '`hidden-` produces maps but leaves no reference in the bundle. The maps go to the tracker and are not deployed publicly. `inline` would expose sources to everyone; `false` would leave the tracker without maps.',
          },
          difficulty: 2,
        },
        {
          id: 'mappings-format',
          kind: 'multiple',
          prompt: {
            ru: 'Что верно про поле `mappings`?',
            en: 'What is true about the `mappings` field?',
          },
          options: [
            { id: 'a', text: { ru: '`;` разделяет строки сгенерированного файла, `,` — сегменты внутри строки', en: '`;` separates lines of the generated file, `,` separates segments within a line' } },
            { id: 'b', text: { ru: 'Значения хранятся как разности с предыдущими и кодируются Base64 VLQ', en: 'Values are stored as deltas from previous ones and encoded as Base64 VLQ' } },
            { id: 'c', text: { ru: 'Колонка сгенерированного файла сбрасывается в начале каждой строки', en: 'The generated column resets at the start of every line' } },
            { id: 'd', text: { ru: 'Каждый сегмент хранит абсолютные номера строк в JSON-массиве', en: 'Every segment stores absolute line numbers in a JSON array' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Разности и VLQ делают карту компактной: соседние позиции отличаются на маленькие числа, которые кодируются одним-двумя символами. Абсолютных значений в JSON-массивах формат не использует.',
            en: 'Deltas and VLQ keep the map compact: neighbouring positions differ by small numbers encoded in one or two characters. The format does not use absolute values in JSON arrays.',
          },
          difficulty: 2,
        },
        {
          id: 'dev-default',
          kind: 'single',
          prompt: {
            ru: 'Какое значение `devtool` использует Rspack 2 по умолчанию в режиме development?',
            en: 'Which `devtool` does Rspack 2 use by default in development mode?',
          },
          options: [
            { id: 'a', text: '`cheap-module-source-map`' },
            { id: 'b', text: '`eval`' },
            { id: 'c', text: '`source-map`' },
            { id: 'd', text: '`false`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Rspack 2 сменил значение по умолчанию для development на `cheap-module-source-map`. У webpack 5 в development по умолчанию `eval`.',
            en: 'Rspack 2 changed the development default to `cheap-module-source-map`. Webpack 5 defaults to `eval` in development.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'decode-mappings',
          title: { ru: 'Декодирование mappings', en: 'Decoding mappings' },
          description: {
            ru: 'Напишите две функции.\n\n`decodeVlq(text)` — декодирует строку Base64 VLQ в массив чисел. Алфавит: `A–Z`, `a–z`, `0–9`, `+`, `/` (значения 0–63). В каждом символе бит `32` — продолжение, младшие 5 бит — часть числа (первый символ даёт младшие биты). У собранного числа младший бит — знак (1 = отрицательное), остальные — модуль.\n\n`decodeMappings(mappings)` — декодирует поле `mappings` в массив строк, где строка — массив сегментов с **абсолютными** значениями `[генКолонка, индексИсточника, строка, колонка]` или с пятым полем `индексИмени`. Строки разделены `;`, сегменты — `,`, пустые сегменты пропускаются. Генерируемая колонка сбрасывается в 0 в начале каждой строки, остальные поля накапливаются через весь файл.',
            en: 'Write two functions.\n\n`decodeVlq(text)` decodes a Base64 VLQ string into an array of numbers. The alphabet is `A–Z`, `a–z`, `0–9`, `+`, `/` (values 0–63). In each character bit `32` is the continuation flag and the low 5 bits are part of the number (the first character gives the lowest bits). In the assembled number the lowest bit is the sign (1 = negative) and the rest is the magnitude.\n\n`decodeMappings(mappings)` decodes a `mappings` field into an array of lines, where a line is an array of segments with **absolute** values `[generatedColumn, sourceIndex, line, column]` or with a fifth `nameIndex`. Lines are separated by `;`, segments by `,`, and empty segments are skipped. The generated column resets to 0 at the start of every line; the other fields accumulate across the whole file.',
          },
          difficulty: 3,
          language: 'javascript',
          starter: `function decodeVlq(text) {
  return [];
}

function decodeMappings(mappings) {
  return mappings.split(';').map(() => []);
}
`,
          solution: `const BASE64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function decodeVlq(text) {
  const values = [];
  let value = 0;
  let shift = 0;
  for (const char of text) {
    const digit = BASE64.indexOf(char);
    if (digit === -1) throw new Error('Invalid Base64 character: ' + char);
    value += (digit & 31) << shift;
    if (digit & 32) {
      shift += 5;
      continue;
    }
    values.push(value & 1 ? -(value >>> 1) : value >>> 1);
    value = 0;
    shift = 0;
  }
  return values;
}

function decodeMappings(mappings) {
  const state = [0, 0, 0, 0];
  return mappings.split(';').map((line) => {
    let column = 0;
    return line
      .split(',')
      .filter((segment) => segment.length > 0)
      .map((segment) => {
        const fields = decodeVlq(segment);
        column += fields[0];
        const result = [column];
        for (let i = 1; i < fields.length; i++) {
          state[i - 1] += fields[i];
          result.push(state[i - 1]);
        }
        return result;
      });
  });
}
`,
          tests: `
test('single characters', () => {
  expect(decodeVlq('A')).toEqual([0]);
  expect(decodeVlq('C')).toEqual([1]);
  expect(decodeVlq('D')).toEqual([-1]);
  expect(decodeVlq('E')).toEqual([2]);
  expect(decodeVlq('F')).toEqual([-2]);
});

test('several values in a row', () => {
  expect(decodeVlq('AACA')).toEqual([0, 0, 1, 0]);
});

test('continuation characters', () => {
  expect(decodeVlq('gB')).toEqual([16]);
  expect(decodeVlq('hB')).toEqual([-16]);
  expect(decodeVlq('2H')).toEqual([123]);
  expect(decodeVlq('AAgBC')).toEqual([0, 0, 16, 1]);
});

test('mappings: deltas become absolute values', () => {
  expect(decodeMappings('AAAA,SAASA;AACT,GAAG')).toEqual([
    [[0, 0, 0, 0], [9, 0, 0, 9, 0]],
    [[0, 0, 1, 0], [3, 0, 1, 3]],
  ]);
});

test('empty lines are kept', () => {
  expect(decodeMappings('AAAA;;AACA')).toEqual([[[0, 0, 0, 0]], [], [[0, 0, 1, 0]]]);
});

test('source and name indexes accumulate across lines', () => {
  expect(decodeMappings('AAAAA;ACAAC')).toEqual([[[0, 0, 0, 0, 0]], [[0, 1, 0, 0, 1]]]);
});
`,
          hints: [
            {
              ru: 'Накапливайте `value += (digit & 31) << shift`, пока установлен бит 32. Затем знак — `value & 1`, модуль — `value >>> 1`. В `decodeMappings` держите один массив состояния для полей 2–5 на весь файл и отдельную колонку на строку.',
              en: 'Accumulate `value += (digit & 31) << shift` while bit 32 is set. Then the sign is `value & 1` and the magnitude is `value >>> 1`. In `decodeMappings` keep one state array for fields 2–5 for the whole file and a separate column per line.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'eval-and-hmr',
      kind: 'single',
      prompt: {
        ru: 'Почему `eval`-варианты `devtool` популярны в разработке с HMR?',
        en: 'Why are the `eval` variants of `devtool` popular in development with HMR?',
      },
      options: [
        { id: 'a', text: { ru: 'Каждый модуль несёт свою карту в `eval`, поэтому пересборка обновляет карту только изменённого модуля', en: 'Every module carries its own map inside `eval`, so a rebuild regenerates the map of the changed module only' } },
        { id: 'b', text: { ru: '`eval` нужен, чтобы HMR вообще работал', en: '`eval` is required for HMR to work at all' } },
        { id: 'c', text: { ru: '`eval` делает код безопаснее', en: '`eval` makes the code safer' } },
        { id: 'd', text: { ru: '`eval` уменьшает размер бандла', en: '`eval` reduces bundle size' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Карты по модулям не нужно склеивать в одну большую, поэтому быстрые пересборки и HMR остаются быстрыми. HMR работает и без `eval`, а размер бандла `eval` увеличивает.',
        en: 'Per-module maps need not be merged into one big map, so rebuilds and HMR stay fast. HMR works without `eval` too, and `eval` increases bundle size.',
      },
      difficulty: 2,
    },
    {
      id: 'overlay-vs-reload',
      kind: 'single',
      prompt: {
        ru: 'Разработчик сохранил файл с синтаксической ошибкой при включённых HMR и overlay. Что он увидит?',
        en: 'A developer saved a file with a syntax error, with HMR and the overlay enabled. What do they see?',
      },
      options: [
        { id: 'a', text: { ru: 'Оверлей с ошибкой компиляции; страница и её состояние не тронуты, пока ошибку не исправят', en: 'An overlay with the compile error; the page and its state are untouched until the error is fixed' } },
        { id: 'b', text: { ru: 'Полную перезагрузку с белым экраном', en: 'A full reload with a blank screen' } },
        { id: 'c', text: { ru: 'Остановку dev-сервера', en: 'The dev server stops' } },
        { id: 'd', text: { ru: 'Ничего', en: 'Nothing' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Сборка с ошибкой не выпускает горячее обновление; dev-сервер сообщает об ошибке клиенту, а тот показывает оверлей. После исправления придёт обычное обновление.',
        en: 'A failed build emits no hot update; the dev server reports the error to the client, which shows the overlay. After the fix a normal update arrives.',
      },
      difficulty: 2,
    },
    {
      id: 'dev-vs-prod-config',
      kind: 'multiple',
      prompt: {
        ru: 'Какие настройки уместны в development, но не в production?',
        en: 'Which settings fit development but not production?',
      },
      options: [
        { id: 'a', text: '`devServer.hot: true`' },
        { id: 'b', text: '`devtool: "eval-cheap-module-source-map"`' },
        { id: 'c', text: '`lazyCompilation`' },
        { id: 'd', text: '`optimization.moduleIds: "deterministic"`' },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'HMR, `eval`-карты и ленивая компиляция ускоряют цикл разработки. Детерминированные id нужны для стабильного долгосрочного кэширования в production.',
        en: 'HMR, `eval` maps and lazy compilation speed up the dev loop. Deterministic ids serve stable long-term caching in production.',
      },
      difficulty: 1,
    },
  ],
  tasks: [
    {
      id: 'hot-update-manifest',
      title: { ru: 'Манифест горячего обновления', en: 'Hot update manifest' },
      description: {
        ru: 'Напишите `createHotUpdateManifest(oldChunks, newChunks)`. Оба аргумента — `{ [chunkId]: { [moduleId]: contentHash } }` до и после пересборки.\n\nВерните `{ c, r, m, updates }`:\n\n- `c` — чанки, которые есть в обеих сборках и в которых хотя бы один модуль изменил хеш или появился;\n- `r` — чанки, которых больше нет;\n- `m` — модули, которых больше нет ни в одном чанке;\n- `updates` — `{ [chunkId]: moduleId[] }` для чанков из `c`: изменённые и новые модули.\n\nВсе массивы отсортированы.',
        en: 'Write `createHotUpdateManifest(oldChunks, newChunks)`. Both arguments are `{ [chunkId]: { [moduleId]: contentHash } }` before and after a rebuild.\n\nReturn `{ c, r, m, updates }`:\n\n- `c` — chunks present in both builds where at least one module changed its hash or appeared;\n- `r` — chunks that no longer exist;\n- `m` — modules that are no longer in any chunk;\n- `updates` — `{ [chunkId]: moduleId[] }` for the chunks in `c`: changed and new modules.\n\nAll arrays are sorted.',
      },
      difficulty: 2,
      language: 'javascript',
      starter: `function createHotUpdateManifest(oldChunks, newChunks) {
  return { c: Object.keys(newChunks).sort(), r: [], m: [], updates: {} };
}
`,
      solution: `function createHotUpdateManifest(oldChunks, newChunks) {
  const c = [];
  const updates = {};
  for (const [chunk, modules] of Object.entries(newChunks)) {
    const before = oldChunks[chunk];
    if (!before) continue;
    const changed = Object.keys(modules).filter((id) => before[id] !== modules[id]).sort();
    if (changed.length > 0) {
      c.push(chunk);
      updates[chunk] = changed;
    }
  }
  const r = Object.keys(oldChunks).filter((chunk) => !(chunk in newChunks));
  const alive = new Set(Object.values(newChunks).flatMap((modules) => Object.keys(modules)));
  const m = [...new Set(Object.values(oldChunks).flatMap((modules) => Object.keys(modules)))].filter((id) => !alive.has(id));
  return { c: c.sort(), r: r.sort(), m: m.sort(), updates };
}
`,
      tests: `
const oldChunks = {
  main: { index: 'h1', app: 'h2', header: 'h3' },
  settings: { settings: 'h4', form: 'h5' },
  legacy: { old: 'h6' },
};

test('changed module marks its chunk', () => {
  const newChunks = { ...oldChunks, main: { index: 'h1', app: 'h2-new', header: 'h3' } };
  expect(createHotUpdateManifest(oldChunks, newChunks)).toEqual({ c: ['main'], r: [], m: [], updates: { main: ['app'] } });
});

test('new modules count as updates', () => {
  const newChunks = { ...oldChunks, settings: { settings: 'h4', form: 'h5', toggle: 'h7' } };
  expect(createHotUpdateManifest(oldChunks, newChunks).updates).toEqual({ settings: ['toggle'] });
});

test('removed chunks and modules', () => {
  const newChunks = { main: { index: 'h1', app: 'h2' }, settings: oldChunks.settings };
  expect(createHotUpdateManifest(oldChunks, newChunks)).toEqual({ c: [], r: ['legacy'], m: ['header', 'old'], updates: {} });
});

test('a module moved to another chunk is not removed', () => {
  const newChunks = { main: { index: 'h1', app: 'h2' }, settings: { settings: 'h4', form: 'h5', header: 'h3' }, legacy: { old: 'h6' } };
  const result = createHotUpdateManifest(oldChunks, newChunks);
  expect(result.m).toEqual([]);
  expect(result.c).toEqual(['settings']);
});

test('brand new chunks are not hot-updated', () => {
  const newChunks = { ...oldChunks, admin: { admin: 'h9' } };
  expect(createHotUpdateManifest(oldChunks, newChunks)).toEqual({ c: [], r: [], m: [], updates: {} });
});
`,
      hints: [
        {
          ru: 'Для `m` соберите `Set` всех модулей новой сборки и отфильтруйте по нему модули старой. Новые чанки пропускайте: их загрузят обычным путём, когда понадобятся.',
          en: 'For `m`, build a `Set` of every module of the new build and filter the old modules against it. Skip new chunks: they load the normal way when needed.',
        },
      ],
    },
  ],
};
