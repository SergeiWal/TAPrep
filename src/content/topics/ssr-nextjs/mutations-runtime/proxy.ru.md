## От `middleware` к `proxy`

Next.js может выполнить код **до маршрутизации запроса**: сделать редирект или rewrite, выставить заголовки или cookie, ответить напрямую. До Next.js 15 этот файл назывался `middleware.ts`; Next.js 16 переименовал его в **`proxy.ts`**, а старое имя объявил устаревшим. Причины по документации: «middleware» путали с middleware из Express и злоупотребляли им, а «proxy» описывает сетевую границу перед приложением. Переименование делает codemod:

```bash
npx @next/codemod@canary middleware-to-proxy .
```

```ts
// proxy.ts — в корне проекта (или в src/), рядом с app/
import { NextResponse, type NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const session = request.cookies.get('session');
  if (!session && request.nextUrl.pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/account/:path*'],
};
```

Файл экспортирует одну функцию — с именем `proxy` или по умолчанию — и необязательный `config`.

## Что может вернуть Proxy

| Возврат | Эффект |
|---|---|
| `NextResponse.next()` или ничего | Продолжить маршрутизацию; можно передать изменённые заголовки запроса или ответа |
| `NextResponse.redirect(url)` | Отправить браузеру редирект 307/308; URL меняется |
| `NextResponse.rewrite(url)` | Отдать другой маршрут под тем же URL; браузер этого не видит |
| `Response.json(…)` / `new Response(…)` | Ответить напрямую, например 401 для запроса к API |

Чтобы передать данные приложению, выставляйте заголовки запроса через `NextResponse.next({ request: { headers } })`. Если передать `headers` на верхнем уровне, они уйдут клиенту.

## Matcher

Без matcher Proxy выполняется для **каждого** запроса, включая `_next/static`, `_next/image` и файлы из `public`. Проверка, которая перенаправляет анонимов, может тогда заблокировать CSS и скрипты. Ограничьте её:

```ts
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)'],
};
```

Шаблоны следуют `path-to-regexp`: `:param` — один сегмент, `:param*` — ноль и более, `:param+` — один и более, `:param?` — необязательный, а в скобках пишется регулярное выражение. Значения должны быть константами, потому что читаются при сборке. Объектные matcher-ы добавляют условия `has` и `missing` по заголовкам, cookie и query-параметрам.

## Где Proxy находится в обработке запроса

1. `headers` из `next.config.js`
2. `redirects` из `next.config.js`
3. **Proxy**
4. Rewrites `beforeFiles`
5. Маршруты файловой системы (`public`, `_next/static`, `app`, `pages`)
6. Rewrites `afterFiles`
7. Динамические маршруты
8. Rewrites `fallback`

## Среда выполнения и ограничения

В Next.js 16 Proxy работает в **среде Node.js**, и опцию `runtime` в файле Proxy задать нельзя. Командам, которым для этой логики нужна Edge-среда, пока можно оставить устаревший `middleware.ts`. Proxy задуман как код, выполняемый отдельно от рендера, возможно на CDN, поэтому не полагайтесь на общее состояние модулей.

## Не ограничивайте авторизацию одним Proxy

Proxy хорош для оптимистичных проверок: перенаправить пользователя без cookie сессии ещё до рендера. Но полноценным слоем авторизации он не является:

- Server Functions — это POST-запросы на маршрут страницы; изменение matcher или перенос действия может незаметно обойти Proxy;
- наличие cookie не означает, что сессия действительна и что пользователю можно видеть эту запись.

Проверяйте сессию и права повторно в слое доступа к данным и внутри каждой Server Function.

## Что спрашивают на собеседовании

- Почему в Next.js 16 `middleware` переименовали в `proxy`?
- Чем `redirect` отличается от `rewrite` в Proxy?
- Почему matcher должен исключать `_next/static` и `_next/image`?
- На каком шаге обработки запроса выполняется Proxy?
- Почему одного Proxy недостаточно для авторизации?
