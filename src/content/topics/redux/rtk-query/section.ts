import type { SectionDef } from '../../../types';

export const rtkQuery: SectionDef = {
  id: 'rtk-query',
  title: { ru: 'RTK Query', en: 'RTK Query' },
  summary: {
    ru: 'createApi и кеш с подписками, keepUnusedDataFor, теги и инвалидация, паттерн LIST, mutations и оптимистичные обновления.',
    en: 'createApi and the subscription-based cache, keepUnusedDataFor, tags and invalidation, the LIST pattern, mutations and optimistic updates.',
  },
  articles: [
    {
      id: 'create-api-and-cache',
      title: { ru: 'createApi и жизнь кеша', en: 'createApi and the cache lifetime' },
      summary: {
        ru: 'Что генерирует createApi, как подключить его к store, ключи кеша, дедупликация, подписки и keepUnusedDataFor.',
        en: 'What createApi generates, wiring it into the store, cache keys, deduplication, subscriptions and keepUnusedDataFor.',
      },
      sources: [
        { title: 'RTK Query — Overview', url: 'https://redux-toolkit.js.org/rtk-query/overview' },
        { title: 'RTK Query — createApi', url: 'https://redux-toolkit.js.org/rtk-query/api/createApi' },
        { title: 'RTK Query — Cache Behavior', url: 'https://redux-toolkit.js.org/rtk-query/usage/cache-behavior' },
        { title: 'RTK Query — Queries', url: 'https://redux-toolkit.js.org/rtk-query/usage/queries' },
      ],
      quiz: [
        {
          id: 'cache-key',
          kind: 'single',
          prompt: { ru: 'Что служит ключом записи кеша в RTK Query?', en: 'What is the key of a cache entry in RTK Query?' },
          options: [
            { id: 'a', text: { ru: 'Имя endpoint-а плюс сериализованные аргументы запроса', en: 'The endpoint name plus the serialized query arguments' } },
            { id: 'b', text: { ru: 'URL запроса', en: 'The request URL' } },
            { id: 'c', text: { ru: 'Имя компонента, вызвавшего хук', en: 'The name of the component that called the hook' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`getPost("1")` и `getPost("2")` — разные записи, а одинаковые вызовы из разных компонентов делят одну. URL — деталь `baseQuery`, а компонент добавляет лишь подписку на запись.',
            en: '`getPost("1")` and `getPost("2")` are different entries, while identical calls from different components share one. The URL is a `baseQuery` detail, and a component only adds a subscription to the entry.',
          },
          difficulty: 1,
        },
        {
          id: 'keep-unused-default',
          kind: 'single',
          prompt: {
            ru: 'Последний компонент, использовавший `useGetPostQuery("1")`, размонтировался. Что будет с данными по умолчанию?',
            en: 'The last component using `useGetPostQuery("1")` unmounted. What happens to the data by default?',
          },
          options: [
            { id: 'a', text: { ru: 'Хранятся 60 секунд и удаляются, если никто не подписался снова', en: 'They are kept for 60 seconds and removed if nobody subscribes again' } },
            { id: 'b', text: { ru: 'Удаляются сразу', en: 'They are removed at once' } },
            { id: 'c', text: { ru: 'Хранятся до перезагрузки страницы', en: 'They are kept until the page reloads' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`keepUnusedDataFor` по умолчанию 60 секунд: если за это время компонент снова подпишется, данные будут сразу. Значение настраивается на уровне API и endpoint-а.',
            en: '`keepUnusedDataFor` defaults to 60 seconds: if a component subscribes again within that time, the data is there at once. The value can be set per API and per endpoint.',
          },
          difficulty: 1,
        },
        {
          id: 'setup-listeners',
          kind: 'single',
          prompt: {
            ru: 'Вы включили `refetchOnFocus: true`, но при возврате на вкладку ничего не перезагружается. Чего не хватает?',
            en: 'You enabled `refetchOnFocus: true`, but nothing refetches when you return to the tab. What is missing?',
          },
          options: [
            { id: 'a', text: '`setupListeners(store.dispatch)`' },
            { id: 'b', text: '`pollingInterval`' },
            { id: 'c', text: '`keepUnusedDataFor: 0`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`setupListeners` подписывается на события фокуса и сети и отправляет соответствующие actions; без них middleware не знает о возврате на вкладку. Опрос и время жизни кеша здесь ни при чём.',
            en: '`setupListeners` subscribes to focus and network events and dispatches the matching actions; without them the middleware does not know the tab regained focus. Polling and cache lifetime are unrelated.',
          },
          difficulty: 2,
        },
        {
          id: 'loading-vs-fetching',
          kind: 'single',
          prompt: { ru: 'Чем `isLoading` отличается от `isFetching`?', en: 'How does `isLoading` differ from `isFetching`?' },
          options: [
            { id: 'a', text: { ru: '`isLoading` — только первая загрузка записи, `isFetching` — любой запрос, включая повторные', en: '`isLoading` is only the first load of an entry, `isFetching` is any request including refetches' } },
            { id: 'b', text: { ru: 'Это синонимы', en: 'They are synonyms' } },
            { id: 'c', text: { ru: '`isFetching` — только для mutations', en: '`isFetching` is only for mutations' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'При повторной загрузке данные уже есть, поэтому `isLoading` ложен, а `isFetching` истинен — можно показать старые данные с индикатором обновления вместо пустого экрана.',
            en: 'During a refetch the data already exists, so `isLoading` is false while `isFetching` is true — you can show the old data with a refresh indicator instead of an empty screen.',
          },
          difficulty: 1,
        },
        {
          id: 'dedupe',
          kind: 'single',
          prompt: {
            ru: 'Два компонента одновременно монтируются с `useGetPostQuery("1")`. Сколько HTTP-запросов уйдёт?',
            en: 'Two components mount at the same time with `useGetPostQuery("1")`. How many HTTP requests are sent?',
          },
          options: [
            { id: 'a', text: '1' },
            { id: 'b', text: '2' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Оба компонента подписываются на одну запись кеша, а запрос, который уже выполняется, не дублируется. Второй компонент получает тот же результат.',
            en: 'Both components subscribe to the same cache entry, and a request already in flight is not duplicated. The second component gets the same result.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'query-cache',
          title: { ru: 'Кеш с подписками и keepUnusedDataFor', en: 'A cache with subscriptions and keepUnusedDataFor' },
          description: {
            ru: 'Смоделируйте кеш RTK Query. `createQueryCache({ keepUnusedDataFor })` возвращает `{ subscribe(key, fetcher), has(key) }`.\n\n- `subscribe` возвращает `{ promise, unsubscribe() }`. Если для `key` уже есть запись (данные или запрос в процессе), `fetcher` не вызывается — подписчик получает тот же promise.\n- Подписки считаются; повторный `unsubscribe()` той же подписки ничего не делает.\n- Когда подписок не осталось, запись удаляется через `keepUnusedDataFor` мс; новая подписка за это время отменяет удаление и использует данные.',
            en: 'Model the RTK Query cache. `createQueryCache({ keepUnusedDataFor })` returns `{ subscribe(key, fetcher), has(key) }`.\n\n- `subscribe` returns `{ promise, unsubscribe() }`. If an entry for `key` already exists (data or a request in flight), `fetcher` is not called — the subscriber gets the same promise.\n- Subscriptions are counted; calling `unsubscribe()` twice on the same subscription does nothing.\n- When no subscriptions are left, the entry is removed after `keepUnusedDataFor` ms; a new subscription within that time cancels the removal and reuses the data.',
          },
          difficulty: 3,
          language: 'typescript',
          starter: `function createQueryCache({ keepUnusedDataFor }: { keepUnusedDataFor: number }) {
  const entries = new Map<string, Promise<any>>();
  return {
    has: (key: string) => entries.has(key),
    subscribe(key: string, fetcher: () => Promise<any>) {
      const promise = fetcher();
      entries.set(key, promise);
      return { promise, unsubscribe() {} };
    },
  };
}
`,
          solution: `function createQueryCache({ keepUnusedDataFor }: { keepUnusedDataFor: number }) {
  const entries = new Map<string, { promise: Promise<any>; subscribers: number; timer: any }>();
  return {
    has: (key: string) => entries.has(key),
    subscribe(key: string, fetcher: () => Promise<any>) {
      let entry = entries.get(key);
      if (!entry) {
        entry = { promise: fetcher(), subscribers: 0, timer: null };
        entries.set(key, entry);
      }
      if (entry.timer) {
        clearTimeout(entry.timer);
        entry.timer = null;
      }
      entry.subscribers++;
      const current = entry;
      let active = true;
      return {
        promise: current.promise,
        unsubscribe() {
          if (!active) return;
          active = false;
          current.subscribers--;
          if (current.subscribers === 0) {
            current.timer = setTimeout(() => {
              if (current.subscribers === 0 && entries.get(key) === current) entries.delete(key);
            }, keepUnusedDataFor);
          }
        },
      };
    },
  };
}
`,
          tests: `
const delayed = (value) => fn(() => new Promise((resolve) => setTimeout(() => resolve(value), 5)));

test('deduplicates subscribers of one key', async () => {
  const cache = createQueryCache({ keepUnusedDataFor: 20 });
  const fetcher = delayed('post-1');
  const a = cache.subscribe('getPost(1)', fetcher);
  const b = cache.subscribe('getPost(1)', fetcher);
  expect(await a.promise).toBe('post-1');
  expect(await b.promise).toBe('post-1');
  expect(fetcher).toHaveBeenCalledTimes(1);
  cache.subscribe('getPost(2)', fetcher);
  expect(fetcher).toHaveBeenCalledTimes(2);
});

test('removes an unused entry after keepUnusedDataFor', async () => {
  const cache = createQueryCache({ keepUnusedDataFor: 20 });
  const fetcher = delayed('x');
  const sub = cache.subscribe('k', fetcher);
  await sub.promise;
  sub.unsubscribe();
  expect(cache.has('k')).toBe(true);
  await sleep(40);
  expect(cache.has('k')).toBe(false);
  cache.subscribe('k', fetcher);
  expect(fetcher).toHaveBeenCalledTimes(2);
});

test('a new subscription within the window reuses the data', async () => {
  const cache = createQueryCache({ keepUnusedDataFor: 20 });
  const fetcher = delayed('x');
  cache.subscribe('k', fetcher).unsubscribe();
  await sleep(5);
  const again = cache.subscribe('k', fetcher);
  await sleep(40);
  expect(cache.has('k')).toBe(true);
  expect(await again.promise).toBe('x');
  expect(fetcher).toHaveBeenCalledTimes(1);
});

test('a double unsubscribe does not drop another subscriber', async () => {
  const cache = createQueryCache({ keepUnusedDataFor: 20 });
  const fetcher = delayed('x');
  const first = cache.subscribe('k', fetcher);
  cache.subscribe('k', fetcher);
  first.unsubscribe();
  first.unsubscribe();
  await sleep(40);
  expect(cache.has('k')).toBe(true);
});
`,
          hints: [
            {
              ru: 'Храните в записи promise, число подписчиков и таймер удаления; таймер запускайте при нуле подписчиков и отменяйте при новой подписке.',
              en: 'Keep the promise, the subscriber count and a removal timer in the entry; start the timer at zero subscribers and cancel it on a new subscription.',
            },
          ],
        },
      ],
    },
    {
      id: 'tags-invalidation',
      title: { ru: 'Теги и инвалидация', en: 'Tags and invalidation' },
      summary: {
        ru: 'providesTags и invalidatesTags, правила сопоставления общего тега и тега с id, паттерн LIST и почему перезагружаются только запросы с подписками.',
        en: 'providesTags and invalidatesTags, matching rules for general and id tags, the LIST pattern and why only subscribed queries refetch.',
      },
      sources: [
        { title: 'RTK Query — Automated Re-fetching', url: 'https://redux-toolkit.js.org/rtk-query/usage/automated-refetching' },
        { title: 'Redux — Essentials: RTK Query Advanced Patterns', url: 'https://redux.js.org/tutorials/essentials/part-8-rtk-query-advanced' },
      ],
      quiz: [
        {
          id: 'id-vs-general',
          kind: 'single',
          prompt: {
            ru: 'Запрос предоставил только тег `\'Post\'`. Перезагрузится ли он после инвалидации `{ type: \'Post\', id: 5 }`?',
            en: 'A query provided only the `\'Post\'` tag. Does it refetch after `{ type: \'Post\', id: 5 }` is invalidated?',
          },
          options: [
            { id: 'a', text: { ru: 'Нет: тег с id инвалидирует только запросы, предоставившие этот же id', en: 'No: an id tag invalidates only queries that provided the same id' } },
            { id: 'b', text: { ru: 'Да: совпадает тип тега', en: 'Yes: the tag type matches' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Общий тег при инвалидации задевает все теги типа, а тег с id — только точное совпадение. Поэтому список, предоставивший только `\'Post\'`, после правки поста 5 не обновится — отсюда паттерн с тегами на каждый элемент.',
            en: 'An invalidated general tag hits every tag of the type, while an id tag hits only an exact match. So a list that provided only `\'Post\'` does not update after post 5 is edited — hence the pattern with a tag per item.',
          },
          difficulty: 2,
        },
        {
          id: 'list-add',
          kind: 'single',
          prompt: {
            ru: 'Список постов предоставляет теги каждого поста и `{ type: \'Post\', id: \'LIST\' }`, детали поста — `{ type: \'Post\', id }`. `addPost` инвалидирует `LIST`. Что перезагрузится?',
            en: 'The posts list provides a tag per post and `{ type: \'Post\', id: \'LIST\' }`, a post detail provides `{ type: \'Post\', id }`. `addPost` invalidates `LIST`. What refetches?',
          },
          options: [
            { id: 'a', text: { ru: 'Только список', en: 'Only the list' } },
            { id: 'b', text: { ru: 'Список и все открытые детали постов', en: 'The list and every open post detail' } },
            { id: 'c', text: { ru: 'Ничего, пока пользователь не обновит страницу', en: 'Nothing until the user reloads the page' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Тег `LIST` предоставляет только запрос списка; детали постов от добавления нового не изменились и остаются в кеше. В этом смысл паттерна.',
            en: 'Only the list query provides the `LIST` tag; post details are not affected by adding a new post and stay cached. That is the point of the pattern.',
          },
          difficulty: 2,
        },
        {
          id: 'only-subscribed',
          kind: 'single',
          prompt: {
            ru: 'Запись кеша без подписчиков ждёт истечения `keepUnusedDataFor`, и её тег инвалидировали. Что произойдёт?',
            en: 'A cache entry without subscribers is waiting for `keepUnusedDataFor` to expire, and its tag gets invalidated. What happens?',
          },
          options: [
            { id: 'a', text: { ru: 'Запроса не будет: данные обновятся, если кто-то подпишется снова', en: 'No request: the data is refreshed if someone subscribes again' } },
            { id: 'b', text: { ru: 'Запись немедленно перезагрузится', en: 'The entry refetches immediately' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Перезагружаются только записи с активными подписками — запросов за данными, которые никто не смотрит, не будет.',
            en: 'Only entries with active subscriptions refetch — there are no requests for data nobody is looking at.',
          },
          difficulty: 2,
        },
        {
          id: 'error-tags',
          kind: 'single',
          prompt: {
            ru: 'Почему в `providesTags: (result) => …` стоит возвращать тег и тогда, когда `result` равен `undefined`?',
            en: 'Why should `providesTags: (result) => …` return a tag even when `result` is `undefined`?',
          },
          options: [
            { id: 'a', text: { ru: 'Упавший запрос иначе не предоставит тегов и не перезагрузится после следующей mutation', en: 'Otherwise a failed query provides no tags and does not refetch after the next mutation' } },
            { id: 'b', text: { ru: 'Иначе RTK Query выбросит ошибку', en: 'Otherwise RTK Query throws an error' } },
            { id: 'c', text: { ru: '`undefined` означает, что запрос ещё не начался', en: '`undefined` means the request has not started yet' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`result` равен `undefined` при ошибке. Если вернуть пустой массив, запись не связана ни с одним тегом и инвалидация её не заденет — повторной попытки не будет.',
            en: '`result` is `undefined` on error. If you return an empty array, the entry is linked to no tag and invalidation never reaches it — there is no retry.',
          },
          difficulty: 3,
        },
      ],
      tasks: [
        {
          id: 'select-invalidated',
          title: { ru: 'Какие запросы перезагрузить', en: 'Which queries to refetch' },
          description: {
            ru: 'Напишите `selectInvalidated(entries, tags)` по правилам RTK Query. `entries` — массив `{ key, subscribed, provides }`, где `provides` — теги-строки или `{ type, id? }`; `tags` — инвалидируемые теги в той же форме. Верните `key` записей с `subscribed: true`, у которых хотя бы один тег совпал: тег без id совпадает с любым тегом того же типа, тег с id — только с тем же типом и тем же id. Строка `\'Post\'` равнозначна `{ type: \'Post\' }`.',
            en: 'Write `selectInvalidated(entries, tags)` following the RTK Query rules. `entries` is an array of `{ key, subscribed, provides }`, where `provides` holds string tags or `{ type, id? }`; `tags` are the invalidated tags in the same form. Return the `key` of entries with `subscribed: true` that have at least one match: a tag without an id matches any tag of the same type, a tag with an id matches only the same type and id. The string `\'Post\'` equals `{ type: \'Post\' }`.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `function selectInvalidated(entries: any[], tags: any[]) {
  const types = tags.map((tag) => (typeof tag === 'string' ? tag : tag.type));
  return entries
    .filter((entry) => entry.provides.some((tag: any) => types.includes(typeof tag === 'string' ? tag : tag.type)))
    .map((entry) => entry.key);
}
`,
          solution: `function selectInvalidated(entries: any[], tags: any[]) {
  const normalize = (tag: any) => (typeof tag === 'string' ? { type: tag } : tag);
  const invalidated = tags.map(normalize);
  return entries
    .filter((entry) => entry.subscribed)
    .filter((entry) =>
      entry.provides
        .map(normalize)
        .some((provided: any) =>
          invalidated.some((tag) => tag.type === provided.type && (tag.id === undefined || tag.id === provided.id)),
        ),
    )
    .map((entry) => entry.key);
}
`,
          tests: `
const entries = [
  { key: 'getPosts', subscribed: true, provides: [{ type: 'Post', id: 1 }, { type: 'Post', id: 2 }, { type: 'Post', id: 'LIST' }] },
  { key: 'getPost(1)', subscribed: true, provides: [{ type: 'Post', id: 1 }] },
  { key: 'getPost(2)', subscribed: false, provides: [{ type: 'Post', id: 2 }] },
  { key: 'getStats', subscribed: true, provides: ['Post'] },
  { key: 'getUsers', subscribed: true, provides: ['User'] },
];

test('LIST invalidates only the list', () => {
  expect(selectInvalidated(entries, [{ type: 'Post', id: 'LIST' }])).toEqual(['getPosts']);
});

test('an id tag hits exact matches only', () => {
  expect(selectInvalidated(entries, [{ type: 'Post', id: 1 }])).toEqual(['getPosts', 'getPost(1)']);
});

test('a general tag hits every tag of its type, subscribed entries only', () => {
  expect(selectInvalidated(entries, ['Post'])).toEqual(['getPosts', 'getPost(1)', 'getStats']);
});

test('several tags', () => {
  expect(selectInvalidated(entries, ['User', { type: 'Post', id: 2 }])).toEqual(['getPosts', 'getUsers']);
});
`,
          hints: [
            {
              ru: 'Приведите все теги к виду `{ type, id }`; совпадение — равные типы и (`id` инвалидируемого тега не задан или равен `id` предоставленного).',
              en: 'Normalise every tag to `{ type, id }`; a match is equal types and (the invalidated tag has no `id` or it equals the provided `id`).',
            },
          ],
        },
      ],
    },
    {
      id: 'cache-updates',
      title: { ru: 'Mutations и обновления кеша', en: 'Mutations and cache updates' },
      summary: {
        ru: 'Инвалидация, пессимистичные и оптимистичные обновления, onQueryStarted, updateQueryData и undo, сравнение с createAsyncThunk.',
        en: 'Invalidation, pessimistic and optimistic updates, onQueryStarted, updateQueryData and undo, a comparison with createAsyncThunk.',
      },
      sources: [
        { title: 'RTK Query — Mutations', url: 'https://redux-toolkit.js.org/rtk-query/usage/mutations' },
        { title: 'RTK Query — Manual Cache Updates', url: 'https://redux-toolkit.js.org/rtk-query/usage/manual-cache-updates' },
        { title: 'RTK Query — Comparison with other tools', url: 'https://redux-toolkit.js.org/rtk-query/comparison' },
      ],
      quiz: [
        {
          id: 'optimistic-steps',
          kind: 'single',
          prompt: { ru: 'Как устроено оптимистичное обновление в RTK Query?', en: 'How is an optimistic update done in RTK Query?' },
          options: [
            { id: 'a', text: { ru: 'В `onQueryStarted` сразу `updateQueryData`, затем `await queryFulfilled`, при ошибке `patchResult.undo()`', en: 'In `onQueryStarted`, `updateQueryData` right away, then `await queryFulfilled`, and `patchResult.undo()` on error' } },
            { id: 'b', text: { ru: 'Дождаться `queryFulfilled`, затем `upsertQueryData` с ответом', en: 'Wait for `queryFulfilled`, then `upsertQueryData` with the response' } },
            { id: 'c', text: { ru: 'Вызвать `invalidatesTags` до отправки запроса', en: 'Call `invalidatesTags` before the request is sent' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Оптимистично — значит менять кеш до ответа и откатывать по записанным патчам при сбое. Второй вариант — пессимистичное обновление: кеш меняется после ответа.',
            en: 'Optimistic means changing the cache before the response and rolling back with the recorded patches on failure. The second option is a pessimistic update: the cache changes after the response.',
          },
          difficulty: 2,
        },
        {
          id: 'mutation-cache',
          kind: 'single',
          prompt: {
            ru: 'Два компонента используют `useSavePostMutation()`. Увидит ли второй компонент `isLoading`, когда сохранение запустил первый?',
            en: 'Two components use `useSavePostMutation()`. Does the second component see `isLoading` when the first one starts a save?',
          },
          options: [
            { id: 'a', text: { ru: 'Нет, если не задан общий `fixedCacheKey`', en: 'No, unless a shared `fixedCacheKey` is set' } },
            { id: 'b', text: { ru: 'Да: результаты mutation кешируются как у запросов', en: 'Yes: mutation results are cached like queries' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Каждый хук mutation отслеживает только свои вызовы. `fixedCacheKey` связывает несколько хуков с одним состоянием mutation.',
            en: 'Each mutation hook tracks only its own calls. `fixedCacheKey` ties several hooks to one mutation state.',
          },
          difficulty: 2,
        },
        {
          id: 'simplest-strategy',
          kind: 'single',
          prompt: {
            ru: 'Какая стратегия обновления кеша после mutation самая простая и всегда даёт данные сервера?',
            en: 'Which cache update strategy after a mutation is the simplest and always yields server data?',
          },
          options: [
            { id: 'a', text: { ru: 'Инвалидация тегов', en: 'Tag invalidation' } },
            { id: 'b', text: { ru: 'Оптимистичное обновление', en: 'An optimistic update' } },
            { id: 'c', text: { ru: 'Ручное изменение состояния через свой reducer', en: 'Changing the state manually in your own reducer' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Инвалидация просто перезагружает затронутые запросы — ценой лишнего запроса и задержки. Оптимистичное обновление быстрее, но показывает предполагаемые данные и требует отката.',
            en: 'Invalidation simply refetches the affected queries — at the cost of an extra request and some delay. An optimistic update is faster but shows assumed data and needs rollback.',
          },
          difficulty: 1,
        },
        {
          id: 'where-ui-state',
          kind: 'single',
          prompt: {
            ru: 'Где в приложении с RTK Query хранить, открыта ли боковая панель?',
            en: 'In an app with RTK Query, where do you keep whether the sidebar is open?',
          },
          options: [
            { id: 'a', text: { ru: 'В обычном slice или в локальном состоянии компонента', en: 'In a regular slice or in local component state' } },
            { id: 'b', text: { ru: 'В кеше RTK Query через `queryFn`', en: 'In the RTK Query cache via `queryFn`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'RTK Query предназначен для серверного состояния. Клиентское состояние интерфейса хранится в slice-ах или в компоненте; `queryFn` нужен для нестандартной загрузки данных, а не для флагов интерфейса.',
            en: 'RTK Query is meant for server state. Client UI state lives in slices or in the component; `queryFn` is for non-standard data fetching, not for UI flags.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'optimistic-update',
          title: { ru: 'Оптимистичное обновление с откатом', en: 'Optimistic update with rollback' },
          description: {
            ru: 'Напишите `optimisticUpdate(cache, key, recipe, request)`, где `cache` — `Map`, `recipe(previous)` возвращает новое значение (не мутируя старое), а `request()` возвращает Promise. Функция сразу записывает `recipe(previous)` в кеш, затем ждёт `request()`: при успехе возвращает его результат, при ошибке восстанавливает прежнее значение и пробрасывает ошибку.',
            en: 'Write `optimisticUpdate(cache, key, recipe, request)` where `cache` is a `Map`, `recipe(previous)` returns a new value (without mutating the old one), and `request()` returns a Promise. The function immediately writes `recipe(previous)` into the cache, then awaits `request()`: on success it returns its result, on failure it restores the previous value and rethrows.',
          },
          difficulty: 1,
          language: 'typescript',
          starter: `async function optimisticUpdate(cache: Map<string, any>, key: string, recipe: (previous: any) => any, request: () => Promise<any>) {
  const result = await request();
  cache.set(key, recipe(cache.get(key)));
  return result;
}
`,
          solution: `async function optimisticUpdate(cache: Map<string, any>, key: string, recipe: (previous: any) => any, request: () => Promise<any>) {
  const previous = cache.get(key);
  cache.set(key, recipe(previous));
  try {
    return await request();
  } catch (error) {
    cache.set(key, previous);
    throw error;
  }
}
`,
          tests: `
const post = Object.freeze({ id: 1, likes: 3 });
const like = (p) => ({ ...p, likes: p.likes + 1 });

test('updates the cache before the request finishes', async () => {
  const cache = new Map([['getPost(1)', post]]);
  const pending = optimisticUpdate(cache, 'getPost(1)', like, () => sleep(10).then(() => 'ok'));
  expect(cache.get('getPost(1)').likes).toBe(4);
  await expect(pending).resolves.toBe('ok');
  expect(cache.get('getPost(1)').likes).toBe(4);
});

test('rolls back on failure', async () => {
  const cache = new Map([['getPost(1)', post]]);
  const failing = () => sleep(5).then(() => { throw new Error('500'); });
  await expect(optimisticUpdate(cache, 'getPost(1)', like, failing)).rejects.toHaveProperty('message', '500');
  expect(cache.get('getPost(1)')).toBe(post);
});
`,
          hints: [
            {
              ru: 'Сохраните прежнее значение до записи, а откат сделайте в `catch` и пробросьте ошибку дальше.',
              en: 'Save the previous value before writing, roll back in `catch` and rethrow the error.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'optimistic-then-invalidate',
      kind: 'single',
      prompt: {
        ru: 'Зачем к оптимистичному обновлению иногда добавляют `invalidatesTags` для того же поста?',
        en: 'Why is `invalidatesTags` for the same post sometimes added to an optimistic update?',
      },
      options: [
        { id: 'a', text: { ru: 'Чтобы после ответа сервера перезагрузить запись и сверить предполагаемые данные с настоящими', en: 'To refetch the entry after the server responds and reconcile the assumed data with the real data' } },
        { id: 'b', text: { ru: 'Без этого `undo()` не сработает', en: 'Without it `undo()` does not work' } },
        { id: 'c', text: { ru: 'Чтобы отменить запрос', en: 'To cancel the request' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Оптимистичный патч — догадка клиента; сервер мог вычислить поля иначе (метки времени, счётчики). Инвалидация после завершения подтягивает истинные данные. `undo()` работает и без тегов.',
        en: 'An optimistic patch is the client’s guess; the server may compute fields differently (timestamps, counters). Invalidation after completion pulls in the true data. `undo()` works without tags.',
      },
      difficulty: 2,
    },
    {
      id: 'two-components-lifetime',
      kind: 'single',
      prompt: {
        ru: 'Два компонента используют `useGetPostQuery("1")`. Один размонтировался. Что с данными?',
        en: 'Two components use `useGetPostQuery("1")`. One of them unmounts. What about the data?',
      },
      options: [
        { id: 'a', text: { ru: 'Остаются: у записи ещё есть подписка, таймер `keepUnusedDataFor` не запущен', en: 'They stay: the entry still has a subscription, the `keepUnusedDataFor` timer has not started' } },
        { id: 'b', text: { ru: 'Удаляются через 60 секунд', en: 'They are removed after 60 seconds' } },
        { id: 'c', text: { ru: 'Перезагружаются для оставшегося компонента', en: 'They are refetched for the remaining component' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Подписки считаются по ссылкам: таймер удаления запускается только при нуле подписок. Размонтирование одного компонента ничего не перезагружает.',
        en: 'Subscriptions are reference-counted: the removal timer starts only at zero subscriptions. Unmounting one component triggers no refetch.',
      },
      difficulty: 1,
    },
    {
      id: 'skip-token',
      kind: 'single',
      prompt: {
        ru: 'Детали пользователя нужно загрузить только после того, как выбран `userId` (до этого он `undefined`). Как это выразить?',
        en: 'User details must load only after a `userId` is selected (until then it is `undefined`). How do you express that?',
      },
      options: [
        { id: 'a', text: '`useGetUserQuery(userId ?? skipToken)`' },
        { id: 'b', text: '`useGetUserQuery(userId)` и проверка `undefined` в `query`' },
        { id: 'c', text: '`useGetUserQuery(userId, { pollingInterval: 0 })`' },
      ],
      correct: ['a'],
      explanation: {
        ru: '`skipToken` (или `skip: true`) не запускает запрос и не создаёт запись кеша, пока аргумента нет. Без него запрос с `undefined` уйдёт на сервер; `pollingInterval: 0` просто выключает опрос.',
        en: '`skipToken` (or `skip: true`) runs no request and creates no cache entry until there is an argument. Without it a request with `undefined` goes to the server; `pollingInterval: 0` just disables polling.',
      },
      difficulty: 1,
    },
  ],
};
