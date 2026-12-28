import type { QuestionDef, TaskDef } from '../../types';

export const cssTopicQuiz: QuestionDef[] = [
  {
    id: 'transform-side-effects',
    kind: 'multiple',
    prompt: {
      ru: 'К карточке добавили `transform: translateY(0)` ради анимации. Что ещё изменилось?',
      en: 'A card got `transform: translateY(0)` for an animation. What else changed?',
    },
    options: [
      { id: 'a', text: { ru: 'Карточка стала контекстом наложения для `z-index` потомков', en: 'The card became a stacking context for descendants\' `z-index`' } },
      { id: 'b', text: { ru: 'Карточка стала containing block для `position: fixed` потомков', en: 'The card became the containing block for `position: fixed` descendants' } },
      { id: 'c', text: { ru: 'Анимация `transform` не вызывает пересчёт раскладки', en: 'Animating `transform` does not trigger layout' } },
      { id: 'd', text: { ru: 'Соседние карточки сдвинулись', en: 'Neighbouring cards moved' } },
    ],
    correct: ['a', 'b', 'c'],
    explanation: {
      ru: 'Одно свойство затрагивает три темы: наложение, позиционирование и производительность. На раскладку соседей `transform` не влияет.',
      en: 'One property touches three topics: stacking, positioning and performance. `transform` does not affect the layout of neighbours.',
    },
    difficulty: 2,
  },
  {
    id: 'min-content-traps',
    kind: 'multiple',
    prompt: {
      ru: 'В каких случаях длинное слово мешает элементу сжаться из-за неявного минимума min-content?',
      en: 'In which cases does a long word stop an element from shrinking because of an implicit min-content minimum?',
    },
    options: [
      { id: 'a', text: { ru: 'Flex-элемент с `min-width: auto`', en: 'A flex item with `min-width: auto`' } },
      { id: 'b', text: { ru: 'Grid-трек `1fr` (то есть `minmax(auto, 1fr)`)', en: 'A `1fr` grid track (i.e. `minmax(auto, 1fr)`)' } },
      { id: 'c', text: { ru: 'Блок с `width: 50%` в обычном потоке', en: 'A block with `width: 50%` in normal flow' } },
    ],
    correct: ['a', 'b'],
    explanation: {
      ru: 'Flex и grid по умолчанию не дают элементу стать уже содержимого; лечится `min-width: 0` и `minmax(0, 1fr)`. Блок с фиксированной долей ширины просто переполнится текстом.',
      en: 'Flex and grid by default keep items at least as wide as their content; the fixes are `min-width: 0` and `minmax(0, 1fr)`. A block with a fixed width share just lets text overflow.',
    },
    difficulty: 2,
  },
  {
    id: 'cascade-vs-inheritance',
    kind: 'single',
    prompt: {
      ru: 'Как связаны каскад и наследование?',
      en: 'How are the cascade and inheritance related?',
    },
    options: [
      { id: 'a', text: { ru: 'Наследование работает только для свойств, у которых каскад не нашёл объявления', en: 'Inheritance applies only to properties for which the cascade found no declaration' } },
      { id: 'b', text: { ru: 'Унаследованное значение имеет специфичность родителя', en: 'An inherited value has the parent\'s specificity' } },
      { id: 'c', text: { ru: 'Наследование сравнивается в каскаде после слоёв', en: 'Inheritance is compared in the cascade after layers' } },
    ],
    correct: ['a'],
    explanation: {
      ru: 'Сначала каскад выбирает объявленное значение; если его нет, наследуемое свойство берёт значение родителя. Специфичности у унаследованного значения нет, поэтому любое прямое правило его перекрывает.',
      en: 'The cascade picks a declared value first; if there is none, an inherited property takes the parent\'s value. An inherited value has no specificity, so any direct rule overrides it.',
    },
    difficulty: 2,
  },
  {
    id: 'modal-checklist',
    kind: 'multiple',
    prompt: {
      ru: 'Что нужно учесть в CSS модального окна поверх страницы?',
      en: 'What should the CSS of a modal over the page take into account?',
    },
    options: [
      { id: 'a', text: { ru: 'Top layer (`<dialog>`) или портал, чтобы не застрять в чужом контексте наложения', en: 'The top layer (`<dialog>`) or a portal, so it is not trapped in another stacking context' } },
      { id: 'b', text: { ru: 'Видимый `:focus-visible` для элементов внутри окна', en: 'A visible `:focus-visible` for elements inside the modal' } },
      { id: 'c', text: { ru: 'Анимацию появления через `opacity`/`transform`, отключаемую при `prefers-reduced-motion`', en: 'An entrance animation with `opacity`/`transform`, reduced under `prefers-reduced-motion`' } },
      { id: 'd', text: { ru: '`z-index: 2147483647`, чтобы точно быть сверху', en: '`z-index: 2147483647` to be sure it is on top' } },
    ],
    correct: ['a', 'b', 'c'],
    explanation: {
      ru: 'Огромный `z-index` не помогает, если окно внутри контекста наложения с меньшим уровнем. Top layer, видимый фокус и бережная анимация решают реальные проблемы.',
      en: 'A huge `z-index` does not help when the modal is inside a stacking context with a lower level. The top layer, visible focus and considerate animation solve the real problems.',
    },
    difficulty: 2,
  },
  {
    id: 'responsive-units',
    kind: 'single',
    prompt: {
      ru: 'Заголовок карточки должен масштабироваться с шириной карточки и не быть меньше 1rem. Что выбрать?',
      en: 'A card heading must scale with the card width and never be smaller than 1rem. What do you choose?',
    },
    options: [
      { id: 'a', text: { ru: '`font-size: clamp(1rem, 4cqi, 2rem)` и `container-type: inline-size` у обёртки', en: '`font-size: clamp(1rem, 4cqi, 2rem)` with `container-type: inline-size` on the wrapper' } },
      { id: 'b', text: '`font-size: 4vw`' },
      { id: 'c', text: '`font-size: 4%`' },
    ],
    correct: ['a'],
    explanation: {
      ru: '`cqi` следует за контейнером, а `clamp()` задаёт пределы. `vw` следует за viewport, а процент в `font-size` считается от шрифта родителя.',
      en: '`cqi` follows the container and `clamp()` sets the limits. `vw` follows the viewport, and a percentage in `font-size` refers to the parent font.',
    },
    difficulty: 2,
  },
  {
    id: 'center-text-line',
    kind: 'single',
    prompt: {
      ru: 'Иконка и текст в кнопке выровнены через `display: inline-flex; align-items: center`, но текст визуально чуть выше центра. Почему?',
      en: 'An icon and text in a button are aligned with `display: inline-flex; align-items: center`, yet the text looks slightly above center. Why?',
    },
    options: [
      { id: 'a', text: { ru: 'Центрируется content area строки, а ascender и descender шрифта несимметричны', en: 'The line\'s content area is centered, and the font\'s ascender and descender are asymmetric' } },
      { id: 'b', text: { ru: '`align-items` не работает с текстом', en: '`align-items` does not work with text' } },
      { id: 'c', text: { ru: 'Нужно `vertical-align: middle` у кнопки', en: 'The button needs `vertical-align: middle`' } },
    ],
    correct: ['a'],
    explanation: {
      ru: 'Box Alignment выравнивает блоки, а положение глифов внутри строки зависит от метрик шрифта. Помогают `text-box-trim` или небольшая оптическая поправка.',
      en: 'Box Alignment aligns boxes, while glyph position inside the line depends on font metrics. `text-box-trim` or a small optical offset helps.',
    },
    difficulty: 3,
  },
];

