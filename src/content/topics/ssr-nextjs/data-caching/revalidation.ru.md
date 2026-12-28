## Два способа обновить кэшированные данные

Кэшированные данные рано или поздно должны меняться. В Next.js есть два вида ревалидации:

| Вид | Что запускает | Инструменты |
|---|---|---|
| По времени | Прошёл интервал | `cacheLife` (`revalidate`, `expire`), `fetch(url, { next: { revalidate } })`, `revalidate` сегмента |
| По требованию | Ваш код после мутации или вебхук | `revalidateTag`, `updateTag`, `revalidatePath`, `refresh` |

## Stale-while-revalidate

Ревалидация по времени и `revalidateTag` подчиняются одному правилу: запрос, который нашёл устаревшие данные, **сразу получает устаревшие данные** и запускает регенерацию в фоне. Свежие данные получат следующие запросы. Запрос блокируется, только если записи нет совсем или прошло время `expire`.

Хронология при `revalidate: 60`:

| Время | Событие | Ответ |
|---|---|---|
| 0 с | Первый запрос, кэш пуст | Сгенерирован и сохранён (MISS) |
| 30 с | Запрос | Из кэша (HIT) |
| 90 с | Запрос | Сразу старое значение (STALE), начинается регенерация |
| 91 с | Регенерация закончилась | Кэш обновлён |
| 95 с | Запрос | Новое значение (HIT) |

Если регенерация бросила ошибку, продолжает отдаваться последнее успешное значение, а следующий запрос попробует снова.

## Теги

Пометьте кэшированные данные тегом и сбрасывайте все записи с этим тегом сразу на всех страницах:

```ts
// Cache Components
async function getPost(slug: string) {
  'use cache';
  cacheLife('days');
  cacheTag('posts', `post-${slug}`);
  return db.post.findUnique({ where: { slug } });
}

// Предыдущая модель
fetch(url, { next: { tags: ['posts'] } });
```

## `revalidateTag`, `updateTag`, `revalidatePath`, `refresh`

В Next.js 16 сигнатуры и роли такие:

| Функция | Где | Эффект |
|---|---|---|
| `revalidateTag(tag, profile)` | Server Functions, Route Handlers | Помечает записи с тегом устаревшими; с `'max'` читатели получают старое, пока идёт обновление |
| `revalidateTag(tag, { expire: 0 })` | Там же | Истекает сразу: следующий запрос блокируется (для вебхуков) |
| `updateTag(tag)` | Только Server Actions | Истекает и обновляется в том же запросе: пользователь видит свою запись |
| `revalidatePath(path, type?)` | Server Functions, Route Handlers | Сбрасывает путь страницы или макета |
| `refresh()` | Только Server Actions | Обновляет клиентский роутер, не трогая данные с тегами |

Вызов `revalidateTag(tag)` с одним аргументом в Next.js 16 объявлен устаревшим. Выбирайте профиль осознанно: `'max'` — для блога или каталога, где небольшая задержка допустима, `updateTag` — для формы, где пользователь должен увидеть изменение.

```ts
'use server';
import { updateTag } from 'next/cache';

export async function updateProfile(formData: FormData) {
  await db.user.update({ /* … */ });
  updateTag(`user-${userId}`); // пользователь читает свою запись
}
```

Вебхук из CMS не может вызвать `updateTag` (это не Server Action), поэтому он обращается к Route Handler:

```ts
export async function POST(request: Request) {
  const { tag, secret } = await request.json();
  if (secret !== process.env.REVALIDATE_SECRET) return new Response('Forbidden', { status: 403 });
  revalidateTag(tag, { expire: 0 });
  return Response.json({ revalidated: true });
}
```

## Что удивляет

- **Ревалидация ленивая.** `revalidateTag` только помечает данные; регенерация происходит при следующем запросе страницы с этим тегом, а не в момент вызова.
- **Несколько экземпляров.** У каждого экземпляра при self-hosting свой кэш в памяти. Сброс по тегу должен дойти до всех: нужен общий cache handler и распределённая координация тегов в вашей инфраструктуре.
- **Клиентский кэш.** Серверный сброс из Route Handler не обновляет уже открытые вкладки. В Server Action `updateTag`, `revalidatePath` или профиль с `expire: 0` сбрасывают и клиентский кэш.
- **Разработка.** В `next dev` страницы рендерятся на каждый запрос, поэтому ревалидацию по времени там не увидеть.

## Что спрашивают на собеседовании

- Опишите stale-while-revalidate на хронологии.
- Чем `revalidateTag(tag, 'max')` отличается от `updateTag(tag)`?
- Почему вебхук не может вызвать `updateTag` и что он вызывает вместо этого?
- Когда на самом деле происходит регенерация после `revalidateTag`?
- Что происходит со страницей ISR, если регенерация упала?
