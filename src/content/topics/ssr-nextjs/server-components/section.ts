import type { SectionDef } from '../../../types';

export const serverComponents: SectionDef = {
  id: 'server-components',
  title: { ru: 'React Server Components', en: 'React Server Components' },
  summary: {
    ru: 'Что выполняется на сервере и что в браузере, RSC payload, граница `use client`, сериализация пропсов и безопасность данных.',
    en: 'What runs on the server and what in the browser, the RSC payload, the `use client` boundary, prop serialisation and data security.',
  },
  articles: [
    {
      id: 'rsc-model',
      title: { ru: 'Модель Server Components', en: 'The Server Components model' },
      summary: {
        ru: 'Server и Client Components, RSC payload и что происходит при запросе и навигации в Next.js.',
        en: 'Server and Client Components, the RSC payload and what happens on a request and a navigation in Next.js.',
      },
      sources: [
        { title: 'React — Server Components', url: 'https://react.dev/reference/rsc/server-components' },
        { title: 'Next.js — Server and Client Components', url: 'https://nextjs.org/docs/app/getting-started/server-and-client-components' },
      ],
      quiz: [
        {
          id: 'ssr-vs-rsc',
          kind: 'single',
          prompt: { ru: 'Чем Server Component отличается от компонента, отрендеренного через SSR?', en: 'How does a Server Component differ from a component rendered with SSR?' },
          options: [
            { id: 'a', text: { ru: 'Код Server Component никогда не выполняется в браузере, даже при гидрации', en: 'The code of a Server Component never runs in the browser, not even during hydration' } },
            { id: 'b', text: { ru: 'Server Component рендерится быстрее, но тоже гидрируется', en: 'A Server Component renders faster but also hydrates' } },
            { id: 'c', text: { ru: 'SSR работает только в Pages Router', en: 'SSR works only in the Pages Router' } },
            { id: 'd', text: { ru: 'Разницы нет, это два названия одного механизма', en: 'There is no difference; these are two names for one mechanism' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'SSR даёт HTML из любых компонентов, а затем их код гидрируется в браузере. Server Component выполняется только на сервере, его код не попадает в бандл и не гидрируется. Client Components в App Router тоже проходят SSR.',
            en: 'SSR produces HTML from any components, and their code then hydrates in the browser. A Server Component runs only on the server; its code is not in the bundle and does not hydrate. Client Components in the App Router go through SSR too.',
          },
          difficulty: 1,
        },
        {
          id: 'payload-contents',
          kind: 'multiple',
          prompt: { ru: 'Что содержит RSC payload?', en: 'What does the RSC payload contain?' },
          options: [
            { id: 'a', text: { ru: 'Результат рендера Server Components', en: 'The rendered output of Server Components' } },
            { id: 'b', text: { ru: 'Ссылки на модули Client Components и их пропсы', en: 'References to Client Component modules and their props' } },
            { id: 'c', text: { ru: 'Исходный код Server Components', en: 'The source code of Server Components' } },
            { id: 'd', text: { ru: 'Данные промисов, досылаемые по мере разрешения', en: 'Promise data streamed as it resolves' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Payload описывает результат рендера: элементы Server Components, плейсхолдеры клиентских компонентов со ссылкой на модуль и пропсами, а также потоковые данные промисов. Код Server Components в него не попадает — в этом и смысл модели.',
            en: 'The payload describes the render result: Server Component elements, client placeholders with a module reference and props, and streamed promise data. Server Component code is not included; that is the point of the model.',
          },
          difficulty: 2,
        },
        {
          id: 'navigation-fetch',
          kind: 'single',
          prompt: { ru: 'Что загружает браузер при клиентской навигации в App Router?', en: 'What does the browser fetch on a client-side navigation in the App Router?' },
          options: [
            { id: 'a', text: { ru: 'Полный HTML новой страницы', en: 'The full HTML of the new page' } },
            { id: 'b', text: { ru: 'RSC payload нового маршрута', en: 'The RSC payload of the new route' } },
            { id: 'c', text: { ru: 'JSON от `getServerSideProps`', en: 'JSON from `getServerSideProps`' } },
            { id: 'd', text: { ru: 'Ничего: всё уже есть в бандле', en: 'Nothing: everything is already in the bundle' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'HTML нужен только при первой загрузке. При навигации роутер запрашивает (или берёт из prefetch) RSC payload и вливает его в дерево, сохраняя состояние общих макетов. `getServerSideProps` относится к Pages Router.',
            en: 'HTML is needed only on the first load. On navigation the router fetches (or takes from a prefetch) the RSC payload and merges it into the tree, keeping the state of shared layouts. `getServerSideProps` belongs to the Pages Router.',
          },
          difficulty: 1,
        },
        {
          id: 'async-components',
          kind: 'single',
          prompt: { ru: 'Какой компонент может быть объявлен как `async function` и ждать данные через `await`?', en: 'Which component can be declared as an `async function` and `await` data?' },
          options: [
            { id: 'a', text: { ru: 'Только Server Component', en: 'Only a Server Component' } },
            { id: 'b', text: { ru: 'Только Client Component', en: 'Only a Client Component' } },
            { id: 'c', text: { ru: 'Любой компонент', en: 'Any component' } },
            { id: 'd', text: { ru: 'Никакой: нужен `useEffect`', en: 'None: `useEffect` is required' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Асинхронные компоненты поддерживаются только на сервере: рендер приостанавливается и продолжается в потоке. Client Component читает промис, переданный с сервера, через `use()`.',
            en: 'Async components are supported only on the server: the render suspends and continues in the stream. A Client Component reads a promise passed from the server with `use()`.',
          },
          difficulty: 1,
        },
        {
          id: 'use-client-misconception',
          kind: 'single',
          prompt: { ru: 'Какое утверждение о `\'use client\'` верно?', en: 'Which statement about `\'use client\'` is true?' },
          options: [
            { id: 'a', text: { ru: 'Компонент рендерится только в браузере и не попадает в HTML', en: 'The component renders only in the browser and is not in the HTML' } },
            { id: 'b', text: { ru: 'Директива нужна в каждом файле клиентского поддерева', en: 'The directive is needed in every file of the client subtree' } },
            { id: 'c', text: { ru: 'Модуль и его импорты попадают в клиентский бандл, а компонент всё равно рендерится на сервере для HTML', en: 'The module and its imports go into the client bundle, and the component still renders on the server for HTML' } },
            { id: 'd', text: { ru: 'Компонент не может получать пропсы от Server Components', en: 'The component cannot receive props from Server Components' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Директива отмечает вход в клиентский граф: файл и всё, что он импортирует, едут в бандл. HTML для такого компонента всё равно рендерится на сервере, и сериализуемые пропсы от Server Components он получает.',
            en: 'The directive marks the entry into the client graph: the file and everything it imports go to the bundle. HTML for such a component is still rendered on the server, and it receives serializable props from Server Components.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'module-graph-boundaries',
          title: { ru: 'Границы клиентского графа', en: 'Client graph boundaries' },
          description: {
            ru: 'Напишите `analyzeModuleGraph(graph, entry)`. `graph` — объект `{ [path]: { client: boolean, imports: string[] } }`, где `client: true` значит, что файл начинается с `\'use client\'`. `entry` — серверный входной модуль (страница).\n\nВерните `{ boundaries, clientBundle, serverOnly }` — три массива путей, отсортированных по алфавиту:\n- `boundaries` — клиентские модули, которые импортируются из серверного графа (вход в клиентский граф);\n- `clientBundle` — всё, что достижимо из границ (включая сами границы), независимо от директив;\n- `serverOnly` — модули серверного графа, которые не попали в клиентский бандл.\n\nСерверный граф — модули, достижимые из `entry`, не проходя через клиентский модуль. Графы могут содержать циклы.',
            en: 'Write `analyzeModuleGraph(graph, entry)`. `graph` is an object `{ [path]: { client: boolean, imports: string[] } }`, where `client: true` means the file starts with `\'use client\'`. `entry` is the server entry module (a page).\n\nReturn `{ boundaries, clientBundle, serverOnly }`, three arrays of paths sorted alphabetically:\n- `boundaries`: client modules imported from the server graph (the entries into the client graph);\n- `clientBundle`: everything reachable from the boundaries (including the boundaries), regardless of directives;\n- `serverOnly`: server graph modules that did not end up in the client bundle.\n\nThe server graph is the modules reachable from `entry` without passing through a client module. Graphs may contain cycles.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function analyzeModuleGraph(graph, entry) {\n  // your code\n}\n',
          solution: String.raw`function analyzeModuleGraph(graph, entry) {
  const serverGraph = new Set();
  const boundaries = new Set();
  const clientBundle = new Set();

  function visitClient(path) {
    if (clientBundle.has(path)) return;
    clientBundle.add(path);
    graph[path].imports.forEach(visitClient);
  }

  function visitServer(path) {
    if (serverGraph.has(path) || boundaries.has(path)) return;
    const mod = graph[path];
    if (mod.client) {
      boundaries.add(path);
      visitClient(path);
      return;
    }
    serverGraph.add(path);
    mod.imports.forEach(visitServer);
  }

  visitServer(entry);
  const sorted = (items) => Array.from(items).sort();
  return {
    boundaries: sorted(boundaries),
    clientBundle: sorted(clientBundle),
    serverOnly: sorted(Array.from(serverGraph).filter((path) => !clientBundle.has(path))),
  };
}
`,
          tests: String.raw`const graph = {
  'page': { client: false, imports: ['db', 'header', 'format'] },
  'db': { client: false, imports: [] },
  'header': { client: false, imports: ['search', 'logo'] },
  'logo': { client: false, imports: [] },
  'search': { client: true, imports: ['format', 'debounce'] },
  'debounce': { client: false, imports: [] },
  'format': { client: false, imports: [] },
};

test('finds boundaries, the client bundle and server-only modules', () => {
  expect(analyzeModuleGraph(graph, 'page')).toEqual({
    boundaries: ['search'],
    clientBundle: ['debounce', 'format', 'search'],
    serverOnly: ['db', 'header', 'logo', 'page'],
  });
});

test('a module used by both sides is in the bundle, not server-only', () => {
  const result = analyzeModuleGraph(graph, 'page');
  expect(result.clientBundle).toContain('format');
  expect(result.serverOnly).not.toContain('format');
});

test('a client module importing another client module is not a new boundary', () => {
  const g = {
    page: { client: false, imports: ['modal'] },
    modal: { client: true, imports: ['button'] },
    button: { client: true, imports: [] },
  };
  expect(analyzeModuleGraph(g, 'page')).toEqual({ boundaries: ['modal'], clientBundle: ['button', 'modal'], serverOnly: ['page'] });
});

test('handles cycles', () => {
  const g = {
    page: { client: false, imports: ['a'] },
    a: { client: false, imports: ['page', 'widget'] },
    widget: { client: true, imports: ['helper'] },
    helper: { client: false, imports: ['widget'] },
  };
  expect(analyzeModuleGraph(g, 'page')).toEqual({ boundaries: ['widget'], clientBundle: ['helper', 'widget'], serverOnly: ['a', 'page'] });
});
`,
          hints: [
            {
              ru: 'Два обхода: серверный останавливается на клиентских модулях и запускает клиентский обход, который идёт по всем импортам.',
              en: 'Two traversals: the server one stops at client modules and starts the client one, which follows all imports.',
            },
          ],
        },
      ],
    },
    {
      id: 'client-boundary',
      title: { ru: 'Граница use client и сериализация', en: 'The use client boundary and serialisation' },
      summary: {
        ru: 'Что отмечает `use client`, какие пропсы пересекают границу и как вкладывать серверные компоненты в клиентские.',
        en: 'What `use client` marks, which props cross the boundary and how to nest server components inside client ones.',
      },
      sources: [
        { title: 'React — use client', url: 'https://react.dev/reference/rsc/use-client' },
        { title: 'Next.js — Server and Client Components', url: 'https://nextjs.org/docs/app/getting-started/server-and-client-components' },
      ],
      quiz: [
        {
          id: 'serializable-props',
          kind: 'multiple',
          prompt: { ru: 'Какие пропсы Server Component может передать Client Component?', en: 'Which props can a Server Component pass to a Client Component?' },
          options: [
            { id: 'a', text: { ru: 'Объект `Date`', en: 'A `Date` object' } },
            { id: 'b', text: { ru: 'Обычную стрелочную функцию-обработчик', en: 'A regular arrow function handler' } },
            { id: 'c', text: { ru: 'Промис, который клиент прочитает через `use()`', en: 'A promise that the client reads with `use()`' } },
            { id: 'd', text: { ru: 'Экземпляр собственного класса `User`', en: 'An instance of your own `User` class' } },
            { id: 'e', text: { ru: 'Server Function из файла с `\'use server\'`', en: 'A Server Function from a `\'use server\'` file' } },
          ],
          correct: ['a', 'c', 'e'],
          explanation: {
            ru: '`Date`, промисы и Server Functions входят в список сериализуемых типов React; Server Function передаётся как ссылка. Обычные функции и экземпляры классов сериализовать нельзя — React выдаст ошибку.',
            en: '`Date`, promises and Server Functions are on the list of types React can serialize; a Server Function travels as a reference. Regular functions and class instances cannot be serialized, and React throws.',
          },
          difficulty: 2,
        },
        {
          id: 'server-in-client',
          kind: 'single',
          prompt: {
            ru: 'Нужно показать асинхронный серверный `<Cart />` внутри клиентского `<Modal>`. Как это сделать?',
            en: 'You need to show an async server `<Cart />` inside a client `<Modal>`. How?',
          },
          options: [
            { id: 'a', text: { ru: 'Импортировать `Cart` в файле `Modal`', en: 'Import `Cart` in the `Modal` file' } },
            { id: 'b', text: { ru: 'В серверном родителе написать `<Modal><Cart /></Modal>`', en: 'Write `<Modal><Cart /></Modal>` in the server parent' } },
            { id: 'c', text: { ru: 'Добавить `\'use client\'` в `Cart`', en: 'Add `\'use client\'` to `Cart`' } },
            { id: 'd', text: { ru: 'Это невозможно', en: 'It is impossible' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Серверный родитель рендерит `Cart` на сервере и передаёт результат в `Modal` как `children`. Импорт из клиентского файла затянул бы `Cart` в бандл, а `\'use client\'` лишил бы его `async` и серверного доступа к данным.',
            en: 'The server parent renders `Cart` on the server and passes the result to `Modal` as `children`. An import from the client file would pull `Cart` into the bundle, and `\'use client\'` would take away `async` and server data access.',
          },
          difficulty: 2,
        },
        {
          id: 'boundary-placement',
          kind: 'single',
          prompt: {
            ru: 'В серверном макете есть поле поиска с состоянием. Где лучше поставить `\'use client\'`?',
            en: 'A server layout contains a search field with state. Where should `\'use client\'` go?',
          },
          options: [
            { id: 'a', text: { ru: 'В корневой `layout.tsx`', en: 'In the root `layout.tsx`' } },
            { id: 'b', text: { ru: 'В файл компонента `SearchBar`', en: 'In the `SearchBar` component file' } },
            { id: 'c', text: { ru: 'В каждый файл, который импортирует `SearchBar`', en: 'In every file that imports `SearchBar`' } },
            { id: 'd', text: { ru: 'В `next.config.ts`', en: 'In `next.config.ts`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Граница ставится как можно ниже: только интерактивный `SearchBar` становится клиентским, а остальной макет остаётся серверным и не добавляет JavaScript. Директива в макете перенесла бы в бандл всё дерево под ним.',
            en: 'The boundary goes as low as possible: only the interactive `SearchBar` becomes client code, and the rest of the layout stays on the server and adds no JavaScript. The directive in the layout would move its whole subtree to the bundle.',
          },
          difficulty: 1,
        },
        {
          id: 'context-provider',
          kind: 'single',
          prompt: {
            ru: 'Как передать значение контекста React всему приложению в App Router?',
            en: 'How do you provide a React context value to the whole app in the App Router?',
          },
          options: [
            { id: 'a', text: { ru: 'Вызвать `createContext` в Server Component и обернуть `children`', en: 'Call `createContext` in a Server Component and wrap `children`' } },
            { id: 'b', text: { ru: 'Сделать клиентский компонент-провайдер и отрендерить его в серверном макете вокруг `children`', en: 'Create a client provider component and render it in the server layout around `children`' } },
            { id: 'c', text: { ru: 'Передать значение через `cookies()`', en: 'Pass the value through `cookies()`' } },
            { id: 'd', text: { ru: 'Сделать корневой макет клиентским целиком', en: 'Make the whole root layout a client component' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Контекст существует только в клиентских компонентах. Провайдер с `\'use client\'` получает остальное дерево как `children`, и серверные части внутри остаются серверными. Делать клиентским весь макет не нужно.',
            en: 'Context exists only in client components. A provider with `\'use client\'` receives the rest of the tree as `children`, and the server parts inside stay on the server. Turning the whole layout into client code is unnecessary.',
          },
          difficulty: 2,
        },
        {
          id: 'server-function-reference',
          kind: 'single',
          prompt: {
            ru: 'Server Function передана пропсом в Client Component. Что произойдёт при её вызове в браузере?',
            en: 'A Server Function is passed as a prop to a Client Component. What happens when it is called in the browser?',
          },
          options: [
            { id: 'a', text: { ru: 'Код функции выполнится в браузере', en: 'The function code runs in the browser' } },
            { id: 'b', text: { ru: 'Браузер отправит запрос на сервер по идентификатору функции, и она выполнится там', en: 'The browser sends a request to the server by the function id, and it runs there' } },
            { id: 'c', text: { ru: 'Ошибка: функции нельзя вызывать на клиенте', en: 'An error: functions cannot be called on the client' } },
            { id: 'd', text: { ru: 'Функция выполнится при следующей сборке', en: 'The function runs at the next build' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Через границу идёт не код, а ссылка на функцию. Вызов превращается в сетевой запрос (POST) к серверу, где функция выполняется и возвращает сериализуемый результат.',
            en: 'What crosses the boundary is a reference, not code. The call becomes a network request (POST) to the server, where the function runs and returns a serializable result.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'serialize-props',
          title: { ru: 'Сериализация пропсов через границу', en: 'Serialising props across the boundary' },
          description: {
            ru: 'Напишите `serializeProps(props)`, которая готовит пропсы к передаче в Client Component и возвращает JSON-совместимое значение.\n\n- `string`, `boolean`, `number`, `null` — как есть; массивы и простые объекты (прототип `Object.prototype`) — рекурсивно.\n- `undefined` → `{ $: \'undefined\' }`; `bigint` → `{ $: \'bigint\', value: \'<строка>\' }`; `Date` → `{ $: \'date\', value: <toISOString()> }`.\n- `Map` → `{ $: \'map\', entries: [[k, v], …] }`; `Set` → `{ $: \'set\', values: […] }` (ключи и значения рекурсивно).\n- Символ из `Symbol.for(key)` → `{ $: \'symbol\', key }`.\n- Функция с `$$typeof === Symbol.for(\'react.server.reference\')` → `{ $: \'server-reference\', id: fn.$$id }`.\n- Всё остальное (обычные функции, незарегистрированные символы, экземпляры классов, объекты с прототипом `null`) — `TypeError`, в сообщении которого есть путь: `props`, `props.user.name`, `props.items[2]`.',
            en: 'Write `serializeProps(props)` that prepares props for a Client Component and returns a JSON-compatible value.\n\n- `string`, `boolean`, `number`, `null` stay as they are; arrays and plain objects (prototype `Object.prototype`) recursively.\n- `undefined` becomes `{ $: \'undefined\' }`; `bigint` becomes `{ $: \'bigint\', value: \'<string>\' }`; `Date` becomes `{ $: \'date\', value: <toISOString()> }`.\n- `Map` becomes `{ $: \'map\', entries: [[k, v], …] }`; `Set` becomes `{ $: \'set\', values: […] }` (keys and values recursively).\n- A symbol from `Symbol.for(key)` becomes `{ $: \'symbol\', key }`.\n- A function with `$$typeof === Symbol.for(\'react.server.reference\')` becomes `{ $: \'server-reference\', id: fn.$$id }`.\n- Anything else (regular functions, unregistered symbols, class instances, objects with a `null` prototype) throws a `TypeError` whose message contains the path: `props`, `props.user.name`, `props.items[2]`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function serializeProps(props) {\n  // your code\n}\n',
          solution: String.raw`const SERVER_REFERENCE = Symbol.for('react.server.reference');

function serializeProps(props) {
  function walk(value, path) {
    if (value === null || typeof value === 'string' || typeof value === 'boolean' || typeof value === 'number') return value;
    if (value === undefined) return { $: 'undefined' };
    if (typeof value === 'bigint') return { $: 'bigint', value: value.toString() };
    if (typeof value === 'symbol') {
      const key = Symbol.keyFor(value);
      if (key === undefined) throw new TypeError(path + ': only symbols from Symbol.for can be serialized');
      return { $: 'symbol', key };
    }
    if (typeof value === 'function') {
      if (value.$$typeof === SERVER_REFERENCE) return { $: 'server-reference', id: value.$$id };
      throw new TypeError(path + ': functions cannot be passed to Client Components');
    }
    if (Array.isArray(value)) return value.map((item, index) => walk(item, path + '[' + index + ']'));
    if (value instanceof Date) return { $: 'date', value: value.toISOString() };
    if (value instanceof Map) {
      return { $: 'map', entries: Array.from(value, ([key, item], index) => [walk(key, path + '[' + index + '].key'), walk(item, path + '[' + index + '].value')]) };
    }
    if (value instanceof Set) return { $: 'set', values: Array.from(value, (item, index) => walk(item, path + '[' + index + ']')) };
    if (Object.getPrototypeOf(value) !== Object.prototype) {
      throw new TypeError(path + ': only plain objects can be passed to Client Components');
    }
    const out = {};
    for (const key of Object.keys(value)) out[key] = walk(value[key], path + '.' + key);
    return out;
  }
  return walk(props, 'props');
}
`,
          tests: String.raw`test('keeps primitives and walks plain objects and arrays', () => {
  expect(serializeProps({ title: 'Hi', count: 2, ok: true, none: null, tags: ['a', 'b'], nested: { x: 1 } })).toEqual({
    title: 'Hi', count: 2, ok: true, none: null, tags: ['a', 'b'], nested: { x: 1 },
  });
});

test('encodes undefined, bigint and Date', () => {
  expect(serializeProps({ a: undefined, big: 10n, at: new Date('2026-01-02T03:04:05.000Z') })).toEqual({
    a: { $: 'undefined' },
    big: { $: 'bigint', value: '10' },
    at: { $: 'date', value: '2026-01-02T03:04:05.000Z' },
  });
});

test('encodes Map, Set and registered symbols', () => {
  expect(serializeProps({ m: new Map([['k', new Date(0)]]), s: new Set([1, 2]), sym: Symbol.for('app.kind') })).toEqual({
    m: { $: 'map', entries: [['k', { $: 'date', value: '1970-01-01T00:00:00.000Z' }]] },
    s: { $: 'set', values: [1, 2] },
    sym: { $: 'symbol', key: 'app.kind' },
  });
});

test('passes Server Functions as references', () => {
  const save = async () => {};
  save.$$typeof = Symbol.for('react.server.reference');
  save.$$id = 'actions#save';
  expect(serializeProps({ onSave: save })).toEqual({ onSave: { $: 'server-reference', id: 'actions#save' } });
});

test('rejects functions with the path in the message', () => {
  expect(() => serializeProps({ onClick: () => {} })).toThrow(/props\.onClick/);
  expect(() => serializeProps({ items: [1, 2, () => {}] })).toThrow(/props\.items\[2\]/);
  expect(() => serializeProps({ items: [() => {}] })).toThrow(TypeError);
});

test('rejects class instances, null-prototype objects and unregistered symbols', () => {
  class User { constructor() { this.name = 'Ann'; } }
  expect(() => serializeProps({ user: new User() })).toThrow(/props\.user/);
  expect(() => serializeProps({ dict: Object.create(null) })).toThrow(/props\.dict/);
  expect(() => serializeProps({ meta: { tag: Symbol('local') } })).toThrow(/props\.meta\.tag/);
});
`,
          hints: [
            {
              ru: 'Порядок проверок важен: сначала примитивы и функции, затем `Array`, `Date`, `Map`, `Set`, и только потом проверка прототипа.',
              en: 'The order of checks matters: primitives and functions first, then `Array`, `Date`, `Map`, `Set`, and only then the prototype check.',
            },
            {
              ru: '`Symbol.keyFor(sym)` возвращает `undefined` для символов, созданных без `Symbol.for`.',
              en: '`Symbol.keyFor(sym)` returns `undefined` for symbols created without `Symbol.for`.',
            },
          ],
        },
      ],
    },
    {
      id: 'server-only-data',
      title: { ru: 'Серверный код и безопасность данных', en: 'Server-only code and data security' },
      summary: {
        ru: 'Переменные окружения, `server-only`, слой доступа к данным, taint API и почему Server Functions — публичные эндпоинты.',
        en: 'Environment variables, `server-only`, a data access layer, taint APIs and why Server Functions are public endpoints.',
      },
      sources: [
        { title: 'Next.js — Data Security', url: 'https://nextjs.org/docs/app/guides/data-security' },
        { title: 'Next.js — Environment Variables', url: 'https://nextjs.org/docs/app/guides/environment-variables' },
        { title: 'React — experimental_taintObjectReference', url: 'https://react.dev/reference/react/experimental_taintObjectReference' },
      ],
      quiz: [
        {
          id: 'public-env',
          kind: 'single',
          prompt: {
            ru: 'Значение `NEXT_PUBLIC_API_URL` поменяли в окружении продакшена без пересборки. Что увидит клиентский код?',
            en: '`NEXT_PUBLIC_API_URL` was changed in the production environment without a rebuild. What does client code see?',
          },
          options: [
            { id: 'a', text: { ru: 'Новое значение', en: 'The new value' } },
            { id: 'b', text: { ru: 'Старое значение, встроенное при сборке', en: 'The old value inlined at build time' } },
            { id: 'c', text: { ru: '`undefined`', en: '`undefined`' } },
            { id: 'd', text: { ru: 'Ошибку при загрузке страницы', en: 'An error on page load' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Переменные с префиксом `NEXT_PUBLIC_` подставляются в бандл литералами во время `next build`. После сборки бандл уже не читает окружение, поэтому нужна пересборка.',
            en: 'Variables with the `NEXT_PUBLIC_` prefix are inlined into the bundle as literals during `next build`. After the build the bundle no longer reads the environment, so a rebuild is required.',
          },
          difficulty: 1,
        },
        {
          id: 'server-only-package',
          kind: 'single',
          prompt: {
            ru: 'Модуль начинается с `import \'server-only\'`, и его импортировали в Client Component. Что произойдёт?',
            en: 'A module starts with `import \'server-only\'` and a Client Component imports it. What happens?',
          },
          options: [
            { id: 'a', text: { ru: 'Сборка упадёт с ошибкой', en: 'The build fails with an error' } },
            { id: 'b', text: { ru: 'Модуль тихо заменится пустым', en: 'The module is silently replaced with an empty one' } },
            { id: 'c', text: { ru: 'Модуль выполнится на сервере, а клиент получит результат', en: 'The module runs on the server and the client gets the result' } },
            { id: 'd', text: { ru: 'Ничего: это просто комментарий для разработчиков', en: 'Nothing: it is just a comment for developers' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Пакет `server-only` нужен ровно для этого: импорт из клиентского графа ломает сборку, и серверный код не попадает в браузер. Автоматического превращения импорта в серверный вызов нет.',
            en: 'The `server-only` package exists exactly for this: an import from the client graph breaks the build, so server code never reaches the browser. There is no automatic conversion of the import into a server call.',
          },
          difficulty: 1,
        },
        {
          id: 'action-auth',
          kind: 'multiple',
          prompt: {
            ru: 'Что обязательно делать внутри Server Function, которая меняет данные?',
            en: 'What must a Server Function that mutates data do inside itself?',
          },
          options: [
            { id: 'a', text: { ru: 'Проверять аргументы, пришедшие от клиента', en: 'Validate the arguments that came from the client' } },
            { id: 'b', text: { ru: 'Проверять сессию и права пользователя', en: 'Check the session and user permissions' } },
            { id: 'c', text: { ru: 'Полагаться на то, что страница уже проверила права', en: 'Rely on the page having already checked permissions' } },
            { id: 'd', text: { ru: 'Возвращать только нужные клиенту данные', en: 'Return only the data the client needs' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Server Function — публичный POST-эндпоинт: её можно вызвать напрямую, минуя страницу и даже Proxy, если сопоставление путей изменилось. Поэтому проверка аргументов и прав — внутри функции, а возвращаемые данные минимальны.',
            en: 'A Server Function is a public POST endpoint: it can be called directly, bypassing the page and even Proxy if the path matching changes. So argument and permission checks live inside the function, and the returned data is minimal.',
          },
          difficulty: 2,
        },
        {
          id: 'dto',
          kind: 'single',
          prompt: {
            ru: 'Server Component передаёт в клиентский `<Profile user={user} />` всю строку из ORM, а интерфейс показывает только имя. В чём проблема?',
            en: 'A Server Component passes the whole ORM row to a client `<Profile user={user} />`, and the UI shows only the name. What is the problem?',
          },
          options: [
            { id: 'a', text: { ru: 'Никакой: лишние поля не отображаются', en: 'None: the extra fields are not displayed' } },
            { id: 'b', text: { ru: 'Все поля строки попадают в RSC payload и видны в браузере', en: 'All fields of the row go into the RSC payload and are visible in the browser' } },
            { id: 'c', text: { ru: 'Страница перестанет кэшироваться', en: 'The page stops being cached' } },
            { id: 'd', text: { ru: 'Это вызовет hydration mismatch', en: 'It causes a hydration mismatch' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Пропсы Client Component сериализуются целиком, и любой может прочитать их в сетевом ответе. Решение — DTO со списком нужных полей из слоя доступа к данным.',
            en: 'Client Component props are serialized in full, and anyone can read them in the network response. The fix is a DTO with the required fields from a data access layer.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'inline-public-env',
          title: { ru: 'Встраивание публичных переменных', en: 'Inlining public variables' },
          description: {
            ru: 'Смоделируйте, как сборщик готовит клиентский бандл. Напишите `inlinePublicEnv(code, env)`, которая заменяет в строке `code` каждое обращение вида `process.env.NAME`:\n\n- если `NAME` начинается с `NEXT_PUBLIC_` и есть в `env` (собственное свойство) — на `JSON.stringify(env[NAME])`;\n- иначе (переменной нет или она не публичная) — на `undefined`.\n\nДинамические обращения вроде `process.env[name]` остаются как есть. Имя переменной — буквы, цифры и `_`.',
            en: 'Model how a bundler prepares a client bundle. Write `inlinePublicEnv(code, env)` that replaces every `process.env.NAME` access in the string `code`:\n\n- if `NAME` starts with `NEXT_PUBLIC_` and exists in `env` (own property), with `JSON.stringify(env[NAME])`;\n- otherwise (missing or not public), with `undefined`.\n\nDynamic accesses such as `process.env[name]` stay as they are. A variable name consists of letters, digits and `_`.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function inlinePublicEnv(code, env) {\n  // your code\n}\n',
          solution: String.raw`function inlinePublicEnv(code, env) {
  return code.replace(/process\.env\.([A-Za-z_][A-Za-z0-9_]*)/g, (match, name) => {
    if (!name.startsWith('NEXT_PUBLIC_')) return 'undefined';
    return Object.prototype.hasOwnProperty.call(env, name) ? JSON.stringify(env[name]) : 'undefined';
  });
}
`,
          tests: String.raw`const env = { NEXT_PUBLIC_API_URL: 'https://api.example.com', NEXT_PUBLIC_FLAG: 'on', DATABASE_URL: 'postgres://secret' };

test('inlines public variables as string literals', () => {
  expect(inlinePublicEnv('fetch(process.env.NEXT_PUBLIC_API_URL + "/x")', env)).toBe('fetch("https://api.example.com" + "/x")');
});

test('never inlines server-only variables', () => {
  const out = inlinePublicEnv('const url = process.env.DATABASE_URL;', env);
  expect(out).toBe('const url = undefined;');
  expect(out).not.toContain('postgres');
});

test('missing public variables become undefined', () => {
  expect(inlinePublicEnv('a(process.env.NEXT_PUBLIC_MISSING)', env)).toBe('a(undefined)');
});

test('replaces every occurrence and escapes values', () => {
  const out = inlinePublicEnv('[process.env.NEXT_PUBLIC_FLAG, process.env.NEXT_PUBLIC_FLAG, process.env.NEXT_PUBLIC_Q]', { ...env, NEXT_PUBLIC_Q: 'say "hi"' });
  expect(out).toBe('["on", "on", "say \\"hi\\""]');
});

test('leaves dynamic lookups untouched', () => {
  expect(inlinePublicEnv('process.env[key]', env)).toBe('process.env[key]');
});
`,
          hints: [
            {
              ru: 'Одна регулярка `/process\\.env\\.([A-Za-z_][A-Za-z0-9_]*)/g` и функция замены.',
              en: 'One regex `/process\\.env\\.([A-Za-z_][A-Za-z0-9_]*)/g` and a replacer function.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'what-ships',
      kind: 'multiple',
      prompt: {
        ru: 'Серверная страница импортирует `lib/db.ts` (с `server-only`), `markdown.ts` для рендера и клиентский `LikeButton`, который импортирует `format.ts`. Что попадёт в клиентский бандл?',
        en: 'A server page imports `lib/db.ts` (with `server-only`), `markdown.ts` for rendering and a client `LikeButton` that imports `format.ts`. What goes into the client bundle?',
      },
      options: [
        { id: 'a', text: '`LikeButton`' },
        { id: 'b', text: '`format.ts`' },
        { id: 'c', text: '`markdown.ts`' },
        { id: 'd', text: '`lib/db.ts`' },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: 'В бандл попадают клиентская граница и всё, что она импортирует. `markdown.ts` используется только серверной страницей и остаётся на сервере, а `lib/db.ts` защищён `server-only` и тоже используется только сервером.',
        en: 'The bundle gets the client boundary and everything it imports. `markdown.ts` is used only by the server page and stays on the server, and `lib/db.ts` is guarded by `server-only` and used only by the server too.',
      },
      difficulty: 2,
    },
    {
      id: 'secret-leak',
      kind: 'single',
      prompt: {
        ru: 'Какой из вариантов отправит секретный токен в браузер?',
        en: 'Which option sends a secret token to the browser?',
      },
      options: [
        { id: 'a', text: { ru: 'Server Component читает `process.env.TOKEN` и вызывает API', en: 'A Server Component reads `process.env.TOKEN` and calls an API' } },
        { id: 'b', text: { ru: 'Server Component передаёт `token={process.env.TOKEN}` в Client Component', en: 'A Server Component passes `token={process.env.TOKEN}` to a Client Component' } },
        { id: 'c', text: { ru: 'Server Function читает `process.env.TOKEN` внутри себя', en: 'A Server Function reads `process.env.TOKEN` inside itself' } },
        { id: 'd', text: { ru: 'Route Handler использует токен для запроса к стороннему API', en: 'A Route Handler uses the token for a request to a third-party API' } },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Пропсы Client Component сериализуются в RSC payload и уходят в браузер, поэтому значение окажется в ответе. Чтение переменной внутри серверного кода (компонента, Server Function, Route Handler) её не раскрывает.',
        en: 'Client Component props are serialized into the RSC payload and sent to the browser, so the value ends up in the response. Reading the variable inside server code (a component, a Server Function, a Route Handler) does not expose it.',
      },
      difficulty: 1,
    },
    {
      id: 'interleaving',
      kind: 'multiple',
      prompt: { ru: 'Какие сочетания серверных и клиентских компонентов допустимы?', en: 'Which combinations of server and client components are allowed?' },
      options: [
        { id: 'a', text: { ru: 'Server Component рендерит Client Component с сериализуемыми пропсами', en: 'A Server Component renders a Client Component with serializable props' } },
        { id: 'b', text: { ru: 'Client Component получает Server Component через `children`', en: 'A Client Component receives a Server Component through `children`' } },
        { id: 'c', text: { ru: 'Client Component импортирует и вызывает Server Function', en: 'A Client Component imports and calls a Server Function' } },
        { id: 'd', text: { ru: 'Client Component импортирует асинхронный Server Component, который читает базу', en: 'A Client Component imports an async Server Component that reads the database' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Сервер может рендерить клиент, клиент может получать серверный результат как слот и вызывать Server Functions. Импорт серверного компонента в клиентский файл делает его клиентским кодом: `async` и доступ к базе там невозможны.',
        en: 'The server can render the client, and the client can receive server output as a slot and call Server Functions. Importing a server component into a client file turns it into client code, where `async` and database access are impossible.',
      },
      difficulty: 2,
    },
  ],
};
