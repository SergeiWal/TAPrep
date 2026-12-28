import type { SectionDef } from '../../../types';

export const layout: SectionDef = {
  id: 'layout',
  title: { ru: 'Flexbox и Grid', en: 'Flexbox and Grid' },
  summary: {
    ru: 'Оси и свойства flexbox, алгоритм распределения пространства, grid-треки, размещение и subgrid.',
    en: 'Flexbox axes and properties, the space distribution algorithm, grid tracks, placement and subgrid.',
  },
  articles: [
    {
      id: 'flexbox',
      title: { ru: 'Flexbox', en: 'Flexbox' },
      summary: {
        ru: 'Главная и поперечная оси, свойства контейнера и элементов, auto margin, ловушка min-width: auto.',
        en: 'Main and cross axes, container and item properties, auto margins, the min-width: auto trap.',
      },
      sources: [
        { title: 'MDN — Basic concepts of flexbox', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Flexible_box_layout/Basic_concepts' },
        { title: 'CSS Flexible Box Layout Level 1', url: 'https://www.w3.org/TR/css-flexbox-1/' },
      ],
      quiz: [
        {
          id: 'flex-shorthand',
          kind: 'single',
          prompt: { ru: 'Во что разворачивается `flex: 1`?', en: 'What does `flex: 1` expand to?' },
          options: [
            { id: 'a', text: '`1 1 0%`' },
            { id: 'b', text: '`1 1 auto`' },
            { id: 'c', text: '`1 0 auto`' },
            { id: 'd', text: '`0 1 auto`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Одно число задаёт grow, shrink остаётся 1, а basis становится `0%`. `1 1 auto` — это `flex: auto`, `0 1 auto` — начальное значение.',
            en: 'A single number sets grow, shrink stays 1 and basis becomes `0%`. `1 1 auto` is `flex: auto`, `0 1 auto` is the initial value.',
          },
          difficulty: 1,
        },
        {
          id: 'push-end',
          kind: 'single',
          prompt: { ru: 'Как прижать кнопку «Выйти» к правому краю flex-панели, оставив остальные пункты слева?', en: 'How do you push a "Log out" button to the right edge of a flex bar, keeping other items on the left?' },
          options: [
            { id: 'a', text: '`margin-inline-start: auto`' },
            { id: 'b', text: '`justify-content: flex-end`' },
            { id: 'c', text: '`align-self: flex-end`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Auto margin забирает всё свободное место перед элементом. `justify-content: flex-end` сдвинет все элементы, а `align-self` работает по поперечной оси.',
            en: 'An auto margin absorbs all free space before the item. `justify-content: flex-end` moves all items, and `align-self` works on the cross axis.',
          },
          difficulty: 1,
        },
        {
          id: 'overflow-url',
          kind: 'single',
          prompt: { ru: 'Flex-элемент с длинным URL не сжимается и переполняет строку, хотя у него `flex: 1`. Что поможет?', en: 'A flex item with a long URL does not shrink and overflows the row even with `flex: 1`. What helps?' },
          options: [
            { id: 'a', text: { ru: '`min-width: 0` у элемента (и перенос длинных слов)', en: '`min-width: 0` on the item (plus wrapping long words)' } },
            { id: 'b', text: { ru: '`flex-shrink: 10`', en: '`flex-shrink: 10`' } },
            { id: 'c', text: { ru: '`flex-wrap: wrap` у контейнера', en: '`flex-wrap: wrap` on the container' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Неявный `min-width: auto` равен min-content, и никакой `flex-shrink` не опустит элемент ниже этого минимума. Перенос строк элемент не сузит.',
            en: 'The implicit `min-width: auto` equals min-content, and no `flex-shrink` can go below that minimum. Wrapping lines does not narrow the item.',
          },
          difficulty: 2,
        },
        {
          id: 'align-props',
          kind: 'multiple',
          prompt: { ru: 'Что верно про выравнивание во flexbox?', en: 'What is true about alignment in flexbox?' },
          options: [
            { id: 'a', text: { ru: '`justify-content` распределяет свободное место по главной оси', en: '`justify-content` distributes free space on the main axis' } },
            { id: 'b', text: { ru: '`align-items` выравнивает элементы по поперечной оси внутри строки', en: '`align-items` aligns items on the cross axis within a line' } },
            { id: 'c', text: { ru: '`align-content` действует только при нескольких строках', en: '`align-content` only has an effect with multiple lines' } },
            { id: 'd', text: { ru: '`justify-items` выравнивает flex-элементы по главной оси', en: '`justify-items` aligns flex items on the main axis' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Во flexbox `justify-items` и `justify-self` игнорируются: по главной оси пространство распределяет `justify-content` или auto margin.',
            en: 'In flexbox `justify-items` and `justify-self` are ignored: on the main axis space is distributed by `justify-content` or auto margins.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'flex-sizing',
      title: { ru: 'flex-grow, flex-shrink и flex-basis', en: 'flex-grow, flex-shrink and flex-basis' },
      summary: {
        ru: 'Как браузер вычисляет размеры flex-элементов: базовый размер, свободное место, рост, сжатие с весом и заморозка.',
        en: 'How the browser computes flex item sizes: base size, free space, growing, weighted shrinking and freezing.',
      },
      sources: [
        { title: 'CSS Flexbox — Resolving Flexible Lengths', url: 'https://www.w3.org/TR/css-flexbox-1/#resolve-flexible-lengths' },
        { title: 'MDN — Controlling ratios of flex items', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Flexible_box_layout/Controlling_flex_item_ratios' },
      ],
      quiz: [
        {
          id: 'grow-split',
          kind: 'single',
          prompt: { ru: 'Контейнер 600px, два элемента `flex: 1 1 100px` и `flex: 3 1 100px`. Их ширины?', en: 'A 600px container, two items `flex: 1 1 100px` and `flex: 3 1 100px`. Their widths?' },
          options: [
            { id: 'a', text: '200px / 400px' },
            { id: 'b', text: '150px / 450px' },
            { id: 'c', text: '100px / 500px' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Свободно 600 − 200 = 400, делится 1 : 3 → +100 и +300. 150/450 получилось бы, если делить весь контейнер, а не свободное место.',
            en: 'Free space 600 − 200 = 400 is split 1 : 3 → +100 and +300. 150/450 would come from splitting the whole container instead of free space.',
          },
          difficulty: 2,
        },
        {
          id: 'shrink-weight',
          kind: 'single',
          prompt: { ru: 'Контейнер 500px, элементы `flex: 0 1 400px` и `flex: 0 1 200px`. Сколько потеряет первый?', en: 'A 500px container, items `flex: 0 1 400px` and `flex: 0 1 200px`. How much does the first lose?' },
          options: [
            { id: 'a', text: '≈66.67px' },
            { id: 'b', text: '50px' },
            { id: 'c', text: '100px' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Переполнение 100px делится по `shrink × basis`: 400 : 200, то есть 2/3 и 1/3. Поровну (50/50) делилось бы, если бы вес не учитывал базу.',
            en: 'The 100px overflow is split by `shrink × basis`: 400 : 200, i.e. 2/3 and 1/3. An even 50/50 would ignore the basis weighting.',
          },
          difficulty: 2,
        },
        {
          id: 'grow-fraction',
          kind: 'single',
          prompt: { ru: 'В строке один элемент `flex: 0.5 1 100px` в контейнере 500px. Его ширина?', en: 'A line has one item `flex: 0.5 1 100px` in a 500px container. Its width?' },
          options: [
            { id: 'a', text: '300px' },
            { id: 'b', text: '500px' },
            { id: 'c', text: '150px' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Сумма grow меньше 1, поэтому распределяется только её доля свободного места: 100 + 400 × 0.5 = 300.',
            en: 'The sum of grow factors is below 1, so only that fraction of free space is distributed: 100 + 400 × 0.5 = 300.',
          },
          difficulty: 3,
        },
        {
          id: 'equal-vs-content',
          kind: 'multiple',
          prompt: { ru: 'Что верно про `flex: 1` и `flex: auto`?', en: 'What is true about `flex: 1` and `flex: auto`?' },
          options: [
            { id: 'a', text: { ru: '`flex: 1` даёт равные доли, если min-content позволяет', en: '`flex: 1` gives equal shares as long as min-content allows' } },
            { id: 'b', text: { ru: '`flex: auto` делит свободное место поверх размеров содержимого', en: '`flex: auto` shares free space on top of content sizes' } },
            { id: 'c', text: { ru: 'Оба запрещают сжатие', en: 'Both forbid shrinking' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'У обоих `flex-shrink: 1`. Разница в basis: `0%` против `auto`.',
            en: 'Both have `flex-shrink: 1`. The difference is the basis: `0%` versus `auto`.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'flex-distribute',
          title: { ru: 'Алгоритм гибких размеров', en: 'Flexible lengths algorithm' },
          description: {
            ru: "Напишите `distributeFlexSpace(containerSize, items, gap = 0)`. Элемент: `{ basis, grow = 0, shrink = 1, min = 0, max = Infinity }`. Верните массив итоговых размеров.\n\n1. Гипотетический размер = `basis`, ограниченный `[min, max]`. Если сумма гипотетических + `gap × (n − 1)` меньше контейнера — режим роста, иначе сжатия.\n2. Сразу заморозьте на гипотетическом размере элементы с нулевым коэффициентом (grow в росте, shrink в сжатии), а также в росте — с `basis` больше гипотетического, в сжатии — с `basis` меньше гипотетического.\n3. Начальное свободное место = контейнер − промежутки − (замороженные: их размер, остальные: `basis`).\n4. Цикл, пока есть незамороженные: свободное место считается так же; в росте, если сумма grow незамороженных < 1 и `начальное × сумма` меньше свободного по модулю, используйте `начальное × сумма`. Рост: `basis + free × grow / Σgrow`. Сжатие: `basis − |free| × (shrink × basis) / Σ(shrink × basis)`. Ограничьте по `[min, max]`; суммарное нарушение = Σ(ограниченный − исходный). 0 — заморозить всех; > 0 — заморозить нарушивших min; < 0 — нарушивших max.",
            en: "Write `distributeFlexSpace(containerSize, items, gap = 0)`. An item is `{ basis, grow = 0, shrink = 1, min = 0, max = Infinity }`. Return the array of final sizes.\n\n1. Hypothetical size = `basis` clamped to `[min, max]`. If the sum of hypothetical sizes + `gap × (n − 1)` is less than the container, grow; otherwise shrink.\n2. Freeze at the hypothetical size right away the items with a zero factor (grow when growing, shrink when shrinking), and when growing those with `basis` above the hypothetical size, when shrinking those with `basis` below it.\n3. Initial free space = container − gaps − (frozen: their size, others: `basis`).\n4. Loop while some items are unfrozen: compute free space the same way; when growing, if the sum of unfrozen grow factors < 1 and `initial × sum` is smaller in magnitude than free space, use `initial × sum`. Grow: `basis + free × grow / Σgrow`. Shrink: `basis − |free| × (shrink × basis) / Σ(shrink × basis)`. Clamp to `[min, max]`; total violation = Σ(clamped − unclamped). 0 — freeze all; > 0 — freeze the min violators; < 0 — freeze the max violators.",
          },
          difficulty: 3,
          language: 'javascript',
          starter: 'function distributeFlexSpace(containerSize, items, gap = 0) {\n  const free = containerSize - items.reduce((s, i) => s + i.basis, 0);\n  const n = items.length;\n  return items.map((item) => item.basis + free / n);\n}\n',
          solution: `function distributeFlexSpace(containerSize, items, gap = 0) {
  const list = items.map((item) => ({
    basis: item.basis,
    grow: item.grow ?? 0,
    shrink: item.shrink ?? 1,
    min: item.min ?? 0,
    max: item.max ?? Infinity,
  }));
  const clamp = (v, it) => Math.max(it.min, Math.min(it.max, v));
  const gaps = gap * Math.max(0, list.length - 1);
  const hypothetical = list.map((it) => clamp(it.basis, it));
  const growing = hypothetical.reduce((s, v) => s + v, 0) + gaps < containerSize;
  const target = [...hypothetical];
  const frozen = list.map((it, i) => {
    const factor = growing ? it.grow : it.shrink;
    if (factor === 0) return true;
    return growing ? it.basis > hypothetical[i] : it.basis < hypothetical[i];
  });
  const freeSpace = () =>
    containerSize - gaps - list.reduce((s, it, i) => s + (frozen[i] ? target[i] : it.basis), 0);
  const initialFree = freeSpace();
  while (frozen.some((f) => !f)) {
    let free = freeSpace();
    const open = list.map((_, i) => i).filter((i) => !frozen[i]);
    if (growing) {
      const sum = open.reduce((s, i) => s + list[i].grow, 0);
      if (sum < 1 && Math.abs(initialFree * sum) < Math.abs(free)) free = initialFree * sum;
      open.forEach((i) => {
        target[i] = list[i].basis + (sum > 0 ? (free * list[i].grow) / sum : 0);
      });
    } else {
      const sum = open.reduce((s, i) => s + list[i].shrink * list[i].basis, 0);
      open.forEach((i) => {
        const scaled = list[i].shrink * list[i].basis;
        target[i] = list[i].basis - (sum > 0 ? (Math.abs(free) * scaled) / sum : 0);
      });
    }
    let violation = 0;
    const kinds = {};
    open.forEach((i) => {
      const clamped = clamp(target[i], list[i]);
      if (clamped > target[i]) kinds[i] = 'min';
      if (clamped < target[i]) kinds[i] = 'max';
      violation += clamped - target[i];
      target[i] = clamped;
    });
    open.forEach((i) => {
      if (violation === 0) frozen[i] = true;
      else if (violation > 0 && kinds[i] === 'min') frozen[i] = true;
      else if (violation < 0 && kinds[i] === 'max') frozen[i] = true;
    });
  }
  return target;
}
`,
          tests: `
const close = (actual, expected) => {
  expect(actual).toHaveLength(expected.length);
  actual.forEach((v, i) => expect(v).toBeCloseTo(expected[i], 2));
};

test('grow by ratio of free space', () => {
  close(distributeFlexSpace(500, [{ basis: 100, grow: 1 }, { basis: 100, grow: 2 }]), [200, 300]);
});

test('shrink weighted by basis', () => {
  close(distributeFlexSpace(500, [{ basis: 400 }, { basis: 200 }]), [333.33, 166.67]);
});

test('flex-shrink: 0 keeps the size', () => {
  close(distributeFlexSpace(300, [{ basis: 200, shrink: 0 }, { basis: 200 }]), [200, 100]);
});

test('min violation freezes and redistributes', () => {
  close(distributeFlexSpace(300, [{ basis: 200, min: 180 }, { basis: 200 }]), [180, 120]);
});

test('max violation freezes and redistributes', () => {
  close(distributeFlexSpace(600, [{ basis: 100, grow: 1, max: 150 }, { basis: 100, grow: 1 }]), [150, 450]);
});

test('grow factors summing below 1', () => {
  close(distributeFlexSpace(500, [{ basis: 100, grow: 0.5 }]), [300]);
  close(distributeFlexSpace(600, [{ basis: 100, grow: 0.5 }, { basis: 100 }]), [300, 100]);
});

test('gaps reduce free space', () => {
  close(distributeFlexSpace(520, [{ basis: 0, grow: 1 }, { basis: 0, grow: 1 }, { basis: 0, grow: 2 }], 10), [125, 125, 250]);
});
`,
          hints: [
            { ru: 'Держите массивы `target` и `frozen`; каждая итерация распределяет место только между незамороженными.', en: 'Keep `target` and `frozen` arrays; each iteration distributes space only among unfrozen items.' },
          ],
        },
      ],
    },
    {
      id: 'grid',
      title: { ru: 'Grid', en: 'Grid' },
      summary: {
        ru: 'Треки, линии и области, как работает fr и ловушка minmax(auto, 1fr), размещение и именованные области.',
        en: 'Tracks, lines and areas, how fr works and the minmax(auto, 1fr) trap, placement and named areas.',
      },
      sources: [
        { title: 'MDN — Basic concepts of grid layout', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Basic_concepts' },
        { title: 'MDN — Grid template areas', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Grid_template_areas' },
        { title: 'CSS Grid Layout Level 2', url: 'https://www.w3.org/TR/css-grid-2/' },
      ],
      quiz: [
        {
          id: 'fr-compute',
          kind: 'single',
          prompt: { ru: 'Контейнер 1000px, `grid-template-columns: 200px 1fr 1fr`, `gap: 20px`. Ширина колонки `1fr`?', en: 'A 1000px container, `grid-template-columns: 200px 1fr 1fr`, `gap: 20px`. The width of a `1fr` column?' },
          options: [
            { id: 'a', text: '380px' },
            { id: 'b', text: '400px' },
            { id: 'c', text: '333.33px' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Свободно 1000 − 200 − 2 × 20 = 760, делим на 2 fr → 380. 400 — если забыть про промежутки.',
            en: 'Free space is 1000 − 200 − 2 × 20 = 760, divided by 2 fr → 380. 400 comes from forgetting the gaps.',
          },
          difficulty: 1,
        },
        {
          id: 'fr-unequal',
          kind: 'single',
          prompt: { ru: 'В `repeat(3, 1fr)` одна колонка шире других из-за длинного слова. Как сделать колонки строго равными?', en: 'In `repeat(3, 1fr)` one column is wider because of a long word. How do you make columns strictly equal?' },
          options: [
            { id: 'a', text: '`repeat(3, minmax(0, 1fr))`' },
            { id: 'b', text: '`repeat(3, auto)`' },
            { id: 'c', text: '`repeat(3, max-content)`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`1fr` — это `minmax(auto, 1fr)`, и минимум равен min-content. `minmax(0, 1fr)` убирает этот минимум.',
            en: '`1fr` is `minmax(auto, 1fr)`, and that minimum is min-content. `minmax(0, 1fr)` removes the minimum.',
          },
          difficulty: 2,
        },
        {
          id: 'full-width',
          kind: 'single',
          prompt: { ru: 'Что делает `grid-column: 1 / -1`?', en: 'What does `grid-column: 1 / -1` do?' },
          options: [
            { id: 'a', text: { ru: 'Растягивает элемент от первой до последней линии явной сетки', en: 'Stretches the item from the first to the last line of the explicit grid' } },
            { id: 'b', text: { ru: 'Ставит элемент в последнюю колонку', en: 'Places the item in the last column' } },
            { id: 'c', text: { ru: 'Убирает элемент из сетки', en: 'Removes the item from the grid' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Отрицательные номера линий считаются с конца явной сетки; −1 — последняя линия.',
            en: 'Negative line numbers count from the end of the explicit grid; −1 is the last line.',
          },
          difficulty: 1,
        },
        {
          id: 'areas-rules',
          kind: 'multiple',
          prompt: { ru: 'Какие правила действуют для `grid-template-areas`?', en: 'Which rules apply to `grid-template-areas`?' },
          options: [
            { id: 'a', text: { ru: 'Каждая область должна быть прямоугольником', en: 'Each area must be a rectangle' } },
            { id: 'b', text: { ru: 'Во всех строках одинаковое число ячеек', en: 'All rows have the same number of cells' } },
            { id: 'c', text: { ru: '`.` обозначает пустую ячейку', en: '`.` marks an empty cell' } },
            { id: 'd', text: { ru: 'Область может иметь форму буквы L', en: 'An area may be L-shaped' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Непрямоугольная область делает всё объявление недопустимым.',
            en: 'A non-rectangular area makes the whole declaration invalid.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'fr-tracks',
          title: { ru: 'Размеры треков с fr', en: 'Track sizes with fr' },
          description: {
            ru: "Напишите `resolveTracks(containerSize, tracks, gap = 0)`. `tracks` — массив строк `'120px'`, `'25%'` (от контейнера) или `'2fr'`. Фиксированные и процентные треки получают свой размер; свободное место = контейнер − их сумма − `gap × (n − 1)` (не меньше 0). Размер `1fr` = свободное / `max(Σfr, 1)`. Верните массив размеров.",
            en: "Write `resolveTracks(containerSize, tracks, gap = 0)`. `tracks` is an array of strings `'120px'`, `'25%'` (of the container) or `'2fr'`. Fixed and percentage tracks get their size; free space = container − their sum − `gap × (n − 1)` (not below 0). The size of `1fr` = free / `max(Σfr, 1)`. Return the array of sizes.",
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function resolveTracks(containerSize, tracks, gap = 0) {\n  return tracks.map(() => containerSize / tracks.length);\n}\n',
          solution: `function resolveTracks(containerSize, tracks, gap = 0) {
  const parsed = tracks.map((track) => {
    const n = parseFloat(track);
    if (track.endsWith('fr')) return { fr: n };
    if (track.endsWith('%')) return { size: (n / 100) * containerSize };
    return { size: n };
  });
  const fixed = parsed.reduce((s, t) => s + (t.size ?? 0), 0);
  const totalFr = parsed.reduce((s, t) => s + (t.fr ?? 0), 0);
  const free = Math.max(0, containerSize - fixed - gap * Math.max(0, tracks.length - 1));
  const frSize = free / Math.max(totalFr, 1);
  return parsed.map((t) => (t.fr !== undefined ? t.fr * frSize : t.size));
}
`,
          tests: `
const close = (actual, expected) => actual.forEach((v, i) => expect(v).toBeCloseTo(expected[i], 2));

test('fixed and fr tracks with gaps', () => {
  close(resolveTracks(1000, ['200px', '1fr', '2fr'], 20), [200, 253.33, 506.67]);
});

test('percentages refer to the container', () => {
  close(resolveTracks(800, ['25%', '1fr'], 0), [200, 600]);
});

test('fr sum below 1 leaves space unused', () => {
  close(resolveTracks(1000, ['0.5fr'], 0), [500]);
  close(resolveTracks(1000, ['100px', '0.25fr', '0.25fr'], 0), [100, 225, 225]);
});

test('no negative free space', () => {
  close(resolveTracks(300, ['200px', '200px', '1fr'], 10), [200, 200, 0]);
});
`,
          hints: [
            { ru: 'Разберите треки в объекты `{ size }` или `{ fr }`, затем одной формулой найдите размер `1fr`.', en: 'Parse tracks into `{ size }` or `{ fr }` objects, then compute the size of `1fr` with one formula.' },
          ],
        },
      ],
    },
    {
      id: 'grid-placement',
      title: { ru: 'Размещение в grid, auto-fill и subgrid', en: 'Grid placement, auto-fill and subgrid' },
      summary: {
        ru: 'Неявная сетка, auto-flow и dense, auto-fill против auto-fit, subgrid и наложение элементов.',
        en: 'The implicit grid, auto-flow and dense, auto-fill versus auto-fit, subgrid and overlapping items.',
      },
      sources: [
        { title: 'MDN — Auto-placement in grid layout', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Auto-placement' },
        { title: 'MDN — repeat()', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/repeat' },
        { title: 'MDN — Subgrid', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Subgrid' },
      ],
      quiz: [
        {
          id: 'auto-fill-count',
          kind: 'single',
          prompt: { ru: 'Сколько колонок создаст `repeat(auto-fill, minmax(200px, 1fr))` в контейнере 1000px с `gap: 16px`?', en: 'How many columns does `repeat(auto-fill, minmax(200px, 1fr))` create in a 1000px container with `gap: 16px`?' },
          options: [
            { id: 'a', text: '4' },
            { id: 'b', text: '5' },
            { id: 'c', text: '3' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'n = floor((1000 + 16) / (200 + 16)) = 4: пять колонок заняли бы 5 × 200 + 4 × 16 = 1064px. Ответ 5 получается без учёта промежутков.',
            en: 'n = floor((1000 + 16) / (200 + 16)) = 4: five columns would need 5 × 200 + 4 × 16 = 1064px. Five comes from ignoring the gaps.',
          },
          difficulty: 2,
        },
        {
          id: 'fill-vs-fit',
          kind: 'single',
          prompt: { ru: 'Чем `auto-fit` отличается от `auto-fill`, когда элементов меньше, чем помещается колонок?', en: 'How does `auto-fit` differ from `auto-fill` when there are fewer items than columns that fit?' },
          options: [
            { id: 'a', text: { ru: 'Пустые треки схлопываются, и элементы растягиваются на всю строку', en: 'Empty tracks collapse and the items stretch across the row' } },
            { id: 'b', text: { ru: 'Ничем', en: 'No difference' } },
            { id: 'c', text: { ru: '`auto-fit` создаёт больше колонок', en: '`auto-fit` creates more columns' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`auto-fill` сохраняет пустые треки, занимающие место; `auto-fit` их схлопывает. При достаточном числе элементов разницы нет.',
            en: '`auto-fill` keeps empty tracks that occupy space; `auto-fit` collapses them. With enough items there is no difference.',
          },
          difficulty: 1,
        },
        {
          id: 'subgrid',
          kind: 'single',
          prompt: { ru: 'Какую задачу решает `grid-template-rows: subgrid` у карточек в сетке?', en: 'What problem does `grid-template-rows: subgrid` on cards in a grid solve?' },
          options: [
            { id: 'a', text: { ru: 'Выравнивает внутренние строки разных карточек (заголовки, кнопки) по общим трекам', en: 'Aligns the inner rows of different cards (titles, buttons) to shared tracks' } },
            { id: 'b', text: { ru: 'Делает карточки одинаковой ширины', en: 'Makes cards the same width' } },
            { id: 'c', text: { ru: 'Включает masonry', en: 'Enables masonry' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Вложенная сетка с subgrid использует треки родителя, поэтому строки «заголовок» у всех карточек одного ряда равны по высоте.',
            en: 'A nested subgrid uses the parent\'s tracks, so the "title" rows of all cards in a row get the same height.',
          },
          difficulty: 2,
        },
        {
          id: 'dense',
          kind: 'multiple',
          prompt: { ru: 'Что верно про `grid-auto-flow: dense`?', en: 'What is true about `grid-auto-flow: dense`?' },
          options: [
            { id: 'a', text: { ru: 'Поздние элементы могут заполнять дыры перед более ранними', en: 'Later items may fill holes before earlier ones' } },
            { id: 'b', text: { ru: 'Визуальный порядок может расходиться с порядком DOM и фокуса', en: 'Visual order may diverge from DOM and focus order' } },
            { id: 'c', text: { ru: 'Меняет порядок элементов в DOM', en: 'It changes the order of elements in the DOM' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'CSS не трогает DOM: меняется только расположение, поэтому порядок табуляции и чтения остаётся прежним и может запутать пользователя.',
            en: 'CSS does not touch the DOM: only placement changes, so tab and reading order stay the same and may confuse users.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'auto-repeat',
          title: { ru: 'auto-fill и auto-fit', en: 'auto-fill and auto-fit' },
          description: {
            ru: "Напишите `repeatTracks({ containerWidth, min, gap, itemCount, mode })` для `repeat(mode, minmax(min, 1fr))`, где `mode` — `'auto-fill'` или `'auto-fit'`. Число треков `count = max(1, floor((containerWidth + gap) / (min + gap)))`. Для `auto-fit` пустые треки схлопываются: занятых треков `min(count, itemCount)`, и место делится только между ними (промежутки вокруг схлопнутых треков тоже исчезают). Верните `{ count, trackSize }`, где `count` — число треков ненулевой ширины, `trackSize` — ширина каждого.",
            en: "Write `repeatTracks({ containerWidth, min, gap, itemCount, mode })` for `repeat(mode, minmax(min, 1fr))`, where `mode` is `'auto-fill'` or `'auto-fit'`. The number of tracks is `count = max(1, floor((containerWidth + gap) / (min + gap)))`. For `auto-fit` empty tracks collapse: `min(count, itemCount)` tracks are used and space is shared only among them (gaps around collapsed tracks disappear too). Return `{ count, trackSize }` where `count` is the number of non-zero tracks and `trackSize` the width of each.",
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function repeatTracks({ containerWidth, min, gap, itemCount, mode }) {\n  const count = Math.floor(containerWidth / min);\n  return { count, trackSize: containerWidth / count };\n}\n',
          solution: `function repeatTracks({ containerWidth, min, gap, itemCount, mode }) {
  let count = Math.max(1, Math.floor((containerWidth + gap) / (min + gap)));
  if (mode === 'auto-fit') count = Math.max(1, Math.min(count, itemCount));
  const trackSize = (containerWidth - gap * (count - 1)) / count;
  return { count, trackSize };
}
`,
          tests: `
test('auto-fill counts gaps', () => {
  const r = repeatTracks({ containerWidth: 1000, min: 200, gap: 16, itemCount: 10, mode: 'auto-fill' });
  expect(r.count).toBe(4);
  expect(r.trackSize).toBeCloseTo(238);
});

test('auto-fill keeps empty tracks', () => {
  const r = repeatTracks({ containerWidth: 1000, min: 200, gap: 0, itemCount: 2, mode: 'auto-fill' });
  expect(r).toEqual({ count: 5, trackSize: 200 });
});

test('auto-fit stretches few items', () => {
  const r = repeatTracks({ containerWidth: 1000, min: 200, gap: 20, itemCount: 2, mode: 'auto-fit' });
  expect(r).toEqual({ count: 2, trackSize: 490 });
});

test('at least one track', () => {
  const r = repeatTracks({ containerWidth: 150, min: 200, gap: 10, itemCount: 3, mode: 'auto-fill' });
  expect(r).toEqual({ count: 1, trackSize: 150 });
});
`,
          hints: [
            { ru: 'Добавьте один `gap` к ширине контейнера: у n треков n − 1 промежутков.', en: 'Add one `gap` to the container width: n tracks have n − 1 gaps.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'choose-layout',
      kind: 'single',
      prompt: { ru: 'Галерея карточек должна выстраиваться в ровные колонки при любом числе карточек. Что выбрать?', en: 'A card gallery must line up in even columns for any number of cards. What do you choose?' },
      options: [
        { id: 'a', text: { ru: 'Grid с `repeat(auto-fill, minmax(…, 1fr))`', en: 'Grid with `repeat(auto-fill, minmax(…, 1fr))`' } },
        { id: 'b', text: { ru: 'Flexbox с `flex-wrap: wrap` и `flex: 1`', en: 'Flexbox with `flex-wrap: wrap` and `flex: 1`' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Перенесённые flex-строки независимы, и карточки последней строки растягиваются иначе. Grid задаёт общие колонки для всех строк.',
        en: 'Wrapped flex lines are independent, so last-row cards stretch differently. Grid defines shared columns for every row.',
      },
      difficulty: 1,
    },
    {
      id: 'free-space-shared',
      kind: 'multiple',
      prompt: { ru: 'Что общего у `flex-grow` и `fr`?', en: 'What do `flex-grow` and `fr` have in common?' },
      options: [
        { id: 'a', text: { ru: 'Оба делят свободное место, оставшееся после негибких размеров', en: 'Both share the free space left after inflexible sizes' } },
        { id: 'b', text: { ru: 'При сумме коэффициентов меньше 1 распределяется только доля свободного места', en: 'With a factor sum below 1 only a fraction of free space is distributed' } },
        { id: 'c', text: { ru: 'Оба учитывают min-content как неявный минимум', en: 'Both have min-content as an implicit minimum' } },
        { id: 'd', text: { ru: 'Оба выравнивают элементы между строками', en: 'Both align items across rows' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: '`min-width: auto` у flex-элементов и `minmax(auto, 1fr)` у треков дают одинаковую ловушку. Выравнивание между строками есть только у grid.',
        en: '`min-width: auto` on flex items and `minmax(auto, 1fr)` on tracks give the same trap. Cross-row alignment exists only in grid.',
      },
      difficulty: 2,
    },
    {
      id: 'gap-both',
      kind: 'single',
      prompt: { ru: 'Работает ли свойство `gap` во flexbox?', en: 'Does the `gap` property work in flexbox?' },
      options: [
        { id: 'a', text: { ru: 'Да, во flex и grid, задаёт промежутки между элементами и строками', en: 'Yes, in flex and grid, it sets space between items and lines' } },
        { id: 'b', text: { ru: 'Нет, только в grid', en: 'No, only in grid' } },
      ],
      correct: ['a'],
      explanation: {
        ru: '`gap` давно поддерживается во flexbox во всех современных браузерах и заменяет отрицательные margin-хаки.',
        en: '`gap` has long been supported in flexbox in all modern browsers and replaces negative-margin hacks.',
      },
      difficulty: 1,
    },
  ],
  tasks: [
    {
      id: 'page-areas',
      title: { ru: 'Раскладка страницы через grid-template-areas', en: 'Page layout with grid-template-areas' },
      description: {
        ru: 'Напишите CSS для `.page`:\n\n1. `display: grid`, колонки `240px 1fr`, строки `auto 1fr auto`.\n2. `grid-template-areas`: первая строка `"header header"`, вторая `"sidebar main"`, третья `"footer footer"`.\n3. `.header`, `.sidebar`, `.main`, `.footer` получают соответствующие `grid-area`.\n4. В `@media (max-width: 600px)` (или `(width <= 600px)`) `.page` становится одной колонкой `1fr` с областями `"header" "main" "sidebar" "footer"`.',
        en: 'Write CSS for `.page`:\n\n1. `display: grid`, columns `240px 1fr`, rows `auto 1fr auto`.\n2. `grid-template-areas`: first row `"header header"`, second `"sidebar main"`, third `"footer footer"`.\n3. `.header`, `.sidebar`, `.main`, `.footer` get the matching `grid-area`.\n4. Inside `@media (max-width: 600px)` (or `(width <= 600px)`) `.page` becomes a single `1fr` column with areas `"header" "main" "sidebar" "footer"`.',
      },
      difficulty: 1,
      language: 'text',
      syntax: 'css',
      starter: '.page {\n  display: grid;\n}\n',
      solution: `.page {
  display: grid;
  grid-template-columns: 240px 1fr;
  grid-template-rows: auto 1fr auto;
  grid-template-areas:
    "header header"
    "sidebar main"
    "footer footer";
}

.header { grid-area: header; }
.sidebar { grid-area: sidebar; }
.main { grid-area: main; }
.footer { grid-area: footer; }

@media (max-width: 600px) {
  .page {
    grid-template-columns: 1fr;
    grid-template-areas: "header" "main" "sidebar" "footer";
  }
}
`,
      tests: `
const css = source.replace(/\\/\\*[\\s\\S]*?\\*\\//g, '').replace(/\\s+/g, ' ');
const mediaIndex = css.search(/@media/);
const base = mediaIndex === -1 ? css : css.slice(0, mediaIndex);
const media = mediaIndex === -1 ? '' : css.slice(mediaIndex);

test('grid with tracks', () => {
  expect(base).toMatch(/\\.page\\s*\\{[^}]*display\\s*:\\s*grid/);
  expect(base).toMatch(/grid-template-columns\\s*:\\s*240px\\s+1fr/);
  expect(base).toMatch(/grid-template-rows\\s*:\\s*auto\\s+1fr\\s+auto/);
});

test('named areas', () => {
  expect(base).toMatch(/grid-template-areas\\s*:\\s*"header header"\\s*"sidebar main"\\s*"footer footer"/);
});

test('items are assigned to areas', () => {
  for (const name of ['header', 'sidebar', 'main', 'footer']) {
    expect(base).toMatch(new RegExp('\\\\.' + name + '\\\\s*\\\\{[^}]*grid-area\\\\s*:\\\\s*' + name));
  }
});

test('single column on small screens', () => {
  expect(media).toMatch(/@media\\s*\\((max-width\\s*:\\s*600px|width\\s*<=\\s*600px)\\)/);
  expect(media).toMatch(/grid-template-columns\\s*:\\s*1fr/);
  expect(media).toMatch(/grid-template-areas\\s*:\\s*"header"\\s*"main"\\s*"sidebar"\\s*"footer"/);
});
`,
      hints: [
        { ru: 'Каждая строка `grid-template-areas` — отдельная строка в кавычках с одинаковым числом ячеек.', en: 'Each `grid-template-areas` row is a separate quoted string with the same number of cells.' },
      ],
    },
  ],
};
