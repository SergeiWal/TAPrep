import type { TopicDef } from '../../types';
import { renderingStrategies } from './rendering-strategies/section';
import { serverComponents } from './server-components/section';
import { appRouter } from './app-router/section';
import { dataCaching } from './data-caching/section';
import { mutationsRuntime } from './mutations-runtime/section';
import { production } from './production/section';

export const ssrNextjs: TopicDef = {
  id: 'ssr-nextjs',
  title: { ru: 'SSR и Next.js', en: 'SSR & Next.js' },
  summary: {
    ru: 'Стратегии рендеринга, гидрация, стриминг, React Server Components, App Router, кэширование в Next.js.',
    en: 'Rendering strategies, hydration, streaming, React Server Components, App Router, caching in Next.js.',
  },
  badge: 'Nx',
  hue: 0,
  sections: [renderingStrategies, serverComponents, appRouter, dataCaching, mutationsRuntime, production],
  quiz: [
    {
      id: 'server-date-hydration',
      kind: 'single',
      prompt: {
        ru: 'Server Component (без `use cache`) рендерит `new Date().toLocaleTimeString()` внутри `<Suspense>`. Будет ли hydration mismatch?',
        en: 'A Server Component (without `use cache`) renders `new Date().toLocaleTimeString()` inside `<Suspense>`. Is there a hydration mismatch?',
      },
      options: [
        { id: 'a', text: { ru: 'Да: время на сервере и клиенте разное', en: 'Yes: the time differs between server and client' } },
        { id: 'b', text: { ru: 'Нет: Server Component не выполняется в браузере, его результат приходит готовым в RSC payload', en: 'No: a Server Component does not run in the browser; its output arrives ready in the RSC payload' } },
        { id: 'c', text: { ru: 'Только в Safari', en: 'Only in Safari' } },
        { id: 'd', text: { ru: 'Только при клиентской навигации', en: 'Only on client-side navigation' } },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Гидрация сравнивает серверный HTML с клиентским рендером Client Components. Server Component в браузере не рендерится, поэтому расходиться нечему. Тот же код в Client Component дал бы расхождение. С Cache Components такой вызов требует `connection()`/`io()` или `use cache`.',
        en: 'Hydration compares server HTML with the client render of Client Components. A Server Component does not render in the browser, so there is nothing to disagree. The same code in a Client Component would mismatch. With Cache Components such a call needs `connection()`/`io()` or `use cache`.',
      },
      difficulty: 3,
    },
    {
      id: 'runs-in-browser',
      kind: 'multiple',
      prompt: { ru: 'Чей код выполняется в браузере?', en: 'Whose code runs in the browser?' },
      options: [
        { id: 'a', text: { ru: 'Модули с `\'use client\'` и всё, что они импортируют', en: 'Modules with `\'use client\'` and everything they import' } },
        { id: 'b', text: { ru: 'Тело Server Action', en: 'The body of a Server Action' } },
        { id: 'c', text: '`proxy.ts`' },
        { id: 'd', text: { ru: 'Обработчики событий Client Components', en: 'Event handlers of Client Components' } },
      ],
      correct: ['a', 'd'],
      explanation: {
        ru: 'В браузер уходит только клиентский граф модулей. Server Action на клиенте — лишь ссылка, а тело выполняется на сервере; Proxy работает на сервере до маршрутизации.',
        en: 'Only the client module graph ships to the browser. A Server Action on the client is just a reference, and its body runs on the server; Proxy runs on the server before routing.',
      },
      difficulty: 1,
    },
    {
      id: 'next16-changes',
      kind: 'multiple',
      prompt: { ru: 'Какие утверждения о Next.js 16 верны?', en: 'Which statements about Next.js 16 are true?' },
      options: [
        { id: 'a', text: { ru: '`middleware.ts` переименован в `proxy.ts`', en: '`middleware.ts` is renamed to `proxy.ts`' } },
        { id: 'b', text: { ru: '`revalidateTag` ожидает второй аргумент — профиль', en: '`revalidateTag` expects a second argument, a profile' } },
        { id: 'c', text: { ru: 'Синхронный доступ к `params`, `cookies()` и `headers()` удалён', en: 'Synchronous access to `params`, `cookies()` and `headers()` is removed' } },
        { id: 'd', text: { ru: '`fetch` снова кэшируется по умолчанию, как в Next.js 14', en: '`fetch` is cached by default again, as in Next.js 14' } },
        { id: 'e', text: { ru: '`next build` по умолчанию использует Turbopack', en: '`next build` uses Turbopack by default' } },
      ],
      correct: ['a', 'b', 'c', 'e'],
      explanation: {
        ru: 'Переименование в Proxy, двухаргументный `revalidateTag`, асинхронные Request API и Turbopack по умолчанию — изменения Next.js 16. Неявного кэширования `fetch` нет: в предыдущей модели он не кэшируется с Next.js 15, а с Cache Components кэшируется только явно через `use cache`.',
        en: 'The Proxy rename, the two-argument `revalidateTag`, async Request APIs and Turbopack by default are Next.js 16 changes. There is no implicit `fetch` caching: in the previous model it is uncached since Next.js 15, and with Cache Components caching is explicit through `use cache`.',
      },
      difficulty: 2,
    },
    {
      id: 'auth-layers',
      kind: 'single',
      prompt: {
        ru: 'Где обязательно проверять право пользователя удалить заказ?',
        en: 'Where must the permission of a user to delete an order be checked?',
      },
      options: [
        { id: 'a', text: { ru: 'Только в Proxy по cookie', en: 'Only in Proxy, by cookie' } },
        { id: 'b', text: { ru: 'Только скрытием кнопки в Client Component', en: 'Only by hiding the button in a Client Component' } },
        { id: 'c', text: { ru: 'Внутри Server Action (или слоя доступа к данным, который она вызывает)', en: 'Inside the Server Action (or the data access layer it calls)' } },
        { id: 'd', text: { ru: 'В `layout.tsx` страницы заказов', en: 'In the `layout.tsx` of the orders page' } },
      ],
      correct: ['c'],
      explanation: {
        ru: 'Server Action — публичный эндпоинт, его можно вызвать в обход интерфейса, макета и даже Proxy. Скрытая кнопка и проверка в макете не защищают мутацию; Proxy полезен только как оптимистичный первый фильтр.',
        en: 'A Server Action is a public endpoint and can be called bypassing the UI, the layout and even Proxy. A hidden button and a layout check do not protect the mutation; Proxy is useful only as an optimistic first filter.',
      },
      difficulty: 2,
    },
    {
      id: 'needs-server',
      kind: 'multiple',
      prompt: {
        ru: 'Что требует работающего сервера Next.js и недоступно при статическом экспорте?',
        en: 'What requires a running Next.js server and is unavailable with a static export?',
      },
      options: [
        { id: 'a', text: { ru: 'Стриминг данных, зависящих от запроса', en: 'Streaming request-dependent data' } },
        { id: 'b', text: 'Server Actions' },
        { id: 'c', text: { ru: 'Ревалидация по тегам', en: 'Tag-based revalidation' } },
        { id: 'd', text: { ru: 'Гидрация Client Components', en: 'Hydration of Client Components' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Всё, что выполняется во время запроса или после деплоя, нуждается в сервере. Гидрация происходит в браузере и работает и при статическом экспорте.',
        en: 'Everything that runs at request time or after deploy needs a server. Hydration happens in the browser and works with a static export too.',
      },
      difficulty: 1,
    },
    {
      id: 'end-to-end',
      kind: 'single',
      prompt: {
        ru: 'Next.js 16 с Cache Components. Страница: статическая шапка, список товаров в `use cache` с `cacheTag(\'products\')`, корзина читает `cookies()` в `<Suspense>`. Администратор меняет цену через Server Action с `updateTag(\'products\')`. Что верно?',
        en: 'Next.js 16 with Cache Components. A page: a static header, a product list in `use cache` with `cacheTag(\'products\')`, and a cart that reads `cookies()` in `<Suspense>`. An admin changes a price through a Server Action with `updateTag(\'products\')`. What is true?',
      },
      options: [
        { id: 'a', text: { ru: 'Шапка, список и заглушка корзины — в статической оболочке; администратор сразу видит новую цену в ответе действия', en: 'The header, the list and the cart fallback are in the static shell; the admin sees the new price immediately in the action response' } },
        { id: 'b', text: { ru: 'Вся страница динамическая из-за `cookies()`', en: 'The whole page is dynamic because of `cookies()`' } },
        { id: 'c', text: { ru: 'Новая цена появится только после следующей сборки', en: 'The new price appears only after the next build' } },
        { id: 'd', text: { ru: 'Корзина попадёт в статическую оболочку с данными первого посетителя', en: 'The cart ends up in the static shell with the data of the first visitor' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Статика, кэшированные данные и заглушки Suspense образуют оболочку PPR, а корзина стримится на каждый запрос. `updateTag` в Server Action сразу сбрасывает и обновляет данные с тегом, поэтому автор изменения видит результат в том же ответе.',
        en: 'Static parts, cached data and Suspense fallbacks form the PPR shell, while the cart streams per request. `updateTag` in a Server Action expires and refreshes the tagged data at once, so the author of the change sees the result in the same response.',
      },
      difficulty: 3,
    },
  ],
  tasks: [
    {
      id: 'prerender-planner',
      title: { ru: 'Планировщик Partial Prerendering', en: 'A Partial Prerendering planner' },
      description: {
        ru: 'Смоделируйте, как Next.js 16 с Cache Components решает судьбу каждого компонента. Напишите `planPrerender(tree)`, который возвращает объект `{ [id]: \'shell\' | \'stream\' | \'error\' }`.\n\nУзел: `{ id, kind, children? }`, где `kind`:\n- `\'static\'` — синхронный или предсказуемый код;\n- `\'cached\'` — компонент с `use cache` (время жизни достаточно длинное);\n- `\'dynamic\'` — читает runtime API или некэшированные данные;\n- `\'suspense\'` — граница `<Suspense>`.\n\nПравила для узла (по порядку):\n1. Если предок получил `\'error\'` — `\'error\'`.\n2. `\'dynamic\'` внутри `\'cached\'`-предка — `\'error\'` (runtime-данные внутри `use cache`).\n3. Если предок — `\'dynamic\'` со статусом `\'stream\'`, узел рендерится при запросе — `\'stream\'`.\n4. `\'dynamic\'` — `\'stream\'`, если есть предок `\'suspense\'`, иначе `\'error\'` (блокирующий маршрут).\n5. Иначе — `\'shell\'`.',
        en: 'Model how Next.js 16 with Cache Components decides the fate of each component. Write `planPrerender(tree)` that returns an object `{ [id]: \'shell\' | \'stream\' | \'error\' }`.\n\nA node is `{ id, kind, children? }`, where `kind` is:\n- `\'static\'`: synchronous or predictable code;\n- `\'cached\'`: a component with `use cache` (with a long enough lifetime);\n- `\'dynamic\'`: reads a runtime API or uncached data;\n- `\'suspense\'`: a `<Suspense>` boundary.\n\nRules for a node (in order):\n1. If an ancestor got `\'error\'`, the node is `\'error\'`.\n2. A `\'dynamic\'` node under a `\'cached\'` ancestor is `\'error\'` (runtime data inside `use cache`).\n3. If an ancestor is a `\'dynamic\'` node with status `\'stream\'`, the node renders at request time: `\'stream\'`.\n4. A `\'dynamic\'` node is `\'stream\'` if it has a `\'suspense\'` ancestor, otherwise `\'error\'` (a blocking route).\n5. Otherwise `\'shell\'`.',
      },
      difficulty: 3,
      language: 'javascript',
      starter: 'function planPrerender(tree) {\n  // your code\n}\n',
      solution: String.raw`function planPrerender(tree) {
  const result = {};

  function classify(node, ctx) {
    if (ctx.failed) return 'error';
    if (node.kind === 'dynamic' && ctx.insideCached) return 'error';
    if (ctx.streaming) return 'stream';
    if (node.kind === 'dynamic') return ctx.insideSuspense ? 'stream' : 'error';
    return 'shell';
  }

  function visit(node, ctx) {
    const status = classify(node, ctx);
    result[node.id] = status;
    const next = {
      failed: status === 'error',
      streaming: ctx.streaming || (node.kind === 'dynamic' && status === 'stream'),
      insideSuspense: ctx.insideSuspense || node.kind === 'suspense',
      insideCached: ctx.insideCached || node.kind === 'cached',
    };
    (node.children || []).forEach((child) => visit(child, next));
  }

  visit(tree, { failed: false, streaming: false, insideSuspense: false, insideCached: false });
  return result;
}
`,
      tests: String.raw`test('static and cached parts go to the shell, dynamic parts stream inside Suspense', () => {
  const tree = { id: 'page', kind: 'static', children: [
    { id: 'header', kind: 'static' },
    { id: 'products', kind: 'cached', children: [{ id: 'card', kind: 'static' }] },
    { id: 'boundary', kind: 'suspense', children: [
      { id: 'cart', kind: 'dynamic', children: [{ id: 'cart-item', kind: 'static' }] },
    ] },
  ] };
  expect(planPrerender(tree)).toEqual({
    page: 'shell', header: 'shell', products: 'shell', card: 'shell',
    boundary: 'shell', cart: 'stream', 'cart-item': 'stream',
  });
});

test('dynamic data outside Suspense is a blocking route error', () => {
  const tree = { id: 'page', kind: 'static', children: [
    { id: 'user', kind: 'dynamic', children: [{ id: 'avatar', kind: 'static' }] },
    { id: 'footer', kind: 'static' },
  ] };
  expect(planPrerender(tree)).toEqual({ page: 'shell', user: 'error', avatar: 'error', footer: 'shell' });
});

test('runtime data inside use cache is an error even within Suspense', () => {
  const tree = { id: 'boundary', kind: 'suspense', children: [
    { id: 'cached', kind: 'cached', children: [{ id: 'reads-cookies', kind: 'dynamic' }] },
  ] };
  expect(planPrerender(tree)).toEqual({ boundary: 'shell', cached: 'shell', 'reads-cookies': 'error' });
});

test('everything below a streamed dynamic node streams, including nested boundaries', () => {
  const tree = { id: 's', kind: 'suspense', children: [
    { id: 'feed', kind: 'dynamic', children: [
      { id: 'inner', kind: 'suspense', children: [{ id: 'cached-widget', kind: 'cached' }] },
    ] },
  ] };
  expect(planPrerender(tree)).toEqual({ s: 'shell', feed: 'stream', inner: 'stream', 'cached-widget': 'stream' });
});
`,
      hints: [
        {
          ru: 'Передавайте вниз контекст из четырёх флагов: `failed`, `streaming`, `insideSuspense`, `insideCached`.',
          en: 'Pass a context of four flags down the tree: `failed`, `streaming`, `insideSuspense`, `insideCached`.',
        },
      ],
    },
    {
      id: 'pages-to-app-router',
      title: { ru: 'Карта миграции pages → app', en: 'A pages-to-app migration map' },
      description: {
        ru: 'Напишите `pagesToAppRouter(files)`, которая по файлам Pages Router (`pages/...` с расширением `.js`, `.jsx`, `.ts` или `.tsx`) строит список файлов App Router. Верните массив без повторов, отсортированный по алфавиту; расширение сохраняется.\n\n- `pages/_app.*` и `pages/_document.*` → `app/layout.*`.\n- `pages/404.*` → `app/not-found.*`.\n- Остальные файлы, чьё имя начинается с `_`, и файлы вне `pages/` игнорируются.\n- Последний сегмент `index` убирается: `pages/index.tsx` → `app/page.tsx`, `pages/blog/index.tsx` → `app/blog/page.tsx`.\n- `pages/api/...` → `app/api/.../route.*`; остальные → `app/.../page.*`.\n- Динамические сегменты (`[id]`, `[...slug]`, `[[...slug]]`) переносятся как папки без изменений.',
        en: 'Write `pagesToAppRouter(files)` that maps Pages Router files (`pages/...` with a `.js`, `.jsx`, `.ts` or `.tsx` extension) to App Router files. Return an array without duplicates, sorted alphabetically; the extension is kept.\n\n- `pages/_app.*` and `pages/_document.*` become `app/layout.*`.\n- `pages/404.*` becomes `app/not-found.*`.\n- Other files whose name starts with `_`, and files outside `pages/`, are ignored.\n- A trailing `index` segment is dropped: `pages/index.tsx` becomes `app/page.tsx`, `pages/blog/index.tsx` becomes `app/blog/page.tsx`.\n- `pages/api/...` becomes `app/api/.../route.*`; everything else becomes `app/.../page.*`.\n- Dynamic segments (`[id]`, `[...slug]`, `[[...slug]]`) move over as folders unchanged.',
      },
      difficulty: 2,
      language: 'javascript',
      starter: 'function pagesToAppRouter(files) {\n  // your code\n}\n',
      solution: String.raw`function pagesToAppRouter(files) {
  const result = new Set();
  for (const file of files) {
    const match = /^pages\/(.+)\.(js|jsx|ts|tsx)$/.exec(file);
    if (!match) continue;
    const [, route, ext] = match;
    if (route === '_app' || route === '_document') {
      result.add('app/layout.' + ext);
      continue;
    }
    if (route === '404') {
      result.add('app/not-found.' + ext);
      continue;
    }
    const segments = route.split('/');
    if (segments[segments.length - 1].startsWith('_')) continue;
    if (segments[segments.length - 1] === 'index') segments.pop();
    const kind = segments[0] === 'api' ? 'route' : 'page';
    result.add(['app', ...segments, kind + '.' + ext].join('/'));
  }
  return Array.from(result).sort();
}
`,
      tests: String.raw`test('maps pages, index files and dynamic segments', () => {
  expect(pagesToAppRouter([
    'pages/index.tsx',
    'pages/about.tsx',
    'pages/blog/index.tsx',
    'pages/blog/[slug].tsx',
    'pages/docs/[[...slug]].tsx',
  ])).toEqual([
    'app/about/page.tsx',
    'app/blog/[slug]/page.tsx',
    'app/blog/page.tsx',
    'app/docs/[[...slug]]/page.tsx',
    'app/page.tsx',
  ]);
});

test('API routes become route handlers', () => {
  expect(pagesToAppRouter(['pages/api/users.ts', 'pages/api/users/[id].ts', 'pages/api/index.ts'])).toEqual([
    'app/api/route.ts',
    'app/api/users/[id]/route.ts',
    'app/api/users/route.ts',
  ]);
});

test('_app and _document merge into the root layout, 404 becomes not-found', () => {
  expect(pagesToAppRouter(['pages/_app.tsx', 'pages/_document.tsx', 'pages/404.tsx'])).toEqual([
    'app/layout.tsx',
    'app/not-found.tsx',
  ]);
});

test('ignores other underscore files and non-page files', () => {
  expect(pagesToAppRouter(['pages/_error.tsx', 'lib/db.ts', 'pages/styles.css', 'pages/shop/cart.jsx'])).toEqual(['app/shop/cart/page.jsx']);
});
`,
      hints: [
        {
          ru: 'Разберите путь регуляркой `^pages\\/(.+)\\.(js|jsx|ts|tsx)$`, затем обработайте особые файлы и сегмент `index`.',
          en: 'Parse the path with the regex `^pages\\/(.+)\\.(js|jsx|ts|tsx)$`, then handle the special files and the `index` segment.',
        },
      ],
    },
  ],
};
