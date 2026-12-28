import type { SectionDef } from '../../../types';

export const responsive: SectionDef = {
  id: 'responsive',
  title: { ru: 'Адаптивность', en: 'Responsive design' },
  summary: {
    ru: 'Адаптивные изображения, media queries и container queries.',
    en: 'Responsive images, media queries and container queries.',
  },
  articles: [
    {
      id: 'responsive-images',
      title: { ru: 'Адаптивные изображения: srcset, sizes, picture', en: 'Responsive images: srcset, sizes, picture' },
      summary: {
        ru: 'Переключение разрешения и художественное направление, дескрипторы x и w, sizes, picture и загрузка без сдвигов.',
        en: 'Resolution switching and art direction, x and w descriptors, sizes, picture and loading without shifts.',
      },
      sources: [
        { title: 'web.dev — Responsive images', url: 'https://web.dev/learn/design/responsive-images' },
        { title: 'MDN — Using responsive images in HTML', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Responsive_images' },
        { title: 'MDN — <picture>', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/picture' },
      ],
      quiz: [
        {
          id: 'default-sizes',
          kind: 'single',
          prompt: { ru: 'Какую ширину слота предполагает браузер, если у `<img>` есть `srcset` с дескрипторами `w`, но нет `sizes`?', en: 'What slot width does the browser assume when an `<img>` has a `srcset` with `w` descriptors but no `sizes`?' },
          options: [
            { id: 'a', text: '`100vw`' },
            { id: 'b', text: { ru: 'Ширину самого большого кандидата', en: 'The width of the largest candidate' } },
            { id: 'c', text: { ru: 'Значение атрибута `width`', en: 'The value of the `width` attribute' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'По умолчанию `sizes` равен `100vw`. Для изображения в узкой колонке это приводит к скачиванию слишком большого файла.',
            en: 'The default `sizes` is `100vw`. For an image in a narrow column this downloads a file that is too large.',
          },
          difficulty: 1,
        },
        {
          id: 'pick',
          kind: 'single',
          prompt: { ru: 'Слот 400px, DPR 2, `srcset="a.jpg 600w, b.jpg 800w, c.jpg 1200w"`. Какой кандидат выберет типичный браузер?', en: 'Slot 400px, DPR 2, `srcset="a.jpg 600w, b.jpg 800w, c.jpg 1200w"`. Which candidate does a typical browser pick?' },
          options: [
            { id: 'a', text: '`b.jpg`' },
            { id: 'b', text: '`a.jpg`' },
            { id: 'c', text: '`c.jpg`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Нужно 400 × 2 = 800 пикселей; самый маленький кандидат с плотностью не ниже 2 — `b.jpg` (800 / 400 = 2). `a.jpg` даст плотность 1.5 и размытие.',
            en: 'It needs 400 × 2 = 800 pixels; the smallest candidate with density at least 2 is `b.jpg` (800 / 400 = 2). `a.jpg` gives density 1.5 and blur.',
          },
          difficulty: 1,
        },
        {
          id: 'art-direction',
          kind: 'single',
          prompt: { ru: 'На мобильных нужна другая, обрезанная по центру версия фото. Что использовать?', en: 'Mobile needs a different, center-cropped version of a photo. What do you use?' },
          options: [
            { id: 'a', text: { ru: '`<picture>` с `<source media="…">`', en: '`<picture>` with `<source media="…">`' } },
            { id: 'b', text: { ru: '`srcset` с дескрипторами `w`', en: '`srcset` with `w` descriptors' } },
            { id: 'c', text: { ru: '`srcset` с дескрипторами `x`', en: '`srcset` with `x` descriptors' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`srcset` оставляет выбор браузеру и предполагает одну и ту же картинку. Для гарантированной другой композиции нужен `<source media>`.',
            en: '`srcset` leaves the choice to the browser and assumes the same picture. A guaranteed different composition needs `<source media>`.',
          },
          difficulty: 1,
        },
        {
          id: 'picture-rules',
          kind: 'multiple',
          prompt: { ru: 'Что верно про `<picture>`?', en: 'What is true about `<picture>`?' },
          options: [
            { id: 'a', text: { ru: 'Используется первый подходящий `<source>`', en: 'The first matching `<source>` is used' } },
            { id: 'b', text: { ru: '`<img>` внутри обязателен и несёт `alt`', en: 'The `<img>` inside is required and carries `alt`' } },
            { id: 'c', text: { ru: '`type` позволяет отдать AVIF с откатом на JPEG', en: '`type` lets you serve AVIF with a JPEG fallback' } },
            { id: 'd', text: { ru: 'Стили нужно задавать элементу `<source>`', en: 'Styles must be set on the `<source>` element' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: '`<source>` не отображается — он лишь поставляет URL. Отрисовывает и стилизуется `<img>`.',
            en: '`<source>` is not rendered — it only supplies a URL. The `<img>` is what renders and gets styled.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'pick-srcset',
          title: { ru: 'Выбор кандидата из srcset', en: 'Picking a srcset candidate' },
          description: {
            ru: "Напишите `pickSrcsetCandidate(srcset, slotWidth, dpr)`. `srcset` — строка вида `'a.jpg 400w, b.jpg 800w'` или `'a.png 1x, b.png 2x'` (дескриптор может отсутствовать — это `1x`). Плотность кандидата: для `w` — `ширина / slotWidth`, для `x` — само число. Верните URL самого маленького по плотности кандидата с плотностью `>= dpr`, а если такого нет — URL кандидата с наибольшей плотностью. Порядок кандидатов в строке произвольный.",
            en: "Write `pickSrcsetCandidate(srcset, slotWidth, dpr)`. `srcset` is a string like `'a.jpg 400w, b.jpg 800w'` or `'a.png 1x, b.png 2x'` (a missing descriptor means `1x`). A candidate's density: for `w` it is `width / slotWidth`, for `x` the number itself. Return the URL of the candidate with the smallest density that is `>= dpr`, or, if there is none, the URL of the densest candidate. Candidates may come in any order.",
          },
          difficulty: 2,
          language: 'javascript',
          starter: "function pickSrcsetCandidate(srcset, slotWidth, dpr) {\n  return srcset.split(',')[0].trim().split(' ')[0];\n}\n",
          solution: `function pickSrcsetCandidate(srcset, slotWidth, dpr) {
  const candidates = srcset.split(',').map((part) => {
    const [url, descriptor = '1x'] = part.trim().split(/\\s+/);
    const value = parseFloat(descriptor);
    const density = descriptor.endsWith('w') ? value / slotWidth : value;
    return { url, density };
  });
  const enough = candidates.filter((c) => c.density >= dpr).sort((a, b) => a.density - b.density);
  if (enough.length > 0) return enough[0].url;
  return candidates.reduce((best, c) => (c.density > best.density ? c : best)).url;
}
`,
          tests: `
const photos = 'photo-1600.jpg 1600w, photo-400.jpg 400w, photo-800.jpg 800w';

test('width descriptors', () => {
  expect(pickSrcsetCandidate(photos, 375, 1)).toBe('photo-400.jpg');
  expect(pickSrcsetCandidate(photos, 375, 2)).toBe('photo-800.jpg');
  expect(pickSrcsetCandidate(photos, 375, 3)).toBe('photo-1600.jpg');
});

test('exact match counts as enough', () => {
  expect(pickSrcsetCandidate(photos, 400, 2)).toBe('photo-800.jpg');
});

test('falls back to the largest', () => {
  expect(pickSrcsetCandidate(photos, 1200, 2)).toBe('photo-1600.jpg');
});

test('density descriptors and a missing descriptor', () => {
  expect(pickSrcsetCandidate('logo.png, logo@2x.png 2x, logo@3x.png 3x', 120, 2)).toBe('logo@2x.png');
  expect(pickSrcsetCandidate('logo.png, logo@2x.png 2x', 120, 1)).toBe('logo.png');
  expect(pickSrcsetCandidate('logo.png, logo@2x.png 2x', 120, 2.5)).toBe('logo@2x.png');
});
`,
          hints: [
            { ru: 'Сначала переведите каждого кандидата в `{ url, density }`, затем отфильтруйте и отсортируйте.', en: 'First turn each candidate into `{ url, density }`, then filter and sort.' },
          ],
        },
      ],
    },
    {
      id: 'media-queries',
      title: { ru: 'Media queries и пользовательские настройки', en: 'Media queries and user preferences' },
      summary: {
        ru: 'Синтаксис диапазонов, точки перелома в em, hover и pointer, prefers-reduced-motion, prefers-color-scheme и forced-colors.',
        en: 'Range syntax, em breakpoints, hover and pointer, prefers-reduced-motion, prefers-color-scheme and forced-colors.',
      },
      sources: [
        { title: 'MDN — Using media queries', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Media_queries/Using' },
        { title: 'MDN — prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion' },
        { title: 'web.dev — Media queries', url: 'https://web.dev/learn/design/media-queries' },
      ],
      quiz: [
        {
          id: 'range',
          kind: 'single',
          prompt: { ru: 'Какая запись совпадает при ширине viewport ровно 600px?', en: 'Which query matches at a viewport width of exactly 600px?' },
          options: [
            { id: 'a', text: '`(min-width: 600px)`' },
            { id: 'b', text: '`(width > 600px)`' },
            { id: 'c', text: '`(max-width: 599px)`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`min-width` включает границу (`width >= 600px`). `width > 600px` её исключает, а `max-width: 599px` останавливается раньше.',
            en: '`min-width` is inclusive (`width >= 600px`). `width > 600px` excludes it, and `max-width: 599px` stops earlier.',
          },
          difficulty: 1,
        },
        {
          id: 'touch',
          kind: 'single',
          prompt: { ru: 'Как показывать подсказку по наведению только на устройствах, где наведение реально есть?', en: 'How do you show a hover tooltip only on devices that actually support hover?' },
          options: [
            { id: 'a', text: '`@media (hover: hover) { … }`' },
            { id: 'b', text: '`@media (min-width: 1024px) { … }`' },
            { id: 'c', text: '`@media screen { … }`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Ширина не говорит о способе ввода: бывают широкие сенсорные экраны и узкие окна с мышью. Медиа-функция `hover` спрашивает именно о вводе.',
            en: 'Width says nothing about input: there are wide touch screens and narrow windows with a mouse. The `hover` feature asks about input directly.',
          },
          difficulty: 1,
        },
        {
          id: 'reduced-motion',
          kind: 'multiple',
          prompt: { ru: 'Что уместно делать при `prefers-reduced-motion: reduce`?', en: 'What is appropriate under `prefers-reduced-motion: reduce`?' },
          options: [
            { id: 'a', text: { ru: 'Отключить параллакс и автоматические карусели', en: 'Disable parallax and auto-playing carousels' } },
            { id: 'b', text: { ru: 'Заменить перемещения и масштабирование на смену прозрачности', en: 'Replace movement and scaling with opacity changes' } },
            { id: 'c', text: { ru: 'Отключить анимации, управляемые JavaScript, через `matchMedia`', en: 'Disable JavaScript-driven animations via `matchMedia`' } },
            { id: 'd', text: { ru: 'Скрыть индикатор фокуса', en: 'Hide the focus indicator' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Настройка касается движения, а не всей обратной связи. Индикатор фокуса нужен всегда.',
            en: 'The setting is about motion, not all feedback. The focus indicator is always needed.',
          },
          difficulty: 1,
        },
        {
          id: 'em-breakpoints',
          kind: 'single',
          prompt: { ru: 'Почему точки перелома в `em` лучше, чем в `px`?', en: 'Why are breakpoints in `em` better than in `px`?' },
          options: [
            { id: 'a', text: { ru: 'Они сдвигаются вместе с настройкой размера шрифта пользователя, и раскладка перестраивается, когда текст крупнее', en: 'They move with the user\'s font size setting, so the layout adapts when text is larger' } },
            { id: 'b', text: { ru: 'Они считаются от `font-size` у `html`', en: 'They are based on the `html` font-size' } },
            { id: 'c', text: { ru: 'Браузер обрабатывает их быстрее', en: 'The browser processes them faster' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В media queries `em` считается от размера шрифта браузера по умолчанию, а не от стилей `html`. Пользователь с крупным шрифтом получит раскладку для меньшей ширины.',
            en: 'In media queries `em` is based on the browser default font size, not on `html` styles. A user with large text gets the layout meant for a narrower width.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'match-media',
          title: { ru: 'Свой matchMedia', en: 'Your own matchMedia' },
          description: {
            ru: "Напишите `matchesMedia(query, env)`. `env`: `{ width, height, reducedMotion: 'reduce' | 'no-preference', hover: 'hover' | 'none' }`. Поддержите:\n\n- запятую как «или» и `and` как «и»;\n- типы `all`, `screen` (истина) и `print` (ложь);\n- `(min-width: Npx)`, `(max-width: Npx)`, `(min-height: Npx)`, `(max-height: Npx)`;\n- диапазоны `(width >= Npx)`, `(width > Npx)`, `(width <= Npx)`, `(width < Npx)` (и для `height`) и двойные `(Apx <= width < Bpx)` с любыми `<`/`<=`;\n- `(orientation: portrait|landscape)` — portrait, если `height >= width`;\n- `(prefers-reduced-motion: reduce|no-preference)`, `(hover: hover|none)`.",
            en: "Write `matchesMedia(query, env)`. `env`: `{ width, height, reducedMotion: 'reduce' | 'no-preference', hover: 'hover' | 'none' }`. Support:\n\n- comma as \"or\" and `and` as \"and\";\n- media types `all`, `screen` (true) and `print` (false);\n- `(min-width: Npx)`, `(max-width: Npx)`, `(min-height: Npx)`, `(max-height: Npx)`;\n- ranges `(width >= Npx)`, `(width > Npx)`, `(width <= Npx)`, `(width < Npx)` (and for `height`) and double ranges `(Apx <= width < Bpx)` with any `<`/`<=`;\n- `(orientation: portrait|landscape)` — portrait when `height >= width`;\n- `(prefers-reduced-motion: reduce|no-preference)`, `(hover: hover|none)`.",
          },
          difficulty: 3,
          language: 'javascript',
          starter: "function matchesMedia(query, env) {\n  const m = /min-width:\\s*(\\d+)px/.exec(query);\n  return m ? env.width >= Number(m[1]) : true;\n}\n",
          solution: `function matchesMedia(query, env) {
  const compare = (a, op, b) => (op === '<' ? a < b : op === '<=' ? a <= b : op === '>' ? a > b : a >= b);
  function feature(text) {
    const t = text.trim();
    let m = /^(min|max)-(width|height)\\s*:\\s*([\\d.]+)px$/.exec(t);
    if (m) return m[1] === 'min' ? env[m[2]] >= Number(m[3]) : env[m[2]] <= Number(m[3]);
    m = /^([\\d.]+)px\\s*(<=?)\\s*(width|height)\\s*(<=?)\\s*([\\d.]+)px$/.exec(t);
    if (m) return compare(Number(m[1]), m[2], env[m[3]]) && compare(env[m[3]], m[4], Number(m[5]));
    m = /^(width|height)\\s*(>=|<=|>|<)\\s*([\\d.]+)px$/.exec(t);
    if (m) return compare(env[m[1]], m[2], Number(m[3]));
    m = /^orientation\\s*:\\s*(portrait|landscape)$/.exec(t);
    if (m) return (env.height >= env.width ? 'portrait' : 'landscape') === m[1];
    m = /^prefers-reduced-motion\\s*:\\s*(reduce|no-preference)$/.exec(t);
    if (m) return env.reducedMotion === m[1];
    m = /^hover\\s*:\\s*(hover|none)$/.exec(t);
    if (m) return env.hover === m[1];
    throw new Error('Unsupported feature ' + t);
  }
  function term(text) {
    const t = text.trim();
    if (t === 'all' || t === 'screen') return true;
    if (t === 'print') return false;
    const m = /^\\((.*)\\)$/.exec(t);
    if (!m) throw new Error('Unsupported term ' + t);
    return feature(m[1]);
  }
  return query.split(',').some((part) => part.split(/\\s+and\\s+/).every(term));
}
`,
          tests: `
const phone = { width: 375, height: 812, reducedMotion: 'reduce', hover: 'none' };
const desktop = { width: 1440, height: 900, reducedMotion: 'no-preference', hover: 'hover' };

test('min and max width', () => {
  expect(matchesMedia('(min-width: 600px)', desktop)).toBe(true);
  expect(matchesMedia('(min-width: 600px)', phone)).toBe(false);
  expect(matchesMedia('(max-width: 375px)', phone)).toBe(true);
});

test('range syntax', () => {
  expect(matchesMedia('(width >= 375px)', phone)).toBe(true);
  expect(matchesMedia('(width > 375px)', phone)).toBe(false);
  expect(matchesMedia('(400px <= width < 1440px)', desktop)).toBe(false);
  expect(matchesMedia('(400px <= width <= 1440px)', desktop)).toBe(true);
  expect(matchesMedia('(height < 900px)', desktop)).toBe(false);
});

test('and, comma and media types', () => {
  expect(matchesMedia('screen and (min-width: 1024px) and (hover: hover)', desktop)).toBe(true);
  expect(matchesMedia('screen and (min-width: 1024px) and (hover: hover)', phone)).toBe(false);
  expect(matchesMedia('print, (max-width: 400px)', phone)).toBe(true);
  expect(matchesMedia('print', desktop)).toBe(false);
});

test('orientation and preferences', () => {
  expect(matchesMedia('(orientation: portrait)', phone)).toBe(true);
  expect(matchesMedia('(orientation: landscape)', desktop)).toBe(true);
  expect(matchesMedia('(prefers-reduced-motion: reduce)', phone)).toBe(true);
  expect(matchesMedia('(prefers-reduced-motion: reduce)', desktop)).toBe(false);
});
`,
          hints: [
            { ru: 'Разбейте запрос по запятым, каждую часть — по ` and `, а каждую скобку сопоставьте с набором регулярных выражений.', en: 'Split the query by commas, each part by ` and `, and match each parenthesised feature against a set of regexes.' },
          ],
        },
      ],
    },
    {
      id: 'container-queries',
      title: { ru: 'Container queries', en: 'Container queries' },
      summary: {
        ru: 'container-type и изоляция, именованные контейнеры, единицы cq*, style queries и выбор между media и container queries.',
        en: 'container-type and containment, named containers, cq* units, style queries and choosing between media and container queries.',
      },
      sources: [
        { title: 'MDN — Container size and style queries', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries' },
        { title: 'web.dev — Container queries', url: 'https://web.dev/learn/css/container-queries' },
      ],
      quiz: [
        {
          id: 'self-query',
          kind: 'single',
          prompt: { ru: 'Можно ли в `@container` стилизовать сам элемент с `container-type: inline-size`?', en: 'Can an `@container` rule style the very element that has `container-type: inline-size`?' },
          options: [
            { id: 'a', text: { ru: 'Нет: запрос обращается к предкам-контейнерам, стилизуются потомки', en: 'No: the query targets container ancestors, and descendants are styled' } },
            { id: 'b', text: { ru: 'Да, без ограничений', en: 'Yes, without restrictions' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Иначе стили меняли бы размер контейнера, а он — результат запроса. Поэтому `container-type` ставят на обёртку.',
            en: 'Otherwise styles would change the container size, which changes the query result. That is why `container-type` goes on a wrapper.',
          },
          difficulty: 1,
        },
        {
          id: 'zero-width',
          kind: 'single',
          prompt: { ru: 'Обёртка с `container-type: inline-size` внутри flex-строки с `flex: none` схлопнулась до нулевой ширины. Почему?', en: 'A wrapper with `container-type: inline-size` inside a flex row with `flex: none` collapsed to zero width. Why?' },
          options: [
            { id: 'a', text: { ru: 'Изоляция inline-размера убирает вклад содержимого в ширину, а внешней ширины нет', en: 'Inline-size containment removes the content\'s contribution to width, and no external width is given' } },
            { id: 'b', text: { ru: 'Container queries не работают во flex', en: 'Container queries do not work in flex' } },
            { id: 'c', text: { ru: 'Нужен `container-name`', en: '`container-name` is required' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Контейнер, размер которого зависел бы от содержимого, при изоляции получает размер «как будто пустой». Задайте ширину или дайте элементу растягиваться.',
            en: 'A container that would size to its content gets the size of an empty box under containment. Set a width or let it stretch.',
          },
          difficulty: 2,
        },
        {
          id: 'cq-units',
          kind: 'single',
          prompt: { ru: 'Что означает `font-size: 5cqi`?', en: 'What does `font-size: 5cqi` mean?' },
          options: [
            { id: 'a', text: { ru: '5% inline-размера ближайшего контейнера запросов', en: '5% of the inline size of the nearest query container' } },
            { id: 'b', text: { ru: '5% ширины viewport', en: '5% of the viewport width' } },
            { id: 'c', text: { ru: '5 символов «0»', en: '5 "0" characters' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`cqi` — 1% inline-размера контейнера. К малым единицам viewport он откатывается, только если контейнера нет.',
            en: '`cqi` is 1% of the container\'s inline size. It falls back to small viewport units only when there is no container.',
          },
          difficulty: 1,
        },
        {
          id: 'which-query',
          kind: 'multiple',
          prompt: { ru: 'Что лучше решать container queries, а не media queries?', en: 'What is better solved by container queries than by media queries?' },
          options: [
            { id: 'a', text: { ru: 'Горизонтальная или вертикальная раскладка карточки в зависимости от колонки', en: 'Horizontal or vertical card layout depending on the column' } },
            { id: 'b', text: { ru: 'Размер заголовка виджета пропорционально его ширине', en: 'A widget heading size proportional to its width' } },
            { id: 'c', text: { ru: 'Отключение анимаций по настройке пользователя', en: 'Disabling animations by user preference' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Пользовательские настройки — свойство окружения, а не места компонента, поэтому это работа media queries.',
            en: 'User preferences describe the environment, not the component\'s space, so they are media queries\' job.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'container-css',
          title: { ru: 'Карточка на container queries', en: 'A card with container queries' },
          description: {
            ru: 'Напишите CSS:\n\n1. `.card-wrapper` — контейнер запросов по inline-размеру с именем `card`: `container-type: inline-size` и `container-name: card` (или сокращение `container: card / inline-size`).\n2. В `@container card (min-width: 400px)` (или `(width >= 400px)`) `.card` получает `grid-template-columns: 120px 1fr`.\n3. Заголовок `.card h2` получает `font-size` через `clamp()` с единицей `cqi` внутри.',
            en: 'Write CSS:\n\n1. `.card-wrapper` is an inline-size query container named `card`: `container-type: inline-size` and `container-name: card` (or the shorthand `container: card / inline-size`).\n2. Inside `@container card (min-width: 400px)` (or `(width >= 400px)`) `.card` gets `grid-template-columns: 120px 1fr`.\n3. The `.card h2` heading gets a `font-size` using `clamp()` with a `cqi` unit inside.',
          },
          difficulty: 1,
          language: 'text',
          syntax: 'css',
          starter: '.card-wrapper {\n}\n\n.card {\n  display: grid;\n}\n',
          solution: '.card-wrapper {\n  container-type: inline-size;\n  container-name: card;\n}\n\n.card {\n  display: grid;\n}\n\n@container card (min-width: 400px) {\n  .card {\n    grid-template-columns: 120px 1fr;\n  }\n}\n\n.card h2 {\n  font-size: clamp(1rem, 5cqi, 2rem);\n}\n',
          tests: `
const css = source.replace(/\\/\\*[\\s\\S]*?\\*\\//g, '');

test('wrapper is a named inline-size container', () => {
  const longhand = /\\.card-wrapper\\s*\\{[^}]*container-type\\s*:\\s*inline-size/.test(css) && /\\.card-wrapper\\s*\\{[^}]*container-name\\s*:\\s*card\\b/.test(css);
  const shorthand = /\\.card-wrapper\\s*\\{[^}]*container\\s*:\\s*card\\s*\\/\\s*inline-size/.test(css);
  expect(longhand || shorthand).toBe(true);
});

test('container query switches the layout', () => {
  expect(css).toMatch(/@container\\s+card\\s*\\(\\s*(min-width\\s*:\\s*400px|width\\s*>=\\s*400px)\\s*\\)\\s*\\{\\s*\\.card\\s*\\{[^}]*grid-template-columns\\s*:\\s*120px\\s+1fr/);
});

test('heading scales with the container', () => {
  expect(css).toMatch(/\\.card\\s+h2\\s*\\{[^}]*font-size\\s*:\\s*clamp\\([^)]*\\d+(\\.\\d+)?cqi[^)]*\\)/);
});
`,
          hints: [
            { ru: 'Правила внутри `@container` пишутся как обычные селекторы.', en: 'Rules inside `@container` are written as ordinary selectors.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'sizes-vs-css',
      kind: 'single',
      prompt: { ru: 'Почему браузер не берёт ширину изображения из CSS вместо атрибута `sizes`?', en: 'Why does the browser not take the image width from CSS instead of the `sizes` attribute?' },
      options: [
        { id: 'a', text: { ru: 'Запрос изображения начинается при разборе HTML, до загрузки CSS и раскладки', en: 'The image request starts while HTML is parsed, before CSS loads and layout happens' } },
        { id: 'b', text: { ru: 'CSS не может задавать ширину изображений', en: 'CSS cannot set image widths' } },
        { id: 'c', text: { ru: 'Так требует формат JPEG', en: 'The JPEG format requires it' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Предзагрузчик видит `<img>` раньше, чем известна раскладка, поэтому подсказка нужна в разметке. `sizes="auto"` для ленивых изображений обходит это, потому что они грузятся после раскладки.',
        en: 'The preload scanner sees `<img>` before layout is known, so the hint must be in the markup. `sizes="auto"` for lazy images avoids it because they load after layout.',
      },
      difficulty: 2,
    },
    {
      id: 'layered-responsive',
      kind: 'multiple',
      prompt: { ru: 'Карточка товара в сетке каталога и в боковой панели. Какое сочетание разумно?', en: 'A product card appears in a catalogue grid and in a sidebar. Which combination is sensible?' },
      options: [
        { id: 'a', text: { ru: 'Container query для раскладки карточки', en: 'A container query for the card layout' } },
        { id: 'b', text: { ru: '`srcset` с `w` и `sizes`, описывающим ширину карточки в разных раскладках', en: '`srcset` with `w` and `sizes` describing the card width in different layouts' } },
        { id: 'c', text: { ru: 'Media query для числа колонок каталога', en: 'A media query for the number of catalogue columns' } },
        { id: 'd', text: { ru: 'Одно изображение 2400px для всех случаев', en: 'One 2400px image for every case' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Страница — media queries, компонент — container queries, изображение — `srcset`/`sizes`. Один огромный файл тратит трафик мобильных пользователей.',
        en: 'The page uses media queries, the component container queries, the image `srcset`/`sizes`. One huge file wastes mobile users\' data.',
      },
      difficulty: 2,
    },
    {
      id: 'reduced-motion-scope',
      kind: 'single',
      prompt: { ru: 'Можно ли узнать в container query, что пользователь просит меньше анимации?', en: 'Can a container query tell that the user asks for less motion?' },
      options: [
        { id: 'a', text: { ru: 'Нет, это медиа-функция окружения: `@media (prefers-reduced-motion: reduce)`', en: 'No, it is an environment media feature: `@media (prefers-reduced-motion: reduce)`' } },
        { id: 'b', text: { ru: 'Да, через `@container (prefers-reduced-motion)`', en: 'Yes, via `@container (prefers-reduced-motion)`' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Container queries знают размеры (и style queries — custom properties) контейнера; настройки пользователя доступны только media queries.',
        en: 'Container queries know the container\'s size (and style queries its custom properties); user preferences are available only to media queries.',
      },
      difficulty: 1,
    },
  ],
  tasks: [
    {
      id: 'select-image',
      title: { ru: 'sizes и srcset вместе', en: 'sizes and srcset together' },
      description: {
        ru: "Напишите `selectImage({ srcset, sizes, viewportWidth, dpr })`. `sizes` — строка вида `'(max-width: 600px) 100vw, (min-width: 1200px) 400px, 50vw'` или `undefined`. Вычислите ширину слота: первая запись, чьё условие (`min-width`/`max-width` в `px`) выполнено для `viewportWidth`, или последняя запись без условия; длины в `vw`, `px` или `em` (1em = 16px); без `sizes` — `100vw`. Затем выберите кандидата из `srcset` с дескрипторами `w`: самый маленький с плотностью `width / slot >= dpr`, иначе самый широкий. Верните `{ slot, url }`.",
        en: "Write `selectImage({ srcset, sizes, viewportWidth, dpr })`. `sizes` is a string like `'(max-width: 600px) 100vw, (min-width: 1200px) 400px, 50vw'` or `undefined`. Compute the slot width: the first entry whose condition (`min-width`/`max-width` in `px`) holds for `viewportWidth`, or the last entry without a condition; lengths in `vw`, `px` or `em` (1em = 16px); with no `sizes` — `100vw`. Then pick a candidate from a `srcset` with `w` descriptors: the smallest with density `width / slot >= dpr`, otherwise the widest. Return `{ slot, url }`.",
      },
      difficulty: 3,
      language: 'javascript',
      starter: "function selectImage({ srcset, sizes, viewportWidth, dpr }) {\n  const first = srcset.split(',')[0].trim().split(' ')[0];\n  return { slot: viewportWidth, url: first };\n}\n",
      solution: `function selectImage({ srcset, sizes, viewportWidth, dpr }) {
  const toPx = (length) => {
    const n = parseFloat(length);
    if (length.endsWith('vw')) return (n / 100) * viewportWidth;
    if (length.endsWith('em')) return n * 16;
    return n;
  };
  const conditionHolds = (condition) => {
    const m = /\\((min|max)-width\\s*:\\s*([\\d.]+)px\\)/.exec(condition);
    if (!m) return false;
    return m[1] === 'min' ? viewportWidth >= Number(m[2]) : viewportWidth <= Number(m[2]);
  };
  let slot = viewportWidth;
  if (sizes) {
    for (const entry of sizes.split(',').map((e) => e.trim())) {
      const m = /^(\\(.*\\))\\s+(\\S+)$/.exec(entry);
      if (!m) {
        slot = toPx(entry);
        break;
      }
      if (conditionHolds(m[1])) {
        slot = toPx(m[2]);
        break;
      }
    }
  }
  const candidates = srcset.split(',').map((part) => {
    const [url, descriptor] = part.trim().split(/\\s+/);
    return { url, width: parseFloat(descriptor) };
  });
  const enough = candidates.filter((c) => c.width / slot >= dpr).sort((a, b) => a.width - b.width);
  const chosen = enough[0] ?? candidates.reduce((best, c) => (c.width > best.width ? c : best));
  return { slot, url: chosen.url };
}
`,
      tests: `
const srcset = 'p-400.jpg 400w, p-800.jpg 800w, p-1200.jpg 1200w, p-1600.jpg 1600w';
const sizes = '(max-width: 600px) 100vw, (min-width: 1200px) 400px, 50vw';

test('first matching condition wins', () => {
  expect(selectImage({ srcset, sizes, viewportWidth: 375, dpr: 2 })).toEqual({ slot: 375, url: 'p-800.jpg' });
});

test('fixed slot on wide screens', () => {
  expect(selectImage({ srcset, sizes, viewportWidth: 1440, dpr: 2 })).toEqual({ slot: 400, url: 'p-800.jpg' });
  expect(selectImage({ srcset, sizes, viewportWidth: 1440, dpr: 3 })).toEqual({ slot: 400, url: 'p-1200.jpg' });
});

test('default entry', () => {
  expect(selectImage({ srcset, sizes, viewportWidth: 1000, dpr: 1 })).toEqual({ slot: 500, url: 'p-800.jpg' });
});

test('no sizes means 100vw and fallback to the widest', () => {
  expect(selectImage({ srcset, viewportWidth: 1000, dpr: 2 })).toEqual({ slot: 1000, url: 'p-1600.jpg' });
});

test('em lengths', () => {
  expect(selectImage({ srcset, sizes: '20em', viewportWidth: 1000, dpr: 2 })).toEqual({ slot: 320, url: 'p-800.jpg' });
});
`,
      hints: [
        { ru: 'Разделите работу на две функции: вычисление слота по `sizes` и выбор кандидата по плотности.', en: 'Split the work into two functions: computing the slot from `sizes` and picking a candidate by density.' },
      ],
    },
  ],
};
