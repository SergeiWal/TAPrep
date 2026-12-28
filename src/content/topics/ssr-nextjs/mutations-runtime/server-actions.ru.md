## Server Functions и Server Actions

**Server Function** — асинхронная функция с директивой `'use server'`, которая выполняется на сервере и может вызываться с клиента. Когда её используют как `action` формы или вызывают из перехода (transition), чтобы изменить данные, React и Next.js называют её **Server Action**.

```ts
// app/actions.ts
'use server';
import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';

export async function createPost(formData: FormData) {
  const session = await verifySession();
  const title = String(formData.get('title') ?? '').trim();
  if (!title) return { error: 'Нужен заголовок' };
  const post = await db.post.create({ data: { title, authorId: session.userId } });
  updateTag('posts');
  redirect(`/posts/${post.id}`);
}
```

Директиву ставят в начале файла (тогда каждый экспорт — Server Function) или в начале тела асинхронной функции внутри Server Component. Client Components импортируют Server Functions из файла с `'use server'`.

## Как устроен вызов

Сборка заменяет функцию в клиентском коде ссылкой с идентификатором. Вызов отправляет `POST`-запрос на текущий маршрут с сериализованными аргументами; сервер выполняет функцию и возвращает ответ за **один сетевой круг**: сериализованный результат и, если действие ревалидировало данные или сделало редирект, обновлённый RSC payload. Интерфейс обновляется без отдельного запроса.

Аргументы и результат должны быть сериализуемыми. Вызовы от одного клиента отправляются по очереди, поэтому не используйте Server Actions для параллельной загрузки данных — это задача Server Components.

## Формы и прогрессивное улучшение

```tsx
export default function NewPost() {
  return (
    <form action={createPost}>
      <input name="title" />
      <button type="submit">Создать</button>
    </form>
  );
}
```

`<form action={serverFunction}>`, отрендеренная Server Component, работает **до загрузки JavaScript**: браузер отправляет обычный POST. После гидрации React перехватывает отправку и выполняет её без перезагрузки страницы.

## Ожидание, результат и оптимистичный интерфейс

| Хук | Назначение |
|---|---|
| `useActionState(action, initialState)` | Возвращает `[state, formAction, isPending]`; действие получает `(prevState, formData)` |
| `useFormStatus()` | `pending` родительской `<form>` — для компонента кнопки отправки |
| `useOptimistic(state, update)` | Сразу показывает ожидаемый результат и откатывает его, если действие упало |

```tsx
'use client';
import { useActionState } from 'react';
import { signup } from './actions';

export function SignupForm() {
  const [state, formAction, isPending] = useActionState(signup, { errors: {} });
  return (
    <form action={formAction}>
      <input name="email" defaultValue={state.values?.email} />
      {state.errors.email && <p>{state.errors.email}</p>}
      <button disabled={isPending}>Зарегистрироваться</button>
    </form>
  );
}
```

**Ожидаемые** ошибки (валидация, «email занят») возвращайте значением и показывайте; **неожиданные** пусть бросаются — их обработает ближайший `error.tsx`.

## После мутации

- `updateTag(tag)` или `revalidatePath(path)` — страница покажет свежие данные в том же ответе;
- `refresh()` — обновить клиентский роутер, не сбрасывая данные с тегами;
- `redirect(url)` — перейти после успеха; внутри он бросает исключение, поэтому вызывайте его вне `try/catch`.

## Безопасность

Каждая Server Function — публичный HTTP-эндпоинт. Next.js сравнивает заголовки `Origin` и `Host`, чтобы блокировать межсайтовые запросы, генерирует неугадываемые идентификаторы, шифрует значения, захваченные встроенными функциями, и ограничивает размер тела запроса (по умолчанию 1 МБ, `serverActions.bodySizeLimit`). Ничто из этого не заменяет собственных проверок: валидируйте входные данные и проверяйте аутентификацию и права внутри каждого действия.

## Что спрашивают на собеседовании

- Чем Server Function отличается от Server Action?
- Как форма с Server Action работает до загрузки JavaScript?
- Что возвращает `useActionState` и какие аргументы получает действие?
- Как показать свежие данные после мутации?
- Какие проверки безопасности каждый Server Action должен делать сам?
