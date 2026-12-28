import type { SectionDef } from '../../../types';

export const production: SectionDef = {
  id: 'production',
  title: { ru: 'SEO, производительность и продакшен', en: 'SEO, performance and production' },
  summary: {
    ru: 'Metadata API, картинки и шрифты, Core Web Vitals, деплой и self-hosting, а также Pages Router для сравнения на собеседовании.',
    en: 'The Metadata API, images and fonts, Core Web Vitals, deployment and self-hosting, and the Pages Router for interview comparisons.',
  },
  articles: [
    {
      id: 'metadata-seo',
      title: { ru: 'Метаданные и SEO', en: 'Metadata and SEO' },
      summary: {
        ru: '`metadata` и `generateMetadata`, поверхностное слияние, шаблоны заголовков, файлы метаданных и SEO-практики.',
        en: '`metadata` and `generateMetadata`, shallow merging, title templates, metadata files and SEO practices.',
      },
      sources: [
        { title: 'Next.js — Metadata and OG images', url: 'https://nextjs.org/docs/app/getting-started/metadata-and-og-images' },
        { title: 'Next.js — generateMetadata', url: 'https://nextjs.org/docs/app/api-reference/functions/generate-metadata' },
      ],
      quiz: [
        {
          id: 'shallow-merge',
          kind: 'single',
          prompt: {
            ru: 'Макет: `openGraph: { siteName: \'Acme\', type: \'website\' }`. Страница: `openGraph: { title: \'Phone\' }`. Что окажется в итоговом `openGraph`?',
            en: 'Layout: `openGraph: { siteName: \'Acme\', type: \'website\' }`. Page: `openGraph: { title: \'Phone\' }`. What is the resulting `openGraph`?',
          },
          options: [
            { id: 'a', text: "`{ siteName: 'Acme', type: 'website', title: 'Phone' }`" },
            { id: 'b', text: "`{ title: 'Phone' }`" },
            { id: 'c', text: "`{ siteName: 'Acme', type: 'website' }`" },
            { id: 'd', text: { ru: 'Ошибка сборки из-за конфликта', en: 'A build error because of the conflict' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Метаданные сливаются поверхностно: ключ `openGraph` страницы целиком заменяет такой же ключ макета. Чтобы сохранить общие поля, их разворачивают в дочерний объект вручную.',
            en: 'Metadata merges shallowly: the `openGraph` key of the page replaces the same key of the layout entirely. To keep shared fields, spread them into the child object manually.',
          },
          difficulty: 2,
        },
        {
          id: 'template-scope',
          kind: 'single',
          prompt: {
            ru: 'Корневой макет: `title: { template: \'%s | Acme\', default: \'Acme\' }`. Какой заголовок у главной страницы `app/page.tsx` с `title: \'Home\'` и у страницы без `title`?',
            en: 'Root layout: `title: { template: \'%s | Acme\', default: \'Acme\' }`. What is the title of `app/page.tsx` with `title: \'Home\'`, and of a page without `title`?',
          },
          options: [
            { id: 'a', text: { ru: '`Home | Acme` и `Acme`', en: '`Home | Acme` and `Acme`' } },
            { id: 'b', text: { ru: '`Home` и `Acme`', en: '`Home` and `Acme`' } },
            { id: 'c', text: { ru: '`Home | Acme` и `%s | Acme`', en: '`Home | Acme` and `%s | Acme`' } },
            { id: 'd', text: { ru: '`Home | Acme` и пустой заголовок', en: '`Home | Acme` and an empty title' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Страница — дочерний сегмент макета, поэтому шаблон применяется к её заголовку. Если страница заголовок не задала, используется `title.default` макета.',
            en: 'The page is a child segment of the layout, so the template applies to its title. If the page sets no title, the `default` of the layout is used.',
          },
          difficulty: 2,
        },
        {
          id: 'metadata-where',
          kind: 'single',
          prompt: { ru: 'Где можно экспортировать `metadata` или `generateMetadata`?', en: 'Where can you export `metadata` or `generateMetadata`?' },
          options: [
            { id: 'a', text: { ru: 'В серверных `layout` и `page`', en: 'In server `layout` and `page` files' } },
            { id: 'b', text: { ru: 'В любом Client Component', en: 'In any Client Component' } },
            { id: 'c', text: { ru: 'Только в `route.ts`', en: 'Only in `route.ts`' } },
            { id: 'd', text: { ru: 'Только в `_document.tsx`', en: 'Only in `_document.tsx`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Metadata API работает в серверных макетах и страницах. Client Components его не поддерживают, а `_document` относится к Pages Router.',
            en: 'The Metadata API works in server layouts and pages. Client Components do not support it, and `_document` belongs to the Pages Router.',
          },
          difficulty: 1,
        },
        {
          id: 'metadata-files',
          kind: 'multiple',
          prompt: { ru: 'Какие файлы в `app` создают метаданные или маршруты без кода в страницах?', en: 'Which files in `app` produce metadata or routes without code in pages?' },
          options: [
            { id: 'a', text: '`opengraph-image.tsx`' },
            { id: 'b', text: '`sitemap.ts`' },
            { id: 'c', text: '`robots.txt`' },
            { id: 'd', text: '`head.tsx`' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: '`opengraph-image`, `sitemap` и `robots` — файловые конвенции метаданных. `head.tsx` в App Router не используется; теги задаются через Metadata API.',
            en: '`opengraph-image`, `sitemap` and `robots` are metadata file conventions. `head.tsx` is not used in the App Router; tags come from the Metadata API.',
          },
          difficulty: 1,
        },
        {
          id: 'not-found-seo',
          kind: 'single',
          prompt: {
            ru: 'Товар удалён из базы. Как правильно ответить на запрос его страницы с точки зрения SEO?',
            en: 'A product was deleted from the database. What is the SEO-correct response for its page?',
          },
          options: [
            { id: 'a', text: { ru: 'Вызвать `notFound()` — ответ 404', en: 'Call `notFound()`, which gives a 404' } },
            { id: 'b', text: { ru: 'Отрендерить «Товар не найден» со статусом 200', en: 'Render "Product not found" with a 200 status' } },
            { id: 'c', text: { ru: 'Редирект на главную', en: 'Redirect to the home page' } },
            { id: 'd', text: { ru: 'Пустая страница', en: 'An empty page' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Поисковик должен получить настоящий 404, чтобы убрать страницу из индекса. Страница ошибки со статусом 200 — «мягкий 404», а массовый редирект на главную тоже считается мягким 404.',
            en: 'A search engine needs a real 404 to drop the page from the index. An error page with status 200 is a "soft 404", and a blanket redirect to the home page is treated as one too.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'resolve-metadata',
          title: { ru: 'Слияние метаданных и шаблоны заголовков', en: 'Metadata merging and title templates' },
          description: {
            ru: 'Напишите `resolveMetadata(chain)`. `chain` — массив объектов метаданных от корневого макета к странице.\n\n- Все ключи, кроме `title`, сливаются поверхностно: более поздний сегмент заменяет значение целиком (вложенные объекты не сливаются).\n- `title` вычисляется проходом по сегментам; `template` изначально нет:\n  - строка `s` → заголовок равен `template.replace(\'%s\', s)`, если шаблон унаследован от предыдущих сегментов, иначе `s`;\n  - объект с `absolute` → заголовок равен `absolute`; иначе объект с `default` → заголовок равен `default` (шаблон к нему не применяется);\n  - если в объекте есть `template`, он действует на **следующие** сегменты.\n- Сегмент без `title` заголовок не меняет. Если заголовка нет совсем, ключа `title` в результате нет.',
            en: 'Write `resolveMetadata(chain)`. `chain` is an array of metadata objects from the root layout to the page.\n\n- All keys except `title` merge shallowly: a later segment replaces the value entirely (nested objects are not merged).\n- `title` is computed by walking the segments; initially there is no `template`:\n  - a string `s` gives `template.replace(\'%s\', s)` if a template was inherited from previous segments, otherwise `s`;\n  - an object with `absolute` gives `absolute`; otherwise an object with `default` gives `default` (no template applied);\n  - if the object has a `template`, it applies to the **following** segments.\n- A segment without `title` keeps the current title. If there is no title at all, the result has no `title` key.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function resolveMetadata(chain) {\n  // your code\n}\n',
          solution: String.raw`function resolveMetadata(chain) {
  const merged = {};
  let template = null;
  let title;
  for (const segment of chain) {
    for (const [key, value] of Object.entries(segment)) {
      if (key !== 'title') merged[key] = value;
    }
    const own = segment.title;
    if (typeof own === 'string') {
      title = template ? template.replace('%s', own) : own;
    } else if (own && typeof own === 'object') {
      if (typeof own.absolute === 'string') title = own.absolute;
      else if (typeof own.default === 'string') title = own.default;
      if (typeof own.template === 'string') template = own.template;
    }
  }
  return title === undefined ? merged : { ...merged, title };
}
`,
          tests: String.raw`const root = {
  title: { template: '%s | Acme', default: 'Acme' },
  description: 'Store',
  openGraph: { siteName: 'Acme', images: ['/og.png'] },
};

test('the template applies to child titles', () => {
  expect(resolveMetadata([root, { title: 'Phone' }])).toEqual({
    title: 'Phone | Acme',
    description: 'Store',
    openGraph: { siteName: 'Acme', images: ['/og.png'] },
  });
});

test('default is used when children set no title', () => {
  expect(resolveMetadata([root, { description: 'Catalog' }]).title).toBe('Acme');
});

test('the template does not apply in the segment that defines it', () => {
  expect(resolveMetadata([{ title: { template: '%s · Docs', default: 'Docs' } }]).title).toBe('Docs');
});

test('absolute ignores the template and a nested template overrides the parent', () => {
  expect(resolveMetadata([root, { title: { absolute: 'Checkout' } }]).title).toBe('Checkout');
  expect(resolveMetadata([root, { title: { template: '%s · Blog', default: 'Blog' } }, { title: 'Hello' }]).title).toBe('Hello · Blog');
});

test('nested objects are replaced, not merged', () => {
  const result = resolveMetadata([root, { openGraph: { images: ['/phone.png'] } }]);
  expect(result.openGraph).toEqual({ images: ['/phone.png'] });
});

test('no title anywhere means no title key', () => {
  expect(resolveMetadata([{ description: 'a' }, { robots: 'noindex' }])).toEqual({ description: 'a', robots: 'noindex' });
});
`,
          hints: [
            {
              ru: 'Обновляйте унаследованный шаблон только после того, как вычислили заголовок текущего сегмента.',
              en: 'Update the inherited template only after computing the title of the current segment.',
            },
          ],
        },
      ],
    },
    {
      id: 'images-fonts',
      title: { ru: 'Картинки и шрифты', en: 'Images and fonts' },
      summary: {
        ru: '`next/image`: srcset, `sizes`, ленивая загрузка, `preload` в Next.js 16; `next/font`: self-hosting и запасной шрифт без сдвигов.',
        en: '`next/image`: srcset, `sizes`, lazy loading, `preload` in Next.js 16; `next/font`: self-hosting and a fallback font without shifts.',
      },
      sources: [
        { title: 'Next.js — Image component', url: 'https://nextjs.org/docs/app/api-reference/components/image' },
        { title: 'Next.js — Font optimization', url: 'https://nextjs.org/docs/app/getting-started/fonts' },
        { title: 'web.dev — Responsive images', url: 'https://web.dev/learn/design/responsive-images' },
      ],
      quiz: [
        {
          id: 'lcp-image',
          kind: 'single',
          prompt: { ru: 'Как в Next.js 16 отметить главную картинку, которая является элементом LCP?', en: 'How do you mark the hero image that is the LCP element in Next.js 16?' },
          options: [
            { id: 'a', text: { ru: '`preload` (или `loading="eager"`, при необходимости с `fetchPriority="high"`)', en: '`preload` (or `loading="eager"`, optionally with `fetchPriority="high"`)' } },
            { id: 'b', text: { ru: '`loading="lazy"`', en: '`loading="lazy"`' } },
            { id: 'c', text: { ru: '`unoptimized`', en: '`unoptimized`' } },
            { id: 'd', text: { ru: '`placeholder="empty"`', en: '`placeholder="empty"`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'С Next.js 16 `priority` устарел: вместо него `preload` добавляет `<link rel="preload">`, а `loading="eager"` отключает ленивую загрузку. Ленивая загрузка главной картинки ухудшает LCP.',
            en: 'Since Next.js 16 `priority` is deprecated: `preload` adds a `<link rel="preload">`, and `loading="eager"` disables lazy loading. Lazy loading the hero image hurts LCP.',
          },
          difficulty: 1,
        },
        {
          id: 'sizes-effect',
          kind: 'single',
          prompt: {
            ru: 'Картинка занимает треть ширины экрана на десктопе. Что изменит `sizes="(max-width: 768px) 100vw, 33vw"`?',
            en: 'An image takes a third of the screen width on desktop. What does `sizes="(max-width: 768px) 100vw, 33vw"` change?',
          },
          options: [
            { id: 'a', text: { ru: 'Next.js сгенерирует полный `srcset` с дескрипторами `w`, и браузер выберет подходящую ширину', en: 'Next.js generates a full `srcset` with `w` descriptors, and the browser picks a suitable width' } },
            { id: 'b', text: { ru: 'Картинка будет растянута CSS-ом до трети экрана', en: 'CSS stretches the image to a third of the screen' } },
            { id: 'c', text: { ru: 'Ничего: `sizes` влияет только на `fill`', en: 'Nothing: `sizes` affects only `fill`' } },
            { id: 'd', text: { ru: 'Отключит ленивую загрузку', en: 'It disables lazy loading' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'С `sizes` Next.js выдаёт полный список ширин, а браузер по `sizes` понимает, какой ширины картинка в макете, и не качает лишнее. Без `sizes` у картинки с `width` будет лишь `1x`/`2x`. На CSS-раскладку `sizes` не влияет.',
            en: 'With `sizes` Next.js emits the full width list, and the browser uses `sizes` to know the layout width and avoids downloading too much. Without `sizes` an image with `width` gets only `1x`/`2x`. `sizes` does not affect CSS layout.',
          },
          difficulty: 2,
        },
        {
          id: 'image-cls',
          kind: 'single',
          prompt: { ru: 'Как `next/image` предотвращает сдвиги макета?', en: 'How does `next/image` prevent layout shifts?' },
          options: [
            { id: 'a', text: { ru: 'Резервирует место по `width`/`height` или по размеру родителя при `fill`', en: 'It reserves space from `width`/`height` or from the parent size with `fill`' } },
            { id: 'b', text: { ru: 'Загружает все картинки до первой отрисовки', en: 'It loads all images before the first paint' } },
            { id: 'c', text: { ru: 'Скрывает картинку до загрузки шрифтов', en: 'It hides the image until fonts load' } },
            { id: 'd', text: { ru: 'Конвертирует картинку в SVG', en: 'It converts the image to SVG' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Зная размеры заранее, браузер оставляет под картинку место, и контент не прыгает, когда она загрузится. Поэтому для удалённых картинок `width` и `height` обязательны (или `fill`).',
            en: 'Knowing the dimensions in advance, the browser reserves space, so content does not jump when the image loads. That is why remote images require `width` and `height` (or `fill`).',
          },
          difficulty: 1,
        },
        {
          id: 'next-font',
          kind: 'multiple',
          prompt: { ru: 'Что даёт `next/font/google`?', en: 'What does `next/font/google` provide?' },
          options: [
            { id: 'a', text: { ru: 'Шрифт скачивается при сборке и отдаётся с вашего домена', en: 'The font is downloaded at build time and served from your domain' } },
            { id: 'b', text: { ru: 'Запасной шрифт с подогнанными метриками уменьшает сдвиг при подмене', en: 'A fallback font with adjusted metrics reduces the shift on swap' } },
            { id: 'c', text: { ru: 'Каждый посетитель загружает шрифт с серверов Google', en: 'Every visitor loads the font from Google servers' } },
            { id: 'd', text: { ru: 'Подключение через `className` или CSS-переменную', en: 'Applying it through `className` or a CSS variable' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: '`next/font` делает self-hosting шрифтов при сборке, генерирует запасной шрифт с `size-adjust` и даёт `className`/`variable`. Запросов к Google во время работы нет.',
            en: '`next/font` self-hosts fonts at build time, generates a fallback font with `size-adjust`, and provides `className`/`variable`. There are no requests to Google at runtime.',
          },
          difficulty: 1,
        },
        {
          id: 'image-defaults-16',
          kind: 'multiple',
          prompt: { ru: 'Какие умолчания `next/image` изменились в Next.js 16?', en: 'Which `next/image` defaults changed in Next.js 16?' },
          options: [
            { id: 'a', text: { ru: '`minimumCacheTTL` вырос с 60 секунд до 4 часов', en: '`minimumCacheTTL` grew from 60 seconds to 4 hours' } },
            { id: 'b', text: { ru: '`qualities` без настройки разрешает только `75`', en: '`qualities` allows only `75` unless configured' } },
            { id: 'c', text: { ru: 'Ленивая загрузка выключена по умолчанию', en: 'Lazy loading is off by default' } },
            { id: 'd', text: { ru: 'Оптимизация картинок с локальных IP заблокирована по умолчанию', en: 'Optimizing images from local IPs is blocked by default' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'В Next.js 16 изменились `minimumCacheTTL`, `qualities`, появилась блокировка локальных IP и лимит в 3 редиректа. Ленивая загрузка по-прежнему включена по умолчанию.',
            en: 'Next.js 16 changed `minimumCacheTTL` and `qualities`, added local IP blocking and a limit of 3 redirects. Lazy loading is still on by default.',
          },
          difficulty: 3,
        },
      ],
      tasks: [
        {
          id: 'build-srcset',
          title: { ru: 'srcset как у next/image', en: 'A srcset like next/image' },
          description: {
            ru: 'Упрощённая модель `next/image`. Напишите `buildSrcSet(props, config)`, где `props` — `{ src, width?, sizes?, fill?, quality? }`, а `config` по умолчанию `{ deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840], imageSizes: [32, 48, 64, 96, 128, 256, 384] }`.\n\nURL ширины `w`: `/_next/image?url=<encodeURIComponent(src)>&w=<w>&q=<quality>`, `quality` по умолчанию `75`.\n\n- С `sizes`: все ширины из `imageSizes` и `deviceSizes` (без повторов, по возрастанию) с дескриптором `<w>w`.\n- Без `sizes`, с `fill`: только `deviceSizes` по возрастанию, дескриптор `<w>w`.\n- Иначе (есть `width`): для множителей 1 и 2 возьмите наименьшую ширину из общего списка `≥ width × множитель` (или наибольшую, если такой нет); уберите повторы; дескрипторы `1x`, `2x` по порядку.\n\nВерните `{ srcSet, src }`: кандидаты через `\', \'` в формате `<url> <дескриптор>`, `src` — URL последнего кандидата.',
            en: 'A simplified model of `next/image`. Write `buildSrcSet(props, config)`, where `props` is `{ src, width?, sizes?, fill?, quality? }` and `config` defaults to `{ deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840], imageSizes: [32, 48, 64, 96, 128, 256, 384] }`.\n\nThe URL for width `w` is `/_next/image?url=<encodeURIComponent(src)>&w=<w>&q=<quality>`, with `quality` defaulting to `75`.\n\n- With `sizes`: all widths from `imageSizes` and `deviceSizes` (deduplicated, ascending) with the `<w>w` descriptor.\n- Without `sizes`, with `fill`: only `deviceSizes`, ascending, descriptor `<w>w`.\n- Otherwise (`width` given): for multipliers 1 and 2 take the smallest width in the combined list `≥ width × multiplier` (or the largest if none); remove duplicates; descriptors `1x`, `2x` in order.\n\nReturn `{ srcSet, src }`: candidates joined with `\', \'` as `<url> <descriptor>`, and `src` is the URL of the last candidate.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function buildSrcSet(props, config) {\n  // your code\n}\n',
          solution: String.raw`const DEFAULT_IMAGE_CONFIG = {
  deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
  imageSizes: [32, 48, 64, 96, 128, 256, 384],
};

function buildSrcSet(props, config = DEFAULT_IMAGE_CONFIG) {
  const quality = props.quality ?? 75;
  const url = (w) => '/_next/image?url=' + encodeURIComponent(props.src) + '&w=' + w + '&q=' + quality;
  const ascending = (list) => Array.from(new Set(list)).sort((a, b) => a - b);
  const all = ascending([...config.imageSizes, ...config.deviceSizes]);

  let candidates;
  if (props.sizes) {
    candidates = all.map((w) => ({ w, descriptor: w + 'w' }));
  } else if (props.fill) {
    candidates = ascending(config.deviceSizes).map((w) => ({ w, descriptor: w + 'w' }));
  } else {
    const pick = (target) => all.find((w) => w >= target) ?? all[all.length - 1];
    const widths = Array.from(new Set([pick(props.width), pick(props.width * 2)]));
    candidates = widths.map((w, index) => ({ w, descriptor: index + 1 + 'x' }));
  }
  return {
    srcSet: candidates.map((candidate) => url(candidate.w) + ' ' + candidate.descriptor).join(', '),
    src: url(candidates[candidates.length - 1].w),
  };
}
`,
          tests: String.raw`const u = (w, q = 75, src = '%2Fprofile.jpg') => '/_next/image?url=' + src + '&w=' + w + '&q=' + q;

test('a fixed-width image gets 1x and 2x candidates', () => {
  expect(buildSrcSet({ src: '/profile.jpg', width: 400 })).toEqual({
    srcSet: u(640) + ' 1x, ' + u(828) + ' 2x',
    src: u(828),
  });
});

test('small widths can use imageSizes', () => {
  expect(buildSrcSet({ src: '/profile.jpg', width: 40 }).srcSet).toBe(u(48) + ' 1x, ' + u(96) + ' 2x');
});

test('duplicates collapse when both multipliers hit the largest width', () => {
  expect(buildSrcSet({ src: '/profile.jpg', width: 3000, quality: 50 })).toEqual({
    srcSet: u(3840, 50) + ' 1x',
    src: u(3840, 50),
  });
});

test('sizes produces the full width list', () => {
  const { srcSet } = buildSrcSet({ src: '/profile.jpg', width: 400, sizes: '33vw' }, { deviceSizes: [800, 400], imageSizes: [100, 400] });
  expect(srcSet).toBe(u(100) + ' 100w, ' + u(400) + ' 400w, ' + u(800) + ' 800w');
});

test('fill without sizes uses device sizes only', () => {
  const { srcSet, src } = buildSrcSet({ src: '/a b.png', fill: true }, { deviceSizes: [1200, 640], imageSizes: [64] });
  expect(srcSet).toBe(u(640, 75, '%2Fa%20b.png') + ' 640w, ' + u(1200, 75, '%2Fa%20b.png') + ' 1200w');
  expect(src).toBe(u(1200, 75, '%2Fa%20b.png'));
});
`,
          hints: [
            {
              ru: 'Сначала постройте список кандидатов `{ w, descriptor }`, затем одним `map` превратите его в строку.',
              en: 'First build a list of `{ w, descriptor }` candidates, then turn it into a string with one `map`.',
            },
          ],
        },
      ],
    },
    {
      id: 'core-web-vitals',
      title: { ru: 'Core Web Vitals', en: 'Core Web Vitals' },
      summary: {
        ru: 'LCP, INP, CLS и вспомогательные TTFB и FCP: пороги, связь с рендерингом, сессионные окна CLS, лабораторные и полевые данные.',
        en: 'LCP, INP, CLS and the supporting TTFB and FCP: thresholds, links to rendering, CLS session windows, lab and field data.',
      },
      sources: [
        { title: 'web.dev — Web Vitals', url: 'https://web.dev/articles/vitals' },
        { title: 'web.dev — Cumulative Layout Shift', url: 'https://web.dev/articles/cls' },
        { title: 'web.dev — Optimize LCP', url: 'https://web.dev/articles/optimize-lcp' },
        { title: 'web.dev — Interaction to Next Paint', url: 'https://web.dev/articles/inp' },
      ],
      quiz: [
        {
          id: 'thresholds',
          kind: 'single',
          prompt: { ru: 'Какие пороги «хорошо» у Core Web Vitals?', en: 'What are the "good" thresholds of the Core Web Vitals?' },
          options: [
            { id: 'a', text: 'LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1' },
            { id: 'b', text: 'LCP ≤ 4 s, INP ≤ 500 ms, CLS ≤ 0.25' },
            { id: 'c', text: 'LCP ≤ 1 s, INP ≤ 100 ms, CLS ≤ 0.05' },
            { id: 'd', text: 'LCP ≤ 2.5 s, FID ≤ 100 ms, CLS ≤ 0.1' },
          ],
          correct: ['a'],
          explanation: {
            ru: '2,5 с, 200 мс и 0,1 — границы «хорошо»; 4 с, 500 мс и 0,25 — границы «плохо». FID заменён на INP в марте 2024 года.',
            en: '2.5 s, 200 ms and 0.1 are the "good" limits; 4 s, 500 ms and 0.25 are the "poor" limits. FID was replaced by INP in March 2024.',
          },
          difficulty: 1,
        },
        {
          id: 'percentile',
          kind: 'single',
          prompt: { ru: 'По какому перцентилю оценивается прохождение Core Web Vitals?', en: 'At which percentile is passing the Core Web Vitals assessed?' },
          options: [
            { id: 'a', text: { ru: 'Медиана (50-й)', en: 'Median (50th)' } },
            { id: 'b', text: { ru: '75-й', en: '75th' } },
            { id: 'c', text: { ru: '95-й', en: '95th' } },
            { id: 'd', text: { ru: 'Среднее арифметическое', en: 'The arithmetic mean' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Страница проходит оценку, если 75% загрузок укладываются в порог «хорошо». Это компромисс между типичным и худшим опытом.',
            en: 'A page passes if 75% of page loads are within the "good" threshold. It balances typical and worse experiences.',
          },
          difficulty: 1,
        },
        {
          id: 'lcp-parts',
          kind: 'multiple',
          prompt: {
            ru: 'Что увеличивает задержку загрузки ресурса LCP (время до начала его загрузки)?',
            en: 'What increases the resource load delay of LCP (the time before its download starts)?',
          },
          options: [
            { id: 'a', text: { ru: '`loading="lazy"` на главной картинке', en: '`loading="lazy"` on the hero image' } },
            { id: 'b', text: { ru: 'Главная картинка задана фоном в CSS', en: 'The hero image is a CSS background' } },
            { id: 'c', text: { ru: 'Картинку вставляет клиентский JavaScript после загрузки данных', en: 'Client JavaScript inserts the image after loading data' } },
            { id: 'd', text: { ru: '`<link rel="preload">` для картинки', en: 'A `<link rel="preload">` for the image' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Во всех трёх случаях браузер узнаёт о картинке поздно: после раскладки, разбора CSS или выполнения JS. Предзагрузка, наоборот, сообщает о ресурсе как можно раньше.',
            en: 'In all three cases the browser discovers the image late: after layout, CSS parsing or JS execution. A preload does the opposite and announces the resource as early as possible.',
          },
          difficulty: 2,
        },
        {
          id: 'cls-window',
          kind: 'single',
          prompt: {
            ru: 'Сдвиги: 0,05 на 1 с, 0,05 на 1,5 с, затем 0,08 на 10 с. Ввода пользователя не было. Чему равен CLS?',
            en: 'Shifts: 0.05 at 1 s, 0.05 at 1.5 s, then 0.08 at 10 s. There was no user input. What is CLS?',
          },
          options: [
            { id: 'a', text: '`0.18`' },
            { id: 'b', text: '`0.1`' },
            { id: 'c', text: '`0.08`' },
            { id: 'd', text: '`0.05`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Первые два сдвига разделены 0,5 с и попадают в одно окно (0,1); третий через 8,5 с открывает новое окно (0,08). CLS — максимум по окнам, то есть 0,1, а не сумма 0,18.',
            en: 'The first two shifts are 0.5 s apart and share a window (0.1); the third, 8.5 s later, opens a new window (0.08). CLS is the maximum window, 0.1, not the total 0.18.',
          },
          difficulty: 2,
        },
        {
          id: 'inp-lab',
          kind: 'single',
          prompt: {
            ru: 'Почему Lighthouse в режиме навигации не показывает INP?',
            en: 'Why does Lighthouse in navigation mode not report INP?',
          },
          options: [
            { id: 'a', text: { ru: 'INP требует реальных взаимодействий пользователя за визит; в лаборатории ориентируются на TBT', en: 'INP needs real user interactions during a visit; in the lab TBT is the proxy' } },
            { id: 'b', text: { ru: 'INP устарел', en: 'INP is deprecated' } },
            { id: 'c', text: { ru: 'INP измеряется только на сервере', en: 'INP is measured only on the server' } },
            { id: 'd', text: { ru: 'INP есть только у страниц с SSR', en: 'Only SSR pages have INP' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'INP складывается из задержек реальных кликов и нажатий, которых в синтетической загрузке нет. Total Blocking Time показывает, насколько занят главный поток, и коррелирует с INP.',
            en: 'INP is built from the latency of real clicks and key presses, which a synthetic load does not have. Total Blocking Time shows how busy the main thread is and correlates with INP.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'web-vitals-scoring',
          title: { ru: 'Оценка метрик и CLS по окнам', en: 'Rating metrics and windowed CLS' },
          description: {
            ru: 'Напишите две функции.\n\n**`rateMetric(name, value)`** возвращает `\'good\'`, `\'needs-improvement\'` или `\'poor\'`. Пороги (значение ≤ первого — `good`, ≤ второго — `needs-improvement`, иначе `poor`): `LCP` 2500/4000 мс, `INP` 200/500 мс, `CLS` 0.1/0.25, `TTFB` 800/1800 мс, `FCP` 1800/3000 мс. Неизвестное имя — `Error`.\n\n**`clsScore(shifts)`** — CLS по сессионным окнам. `shifts` — массив `{ time, value, hadRecentInput }`, отсортированный по `time` (мс). Сдвиги с `hadRecentInput` игнорируются. Сдвиг продолжает текущее окно, если с предыдущего учтённого сдвига прошло меньше 1000 мс и с начала окна — меньше 5000 мс; иначе начинается новое окно. Верните максимальную сумму по окнам (`0` без сдвигов).',
            en: 'Write two functions.\n\n**`rateMetric(name, value)`** returns `\'good\'`, `\'needs-improvement\'` or `\'poor\'`. Thresholds (a value ≤ the first is `good`, ≤ the second is `needs-improvement`, otherwise `poor`): `LCP` 2500/4000 ms, `INP` 200/500 ms, `CLS` 0.1/0.25, `TTFB` 800/1800 ms, `FCP` 1800/3000 ms. An unknown name throws an `Error`.\n\n**`clsScore(shifts)`** computes CLS with session windows. `shifts` is an array of `{ time, value, hadRecentInput }` sorted by `time` (ms). Shifts with `hadRecentInput` are ignored. A shift continues the current window if less than 1000 ms passed since the previous counted shift and less than 5000 ms since the window start; otherwise a new window starts. Return the largest window sum (`0` without shifts).',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function rateMetric(name, value) {\n  // your code\n}\n\nfunction clsScore(shifts) {\n  // your code\n}\n',
          solution: String.raw`const THRESHOLDS = {
  LCP: [2500, 4000],
  INP: [200, 500],
  CLS: [0.1, 0.25],
  TTFB: [800, 1800],
  FCP: [1800, 3000],
};

function rateMetric(name, value) {
  const limits = THRESHOLDS[name];
  if (!limits) throw new Error('Unknown metric: ' + name);
  if (value <= limits[0]) return 'good';
  if (value <= limits[1]) return 'needs-improvement';
  return 'poor';
}

function clsScore(shifts) {
  let largest = 0;
  let current = 0;
  let windowStart = -Infinity;
  let previous = -Infinity;
  for (const shift of shifts) {
    if (shift.hadRecentInput) continue;
    if (shift.time - previous >= 1000 || shift.time - windowStart >= 5000) {
      current = 0;
      windowStart = shift.time;
    }
    current += shift.value;
    previous = shift.time;
    largest = Math.max(largest, current);
  }
  return largest;
}
`,
          tests: String.raw`test('rates metrics by thresholds, inclusive', () => {
  expect(rateMetric('LCP', 2500)).toBe('good');
  expect(rateMetric('LCP', 2501)).toBe('needs-improvement');
  expect(rateMetric('LCP', 4001)).toBe('poor');
  expect(rateMetric('INP', 180)).toBe('good');
  expect(rateMetric('INP', 500)).toBe('needs-improvement');
  expect(rateMetric('CLS', 0.3)).toBe('poor');
  expect(rateMetric('TTFB', 900)).toBe('needs-improvement');
  expect(rateMetric('FCP', 1500)).toBe('good');
  expect(() => rateMetric('FID', 50)).toThrow(Error);
});

test('CLS is the largest session window, not the total', () => {
  const shifts = [
    { time: 1000, value: 0.05 },
    { time: 1500, value: 0.05 },
    { time: 10000, value: 0.08 },
  ];
  expect(clsScore(shifts)).toBeCloseTo(0.1, 5);
});

test('a gap of one second or more starts a new window', () => {
  expect(clsScore([{ time: 0, value: 0.04 }, { time: 1000, value: 0.04 }])).toBeCloseTo(0.04, 5);
  expect(clsScore([{ time: 0, value: 0.04 }, { time: 999, value: 0.04 }])).toBeCloseTo(0.08, 5);
});

test('a window lasts at most five seconds', () => {
  const shifts = [0, 900, 1800, 2700, 3600, 4500, 5400].map((time) => ({ time, value: 0.02 }));
  expect(clsScore(shifts)).toBeCloseTo(0.12, 5);
});

test('shifts after recent input are ignored', () => {
  expect(clsScore([{ time: 0, value: 0.3, hadRecentInput: true }, { time: 200, value: 0.01 }])).toBeCloseTo(0.01, 5);
  expect(clsScore([])).toBe(0);
});
`,
          hints: [
            {
              ru: 'Храните начало текущего окна, время последнего учтённого сдвига, текущую сумму и максимум.',
              en: 'Track the current window start, the time of the last counted shift, the current sum and the maximum.',
            },
          ],
        },
      ],
    },
    {
      id: 'deployment',
      title: { ru: 'Деплой и self-hosting', en: 'Deployment and self-hosting' },
      summary: {
        ru: '`next build` и `next start`, `standalone`, статический экспорт, общий кэш для нескольких экземпляров, рассинхронизация версий.',
        en: '`next build` and `next start`, `standalone`, static export, a shared cache for several instances, version skew.',
      },
      sources: [
        { title: 'Next.js — Deploying', url: 'https://nextjs.org/docs/app/getting-started/deploying' },
        { title: 'Next.js — Self-Hosting', url: 'https://nextjs.org/docs/app/guides/self-hosting' },
        { title: 'Next.js — Static Exports', url: 'https://nextjs.org/docs/app/guides/static-exports' },
      ],
      quiz: [
        {
          id: 'standalone',
          kind: 'single',
          prompt: { ru: 'Что создаёт `output: \'standalone\'`?', en: 'What does `output: \'standalone\'` produce?' },
          options: [
            { id: 'a', text: { ru: 'Папку с минимальным `server.js` и только нужными `node_modules`', en: 'A folder with a minimal `server.js` and only the required `node_modules`' } },
            { id: 'b', text: { ru: 'Набор статических HTML-файлов без сервера', en: 'A set of static HTML files with no server' } },
            { id: 'c', text: { ru: 'Docker-образ', en: 'A Docker image' } },
            { id: 'd', text: { ru: 'Один JS-файл для браузера', en: 'A single JS file for the browser' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Сборка отслеживает зависимости сервера и складывает их в `.next/standalone`. Папки `public` и `.next/static` нужно скопировать рядом или отдавать из CDN. Статические HTML без сервера даёт `output: \'export\'`.',
            en: 'The build traces server dependencies into `.next/standalone`. The `public` and `.next/static` folders must be copied next to it or served from a CDN. Static HTML with no server is what `output: \'export\'` produces.',
          },
          difficulty: 1,
        },
        {
          id: 'static-export-limits',
          kind: 'multiple',
          prompt: { ru: 'Что не работает при `output: \'export\'`?', en: 'What does not work with `output: \'export\'`?' },
          options: [
            { id: 'a', text: 'Server Actions' },
            { id: 'b', text: { ru: 'ISR и ревалидация', en: 'ISR and revalidation' } },
            { id: 'c', text: { ru: 'Клиентская навигация через `<Link>`', en: 'Client-side navigation with `<Link>`' } },
            { id: 'd', text: 'Proxy' },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Статический экспорт не имеет сервера, поэтому всё, что выполняется во время запроса, недоступно. Клиентская навигация между экспортированными страницами работает.',
            en: 'A static export has no server, so everything that runs at request time is unavailable. Client-side navigation between exported pages works.',
          },
          difficulty: 1,
        },
        {
          id: 'shared-cache',
          kind: 'single',
          prompt: {
            ru: 'Три экземпляра Next.js за балансировщиком с кэшем по умолчанию. Вебхук вызывает `revalidateTag` на одном из них. Что увидят пользователи?',
            en: 'Three Next.js instances behind a load balancer with the default cache. A webhook calls `revalidateTag` on one of them. What do users see?',
          },
          options: [
            { id: 'a', text: { ru: 'Все экземпляры сразу отдадут свежие данные', en: 'All instances serve fresh data at once' } },
            { id: 'b', text: { ru: 'Свежие данные только на одном экземпляре; на остальных — старые, пока их кэш не истечёт', en: 'Fresh data on one instance only; the others serve stale data until their cache expires' } },
            { id: 'c', text: { ru: 'Ошибку 500 на двух экземплярах', en: 'A 500 error on two instances' } },
            { id: 'd', text: { ru: 'Балансировщик сам сбросит кэш', en: 'The load balancer clears the cache itself' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'По умолчанию кэш у каждого экземпляра свой (память и локальный диск), и сброс по тегу локален. Нужен общий cache handler и координация сброса тегов.',
            en: 'By default each instance has its own cache (memory and local disk), and tag invalidation is local. You need a shared cache handler and coordinated tag invalidation.',
          },
          difficulty: 2,
        },
        {
          id: 'version-skew',
          kind: 'single',
          prompt: {
            ru: 'Во время поэтапного деплоя у пользователя открыта старая версия клиента. Что помогает Next.js обнаружить рассинхронизацию и выполнить жёсткую навигацию?',
            en: 'During a rolling deploy a user has the old client version open. What helps Next.js detect the skew and perform a hard navigation?',
          },
          options: [
            { id: 'a', text: { ru: 'Настройка `deploymentId`', en: 'The `deploymentId` setting' } },
            { id: 'b', text: { ru: 'Переменная `NEXT_PUBLIC_VERSION`', en: 'A `NEXT_PUBLIC_VERSION` variable' } },
            { id: 'c', text: { ru: 'Отключение предзагрузки', en: 'Disabling prefetching' } },
            { id: 'd', text: { ru: '`output: \'export\'`', en: '`output: \'export\'`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`deploymentId` позволяет Next.js отличать сборки и переводить устаревший клиент на полную загрузку страницы. Своя переменная окружения сама по себе ничего не обнаруживает.',
            en: '`deploymentId` lets Next.js tell builds apart and move an outdated client to a full page load. A custom environment variable does not detect anything by itself.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'pages-router',
      title: { ru: 'Pages Router для собеседования', en: 'The Pages Router for interviews' },
      summary: {
        ru: 'getStaticProps, getStaticPaths и fallback, getServerSideProps, `_app`/`_document` и соответствие App Router.',
        en: 'getStaticProps, getStaticPaths and fallback, getServerSideProps, `_app`/`_document` and the App Router equivalents.',
      },
      sources: [
        { title: 'Next.js (Pages Router) — getStaticProps', url: 'https://nextjs.org/docs/pages/building-your-application/data-fetching/get-static-props' },
        { title: 'Next.js (Pages Router) — getStaticPaths', url: 'https://nextjs.org/docs/pages/api-reference/functions/get-static-paths' },
        { title: 'Next.js — Migrating from Pages to App Router', url: 'https://nextjs.org/docs/app/guides/migrating/app-router-migration' },
      ],
      quiz: [
        {
          id: 'gssp-when',
          kind: 'single',
          prompt: { ru: 'Когда выполняется `getServerSideProps`?', en: 'When does `getServerSideProps` run?' },
          options: [
            { id: 'a', text: { ru: 'На каждый запрос на сервере', en: 'On every request, on the server' } },
            { id: 'b', text: { ru: 'Один раз при сборке', en: 'Once at build time' } },
            { id: 'c', text: { ru: 'В браузере после гидрации', en: 'In the browser after hydration' } },
            { id: 'd', text: { ru: 'Раз в `revalidate` секунд', en: 'Every `revalidate` seconds' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`getServerSideProps` выполняется на сервере на каждый запрос (и при клиентском переходе — через JSON-запрос). Сборка и `revalidate` относятся к `getStaticProps`.',
            en: '`getServerSideProps` runs on the server for every request (and for client transitions through a JSON request). Build time and `revalidate` belong to `getStaticProps`.',
          },
          difficulty: 1,
        },
        {
          id: 'fallback-blocking',
          kind: 'single',
          prompt: {
            ru: 'У страницы `fallback: \'blocking\'`. Что получит первый запрос пути, не сгенерированного при сборке?',
            en: 'A page uses `fallback: \'blocking\'`. What does the first request for a path not generated at build time get?',
          },
          options: [
            { id: 'a', text: '404' },
            { id: 'b', text: { ru: 'Запасную версию страницы с `router.isFallback`', en: 'A fallback version of the page with `router.isFallback`' } },
            { id: 'c', text: { ru: 'Полный HTML, отрендеренный на сервере, который затем кэшируется', en: 'Full server-rendered HTML, which is then cached' } },
            { id: 'd', text: { ru: 'Пустую страницу', en: 'An empty page' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'С `\'blocking\'` первый запрос ждёт серверный рендер, как при SSR, а результат кэшируется для следующих. Запасная версия — поведение `fallback: true`, а 404 — `fallback: false`.',
            en: 'With `\'blocking\'` the first request waits for a server render, like SSR, and the result is cached for later requests. The fallback version is `fallback: true` behaviour, and 404 is `fallback: false`.',
          },
          difficulty: 2,
        },
        {
          id: 'app-equivalents',
          kind: 'multiple',
          prompt: { ru: 'Какие соответствия Pages Router → App Router верны?', en: 'Which Pages Router to App Router mappings are correct?' },
          options: [
            { id: 'a', text: '`getStaticPaths` → `generateStaticParams`' },
            { id: 'b', text: { ru: '`_app` и `_document` → корневой `app/layout.tsx`', en: '`_app` and `_document` → the root `app/layout.tsx`' } },
            { id: 'c', text: '`next/head` → `metadata` / `generateMetadata`' },
            { id: 'd', text: '`getServerSideProps` → `generateStaticParams`' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Первые три — прямые замены. `getServerSideProps` заменяет асинхронный Server Component с данными запроса, а `generateStaticParams` — это замена `getStaticPaths`.',
            en: 'The first three are direct replacements. `getServerSideProps` is replaced by an async Server Component with request data, while `generateStaticParams` replaces `getStaticPaths`.',
          },
          difficulty: 1,
        },
        {
          id: 'props-serializable',
          kind: 'single',
          prompt: {
            ru: '`getStaticProps` возвращает `{ props: { createdAt: new Date() } }`. Что произойдёт?',
            en: '`getStaticProps` returns `{ props: { createdAt: new Date() } }`. What happens?',
          },
          options: [
            { id: 'a', text: { ru: 'Ошибка сериализации: пропсы должны быть JSON-совместимыми', en: 'A serialization error: props must be JSON-serializable' } },
            { id: 'b', text: { ru: 'Дата передастся как объект `Date`', en: 'The date arrives as a `Date` object' } },
            { id: 'c', text: { ru: 'Поле тихо пропадёт', en: 'The field silently disappears' } },
            { id: 'd', text: { ru: 'Страница станет динамической', en: 'The page becomes dynamic' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Pages Router передаёт пропсы как JSON, а `Date` в JSON не сериализуется, поэтому Next.js сообщает об ошибке. Дату превращают в строку, например через `toISOString()`. RSC в App Router `Date` поддерживает.',
            en: 'The Pages Router passes props as JSON, and `Date` is not JSON-serializable, so Next.js reports an error. Convert the date to a string, for example with `toISOString()`. RSC in the App Router supports `Date`.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'static-paths-fallback',
          title: { ru: 'Поведение fallback', en: 'Fallback behaviour' },
          description: {
            ru: 'Напишите `createStaticPathsResolver({ paths, fallback })`, которая возвращает функцию `resolve(path)`.\n\n- `paths` — пути, сгенерированные при сборке; `fallback` — `false`, `true` или `\'blocking\'`.\n- Путь из `paths` или уже сгенерированный ранее этим резолвером → `\'static\'`.\n- Иначе: `fallback: false` → `\'not-found\'`; `true` → `\'fallback-shell\'`; `\'blocking\'` → `\'server-render\'`. В двух последних случаях путь запоминается как сгенерированный, и следующие запросы получают `\'static\'`.',
            en: 'Write `createStaticPathsResolver({ paths, fallback })` that returns a `resolve(path)` function.\n\n- `paths` are the paths generated at build time; `fallback` is `false`, `true` or `\'blocking\'`.\n- A path from `paths`, or one already generated by this resolver, gives `\'static\'`.\n- Otherwise: `fallback: false` gives `\'not-found\'`; `true` gives `\'fallback-shell\'`; `\'blocking\'` gives `\'server-render\'`. In the last two cases the path is remembered as generated, and later requests get `\'static\'`.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function createStaticPathsResolver({ paths, fallback }) {\n  // your code\n}\n',
          solution: String.raw`function createStaticPathsResolver({ paths, fallback }) {
  const generated = new Set(paths);
  return function resolve(path) {
    if (generated.has(path)) return 'static';
    if (fallback === false) return 'not-found';
    generated.add(path);
    return fallback === 'blocking' ? 'server-render' : 'fallback-shell';
  };
}
`,
          tests: String.raw`test('prebuilt paths are static', () => {
  const resolve = createStaticPathsResolver({ paths: ['/posts/a'], fallback: false });
  expect(resolve('/posts/a')).toBe('static');
});

test('fallback false gives 404 every time', () => {
  const resolve = createStaticPathsResolver({ paths: ['/posts/a'], fallback: false });
  expect(resolve('/posts/b')).toBe('not-found');
  expect(resolve('/posts/b')).toBe('not-found');
});

test('fallback true serves a shell once, then static', () => {
  const resolve = createStaticPathsResolver({ paths: [], fallback: true });
  expect(resolve('/posts/new')).toBe('fallback-shell');
  expect(resolve('/posts/new')).toBe('static');
});

test('blocking renders on the server once, then static', () => {
  const resolve = createStaticPathsResolver({ paths: ['/posts/a'], fallback: 'blocking' });
  expect(resolve('/posts/c')).toBe('server-render');
  expect(resolve('/posts/c')).toBe('static');
  expect(resolve('/posts/d')).toBe('server-render');
});

test('resolvers do not share generated paths', () => {
  const first = createStaticPathsResolver({ paths: [], fallback: 'blocking' });
  const second = createStaticPathsResolver({ paths: [], fallback: 'blocking' });
  first('/x');
  expect(second('/x')).toBe('server-render');
});
`,
          hints: [
            {
              ru: 'Храните множество сгенерированных путей в замыкании, начиная с `paths`.',
              en: 'Keep a set of generated paths in the closure, starting with `paths`.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'lcp-plan',
      kind: 'multiple',
      prompt: {
        ru: 'У страницы товара плохой LCP: главная картинка появляется поздно. Какие изменения помогут?',
        en: 'A product page has a poor LCP: the hero image appears late. Which changes help?',
      },
      options: [
        { id: 'a', text: { ru: '`next/image` с `preload` и корректным `sizes`', en: '`next/image` with `preload` and a correct `sizes`' } },
        { id: 'b', text: { ru: 'Рендерить разметку картинки на сервере, а не вставлять её после загрузки данных на клиенте', en: 'Render the image markup on the server instead of inserting it after client-side data loading' } },
        { id: 'c', text: { ru: 'Стримить медленные отзывы в `<Suspense>`, чтобы оболочка с картинкой пришла раньше', en: 'Stream the slow reviews in `<Suspense>` so the shell with the image arrives sooner' } },
        { id: 'd', text: { ru: 'Поставить `loading="lazy"` на главную картинку', en: 'Set `loading="lazy"` on the hero image' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Предзагрузка и правильный `sizes` сокращают задержку и время загрузки, серверная разметка позволяет браузеру найти картинку сразу, а стриминг снижает TTFB. Ленивая загрузка главной картинки, наоборот, откладывает её.',
        en: 'A preload and a correct `sizes` reduce delay and download time, server markup lets the browser discover the image immediately, and streaming lowers TTFB. Lazy loading the hero image delays it instead.',
      },
      difficulty: 2,
    },
    {
      id: 'cls-sources',
      kind: 'multiple',
      prompt: { ru: 'Что в приложении на Next.js чаще всего вызывает CLS?', en: 'What most often causes CLS in a Next.js app?' },
      options: [
        { id: 'a', text: { ru: 'Заглушка Suspense ниже, чем загруженный контент', en: 'A Suspense fallback shorter than the loaded content' } },
        { id: 'b', text: { ru: 'Обычный `<img>` без размеров', en: 'A plain `<img>` without dimensions' } },
        { id: 'c', text: { ru: 'Шрифт через `<link>` без подогнанного запасного шрифта', en: 'A font through `<link>` without an adjusted fallback font' } },
        { id: 'd', text: { ru: 'Статический HTML из CDN', en: 'Static HTML from a CDN' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Неверный размер заглушки, картинки без размеров и подмена шрифта сдвигают контент. Способ доставки HTML на CLS сам по себе не влияет.',
        en: 'A wrongly sized fallback, images without dimensions and a font swap shift content. How the HTML is delivered does not affect CLS by itself.',
      },
      difficulty: 1,
    },
    {
      id: 'migration-steps',
      kind: 'single',
      prompt: {
        ru: 'Страница Pages Router использует `getStaticProps` с `revalidate: 60` и `next/head`. Что из этого — корректный перенос в App Router (Next.js 16, Cache Components)?',
        en: 'A Pages Router page uses `getStaticProps` with `revalidate: 60` and `next/head`. Which is a correct migration to the App Router (Next.js 16, Cache Components)?',
      },
      options: [
        { id: 'a', text: { ru: 'Асинхронный Server Component, данные в функции с `use cache` и `cacheLife({ revalidate: 60 })`, заголовок через `metadata`', en: 'An async Server Component, data in a `use cache` function with `cacheLife({ revalidate: 60 })`, and the title through `metadata`' } },
        { id: 'b', text: { ru: 'Client Component с `useEffect` для данных и `next/head`', en: 'A Client Component with `useEffect` for data and `next/head`' } },
        { id: 'c', text: { ru: 'Оставить `getStaticProps` в `app/page.tsx`', en: 'Keep `getStaticProps` in `app/page.tsx`' } },
        { id: 'd', text: { ru: 'Route Handler, который возвращает HTML', en: 'A Route Handler that returns HTML' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Загрузка данных переходит в Server Component, кэш и интервал задаются `use cache` и `cacheLife`, а теги `<head>` — Metadata API. В `app` функции `getStaticProps` и `next/head` не работают.',
        en: 'Data fetching moves into a Server Component, the cache and interval come from `use cache` and `cacheLife`, and `<head>` tags from the Metadata API. `getStaticProps` and `next/head` do not work in `app`.',
      },
      difficulty: 2,
    },
    {
      id: 'deploy-choice',
      kind: 'single',
      prompt: {
        ru: 'Приложению нужны Server Actions, ISR и Proxy, и его хостят в Kubernetes в нескольких репликах. Что подходит?',
        en: 'An app needs Server Actions, ISR and Proxy and is hosted on Kubernetes with several replicas. What fits?',
      },
      options: [
        { id: 'a', text: { ru: '`output: \'standalone\'` в Docker, общий cache handler, общий ключ шифрования Server Actions и `deploymentId`', en: '`output: \'standalone\'` in Docker, a shared cache handler, a shared Server Actions encryption key and `deploymentId`' } },
        { id: 'b', text: { ru: '`output: \'export\'` на nginx', en: '`output: \'export\'` on nginx' } },
        { id: 'c', text: { ru: 'Отдельная сборка на каждую реплику без общего кэша', en: 'A separate build per replica without a shared cache' } },
        { id: 'd', text: { ru: '`next dev` в продакшене', en: '`next dev` in production' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Нужен Node.js-сервер (standalone в Docker); ISR и теги требуют общего кэша, Server Actions — одного ключа шифрования на всех репликах, а `deploymentId` защищает от рассинхронизации при выкатке. Статический экспорт не поддерживает эти возможности.',
        en: 'A Node.js server is required (standalone in Docker); ISR and tags need a shared cache, Server Actions need one encryption key across replicas, and `deploymentId` guards against skew during rollouts. A static export supports none of these features.',
      },
      difficulty: 2,
    },
  ],
};
