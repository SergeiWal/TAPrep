import type { SectionDef } from '../../../types';

export const dataCaching: SectionDef = {
  id: 'data-caching',
  title: { ru: 'Данные, кэширование и ревалидация', en: 'Data, caching and revalidation' },
  summary: {
    ru: 'Загрузка данных в Server Components, Cache Components и `use cache` в Next.js 16, предыдущая модель кэширования и ревалидация по времени и тегам.',
    en: 'Data fetching in Server Components, Cache Components and `use cache` in Next.js 16, the previous caching model and time- and tag-based revalidation.',
  },
  articles: [
    {
      id: 'data-fetching',
      title: { ru: 'Загрузка данных', en: 'Data fetching' },
      summary: {
        ru: 'Асинхронные Server Components, водопады и параллельные запросы, мемоизация в пределах запроса, предзагрузка.',
        en: 'Async Server Components, waterfalls and parallel requests, per-request memoization, preloading.',
      },
      sources: [
        { title: 'Next.js — Fetching Data', url: 'https://nextjs.org/docs/app/getting-started/fetching-data' },
        { title: 'React — cache', url: 'https://react.dev/reference/react/cache' },
      ],
      quiz: [
        {
          id: 'own-route-handler',
          kind: 'single',
          prompt: {
            ru: 'Server Component загружает товары через `fetch(\'/api/products\')` — собственный Route Handler того же приложения. Что не так?',
            en: 'A Server Component loads products with `fetch(\'/api/products\')`, a Route Handler of the same app. What is wrong?',
          },
          options: [
            { id: 'a', text: { ru: 'Лишний HTTP-запрос к своему же серверу вместо прямого вызова функции', en: 'An extra HTTP round trip to the same server instead of calling the function directly' } },
            { id: 'b', text: { ru: 'Route Handlers нельзя вызывать через `fetch`', en: 'Route Handlers cannot be called with `fetch`' } },
            { id: 'c', text: { ru: 'Так данные попадут в клиентский бандл', en: 'The data ends up in the client bundle' } },
            { id: 'd', text: { ru: 'Ничего, это рекомендуемый способ', en: 'Nothing; it is the recommended way' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Server Component уже выполняется на сервере и может вызвать функцию доступа к данным напрямую. Запрос к своему Route Handler добавляет сетевой круг, сериализацию и (при сборке) ещё и отсутствующий сервер.',
            en: 'A Server Component already runs on the server and can call the data function directly. Fetching your own Route Handler adds a network round trip, serialization and, at build time, a server that is not running.',
          },
          difficulty: 1,
        },
        {
          id: 'waterfall-time',
          kind: 'single',
          prompt: {
            ru: 'Сколько займёт код, если `getA` отвечает за 300 мс, а `getB` — за 200 мс?\n\n```ts\nconst a = await getA();\nconst b = await getB();\n```',
            en: 'How long does the code take if `getA` takes 300 ms and `getB` takes 200 ms?\n\n```ts\nconst a = await getA();\nconst b = await getB();\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Около 200 мс', en: 'About 200 ms' } },
            { id: 'b', text: { ru: 'Около 300 мс', en: 'About 300 ms' } },
            { id: 'c', text: { ru: 'Около 500 мс', en: 'About 500 ms' } },
            { id: 'd', text: { ru: 'Около 600 мс', en: 'About 600 ms' } },
          ],
          correct: ['c'],
          explanation: {
            ru: '`getB` запускается только после того, как `getA` завершился, — это водопад: 300 + 200 мс. С `Promise.all([getA(), getB()])` время было бы около 300 мс.',
            en: '`getB` starts only after `getA` finishes, which is a waterfall: 300 + 200 ms. With `Promise.all([getA(), getB()])` it would take about 300 ms.',
          },
          difficulty: 1,
        },
        {
          id: 'react-cache-scope',
          kind: 'single',
          prompt: { ru: 'Сколько живёт результат функции, обёрнутой в `cache` из React, на сервере?', en: 'How long does the result of a function wrapped in React `cache` live on the server?' },
          options: [
            { id: 'a', text: { ru: 'Один серверный запрос (рендер)', en: 'One server request (render)' } },
            { id: 'b', text: { ru: 'До следующего деплоя', en: 'Until the next deploy' } },
            { id: 'c', text: { ru: 'Пока не вызовут `revalidateTag`', en: 'Until `revalidateTag` is called' } },
            { id: 'd', text: { ru: 'Сессию пользователя', en: 'The user session' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`cache` дедуплицирует вызовы в пределах одного рендера, а следующий запрос начинается с пустой таблицы. Постоянный кэш с тегами — это `use cache` или Data Cache, а не `cache`.',
            en: '`cache` deduplicates calls within one render, and the next request starts with an empty table. A persistent cache with tags is `use cache` or the Data Cache, not `cache`.',
          },
          difficulty: 2,
        },
        {
          id: 'share-data',
          kind: 'multiple',
          prompt: {
            ru: 'Макет, страница и `generateMetadata` нуждаются в одном пользователе из базы. Какие способы избегают повторных запросов в одном рендере?',
            en: 'A layout, a page and `generateMetadata` all need the same user from the database. Which approaches avoid repeated queries in one render?',
          },
          options: [
            { id: 'a', text: { ru: 'Обернуть `getUser` в `cache` из React и вызывать везде', en: 'Wrap `getUser` in React `cache` and call it everywhere' } },
            { id: 'b', text: { ru: 'Передать пользователя из макета в страницу пропсом', en: 'Pass the user from the layout to the page as a prop' } },
            { id: 'c', text: { ru: 'Использовать `fetch` с одинаковым URL и опциями — он мемоизируется', en: 'Use `fetch` with the same URL and options, which is memoized' } },
            { id: 'd', text: { ru: 'Сохранить пользователя в глобальную переменную модуля', en: 'Store the user in a module-level global variable' } },
          ],
          correct: ['a', 'c'],
          explanation: {
            ru: 'И `cache`, и встроенная мемоизация `fetch` дедуплицируют вызовы в пределах рендера. Макет не может передать пропсы странице — они рендерятся параллельно. Глобальная переменная модуля делится между запросами разных пользователей и опасна.',
            en: 'Both `cache` and the built-in `fetch` memoization deduplicate calls within a render. A layout cannot pass props to the page because they render in parallel. A module-level global is shared between requests of different users and is dangerous.',
          },
          difficulty: 2,
        },
        {
          id: 'client-fetching',
          kind: 'single',
          prompt: {
            ru: 'В каком случае загрузка данных на клиенте (SWR, TanStack Query) оправдана в App Router?',
            en: 'When is client-side data fetching (SWR, TanStack Query) justified in the App Router?',
          },
          options: [
            { id: 'a', text: { ru: 'Для статического текста страницы «О нас»', en: 'For the static text of an About page' } },
            { id: 'b', text: { ru: 'Для поиска по мере ввода и периодического опроса сервера', en: 'For search-as-you-type and periodic polling' } },
            { id: 'c', text: { ru: 'Для заголовка и метаданных страницы', en: 'For the page title and metadata' } },
            { id: 'd', text: { ru: 'Для начальных данных, которые нужны для LCP', en: 'For initial data needed for LCP' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Данные, которые меняются от действий пользователя или со временем после загрузки, удобно грузить на клиенте. Статический контент, метаданные и данные для LCP лучше отдавать с сервера: иначе они появятся поздно и не попадут в HTML.',
            en: 'Data that changes with user actions or over time after load fits client-side fetching. Static content, metadata and LCP data are better served from the server; otherwise they appear late and are not in the HTML.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'request-cache',
          title: { ru: 'Мемоизация в пределах запроса', en: 'Per-request memoization' },
          description: {
            ru: 'Смоделируйте `cache` из React. Напишите `createRequestScope()`, которая возвращает объект с методом `cache(fn)`.\n\n- `cache(fn)` возвращает обёртку: при вызове с теми же аргументами (каждая позиция сравнивается через `Object.is`, количество аргументов тоже должно совпасть) она возвращает сохранённый результат и не вызывает `fn` повторно.\n- Результат сохраняется как есть, поэтому возвращённый промис тоже переиспользуется и параллельные вызовы дедуплицируются.\n- Каждая обёртка хранит свою таблицу; разные области (`createRequestScope()`) ничего не делят — это разные запросы.',
            en: 'Model React `cache`. Write `createRequestScope()` that returns an object with a `cache(fn)` method.\n\n- `cache(fn)` returns a wrapper: called with the same arguments (each position compared with `Object.is`, and the argument count must match), it returns the stored result without calling `fn` again.\n- The result is stored as is, so a returned promise is reused too and concurrent calls are deduplicated.\n- Each wrapper has its own table; different scopes (`createRequestScope()`) share nothing, as they are different requests.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function createRequestScope() {\n  // your code\n}\n',
          solution: String.raw`function createRequestScope() {
  return {
    cache(target) {
      const entries = [];
      return (...args) => {
        const hit = entries.find(
          (entry) => entry.args.length === args.length && entry.args.every((value, i) => Object.is(value, args[i])),
        );
        if (hit) return hit.result;
        const result = target(...args);
        entries.push({ args, result });
        return result;
      };
    },
  };
}
`,
          tests: String.raw`test('calls the function once per argument list', () => {
  const scope = createRequestScope();
  const load = fn((id) => ({ id }));
  const getUser = scope.cache(load);
  const first = getUser(1);
  expect(getUser(1)).toBe(first);
  expect(load).toHaveBeenCalledTimes(1);
  expect(getUser(2)).toEqual({ id: 2 });
  expect(load).toHaveBeenCalledTimes(2);
});

test('compares every argument and the argument count', () => {
  const scope = createRequestScope();
  const load = fn((a, b) => [a, b]);
  const get = scope.cache(load);
  get(1, 'x');
  get(1, 'y');
  get(1);
  get(1, 'x');
  expect(load).toHaveBeenCalledTimes(3);
});

test('objects are compared by identity', () => {
  const scope = createRequestScope();
  const load = fn((filter) => filter.q);
  const search = scope.cache(load);
  const filter = { q: 'a' };
  search(filter);
  search(filter);
  search({ q: 'a' });
  expect(load).toHaveBeenCalledTimes(2);
});

test('concurrent async calls share one promise', async () => {
  const scope = createRequestScope();
  const load = fn(async (id) => {
    await sleep(5);
    return 'user-' + id;
  });
  const getUser = scope.cache(load);
  const [a, b] = await Promise.all([getUser(7), getUser(7)]);
  expect([a, b]).toEqual(['user-7', 'user-7']);
  expect(load).toHaveBeenCalledTimes(1);
});

test('separate scopes do not share results', () => {
  const load = fn((id) => ({ id }));
  const first = createRequestScope().cache(load);
  const second = createRequestScope().cache(load);
  expect(first(1)).not.toBe(second(1));
  expect(load).toHaveBeenCalledTimes(2);
});
`,
          hints: [
            {
              ru: 'Храните массив записей `{ args, result }` в замыкании каждой обёртки.',
              en: 'Keep an array of `{ args, result }` entries in the closure of each wrapper.',
            },
          ],
        },
      ],
    },
    {
      id: 'cache-components',
      title: { ru: 'Cache Components и use cache', en: 'Cache Components and use cache' },
      summary: {
        ru: 'Модель Next.js 16: динамично по умолчанию, `use cache`, ключи кэша, профили `cacheLife`, статическая оболочка.',
        en: 'The Next.js 16 model: dynamic by default, `use cache`, cache keys, `cacheLife` profiles, the static shell.',
      },
      sources: [
        { title: 'Next.js — Caching', url: 'https://nextjs.org/docs/app/getting-started/caching' },
        { title: 'Next.js — use cache', url: 'https://nextjs.org/docs/app/api-reference/directives/use-cache' },
        { title: 'Next.js — cacheLife', url: 'https://nextjs.org/docs/app/api-reference/functions/cacheLife' },
      ],
      quiz: [
        {
          id: 'fetch-default',
          kind: 'single',
          prompt: {
            ru: 'В приложении с `cacheComponents: true` компонент вызывает `fetch(url)` без опций и без `use cache`. Что происходит?',
            en: 'In an app with `cacheComponents: true` a component calls `fetch(url)` with no options and no `use cache`. What happens?',
          },
          options: [
            { id: 'a', text: { ru: 'Ответ кэшируется навсегда', en: 'The response is cached forever' } },
            { id: 'b', text: { ru: 'Данные считаются динамическими: компонент должен быть внутри `<Suspense>` или закэширован', en: 'The data is treated as dynamic: the component must be inside `<Suspense>` or cached' } },
            { id: 'c', text: { ru: 'Ответ кэшируется на 15 минут профилем `default`', en: 'The response is cached for 15 minutes by the `default` profile' } },
            { id: 'd', text: { ru: 'Сборка всегда падает, независимо от `<Suspense>`', en: 'The build always fails, regardless of `<Suspense>`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'С Cache Components ничего не кэшируется неявно. Некэшированный запрос должен стримиться внутри `<Suspense>`, иначе Next.js сообщит о блокирующем маршруте. Профиль `default` применяется только к областям `use cache` без `cacheLife`.',
            en: 'With Cache Components nothing is cached implicitly. An uncached request must stream inside `<Suspense>`, otherwise Next.js reports a blocking route. The `default` profile applies only to `use cache` scopes without `cacheLife`.',
          },
          difficulty: 2,
        },
        {
          id: 'cache-key',
          kind: 'multiple',
          prompt: { ru: 'Что входит в ключ кэша функции с `\'use cache\'`?', en: 'What becomes part of the cache key of a `\'use cache\'` function?' },
          options: [
            { id: 'a', text: { ru: 'Аргументы функции', en: 'The function arguments' } },
            { id: 'b', text: { ru: 'Значения, захваченные из внешней области', en: 'Values captured from the outer scope' } },
            { id: 'c', text: { ru: 'Идентичность (код) функции', en: 'The function identity (its code)' } },
            { id: 'd', text: { ru: 'Cookie текущего пользователя, автоматически', en: 'The cookies of the current user, automatically' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Ключ строится из функции и всех её входов: аргументов и захваченных значений. Cookie в ключ автоматически не попадают — кэшируемая область вообще не может их читать; значение нужно передать аргументом.',
            en: 'The key is built from the function and all its inputs: arguments and captured values. Cookies are not added automatically; a cached scope cannot read them at all, so the value must be passed as an argument.',
          },
          difficulty: 2,
        },
        {
          id: 'cookies-in-cache',
          kind: 'single',
          prompt: {
            ru: 'Нужно закэшировать данные, зависящие от сессии из cookie. Какой вариант корректен?',
            en: 'You need to cache data that depends on a session from a cookie. Which option is correct?',
          },
          options: [
            { id: 'a', text: { ru: 'Вызвать `cookies()` внутри функции с `use cache`', en: 'Call `cookies()` inside the `use cache` function' } },
            { id: 'b', text: { ru: 'Прочитать cookie снаружи и передать `sessionId` аргументом в функцию с `use cache`', en: 'Read the cookie outside and pass `sessionId` as an argument to the `use cache` function' } },
            { id: 'c', text: { ru: 'Положить cookie в глобальную переменную', en: 'Put the cookie into a global variable' } },
            { id: 'd', text: { ru: 'Использовать `cacheTag(cookies())`', en: 'Use `cacheTag(cookies())`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Значение из runtime API передаётся аргументом и становится частью ключа, поэтому у каждой сессии своя запись. Вызов `cookies()` внутри кэшируемой области запрещён. Ещё один вариант — `\'use cache: private\'`.',
            en: 'The runtime value is passed as an argument and becomes part of the key, so each session gets its own entry. Calling `cookies()` inside a cached scope is not allowed. Another option is `\'use cache: private\'`.',
          },
          difficulty: 2,
        },
        {
          id: 'life-properties',
          kind: 'single',
          prompt: {
            ru: 'Что происходит с запросом, пришедшим после `revalidate`, но до `expire` записи кэша?',
            en: 'What happens to a request that arrives after `revalidate` but before `expire` of a cache entry?',
          },
          options: [
            { id: 'a', text: { ru: 'Ждёт свежие данные', en: 'It waits for fresh data' } },
            { id: 'b', text: { ru: 'Сразу получает кэш, а обновление идёт в фоне', en: 'It gets the cached value immediately while a refresh runs in the background' } },
            { id: 'c', text: { ru: 'Получает ошибку', en: 'It gets an error' } },
            { id: 'd', text: { ru: 'Получает кэш, обновления не происходит', en: 'It gets the cached value and no refresh happens' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Между `revalidate` и `expire` действует stale-while-revalidate: ответ из кэша и фоновое обновление. Ожидание свежих данных начинается после `expire`.',
            en: 'Between `revalidate` and `expire` stale-while-revalidate applies: a cached response and a background refresh. Waiting for fresh data starts after `expire`.',
          },
          difficulty: 1,
        },
        {
          id: 'short-life',
          kind: 'single',
          prompt: {
            ru: 'Какой из встроенных профилей `cacheLife` делает область динамической «дырой», исключённой из пререндера?',
            en: 'Which built-in `cacheLife` profile turns a scope into a dynamic hole excluded from prerendering?',
          },
          options: [
            { id: 'a', text: "`'seconds'`" },
            { id: 'b', text: "`'minutes'`" },
            { id: 'c', text: "`'default'`" },
            { id: 'd', text: "`'max'`" },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Порог — `revalidate: 0` или `expire` меньше 5 минут. У `seconds` `expire` равен 1 минуте, поэтому он заполняется при запросе. У `minutes` `expire` — час, и он попадает в пререндер.',
            en: 'The threshold is `revalidate: 0` or `expire` under 5 minutes. `seconds` has an `expire` of 1 minute, so it resolves at request time. `minutes` has an `expire` of an hour and is prerendered.',
          },
          difficulty: 3,
        },
      ],
      tasks: [
        {
          id: 'cache-life-rules',
          title: { ru: 'Правила cacheLife', en: 'cacheLife rules' },
          description: {
            ru: 'Реализуйте две функции по правилам Next.js 16. Профиль — объект `{ stale?, revalidate?, expire? }` в секундах; отсутствующие поля берутся из `default`: `{ stale: 300, revalidate: 900, expire: Infinity }`.\n\n**`effectiveCacheLife(outer, inner)`** — итоговое время жизни внешней области `use cache`. `outer` — профиль из её `cacheLife` или `null`, если `cacheLife` не вызван; `inner` — массив профилей вложенных кэшей.\n- Явный `outer` побеждает: верните его, дополненный умолчаниями.\n- Без `outer`: каждое поле — минимум из `default` и всех вложенных (вложенные не могут продлить время).\n- Без `outer`, если хоть один вложенный кэш короткий (`revalidate === 0` или `expire < 300`), бросьте `Error`.\n\n**`prerenderPlacement(profile)`** возвращает:\n- `\'dynamic-hole\'` — `revalidate === 0` или `expire < 300`;\n- `\'excluded\'` — иначе, если `stale < 30`;\n- `\'prerender\'` — иначе, если `stale < 300` (в пререндере, но не в App Shell);\n- `\'app-shell\'` — во всех остальных случаях.',
            en: 'Implement two functions following the Next.js 16 rules. A profile is `{ stale?, revalidate?, expire? }` in seconds; missing fields come from `default`: `{ stale: 300, revalidate: 900, expire: Infinity }`.\n\n**`effectiveCacheLife(outer, inner)`** is the resulting lifetime of an outer `use cache` scope. `outer` is the profile from its `cacheLife`, or `null` if `cacheLife` was not called; `inner` is an array of nested cache profiles.\n- An explicit `outer` wins: return it filled with defaults.\n- Without `outer`: each field is the minimum of `default` and all nested ones (nested caches cannot extend it).\n- Without `outer`, if any nested cache is short-lived (`revalidate === 0` or `expire < 300`), throw an `Error`.\n\n**`prerenderPlacement(profile)`** returns:\n- `\'dynamic-hole\'` when `revalidate === 0` or `expire < 300`;\n- `\'excluded\'` otherwise, when `stale < 30`;\n- `\'prerender\'` otherwise, when `stale < 300` (prerendered but not in the App Shell);\n- `\'app-shell\'` in all other cases.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function effectiveCacheLife(outer, inner) {\n  // your code\n}\n\nfunction prerenderPlacement(profile) {\n  // your code\n}\n',
          solution: String.raw`const DEFAULT_LIFE = { stale: 300, revalidate: 900, expire: Infinity };
const withDefaults = (profile) => ({ ...DEFAULT_LIFE, ...profile });
const isShortLived = (profile) => profile.revalidate === 0 || profile.expire < 300;

function effectiveCacheLife(outer, inner) {
  if (outer) return withDefaults(outer);
  const nested = inner.map(withDefaults);
  if (nested.some(isShortLived)) {
    throw new Error('A short-lived nested cache needs an explicit cacheLife on the outer scope');
  }
  return nested.reduce(
    (acc, profile) => ({
      stale: Math.min(acc.stale, profile.stale),
      revalidate: Math.min(acc.revalidate, profile.revalidate),
      expire: Math.min(acc.expire, profile.expire),
    }),
    { ...DEFAULT_LIFE },
  );
}

function prerenderPlacement(profile) {
  const life = withDefaults(profile);
  if (isShortLived(life)) return 'dynamic-hole';
  if (life.stale < 30) return 'excluded';
  if (life.stale < 300) return 'prerender';
  return 'app-shell';
}
`,
          tests: String.raw`const minutes = { stale: 300, revalidate: 60, expire: 3600 };
const hours = { stale: 300, revalidate: 3600, expire: 86400 };
const seconds = { stale: 30, revalidate: 1, expire: 60 };

test('an explicit outer profile wins and is filled with defaults', () => {
  expect(effectiveCacheLife({ revalidate: 7200 }, [minutes])).toEqual({ stale: 300, revalidate: 7200, expire: Infinity });
});

test('without an outer profile nested caches can only shorten the default', () => {
  expect(effectiveCacheLife(null, [minutes])).toEqual({ stale: 300, revalidate: 60, expire: 3600 });
  expect(effectiveCacheLife(null, [hours])).toEqual({ stale: 300, revalidate: 900, expire: 86400 });
  expect(effectiveCacheLife(null, [])).toEqual({ stale: 300, revalidate: 900, expire: Infinity });
});

test('a short-lived nested cache without an outer profile throws', () => {
  expect(() => effectiveCacheLife(null, [hours, seconds])).toThrow(Error);
  expect(effectiveCacheLife({ stale: 300, revalidate: 900, expire: 86400 }, [seconds]).expire).toBe(86400);
});

test('classifies prerender placement', () => {
  expect(prerenderPlacement(seconds)).toBe('dynamic-hole');
  expect(prerenderPlacement({ revalidate: 0 })).toBe('dynamic-hole');
  expect(prerenderPlacement({ stale: 10 })).toBe('excluded');
  expect(prerenderPlacement({ stale: 120 })).toBe('prerender');
  expect(prerenderPlacement(minutes)).toBe('app-shell');
  expect(prerenderPlacement({})).toBe('app-shell');
});
`,
          hints: [
            {
              ru: 'Сначала дополните каждый профиль умолчаниями через `{ ...DEFAULT_LIFE, ...profile }`.',
              en: 'First fill each profile with defaults using `{ ...DEFAULT_LIFE, ...profile }`.',
            },
          ],
        },
      ],
    },
    {
      id: 'previous-caching-model',
      title: { ru: 'Предыдущая модель кэширования', en: 'The previous caching model' },
      summary: {
        ru: 'Четыре слоя кэша, изменения умолчаний в Next.js 15, статический и динамический рендеринг, конфигурация сегмента.',
        en: 'Four cache layers, the default changes in Next.js 15, static and dynamic rendering, route segment config.',
      },
      sources: [
        { title: 'Next.js — Caching and Revalidating (Previous Model)', url: 'https://nextjs.org/docs/app/guides/caching-without-cache-components' },
        { title: 'Next.js 15 — release notes', url: 'https://nextjs.org/blog/next-15' },
      ],
      quiz: [
        {
          id: 'fetch-default-15',
          kind: 'single',
          prompt: {
            ru: 'Next.js 15 без Cache Components. Кэшируется ли `fetch(url)` без опций?',
            en: 'Next.js 15 without Cache Components. Is `fetch(url)` without options cached?',
          },
          options: [
            { id: 'a', text: { ru: 'Да, всегда, как в Next.js 14', en: 'Yes, always, as in Next.js 14' } },
            { id: 'b', text: { ru: 'Нет, кэширование нужно включить, например `cache: \'force-cache\'`', en: 'No, caching must be opted into, for example with `cache: \'force-cache\'`' } },
            { id: 'c', text: { ru: 'Только в Route Handlers', en: 'Only in Route Handlers' } },
            { id: 'd', text: { ru: 'Только в режиме разработки', en: 'Only in development' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Next.js 15 сделал `fetch` некэшируемым по умолчанию. Кэширование включается через `cache: \'force-cache\'` или `next.revalidate`. Агрессивное кэширование по умолчанию было в Next.js 14.',
            en: 'Next.js 15 made `fetch` uncached by default. Caching is opted into with `cache: \'force-cache\'` or `next.revalidate`. Aggressive default caching was Next.js 14 behaviour.',
          },
          difficulty: 1,
        },
        {
          id: 'what-makes-dynamic',
          kind: 'multiple',
          prompt: { ru: 'Что делает маршрут динамическим в предыдущей модели?', en: 'What makes a route dynamic in the previous model?' },
          options: [
            { id: 'a', text: { ru: 'Вызов `cookies()` в любом компоненте маршрута', en: 'Calling `cookies()` in any component of the route' } },
            { id: 'b', text: { ru: 'Чтение `searchParams` в странице', en: 'Reading `searchParams` in the page' } },
            { id: 'c', text: { ru: '`fetch` с `cache: \'no-store\'`', en: '`fetch` with `cache: \'no-store\'`' } },
            { id: 'd', text: { ru: '`fetch` с `next: { revalidate: 3600 }`', en: '`fetch` with `next: { revalidate: 3600 }`' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Request-time API и некэшируемые запросы требуют рендера на каждый запрос. `revalidate: 3600` оставляет маршрут статическим и лишь задаёт интервал фоновой регенерации.',
            en: 'Request-time APIs and uncached requests require rendering per request. `revalidate: 3600` keeps the route static and only sets the background regeneration interval.',
          },
          difficulty: 2,
        },
        {
          id: 'lowest-revalidate',
          kind: 'single',
          prompt: {
            ru: 'В макете `export const revalidate = 3600`, в странице запрос с `next: { revalidate: 60 }`. Как часто регенерируется маршрут?',
            en: 'The layout has `export const revalidate = 3600`, and the page has a fetch with `next: { revalidate: 60 }`. How often is the route regenerated?',
          },
          options: [
            { id: 'a', text: { ru: 'Раз в 3600 секунд', en: 'Every 3600 seconds' } },
            { id: 'b', text: { ru: 'Раз в 60 секунд', en: 'Every 60 seconds' } },
            { id: 'c', text: { ru: 'На каждый запрос', en: 'On every request' } },
            { id: 'd', text: { ru: 'Никогда', en: 'Never' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Для маршрута действует наименьший `revalidate` среди макетов, страницы и запросов, поэтому 60 секунд. Иначе дочерние данные могли бы устаревать сильнее, чем позволено.',
            en: 'The lowest `revalidate` among the layouts, page and fetches of a route applies, so 60 seconds. Otherwise child data could go staler than allowed.',
          },
          difficulty: 2,
        },
        {
          id: 'force-static',
          kind: 'single',
          prompt: {
            ru: 'Что делает `export const dynamic = \'force-static\'` с вызовом `cookies()` в маршруте?',
            en: 'What does `export const dynamic = \'force-static\'` do to a `cookies()` call in the route?',
          },
          options: [
            { id: 'a', text: { ru: 'Роняет сборку', en: 'Fails the build' } },
            { id: 'b', text: { ru: '`cookies()` возвращает пустые значения, маршрут пререндерится', en: '`cookies()` returns empty values and the route is prerendered' } },
            { id: 'c', text: { ru: 'Делает маршрут динамическим', en: 'Makes the route dynamic' } },
            { id: 'd', text: { ru: 'Читает cookie первого посетителя и кэширует результат', en: 'Reads the cookies of the first visitor and caches the result' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`force-static` принудительно пререндерит маршрут, а `cookies()`, `headers()` и `useSearchParams()` получают пустые значения. Падение сборки при динамике — это `dynamic = \'error\'`.',
            en: '`force-static` forces prerendering, and `cookies()`, `headers()` and `useSearchParams()` get empty values. Failing the build on dynamic usage is `dynamic = \'error\'`.',
          },
          difficulty: 2,
        },
        {
          id: 'router-cache-stale',
          kind: 'single',
          prompt: {
            ru: 'Server Action обновил данные в базе, но в открытой вкладке при навигации видны старые данные. Какой слой виноват в первую очередь?',
            en: 'A Server Action updated the database, but the open tab still shows old data when navigating. Which layer is most likely responsible?',
          },
          options: [
            { id: 'a', text: 'Request memoization' },
            { id: 'b', text: { ru: 'Router Cache (клиентский кэш) без ревалидации из действия', en: 'The Router Cache (client cache) without revalidation from the action' } },
            { id: 'c', text: { ru: 'Кэш браузера для статических файлов', en: 'The browser cache for static files' } },
            { id: 'd', text: { ru: 'Мемоизация `cache` из React', en: 'React `cache` memoization' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'RSC payload посещённых маршрутов живёт в памяти браузера. Вызов `revalidatePath`/`updateTag` в Server Action или `router.refresh()` сбрасывает его. Мемоизация запросов и `cache` живут только один серверный рендер.',
            en: 'The RSC payloads of visited routes live in browser memory. Calling `revalidatePath`/`updateTag` in the Server Action or `router.refresh()` invalidates it. Request memoization and `cache` live for one server render only.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'route-render-mode',
          title: { ru: 'Статический или динамический маршрут', en: 'Static or dynamic route' },
          description: {
            ru: 'По правилам предыдущей модели напишите `routeRenderMode(route)`. Маршрут: `{ dynamic?, revalidate?, uses?, fetches? }`:\n- `dynamic` — `\'auto\'` (по умолчанию), `\'force-dynamic\'`, `\'force-static\'` или `\'error\'`;\n- `revalidate` — `false` (по умолчанию), `0` или число секунд;\n- `uses` — вызванные API: `\'cookies\'`, `\'headers\'`, `\'searchParams\'`, `\'connection\'`, `\'draftMode\'` и другие строки, которые не влияют;\n- `fetches` — массив `{ cache?: \'force-cache\' | \'no-store\', revalidate?: number }`.\n\nВерните `{ mode, revalidate }`:\n1. `force-dynamic` → `{ mode: \'dynamic\', revalidate: 0 }`.\n2. Интервал — минимум положительных `revalidate` маршрута и запросов, или `false`, если их нет.\n3. `force-static` → `{ mode: \'static\', revalidate: интервал }`.\n4. Маршрут динамический, если вызван один из пяти API, у маршрута `revalidate === 0` или есть запрос с `cache: \'no-store\'` либо `revalidate: 0`. Тогда при `dynamic: \'error\'` бросьте `Error`, иначе верните `{ mode: \'dynamic\', revalidate: 0 }`.\n5. Иначе `{ mode: \'static\', revalidate: интервал }`.',
            en: 'Following the previous model, write `routeRenderMode(route)`. A route is `{ dynamic?, revalidate?, uses?, fetches? }`:\n- `dynamic` is `\'auto\'` (default), `\'force-dynamic\'`, `\'force-static\'` or `\'error\'`;\n- `revalidate` is `false` (default), `0` or a number of seconds;\n- `uses` lists called APIs: `\'cookies\'`, `\'headers\'`, `\'searchParams\'`, `\'connection\'`, `\'draftMode\'`, and other strings that have no effect;\n- `fetches` is an array of `{ cache?: \'force-cache\' | \'no-store\', revalidate?: number }`.\n\nReturn `{ mode, revalidate }`:\n1. `force-dynamic` gives `{ mode: \'dynamic\', revalidate: 0 }`.\n2. The interval is the minimum of the positive `revalidate` values of the route and fetches, or `false` if there are none.\n3. `force-static` gives `{ mode: \'static\', revalidate: interval }`.\n4. The route is dynamic if one of the five APIs is called, the route has `revalidate === 0`, or a fetch has `cache: \'no-store\'` or `revalidate: 0`. Then with `dynamic: \'error\'` throw an `Error`, otherwise return `{ mode: \'dynamic\', revalidate: 0 }`.\n5. Otherwise `{ mode: \'static\', revalidate: interval }`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function routeRenderMode(route) {\n  // your code\n}\n',
          solution: String.raw`const REQUEST_APIS = new Set(['cookies', 'headers', 'searchParams', 'connection', 'draftMode']);

function routeRenderMode(route) {
  const { dynamic = 'auto', revalidate = false, uses = [], fetches = [] } = route;
  if (dynamic === 'force-dynamic') return { mode: 'dynamic', revalidate: 0 };

  const intervals = [revalidate, ...fetches.map((request) => request.revalidate)].filter(
    (value) => typeof value === 'number' && value > 0,
  );
  const interval = intervals.length > 0 ? Math.min(...intervals) : false;
  if (dynamic === 'force-static') return { mode: 'static', revalidate: interval };

  const isDynamic =
    uses.some((api) => REQUEST_APIS.has(api)) ||
    revalidate === 0 ||
    fetches.some((request) => request.cache === 'no-store' || request.revalidate === 0);
  if (isDynamic) {
    if (dynamic === 'error') throw new Error('Dynamic usage in a route with dynamic = "error"');
    return { mode: 'dynamic', revalidate: 0 };
  }
  return { mode: 'static', revalidate: interval };
}
`,
          tests: String.raw`test('a route without dynamic usage is static forever', () => {
  expect(routeRenderMode({ uses: ['params'], fetches: [{ cache: 'force-cache' }, {}] })).toEqual({ mode: 'static', revalidate: false });
});

test('request APIs and uncached fetches make the route dynamic', () => {
  expect(routeRenderMode({ uses: ['cookies'] })).toEqual({ mode: 'dynamic', revalidate: 0 });
  expect(routeRenderMode({ fetches: [{ cache: 'no-store' }] })).toEqual({ mode: 'dynamic', revalidate: 0 });
  expect(routeRenderMode({ fetches: [{ revalidate: 0 }] })).toEqual({ mode: 'dynamic', revalidate: 0 });
  expect(routeRenderMode({ revalidate: 0 })).toEqual({ mode: 'dynamic', revalidate: 0 });
});

test('the lowest positive revalidate wins', () => {
  expect(routeRenderMode({ revalidate: 3600, fetches: [{ revalidate: 60 }, { revalidate: 600 }] })).toEqual({ mode: 'static', revalidate: 60 });
});

test('force-dynamic and force-static override detection', () => {
  expect(routeRenderMode({ dynamic: 'force-dynamic', revalidate: 60 })).toEqual({ mode: 'dynamic', revalidate: 0 });
  expect(routeRenderMode({ dynamic: 'force-static', uses: ['cookies', 'headers'], fetches: [{ revalidate: 120 }] })).toEqual({ mode: 'static', revalidate: 120 });
});

test('dynamic = error throws on dynamic usage', () => {
  expect(() => routeRenderMode({ dynamic: 'error', uses: ['searchParams'] })).toThrow(Error);
  expect(routeRenderMode({ dynamic: 'error', fetches: [{ revalidate: 30 }] })).toEqual({ mode: 'static', revalidate: 30 });
});
`,
          hints: [
            {
              ru: 'Сначала обработайте `force-dynamic`, затем посчитайте интервал, затем `force-static`, и только потом определяйте динамику.',
              en: 'Handle `force-dynamic` first, then compute the interval, then `force-static`, and only then detect dynamic usage.',
            },
          ],
        },
      ],
    },
    {
      id: 'revalidation',
      title: { ru: 'Ревалидация', en: 'Revalidation' },
      summary: {
        ru: 'Stale-while-revalidate, теги, `revalidateTag`, `updateTag`, `revalidatePath` и `refresh` в Next.js 16.',
        en: 'Stale-while-revalidate, tags, `revalidateTag`, `updateTag`, `revalidatePath` and `refresh` in Next.js 16.',
      },
      sources: [
        { title: 'Next.js — Revalidating', url: 'https://nextjs.org/docs/app/getting-started/revalidating' },
        { title: 'Next.js — revalidateTag', url: 'https://nextjs.org/docs/app/api-reference/functions/revalidateTag' },
        { title: 'Next.js — updateTag', url: 'https://nextjs.org/docs/app/api-reference/functions/updateTag' },
        { title: 'Next.js — Incremental Static Regeneration', url: 'https://nextjs.org/docs/app/guides/incremental-static-regeneration' },
      ],
      quiz: [
        {
          id: 'update-vs-revalidate',
          kind: 'single',
          prompt: {
            ru: 'Пользователь меняет имя в форме профиля и должен сразу увидеть новое значение. Что вызвать в Server Action (Next.js 16)?',
            en: 'A user changes their name in a profile form and must see the new value immediately. What should the Server Action call (Next.js 16)?',
          },
          options: [
            { id: 'a', text: "`revalidateTag('user-1', 'max')`" },
            { id: 'b', text: "`updateTag('user-1')`" },
            { id: 'c', text: { ru: 'Ничего: Server Action всегда обновляет кэш', en: 'Nothing: a Server Action always refreshes the cache' } },
            { id: 'd', text: "`cacheLife('seconds')`" },
          ],
          correct: ['b'],
          explanation: {
            ru: '`updateTag` (только в Server Actions) сразу сбрасывает и обновляет данные в том же запросе — пользователь читает свою запись. `revalidateTag` с `\'max\'` отдаст ему старые данные, пока идёт фоновое обновление.',
            en: '`updateTag` (Server Actions only) expires and refreshes the data within the same request, so the user reads their own write. `revalidateTag` with `\'max\'` would serve stale data while the background refresh runs.',
          },
          difficulty: 2,
        },
        {
          id: 'webhook',
          kind: 'single',
          prompt: {
            ru: 'CMS шлёт вебхук в Route Handler после публикации, и следующий посетитель должен получить свежие данные без устаревшего ответа. Что вызвать?',
            en: 'A CMS sends a webhook to a Route Handler after publishing, and the next visitor must get fresh data with no stale response. What should you call?',
          },
          options: [
            { id: 'a', text: "`updateTag('posts')`" },
            { id: 'b', text: "`revalidateTag('posts', { expire: 0 })`" },
            { id: 'c', text: "`revalidateTag('posts', 'max')`" },
            { id: 'd', text: "`refresh()`" },
          ],
          correct: ['b'],
          explanation: {
            ru: '`updateTag` и `refresh` доступны только в Server Actions. `{ expire: 0 }` истекает сразу, и следующий запрос ждёт свежие данные; `\'max\'` отдал бы старое содержимое на время обновления.',
            en: '`updateTag` and `refresh` are available only in Server Actions. `{ expire: 0 }` expires immediately so the next request waits for fresh data; `\'max\'` would serve stale content during the refresh.',
          },
          difficulty: 2,
        },
        {
          id: 'lazy-revalidation',
          kind: 'single',
          prompt: { ru: 'Когда происходит регенерация данных после `revalidateTag(\'posts\', \'max\')`?', en: 'When does regeneration happen after `revalidateTag(\'posts\', \'max\')`?' },
          options: [
            { id: 'a', text: { ru: 'Сразу для всех страниц с тегом', en: 'Immediately for all pages with the tag' } },
            { id: 'b', text: { ru: 'При следующем запросе страницы, использующей тег', en: 'On the next request for a page that uses the tag' } },
            { id: 'c', text: { ru: 'При следующей сборке', en: 'At the next build' } },
            { id: 'd', text: { ru: 'Через `revalidate` секунд после вызова', en: '`revalidate` seconds after the call' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Вызов только помечает записи устаревшими. Регенерацию запускает запрос, поэтому страницы обновляются по мере посещения, а не все разом.',
            en: 'The call only marks entries stale. A request triggers regeneration, so pages refresh as they are visited rather than all at once.',
          },
          difficulty: 2,
        },
        {
          id: 'isr-error',
          kind: 'single',
          prompt: {
            ru: 'Фоновая регенерация страницы ISR бросила ошибку. Что получат посетители?',
            en: 'Background regeneration of an ISR page threw an error. What do visitors get?',
          },
          options: [
            { id: 'a', text: { ru: 'Страницу ошибки 500', en: 'A 500 error page' } },
            { id: 'b', text: { ru: 'Последнюю успешно сгенерированную версию; следующий запрос попробует снова', en: 'The last successfully generated version; the next request tries again' } },
            { id: 'c', text: { ru: 'Пустую страницу', en: 'An empty page' } },
            { id: 'd', text: { ru: '404 до следующей сборки', en: '404 until the next build' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Next.js продолжает отдавать последнюю удачную версию и повторяет регенерацию при следующем запросе. Ошибку стоит логировать и отслеживать, но посетители её не видят.',
            en: 'Next.js keeps serving the last good version and retries regeneration on the next request. The error should be logged and monitored, but visitors do not see it.',
          },
          difficulty: 1,
        },
        {
          id: 'revalidation-kinds',
          kind: 'multiple',
          prompt: { ru: 'Какие механизмы относятся к ревалидации по требованию?', en: 'Which mechanisms are on-demand revalidation?' },
          options: [
            { id: 'a', text: '`revalidatePath`' },
            { id: 'b', text: '`revalidateTag`' },
            { id: 'c', text: "`cacheLife('hours')`" },
            { id: 'd', text: '`fetch(url, { next: { revalidate: 60 } })`' },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: '`revalidatePath` и `revalidateTag` вызываются вашим кодом после события. `cacheLife` и `next.revalidate` задают ревалидацию по времени.',
            en: '`revalidatePath` and `revalidateTag` are called by your code after an event. `cacheLife` and `next.revalidate` configure time-based revalidation.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'isr-cache',
          title: { ru: 'Кэш ISR со stale-while-revalidate', en: 'An ISR cache with stale-while-revalidate' },
          description: {
            ru: 'Напишите `createIsrCache(now)`, где `now()` возвращает текущее время в секундах. Верните объект:\n\n- `async get(key, { revalidate, tags = [] }, generate)` → `{ value, status }`:\n  - записи нет — дождаться `generate()`, сохранить с моментом создания и вернуть `\'MISS\'`;\n  - запись свежая (`now() - createdAt < revalidate` и не помечена) — `\'HIT\'`;\n  - иначе — сразу вернуть старое значение со статусом `\'STALE\'` и запустить `generate()` в фоне; пока фоновая регенерация идёт, новые не запускаются; по завершении запись заменяется (новый момент создания, параметры вызова, запустившего регенерацию); при ошибке старая запись остаётся, и следующий запрос попробует снова.\n- `revalidateTag(tag)` — помечает записи с тегом устаревшими (их всё ещё можно отдать как `\'STALE\'`).\n- `expireTag(tag)` — удаляет записи с тегом: следующий `get` будет `\'MISS\'`.',
            en: 'Write `createIsrCache(now)`, where `now()` returns the current time in seconds. Return an object:\n\n- `async get(key, { revalidate, tags = [] }, generate)` returns `{ value, status }`:\n  - no entry: await `generate()`, store it with its creation time and return `\'MISS\'`;\n  - a fresh entry (`now() - createdAt < revalidate` and not marked): `\'HIT\'`;\n  - otherwise: return the old value immediately with status `\'STALE\'` and start `generate()` in the background; while it runs, no other regeneration starts; when it finishes, the entry is replaced (new creation time, options of the call that started it); on failure the old entry stays and the next request tries again.\n- `revalidateTag(tag)` marks entries with the tag stale (they can still be served as `\'STALE\'`).\n- `expireTag(tag)` deletes entries with the tag, so the next `get` is a `\'MISS\'`.',
          },
          difficulty: 3,
          language: 'javascript',
          starter: 'function createIsrCache(now) {\n  // your code\n}\n',
          solution: String.raw`function createIsrCache(now) {
  const entries = new Map();

  const store = (key, value, revalidate, tags) =>
    entries.set(key, { value, createdAt: now(), revalidate, tags, marked: false, pending: false });

  function regenerate(key, entry, revalidate, tags, generate) {
    if (entry.pending) return;
    entry.pending = true;
    Promise.resolve()
      .then(generate)
      .then(
        (value) => store(key, value, revalidate, tags),
        () => {
          entry.pending = false;
        },
      );
  }

  return {
    async get(key, { revalidate, tags = [] }, generate) {
      const entry = entries.get(key);
      if (!entry) {
        const value = await generate();
        store(key, value, revalidate, tags);
        return { value, status: 'MISS' };
      }
      const fresh = !entry.marked && now() - entry.createdAt < entry.revalidate;
      if (fresh) return { value: entry.value, status: 'HIT' };
      regenerate(key, entry, revalidate, tags, generate);
      return { value: entry.value, status: 'STALE' };
    },
    revalidateTag(tag) {
      for (const entry of entries.values()) {
        if (entry.tags.includes(tag)) entry.marked = true;
      }
    },
    expireTag(tag) {
      for (const [key, entry] of Array.from(entries)) {
        if (entry.tags.includes(tag)) entries.delete(key);
      }
    },
  };
}
`,
          tests: String.raw`const flush = () => sleep(1);

test('miss, then hit within the window', async () => {
  const clock = { t: 0 };
  const cache = createIsrCache(() => clock.t);
  const generate = fn(async () => 'v1');
  expect(await cache.get('/', { revalidate: 60 }, generate)).toEqual({ value: 'v1', status: 'MISS' });
  clock.t = 30;
  expect(await cache.get('/', { revalidate: 60 }, generate)).toEqual({ value: 'v1', status: 'HIT' });
  expect(generate).toHaveBeenCalledTimes(1);
});

test('after the window serves stale and regenerates in the background once', async () => {
  const clock = { t: 0 };
  const cache = createIsrCache(() => clock.t);
  let version = 0;
  const generate = fn(async () => 'v' + ++version);
  await cache.get('/', { revalidate: 60 }, generate);
  clock.t = 90;
  expect(await cache.get('/', { revalidate: 60 }, generate)).toEqual({ value: 'v1', status: 'STALE' });
  expect(await cache.get('/', { revalidate: 60 }, generate)).toEqual({ value: 'v1', status: 'STALE' });
  await flush();
  expect(generate).toHaveBeenCalledTimes(2);
  clock.t = 95;
  expect(await cache.get('/', { revalidate: 60 }, generate)).toEqual({ value: 'v2', status: 'HIT' });
});

test('a failed regeneration keeps the old value and retries later', async () => {
  const clock = { t: 0 };
  const cache = createIsrCache(() => clock.t);
  await cache.get('/', { revalidate: 10 }, async () => 'good');
  clock.t = 20;
  const failing = fn(async () => { throw new Error('db down'); });
  expect(await cache.get('/', { revalidate: 10 }, failing)).toEqual({ value: 'good', status: 'STALE' });
  await flush();
  expect(await cache.get('/', { revalidate: 10 }, async () => 'fixed')).toEqual({ value: 'good', status: 'STALE' });
  await flush();
  expect(await cache.get('/', { revalidate: 10 }, async () => 'unused')).toEqual({ value: 'fixed', status: 'HIT' });
});

test('revalidateTag marks entries stale but still serves them', async () => {
  const clock = { t: 0 };
  const cache = createIsrCache(() => clock.t);
  await cache.get('/posts', { revalidate: 3600, tags: ['posts'] }, async () => 'old');
  await cache.get('/about', { revalidate: 3600, tags: ['pages'] }, async () => 'about');
  cache.revalidateTag('posts');
  expect(await cache.get('/posts', { revalidate: 3600, tags: ['posts'] }, async () => 'new')).toEqual({ value: 'old', status: 'STALE' });
  expect(await cache.get('/about', { revalidate: 3600, tags: ['pages'] }, async () => 'x')).toEqual({ value: 'about', status: 'HIT' });
  await flush();
  expect(await cache.get('/posts', { revalidate: 3600, tags: ['posts'] }, async () => 'newer')).toEqual({ value: 'new', status: 'HIT' });
});

test('expireTag forces a blocking miss', async () => {
  const clock = { t: 0 };
  const cache = createIsrCache(() => clock.t);
  await cache.get('/posts', { revalidate: 3600, tags: ['posts'] }, async () => 'old');
  cache.expireTag('posts');
  expect(await cache.get('/posts', { revalidate: 3600, tags: ['posts'] }, async () => 'fresh')).toEqual({ value: 'fresh', status: 'MISS' });
});
`,
          hints: [
            {
              ru: 'Храните в записи флаги `marked` (помечена тегом) и `pending` (идёт регенерация).',
              en: 'Keep `marked` (invalidated by tag) and `pending` (regeneration running) flags in each entry.',
            },
            {
              ru: 'Фоновую регенерацию не ждите через `await`: запустите промис и обработайте его успех и ошибку.',
              en: 'Do not `await` the background regeneration: start the promise and handle its success and failure.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'model-compare',
      kind: 'single',
      prompt: {
        ru: 'Чем принципиально отличается модель Cache Components от предыдущей модели?',
        en: 'What is the fundamental difference between Cache Components and the previous model?',
      },
      options: [
        { id: 'a', text: { ru: 'Кэширование явное (`use cache`), а динамика выделяется на уровне компонентов через `<Suspense>`, а не маршрута целиком', en: 'Caching is explicit (`use cache`), and dynamic parts are isolated per component with `<Suspense>` instead of making the whole route dynamic' } },
        { id: 'b', text: { ru: 'Кэш хранится только в браузере', en: 'The cache lives only in the browser' } },
        { id: 'c', text: { ru: 'Ревалидация по тегам больше не поддерживается', en: 'Tag-based revalidation is no longer supported' } },
        { id: 'd', text: { ru: 'Все маршруты всегда статические', en: 'All routes are always static' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'В предыдущей модели одно чтение `cookies()` делало динамическим весь маршрут, а кэширование было неявным. С Cache Components вы явно кэшируете данные или UI, а динамические части стримятся в границы Suspense внутри статической оболочки. Теги работают через `cacheTag`.',
        en: 'In the previous model one `cookies()` read made the whole route dynamic, and caching was implicit. With Cache Components you cache data or UI explicitly, and dynamic parts stream into Suspense boundaries inside a static shell. Tags work through `cacheTag`.',
      },
      difficulty: 2,
    },
    {
      id: 'catalog-design',
      kind: 'multiple',
      prompt: {
        ru: 'Каталог: список товаров общий для всех и меняется при правке в админке; корзина зависит от cookie. Что подходит для Next.js 16 с Cache Components?',
        en: 'A catalogue: the product list is shared and changes when an admin edits it; the cart depends on a cookie. What fits Next.js 16 with Cache Components?',
      },
      options: [
        { id: 'a', text: { ru: '`getProducts` с `use cache`, `cacheLife(\'hours\')` и `cacheTag(\'products\')`', en: '`getProducts` with `use cache`, `cacheLife(\'hours\')` and `cacheTag(\'products\')`' } },
        { id: 'b', text: { ru: 'Server Action админки вызывает `updateTag(\'products\')`', en: 'The admin Server Action calls `updateTag(\'products\')`' } },
        { id: 'c', text: { ru: 'Корзина читает `cookies()` внутри `<Suspense>`', en: 'The cart reads `cookies()` inside `<Suspense>`' } },
        { id: 'd', text: { ru: 'Корзина читает `cookies()` внутри функции с `use cache`', en: 'The cart reads `cookies()` inside a `use cache` function' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Общие данные кэшируются с тегом и сбрасываются из действия админки (администратор сразу видит правку), а персональная корзина стримится в границе Suspense. Читать `cookies()` внутри `use cache` нельзя.',
        en: 'Shared data is cached with a tag and invalidated from the admin action (the admin sees the edit immediately), while the personal cart streams in a Suspense boundary. Reading `cookies()` inside `use cache` is not allowed.',
      },
      difficulty: 2,
    },
    {
      id: 'memo-vs-cache',
      kind: 'single',
      prompt: {
        ru: 'Какое утверждение о мемоизации запросов и кэше данных верно?',
        en: 'Which statement about request memoization and the data cache is true?',
      },
      options: [
        { id: 'a', text: { ru: 'Мемоизация живёт один рендер и дедуплицирует вызовы; кэш данных переживает запросы и требует ревалидации', en: 'Memoization lives for one render and deduplicates calls; the data cache survives requests and needs revalidation' } },
        { id: 'b', text: { ru: 'Оба живут до следующего деплоя', en: 'Both live until the next deploy' } },
        { id: 'c', text: { ru: 'Мемоизацию сбрасывает `revalidateTag`', en: '`revalidateTag` clears memoization' } },
        { id: 'd', text: { ru: 'Кэш данных хранится в браузере', en: 'The data cache lives in the browser' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Мемоизация (`fetch`, `cache` из React) нужна внутри одного рендера и исчезает с ним. Постоянный серверный кэш (`use cache`, Data Cache) живёт между запросами и обновляется по времени или тегам.',
        en: 'Memoization (`fetch`, React `cache`) works within one render and disappears with it. The persistent server cache (`use cache`, Data Cache) lives across requests and refreshes by time or tags.',
      },
      difficulty: 1,
    },
    {
      id: 'swr-everywhere',
      kind: 'multiple',
      prompt: {
        ru: 'Где действует семантика stale-while-revalidate?',
        en: 'Where do stale-while-revalidate semantics apply?',
      },
      options: [
        { id: 'a', text: { ru: 'ISR после окончания интервала', en: 'ISR after the window ends' } },
        { id: 'b', text: { ru: 'Запись `use cache` между `revalidate` и `expire`', en: 'A `use cache` entry between `revalidate` and `expire`' } },
        { id: 'c', text: { ru: '`revalidateTag(tag, \'max\')`', en: '`revalidateTag(tag, \'max\')`' } },
        { id: 'd', text: "`updateTag(tag)`" },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'ISR, записи `use cache` в окне между `revalidate` и `expire` и `revalidateTag` с профилем `max` отдают старое значение и обновляют его в фоне. `updateTag` сразу сбрасывает запись и даёт свежие данные в том же запросе.',
        en: 'ISR, `use cache` entries in the window between `revalidate` and `expire`, and `revalidateTag` with the `max` profile serve the old value and refresh it in the background. `updateTag` expires the entry and returns fresh data in the same request.',
      },
      difficulty: 2,
    },
  ],
};
