## HTTP-эндпоинты в каталоге `app`

Файл `route.ts` задаёт **Route Handler**: по функции на HTTP-метод, которая получает Web `Request` и возвращает Web `Response`. Он заменяет API Routes из Pages Router.

```ts
// app/api/posts/route.ts
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const posts = await db.post.findMany({ take: Number(searchParams.get('limit') ?? 10) });
  return Response.json(posts);
}

export async function POST(request: Request) {
  const body = await request.json();
  const post = await db.post.create({ data: body });
  return Response.json(post, { status: 201 });
}
```

Поддерживаются методы `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD` и `OPTIONS`. Запрос с методом, который файл не экспортирует, получает `405 Method Not Allowed`. Если `OPTIONS` не экспортирован, Next.js реализует его сам и выставляет заголовок `Allow` по экспортированным методам.

В одном сегменте не может быть одновременно `route.ts` и `page.tsx`: URL либо интерфейс, либо эндпоинт.

## Динамические сегменты и аргумент контекста

```ts
// app/api/posts/[id]/route.ts
export async function GET(request: Request, ctx: RouteContext<'/api/posts/[id]'>) {
  const { id } = await ctx.params; // промис, как в страницах и макетах
  const post = await db.post.findUnique({ where: { id } });
  if (!post) return new Response('Not found', { status: 404 });
  return Response.json(post);
}
```

`NextRequest` расширяет `Request` полями `nextUrl` (разобранный URL) и `cookies`; `cookies()` и `headers()` из `next/headers` тоже работают.

## Кэширование

| Модель | Обработчик `GET` |
|---|---|
| Next.js 14 | Кэшируется по умолчанию |
| Next.js 15+, предыдущая модель | Не кэшируется по умолчанию; включается через `export const dynamic = 'force-static'` |
| Next.js 16 с Cache Components | Следует той же модели пререндеринга, что и страницы: статический, если не использует runtime-данные, кэшируемые части — через `use cache` |

Остальные методы не кэшируются никогда.

## Когда нужен Route Handler

| Задача | Лучший инструмент |
|---|---|
| Данные для Server Component | Прямой вызов функции загрузки |
| Мутация из своего интерфейса | Server Action |
| Вебхук от Stripe, CMS или GitHub | **Route Handler** |
| Публичное или мобильное API, CORS | **Route Handler** |
| Ответы не в HTML: RSS, `robots.txt`, файлы, потоки | **Route Handler** (или файловые конвенции метаданных) |
| OAuth-колбэки | **Route Handler** |

## Стриминг и другие типы ответов

Обработчик может вернуть любой `Response`: `ReadableStream` для server-sent events или потока токенов от AI-модели, файл с `Content-Disposition`, редирект через `Response.redirect` или `redirect()`.

```ts
export async function GET() {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      for (const word of ['Привет', ', ', 'мир']) {
        controller.enqueue(encoder.encode(word));
        await new Promise((r) => setTimeout(r, 100));
      }
      controller.close();
    },
  });
  return new Response(stream, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
```

## Безопасность

Route Handler — обычный публичный эндпоинт. Аутентифицируйте его, проверяйте входные данные, проверяйте подписи вебхуков и явно настраивайте CORS для запросов с других доменов — в обработчике или в Proxy. В отличие от Server Actions, у Route Handlers нет встроенной проверки `Origin`.

## Что спрашивают на собеседовании

- Что Route Handler получает и что возвращает?
- Что происходит с запросом, метод которого `route.ts` не экспортирует?
- Как менялось кэширование обработчиков `GET` между Next.js 14, 15 и 16?
- Когда выбрать Route Handler, а когда Server Action?
- Могут ли `route.ts` и `page.tsx` лежать в одной папке?