export const cssTopicTasks: TaskDef[] = [
  {
    id: 'fluid-type',
    title: { ru: 'Плавная типографика через clamp()', en: 'Fluid typography with clamp()' },
    description: {
      ru: "Напишите `fluidType({ minPx, maxPx, minViewport, maxViewport })`. Размер шрифта должен линейно расти от `minPx` при ширине viewport `minViewport` до `maxPx` при `maxViewport` и не выходить за эти пределы. Верните объект:\n\n- `css` — строка `clamp(<min>rem, <intercept>rem + <slope>vw, <max>rem)`, где `slope = (maxPx − minPx) / (maxViewport − minViewport)`, `intercept = minPx − slope × minViewport`, в `rem` делим на 16, в `vw` умножаем slope на 100; каждое число округлено до 4 знаков через `Number(x.toFixed(4))`;\n- `at(viewportWidth)` — итоговый размер в пикселях (то же выражение с ограничением), округлённый до 4 знаков.",
      en: "Write `fluidType({ minPx, maxPx, minViewport, maxViewport })`. The font size must grow linearly from `minPx` at viewport width `minViewport` to `maxPx` at `maxViewport` and stay within those limits. Return an object:\n\n- `css` — the string `clamp(<min>rem, <intercept>rem + <slope>vw, <max>rem)` where `slope = (maxPx − minPx) / (maxViewport − minViewport)`, `intercept = minPx − slope × minViewport`, `rem` values are divided by 16, the `vw` value is slope × 100; each number rounded to 4 decimals with `Number(x.toFixed(4))`;\n- `at(viewportWidth)` — the resulting size in pixels (the same expression, clamped), rounded to 4 decimals.",
    },
    difficulty: 2,
    language: 'javascript',
    starter: "function fluidType({ minPx, maxPx, minViewport, maxViewport }) {\n  return {\n    css: 'clamp(' + minPx / 16 + 'rem, 2vw, ' + maxPx / 16 + 'rem)',\n    at: (viewportWidth) => minPx,\n  };\n}\n",
    solution: `function fluidType({ minPx, maxPx, minViewport, maxViewport }) {
  const round = (x) => Number(x.toFixed(4));
  const slope = (maxPx - minPx) / (maxViewport - minViewport);
  const intercept = minPx - slope * minViewport;
  const css =
    'clamp(' + round(minPx / 16) + 'rem, ' + round(intercept / 16) + 'rem + ' + round(slope * 100) + 'vw, ' + round(maxPx / 16) + 'rem)';
  const at = (viewportWidth) => round(Math.min(maxPx, Math.max(minPx, intercept + slope * viewportWidth)));
  return { css, at };
}
`,
    tests: `
const heading = fluidType({ minPx: 16, maxPx: 32, minViewport: 320, maxViewport: 1280 });

test('css string', () => {
  expect(heading.css).toBe('clamp(1rem, 0.6667rem + 1.6667vw, 2rem)');
});

test('linear growth between the breakpoints', () => {
  expect(heading.at(320)).toBe(16);
  expect(heading.at(800)).toBe(24);
  expect(heading.at(1280)).toBe(32);
});

test('clamped outside the range', () => {
  expect(heading.at(200)).toBe(16);
  expect(heading.at(2000)).toBe(32);
});

test('another scale', () => {
  const body = fluidType({ minPx: 18, maxPx: 20, minViewport: 400, maxViewport: 1200 });
  expect(body.css).toBe('clamp(1.125rem, 1.0625rem + 0.25vw, 1.25rem)');
  expect(body.at(800)).toBe(19);
});
`,
    hints: [
      { ru: 'Это уравнение прямой через две точки: (minViewport, minPx) и (maxViewport, maxPx).', en: 'It is the line through two points: (minViewport, minPx) and (maxViewport, maxPx).' },
    ],
  },
];
