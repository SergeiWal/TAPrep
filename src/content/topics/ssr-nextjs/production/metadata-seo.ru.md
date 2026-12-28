## Два способа задать метаданные

В App Router `<head>` формируется через **Metadata API**. `layout` или `page` (только Server Components) экспортирует либо статический объект, либо функцию:

```tsx
// app/layout.tsx
import type { Metadata } from 'next';

export const metadata: Metadata = {
  metadataBase: new URL('https://acme.com'),
  title: { template: '%s | Acme', default: 'Acme' },
  description: 'Магазин Acme',
  openGraph: { siteName: 'Acme', images: ['/og.png'] },
};

// app/products/[id]/page.tsx
export async function generateMetadata({ params }: PageProps<'/products/[id]'>): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id); // мемоизирован: страница вызывает его тоже
  return {
    title: product.name,                // → "Телефон | Acme"
    description: product.summary,
    alternates: { canonical: `/products/${id}` },
    openGraph: { images: [product.image] },
  };
}
```

`next/head` из Pages Router в `app` не работает. Для `viewport` и `themeColor` есть свои экспорты — `viewport` и `generateViewport`.

## Как сливаются метаданные

Next.js вычисляет метаданные от корневого макета к странице и сливает объекты **поверхностно**: ключ, заданный более глубоким сегментом, заменяет тот же ключ сверху. Вложенные объекты глубоко не сливаются:

| Корневой макет | Страница | Результат |
|---|---|---|
| `openGraph: { siteName: 'Acme', images: ['/og.png'] }` | `openGraph: { images: ['/phone.png'] }` | `openGraph: { images: ['/phone.png'] }` — `siteName` пропал |
| `description: 'Магазин'` | — | `description: 'Магазин'` |

Чтобы сохранить общие поля, вынесите их в модуль и разверните в дочернем объекте через spread.

## Шаблоны заголовков

| Поле | Эффект |
|---|---|
| `title: 'Телефон'` | Заголовок этого сегмента; применяется ближайший `template` предков |
| `title.template: '%s | Acme'` | Действует на заголовки **дочерних** сегментов, а не того, где задан |
| `title.default: 'Acme'` | Используется, если дочерний сегмент не задал заголовок; обязателен вместе с `template` |
| `title.absolute: 'Оформление заказа'` | Игнорирует все родительские шаблоны |

## Файлы метаданных

Файловые конвенции в `app` создают теги и маршруты без кода:

| Файл | Что даёт |
|---|---|
| `favicon.ico`, `icon.png`, `apple-icon.png` | Теги `<link rel="icon">` |
| `opengraph-image.png` или `.tsx`, `twitter-image` | Картинки Open Graph и Twitter; `.tsx` рендерится через `ImageResponse` |
| `robots.txt` или `robots.ts` | `/robots.txt` |
| `sitemap.xml` или `sitemap.ts` | `/sitemap.xml`; `generateSitemaps` делит большие карты сайта |
| `manifest.json` или `manifest.ts` | Манифест веб-приложения |

## Метаданные и стриминг

`generateMetadata` может ждать данные. При стриминге Next.js может сначала отправить оболочку страницы, а метаданные дослать в `<head>` позже. Роботы, которые не умеют обрабатывать досылаемые метаданные, определяются по user agent и получают блокирующие метаданные (настраивается через `htmlLimitedBots`). Данные для `generateMetadata` и страницы стоит загружать через мемоизированный `fetch` или `cache` из React, чтобы запрос выполнялся один раз.

## SEO за пределами тегов

- Основа — HTML, отрендеренный на сервере или пререндеренный: роботы видят контент без выполнения JavaScript.
- Задавайте `alternates.canonical`, чтобы избежать дублей между вариантами URL, и `alternates.languages` для локализованных страниц (`hreflang`).
- Для отсутствующих записей возвращайте настоящий 404 через `notFound()`, а не 200 с текстом ошибки.
- Для перемещённого контента используйте `permanentRedirect()` (308).
- Структурированные данные помещаются в `<script type="application/ld+json">`, который рендерит страница.

## Что спрашивают на собеседовании

- Чем `metadata` отличается от `generateMetadata`?
- Как сливаются метаданные макета и страницы и что происходит с вложенными объектами?
- Где действует `title.template` и зачем нужны `title.default` и `title.absolute`?
- Как сгенерировать картинку Open Graph для каждой страницы?
- Как не загружать одни и те же данные дважды в `generateMetadata` и в странице?
