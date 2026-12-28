import type { SectionDef } from '../../../types';

export const renderingStrategies: SectionDef = {
  id: 'rendering-strategies',
  title: { ru: 'Стратегии рендеринга и гидрация', en: 'Rendering strategies and hydration' },
  summary: {
    ru: 'CSR, SSR, SSG, ISR и стриминг; как HTML становится интерактивным и почему гидрация может разойтись с сервером.',
    en: 'CSR, SSR, SSG, ISR and streaming; how HTML becomes interactive and why hydration can disagree with the server.',
  },
  articles: [
    {
      id: 'strategies-compared',
      title: { ru: 'CSR, SSR, SSG, ISR и стриминг', en: 'CSR, SSR, SSG, ISR and streaming' },
      summary: {
        ru: 'Где и когда создаётся HTML и как это влияет на TTFB, LCP, свежесть данных и стоимость.',
        en: 'Where and when HTML is produced and how that affects TTFB, LCP, freshness and cost.',
      },
      sources: [
        { title: 'web.dev — Rendering on the Web', url: 'https://web.dev/articles/rendering-on-the-web' },
        { title: 'Next.js — Caching (Cache Components, PPR)', url: 'https://nextjs.org/docs/app/getting-started/caching' },
        { title: 'Next.js — Incremental Static Regeneration', url: 'https://nextjs.org/docs/app/guides/incremental-static-regeneration' },
      ],
      quiz: [
        {
          id: 'build-time-html',
          kind: 'single',
          prompt: {
            ru: 'Какая стратегия создаёт HTML один раз при сборке и отдаёт всем один и тот же файл?',
            en: 'Which strategy produces HTML once at build time and serves the same file to everyone?',
          },
          options: [
            { id: 'a', text: 'CSR' },
            { id: 'b', text: 'SSR' },
            { id: 'c', text: 'SSG' },
            { id: 'd', text: { ru: 'Потоковый SSR', en: 'Streaming SSR' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'SSG генерирует HTML при сборке, и его можно раздавать из CDN. SSR и потоковый SSR рендерят на каждый запрос, а CSR вообще собирает интерфейс в браузере.',
            en: 'SSG generates HTML at build time and it can be served from a CDN. SSR and streaming SSR render per request, and CSR builds the UI in the browser.',
          },
          difficulty: 1,
        },
        {
          id: 'isr-after-window',
          kind: 'single',
          prompt: {
            ru: 'Страница использует ISR с интервалом 60 секунд. Что получит первый посетитель, пришедший через 90 секунд после генерации?',
            en: 'A page uses ISR with a 60-second window. What does the first visitor who arrives 90 seconds after generation receive?',
          },
          options: [
            { id: 'a', text: { ru: 'Старую страницу; регенерация запускается в фоне', en: 'The old page; regeneration starts in the background' } },
            { id: 'b', text: { ru: 'Новую страницу, но после ожидания регенерации', en: 'A new page, after waiting for regeneration' } },
            { id: 'c', text: { ru: 'Ошибку 503, пока идёт регенерация', en: 'A 503 error while regeneration runs' } },
            { id: 'd', text: { ru: 'Пустую оболочку, которую дорисует клиент', en: 'An empty shell that the client fills in' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'ISR работает по схеме stale-while-revalidate: запрос после окончания интервала сразу получает закэшированную версию и запускает фоновую регенерацию. Новую страницу увидят следующие посетители. Ожидание регенерации — это поведение при промахе кэша, а не при устаревании.',
            en: 'ISR follows stale-while-revalidate: a request after the window receives the cached version immediately and triggers background regeneration. Later visitors see the new page. Waiting for regeneration is what happens on a cache miss, not on staleness.',
          },
          difficulty: 1,
        },
        {
          id: 'csr-downsides',
          kind: 'multiple',
          prompt: { ru: 'Какие недостатки характерны для чистого CSR?', en: 'Which drawbacks are characteristic of pure CSR?' },
          options: [
            { id: 'a', text: { ru: 'Пользователь ничего не видит, пока не загрузится и не выполнится JS', en: 'The user sees nothing until the JS loads and runs' } },
            { id: 'b', text: { ru: 'Индексация зависит от того, выполняет ли робот JavaScript', en: 'Indexing depends on whether the crawler executes JavaScript' } },
            { id: 'c', text: { ru: 'Сервер рендерит HTML на каждый запрос', en: 'The server renders HTML for every request' } },
            { id: 'd', text: { ru: 'Данные запрашиваются только после загрузки бандла', en: 'Data is requested only after the bundle loads' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'При CSR HTML почти пустой: контент появляется после цепочки «бандл → выполнение → запрос данных», а роботы без JS видят пустую страницу. Рендер на каждый запрос — свойство SSR, CSR отдаёт статические файлы.',
            en: 'With CSR the HTML is almost empty: content appears after the chain "bundle, execution, data request", and crawlers without JS see an empty page. Rendering per request is a property of SSR; CSR serves static files.',
          },
          difficulty: 1,
        },
        {
          id: 'ttfb-worst',
          kind: 'single',
          prompt: {
            ru: 'Страница зависит от API, который отвечает 2 секунды. При какой стратегии TTFB будет наибольшим?',
            en: 'A page depends on an API that takes 2 seconds to respond. With which strategy is TTFB the highest?',
          },
          options: [
            { id: 'a', text: { ru: 'SSG из CDN', en: 'SSG from a CDN' } },
            { id: 'b', text: { ru: 'Блокирующий SSR, который ждёт API перед отправкой', en: 'Blocking SSR that waits for the API before sending' } },
            { id: 'c', text: { ru: 'Потоковый SSR с API внутри Suspense', en: 'Streaming SSR with the API inside Suspense' } },
            { id: 'd', text: 'CSR' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Блокирующий SSR не может отправить ни байта, пока API не ответил, — TTFB больше 2 секунд. Потоковый SSR сразу отдаёт оболочку, SSG и CSR отдают готовые файлы.',
            en: 'Blocking SSR cannot send a single byte until the API responds, so TTFB exceeds 2 seconds. Streaming SSR sends the shell at once, and SSG and CSR serve ready files.',
          },
          difficulty: 2,
        },
        {
          id: 'ppr-shell',
          kind: 'single',
          prompt: {
            ru: 'В Next.js 16 с `cacheComponents: true` компонент читает `cookies()` внутри `<Suspense>`. Что попадёт в статическую оболочку страницы?',
            en: 'In Next.js 16 with `cacheComponents: true`, a component reads `cookies()` inside `<Suspense>`. What ends up in the static shell of the page?',
          },
          options: [
            { id: 'a', text: { ru: 'Ничего: вся страница становится динамической', en: 'Nothing: the whole page becomes dynamic' } },
            { id: 'b', text: { ru: 'Статические части и заглушка `fallback`; компонент стримится при запросе', en: 'Static parts and the `fallback`; the component streams at request time' } },
            { id: 'c', text: { ru: 'Результат компонента для первого пользователя', en: 'The output of the component for the first user' } },
            { id: 'd', text: { ru: 'Только `<head>` с метаданными', en: 'Only `<head>` with metadata' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'При Partial Prerendering оболочка включает всё, что не зависит от запроса, и заглушки границ Suspense. Чтение `cookies()` больше не делает динамическим весь маршрут, как в предыдущей модели, — стримится только содержимое границы.',
            en: 'With Partial Prerendering the shell includes everything that does not depend on the request plus the fallbacks of Suspense boundaries. Reading `cookies()` no longer makes the whole route dynamic as in the previous model; only the boundary contents stream.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'render-to-string',
          title: { ru: 'renderToString для виртуального дерева', en: 'renderToString for a virtual tree' },
          description: {
            ru: 'Напишите `renderToString(node)`, которая превращает виртуальное дерево в HTML-строку.\n\n- Узел: строка, число, `null`/`undefined`/`true`/`false`, массив узлов или `{ type, props }`; дети лежат в `props.children`.\n- `type` — имя тега или функция-компонент `(props) => node`.\n- Текст и значения атрибутов экранируются: `&` `<` `>` `"` `\'` → `&amp;` `&lt;` `&gt;` `&quot;` `&#39;`.\n- `null`, `undefined` и булевы значения как дети ничего не рендерят.\n- Атрибуты: `className` → `class`; `true` — атрибут без значения; `false`, `null`, `undefined` и функции (обработчики) пропускаются.\n- Пустые элементы `area br hr img input link meta` не имеют закрывающего тега.\n- `dangerouslySetInnerHTML: { __html }` вставляется как есть вместо детей.',
            en: 'Write `renderToString(node)` that turns a virtual tree into an HTML string.\n\n- A node is a string, a number, `null`/`undefined`/`true`/`false`, an array of nodes or `{ type, props }`; children live in `props.children`.\n- `type` is a tag name or a function component `(props) => node`.\n- Text and attribute values are escaped: `&` `<` `>` `"` `\'` become `&amp;` `&lt;` `&gt;` `&quot;` `&#39;`.\n- `null`, `undefined` and booleans as children render nothing.\n- Attributes: `className` becomes `class`; `true` renders a bare attribute; `false`, `null`, `undefined` and functions (event handlers) are skipped.\n- Void elements `area br hr img input link meta` have no closing tag.\n- `dangerouslySetInnerHTML: { __html }` is inserted raw instead of children.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function renderToString(node) {\n  // your code\n}\n',
          solution: String.raw`const VOID_TAGS = new Set(['area', 'br', 'hr', 'img', 'input', 'link', 'meta']);
const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ESCAPES[char]);
}

function renderAttributes(props) {
  let out = '';
  for (const [key, value] of Object.entries(props)) {
    if (key === 'children' || key === 'dangerouslySetInnerHTML') continue;
    if (value == null || value === false || typeof value === 'function') continue;
    const name = key === 'className' ? 'class' : key;
    out += value === true ? ' ' + name : ' ' + name + '="' + escapeHtml(value) + '"';
  }
  return out;
}

function renderToString(node) {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return escapeHtml(node);
  if (Array.isArray(node)) return node.map(renderToString).join('');
  const { type, props = {} } = node;
  if (typeof type === 'function') return renderToString(type(props));
  const open = '<' + type + renderAttributes(props) + '>';
  if (VOID_TAGS.has(type)) return open;
  const inner = props.dangerouslySetInnerHTML
    ? props.dangerouslySetInnerHTML.__html
    : renderToString(props.children);
  return open + inner + '</' + type + '>';
}
`,
          tests: String.raw`const h = (type, props, ...children) => ({
  type,
  props: { ...props, children: children.length <= 1 ? children[0] : children },
});

test('renders nested elements and text', () => {
  expect(renderToString(h('div', null, h('p', null, 'Hi'), 'there'))).toBe('<div><p>Hi</p>there</div>');
});

test('escapes text and attribute values', () => {
  expect(renderToString(h('a', { title: 'say "hi" & <go>' }, '<script>alert(1)</script>'))).toBe(
    '<a title="say &quot;hi&quot; &amp; &lt;go&gt;">&lt;script&gt;alert(1)&lt;/script&gt;</a>',
  );
  expect(renderToString("it's")).toBe('it&#39;s');
});

test('maps className, handles booleans and drops handlers', () => {
  const html = renderToString(h('input', { className: 'x', disabled: true, hidden: false, onClick: () => {}, value: 0 }));
  expect(html).toBe('<input class="x" disabled value="0">');
});

test('void elements have no closing tag', () => {
  expect(renderToString(h('p', null, 'a', h('br', null), 'b'))).toBe('<p>a<br>b</p>');
});

test('skips null, undefined and booleans, renders numbers', () => {
  expect(renderToString(h('ul', null, null, false, true, undefined, h('li', null, 0)))).toBe('<ul><li>0</li></ul>');
});

test('calls function components with props', () => {
  const Greeting = ({ name, children }) => h('b', null, 'Hello, ', name, children);
  expect(renderToString(h(Greeting, { name: 'Ann' }, '!'))).toBe('<b>Hello, Ann!</b>');
});

test('inserts dangerouslySetInnerHTML raw', () => {
  expect(renderToString(h('div', { dangerouslySetInnerHTML: { __html: '<i>raw</i>' } }))).toBe('<div><i>raw</i></div>');
});
`,
          hints: [
            {
              ru: 'Разберите случаи по порядку: пустые значения, текст, массив, функция-компонент, тег.',
              en: 'Handle the cases in order: empty values, text, array, function component, tag.',
            },
            {
              ru: 'Экранируйте одной регуляркой `/[&<>"\']/g` с таблицей замен.',
              en: 'Escape with a single regex `/[&<>"\']/g` and a replacement table.',
            },
          ],
        },
      ],
    },
    {
      id: 'streaming-ssr',
      title: { ru: 'Потоковый SSR', en: 'Streaming SSR' },
      summary: {
        ru: 'renderToPipeableStream, оболочка, границы Suspense и как поздний HTML встаёт на место заглушки.',
        en: 'renderToPipeableStream, the shell, Suspense boundaries and how late HTML replaces a fallback.',
      },
      sources: [
        { title: 'React — renderToPipeableStream', url: 'https://react.dev/reference/react-dom/server/renderToPipeableStream' },
        { title: 'React — renderToReadableStream', url: 'https://react.dev/reference/react-dom/server/renderToReadableStream' },
        { title: 'Next.js — Streaming', url: 'https://nextjs.org/docs/app/guides/streaming' },
      ],
      quiz: [
        {
          id: 'what-is-shell',
          kind: 'single',
          prompt: { ru: 'Что такое оболочка (shell) в потоковом SSR React?', en: 'What is the shell in React streaming SSR?' },
          options: [
            { id: 'a', text: { ru: 'Весь HTML страницы после загрузки всех данных', en: 'The full page HTML after all data loads' } },
            { id: 'b', text: { ru: 'Всё вне границ Suspense, с заглушками на месте границ', en: 'Everything outside Suspense boundaries, with fallbacks in place of the boundaries' } },
            { id: 'c', text: { ru: 'Только `<head>` документа', en: 'Only the `<head>` of the document' } },
            { id: 'd', text: { ru: 'Клиентский бандл, который гидрирует страницу', en: 'The client bundle that hydrates the page' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Оболочка — часть дерева вне всех `<Suspense>`, где вместо приостановленных границ стоят их `fallback`. Когда она готова, срабатывает `onShellReady` и начинается отправка. Полный HTML ждёт `onAllReady`.',
            en: 'The shell is the part of the tree outside all `<Suspense>` boundaries, with their `fallback` in place of suspended boundaries. When it is ready, `onShellReady` fires and sending starts. The full HTML is what `onAllReady` waits for.',
          },
          difficulty: 1,
        },
        {
          id: 'status-after-shell',
          kind: 'single',
          prompt: {
            ru: 'Компонент внутри границы Suspense бросил ошибку уже после отправки оболочки. Что произойдёт?',
            en: 'A component inside a Suspense boundary throws after the shell has been sent. What happens?',
          },
          options: [
            { id: 'a', text: { ru: 'Ответ меняет статус на 500', en: 'The response switches its status to 500' } },
            { id: 'b', text: { ru: 'Поток обрывается, страница остаётся недорисованной', en: 'The stream is cut and the page stays incomplete' } },
            { id: 'c', text: { ru: 'Остаётся заглушка границы, а React повторит её рендер на клиенте', en: 'The boundary keeps its fallback, and React retries rendering it on the client' } },
            { id: 'd', text: { ru: 'Сервер перерендеривает всю страницу заново', en: 'The server re-renders the whole page' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Статус и заголовки уже отправлены вместе с оболочкой, поменять их нельзя. React вызывает `onError`, оставляет заглушку этой границы и пытается отрендерить её на клиенте; если и там ошибка — её поймает ближайший error boundary.',
            en: 'The status and headers left with the shell and cannot change. React calls `onError`, keeps the fallback of that boundary and tries to render it on the client; if it fails there too, the nearest error boundary catches it.',
          },
          difficulty: 2,
        },
        {
          id: 'all-ready-use',
          kind: 'multiple',
          prompt: {
            ru: 'В каких случаях разумно ждать `onAllReady` вместо `onShellReady`?',
            en: 'When does it make sense to wait for `onAllReady` instead of `onShellReady`?',
          },
          options: [
            { id: 'a', text: { ru: 'Ответ для поискового робота', en: 'A response for a search crawler' } },
            { id: 'b', text: { ru: 'Генерация статического HTML при сборке', en: 'Generating static HTML at build time' } },
            { id: 'c', text: { ru: 'Обычный пользователь на медленном соединении', en: 'A regular user on a slow connection' } },
            { id: 'd', text: { ru: 'Нужно как можно раньше показать макет страницы', en: 'The page layout must appear as early as possible' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Роботу и статической генерации нужен полный HTML сразу, стриминг им не выгоден. Живому пользователю, наоборот, полезно рано получить оболочку — для него ждут `onShellReady`.',
            en: 'A crawler and static generation need the complete HTML at once and gain nothing from streaming. A real user benefits from getting the shell early, so for them you wait for `onShellReady`.',
          },
          difficulty: 2,
        },
        {
          id: 'render-to-string-suspense',
          kind: 'single',
          prompt: {
            ru: 'Что сделает `renderToString`, встретив компонент, который приостанавливается (suspends) в ожидании данных?',
            en: 'What does `renderToString` do when it meets a component that suspends waiting for data?',
          },
          options: [
            { id: 'a', text: { ru: 'Дождётся данных и вернёт полный HTML', en: 'Waits for the data and returns the full HTML' } },
            { id: 'b', text: { ru: 'Отрендерит `fallback` ближайшей границы Suspense', en: 'Renders the `fallback` of the nearest Suspense boundary' } },
            { id: 'c', text: { ru: 'Вернёт промис со строкой', en: 'Returns a promise of a string' } },
            { id: 'd', text: { ru: 'Отправит границу позже отдельным чанком', en: 'Sends the boundary later as a separate chunk' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`renderToString` синхронный и не умеет ждать: вместо приостановленного содержимого он выводит заглушку, а контент дорисует клиент. Ожидание данных и досылку чанков умеют потоковые API.',
            en: '`renderToString` is synchronous and cannot wait: it outputs the fallback instead of suspended content, and the client renders the content later. Waiting for data and sending late chunks is what the streaming APIs do.',
          },
          difficulty: 2,
        },
        {
          id: 'loading-file',
          kind: 'single',
          prompt: {
            ru: 'Что делает файл `loading.tsx` в сегменте App Router?',
            en: 'What does a `loading.tsx` file in an App Router segment do?',
          },
          options: [
            { id: 'a', text: { ru: 'Показывает спиннер, пока грузится клиентский бандл', en: 'Shows a spinner while the client bundle loads' } },
            { id: 'b', text: { ru: 'Оборачивает страницу сегмента в `<Suspense>` с этим файлом в качестве заглушки', en: 'Wraps the segment page in `<Suspense>` with this file as the fallback' } },
            { id: 'c', text: { ru: 'Отключает стриминг для сегмента', en: 'Disables streaming for the segment' } },
            { id: 'd', text: { ru: 'Заменяет `layout.tsx` на время загрузки', en: 'Replaces `layout.tsx` while loading' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`loading.tsx` — сахар над `<Suspense>`: страница сегмента (и вложенные сегменты) оборачивается в границу с этим компонентом в `fallback`. Макет сегмента остаётся снаружи границы и рендерится сразу.',
            en: '`loading.tsx` is sugar over `<Suspense>`: the segment page (and nested segments) is wrapped in a boundary with this component as the `fallback`. The segment layout stays outside the boundary and renders at once.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'stream-chunks',
          title: { ru: 'Оболочка и поздние чанки', en: 'Shell and late chunks' },
          description: {
            ru: 'Смоделируйте потоковый SSR. Напишите `renderToChunks(root)`, которая возвращает `{ shell, chunks }`.\n\n- Узел: строка, массив, `{ tag, children }` (рендерится как `<tag>…</tag>`) или граница `{ suspense: true, id, fallback, children, readyAt }`.\n- В `shell` граница заменяется на `<!--$ID-->` + отрендеренный `fallback` + `<!--/$ID-->`.\n- Для каждой границы в `chunks` есть строка `<div hidden id="S:ID">` + отрендеренные `children` + `</div><script>$RC("ID")</script>`.\n- Вложенная граница внутри `children` в своём родительском чанке тоже выглядит как плейсхолдер, а её собственный чанк готов не раньше родительского: момент готовности = `max(readyAt, момент готовности родителя)`.\n- `chunks` отсортированы по моменту готовности; при равенстве — в порядке появления границ в документе (обход в глубину, родитель раньше детей).',
            en: 'Model streaming SSR. Write `renderToChunks(root)` that returns `{ shell, chunks }`.\n\n- A node is a string, an array, `{ tag, children }` (rendered as `<tag>…</tag>`) or a boundary `{ suspense: true, id, fallback, children, readyAt }`.\n- In `shell` a boundary is replaced by `<!--$ID-->` + the rendered `fallback` + `<!--/$ID-->`.\n- Every boundary has a string in `chunks`: `<div hidden id="S:ID">` + the rendered `children` + `</div><script>$RC("ID")</script>`.\n- A boundary nested inside `children` is also a placeholder in its parent chunk, and its own chunk is ready no earlier than the parent: ready time = `max(readyAt, parent ready time)`.\n- `chunks` are sorted by ready time; ties keep document order (depth-first, parent before children).',
          },
          difficulty: 3,
          language: 'javascript',
          starter: 'function renderToChunks(root) {\n  // your code\n}\n',
          solution: String.raw`function renderToChunks(root) {
  const boundaries = [];

  function render(node, parentReady) {
    if (node == null || node === false) return '';
    if (typeof node === 'string' || typeof node === 'number') return String(node);
    if (Array.isArray(node)) return node.map((child) => render(child, parentReady)).join('');
    if (node.suspense) {
      const entry = { id: node.id, readyAt: Math.max(node.readyAt, parentReady), order: boundaries.length, html: '' };
      boundaries.push(entry);
      entry.html = render(node.children, entry.readyAt);
      return '<!--$' + node.id + '-->' + render(node.fallback, parentReady) + '<!--/$' + node.id + '-->';
    }
    return '<' + node.tag + '>' + render(node.children, parentReady) + '</' + node.tag + '>';
  }

  const shell = render(root, 0);
  const chunks = boundaries
    .slice()
    .sort((a, b) => a.readyAt - b.readyAt || a.order - b.order)
    .map((entry) => '<div hidden id="S:' + entry.id + '">' + entry.html + '</div><script>$RC("' + entry.id + '")</script>');
  return { shell, chunks };
}
`,
          tests: String.raw`const chunk = (id, html) => '<div hidden id="S:' + id + '">' + html + '</div><script>$RC("' + id + '")</script>';

test('a tree without boundaries is all shell', () => {
  expect(renderToChunks({ tag: 'main', children: [{ tag: 'h1', children: 'Hi' }, 'text'] })).toEqual({
    shell: '<main><h1>Hi</h1>text</main>',
    chunks: [],
  });
});

test('a boundary becomes a fallback in the shell and a chunk', () => {
  const tree = { tag: 'main', children: [
    'top',
    { suspense: true, id: 'B0', fallback: { tag: 'p', children: 'Loading' }, children: { tag: 'ul', children: 'data' }, readyAt: 50 },
  ] };
  expect(renderToChunks(tree)).toEqual({
    shell: '<main>top<!--$B0--><p>Loading</p><!--/$B0--></main>',
    chunks: [chunk('B0', '<ul>data</ul>')],
  });
});

test('chunks are ordered by ready time', () => {
  const tree = [
    { suspense: true, id: 'slow', fallback: '…', children: 'S', readyAt: 300 },
    { suspense: true, id: 'fast', fallback: '…', children: 'F', readyAt: 100 },
  ];
  expect(renderToChunks(tree).chunks).toEqual([chunk('fast', 'F'), chunk('slow', 'S')]);
});

test('a nested boundary waits for its parent and is a placeholder in the parent chunk', () => {
  const tree = { suspense: true, id: 'outer', fallback: 'o', readyAt: 200, children: [
    'O',
    { suspense: true, id: 'inner', fallback: 'i', readyAt: 10, children: 'I' },
  ] };
  const { shell, chunks } = renderToChunks(tree);
  expect(shell).toBe('<!--$outer-->o<!--/$outer-->');
  expect(chunks).toEqual([chunk('outer', 'O<!--$inner-->i<!--/$inner-->'), chunk('inner', 'I')]);
});

test('ties keep document order', () => {
  const tree = { tag: 'div', children: [
    { suspense: true, id: 'a', fallback: '', readyAt: 5, children: 'A' },
    { suspense: true, id: 'b', fallback: '', readyAt: 5, children: 'B' },
  ] };
  expect(renderToChunks(tree).chunks).toEqual([chunk('a', 'A'), chunk('b', 'B')]);
});
`,
          hints: [
            {
              ru: 'Рендерьте рекурсивно и складывайте границы в список в момент, когда встретили их, — до рендера их детей.',
              en: 'Render recursively and push each boundary to a list when you meet it, before rendering its children.',
            },
            {
              ru: 'Передавайте в рекурсию момент готовности ближайшей родительской границы.',
              en: 'Pass the ready time of the nearest parent boundary down the recursion.',
            },
          ],
        },
      ],
    },
    {
      id: 'hydration',
      title: { ru: 'Гидрация и расхождения', en: 'Hydration and mismatches' },
      summary: {
        ru: 'Как hydrateRoot оживляет серверный HTML, откуда берутся hydration mismatch и как их чинить.',
        en: 'How hydrateRoot brings server HTML to life, where hydration mismatches come from and how to fix them.',
      },
      sources: [
        { title: 'React — hydrateRoot', url: 'https://react.dev/reference/react-dom/client/hydrateRoot' },
        { title: 'Next.js — Hydration error', url: 'https://nextjs.org/docs/messages/react-hydration-error' },
        { title: 'web.dev — Rendering on the Web', url: 'https://web.dev/articles/rendering-on-the-web' },
      ],
      quiz: [
        {
          id: 'hydrate-vs-render',
          kind: 'single',
          prompt: {
            ru: 'Чем `hydrateRoot(el, <App />)` отличается от `createRoot(el).render(<App />)`?',
            en: 'How does `hydrateRoot(el, <App />)` differ from `createRoot(el).render(<App />)`?',
          },
          options: [
            { id: 'a', text: { ru: 'Переиспользует существующую разметку и подключает к ней обработчики', en: 'It reuses existing markup and attaches handlers to it' } },
            { id: 'b', text: { ru: 'Рендерит быстрее за счёт пропуска эффектов', en: 'It renders faster by skipping effects' } },
            { id: 'c', text: { ru: 'Работает только с Server Components', en: 'It works only with Server Components' } },
            { id: 'd', text: { ru: 'Удаляет серверный HTML и строит DOM заново', en: 'It removes the server HTML and builds the DOM again' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`hydrateRoot` ожидает, что разметка уже совпадает с первым клиентским рендером, и лишь подключает обработчики и состояние. `createRoot().render` заменяет содержимое контейнера. Эффекты при гидрации выполняются как обычно.',
            en: '`hydrateRoot` expects the markup to already match the first client render and only attaches handlers and state. `createRoot().render` replaces the container contents. Effects run as usual during hydration.',
          },
          difficulty: 1,
        },
        {
          id: 'mismatch-causes',
          kind: 'multiple',
          prompt: { ru: 'Что из этого вызывает hydration mismatch?', en: 'Which of these cause a hydration mismatch?' },
          options: [
            { id: 'a', text: { ru: '`Date.now()` прямо в рендере', en: '`Date.now()` directly in render' } },
            { id: 'b', text: { ru: '`<div>` внутри `<p>`', en: 'A `<div>` inside a `<p>`' } },
            { id: 'c', text: { ru: 'Ветка `typeof window !== \'undefined\'` в рендере', en: 'A `typeof window !== \'undefined\'` branch in render' } },
            { id: 'd', text: { ru: 'Чтение `localStorage` внутри `useEffect`', en: 'Reading `localStorage` inside `useEffect`' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Время и проверка `window` дают разные значения на сервере и клиенте, а невалидную вложенность парсер браузера перестраивает, и DOM расходится с деревом React. `useEffect` на сервере не выполняется и запускается после гидрации, поэтому расхождения не создаёт.',
            en: 'Time and a `window` check produce different values on the server and the client, and the browser parser rewrites invalid nesting so the DOM no longer matches the React tree. `useEffect` does not run on the server and runs after hydration, so it causes no mismatch.',
          },
          difficulty: 2,
        },
        {
          id: 'suppress-warning',
          kind: 'single',
          prompt: {
            ru: 'Что делает `suppressHydrationWarning` на элементе?',
            en: 'What does `suppressHydrationWarning` on an element do?',
          },
          options: [
            { id: 'a', text: { ru: 'Отключает гидрацию всего поддерева', en: 'Disables hydration of the whole subtree' } },
            { id: 'b', text: { ru: 'Глушит предупреждение о расхождении текста и атрибутов этого элемента на один уровень', en: 'Silences the mismatch warning for the text and attributes of that element, one level deep' } },
            { id: 'c', text: { ru: 'Заставляет React взять клиентское значение и обновить DOM', en: 'Makes React take the client value and update the DOM' } },
            { id: 'd', text: { ru: 'Переносит компонент в клиентский рендер', en: 'Moves the component to client rendering' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Это лазейка для ожидаемо разных значений вроде метки времени: предупреждение не выводится только для этого элемента и его прямого текста. Поддерево гидрируется как обычно, и React не обещает исправить расходящийся текст.',
            en: 'It is an escape hatch for values that are expected to differ, such as a timestamp: the warning is skipped only for that element and its direct text. The subtree hydrates normally, and React does not promise to patch the differing text.',
          },
          difficulty: 2,
        },
        {
          id: 'two-pass',
          kind: 'single',
          prompt: {
            ru: 'Компонент показывает локальное время пользователя. Какой способ не вызовет расхождения при гидрации?',
            en: 'A component shows the local time of the user. Which approach avoids a hydration mismatch?',
          },
          options: [
            { id: 'a', text: { ru: 'Вызывать `toLocaleTimeString()` прямо в рендере', en: 'Call `toLocaleTimeString()` directly in render' } },
            { id: 'b', text: { ru: 'Рендерить заглушку, а время выставить в `useEffect` после монтирования', en: 'Render a placeholder and set the time in `useEffect` after mount' } },
            { id: 'c', text: { ru: 'Обернуть компонент в `<Suspense>`', en: 'Wrap the component in `<Suspense>`' } },
            { id: 'd', text: { ru: 'Вычислить время в `useMemo`', en: 'Compute the time in `useMemo`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Сервер и первый клиентский проход рендерят одну и ту же заглушку, а эффект после гидрации подставляет время. `useMemo` выполняется во время рендера на обеих сторонах и даёт разные значения; `<Suspense>` сам по себе расхождение не устраняет.',
            en: 'The server and the first client pass render the same placeholder, and the effect fills in the time after hydration. `useMemo` runs during render on both sides and produces different values; `<Suspense>` alone does not remove the mismatch.',
          },
          difficulty: 1,
        },
        {
          id: 'looks-ready',
          kind: 'single',
          prompt: {
            ru: 'Страница с SSR уже видна, но первые клики не работают. Какую метрику это ухудшает в первую очередь?',
            en: 'An SSR page is already visible, but the first clicks do nothing. Which metric does this hurt first?',
          },
          options: [
            { id: 'a', text: 'LCP' },
            { id: 'b', text: 'CLS' },
            { id: 'c', text: 'INP' },
            { id: 'd', text: 'TTFB' },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Пока идёт гидрация, главный поток занят, и задержка ответа на взаимодействие растёт — это INP. LCP уже случился благодаря серверному HTML, TTFB относится к сети и серверу, CLS — к сдвигам макета.',
            en: 'While hydration runs, the main thread is busy and the response to interactions is delayed, which is INP. LCP already happened thanks to the server HTML, TTFB is about the network and server, and CLS is about layout shifts.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'find-hydration-mismatch',
          title: { ru: 'Найти расхождение при гидрации', en: 'Find a hydration mismatch' },
          description: {
            ru: 'Напишите `findHydrationMismatch(server, client)`. Деревья состоят из строк (текст) и элементов `{ tag, attrs?, children? }`.\n\nВерните первое расхождение при обходе в глубину как `{ path, reason }`, где `path` — массив индексов детей от корня (корень — `[]`), или `null`.\n\nПорядок проверки узла:\n1. `\'type\'` — один узел текст, другой элемент, или разные `tag`.\n2. `\'text\'` — разный текст.\n3. `\'attrs\'` — разные наборы атрибутов или значения (порядок ключей не важен, значения сравниваются как строки).\n4. Дети сравниваются попарно в пределах общей длины; если всё совпало, но число детей разное — `\'children\'` с путём родителя.\n\nЕсли у клиентского элемента есть `attrs.suppressHydrationWarning`, у него не проверяются атрибуты и текст его прямых детей-строк; сам ключ `suppressHydrationWarning` никогда не участвует в сравнении.',
            en: 'Write `findHydrationMismatch(server, client)`. Trees consist of strings (text) and elements `{ tag, attrs?, children? }`.\n\nReturn the first mismatch in depth-first order as `{ path, reason }`, where `path` is an array of child indices from the root (the root is `[]`), or `null`.\n\nThe order of checks for a node:\n1. `\'type\'`: one node is text and the other an element, or the `tag` differs.\n2. `\'text\'`: different text.\n3. `\'attrs\'`: different attribute sets or values (key order does not matter, values compare as strings).\n4. Children are compared pairwise over the common length; if all match but the counts differ, `\'children\'` with the path of the parent.\n\nIf a client element has `attrs.suppressHydrationWarning`, its attributes and the text of its direct string children are not checked; the `suppressHydrationWarning` key itself never takes part in comparison.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function findHydrationMismatch(server, client) {\n  // your code\n}\n',
          solution: String.raw`function sameAttrs(a, b) {
  const keys = Object.keys(a).filter((key) => key !== 'suppressHydrationWarning');
  const otherKeys = Object.keys(b).filter((key) => key !== 'suppressHydrationWarning');
  return keys.length === otherKeys.length && keys.every((key) => key in b && String(a[key]) === String(b[key]));
}

function findHydrationMismatch(server, client) {
  function compare(s, c, path, suppressText) {
    const sText = typeof s === 'string';
    const cText = typeof c === 'string';
    if (sText || cText) {
      if (sText !== cText) return { path, reason: 'type' };
      if (s !== c && !suppressText) return { path, reason: 'text' };
      return null;
    }
    if (s.tag !== c.tag) return { path, reason: 'type' };
    const suppress = Boolean(c.attrs && c.attrs.suppressHydrationWarning);
    if (!suppress && !sameAttrs(s.attrs || {}, c.attrs || {})) return { path, reason: 'attrs' };
    const sKids = s.children || [];
    const cKids = c.children || [];
    const common = Math.min(sKids.length, cKids.length);
    for (let i = 0; i < common; i++) {
      const found = compare(sKids[i], cKids[i], path.concat(i), suppress);
      if (found) return found;
    }
    return sKids.length === cKids.length ? null : { path, reason: 'children' };
  }
  return compare(server, client, [], false);
}
`,
          tests: String.raw`const el = (tag, attrs, ...children) => ({ tag, attrs, children });

test('identical trees match', () => {
  const tree = el('div', { id: 'a' }, el('p', null, 'Hi'), 'text');
  expect(findHydrationMismatch(tree, el('div', { id: 'a' }, el('p', null, 'Hi'), 'text'))).toBeNull();
});

test('reports different text with its path', () => {
  const server = el('div', null, el('p', null, 'Hi'), el('time', null, '10:00'));
  const client = el('div', null, el('p', null, 'Hi'), el('time', null, '10:01'));
  expect(findHydrationMismatch(server, client)).toEqual({ path: [1, 0], reason: 'text' });
});

test('reports a different tag or text versus element as type', () => {
  expect(findHydrationMismatch(el('div', null, el('p', null)), el('div', null, el('span', null)))).toEqual({ path: [0], reason: 'type' });
  expect(findHydrationMismatch(el('div', null, 'x'), el('div', null, el('b', null)))).toEqual({ path: [0], reason: 'type' });
});

test('compares attributes regardless of key order', () => {
  expect(findHydrationMismatch(el('a', { href: '/x', id: 1 }), el('a', { id: '1', href: '/x' }))).toBeNull();
  expect(findHydrationMismatch(el('a', { href: '/x' }), el('a', { href: '/y' }))).toEqual({ path: [], reason: 'attrs' });
  expect(findHydrationMismatch(el('a', { href: '/x' }), el('a', { href: '/x', target: '_blank' }))).toEqual({ path: [], reason: 'attrs' });
});

test('reports a different child count after the common prefix matches', () => {
  expect(findHydrationMismatch(el('ul', null, el('li', null, 'a')), el('ul', null, el('li', null, 'a'), el('li', null, 'b')))).toEqual({ path: [], reason: 'children' });
  expect(findHydrationMismatch(el('ul', null, el('li', null, 'a'), 'x'), el('ul', null, el('li', null, 'b')))).toEqual({ path: [0, 0], reason: 'text' });
});

test('suppressHydrationWarning skips attrs and direct text only', () => {
  const server = el('time', { title: 'server' }, 'now', el('b', null, 'deep'));
  const client = el('time', { title: 'client', suppressHydrationWarning: true }, 'later', el('b', null, 'deep'));
  expect(findHydrationMismatch(server, client)).toBeNull();
  const deeper = el('time', { suppressHydrationWarning: true }, 'later', el('b', null, 'changed'));
  expect(findHydrationMismatch(server, deeper)).toEqual({ path: [1, 0], reason: 'text' });
});
`,
          hints: [
            {
              ru: 'Рекурсивная функция `compare(s, c, path, suppressText)`: флаг приходит от родителя и действует только на прямых детей-строки.',
              en: 'A recursive `compare(s, c, path, suppressText)`: the flag comes from the parent and applies only to direct string children.',
            },
          ],
        },
      ],
    },
    {
      id: 'selective-hydration',
      title: { ru: 'Выборочная гидрация', en: 'Selective hydration' },
      summary: {
        ru: 'Как Suspense делит гидрацию на независимые части и почему клик меняет порядок их гидрации.',
        en: 'How Suspense splits hydration into independent parts and why a click changes their order.',
      },
      sources: [
        { title: 'React 18 — New Suspense SSR Architecture (working group)', url: 'https://github.com/reactwg/react-18/discussions/37' },
        { title: 'React — Suspense', url: 'https://react.dev/reference/react/Suspense' },
        { title: 'React — hydrateRoot', url: 'https://react.dev/reference/react-dom/client/hydrateRoot' },
      ],
      quiz: [
        {
          id: 'unit',
          kind: 'single',
          prompt: { ru: 'Что является единицей выборочной гидрации?', en: 'What is the unit of selective hydration?' },
          options: [
            { id: 'a', text: { ru: 'Отдельный DOM-узел', en: 'A single DOM node' } },
            { id: 'b', text: { ru: 'Граница `<Suspense>`', en: 'A `<Suspense>` boundary' } },
            { id: 'c', text: { ru: 'Маршрут целиком', en: 'A whole route' } },
            { id: 'd', text: { ru: 'Компонент с `useEffect`', en: 'A component with `useEffect`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'React гидрирует каждую границу `<Suspense>` независимо: граница, чей HTML или код ещё не пришёл, пропускается и гидрируется позже.',
            en: 'React hydrates each `<Suspense>` boundary independently: a boundary whose HTML or code has not arrived is skipped and hydrated later.',
          },
          difficulty: 1,
        },
        {
          id: 'click-unhydrated',
          kind: 'single',
          prompt: {
            ru: 'Пользователь кликает по кнопке внутри ещё не гидрированной границы. Что делает React 18+?',
            en: 'The user clicks a button inside a boundary that is not hydrated yet. What does React 18+ do?',
          },
          options: [
            { id: 'a', text: { ru: 'Игнорирует клик', en: 'Ignores the click' } },
            { id: 'b', text: { ru: 'Перезагружает страницу', en: 'Reloads the page' } },
            { id: 'c', text: { ru: 'Гидрирует эту границу вне очереди и воспроизводит клик', en: 'Hydrates that boundary out of turn and replays the click' } },
            { id: 'd', text: { ru: 'Ждёт, пока гидрируются все границы выше по документу', en: 'Waits until all boundaries earlier in the document hydrate' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'React запоминает дискретное событие, повышает приоритет границы (и её негидрированных предков), синхронно гидрирует её и воспроизводит клик. Остальные границы ждут своей очереди.',
            en: 'React records the discrete event, raises the priority of the boundary (and its unhydrated ancestors), hydrates it synchronously and replays the click. Other boundaries wait for their turn.',
          },
          difficulty: 2,
        },
        {
          id: 'parent-first',
          kind: 'single',
          prompt: {
            ru: 'Почему вложенная граница не может гидрироваться раньше родительской?',
            en: 'Why can a nested boundary not hydrate before its parent boundary?',
          },
          options: [
            { id: 'a', text: { ru: 'Родитель даёт контекст и место в дереве, без которых ребёнка нельзя согласовать', en: 'The parent provides the context and tree position without which the child cannot be reconciled' } },
            { id: 'b', text: { ru: 'Браузер загружает скрипты строго по порядку', en: 'The browser loads scripts strictly in order' } },
            { id: 'c', text: { ru: 'Так требует спецификация HTML', en: 'The HTML specification requires it' } },
            { id: 'd', text: { ru: 'Дочерняя граница всегда в отдельном чанке', en: 'The child boundary is always in a separate chunk' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Значения контекста, пропсы и положение в дереве ребёнок получает от родителя, поэтому путь гидрируется сверху вниз. Порядок загрузки скриптов и HTML-спецификация тут ни при чём.',
            en: 'The child gets context values, props and its tree position from the parent, so the path hydrates top-down. Script load order and the HTML specification are irrelevant here.',
          },
          difficulty: 2,
        },
        {
          id: 'boundary-placement',
          kind: 'multiple',
          prompt: {
            ru: 'Какие правила расстановки границ Suspense разумны?',
            en: 'Which rules for placing Suspense boundaries are sensible?',
          },
          options: [
            { id: 'a', text: { ru: 'Оборачивать медленные по данным части', en: 'Wrap parts that are slow because of data' } },
            { id: 'b', text: { ru: 'Оборачивать тяжёлые лениво загружаемые компоненты', en: 'Wrap heavy lazily loaded components' } },
            { id: 'c', text: { ru: 'Делать заглушку того же размера, что и контент', en: 'Size the fallback like the content' } },
            { id: 'd', text: { ru: 'Оборачивать каждый компонент отдельной границей', en: 'Wrap every component in its own boundary' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Границы нужны там, где есть ожидание данных или кода, а заглушка правильного размера не даёт сдвигов макета. Граница вокруг каждого компонента добавляет лишние заглушки и коммиты без пользы.',
            en: 'Boundaries belong where data or code is awaited, and a correctly sized fallback prevents layout shifts. A boundary around every component adds fallbacks and commits with no benefit.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'hydration-order',
          title: { ru: 'Порядок гидрации после клика', en: 'Hydration order after a click' },
          description: {
            ru: 'Напишите `hydrationOrder(boundaries, clickedId)`. `boundaries` — массив `{ id, parent }` в порядке документа (`parent` — id родительской границы или `null`; родитель всегда идёт раньше детей).\n\nВерните массив id в порядке гидрации: сначала цепочка от самого внешнего предка до границы `clickedId` (включительно), затем все остальные в порядке документа. Если `clickedId` равен `null` или не найден — просто порядок документа.',
            en: 'Write `hydrationOrder(boundaries, clickedId)`. `boundaries` is an array of `{ id, parent }` in document order (`parent` is the id of the parent boundary or `null`; a parent always comes before its children).\n\nReturn the ids in hydration order: first the chain from the outermost ancestor down to `clickedId` (inclusive), then all the rest in document order. If `clickedId` is `null` or not found, return document order.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function hydrationOrder(boundaries, clickedId) {\n  // your code\n}\n',
          solution: String.raw`function hydrationOrder(boundaries, clickedId) {
  const byId = new Map(boundaries.map((boundary) => [boundary.id, boundary]));
  const first = [];
  for (let current = byId.get(clickedId); current; current = byId.get(current.parent)) {
    first.unshift(current.id);
  }
  const rest = boundaries.map((boundary) => boundary.id).filter((id) => !first.includes(id));
  return first.concat(rest);
}
`,
          tests: String.raw`const tree = [
  { id: 'nav', parent: null },
  { id: 'feed', parent: null },
  { id: 'post', parent: 'feed' },
  { id: 'comments', parent: 'post' },
  { id: 'sidebar', parent: null },
];

test('without a click hydrates in document order', () => {
  expect(hydrationOrder(tree, null)).toEqual(['nav', 'feed', 'post', 'comments', 'sidebar']);
});

test('a click on a top-level boundary moves it first', () => {
  expect(hydrationOrder(tree, 'sidebar')).toEqual(['sidebar', 'nav', 'feed', 'post', 'comments']);
});

test('a click on a nested boundary hydrates its ancestors first, outermost first', () => {
  expect(hydrationOrder(tree, 'comments')).toEqual(['feed', 'post', 'comments', 'nav', 'sidebar']);
});

test('an unknown id falls back to document order', () => {
  expect(hydrationOrder(tree, 'missing')).toEqual(['nav', 'feed', 'post', 'comments', 'sidebar']);
});
`,
          hints: [
            {
              ru: 'Поднимитесь от нажатой границы по `parent`, добавляя id в начало массива.',
              en: 'Walk up from the clicked boundary through `parent`, adding ids to the front of an array.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'request-timeline',
      kind: 'single',
      prompt: {
        ru: 'Страница со стримингом и выборочной гидрацией. В каком порядке обычно происходят события?',
        en: 'A page with streaming and selective hydration. In which order do events usually happen?',
      },
      options: [
        { id: 'a', text: { ru: 'Оболочка → заглушки видны → поздний HTML подменяет заглушки → границы гидрируются по готовности', en: 'Shell, fallbacks visible, late HTML replaces fallbacks, boundaries hydrate as they become ready' } },
        { id: 'b', text: { ru: 'Все данные → весь HTML → весь JS → гидрация всего сразу', en: 'All data, all HTML, all JS, hydration of everything at once' } },
        { id: 'c', text: { ru: 'JS загружается → клиент запрашивает данные → рендер', en: 'JS loads, the client requests data, render' } },
        { id: 'd', text: { ru: 'Гидрация → оболочка → поздний HTML', en: 'Hydration, shell, late HTML' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Стриминг отправляет оболочку с заглушками сразу и досылает готовые границы; выборочная гидрация оживляет каждую границу, как только у неё есть HTML и код. Вариант «всё, потом всё» — это SSR до React 18, а «JS, потом данные» — CSR.',
        en: 'Streaming sends the shell with fallbacks at once and adds ready boundaries later; selective hydration activates each boundary as soon as it has HTML and code. "All, then all" is SSR before React 18, and "JS, then data" is CSR.',
      },
      difficulty: 2,
    },
    {
      id: 'reduce-hydration-cost',
      kind: 'multiple',
      prompt: { ru: 'Что уменьшает стоимость гидрации?', en: 'What reduces the cost of hydration?' },
      options: [
        { id: 'a', text: { ru: 'Перенос неинтерактивных частей в Server Components', en: 'Moving non-interactive parts to Server Components' } },
        { id: 'b', text: { ru: 'Границы Suspense вокруг тяжёлых частей', en: 'Suspense boundaries around heavy parts' } },
        { id: 'c', text: { ru: 'Замена SSR на SSG для того же дерева компонентов', en: 'Replacing SSR with SSG for the same component tree' } },
        { id: 'd', text: { ru: 'Рендер всего контента в `useEffect`', en: 'Rendering all content in `useEffect`' } },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: 'Server Components не гидрируются, а Suspense делит гидрацию на части с приоритетами. SSG меняет только время генерации HTML — гидрировать то же дерево всё равно придётся. Рендер в `useEffect` убирает серверный контент и ухудшает LCP.',
        en: 'Server Components do not hydrate, and Suspense splits hydration into prioritised parts. SSG only changes when the HTML is generated; the same tree still hydrates. Rendering in `useEffect` removes server content and hurts LCP.',
      },
      difficulty: 2,
    },
    {
      id: 'mismatch-scope',
      kind: 'single',
      prompt: {
        ru: 'Текст внутри одной из границ Suspense не совпал при гидрации. Что React перерисует на клиенте?',
        en: 'Text inside one Suspense boundary did not match during hydration. What does React re-render on the client?',
      },
      options: [
        { id: 'a', text: { ru: 'Всю страницу', en: 'The whole page' } },
        { id: 'b', text: { ru: 'Ближайшую границу Suspense', en: 'The nearest Suspense boundary' } },
        { id: 'c', text: { ru: 'Только этот текстовый узел без предупреждения', en: 'Only that text node, without a warning' } },
        { id: 'd', text: { ru: 'Ничего: серверный текст остаётся', en: 'Nothing: the server text stays' } },
      ],
      correct: ['b'],
      explanation: {
        ru: 'React выбрасывает серверный HTML до ближайшей границы Suspense и рендерит её на клиенте; без границ откатывается весь корень. Поэтому границы — ещё и единицы восстановления.',
        en: 'React discards the server HTML up to the nearest Suspense boundary and renders it on the client; without boundaries the whole root falls back. That is why boundaries are also recovery units.',
      },
      difficulty: 3,
    },
    {
      id: 'choose-strategy',
      kind: 'single',
      prompt: {
        ru: 'Каталог товаров одинаков для всех, цены меняются несколько раз в день, а в шапке — имя пользователя из cookie. Какое сочетание подходит лучше?',
        en: 'A product catalogue is the same for everyone, prices change a few times a day, and the header shows the user name from a cookie. Which combination fits best?',
      },
      options: [
        { id: 'a', text: { ru: 'Полный CSR', en: 'Full CSR' } },
        { id: 'b', text: { ru: 'Блокирующий SSR всего маршрута на каждый запрос', en: 'Blocking SSR of the whole route per request' } },
        { id: 'c', text: { ru: 'Кэшированный каталог с ревалидацией в оболочке и стриминг шапки через Suspense', en: 'A cached catalogue with revalidation in the shell and the header streamed through Suspense' } },
        { id: 'd', text: { ru: 'SSG без ревалидации', en: 'SSG without revalidation' } },
      ],
      correct: ['c'],
      explanation: {
        ru: 'Общий каталог можно кэшировать с ревалидацией и отдавать в статической оболочке, а персональную шапку — стримить в границу Suspense. Блокирующий SSR платит рендером за общий контент, SSG без ревалидации отстаёт по ценам, CSR медленно показывает контент.',
        en: 'The shared catalogue can be cached with revalidation and served in the static shell, while the personal header streams into a Suspense boundary. Blocking SSR pays a render for shared content, SSG without revalidation goes stale on prices, and CSR shows content late.',
      },
      difficulty: 2,
    },
  ],
};
