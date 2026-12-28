import type { SectionDef } from '../../../types';

export const boxModel: SectionDef = {
  id: 'box-model',
  title: { ru: 'Блочная модель и размеры', en: 'Box model and sizing' },
  summary: {
    ru: 'Блочная модель, box-sizing, схлопывание отступов и BFC, aspect-ratio и единицы.',
    en: 'The box model, box-sizing, margin collapsing and BFC, aspect-ratio and units.',
  },
  articles: [
    {
      id: 'box-model',
      title: { ru: 'Блочная модель и box-sizing', en: 'The box model and box-sizing' },
      summary: {
        ru: 'Четыре области блока, content-box и border-box, проценты, блочные и строчные блоки, логические свойства.',
        en: 'The four areas of a box, content-box and border-box, percentages, block and inline boxes, logical properties.',
      },
      sources: [
        { title: 'MDN — The box model', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Box_model' },
        { title: 'MDN — box-sizing', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/box-sizing' },
      ],
      quiz: [
        {
          id: 'content-box-width',
          kind: 'single',
          prompt: { ru: 'Какая видимая ширина у `width: 300px; padding: 10px; border: 2px solid` при `box-sizing: content-box`?', en: 'What is the visible width of `width: 300px; padding: 10px; border: 2px solid` with `box-sizing: content-box`?' },
          options: [
            { id: 'a', text: '324px' },
            { id: 'b', text: '300px' },
            { id: 'c', text: '320px' },
            { id: 'd', text: '312px' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В `content-box` ширина относится только к содержимому: 300 + 2×10 + 2×2 = 324. С `border-box` было бы 300px.',
            en: 'In `content-box` the width covers the content only: 300 + 2×10 + 2×2 = 324. With `border-box` it would be 300px.',
          },
          difficulty: 1,
        },
        {
          id: 'padding-percent',
          kind: 'single',
          prompt: { ru: 'Контейнер 800×400px. От чего считается `padding-top: 10%` у ребёнка?', en: 'The container is 800×400px. What does a child\'s `padding-top: 10%` refer to?' },
          options: [
            { id: 'a', text: { ru: 'От ширины: 80px', en: 'The width: 80px' } },
            { id: 'b', text: { ru: 'От высоты: 40px', en: 'The height: 40px' } },
            { id: 'c', text: { ru: 'От собственной ширины ребёнка', en: 'The child\'s own width' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Все процентные padding и margin считаются от ширины containing block (в горизонтальном письме). На этом был построен старый приём с соотношением сторон.',
            en: 'All percentage paddings and margins refer to the containing block\'s width (in horizontal writing). The old aspect-ratio trick relied on this.',
          },
          difficulty: 2,
        },
        {
          id: 'inline-box',
          kind: 'multiple',
          prompt: { ru: 'Что верно для элемента с `display: inline`?', en: 'What is true for an element with `display: inline`?' },
          options: [
            { id: 'a', text: { ru: '`width` и `height` игнорируются', en: '`width` and `height` are ignored' } },
            { id: 'b', text: { ru: 'Вертикальные margin не влияют на раскладку', en: 'Vertical margins do not affect layout' } },
            { id: 'c', text: { ru: 'Вертикальный padding рисуется, но не раздвигает строки', en: 'Vertical padding is drawn but does not push lines apart' } },
            { id: 'd', text: { ru: 'Элемент начинается с новой строки', en: 'The element starts on a new line' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Строчный блок течёт внутри строки, поэтому с новой строки он не начинается. Для размеров нужен `inline-block`.',
            en: 'An inline box flows within the line, so it does not start a new one. For sizing you need `inline-block`.',
          },
          difficulty: 2,
        },
        {
          id: 'margins-overflow',
          kind: 'single',
          prompt: { ru: 'Две колонки `width: 50%; margin: 0 8px` с `box-sizing: border-box` в одной строке flex без переноса. Что произойдёт?', en: 'Two columns `width: 50%; margin: 0 8px` with `box-sizing: border-box` in a non-wrapping flex row. What happens?' },
          options: [
            { id: 'a', text: { ru: 'Им не хватит места: margin не входит в border-box, колонки сожмутся или переполнят контейнер', en: 'They do not fit: margins are not part of the border box, so columns shrink or overflow' } },
            { id: 'b', text: { ru: 'Всё поместится: border-box включает margin', en: 'Everything fits: border-box includes margins' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`border-box` включает padding и border, но не margin. Для промежутков используйте `gap`.',
            en: '`border-box` includes padding and border but not margin. Use `gap` for spacing.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'rendered-width',
          title: { ru: 'Ширина по box-sizing', en: 'Width by box-sizing' },
          description: {
            ru: "Напишите `boxWidths({ width, padding, border, boxSizing })` — все значения в пикселях (`padding` и `border` — с каждой стороны). Верните `{ content, borderBox }`. Для `'content-box'` `width` — ширина содержимого. Для `'border-box'` `width` — ширина border box; содержимое = `width − 2·padding − 2·border`, но не меньше 0, и тогда border box растёт до `2·padding + 2·border`.",
            en: "Write `boxWidths({ width, padding, border, boxSizing })` — all values in pixels (`padding` and `border` per side). Return `{ content, borderBox }`. For `'content-box'` `width` is the content width. For `'border-box'` `width` is the border-box width; content = `width − 2·padding − 2·border`, but not below 0, in which case the border box grows to `2·padding + 2·border`.",
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function boxWidths({ width, padding, border, boxSizing }) {\n  return { content: width, borderBox: width };\n}\n',
          solution: `function boxWidths({ width, padding, border, boxSizing }) {
  const extra = 2 * padding + 2 * border;
  if (boxSizing === 'border-box') {
    const content = Math.max(0, width - extra);
    return { content, borderBox: content + extra };
  }
  return { content: width, borderBox: width + extra };
}
`,
          tests: `
test('content-box adds padding and border', () => {
  expect(boxWidths({ width: 300, padding: 10, border: 2, boxSizing: 'content-box' })).toEqual({ content: 300, borderBox: 324 });
});

test('border-box keeps the declared width', () => {
  expect(boxWidths({ width: 200, padding: 20, border: 5, boxSizing: 'border-box' })).toEqual({ content: 150, borderBox: 200 });
});

test('border-box content does not go negative', () => {
  expect(boxWidths({ width: 30, padding: 20, border: 5, boxSizing: 'border-box' })).toEqual({ content: 0, borderBox: 50 });
});
`,
          hints: [
            { ru: '`2 · padding + 2 · border` нужен в обеих ветках.', en: '`2 · padding + 2 · border` is needed in both branches.' },
          ],
        },
      ],
    },
    {
      id: 'margin-collapse-bfc',
      title: { ru: 'Схлопывание отступов и BFC', en: 'Margin collapsing and BFC' },
      summary: {
        ru: 'Когда вертикальные margin схлопываются, как считается результат и как block formatting context это меняет.',
        en: 'When vertical margins collapse, how the result is computed and how a block formatting context changes it.',
      },
      sources: [
        { title: 'MDN — Mastering margin collapsing', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Box_model/Margin_collapsing' },
        { title: 'MDN — Block formatting context', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Display/Block_formatting_context' },
      ],
      quiz: [
        {
          id: 'mixed-signs',
          kind: 'single',
          prompt: { ru: 'Нижний margin первого блока `30px`, верхний margin второго `-10px`. Какое расстояние между ними?', en: 'The first block\'s bottom margin is `30px`, the second block\'s top margin is `-10px`. What is the gap?' },
          options: [
            { id: 'a', text: '20px' },
            { id: 'b', text: '30px' },
            { id: 'c', text: '40px' },
            { id: 'd', text: '-10px' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'При разных знаках складываются наибольший положительный и самый отрицательный: 30 + (−10) = 20.',
            en: 'With mixed signs the largest positive and the most negative are added: 30 + (−10) = 20.',
          },
          difficulty: 1,
        },
        {
          id: 'flex-no-collapse',
          kind: 'single',
          prompt: { ru: 'Схлопываются ли вертикальные margin соседних элементов в `display: flex; flex-direction: column`?', en: 'Do vertical margins of adjacent items collapse in `display: flex; flex-direction: column`?' },
          options: [
            { id: 'a', text: { ru: 'Нет', en: 'No' } },
            { id: 'b', text: { ru: 'Да', en: 'Yes' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Схлопывание — правило блочного потока. Flex- и grid-элементы его не используют, их отступы складываются.',
            en: 'Collapsing is a rule of block flow. Flex and grid items do not use it; their margins add up.',
          },
          difficulty: 1,
        },
        {
          id: 'leak',
          kind: 'multiple',
          prompt: { ru: 'Верхний margin `<h1>` «вытекает» над родительской `<section>`. Что это исправит?', en: 'The `<h1>` top margin "leaks" above the parent `<section>`. What fixes it?' },
          options: [
            { id: 'a', text: { ru: '`padding-top: 1px` у секции', en: '`padding-top: 1px` on the section' } },
            { id: 'b', text: { ru: '`display: flow-root` у секции', en: '`display: flow-root` on the section' } },
            { id: 'c', text: { ru: '`border-top` у секции', en: '`border-top` on the section' } },
            { id: 'd', text: { ru: '`margin-top: 0` у секции', en: '`margin-top: 0` on the section' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Padding и border разделяют margin родителя и ребёнка, а BFC отключает схлопывание с детьми. Нулевой margin секции ничего не меняет: margin ребёнка всё равно схлопывается с ним.',
            en: 'Padding and border separate the parent and child margins, and a BFC disables collapsing with children. A zero section margin changes nothing: the child margin still collapses through it.',
          },
          difficulty: 2,
        },
        {
          id: 'bfc-effects',
          kind: 'multiple',
          prompt: { ru: 'Что делает block formatting context?', en: 'What does a block formatting context do?' },
          options: [
            { id: 'a', text: { ru: 'Включает плавающих детей в высоту', en: 'Includes floated children in its height' } },
            { id: 'b', text: { ru: 'Не перекрывается с внешними float', en: 'Does not overlap outside floats' } },
            { id: 'c', text: { ru: 'Отключает схлопывание margin с детьми', en: 'Prevents margin collapsing with children' } },
            { id: 'd', text: { ru: 'Создаёт контекст наложения', en: 'Creates a stacking context' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'BFC — понятие раскладки, а контекст наложения — порядка отрисовки. Некоторые триггеры создают оба, но это разные вещи.',
            en: 'A BFC is a layout concept, while a stacking context is about paint order. Some triggers create both, but they are different things.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'collapse-margins',
          title: { ru: 'Итоговый схлопнутый отступ', en: 'Collapsed margin size' },
          description: {
            ru: 'Напишите `collapseMargins(margins)` — массив соприкасающихся вертикальных margin в пикселях. Верните итоговый размер: наибольший положительный (или 0, если таких нет) плюс самый отрицательный (или 0, если таких нет). Пустой массив — `0`.',
            en: 'Write `collapseMargins(margins)` — an array of adjoining vertical margins in pixels. Return the resulting size: the largest positive one (or 0 if there are none) plus the most negative one (or 0 if there are none). An empty array gives `0`.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function collapseMargins(margins) {\n  return margins.reduce((sum, m) => sum + m, 0);\n}\n',
          solution: 'function collapseMargins(margins) {\n  const positive = Math.max(0, ...margins);\n  const negative = Math.min(0, ...margins);\n  return positive + negative;\n}\n',
          tests: `
test('positive margins take the largest', () => {
  expect(collapseMargins([24, 16])).toBe(24);
  expect(collapseMargins([10, 40, 20])).toBe(40);
});

test('negative margins take the most negative', () => {
  expect(collapseMargins([-10, -25])).toBe(-25);
});

test('mixed signs add the extremes', () => {
  expect(collapseMargins([30, -10])).toBe(20);
  expect(collapseMargins([30, 10, -5, -20])).toBe(10);
});

test('empty and zero', () => {
  expect(collapseMargins([])).toBe(0);
  expect(collapseMargins([0, 0])).toBe(0);
});
`,
          hints: [
            { ru: '`Math.max(0, ...m)` и `Math.min(0, ...m)` сразу дают обе части.', en: '`Math.max(0, ...m)` and `Math.min(0, ...m)` give both parts at once.' },
          ],
        },
      ],
    },
    {
      id: 'sizing-aspect-ratio',
      title: { ru: 'Внутренние размеры и aspect-ratio', en: 'Intrinsic sizing and aspect-ratio' },
      summary: {
        ru: 'min-content, max-content, fit-content, clamp(), aspect-ratio и защита от сдвига раскладки.',
        en: 'min-content, max-content, fit-content, clamp(), aspect-ratio and preventing layout shift.',
      },
      sources: [
        { title: 'MDN — aspect-ratio', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/aspect-ratio' },
        { title: 'MDN — Understanding aspect ratios', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Box_sizing/Aspect_ratios' },
        { title: 'MDN — Intrinsic size', url: 'https://developer.mozilla.org/en-US/docs/Glossary/Intrinsic_Size' },
      ],
      quiz: [
        {
          id: 'height-from-ratio',
          kind: 'single',
          prompt: { ru: 'Какая высота у `width: 320px; aspect-ratio: 16 / 9`?', en: 'What is the height of `width: 320px; aspect-ratio: 16 / 9`?' },
          options: [
            { id: 'a', text: '180px' },
            { id: 'b', text: '569px' },
            { id: 'c', text: '160px' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Соотношение — ширина к высоте, поэтому высота = 320 × 9 / 16 = 180. 569 получилось бы, если перепутать направление.',
            en: 'The ratio is width to height, so height = 320 × 9 / 16 = 180. 569 comes from inverting it.',
          },
          difficulty: 1,
        },
        {
          id: 'both-set',
          kind: 'single',
          prompt: { ru: 'Что будет при `width: 200px; height: 50px; aspect-ratio: 1`?', en: 'What happens with `width: 200px; height: 50px; aspect-ratio: 1`?' },
          options: [
            { id: 'a', text: { ru: 'Блок 200×50: `aspect-ratio` игнорируется, оба размера заданы', en: 'A 200×50 box: `aspect-ratio` is ignored because both sizes are set' } },
            { id: 'b', text: { ru: 'Блок 200×200', en: 'A 200×200 box' } },
            { id: 'c', text: { ru: 'Блок 50×50', en: 'A 50×50 box' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Соотношение действует, только когда хотя бы одно измерение `auto`.',
            en: 'The ratio applies only when at least one dimension is `auto`.',
          },
          difficulty: 1,
        },
        {
          id: 'fit-content',
          kind: 'single',
          prompt: { ru: 'Чему равен `fit-content`?', en: 'What does `fit-content` equal?' },
          options: [
            { id: 'a', text: '`min(max-content, max(min-content, available))`' },
            { id: 'b', text: '`max(min-content, max-content)`' },
            { id: 'c', text: { ru: 'Всегда доступному месту', en: 'Always the available space' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Блок растёт по содержимому до max-content, но не шире доступного места и не уже min-content.',
            en: 'The box grows with content up to max-content, but no wider than the available space and no narrower than min-content.',
          },
          difficulty: 2,
        },
        {
          id: 'cls',
          kind: 'multiple',
          prompt: { ru: 'Что помогает избежать сдвига раскладки при загрузке изображений?', en: 'What helps avoid layout shift when images load?' },
          options: [
            { id: 'a', text: { ru: 'Атрибуты `width` и `height` у `<img>` вместе с `height: auto` в CSS', en: '`width` and `height` attributes on `<img>` together with `height: auto` in CSS' } },
            { id: 'b', text: { ru: '`aspect-ratio` у контейнера изображения', en: '`aspect-ratio` on the image container' } },
            { id: 'c', text: '`loading="lazy"`' },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Оба способа резервируют высоту до загрузки. `loading="lazy"` откладывает загрузку, но место не резервирует.',
            en: 'Both reserve height before loading. `loading="lazy"` defers loading but reserves no space.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'aspect-height',
          title: { ru: 'Высота по aspect-ratio', en: 'Height from aspect-ratio' },
          description: {
            ru: "Напишите `heightFromAspectRatio(width, aspectRatio, limits)`. `aspectRatio` — строка: `'16 / 9'`, `'1'`, `'4/3'` или с префиксом `'auto 4 / 3'` (используйте числа; одно число означает `n / 1`). Высота = `width / (w / h)`. `limits` необязателен: `{ minHeight, maxHeight }` в пикселях ограничивают результат (`minHeight` побеждает `maxHeight`).",
            en: "Write `heightFromAspectRatio(width, aspectRatio, limits)`. `aspectRatio` is a string: `'16 / 9'`, `'1'`, `'4/3'` or with an `'auto 4 / 3'` prefix (use the numbers; a single number means `n / 1`). Height = `width / (w / h)`. `limits` is optional: `{ minHeight, maxHeight }` in pixels clamp the result (`minHeight` wins over `maxHeight`).",
          },
          difficulty: 1,
          language: 'javascript',
          starter: "function heightFromAspectRatio(width, aspectRatio, limits) {\n  const [w, h] = aspectRatio.split('/').map(Number);\n  return width * w / h;\n}\n",
          solution: `function heightFromAspectRatio(width, aspectRatio, limits = {}) {
  const numbers = aspectRatio.replace('auto', '').split('/').map((part) => Number(part.trim()));
  const ratio = numbers.length === 1 ? numbers[0] : numbers[0] / numbers[1];
  let height = width / ratio;
  if (limits.maxHeight !== undefined) height = Math.min(height, limits.maxHeight);
  if (limits.minHeight !== undefined) height = Math.max(height, limits.minHeight);
  return height;
}
`,
          tests: `
test('16 / 9', () => {
  expect(heightFromAspectRatio(320, '16 / 9')).toBeCloseTo(180);
});

test('single number and no spaces', () => {
  expect(heightFromAspectRatio(64, '1')).toBe(64);
  expect(heightFromAspectRatio(300, '4/3')).toBeCloseTo(225);
  expect(heightFromAspectRatio(100, '2')).toBe(50);
});

test('auto prefix', () => {
  expect(heightFromAspectRatio(400, 'auto 4 / 3')).toBeCloseTo(300);
});

test('limits clamp the height', () => {
  expect(heightFromAspectRatio(1600, '16 / 9', { maxHeight: 600 })).toBe(600);
  expect(heightFromAspectRatio(160, '16 / 9', { minHeight: 120 })).toBe(120);
  expect(heightFromAspectRatio(160, '16 / 9', { minHeight: 200, maxHeight: 100 })).toBe(200);
});
`,
          hints: [
            { ru: 'Уберите `auto`, разделите по `/` и не забудьте `trim()`.', en: 'Remove `auto`, split by `/` and remember `trim()`.' },
          ],
        },
      ],
    },
    {
      id: 'units',
      title: { ru: 'Единицы измерения', en: 'Units' },
      summary: {
        ru: 'px, em, rem, проценты, единицы viewport и контейнера, накопление em и доступность.',
        en: 'px, em, rem, percentages, viewport and container units, em compounding and accessibility.',
      },
      sources: [
        { title: 'MDN — CSS values and units', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Values_and_units' },
        { title: 'MDN — <length>', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/length' },
        { title: 'web.dev — The large, small, and dynamic viewport units', url: 'https://web.dev/blog/viewport-units' },
      ],
      quiz: [
        {
          id: 'em-compound',
          kind: 'single',
          prompt: { ru: 'Корень 16px. `.a { font-size: 1.5em }`, внутри `.b { font-size: 1.5em }`. Какой размер шрифта у `.b`?', en: 'Root is 16px. `.a { font-size: 1.5em }`, inside it `.b { font-size: 1.5em }`. What is `.b`\'s font size?' },
          options: [
            { id: 'a', text: '36px' },
            { id: 'b', text: '24px' },
            { id: 'c', text: '32px' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`em` в `font-size` считается от шрифта родителя: 16 × 1.5 = 24, затем 24 × 1.5 = 36. С `rem` было бы 24.',
            en: '`em` in `font-size` refers to the parent font: 16 × 1.5 = 24, then 24 × 1.5 = 36. With `rem` it would be 24.',
          },
          difficulty: 1,
        },
        {
          id: 'mobile-vh',
          kind: 'single',
          prompt: { ru: 'Какая единица даёт высоту видимой области при развёрнутой адресной строке мобильного браузера?', en: 'Which unit gives the visible area height with the mobile address bar expanded?' },
          options: [
            { id: 'a', text: '`svh`' },
            { id: 'b', text: '`vh`' },
            { id: 'c', text: '`lvh`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`svh` — малый viewport с развёрнутыми панелями. `vh` и `lvh` соответствуют большому viewport, поэтому `100vh` частично прячется за панелью.',
            en: '`svh` is the small viewport with toolbars expanded. `vh` and `lvh` match the large viewport, so `100vh` is partly hidden behind the toolbar.',
          },
          difficulty: 2,
        },
        {
          id: 'translate-percent',
          kind: 'single',
          prompt: { ru: 'От чего считается `transform: translateX(-50%)`?', en: 'What does `transform: translateX(-50%)` refer to?' },
          options: [
            { id: 'a', text: { ru: 'От ширины самого элемента', en: 'The element\'s own width' } },
            { id: 'b', text: { ru: 'От ширины containing block', en: 'The containing block\'s width' } },
            { id: 'c', text: { ru: 'От ширины viewport', en: 'The viewport width' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Проценты в `translate` относятся к собственному блоку элемента, поэтому `left: 50%` + `translateX(-50%)` центрирует. `left: 50%` считается от containing block.',
            en: 'Percentages in `translate` refer to the element\'s own box, which is why `left: 50%` + `translateX(-50%)` centers. `left: 50%` refers to the containing block.',
          },
          difficulty: 1,
        },
        {
          id: 'a11y-root',
          kind: 'multiple',
          prompt: { ru: 'Что ухудшает доступность для пользователей, увеличивших шрифт в браузере?', en: 'What hurts accessibility for users who increased the browser font size?' },
          options: [
            { id: 'a', text: '`html { font-size: 10px }`' },
            { id: 'b', text: { ru: 'Размеры шрифтов в `px`', en: 'Font sizes in `px`' } },
            { id: 'c', text: { ru: 'Размеры шрифтов в `rem`', en: 'Font sizes in `rem`' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Фиксированные пиксели перекрывают пользовательскую настройку. `rem` от нетронутого корня масштабируется вместе с ней.',
            en: 'Fixed pixels override the user setting. `rem` based on an untouched root scales with it.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'to-px',
          title: { ru: 'Перевод длины в пиксели', en: 'Converting lengths to pixels' },
          description: {
            ru: "Напишите `toPx(value, ctx)`. `value` — строка вида `'12px'`, `'1.5em'`, `'2rem'`, `'50vw'`, `'10vh'`, `'5vmin'`, `'5vmax'`, `'25%'`. `ctx` — `{ fontSize, rootFontSize, viewportWidth, viewportHeight, percentBase }`. Проценты считаются от `percentBase`. Неизвестная единица — бросить `Error`.",
            en: "Write `toPx(value, ctx)`. `value` is a string like `'12px'`, `'1.5em'`, `'2rem'`, `'50vw'`, `'10vh'`, `'5vmin'`, `'5vmax'`, `'25%'`. `ctx` is `{ fontSize, rootFontSize, viewportWidth, viewportHeight, percentBase }`. Percentages refer to `percentBase`. An unknown unit throws an `Error`.",
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function toPx(value, ctx) {\n  return parseFloat(value);\n}\n',
          solution: `function toPx(value, ctx) {
  const match = /^(-?[\\d.]+)([a-z%]+)$/.exec(value.trim());
  if (!match) throw new Error('Cannot parse ' + value);
  const n = Number(match[1]);
  const unit = match[2];
  const vw = ctx.viewportWidth / 100;
  const vh = ctx.viewportHeight / 100;
  switch (unit) {
    case 'px': return n;
    case 'em': return n * ctx.fontSize;
    case 'rem': return n * ctx.rootFontSize;
    case 'vw': return n * vw;
    case 'vh': return n * vh;
    case 'vmin': return n * Math.min(vw, vh);
    case 'vmax': return n * Math.max(vw, vh);
    case '%': return (n / 100) * ctx.percentBase;
    default: throw new Error('Unknown unit ' + unit);
  }
}
`,
          tests: `
const ctx = { fontSize: 20, rootFontSize: 16, viewportWidth: 1200, viewportHeight: 800, percentBase: 600 };

test('absolute and font-relative', () => {
  expect(toPx('12px', ctx)).toBe(12);
  expect(toPx('1.5em', ctx)).toBe(30);
  expect(toPx('2rem', ctx)).toBe(32);
});

test('viewport units', () => {
  expect(toPx('50vw', ctx)).toBe(600);
  expect(toPx('10vh', ctx)).toBe(80);
  expect(toPx('5vmin', ctx)).toBe(40);
  expect(toPx('5vmax', ctx)).toBe(60);
});

test('percentages and negatives', () => {
  expect(toPx('25%', ctx)).toBe(150);
  expect(toPx('-0.5rem', ctx)).toBe(-8);
});

test('unknown unit throws', () => {
  expect(() => toPx('3furlongs', ctx)).toThrow();
});
`,
          hints: [
            { ru: 'Разберите строку регулярным выражением на число и единицу, затем `switch` по единице.', en: 'Split the string into a number and a unit with a regex, then `switch` on the unit.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'ratio-border-box',
      kind: 'single',
      prompt: { ru: '`box-sizing: border-box; width: 200px; padding: 20px; aspect-ratio: 2 / 1`. Какая высота border box?', en: '`box-sizing: border-box; width: 200px; padding: 20px; aspect-ratio: 2 / 1`. What is the border-box height?' },
      options: [
        { id: 'a', text: '100px' },
        { id: 'b', text: '120px' },
        { id: 'c', text: '80px' },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Соотношение применяется к области из `box-sizing`, здесь — к border box: 200 / 2 = 100. При `content-box` содержимое было бы 200×100, а border box — 240×140.',
        en: 'The ratio applies to the box chosen by `box-sizing`, here the border box: 200 / 2 = 100. With `content-box` the content would be 200×100 and the border box 240×140.',
      },
      difficulty: 2,
    },
    {
      id: 'percent-sources',
      kind: 'multiple',
      prompt: { ru: 'Какие процентные значения считаются от **ширины** containing block?', en: 'Which percentages refer to the containing block\'s **width**?' },
      options: [
        { id: 'a', text: '`width: 50%`' },
        { id: 'b', text: '`padding-top: 10%`' },
        { id: 'c', text: '`margin-bottom: 5%`' },
        { id: 'd', text: '`height: 50%`' },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Ширина и все процентные padding/margin — от ширины. `height: 50%` — от высоты, и только если она определена.',
        en: 'Width and all percentage paddings/margins use the width. `height: 50%` uses the height, and only when it is definite.',
      },
      difficulty: 2,
    },
    {
      id: 'gap-vs-margin',
      kind: 'single',
      prompt: { ru: 'Почему для расстояний между карточками в колонке лучше `flex` + `gap`, чем `margin-bottom` в блочном потоке?', en: 'Why is `flex` + `gap` better for spacing cards in a column than `margin-bottom` in block flow?' },
      options: [
        { id: 'a', text: { ru: 'Нет схлопывания и «вытекания» margin, нет лишнего отступа после последней карточки', en: 'No margin collapsing or leaking, and no extra space after the last card' } },
        { id: 'b', text: { ru: '`gap` быстрее рендерится', en: '`gap` renders faster' } },
        { id: 'c', text: { ru: '`margin` не работает с `border-box`', en: '`margin` does not work with `border-box`' } },
      ],
      correct: ['a'],
      explanation: {
        ru: '`gap` задаёт промежутки только между элементами и не зависит от правил схлопывания. `margin` с `border-box` работает, просто не входит в размер.',
        en: '`gap` sets space only between items and does not depend on collapsing rules. `margin` works with `border-box`; it is just not part of the size.',
      },
      difficulty: 1,
    },
  ],
  tasks: [
    {
      id: 'layout-box',
      title: { ru: 'Размеры блока целиком', en: 'Full box sizing' },
      description: {
        ru: "Напишите `layoutBox(style, containingWidth)` для блочного элемента. `style`: `{ width, padding, border, boxSizing, aspectRatio? }`, где `width` — `'auto'`, `'NNpx'` или `'NN%'`; `padding` — `'NNpx'` или `'NN%'` (процент — от `containingWidth`, с каждой стороны); `border` — число пикселей с каждой стороны; `aspectRatio` — число (ширина / высота) или отсутствует.\n\n- `width: 'auto'` — border box занимает всю `containingWidth`.\n- Иначе `width` (пиксели или процент от `containingWidth`) относится к области из `boxSizing`.\n- `aspectRatio` применяется к той же области, что `boxSizing`; без него высота `null`.\n\nВерните `{ contentWidth, borderBoxWidth, contentHeight, borderBoxHeight }` (высоты `null` без `aspectRatio`).",
        en: "Write `layoutBox(style, containingWidth)` for a block element. `style`: `{ width, padding, border, boxSizing, aspectRatio? }` where `width` is `'auto'`, `'NNpx'` or `'NN%'`; `padding` is `'NNpx'` or `'NN%'` (a percentage of `containingWidth`, per side); `border` is a pixel number per side; `aspectRatio` is a number (width / height) or missing.\n\n- `width: 'auto'` — the border box takes the whole `containingWidth`.\n- Otherwise `width` (pixels or a percentage of `containingWidth`) refers to the box chosen by `boxSizing`.\n- `aspectRatio` applies to the same box as `boxSizing`; without it heights are `null`.\n\nReturn `{ contentWidth, borderBoxWidth, contentHeight, borderBoxHeight }` (heights are `null` without `aspectRatio`).",
      },
      difficulty: 2,
      language: 'javascript',
      starter: "function layoutBox(style, containingWidth) {\n  const width = parseFloat(style.width) || containingWidth;\n  return { contentWidth: width, borderBoxWidth: width, contentHeight: null, borderBoxHeight: null };\n}\n",
      solution: `function layoutBox(style, containingWidth) {
  const length = (value) =>
    value.endsWith('%') ? (parseFloat(value) / 100) * containingWidth : parseFloat(value);
  const padding = length(style.padding);
  const extra = 2 * padding + 2 * style.border;
  let contentWidth;
  if (style.width === 'auto') contentWidth = containingWidth - extra;
  else if (style.boxSizing === 'border-box') contentWidth = length(style.width) - extra;
  else contentWidth = length(style.width);
  contentWidth = Math.max(0, contentWidth);
  const borderBoxWidth = contentWidth + extra;
  if (style.aspectRatio === undefined) {
    return { contentWidth, borderBoxWidth, contentHeight: null, borderBoxHeight: null };
  }
  let contentHeight;
  let borderBoxHeight;
  if (style.boxSizing === 'border-box') {
    borderBoxHeight = borderBoxWidth / style.aspectRatio;
    contentHeight = Math.max(0, borderBoxHeight - extra);
  } else {
    contentHeight = contentWidth / style.aspectRatio;
    borderBoxHeight = contentHeight + extra;
  }
  return { contentWidth, borderBoxWidth, contentHeight, borderBoxHeight };
}
`,
      tests: `
test('auto width fills the containing block', () => {
  expect(layoutBox({ width: 'auto', padding: '10px', border: 1, boxSizing: 'content-box' }, 500)).toEqual({
    contentWidth: 478, borderBoxWidth: 500, contentHeight: null, borderBoxHeight: null,
  });
});

test('percentage width and padding with content-box', () => {
  expect(layoutBox({ width: '50%', padding: '5%', border: 0, boxSizing: 'content-box' }, 400)).toEqual({
    contentWidth: 200, borderBoxWidth: 240, contentHeight: null, borderBoxHeight: null,
  });
});

test('border-box with aspect ratio', () => {
  expect(layoutBox({ width: '200px', padding: '20px', border: 0, boxSizing: 'border-box', aspectRatio: 2 }, 1000)).toEqual({
    contentWidth: 160, borderBoxWidth: 200, contentHeight: 60, borderBoxHeight: 100,
  });
});

test('content-box with aspect ratio', () => {
  expect(layoutBox({ width: '200px', padding: '20px', border: 0, boxSizing: 'content-box', aspectRatio: 2 }, 1000)).toEqual({
    contentWidth: 200, borderBoxWidth: 240, contentHeight: 100, borderBoxHeight: 140,
  });
});
`,
      hints: [
        { ru: 'Сначала переведите padding в пиксели от `containingWidth`, затем найдите ширину содержимого и только потом высоту.', en: 'First convert padding to pixels from `containingWidth`, then find the content width, and only then the height.' },
      ],
    },
  ],
};
