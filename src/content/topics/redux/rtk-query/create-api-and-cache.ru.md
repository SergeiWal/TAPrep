## Какую задачу решает RTK Query

Загрузка серверных данных через thunk-и означает писать одно и то же снова и снова: флаги загрузки и ошибки, хранение результатов, защиту от дублирующихся запросов, решение, когда данные устарели, повторную загрузку после изменения. **RTK Query** — слой загрузки и кеширования данных внутри Redux Toolkit, который генерирует всё это по декларативному описанию endpoint-ов. Серверные данные живут в кеше, которым управляет RTK Query, а не в slice-ах, написанных вручную.

## `createApi`

```ts
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const api = createApi({
  reducerPath: 'api',                                   // где кеш лежит в store (по умолчанию 'api')
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),       // тонкая обёртка над fetch
  endpoints: (build) => ({
    getPosts: build.query<Post[], void>({ query: () => '/posts' }),
    getPost: build.query<Post, string>({
      query: (id) => `/posts/${id}`,
      transformResponse: (response: { data: Post }) => response.data,
    }),
    addPost: build.mutation<Post, NewPost>({
      query: (body) => ({ url: '/posts', method: 'POST', body }),
    }),
  }),
});

export const { useGetPostsQuery, useGetPostQuery, useAddPostMutation } = api;
```

Reducer кеша и middleware добавляют в store:

```ts
const store = configureStore({
  reducer: { [api.reducerPath]: api.reducer },
  middleware: (getDefault) => getDefault().concat(api.middleware),
});
```

Middleware управляет подписками, временем жизни кеша, опросом и инвалидацией; без него ничего не устаревает и не перезагружается.

| Элемент | Роль |
|---|---|
| `build.query` | чтение данных; результаты кешируются по аргументу |
| `build.mutation` | изменение данных на сервере; не кешируется так, как запросы |
| `baseQuery` | как отправляются запросы: `fetchBaseQuery` или своя функция |
| `queryFn` | заменяет `query` + `baseQuery` для одного endpoint-а (локальные данные, SDK, несколько вызовов) |
| `fakeBaseQuery()` | base query для API, где все endpoint-ы используют `queryFn` |
| `api.endpoints.getPost.initiate(arg)` / `.select(arg)` | тот же механизм без React-хуков |

Документация советует **один API slice на базовый URL**: все endpoint-ы одного сервера в одном `createApi`, чтобы теги могли инвалидировать данные между ними.

## Как устроен кеш

Каждый результат запроса — **запись кеша**, ключ которой — имя endpoint-а плюс **сериализованные аргументы**: `getPost("1")` и `getPost("2")` — разные записи, а два компонента с `useGetPostQuery("1")` делят одну.

- **Дедупликация**: если запрос для той же записи уже выполняется, второй подписчик ждёт его, а не отправляет новый.
- **Подписки как подсчёт ссылок**: каждый компонент с хуком добавляет подписку на запись. Пока есть хотя бы одна, данные хранятся.
- **`keepUnusedDataFor`** (по умолчанию **60 секунд**): после удаления последней подписки запись хранится ещё это время; новый подписчик сразу получит данные из кеша, иначе запись удаляется.

## Управление повторной загрузкой

| Опция | Эффект |
|---|---|
| `refetchOnMountOrArgChange` | загружать заново при монтировании (или через N секунд), даже если данные в кеше есть |
| `refetchOnFocus` / `refetchOnReconnect` | загружать заново, когда окно получило фокус / вернулась сеть — нужен `setupListeners(store.dispatch)` |
| `pollingInterval` | загружать каждые N мс, пока есть подписка |
| `skip: true` или `skipToken` | пока не выполнять запрос (например, пока неизвестен id) |

Хук возвращает `{ data, error, isLoading, isFetching, isSuccess, refetch }`: `isLoading` истинен только при первой загрузке записи, `isFetching` — при любом запросе, включая повторные.

## Что спрашивают на собеседовании

- Что RTK Query заменяет в кодовой базе на thunk-ах?
- Как определяется запись кеша и когда два компонента обслуживаются одним запросом?
- Что происходит с данными в кеше, когда отписался последний компонент?
- Чем `isLoading` отличается от `isFetching`?
