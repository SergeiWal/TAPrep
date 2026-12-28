import type { SectionDef } from '../../../types';

export const alignment: SectionDef = {
  id: 'alignment',
  title: { ru: 'Выравнивание и метрики шрифта', en: 'Alignment and font metrics' },
  summary: {
    ru: 'Box Alignment, все способы центрирования, line-height, метрики шрифта и vertical-align.',
    en: 'Box Alignment, every centering method, line-height, font metrics and vertical-align.',
  },
  articles: [
    {
      id: 'box-alignment',
      title: { ru: 'Модуль Box Alignment', en: 'The Box Alignment module' },
      summary: {
        ru: 'justify и align, суффиксы content/items/self, распределение свободного места и safe-выравнивание.',
        en: 'justify and align, the content/items/self suffixes, free space distribution and safe alignment.',
      },
      sources: [
        { title: 'Patrick Brosset — Demystifying CSS alignment', url: 'https://patrickbrosset.com/articles/2019-10-10-demystifying-css-alignment/' },
        { title: 'MDN — CSS box alignment', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Box_alignment' },
      ],
      quiz: [
        {
          id: 'justify-self-flex',
          kind: 'single',
          prompt: { ru: 'Что сделает `justify-self: end` у flex-элемента в строке `flex-direction: row`?', en: 'What does `justify-self: end` do on a flex item in a `flex-direction: row` line?' },
          options: [
            { id: 'a', text: { ru: 'Ничего: во flexbox оно игнорируется', en: 'Nothing: it is ignored in flexbox' } },
            { id: 'b', text: { ru: 'Прижмёт элемент к концу строки', en: 'Pushes the item to the end of the line' } },
            { id: 'c', text: { ru: 'Выровняет элемент по поперечной оси', en: 'Aligns the item on the cross axis' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'По главной оси у flex-элемента нет собственной области выравнивания. Сдвигают его `margin-inline-start: auto` или `justify-content` у контейнера.',
            en: 'On the main axis a flex item has no alignment area of its own. Use `margin-inline-start: auto` or `justify-content` on the container.',
          },
          difficulty: 1,
        },
        {
          id: 'space-evenly',
          kind: 'single',
          prompt: { ru: 'Свободно 120px, три элемента, `justify-content: space-evenly`. Какой промежуток до первого элемента?', en: '120px free, three items, `justify-content: space-evenly`. What is the space before the first item?' },
          options: [
            { id: 'a', text: '30px' },
            { id: 'b', text: '20px' },
            { id: 'c', text: '0px' },
            { id: 'd', text: '40px' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`space-evenly` делит место на n + 1 равных частей: 120 / 4 = 30. 20px было бы у `space-around` (F / 2n).',
            en: '`space-evenly` splits space into n + 1 equal parts: 120 / 4 = 30. 20px would be `space-around` (F / 2n).',
          },
          difficulty: 2,
        },
        {
          id: 'suffixes',
          kind: 'multiple',
          prompt: { ru: 'Что верно про суффиксы свойств выравнивания?', en: 'What is true about the alignment property suffixes?' },
          options: [
            { id: 'a', text: { ru: '`*-items` задаётся контейнеру и служит значением `*-self` по умолчанию', en: '`*-items` is set on the container and is the default `*-self`' } },
            { id: 'b', text: { ru: '`*-content` распределяет свободное место между треками или строками', en: '`*-content` distributes free space between tracks or lines' } },
            { id: 'c', text: { ru: '`*-self` выравнивает элемент внутри его области выравнивания', en: '`*-self` aligns an item within its alignment area' } },
            { id: 'd', text: { ru: '`*-content` меняет размер элементов', en: '`*-content` resizes the items' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Свойства `*-content` двигают содержимое, не меняя размеров; растягивает только значение `stretch` у `*-items`/`*-self` (и `normal` в grid).',
            en: '`*-content` moves content without resizing; only `stretch` in `*-items`/`*-self` (and `normal` in grid) stretches items.',
          },
          difficulty: 2,
        },
        {
          id: 'safe',
          kind: 'single',
          prompt: { ru: 'Зачем писать `justify-content: safe center`?', en: 'Why write `justify-content: safe center`?' },
          options: [
            { id: 'a', text: { ru: 'Чтобы при переполнении содержимое не уходило за начальный край, где его нельзя прокрутить', en: 'So overflowing content does not spill past the start edge, where it cannot be scrolled to' } },
            { id: 'b', text: { ru: 'Чтобы центрирование работало в старых браузерах', en: 'So centering works in old browsers' } },
            { id: 'c', text: { ru: 'Чтобы избежать перерисовки', en: 'To avoid repaints' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`safe` переходит к `start`, если центрированное содержимое переполнилось бы, и вся его часть остаётся достижимой.',
            en: '`safe` falls back to `start` when centered content would overflow, keeping all of it reachable.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'justify-content-positions',
          title: { ru: 'Позиции при justify-content', en: 'Positions under justify-content' },
          description: {
            ru: "Напишите `justifyContent(containerSize, sizes, mode, gap = 0)`, возвращающую начальные позиции элементов. Свободное место `F = containerSize − Σsizes − gap × (n − 1)`. Режимы: `'start'`, `'center'`, `'end'`, `'space-between'`, `'space-around'`, `'space-evenly'` (формулы — как в таблице статьи; `gap` добавляется между элементами всегда). Если `F < 0`: `space-between` ведёт себя как `start`, `space-around` и `space-evenly` — как `center`. `space-between` с одним элементом — как `start`.",
            en: "Write `justifyContent(containerSize, sizes, mode, gap = 0)` returning the start positions of the items. Free space `F = containerSize − Σsizes − gap × (n − 1)`. Modes: `'start'`, `'center'`, `'end'`, `'space-between'`, `'space-around'`, `'space-evenly'` (formulas as in the article table; `gap` is always added between items). If `F < 0`: `space-between` behaves as `start`, `space-around` and `space-evenly` as `center`. `space-between` with one item behaves as `start`.",
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function justifyContent(containerSize, sizes, mode, gap = 0) {\n  let x = 0;\n  return sizes.map((size) => {\n    const at = x;\n    x += size + gap;\n    return at;\n  });\n}\n',
          solution: `function justifyContent(containerSize, sizes, mode, gap = 0) {
  const n = sizes.length;
  const free = containerSize - sizes.reduce((s, v) => s + v, 0) - gap * Math.max(0, n - 1);
  let effective = mode;
  if (free < 0 && mode === 'space-between') effective = 'start';
  if (free < 0 && (mode === 'space-around' || mode === 'space-evenly')) effective = 'center';
  if (n === 1 && mode === 'space-between') effective = 'start';
  let before = 0;
  let between = 0;
  if (effective === 'center') before = free / 2;
  if (effective === 'end') before = free;
  if (effective === 'space-between') between = free / (n - 1);
  if (effective === 'space-around') {
    between = free / n;
    before = between / 2;
  }
  if (effective === 'space-evenly') {
    between = free / (n + 1);
    before = between;
  }
  let x = before;
  return sizes.map((size) => {
    const at = x;
    x += size + gap + between;
    return at;
  });
}
`,
          tests: `
const sizes = [100, 100, 100];

test('start, center, end', () => {
  expect(justifyContent(420, sizes, 'start')).toEqual([0, 100, 200]);
  expect(justifyContent(420, sizes, 'center')).toEqual([60, 160, 260]);
  expect(justifyContent(420, sizes, 'end')).toEqual([120, 220, 320]);
});

test('space distributions', () => {
  expect(justifyContent(420, sizes, 'space-between')).toEqual([0, 160, 320]);
  expect(justifyContent(420, sizes, 'space-around')).toEqual([20, 160, 300]);
  expect(justifyContent(420, sizes, 'space-evenly')).toEqual([30, 160, 290]);
});

test('gap is added on top', () => {
  expect(justifyContent(420, sizes, 'space-between', 10)).toEqual([0, 160, 320]);
  expect(justifyContent(420, sizes, 'start', 10)).toEqual([0, 110, 220]);
});

test('fallbacks on overflow and a single item', () => {
  expect(justifyContent(250, sizes, 'space-between')).toEqual([0, 100, 200]);
  expect(justifyContent(250, sizes, 'space-evenly')).toEqual([-25, 75, 175]);
  expect(justifyContent(300, [100], 'space-between')).toEqual([0]);
});
`,
          hints: [
            { ru: 'Сведите каждый режим к двум числам: место перед первым элементом и добавка между элементами.', en: 'Reduce each mode to two numbers: space before the first item and extra space between items.' },
          ],
        },
      ],
    },
    {
      id: 'centering',
      title: { ru: 'Центрирование', en: 'Centering' },
      summary: {
        ru: 'Grid, flexbox, auto margin, абсолютное позиционирование, текст и align-content: какой способ когда.',
        en: 'Grid, flexbox, auto margins, absolute positioning, text and align-content: which method when.',
      },
      sources: [
        { title: 'Josh W. Comeau — How To Center a Div', url: 'https://www.joshwcomeau.com/css/center-a-div/' },
        { title: 'MDN — Center an element', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/How_to/Layout_cookbook/Center_an_element' },
      ],
      quiz: [
        {
          id: 'block-auto-vertical',
          kind: 'single',
          prompt: { ru: 'Почему `margin: auto` у обычного блока в блочном потоке не центрирует его по вертикали?', en: 'Why does `margin: auto` on a regular block in block flow not center it vertically?' },
          options: [
            { id: 'a', text: { ru: 'В блочном потоке вертикальные auto margin вычисляются в 0', en: 'In block flow vertical auto margins compute to 0' } },
            { id: 'b', text: { ru: 'Нужно задать `height`', en: 'A `height` must be set' } },
            { id: 'c', text: { ru: 'Auto margin работают только с `position: absolute`', en: 'Auto margins work only with `position: absolute`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В блочном потоке высота не распределяется между auto margin. Во flex и grid auto margin забирают свободное место по обеим осям, поэтому там `margin: auto` центрирует.',
            en: 'Block flow does not distribute height among auto margins. In flex and grid, auto margins absorb free space on both axes, so `margin: auto` centers there.',
          },
          difficulty: 2,
        },
        {
          id: 'translate-why',
          kind: 'single',
          prompt: { ru: 'Почему `top: 50%; left: 50%; transform: translate(-50%, -50%)` центрирует элемент любого размера?', en: 'Why does `top: 50%; left: 50%; transform: translate(-50%, -50%)` center an element of any size?' },
          options: [
            { id: 'a', text: { ru: '`top`/`left` в процентах — от containing block, а `translate` в процентах — от собственного размера', en: 'Percentage `top`/`left` refer to the containing block, while percentage `translate` refers to the element\'s own size' } },
            { id: 'b', text: { ru: '`translate` пересчитывает раскладку', en: '`translate` recalculates layout' } },
            { id: 'c', text: { ru: 'Оба процента считаются от viewport', en: 'Both percentages refer to the viewport' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Левый верхний угол ставится в центр контейнера, затем элемент сдвигается на половину своих размеров. Раскладку `transform` не трогает.',
            en: 'The top-left corner is placed at the container\'s center, then the element moves back by half its own size. `transform` does not touch layout.',
          },
          difficulty: 1,
        },
        {
          id: 'inset-margin',
          kind: 'single',
          prompt: { ru: 'Что нужно, чтобы `position: absolute; inset: 0; margin: auto` отцентрировало элемент, а не растянуло его?', en: 'What is needed for `position: absolute; inset: 0; margin: auto` to center the element instead of stretching it?' },
          options: [
            { id: 'a', text: { ru: 'Размер меньше containing block: `width`/`height` или `fit-content`', en: 'A size smaller than the containing block: `width`/`height` or `fit-content`' } },
            { id: 'b', text: '`z-index`' },
            { id: 'c', text: '`display: flex`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'С `inset: 0` и размером `auto` блок растягивается на всю область, и для auto margin не остаётся места.',
            en: 'With `inset: 0` and an `auto` size the box stretches over the whole area, leaving no space for auto margins.',
          },
          difficulty: 2,
        },
        {
          id: 'methods',
          kind: 'multiple',
          prompt: { ru: 'Какие способы центрируют единственного ребёнка по обеим осям?', en: 'Which methods center a single child on both axes?' },
          options: [
            { id: 'a', text: { ru: '`display: grid; place-items: center` у родителя', en: '`display: grid; place-items: center` on the parent' } },
            { id: 'b', text: { ru: '`display: flex` у родителя и `margin: auto` у ребёнка', en: '`display: flex` on the parent and `margin: auto` on the child' } },
            { id: 'c', text: { ru: '`text-align: center` у родителя', en: '`text-align: center` on the parent' } },
            { id: 'd', text: { ru: '`display: flex; justify-content: center; align-items: center`', en: '`display: flex; justify-content: center; align-items: center`' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: '`text-align` центрирует только строчное содержимое по горизонтали.',
            en: '`text-align` centers only inline content, and only horizontally.',
          },
          difficulty: 1,
        },
      ],
    },
    {
      id: 'font-metrics',
      title: { ru: 'Метрики шрифта и line-height', en: 'Font metrics and line-height' },
      summary: {
        ru: 'Em-квадрат, ascender и descender, content area, виртуальная область, half-leading и строчный блок.',
        en: 'The em square, ascender and descender, content area, virtual area, half-leading and the line box.',
      },
      sources: [
        { title: 'Vincent De Oliveira — Deep dive CSS: font metrics, line-height and vertical-align', url: 'https://iamvdo.me/en/blog/css-font-metrics-line-height-and-vertical-align' },
        { title: 'MDN — line-height', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/line-height' },
        { title: 'MDN — text-box-trim', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-box-trim' },
      ],
      quiz: [
        {
          id: 'content-area',
          kind: 'single',
          prompt: { ru: 'UPM 2048, ascender 1854, descender −434, `font-size: 64px`. Какая высота content area?', en: 'UPM 2048, ascender 1854, descender −434, `font-size: 64px`. What is the content area height?' },
          options: [
            { id: 'a', text: '71.5px' },
            { id: 'b', text: '64px' },
            { id: 'c', text: '44.4px' },
          ],
          correct: ['a'],
          explanation: {
            ru: '(1854 + 434) / 2048 × 64 = 2288 / 2048 × 64 = 71.5. 44.4 получится, если вычесть descender вместо сложения модулей.',
            en: '(1854 + 434) / 2048 × 64 = 2288 / 2048 × 64 = 71.5. 44.4 comes from subtracting the descender instead of adding magnitudes.',
          },
          difficulty: 2,
        },
        {
          id: 'half-leading',
          kind: 'single',
          prompt: { ru: 'Content area 50px, `line-height: 40px`. Чему равен half-leading?', en: 'Content area 50px, `line-height: 40px`. What is the half-leading?' },
          options: [
            { id: 'a', text: '−5px' },
            { id: 'b', text: '5px' },
            { id: 'c', text: '−10px' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Leading = 40 − 50 = −10, половина — −5px с каждой стороны: глифы выступают за виртуальную область.',
            en: 'Leading = 40 − 50 = −10, half of it is −5px on each side: glyphs overflow the virtual area.',
          },
          difficulty: 2,
        },
        {
          id: 'span-bg',
          kind: 'single',
          prompt: { ru: 'Почему фон `<span>` с `font-size: 20px` обычно выше 20px?', en: 'Why is the background of a `<span>` with `font-size: 20px` usually taller than 20px?' },
          options: [
            { id: 'a', text: { ru: 'Фон занимает content area, которая определяется ascender и descender и часто больше em-квадрата', en: 'The background covers the content area, defined by ascender and descender and often larger than the em square' } },
            { id: 'b', text: { ru: 'Браузер добавляет padding по умолчанию', en: 'The browser adds default padding' } },
            { id: 'c', text: { ru: 'Фон занимает высоту `line-height`', en: 'The background covers the `line-height` height' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Фон строчного блока рисуется по content area, а не по `line-height` (виртуальной области) и не по em-квадрату.',
            en: 'An inline box background is painted over the content area, not over `line-height` (the virtual area) and not over the em square.',
          },
          difficulty: 2,
        },
        {
          id: 'line-box',
          kind: 'multiple',
          prompt: { ru: 'Что может сделать строку выше заданного `line-height` абзаца?', en: 'What can make a line taller than the paragraph\'s `line-height`?' },
          options: [
            { id: 'a', text: { ru: 'Строчное изображение выше строки', en: 'An inline image taller than the line' } },
            { id: 'b', text: { ru: 'Фрагмент другим шрифтом с иными метриками', en: 'A fragment in another font with different metrics' } },
            { id: 'c', text: { ru: 'Фрагмент с `vertical-align: super`', en: 'A fragment with `vertical-align: super`' } },
            { id: 'd', text: { ru: '`letter-spacing` у фрагмента', en: '`letter-spacing` on a fragment' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Высота строчного блока охватывает все виртуальные области после выравнивания; сдвиг, крупный элемент или иные метрики расширяют её. `letter-spacing` меняет только ширину.',
            en: 'The line box spans all virtual areas after alignment; a shift, a large element or different metrics extend it. `letter-spacing` changes only width.',
          },
          difficulty: 3,
        },
      ],
      tasks: [
        {
          id: 'font-boxes',
          title: { ru: 'Content area и half-leading', en: 'Content area and half-leading' },
          description: {
            ru: "Напишите `fontBoxes({ fontSize, unitsPerEm, ascender, descender, lineGap = 0, lineHeight })`. `descender` отрицательный. `lineHeight` — число (множитель), строка `'NNpx'` или `'normal'`. Верните `{ contentArea, virtualArea, halfLeading }`:\n\n- `contentArea = (ascender + |descender|) / unitsPerEm × fontSize`;\n- `virtualArea` — `lineHeight × fontSize` для числа, пиксели для `'NNpx'`, `(ascender + |descender| + lineGap) / unitsPerEm × fontSize` для `'normal'`;\n- `halfLeading = (virtualArea − contentArea) / 2`.",
            en: "Write `fontBoxes({ fontSize, unitsPerEm, ascender, descender, lineGap = 0, lineHeight })`. `descender` is negative. `lineHeight` is a number (a factor), a `'NNpx'` string or `'normal'`. Return `{ contentArea, virtualArea, halfLeading }`:\n\n- `contentArea = (ascender + |descender|) / unitsPerEm × fontSize`;\n- `virtualArea` — `lineHeight × fontSize` for a number, the pixels for `'NNpx'`, `(ascender + |descender| + lineGap) / unitsPerEm × fontSize` for `'normal'`;\n- `halfLeading = (virtualArea − contentArea) / 2`.",
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function fontBoxes({ fontSize, unitsPerEm, ascender, descender, lineGap = 0, lineHeight }) {\n  return { contentArea: fontSize, virtualArea: fontSize, halfLeading: 0 };\n}\n',
          solution: `function fontBoxes({ fontSize, unitsPerEm, ascender, descender, lineGap = 0, lineHeight }) {
  const scale = fontSize / unitsPerEm;
  const contentArea = (ascender + Math.abs(descender)) * scale;
  let virtualArea;
  if (lineHeight === 'normal') virtualArea = (ascender + Math.abs(descender) + lineGap) * scale;
  else if (typeof lineHeight === 'string') virtualArea = parseFloat(lineHeight);
  else virtualArea = lineHeight * fontSize;
  return { contentArea, virtualArea, halfLeading: (virtualArea - contentArea) / 2 };
}
`,
          tests: `
const catamaran = { unitsPerEm: 1000, ascender: 1100, descender: -540, lineGap: 0 };

test('content area and a unitless line-height', () => {
  const r = fontBoxes({ ...catamaran, fontSize: 100, lineHeight: 1 });
  expect(r.contentArea).toBeCloseTo(164);
  expect(r.virtualArea).toBeCloseTo(100);
  expect(r.halfLeading).toBeCloseTo(-32);
});

test('pixel line-height', () => {
  const r = fontBoxes({ ...catamaran, fontSize: 20, lineHeight: '40px' });
  expect(r.contentArea).toBeCloseTo(32.8);
  expect(r.halfLeading).toBeCloseTo(3.6);
});

test('normal uses the font metrics with lineGap', () => {
  const r = fontBoxes({ unitsPerEm: 2048, ascender: 1854, descender: -434, lineGap: 67, fontSize: 64, lineHeight: 'normal' });
  expect(r.contentArea).toBeCloseTo(71.5);
  expect(r.virtualArea).toBeCloseTo(73.59, 1);
  expect(r.halfLeading).toBeCloseTo(1.05, 1);
});
`,
          hints: [
            { ru: 'Множитель `fontSize / unitsPerEm` переводит единицы шрифта в пиксели.', en: 'The factor `fontSize / unitsPerEm` converts font units to pixels.' },
          ],
        },
      ],
    },
    {
      id: 'vertical-align',
      title: { ru: 'vertical-align и строчная раскладка', en: 'vertical-align and inline layout' },
      summary: {
        ru: 'К чему применяется vertical-align, значения относительно родителя и строки, базовая линия inline-block и зазор под картинкой.',
        en: 'What vertical-align applies to, values relative to the parent and the line, the inline-block baseline and the gap under images.',
      },
      sources: [
        { title: 'MDN — vertical-align', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/vertical-align' },
        { title: 'Vincent De Oliveira — Deep dive CSS: font metrics, line-height and vertical-align', url: 'https://iamvdo.me/en/blog/css-font-metrics-line-height-and-vertical-align' },
      ],
      quiz: [
        {
          id: 'applies-to',
          kind: 'single',
          prompt: { ru: '`vertical-align: middle` у `<div>` внутри flex-контейнера ничего не меняет. Почему?', en: '`vertical-align: middle` on a `<div>` inside a flex container changes nothing. Why?' },
          options: [
            { id: 'a', text: { ru: 'Свойство действует только на строчные блоки и ячейки таблицы', en: 'The property applies only to inline-level boxes and table cells' } },
            { id: 'b', text: { ru: 'Нужно задать `line-height`', en: '`line-height` must be set' } },
            { id: 'c', text: { ru: 'Нужен `vertical-align: center`', en: '`vertical-align: center` is needed' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Flex-элементы выравниваются через `align-self`/`align-items`. Значения `center` у `vertical-align` не существует.',
            en: 'Flex items are aligned with `align-self`/`align-items`. `vertical-align` has no `center` value.',
          },
          difficulty: 1,
        },
        {
          id: 'image-gap',
          kind: 'multiple',
          prompt: { ru: 'Под строчным `<img>` в блоке есть зазор в несколько пикселей. Что его уберёт?', en: 'There is a gap of a few pixels under an inline `<img>` in a block. What removes it?' },
          options: [
            { id: 'a', text: '`img { display: block }`' },
            { id: 'b', text: '`img { vertical-align: bottom }`' },
            { id: 'c', text: '`img { vertical-align: middle }`' },
            { id: 'd', text: '`img { margin-bottom: 0 }`' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Зазор — место под базовой линией для выносных элементов. Блочный display или выравнивание не по базовой линии его убирают; margin у картинки и так 0.',
            en: 'The gap is space below the baseline reserved for descenders. A block display or non-baseline alignment removes it; the image margin is already 0.',
          },
          difficulty: 1,
        },
        {
          id: 'inline-block-baseline',
          kind: 'single',
          prompt: { ru: 'Где базовая линия у `inline-block` с несколькими строками текста и `overflow: visible`?', en: 'Where is the baseline of an `inline-block` with several lines of text and `overflow: visible`?' },
          options: [
            { id: 'a', text: { ru: 'На базовой линии его последней строки', en: 'At the baseline of its last line' } },
            { id: 'b', text: { ru: 'На базовой линии первой строки', en: 'At the baseline of its first line' } },
            { id: 'c', text: { ru: 'На нижнем крае margin', en: 'At the bottom margin edge' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Нижний край margin используется, только если строк нет или `overflow` не `visible`. Поэтому карточки `inline-block` с разным текстом «скачут».',
            en: 'The bottom margin edge is used only when there are no lines or `overflow` is not `visible`. That is why `inline-block` cards with different text "jump".',
          },
          difficulty: 2,
        },
        {
          id: 'middle-calc',
          kind: 'single',
          prompt: { ru: 'Иконка 20px с `vertical-align: middle`, x-height родителя 10px. Насколько выше базовой линии будет верх иконки?', en: 'A 20px icon with `vertical-align: middle`, parent x-height 10px. How far above the baseline is the icon\'s top?' },
          options: [
            { id: 'a', text: '15px' },
            { id: 'b', text: '10px' },
            { id: 'c', text: '20px' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Середина иконки на высоте x-height / 2 = 5px над базовой линией, верх — ещё на 10px выше: 15px.',
            en: 'The icon\'s midpoint is x-height / 2 = 5px above the baseline, and its top is another 10px higher: 15px.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'vertical-align-top',
          title: { ru: 'Позиция по vertical-align', en: 'Position by vertical-align' },
          description: {
            ru: "Напишите `verticalAlignTop(value, box, parent)`. Ось y направлена вниз от базовой линии родителя (отрицательное — выше). `box` — `{ height }` заменяемого элемента (его базовая линия — нижний край). `parent` — `{ xHeight, ascent, descent }` в пикселях (`ascent`, `descent` — положительные расстояния content area над и под базовой линией). `value` — `'baseline'`, `'middle'`, `'text-top'`, `'text-bottom'` или число пикселей (подъём базовой линии). Верните y верхнего края блока.",
            en: "Write `verticalAlignTop(value, box, parent)`. The y axis points down from the parent's baseline (negative = above). `box` is `{ height }` of a replaced element (its baseline is the bottom edge). `parent` is `{ xHeight, ascent, descent }` in pixels (`ascent`, `descent` are positive distances of the content area above and below the baseline). `value` is `'baseline'`, `'middle'`, `'text-top'`, `'text-bottom'` or a pixel number (raising the baseline). Return the y of the box's top edge.",
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function verticalAlignTop(value, box, parent) {\n  return -box.height;\n}\n',
          solution: `function verticalAlignTop(value, box, parent) {
  const h = box.height;
  if (typeof value === 'number') return -h - value;
  switch (value) {
    case 'baseline': return -h;
    case 'middle': return -parent.xHeight / 2 - h / 2;
    case 'text-top': return -parent.ascent;
    case 'text-bottom': return parent.descent - h;
    default: throw new Error('Unsupported value ' + value);
  }
}
`,
          tests: `
const parent = { xHeight: 8, ascent: 14, descent: 4 };

test('baseline puts the bottom on the baseline', () => {
  expect(verticalAlignTop('baseline', { height: 16 }, parent)).toBe(-16);
});

test('middle uses half the x-height', () => {
  expect(verticalAlignTop('middle', { height: 16 }, parent)).toBe(-12);
  expect(verticalAlignTop('middle', { height: 20 }, { ...parent, xHeight: 10 })).toBe(-15);
});

test('text-top and text-bottom use the content area', () => {
  expect(verticalAlignTop('text-top', { height: 16 }, parent)).toBe(-14);
  expect(verticalAlignTop('text-bottom', { height: 16 }, parent)).toBe(-12);
});

test('a length raises the baseline', () => {
  expect(verticalAlignTop(3, { height: 10 }, parent)).toBe(-13);
  expect(verticalAlignTop(-2, { height: 10 }, parent)).toBe(-8);
});
`,
          hints: [
            { ru: 'Переведите каждое значение в положение нижнего или среднего края и вычтите нужную часть высоты.', en: 'Translate each value into the position of the bottom or middle edge and subtract the right part of the height.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'icon-text',
      kind: 'single',
      prompt: { ru: 'Как надёжнее всего выровнять иконку по центру строки текста в кнопке?', en: 'What is the most reliable way to center an icon with a line of text in a button?' },
      options: [
        { id: 'a', text: { ru: '`display: inline-flex; align-items: center` у кнопки', en: '`display: inline-flex; align-items: center` on the button' } },
        { id: 'b', text: { ru: '`vertical-align: middle` у иконки', en: '`vertical-align: middle` on the icon' } },
        { id: 'c', text: { ru: '`line-height` равный высоте иконки', en: '`line-height` equal to the icon height' } },
      ],
      correct: ['a'],
      explanation: {
        ru: '`align-items: center` центрирует блоки по их размерам. `middle` опирается на x-height и рядом с прописными выглядит низко; подбор `line-height` ломается при смене шрифта.',
        en: '`align-items: center` centers boxes by their sizes. `middle` relies on x-height and looks low next to capitals; tuning `line-height` breaks when the font changes.',
      },
      difficulty: 2,
    },
    {
      id: 'axes-mapping',
      kind: 'multiple',
      prompt: { ru: 'Что верно в горизонтальном режиме письма?', en: 'What is true in a horizontal writing mode?' },
      options: [
        { id: 'a', text: { ru: 'В grid `justify-items` выравнивает по горизонтали', en: 'In grid `justify-items` aligns horizontally' } },
        { id: 'b', text: { ru: 'Во flex с `flex-direction: column` `justify-content` выравнивает по вертикали', en: 'In flex with `flex-direction: column` `justify-content` aligns vertically' } },
        { id: 'c', text: { ru: '`align-content: center` у блочного контейнера центрирует содержимое по вертикали', en: '`align-content: center` on a block container centers its content vertically' } },
        { id: 'd', text: { ru: '`vertical-align` выравнивает grid-элементы по вертикали', en: '`vertical-align` aligns grid items vertically' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'В grid inline-ось горизонтальна; во flex `justify-*` идёт по главной оси, которая в column вертикальна. `vertical-align` на grid-элементы не действует.',
        en: 'In grid the inline axis is horizontal; in flex `justify-*` follows the main axis, vertical in column. `vertical-align` has no effect on grid items.',
      },
      difficulty: 2,
    },
    {
      id: 'single-line-center',
      kind: 'single',
      prompt: { ru: 'Почему центрирование текста через `line-height: 48px` в кнопке высотой 48px хрупкое?', en: 'Why is centering text with `line-height: 48px` in a 48px button fragile?' },
      options: [
        { id: 'a', text: { ru: 'При переносе на две строки высота удваивается, а положение глифов зависит от метрик шрифта', en: 'If the text wraps, the height doubles, and glyph position depends on font metrics' } },
        { id: 'b', text: { ru: '`line-height` не поддерживает пиксели', en: '`line-height` does not support pixels' } },
        { id: 'c', text: { ru: 'Это блокирует композитинг', en: 'It blocks compositing' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Half-leading центрирует content area, но ascender и descender шрифта несимметричны, а перенос строки ломает расчёт высоты.',
        en: 'Half-leading centers the content area, but the font\'s ascender and descender are asymmetric, and wrapping breaks the height calculation.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'centering-css',
      title: { ru: 'Три способа центрирования', en: 'Three ways to center' },
      description: {
        ru: 'Напишите CSS:\n\n1. `.grid-center` — центрирует детей по обеим осям через grid: `display: grid` и `place-items: center` (или `align-items: center` + `justify-items: center`, или `place-content: center`).\n2. `.flex-center` — то же через flexbox: `display: flex`, `justify-content: center`, `align-items: center`.\n3. `.overlay` — абсолютно позиционированный блок по центру ближайшего позиционированного предка: `position: absolute` и либо `inset: 0` + `margin: auto`, либо `top: 50%`, `left: 50%` и `transform: translate(-50%, -50%)`.',
        en: 'Write CSS:\n\n1. `.grid-center` — centers its children on both axes with grid: `display: grid` and `place-items: center` (or `align-items: center` + `justify-items: center`, or `place-content: center`).\n2. `.flex-center` — the same with flexbox: `display: flex`, `justify-content: center`, `align-items: center`.\n3. `.overlay` — an absolutely positioned box centered in its nearest positioned ancestor: `position: absolute` and either `inset: 0` + `margin: auto`, or `top: 50%`, `left: 50%` and `transform: translate(-50%, -50%)`.',
      },
      difficulty: 1,
      language: 'text',
      syntax: 'css',
      starter: '.grid-center {\n}\n\n.flex-center {\n}\n\n.overlay {\n}\n',
      solution: '.grid-center {\n  display: grid;\n  place-items: center;\n}\n\n.flex-center {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n}\n\n.overlay {\n  position: absolute;\n  inset: 0;\n  margin: auto;\n  width: fit-content;\n  height: fit-content;\n}\n',
      tests: `
const css = source.replace(/\\/\\*[\\s\\S]*?\\*\\//g, '');
const rule = (selector) => {
  const match = new RegExp(selector.replace('.', '\\\\.') + '\\\\s*\\\\{([^}]*)\\\\}').exec(css);
  return match ? match[1] : '';
};
const has = (body, decl) => new RegExp(decl).test(body);

test('grid centering', () => {
  const body = rule('.grid-center');
  expect(has(body, 'display\\\\s*:\\\\s*grid')).toBe(true);
  const placeItems = has(body, 'place-items\\\\s*:\\\\s*center');
  const placeContent = has(body, 'place-content\\\\s*:\\\\s*center');
  const pair = has(body, 'align-items\\\\s*:\\\\s*center') && has(body, 'justify-items\\\\s*:\\\\s*center');
  expect(placeItems || placeContent || pair).toBe(true);
});

test('flex centering', () => {
  const body = rule('.flex-center');
  expect(has(body, 'display\\\\s*:\\\\s*flex')).toBe(true);
  expect(has(body, 'justify-content\\\\s*:\\\\s*center')).toBe(true);
  expect(has(body, 'align-items\\\\s*:\\\\s*center')).toBe(true);
});

test('absolute centering', () => {
  const body = rule('.overlay');
  expect(has(body, 'position\\\\s*:\\\\s*absolute')).toBe(true);
  const insetWay = has(body, 'inset\\\\s*:\\\\s*0') && has(body, 'margin\\\\s*:\\\\s*auto');
  const translateWay =
    has(body, 'top\\\\s*:\\\\s*50%') &&
    has(body, 'left\\\\s*:\\\\s*50%') &&
    has(body, 'translate\\\\(\\\\s*-50%\\\\s*,\\\\s*-50%\\\\s*\\\\)');
  expect(insetWay || translateWay).toBe(true);
});
`,
      hints: [
        { ru: 'Для `.overlay` с `inset: 0` задайте размер (`fit-content` или фиксированный), иначе блок растянется.', en: 'For `.overlay` with `inset: 0` set a size (`fit-content` or fixed), otherwise the box stretches.' },
      ],
    },
  ],
};
