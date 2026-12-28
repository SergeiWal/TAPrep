import type { SectionDef } from '../../../types';

export const mutationsRuntime: SectionDef = {
  id: 'mutations-runtime',
  title: { ru: 'Мутации, Route Handlers и Proxy', en: 'Mutations, Route Handlers and Proxy' },
  summary: {
    ru: 'Server Actions и формы, HTTP-эндпоинты в `route.ts`, Proxy (бывший middleware) и среды выполнения Node.js и Edge.',
    en: 'Server Actions and forms, HTTP endpoints in `route.ts`, Proxy (formerly middleware) and the Node.js and Edge runtimes.',
  },
  articles: [
    {
      id: 'server-actions',
      title: { ru: 'Server Actions и формы', en: 'Server Actions and forms' },
      summary: {
        ru: '`use server`, вызов за один сетевой круг, формы без JavaScript, useActionState, ревалидация и безопасность.',
        en: '`use server`, the single round trip, forms without JavaScript, useActionState, revalidation and security.',
      },
      sources: [
        { title: 'Next.js — Mutating Data', url: 'https://nextjs.org/docs/app/getting-started/mutating-data' },
        { title: 'Next.js — Server Actions guide', url: 'https://nextjs.org/docs/app/guides/server-actions' },
        { title: 'React — useActionState', url: 'https://react.dev/reference/react/useActionState' },
      ],
      quiz: [
        {
          id: 'no-js-form',
          kind: 'single',
          prompt: {
            ru: 'Server Component рендерит `<form action={createPost}>`, где `createPost` — Server Function. Что произойдёт при отправке, если JavaScript ещё не загрузился?',
            en: 'A Server Component renders `<form action={createPost}>`, where `createPost` is a Server Function. What happens on submit if JavaScript has not loaded yet?',
          },
          options: [
            { id: 'a', text: { ru: 'Ничего: форма неактивна до гидрации', en: 'Nothing: the form is inert until hydration' } },
            { id: 'b', text: { ru: 'Браузер отправит обычный POST, и действие выполнится на сервере', en: 'The browser sends a normal POST, and the action runs on the server' } },
            { id: 'c', text: { ru: 'Ошибка в консоли браузера', en: 'An error in the browser console' } },
            { id: 'd', text: { ru: 'Данные сохранятся в localStorage до гидрации', en: 'The data is saved to localStorage until hydration' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Это прогрессивное улучшение: форма с Server Action работает как обычная HTML-форма. После гидрации React перехватывает отправку и выполняет её без перезагрузки страницы.',
            en: 'This is progressive enhancement: a form with a Server Action works as a plain HTML form. After hydration React intercepts the submit and performs it without a page reload.',
          },
          difficulty: 1,
        },
        {
          id: 'action-state-args',
          kind: 'single',
          prompt: {
            ru: 'Какие аргументы получает действие, переданное в `useActionState(action, initialState)`?',
            en: 'Which arguments does an action passed to `useActionState(action, initialState)` receive?',
          },
          options: [
            { id: 'a', text: '`(formData)`' },
            { id: 'b', text: '`(prevState, formData)`' },
            { id: 'c', text: '`(event, formData)`' },
            { id: 'd', text: '`(state, dispatch)`' },
          ],
          correct: ['b'],
          explanation: {
            ru: '`useActionState` передаёт действию предыдущее состояние первым аргументом, а данные формы — вторым. Результат действия становится новым состоянием. Без `useActionState` действие формы получает только `formData`.',
            en: '`useActionState` passes the previous state as the first argument and the form data as the second. The result of the action becomes the new state. Without `useActionState` a form action receives only `formData`.',
          },
          difficulty: 1,
        },
        {
          id: 'single-roundtrip',
          kind: 'single',
          prompt: {
            ru: 'Server Action изменил данные и вызвал `updateTag(\'posts\')`. Как клиент получает обновлённый интерфейс?',
            en: 'A Server Action changed data and called `updateTag(\'posts\')`. How does the client get the updated UI?',
          },
          options: [
            { id: 'a', text: { ru: 'В том же ответе на вызов действия приходит обновлённый RSC payload', en: 'The same response to the action call carries the updated RSC payload' } },
            { id: 'b', text: { ru: 'Клиент должен сам вызвать `fetch` после действия', en: 'The client must call `fetch` itself after the action' } },
            { id: 'c', text: { ru: 'Страница полностью перезагружается', en: 'The page fully reloads' } },
            { id: 'd', text: { ru: 'Обновление придёт через WebSocket', en: 'The update arrives over a WebSocket' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Server Actions работают за один сетевой круг: ответ содержит результат функции и, если были ревалидация или редирект, новый RSC payload. Дополнительный запрос и перезагрузка не нужны.',
            en: 'Server Actions use a single round trip: the response contains the return value and, after revalidation or a redirect, the new RSC payload. No extra request or reload is needed.',
          },
          difficulty: 2,
        },
        {
          id: 'redirect-try',
          kind: 'single',
          prompt: {
            ru: 'Почему `redirect()` внутри Server Action не стоит оборачивать в `try/catch`?',
            en: 'Why should `redirect()` inside a Server Action not be wrapped in `try/catch`?',
          },
          options: [
            { id: 'a', text: { ru: 'Он работает через исключение, и `catch` его перехватит', en: 'It works by throwing, and `catch` would swallow it' } },
            { id: 'b', text: { ru: 'Он асинхронный и требует `await`', en: 'It is async and needs `await`' } },
            { id: 'c', text: { ru: '`try/catch` запрещён в Server Actions', en: '`try/catch` is forbidden in Server Actions' } },
            { id: 'd', text: { ru: 'Он доступен только в Route Handlers', en: 'It is available only in Route Handlers' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`redirect()` бросает специальную ошибку, которую обрабатывает Next.js. Если её поймать, редиректа не будет. Вызывайте его после блока `try/catch`.',
            en: '`redirect()` throws a special error that Next.js handles. Catching it cancels the redirect. Call it after the `try/catch` block.',
          },
          difficulty: 2,
        },
        {
          id: 'action-security',
          kind: 'multiple',
          prompt: {
            ru: 'Какие защиты Next.js даёт Server Actions встроенно?',
            en: 'Which protections does Next.js give Server Actions out of the box?',
          },
          options: [
            { id: 'a', text: { ru: 'Сравнение заголовков `Origin` и `Host` против межсайтовых запросов', en: 'Comparing the `Origin` and `Host` headers against cross-site requests' } },
            { id: 'b', text: { ru: 'Неугадываемые идентификаторы действий', en: 'Unguessable action ids' } },
            { id: 'c', text: { ru: 'Автоматическая проверка прав пользователя на запись', en: 'Automatic checks of user permissions for the record' } },
            { id: 'd', text: { ru: 'Ограничение размера тела запроса', en: 'A request body size limit' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Проверка Origin, идентификаторы и лимит тела (1 МБ по умолчанию) встроены. Права пользователя Next.js знать не может — их проверяет ваш код внутри действия.',
            en: 'The Origin check, ids and the body limit (1 MB by default) are built in. Next.js cannot know user permissions; your code checks them inside the action.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'signup-action',
          title: { ru: 'Действие формы регистрации', en: 'A sign-up form action' },
          description: {
            ru: 'Напишите `createSignupAction(createUser)`, которая возвращает асинхронное действие `(prevState, formData)` для `useActionState`. `formData` имеет метод `get(name)` (как `FormData` или `URLSearchParams`).\n\n- `email` обрезается по краям. Ошибки: пусто — `\'Email is required\'`; не похож на `x@y.z` (`/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/`) — `\'Email is invalid\'`.\n- `password` короче 8 символов — `\'Password must be at least 8 characters\'`.\n- При ошибках верните `{ status: \'error\', errors, values: { email } }` (пароль не возвращается) и не вызывайте `createUser`.\n- Иначе `await createUser({ email, password })`. Если он бросил ошибку с `code === \'EMAIL_TAKEN\'`, верните `{ status: \'error\', errors: { email: \'Email is already registered\' }, values: { email } }`; любую другую ошибку пробросьте дальше.\n- Успех: `{ status: \'success\', errors: {}, values: { email: \'\' } }`.',
            en: 'Write `createSignupAction(createUser)` that returns an async action `(prevState, formData)` for `useActionState`. `formData` has a `get(name)` method (like `FormData` or `URLSearchParams`).\n\n- `email` is trimmed. Errors: empty gives `\'Email is required\'`; not like `x@y.z` (`/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/`) gives `\'Email is invalid\'`.\n- A `password` shorter than 8 characters gives `\'Password must be at least 8 characters\'`.\n- On errors return `{ status: \'error\', errors, values: { email } }` (the password is not returned) and do not call `createUser`.\n- Otherwise `await createUser({ email, password })`. If it throws an error with `code === \'EMAIL_TAKEN\'`, return `{ status: \'error\', errors: { email: \'Email is already registered\' }, values: { email } }`; rethrow any other error.\n- Success: `{ status: \'success\', errors: {}, values: { email: \'\' } }`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function createSignupAction(createUser) {\n  // your code\n}\n',
          solution: String.raw`const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createSignupAction(createUser) {
  return async function signup(prevState, formData) {
    const email = String(formData.get('email') ?? '').trim();
    const password = String(formData.get('password') ?? '');
    const errors = {};
    if (!email) errors.email = 'Email is required';
    else if (!EMAIL_PATTERN.test(email)) errors.email = 'Email is invalid';
    if (password.length < 8) errors.password = 'Password must be at least 8 characters';
    if (Object.keys(errors).length > 0) return { status: 'error', errors, values: { email } };

    try {
      await createUser({ email, password });
    } catch (error) {
      if (error && error.code === 'EMAIL_TAKEN') {
        return { status: 'error', errors: { email: 'Email is already registered' }, values: { email } };
      }
      throw error;
    }
    return { status: 'success', errors: {}, values: { email: '' } };
  };
}
`,
          tests: String.raw`const form = (fields) => new URLSearchParams(fields);
const initial = { status: 'idle', errors: {}, values: { email: '' } };

test('reports validation errors without calling createUser', async () => {
  const createUser = fn(async () => {});
  const signup = createSignupAction(createUser);
  expect(await signup(initial, form({ email: '  ', password: '123' }))).toEqual({
    status: 'error',
    errors: { email: 'Email is required', password: 'Password must be at least 8 characters' },
    values: { email: '' },
  });
  expect(await signup(initial, form({ email: 'ann@site', password: 'long-enough' }))).toEqual({
    status: 'error',
    errors: { email: 'Email is invalid' },
    values: { email: 'ann@site' },
  });
  expect(createUser).not.toHaveBeenCalled();
});

test('handles missing fields', async () => {
  const signup = createSignupAction(fn(async () => {}));
  const result = await signup(initial, form({}));
  expect(result.errors).toEqual({ email: 'Email is required', password: 'Password must be at least 8 characters' });
});

test('creates the user with the trimmed email', async () => {
  const createUser = fn(async () => {});
  const signup = createSignupAction(createUser);
  const result = await signup(initial, form({ email: ' ann@site.io ', password: 'secret-pass' }));
  expect(result).toEqual({ status: 'success', errors: {}, values: { email: '' } });
  expect(createUser).toHaveBeenCalledWith({ email: 'ann@site.io', password: 'secret-pass' });
});

test('maps a taken email to a field error', async () => {
  const createUser = fn(async () => {
    const error = new Error('duplicate');
    error.code = 'EMAIL_TAKEN';
    throw error;
  });
  const result = await createSignupAction(createUser)(initial, form({ email: 'ann@site.io', password: 'secret-pass' }));
  expect(result).toEqual({ status: 'error', errors: { email: 'Email is already registered' }, values: { email: 'ann@site.io' } });
});

test('rethrows unexpected errors', async () => {
  const createUser = fn(async () => { throw new Error('db down'); });
  await expect(createSignupAction(createUser)(initial, form({ email: 'ann@site.io', password: 'secret-pass' }))).rejects.toHaveProperty('message', 'db down');
});
`,
          hints: [
            {
              ru: 'Ожидаемые ошибки — значения, неожиданные — исключения: ловите в `catch` только ошибку с нужным `code`.',
              en: 'Expected errors are values, unexpected ones are exceptions: in `catch`, handle only the error with the right `code`.',
            },
          ],
        },
      ],
    },
    {
      id: 'route-handlers',
      title: { ru: 'Route Handlers', en: 'Route Handlers' },
      summary: {
        ru: '`route.ts`, методы HTTP, контекст с `params`, кэширование `GET` в разных версиях и когда нужен эндпоинт.',
        en: '`route.ts`, HTTP methods, the context with `params`, `GET` caching across versions and when an endpoint is the right tool.',
      },
      sources: [
        { title: 'Next.js — Route Handlers', url: 'https://nextjs.org/docs/app/getting-started/route-handlers' },
        { title: 'Next.js — route.js', url: 'https://nextjs.org/docs/app/api-reference/file-conventions/route' },
      ],
      quiz: [
        {
          id: 'unexported-method',
          kind: 'single',
          prompt: {
            ru: '`app/api/posts/route.ts` экспортирует только `GET`. Что получит запрос `DELETE /api/posts`?',
            en: '`app/api/posts/route.ts` exports only `GET`. What does a `DELETE /api/posts` request get?',
          },
          options: [
            { id: 'a', text: '404 Not Found' },
            { id: 'b', text: '405 Method Not Allowed' },
            { id: 'c', text: { ru: 'Ответ обработчика `GET`', en: 'The response of the `GET` handler' } },
            { id: 'd', text: '500 Internal Server Error' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Маршрут существует, но метод не поддерживается, поэтому Next.js отвечает 405. 404 был бы, если бы маршрута не было вовсе.',
            en: 'The route exists but the method is not supported, so Next.js responds with 405. A 404 would mean there is no route at all.',
          },
          difficulty: 1,
        },
        {
          id: 'route-and-page',
          kind: 'single',
          prompt: { ru: 'Можно ли положить `route.ts` и `page.tsx` в одну папку?', en: 'Can `route.ts` and `page.tsx` live in the same folder?' },
          options: [
            { id: 'a', text: { ru: 'Да, `GET` обслужит страница, остальные методы — обработчик', en: 'Yes: the page serves `GET` and the handler serves other methods' } },
            { id: 'b', text: { ru: 'Нет, сегмент либо интерфейс, либо эндпоинт', en: 'No: a segment is either UI or an endpoint' } },
            { id: 'c', text: { ru: 'Да, если обработчик экспортирует только `POST`', en: 'Yes, if the handler exports only `POST`' } },
            { id: 'd', text: { ru: 'Да, но только в группе маршрутов', en: 'Yes, but only inside a route group' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Next.js запрещает `route` и `page` в одном сегменте — это конфликт. Для мутаций со страницы используйте Server Actions, а эндпоинт вынесите в отдельный путь, например `api/…`.',
            en: 'Next.js forbids `route` and `page` in the same segment; it is a conflict. Use Server Actions for mutations from the page, and put the endpoint at a separate path, for example `api/…`.',
          },
          difficulty: 1,
        },
        {
          id: 'get-caching',
          kind: 'single',
          prompt: {
            ru: 'Next.js 15 без Cache Components. Обработчик `GET` возвращает список из базы. Кэшируется ли ответ?',
            en: 'Next.js 15 without Cache Components. A `GET` handler returns a list from the database. Is the response cached?',
          },
          options: [
            { id: 'a', text: { ru: 'Да, как и в Next.js 14', en: 'Yes, as in Next.js 14' } },
            { id: 'b', text: { ru: 'Нет, если не включить явно (например, `dynamic = \'force-static\'`)', en: 'No, unless opted in (for example `dynamic = \'force-static\'`)' } },
            { id: 'c', text: { ru: 'Только в режиме разработки', en: 'Only in development' } },
            { id: 'd', text: { ru: 'Да, на 15 минут', en: 'Yes, for 15 minutes' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Next.js 15 сделал обработчики `GET` некэшируемыми по умолчанию. В Next.js 14 они кэшировались, а с Cache Components следуют модели пререндеринга страниц.',
            en: 'Next.js 15 made `GET` handlers uncached by default. In Next.js 14 they were cached, and with Cache Components they follow the prerendering model of pages.',
          },
          difficulty: 2,
        },
        {
          id: 'when-route-handler',
          kind: 'multiple',
          prompt: { ru: 'Для чего Route Handler подходит лучше Server Action?', en: 'When is a Route Handler a better fit than a Server Action?' },
          options: [
            { id: 'a', text: { ru: 'Вебхук от платёжной системы', en: 'A webhook from a payment provider' } },
            { id: 'b', text: { ru: 'API для мобильного приложения', en: 'An API for a mobile app' } },
            { id: 'c', text: { ru: 'Отправка формы комментария на своей странице', en: 'Submitting a comment form on your own page' } },
            { id: 'd', text: { ru: 'RSS-лента', en: 'An RSS feed' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Внешним вызывающим (вебхукам, мобильным клиентам, RSS-читателям) нужен стабильный URL и произвольный формат ответа. Форма на своей странице удобнее как Server Action: прогрессивное улучшение и обновление интерфейса за один ответ.',
            en: 'External callers (webhooks, mobile clients, RSS readers) need a stable URL and any response format. A form on your own page fits a Server Action better: progressive enhancement and a UI update in one response.',
          },
          difficulty: 1,
        },
        {
          id: 'route-params',
          kind: 'single',
          prompt: {
            ru: 'Как в `app/api/posts/[id]/route.ts` получить `id` в Next.js 16?',
            en: 'How do you get `id` in `app/api/posts/[id]/route.ts` in Next.js 16?',
          },
          options: [
            { id: 'a', text: { ru: '`const { id } = await ctx.params` из второго аргумента обработчика', en: '`const { id } = await ctx.params` from the second handler argument' } },
            { id: 'b', text: '`request.params.id`' },
            { id: 'c', text: '`useParams().id`' },
            { id: 'd', text: '`ctx.query.id`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Второй аргумент обработчика содержит `params` — промис, как в страницах и макетах. `useParams` — клиентский хук, а `query` относится к API Routes в Pages Router.',
            en: 'The second handler argument holds `params`, a promise just like in pages and layouts. `useParams` is a client hook, and `query` belongs to API Routes in the Pages Router.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'dispatch-route',
          title: { ru: 'Диспетчер методов Route Handler', en: 'A Route Handler method dispatcher' },
          description: {
            ru: 'Напишите `async dispatchRoute(handlers, request)`. `handlers` — объект экспортов `route.ts`; `request` — `{ method, url }`.\n\n- Методы: `GET`, `HEAD`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS`. Метод запроса приводится к верхнему регистру; учитываются только экспорты-функции с этими именами (другие экспорты игнорируются).\n- Есть обработчик — верните результат `await handlers[method](request)`.\n- `OPTIONS` без обработчика — `{ status: 204, headers: { Allow } }`.\n- Иначе — `{ status: 405, headers: { Allow } }`.\n- `Allow` — поддерживаемые методы плюс `OPTIONS`, без повторов, по алфавиту, через `\', \'`.',
            en: 'Write `async dispatchRoute(handlers, request)`. `handlers` is the export object of `route.ts`; `request` is `{ method, url }`.\n\n- Methods: `GET`, `HEAD`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS`. The request method is upper-cased; only function exports with these names count (other exports are ignored).\n- If a handler exists, return the result of `await handlers[method](request)`.\n- `OPTIONS` without a handler returns `{ status: 204, headers: { Allow } }`.\n- Otherwise return `{ status: 405, headers: { Allow } }`.\n- `Allow` lists the supported methods plus `OPTIONS`, without duplicates, sorted alphabetically, joined with `\', \'`.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'async function dispatchRoute(handlers, request) {\n  // your code\n}\n',
          solution: String.raw`const HTTP_METHODS = ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'];

async function dispatchRoute(handlers, request) {
  const method = request.method.toUpperCase();
  const supported = HTTP_METHODS.filter((name) => typeof handlers[name] === 'function');
  if (supported.includes(method)) return handlers[method](request);
  const allow = Array.from(new Set([...supported, 'OPTIONS'])).sort().join(', ');
  if (method === 'OPTIONS') return { status: 204, headers: { Allow: allow } };
  return { status: 405, headers: { Allow: allow } };
}
`,
          tests: String.raw`const handlers = {
  GET: async (request) => ({ status: 200, body: 'list of ' + request.url }),
  POST: (request) => ({ status: 201, body: 'created' }),
  helper: () => 'not a method',
  delete: () => 'lowercase does not count',
};

test('calls the matching handler, sync or async', async () => {
  expect(await dispatchRoute(handlers, { method: 'GET', url: '/api/posts' })).toEqual({ status: 200, body: 'list of /api/posts' });
  expect(await dispatchRoute(handlers, { method: 'post', url: '/api/posts' })).toEqual({ status: 201, body: 'created' });
});

test('answers 405 with an Allow header for unsupported methods', async () => {
  expect(await dispatchRoute(handlers, { method: 'DELETE', url: '/api/posts' })).toEqual({
    status: 405,
    headers: { Allow: 'GET, OPTIONS, POST' },
  });
});

test('implements OPTIONS when it is not exported', async () => {
  expect(await dispatchRoute(handlers, { method: 'OPTIONS', url: '/api/posts' })).toEqual({
    status: 204,
    headers: { Allow: 'GET, OPTIONS, POST' },
  });
});

test('uses an exported OPTIONS handler', async () => {
  const withOptions = { ...handlers, OPTIONS: () => ({ status: 200, body: 'custom' }) };
  expect(await dispatchRoute(withOptions, { method: 'OPTIONS', url: '/x' })).toEqual({ status: 200, body: 'custom' });
  expect((await dispatchRoute(withOptions, { method: 'PUT', url: '/x' })).headers.Allow).toBe('GET, OPTIONS, POST');
});
`,
          hints: [
            {
              ru: 'Список поддерживаемых методов: отфильтруйте известные имена по `typeof handlers[name] === \'function\'`.',
              en: 'Build the supported list by filtering the known names with `typeof handlers[name] === \'function\'`.',
            },
          ],
        },
      ],
    },
    {
      id: 'proxy',
      title: { ru: 'Proxy (бывший middleware)', en: 'Proxy (formerly middleware)' },
      summary: {
        ru: 'Переименование в Next.js 16, redirect и rewrite, matcher, место в обработке запроса и почему это не слой авторизации.',
        en: 'The rename in Next.js 16, redirect and rewrite, the matcher, its place in the request pipeline and why it is not an authorization layer.',
      },
      sources: [
        { title: 'Next.js — proxy.js', url: 'https://nextjs.org/docs/app/api-reference/file-conventions/proxy' },
        { title: 'Next.js — Proxy (getting started)', url: 'https://nextjs.org/docs/app/getting-started/proxy' },
        { title: 'Next.js — Upgrading to version 16', url: 'https://nextjs.org/docs/app/guides/upgrading/version-16' },
      ],
      quiz: [
        {
          id: 'rename',
          kind: 'single',
          prompt: { ru: 'Как в Next.js 16 называется файл, который раньше был `middleware.ts`?', en: 'What is the Next.js 16 name of the file that used to be `middleware.ts`?' },
          options: [
            { id: 'a', text: '`proxy.ts`' },
            { id: 'b', text: '`interceptor.ts`' },
            { id: 'c', text: '`edge.ts`' },
            { id: 'd', text: '`gateway.ts`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В Next.js 16 конвенция `middleware` объявлена устаревшей и переименована в `proxy`; экспортируемая функция тоже называется `proxy`. Для переименования есть codemod `middleware-to-proxy`.',
            en: 'In Next.js 16 the `middleware` convention is deprecated and renamed to `proxy`; the exported function is also called `proxy`. The `middleware-to-proxy` codemod performs the rename.',
          },
          difficulty: 1,
        },
        {
          id: 'redirect-vs-rewrite',
          kind: 'single',
          prompt: {
            ru: 'Proxy возвращает `NextResponse.rewrite(new URL(\'/en/home\', request.url))` для запроса `/home`. Что увидит пользователь в адресной строке?',
            en: 'Proxy returns `NextResponse.rewrite(new URL(\'/en/home\', request.url))` for a `/home` request. What does the user see in the address bar?',
          },
          options: [
            { id: 'a', text: '`/home`' },
            { id: 'b', text: '`/en/home`' },
            { id: 'c', text: { ru: 'Сначала `/home`, потом `/en/home`', en: 'First `/home`, then `/en/home`' } },
            { id: 'd', text: { ru: 'Пустую строку', en: 'An empty string' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Rewrite отдаёт другой маршрут под тем же URL, браузер о нём не знает. Смену URL делает redirect: браузер получает 307/308 и переходит.',
            en: 'A rewrite serves another route under the same URL, and the browser does not know about it. Changing the URL is what a redirect does: the browser gets a 307/308 and navigates.',
          },
          difficulty: 1,
        },
        {
          id: 'matcher-assets',
          kind: 'single',
          prompt: {
            ru: 'Proxy без `matcher` перенаправляет на `/login` всех без cookie сессии. Что сломается на странице входа?',
            en: 'A Proxy without a `matcher` redirects everyone without a session cookie to `/login`. What breaks on the login page?',
          },
          options: [
            { id: 'a', text: { ru: 'Ничего', en: 'Nothing' } },
            { id: 'b', text: { ru: 'Запросы к `_next/static`, картинкам и самому `/login` тоже перенаправляются: стили, скрипты и страница не загрузятся', en: 'Requests to `_next/static`, images and `/login` itself are redirected too, so styles, scripts and the page fail to load' } },
            { id: 'c', text: { ru: 'Только favicon', en: 'Only the favicon' } },
            { id: 'd', text: { ru: 'Сборка упадёт', en: 'The build fails' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Без matcher Proxy выполняется для каждого запроса, включая статику и сам `/login`, — получаются сломанные ресурсы и цикл редиректов. Исключайте служебные пути отрицательным шаблоном.',
            en: 'Without a matcher Proxy runs for every request, including static assets and `/login` itself, which breaks resources and creates a redirect loop. Exclude internal paths with a negative pattern.',
          },
          difficulty: 2,
        },
        {
          id: 'pipeline-order',
          kind: 'single',
          prompt: {
            ru: 'Что выполняется раньше: `redirects` из `next.config.js` или Proxy?',
            en: 'What runs first: `redirects` from `next.config.js` or Proxy?',
          },
          options: [
            { id: 'a', text: { ru: '`redirects` из конфигурации', en: '`redirects` from the config' } },
            { id: 'b', text: 'Proxy' },
            { id: 'c', text: { ru: 'Они выполняются параллельно', en: 'They run in parallel' } },
            { id: 'd', text: { ru: 'Зависит от среды выполнения', en: 'It depends on the runtime' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Порядок: `headers` и `redirects` из конфигурации, затем Proxy, затем rewrites `beforeFiles`, файловая система, `afterFiles`, динамические маршруты и `fallback`.',
            en: 'The order is: `headers` and `redirects` from the config, then Proxy, then `beforeFiles` rewrites, the file system, `afterFiles`, dynamic routes and `fallback`.',
          },
          difficulty: 2,
        },
        {
          id: 'proxy-auth',
          kind: 'multiple',
          prompt: {
            ru: 'Почему проверки сессии только в Proxy недостаточно?',
            en: 'Why is a session check in Proxy alone not enough?',
          },
          options: [
            { id: 'a', text: { ru: 'Server Functions — POST-запросы на маршрут страницы, и изменение matcher может их не покрыть', en: 'Server Functions are POST requests to the page route, and a matcher change can leave them uncovered' } },
            { id: 'b', text: { ru: 'Наличие cookie не доказывает права на конкретную запись', en: 'A cookie being present does not prove access to a specific record' } },
            { id: 'c', text: { ru: 'Proxy не может читать cookie', en: 'Proxy cannot read cookies' } },
            { id: 'd', text: { ru: 'Proxy не выполняется в продакшене', en: 'Proxy does not run in production' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Proxy подходит для оптимистичных редиректов, но действия и данные нужно защищать там, где они выполняются. Proxy умеет читать cookie и работает в продакшене.',
            en: 'Proxy is fine for optimistic redirects, but actions and data must be protected where they execute. Proxy can read cookies and runs in production.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'proxy-matcher',
          title: { ru: 'Сопоставление matcher', en: 'Matcher matching' },
          description: {
            ru: 'Напишите `matchesProxy(matcher, pathname)` — подмножество синтаксиса `path-to-regexp`. `matcher` — строка или массив строк; верните `true`, если подходит хотя бы один шаблон.\n\n- Сегмент `:name` — ровно один сегмент пути; `:name?` — ноль или один; `:name*` — ноль и более; `:name+` — один и более.\n- Остальные сегменты сравниваются буквально (спецсимволы регулярных выражений экранируются).\n- В этой задаче шаблон должен совпасть со всем путём; завершающий `/` в пути допустим.',
            en: 'Write `matchesProxy(matcher, pathname)`, a subset of the `path-to-regexp` syntax. `matcher` is a string or an array of strings; return `true` if at least one pattern matches.\n\n- A `:name` segment matches exactly one path segment; `:name?` zero or one; `:name*` zero or more; `:name+` one or more.\n- Other segments compare literally (regex special characters are escaped).\n- In this task a pattern must match the whole path; a trailing `/` in the path is allowed.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function matchesProxy(matcher, pathname) {\n  // your code\n}\n',
          solution: String.raw`function patternToRegExp(pattern) {
  const parts = pattern.split('/').filter(Boolean).map((segment) => {
    const param = /^:(\w+)([?*+]?)$/.exec(segment);
    if (!param) return '/' + segment.replace(/[.*+?^$(){}|[\]\\]/g, '\\$&');
    const modifier = param[2];
    if (modifier === '?') return '(?:/[^/]+)?';
    if (modifier === '*') return '(?:/[^/]+)*';
    if (modifier === '+') return '(?:/[^/]+)+';
    return '/[^/]+';
  });
  return new RegExp('^' + parts.join('') + '/?$');
}

function matchesProxy(matcher, pathname) {
  const patterns = Array.isArray(matcher) ? matcher : [matcher];
  return patterns.some((pattern) => patternToRegExp(pattern).test(pathname));
}
`,
          tests: String.raw`test('a named parameter matches exactly one segment', () => {
  expect(matchesProxy('/about/:path', '/about/a')).toBe(true);
  expect(matchesProxy('/about/:path', '/about/a/c')).toBe(false);
  expect(matchesProxy('/about/:path', '/about')).toBe(false);
});

test('modifiers *, + and ?', () => {
  expect(matchesProxy('/dashboard/:path*', '/dashboard')).toBe(true);
  expect(matchesProxy('/dashboard/:path*', '/dashboard/a/b/c')).toBe(true);
  expect(matchesProxy('/docs/:path+', '/docs')).toBe(false);
  expect(matchesProxy('/docs/:path+', '/docs/a/b')).toBe(true);
  expect(matchesProxy('/shop/:id?', '/shop')).toBe(true);
  expect(matchesProxy('/shop/:id?', '/shop/1/2')).toBe(false);
});

test('literal segments must match the whole segment', () => {
  expect(matchesProxy('/about/:path*', '/aboutus')).toBe(false);
  expect(matchesProxy('/file.json', '/fileXjson')).toBe(false);
  expect(matchesProxy('/file.json', '/file.json')).toBe(true);
});

test('an array matches if any pattern matches and a trailing slash is fine', () => {
  expect(matchesProxy(['/about/:path*', '/dashboard/:path*'], '/dashboard/settings/')).toBe(true);
  expect(matchesProxy(['/about/:path*', '/dashboard/:path*'], '/blog')).toBe(false);
  expect(matchesProxy('/', '/')).toBe(true);
});
`,
          hints: [
            {
              ru: 'Превратите каждый сегмент в кусок регулярки, например `:path*` → `(?:/[^/]+)*`, и склейте с `^` и `/?$`.',
              en: 'Turn each segment into a regex fragment, such as `:path*` into `(?:/[^/]+)*`, and join them with `^` and `/?$`.',
            },
          ],
        },
      ],
    },
    {
      id: 'edge-node-runtimes',
      title: { ru: 'Среды Node.js и Edge', en: 'Node.js and Edge runtimes' },
      summary: {
        ru: 'Чем различаются среды, как менялась их роль от Next.js 12 до 16 и что осталось от вопроса «edge или node».',
        en: 'How the runtimes differ, how their role changed from Next.js 12 to 16, and what is left of the "edge or node" question.',
      },
      sources: [
        { title: 'Next.js — runtime segment config', url: 'https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config/runtime' },
        { title: 'Next.js — Edge Runtime deprecated', url: 'https://nextjs.org/docs/messages/edge-runtime-deprecated' },
        { title: 'Next.js — proxy.js (runtime, version history)', url: 'https://nextjs.org/docs/app/api-reference/file-conventions/proxy' },
      ],
      quiz: [
        {
          id: 'edge-limits',
          kind: 'multiple',
          prompt: { ru: 'Что недоступно в Edge-среде?', en: 'What is unavailable in the Edge runtime?' },
          options: [
            { id: 'a', text: { ru: 'Модуль `fs`', en: 'The `fs` module' } },
            { id: 'b', text: { ru: 'Нативные аддоны Node.js', en: 'Node.js native addons' } },
            { id: 'c', text: '`fetch`' },
            { id: 'd', text: { ru: 'TCP-драйверы баз данных на `net`', en: 'Database TCP drivers built on `net`' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Edge-среда даёт подмножество Web API: `fetch`, `Request`, `Response`, Web Crypto, потоки. Модули Node.js вроде `fs` и `net` и нативные аддоны там не работают.',
            en: 'The Edge runtime offers a subset of Web APIs: `fetch`, `Request`, `Response`, Web Crypto, streams. Node.js modules such as `fs` and `net` and native addons do not work there.',
          },
          difficulty: 1,
        },
        {
          id: 'proxy-runtime',
          kind: 'single',
          prompt: { ru: 'В какой среде выполняется `proxy.ts` в Next.js 16?', en: 'Which runtime does `proxy.ts` use in Next.js 16?' },
          options: [
            { id: 'a', text: { ru: 'Только Edge', en: 'Edge only' } },
            { id: 'b', text: { ru: 'Node.js; `runtime` в этом файле задать нельзя', en: 'Node.js; `runtime` cannot be set in this file' } },
            { id: 'c', text: { ru: 'По выбору через `export const runtime`', en: 'Either, chosen with `export const runtime`' } },
            { id: 'd', text: { ru: 'В браузере', en: 'In the browser' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'С Next.js 16 Proxy работает на Node.js, а попытка задать `runtime` в нём даёт ошибку. Edge-среда остаётся только у устаревшего `middleware.ts`.',
            en: 'Since Next.js 16 Proxy runs on Node.js, and setting `runtime` in it throws. The Edge runtime remains only for the deprecated `middleware.ts`.',
          },
          difficulty: 1,
        },
        {
          id: 'edge-history',
          kind: 'single',
          prompt: {
            ru: 'С какой версии middleware может стабильно использовать среду Node.js?',
            en: 'Since which version can middleware use the Node.js runtime as a stable feature?',
          },
          options: [
            { id: 'a', text: 'Next.js 12' },
            { id: 'b', text: 'Next.js 13' },
            { id: 'c', text: 'Next.js 15.5' },
            { id: 'd', text: 'Next.js 16.3' },
          ],
          correct: ['c'],
          explanation: {
            ru: 'В 15.2 поддержка Node.js для middleware появилась экспериментально, в 15.5 стала стабильной, а в 16.0 Proxy перешёл на Node.js полностью. До этого middleware работал только в Edge-среде.',
            en: 'Node.js support for middleware appeared experimentally in 15.2, became stable in 15.5, and in 16.0 Proxy moved to Node.js entirely. Before that, middleware ran only on Edge.',
          },
          difficulty: 2,
        },
        {
          id: 'module-state',
          kind: 'single',
          prompt: {
            ru: 'Route Handler сохраняет текущего пользователя в переменную уровня модуля `let currentUser`. Чем это опасно?',
            en: 'A Route Handler stores the current user in a module-level variable `let currentUser`. Why is this dangerous?',
          },
          options: [
            { id: 'a', text: { ru: 'Переменная делится между запросами разных пользователей на одном экземпляре', en: 'The variable is shared between requests of different users on the same instance' } },
            { id: 'b', text: { ru: 'Переменные модуля сбрасываются после каждого запроса', en: 'Module variables reset after every request' } },
            { id: 'c', text: { ru: 'Это вызывает hydration mismatch', en: 'It causes a hydration mismatch' } },
            { id: 'd', text: { ru: 'Это запрещено синтаксисом', en: 'The syntax forbids it' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Модуль загружается один раз на экземпляр сервера, и его состояние живёт между запросами. Параллельные запросы перезапишут значение, и один пользователь увидит данные другого.',
            en: 'A module loads once per server instance, and its state lives across requests. Concurrent requests overwrite the value, and one user sees the data of another.',
          },
          difficulty: 2,
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'choose-tool',
      kind: 'single',
      prompt: {
        ru: 'Нужно: (1) кнопка «Лайк» на своей странице, (2) вебхук от CMS, (3) редирект анонимов с `/dashboard` до рендера. Какое сочетание инструментов подходит?',
        en: 'You need: (1) a Like button on your own page, (2) a CMS webhook, (3) redirecting anonymous users from `/dashboard` before rendering. Which combination fits?',
      },
      options: [
        { id: 'a', text: { ru: 'Server Action, Route Handler, Proxy', en: 'Server Action, Route Handler, Proxy' } },
        { id: 'b', text: { ru: 'Route Handler, Server Action, Proxy', en: 'Route Handler, Server Action, Proxy' } },
        { id: 'c', text: { ru: 'Proxy, Proxy, Server Action', en: 'Proxy, Proxy, Server Action' } },
        { id: 'd', text: { ru: 'Server Action для всех трёх', en: 'Server Action for all three' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Мутация из своего интерфейса — Server Action; внешнему вызывающему нужен URL — Route Handler; проверка до маршрутизации — Proxy (с повторной проверкой прав в данных).',
        en: 'A mutation from your own UI is a Server Action; an external caller needs a URL, so a Route Handler; a check before routing is Proxy (with permissions re-checked at the data layer).',
      },
      difficulty: 1,
    },
    {
      id: 'public-endpoints',
      kind: 'multiple',
      prompt: {
        ru: 'Что из этого — публично вызываемые по HTTP точки входа, которые должны сами проверять права?',
        en: 'Which of these are publicly callable HTTP entry points that must check permissions themselves?',
      },
      options: [
        { id: 'a', text: { ru: 'Server Action', en: 'A Server Action' } },
        { id: 'b', text: { ru: 'Route Handler', en: 'A Route Handler' } },
        { id: 'c', text: { ru: 'Функция в модуле с `import \'server-only\'`, которую не экспортирует ни один `route.ts` и ни одна Server Function', en: 'A function in a module with `import \'server-only\'` that no `route.ts` or Server Function exposes' } },
        { id: 'd', text: { ru: 'Обработчик `POST` в `route.ts`', en: 'A `POST` handler in `route.ts`' } },
      ],
      correct: ['a', 'b', 'd'],
      explanation: {
        ru: 'Server Actions и обработчики в `route.ts` доступны по HTTP любому, кто знает адрес или идентификатор. Серверная функция, не выставленная наружу, вызывается только вашим кодом; проверки в ней полезны, но точкой входа она не является.',
        en: 'Server Actions and handlers in `route.ts` are reachable over HTTP by anyone who knows the address or id. A server function that is not exposed is called only by your code; checks there help, but it is not an entry point.',
      },
      difficulty: 2,
    },
    {
      id: 'rsc-headers',
      kind: 'single',
      prompt: {
        ru: 'Proxy должен передать в Server Components идентификатор запроса. Как это сделать?',
        en: 'Proxy must pass a request id to Server Components. How?',
      },
      options: [
        { id: 'a', text: { ru: '`NextResponse.next({ request: { headers } })` и чтение через `headers()`', en: '`NextResponse.next({ request: { headers } })` and reading with `headers()`' } },
        { id: 'b', text: { ru: 'Записать в глобальную переменную модуля', en: 'Write it to a module-level global variable' } },
        { id: 'c', text: '`NextResponse.next({ headers })`' },
        { id: 'd', text: { ru: 'Передать через `localStorage`', en: 'Pass it through `localStorage`' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Заголовки, переданные в `request`, уходят дальше к приложению, где их читает `headers()`. `headers` на верхнем уровне `NextResponse.next` попадают в ответ клиенту. Глобальные переменные небезопасны, а `localStorage` на сервере нет.',
        en: 'Headers passed under `request` go on to the application, where `headers()` reads them. `headers` at the top level of `NextResponse.next` go to the client response. Globals are unsafe, and the server has no `localStorage`.',
      },
      difficulty: 2,
    },
    {
      id: 'runtime-today',
      kind: 'single',
      prompt: {
        ru: 'Новое приложение на Next.js 16 с Cache Components. Какую среду указать в `export const runtime` для страниц?',
        en: 'A new Next.js 16 app with Cache Components. Which runtime should pages declare with `export const runtime`?',
      },
      options: [
        { id: 'a', text: "`'edge'`" },
        { id: 'b', text: "`'nodejs'`" },
        { id: 'c', text: { ru: 'Никакую: Cache Components не поддерживают опцию `runtime`, используется Node.js', en: 'None: Cache Components do not support the `runtime` option, and Node.js is used' } },
        { id: 'd', text: "`'browser'`" },
      ],
      correct: ['c'],
      explanation: {
        ru: 'С Cache Components экспорт `runtime` нужно удалить, даже `\'nodejs\'`: используется среда Node.js по умолчанию. `\'edge\'` в документации Next.js 16 помечен устаревшим.',
        en: 'With Cache Components the `runtime` export must be removed, even `\'nodejs\'`: the default Node.js runtime is used. `\'edge\'` is marked deprecated in the Next.js 16 docs.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'request-pipeline',
      title: { ru: 'Путь запроса через конфиг, Proxy и маршруты', en: 'A request through config, Proxy and routes' },
      description: {
        ru: 'Смоделируйте порядок обработки запроса в Next.js. Напишите `resolveRequest(config, pathname)`. Все правила сопоставляются по точному совпадению `source`.\n\n`config`: `{ redirects?, proxy?, rewrites?: { beforeFiles?, afterFiles?, fallback? }, files?, dynamic? }`; правила — `{ source, destination }`; `files` — статические пути; `dynamic` — шаблоны с сегментами `[x]` (ровно один сегмент).\n\nПорядок для пути `p`:\n1. Правило `redirects` → `{ redirect: destination }`.\n2. `proxy(p)` (если задан): `{ redirect }` → `{ redirect }`; `{ status }` → `{ status }`; `{ rewrite }` → `p` заменяется; `undefined` — дальше.\n3. `beforeFiles`: при совпадении `p` заменяется.\n4. `p` есть в `files` → `{ route: p, path: p }`.\n5. `afterFiles`: при совпадении `p` заменяется и снова проверяется `files`.\n6. Первый подходящий шаблон `dynamic` → `{ route: шаблон, path: p }`.\n7. `fallback`: при совпадении `p` заменяется, проверяются `files`, затем `dynamic`.\n8. Иначе `{ notFound: true }`.',
        en: 'Model the request pipeline of Next.js. Write `resolveRequest(config, pathname)`. All rules match by exact `source`.\n\n`config` is `{ redirects?, proxy?, rewrites?: { beforeFiles?, afterFiles?, fallback? }, files?, dynamic? }`; rules are `{ source, destination }`; `files` are static paths; `dynamic` are patterns with `[x]` segments (exactly one segment each).\n\nThe order for a path `p`:\n1. A `redirects` rule gives `{ redirect: destination }`.\n2. `proxy(p)` (if set): `{ redirect }` gives `{ redirect }`; `{ status }` gives `{ status }`; `{ rewrite }` replaces `p`; `undefined` continues.\n3. `beforeFiles`: on a match `p` is replaced.\n4. If `p` is in `files`, return `{ route: p, path: p }`.\n5. `afterFiles`: on a match `p` is replaced and `files` is checked again.\n6. The first matching `dynamic` pattern gives `{ route: pattern, path: p }`.\n7. `fallback`: on a match `p` is replaced, then `files`, then `dynamic` are checked.\n8. Otherwise `{ notFound: true }`.',
      },
      difficulty: 3,
      language: 'javascript',
      starter: 'function resolveRequest(config, pathname) {\n  // your code\n}\n',
      solution: String.raw`function findDestination(rules, path) {
  const rule = (rules || []).find((candidate) => candidate.source === path);
  return rule ? rule.destination : null;
}

function matchesDynamic(pattern, path) {
  const patternSegments = pattern.split('/').filter(Boolean);
  const pathSegments = path.split('/').filter(Boolean);
  return (
    patternSegments.length === pathSegments.length &&
    patternSegments.every((segment, i) => /^\[\w+\]$/.test(segment) || segment === pathSegments[i])
  );
}

function resolveRequest(config, pathname) {
  const redirect = findDestination(config.redirects, pathname);
  if (redirect) return { redirect };

  let path = pathname;
  const proxied = config.proxy ? config.proxy(path) : undefined;
  if (proxied && proxied.redirect) return { redirect: proxied.redirect };
  if (proxied && proxied.status) return { status: proxied.status };
  if (proxied && proxied.rewrite) path = proxied.rewrite;

  const rewrites = config.rewrites || {};
  const files = config.files || [];
  const asFile = (p) => (files.includes(p) ? { route: p, path: p } : null);
  const asDynamic = (p) => {
    const pattern = (config.dynamic || []).find((candidate) => matchesDynamic(candidate, p));
    return pattern ? { route: pattern, path: p } : null;
  };

  path = findDestination(rewrites.beforeFiles, path) ?? path;
  const file = asFile(path);
  if (file) return file;

  const afterFiles = findDestination(rewrites.afterFiles, path);
  if (afterFiles) {
    path = afterFiles;
    const rewrittenFile = asFile(path);
    if (rewrittenFile) return rewrittenFile;
  }

  const dynamicRoute = asDynamic(path);
  if (dynamicRoute) return dynamicRoute;

  const fallback = findDestination(rewrites.fallback, path);
  if (fallback) {
    const result = asFile(fallback) || asDynamic(fallback);
    if (result) return result;
  }
  return { notFound: true };
}
`,
      tests: String.raw`const base = {
  redirects: [{ source: '/old', destination: '/new' }],
  rewrites: {
    beforeFiles: [{ source: '/about', destination: '/about-v2' }],
    afterFiles: [{ source: '/docs', destination: '/docs-site' }, { source: '/blog/special', destination: '/promo' }],
    fallback: [{ source: '/legacy/page', destination: '/blog/legacy' }],
  },
  files: ['/', '/about', '/about-v2', '/docs-site', '/promo', '/login'],
  dynamic: ['/blog/[slug]', '/users/[id]'],
};

test('config redirects run before Proxy', () => {
  const proxy = fn(() => undefined);
  expect(resolveRequest({ ...base, proxy }, '/old')).toEqual({ redirect: '/new' });
  expect(proxy).not.toHaveBeenCalled();
});

test('Proxy can redirect, answer or rewrite', () => {
  const proxy = (path) => {
    if (path === '/dashboard') return { redirect: '/login' };
    if (path === '/api/private') return { status: 401 };
    if (path === '/post-1') return { rewrite: '/blog/post-1' };
    return undefined;
  };
  const config = { ...base, proxy };
  expect(resolveRequest(config, '/dashboard')).toEqual({ redirect: '/login' });
  expect(resolveRequest(config, '/api/private')).toEqual({ status: 401 });
  expect(resolveRequest(config, '/post-1')).toEqual({ route: '/blog/[slug]', path: '/blog/post-1' });
});

test('beforeFiles rewrites win over existing files', () => {
  expect(resolveRequest(base, '/about')).toEqual({ route: '/about-v2', path: '/about-v2' });
});

test('afterFiles rewrites apply after files and before dynamic routes', () => {
  expect(resolveRequest(base, '/docs')).toEqual({ route: '/docs-site', path: '/docs-site' });
  expect(resolveRequest(base, '/blog/special')).toEqual({ route: '/promo', path: '/promo' });
  expect(resolveRequest(base, '/blog/hello')).toEqual({ route: '/blog/[slug]', path: '/blog/hello' });
});

test('fallback rewrites apply last, then 404', () => {
  expect(resolveRequest(base, '/legacy/page')).toEqual({ route: '/blog/[slug]', path: '/blog/legacy' });
  expect(resolveRequest(base, '/nothing/here')).toEqual({ notFound: true });
});
`,
      hints: [
        {
          ru: 'Сделайте помощники `asFile(p)` и `asDynamic(p)`, возвращающие результат или `null`, и вызывайте их на нужных шагах.',
          en: 'Write helpers `asFile(p)` and `asDynamic(p)` that return a result or `null`, and call them at the right steps.',
        },
      ],
    },
  ],
};
