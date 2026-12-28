## Почему о Pages Router всё ещё спрашивают

Каталог `pages` по-прежнему поддерживается, на нём работает много продакшен-приложений, а сравнение с App Router — частая тема собеседований. Загрузка данных в нём устроена на уровне страницы: специальные экспортируемые функции выполняются на сервере и передают пропсы компоненту страницы.

## Функции загрузки данных

| Функция | Когда выполняется | Для чего |
|---|---|---|
| `getStaticProps` | При сборке (и при ревалидации) | Статические страницы; `revalidate` включает ISR |
| `getStaticPaths` | При сборке | Перечисляет динамические пути для пререндера через `getStaticProps` |
| `getServerSideProps` | На каждый запрос | Страницы, зависящие от запроса (cookie, query, персонализация) |

```tsx
// pages/posts/[slug].tsx
export async function getStaticPaths() {
  const posts = await getPosts();
  return { paths: posts.map((p) => ({ params: { slug: p.slug } })), fallback: 'blocking' };
}

export async function getStaticProps({ params }) {
  const post = await getPost(params.slug);
  if (!post) return { notFound: true };
  return { props: { post }, revalidate: 60 };
}

export default function PostPage({ post }) {
  return <article>{post.title}</article>;
}
```

`getStaticProps` и `getServerSideProps` могут вернуть и `{ redirect: { destination, permanent } }`. Пропсы должны сериализоваться в JSON: `Date` нужно превратить в строку.

## `fallback` в `getStaticPaths`

| Значение | Запрос пути, не сгенерированного при сборке |
|---|---|
| `false` | 404 |
| `true` | Сразу отдаёт запасную версию страницы (`router.isFallback` равен `true`), генерирует страницу в фоне и подставляет данные; следующие запросы получают сгенерированную страницу |
| `'blocking'` | Рендерит на сервере при первом запросе, как SSR, и кэширует результат; следующие запросы получают статическую страницу |

## Остальное в Pages Router

- `pages/_app.tsx` оборачивает каждую страницу (глобальные стили, провайдеры); `pages/_document.tsx` настраивает `<html>` и `<body>`.
- `next/head` задаёт `<title>` и мета-теги страницы.
- `next/router` даёт `useRouter()` с `query`, `push`, `isFallback`.
- `pages/api/*.ts` описывает API Routes с `req` и `res` в стиле Node.js.
- Все компоненты клиентские: гидрируется вся страница.

## Соответствие App Router

| Pages Router | App Router |
|---|---|
| `getServerSideProps` | Асинхронный Server Component, читающий данные запроса (`cookies()`, `headers()`), со стримингом через `<Suspense>` |
| `getStaticProps` | Асинхронный Server Component с кэшированными данными (`use cache` или кэшированный `fetch`) |
| `getStaticProps` + `revalidate` | `cacheLife` или `next.revalidate` плюс `revalidateTag`/`updateTag` |
| `getStaticPaths` | `generateStaticParams` |
| `fallback: false` | `dynamicParams = false` |
| `_app`, `_document` | Корневой `app/layout.tsx` |
| `next/head` | `metadata` / `generateMetadata` |
| API Routes | Route Handlers (`route.ts`) и Server Actions |
| `next/router` | `next/navigation` (`useRouter`, `usePathname`, `useSearchParams`) |

Ключевые концептуальные отличия: загрузка данных переходит с границы страницы в любой Server Component; макеты вкладываются и сохраняются; JavaScript отправляют только Client Components. Оба роутера могут сосуществовать в одном приложении во время миграции, но переход между ними — полная загрузка страницы.

## Что спрашивают на собеседовании

- Когда выполняется `getStaticProps` и что меняет `revalidate`?
- Сравните `fallback: false`, `true` и `'blocking'`.
- Что заменяет `getServerSideProps` в App Router?
- Что делают `_app` и `_document` и что их заменяет?
- Могут ли Pages Router и App Router жить в одном проекте?
