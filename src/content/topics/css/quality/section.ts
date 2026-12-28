import type { SectionDef } from '../../../types';

export const quality: SectionDef = {
  id: 'quality',
  title: { ru: 'Доступность, производительность и архитектура', en: 'Accessibility, performance and architecture' },
  summary: {
    ru: 'Контраст по WCAG, движение и фокус, производительность анимаций, CSS Modules и архитектура стилей.',
    en: 'WCAG contrast, motion and focus, animation performance, CSS Modules and style architecture.',
  },
  articles: [
    {
      id: 'color-contrast',
      title: { ru: 'Цветовой контраст', en: 'Colour contrast' },
      summary: {
        ru: 'Относительная яркость, формула коэффициента контраста, пороги WCAG AA/AAA, проверка в DevTools и APCA.',
        en: 'Relative luminance, the contrast ratio formula, WCAG AA/AAA thresholds, checking in DevTools and APCA.',
      },
      sources: [
        { title: 'Chrome for Developers — Make your website more readable', url: 'https://developer.chrome.com/docs/lighthouse/accessibility/color-contrast' },
        { title: 'W3C — Understanding SC 1.4.3 Contrast (Minimum)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html' },
        { title: 'W3C — Understanding SC 1.4.11 Non-text Contrast', url: 'https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html' },
      ],
      quiz: [
        {
          id: 'aa-normal',
          kind: 'single',
          prompt: { ru: 'Какой минимальный коэффициент контраста требует WCAG AA для обычного текста?', en: 'What minimum contrast ratio does WCAG AA require for normal text?' },
          options: [
            { id: 'a', text: '4.5:1' },
            { id: 'b', text: '3:1' },
            { id: 'c', text: '7:1' },
          ],
          correct: ['a'],
          explanation: {
            ru: '3:1 — для крупного текста и элементов интерфейса, 7:1 — уровень AAA.',
            en: '3:1 is for large text and UI components, 7:1 is level AAA.',
          },
          difficulty: 1,
        },
        {
          id: 'range',
          kind: 'single',
          prompt: { ru: 'В каком диапазоне лежит коэффициент контраста WCAG?', en: 'What range does the WCAG contrast ratio take?' },
          options: [
            { id: 'a', text: '1 … 21' },
            { id: 'b', text: '0 … 1' },
            { id: 'c', text: '0 … 100' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Одинаковые цвета дают 1:1, чёрный на белом — (1 + 0.05) / (0 + 0.05) = 21:1.',
            en: 'Identical colours give 1:1, black on white gives (1 + 0.05) / (0 + 0.05) = 21:1.',
          },
          difficulty: 1,
        },
        {
          id: 'non-text',
          kind: 'multiple',
          prompt: { ru: 'К чему применяется требование 3:1 для нетекстового контраста (1.4.11)?', en: 'What does the 3:1 non-text contrast requirement (1.4.11) apply to?' },
          options: [
            { id: 'a', text: { ru: 'Рамка текстового поля', en: 'The border of a text input' } },
            { id: 'b', text: { ru: 'Индикатор фокуса', en: 'A focus indicator' } },
            { id: 'c', text: { ru: 'Иконка, передающая смысл', en: 'An icon that conveys meaning' } },
            { id: 'd', text: { ru: 'Логотип компании', en: 'A company logo' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Требование касается элементов, нужных для понимания и управления. Логотипы и декоративная графика исключены.',
            en: 'The requirement covers elements needed to understand and operate the UI. Logos and decorative graphics are exempt.',
          },
          difficulty: 2,
        },
        {
          id: 'green',
          kind: 'single',
          prompt: { ru: 'Почему `#00ff00` намного «ярче» по WCAG, чем `#0000ff`?', en: 'Why is `#00ff00` much "lighter" by WCAG than `#0000ff`?' },
          options: [
            { id: 'a', text: { ru: 'Коэффициент зелёного в формуле яркости 0.7152, синего — 0.0722', en: 'The green weight in the luminance formula is 0.7152, blue only 0.0722' } },
            { id: 'b', text: { ru: 'Синий канал не линеаризуется', en: 'The blue channel is not linearised' } },
            { id: 'c', text: { ru: 'Это ошибка формулы', en: 'It is a flaw in the formula' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Веса отражают чувствительность глаза: к зелёному она максимальна. Все каналы линеаризуются одинаково.',
            en: 'The weights reflect the eye\'s sensitivity, which peaks at green. All channels are linearised the same way.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'contrast-ratio',
          title: { ru: 'Коэффициент контраста WCAG', en: 'WCAG contrast ratio' },
          description: {
            ru: "Напишите `contrastRatio(a, b)` для цветов `'#rrggbb'` или `'#rgb'` (без учёта регистра) по формуле WCAG (порог линеаризации 0.04045) и `wcagLevel(ratio, large = false)`, возвращающую `'AAA'`, `'AA'` или `'fail'` для текста: обычный — 7 и 4.5, крупный — 4.5 и 3.",
            en: "Write `contrastRatio(a, b)` for colours `'#rrggbb'` or `'#rgb'` (case-insensitive) using the WCAG formula (linearisation threshold 0.04045), and `wcagLevel(ratio, large = false)` returning `'AAA'`, `'AA'` or `'fail'` for text: normal — 7 and 4.5, large — 4.5 and 3.",
          },
          difficulty: 2,
          language: 'javascript',
          starter: "function contrastRatio(a, b) {\n  const value = (hex) => parseInt(hex.slice(1), 16);\n  return Math.max(value(a), value(b)) / Math.max(1, Math.min(value(a), value(b)));\n}\n\nfunction wcagLevel(ratio, large = false) {\n  return ratio >= 4.5 ? 'AA' : 'fail';\n}\n",
          solution: `function contrastRatio(a, b) {
  const luminance = (hex) => {
    let h = hex.replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const [r, g, bl] = [0, 2, 4].map((i) => {
      const c = parseInt(h.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function wcagLevel(ratio, large = false) {
  const [aaa, aa] = large ? [4.5, 3] : [7, 4.5];
  if (ratio >= aaa) return 'AAA';
  if (ratio >= aa) return 'AA';
  return 'fail';
}
`,
          tests: `
test('extremes', () => {
  expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
  expect(contrastRatio('#abc', '#AABBCC')).toBeCloseTo(1, 5);
});

test('order does not matter', () => {
  expect(contrastRatio('#ffffff', '#767676')).toBeCloseTo(contrastRatio('#767676', '#ffffff'), 10);
});

test('known greys', () => {
  expect(contrastRatio('#767676', '#fff')).toBeCloseTo(4.54, 2);
  expect(contrastRatio('#777777', '#ffffff')).toBeCloseTo(4.48, 2);
});

test('levels', () => {
  expect(wcagLevel(contrastRatio('#777777', '#ffffff'))).toBe('fail');
  expect(wcagLevel(contrastRatio('#777777', '#ffffff'), true)).toBe('AA');
  expect(wcagLevel(contrastRatio('#595959', '#ffffff'))).toBe('AAA');
  expect(wcagLevel(4.5)).toBe('AA');
  expect(wcagLevel(4.5, true)).toBe('AAA');
});
`,
          hints: [
            { ru: 'Разверните `#rgb` в `#rrggbb`, переведите каналы в 0–1, линеаризуйте и взвесьте.', en: 'Expand `#rgb` to `#rrggbb`, map channels to 0–1, linearise and weight them.' },
          ],
        },
      ],
    },
    {
      id: 'motion-and-focus',
      title: { ru: 'Движение и фокус', en: 'Motion and focus' },
      summary: {
        ru: 'prefers-reduced-motion, видимый фокус, :focus-visible, требования WCAG 2.2 и хороший индикатор фокуса.',
        en: 'prefers-reduced-motion, visible focus, :focus-visible, WCAG 2.2 requirements and a good focus indicator.',
      },
      sources: [
        { title: 'MDN — prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion' },
        { title: 'MDN — :focus-visible', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:focus-visible' },
        { title: 'W3C — Understanding SC 2.4.7 Focus Visible', url: 'https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html' },
      ],
      quiz: [
        {
          id: 'outline-none',
          kind: 'single',
          prompt: { ru: 'Что плохого в `button:focus { outline: none }` без замены?', en: 'What is wrong with `button:focus { outline: none }` without a replacement?' },
          options: [
            { id: 'a', text: { ru: 'Пользователи клавиатуры теряют видимый признак фокуса — нарушение WCAG 2.4.7', en: 'Keyboard users lose the visible focus cue — a WCAG 2.4.7 failure' } },
            { id: 'b', text: { ru: 'Ничего, если у кнопки есть hover-стиль', en: 'Nothing, if the button has a hover style' } },
            { id: 'c', text: { ru: 'Это снижает производительность', en: 'It hurts performance' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Hover не помогает клавиатуре. Если рамка мешает при кликах, стилизуйте `:focus-visible`, а не убирайте фокус целиком.',
            en: 'Hover does not help keyboard users. If the ring bothers mouse users, style `:focus-visible` instead of removing focus entirely.',
          },
          difficulty: 1,
        },
        {
          id: 'focus-visible',
          kind: 'single',
          prompt: { ru: 'Когда срабатывает `:focus-visible` у кнопки?', en: 'When does `:focus-visible` match a button?' },
          options: [
            { id: 'a', text: { ru: 'Обычно при фокусе с клавиатуры, но не после клика мышью', en: 'Usually on keyboard focus, but not after a mouse click' } },
            { id: 'b', text: { ru: 'Всегда, когда кнопка в фокусе', en: 'Whenever the button is focused' } },
            { id: 'c', text: { ru: 'Только при наведении', en: 'Only on hover' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Браузер применяет эвристику: для кнопок после клика мышью фокус не показывается, для текстовых полей — показывается всегда.',
            en: 'The browser uses heuristics: for buttons focus is not shown after a mouse click, for text inputs it is always shown.',
          },
          difficulty: 1,
        },
        {
          id: 'forced-colors',
          kind: 'single',
          prompt: { ru: 'Индикатор фокуса сделан через `box-shadow` и пропадает в режиме высокой контрастности Windows. Как исправить, сохранив тень?', en: 'A focus indicator built with `box-shadow` disappears in Windows High Contrast. How do you fix it while keeping the shadow?' },
          options: [
            { id: 'a', text: { ru: 'Добавить `outline: 2px solid transparent` — в forced colors он станет видимым', en: 'Add `outline: 2px solid transparent` — in forced colours it becomes visible' } },
            { id: 'b', text: { ru: 'Увеличить радиус тени', en: 'Increase the shadow radius' } },
            { id: 'c', text: { ru: 'Добавить `!important` к тени', en: 'Add `!important` to the shadow' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В режиме принудительных цветов тени удаляются, а цвет outline заменяется системным, поэтому прозрачный outline проявляется.',
            en: 'Forced colours mode removes shadows and replaces the outline colour with a system colour, so a transparent outline shows up.',
          },
          difficulty: 2,
        },
        {
          id: 'reduce-how',
          kind: 'multiple',
          prompt: { ru: 'Что соответствует хорошей практике для `prefers-reduced-motion: reduce`?', en: 'What follows good practice for `prefers-reduced-motion: reduce`?' },
          options: [
            { id: 'a', text: { ru: 'Заменить сдвиг карточки на изменение прозрачности', en: 'Replace a card slide with an opacity change' } },
            { id: 'b', text: { ru: 'Отключить `scroll-behavior: smooth`', en: 'Disable `scroll-behavior: smooth`' } },
            { id: 'c', text: { ru: 'Остановить автопрокрутку карусели', en: 'Stop carousel autoplay' } },
            { id: 'd', text: { ru: 'Убрать все изменения состояния кнопок', en: 'Remove all button state changes' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Цель — убрать движение, а не обратную связь. Изменения состояния без движения остаются полезными.',
            en: 'The goal is to remove motion, not feedback. State changes without motion remain useful.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'focus-motion-css',
          title: { ru: 'Фокус и уменьшение движения', en: 'Focus and reduced motion' },
          description: {
            ru: 'Напишите CSS:\n\n1. `:focus-visible` — `outline` толщиной не меньше 2px (`solid`) и положительный `outline-offset`.\n2. `.card` — `transition` по `transform`.\n3. `.card:hover` — `transform: translateY(-4px)`.\n4. `@media (prefers-reduced-motion: reduce)` — у `.card:hover` `transform: none`, а у `.card` `transition` только по `opacity` (без `transform`).\n\nНе используйте `outline: none` нигде.',
            en: 'Write CSS:\n\n1. `:focus-visible` — an `outline` at least 2px thick (`solid`) and a positive `outline-offset`.\n2. `.card` — a `transition` on `transform`.\n3. `.card:hover` — `transform: translateY(-4px)`.\n4. `@media (prefers-reduced-motion: reduce)` — `.card:hover` gets `transform: none`, and `.card` a `transition` on `opacity` only (no `transform`).\n\nDo not use `outline: none` anywhere.',
          },
          difficulty: 1,
          language: 'text',
          syntax: 'css',
          starter: ':focus {\n  outline: none;\n}\n\n.card:hover {\n  transform: translateY(-4px);\n}\n',
          solution: `:focus-visible {
  outline: 3px solid #1d4ed8;
  outline-offset: 2px;
}

.card {
  transition: transform 200ms ease;
}

.card:hover {
  transform: translateY(-4px);
}

@media (prefers-reduced-motion: reduce) {
  .card {
    transition: opacity 200ms ease;
  }
  .card:hover {
    transform: none;
  }
}
`,
          tests: `
const css = source.replace(/\\/\\*[\\s\\S]*?\\*\\//g, '');
const mediaStart = css.search(/@media\\s*\\(\\s*prefers-reduced-motion\\s*:\\s*reduce\\s*\\)/);
const base = mediaStart === -1 ? css : css.slice(0, mediaStart);
const media = mediaStart === -1 ? '' : css.slice(mediaStart);

test('visible focus indicator', () => {
  expect(base).toMatch(/:focus-visible\\s*\\{[^}]*outline\\s*:\\s*([2-9]|\\d{2,})px\\s+solid/);
  expect(base).toMatch(/:focus-visible\\s*\\{[^}]*outline-offset\\s*:\\s*[1-9]/);
  expect(css).not.toMatch(/outline\\s*:\\s*(none|0)\\b/);
});

test('hover lift with a transform transition', () => {
  expect(base).toMatch(/\\.card\\s*\\{[^}]*transition\\s*:[^;}]*transform/);
  expect(base).toMatch(/\\.card:hover\\s*\\{[^}]*transform\\s*:\\s*translateY\\(\\s*-4px\\s*\\)/);
});

test('reduced motion removes the movement', () => {
  expect(media).not.toBe('');
  expect(media).toMatch(/\\.card:hover\\s*\\{[^}]*transform\\s*:\\s*none/);
  const cardRule = /\\.card\\s*\\{([^}]*)\\}/.exec(media);
  expect(cardRule).not.toBeNull();
  expect(cardRule[1]).toMatch(/transition\\s*:[^;}]*opacity/);
  expect(cardRule[1]).not.toMatch(/transform/);
});
`,
          hints: [
            { ru: 'Внутри media query повторите селекторы `.card` и `.card:hover` с новыми значениями.', en: 'Inside the media query repeat the `.card` and `.card:hover` selectors with new values.' },
          ],
        },
      ],
    },
    {
      id: 'rendering-performance',
      title: { ru: 'Анимации и производительность рендеринга', en: 'Animations and rendering performance' },
      summary: {
        ru: 'Конвейер style → layout → paint → composite, свойства только для композиции, will-change, layout thrashing и изоляция.',
        en: 'The style → layout → paint → composite pipeline, compositor-only properties, will-change, layout thrashing and containment.',
      },
      sources: [
        { title: 'web.dev — Rendering performance', url: 'https://web.dev/articles/rendering-performance' },
        { title: 'web.dev — Stick to compositor-only properties', url: 'https://web.dev/articles/stick-to-compositor-only-properties-and-manage-layer-count' },
        { title: 'MDN — content-visibility', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/content-visibility' },
      ],
      quiz: [
        {
          id: 'cheap-props',
          kind: 'multiple',
          prompt: { ru: 'Изменение каких свойств обычно затрагивает только шаг composite?', en: 'Changing which properties usually affects only the composite step?' },
          options: [
            { id: 'a', text: '`transform`' },
            { id: 'b', text: '`opacity`' },
            { id: 'c', text: '`background-color`' },
            { id: 'd', text: '`width`' },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: '`background-color` требует перерисовки, `width` — ещё и раскладки. `transform` и `opacity` композитор применяет к готовому слою.',
            en: '`background-color` needs a repaint, `width` also layout. The compositor applies `transform` and `opacity` to an existing layer.',
          },
          difficulty: 1,
        },
        {
          id: 'thrashing',
          kind: 'single',
          prompt: {
            ru: 'Почему этот код медленный?\n\n```js\nfor (const el of items) {\n  el.style.height = container.offsetHeight / 2 + "px";\n}\n```',
            en: 'Why is this code slow?\n\n```js\nfor (const el of items) {\n  el.style.height = container.offsetHeight / 2 + "px";\n}\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Чтение `offsetHeight` после записи стиля заставляет браузер синхронно пересчитывать раскладку на каждой итерации', en: 'Reading `offsetHeight` after a style write forces a synchronous layout on every iteration' } },
            { id: 'b', text: { ru: '`style.height` работает асинхронно', en: '`style.height` is asynchronous' } },
            { id: 'c', text: { ru: 'Строковая конкатенация медленная', en: 'String concatenation is slow' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Это layout thrashing. Прочитайте `offsetHeight` один раз до цикла, затем только записывайте.',
            en: 'This is layout thrashing. Read `offsetHeight` once before the loop, then only write.',
          },
          difficulty: 2,
        },
        {
          id: 'will-change-cost',
          kind: 'single',
          prompt: { ru: 'Чем плох `* { will-change: transform }`?', en: 'What is wrong with `* { will-change: transform }`?' },
          options: [
            { id: 'a', text: { ru: 'Каждый элемент получает слой и занимает память GPU, а ещё создаёт контекст наложения', en: 'Every element gets a layer using GPU memory and also creates a stacking context' } },
            { id: 'b', text: { ru: 'Ничем: анимации станут быстрее', en: 'Nothing: animations get faster' } },
            { id: 'c', text: { ru: 'Свойство не поддерживается универсальным селектором', en: 'The property is not supported with the universal selector' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`will-change` — точечная подсказка. Массовое применение расходует память и меняет наложение и containing block.',
            en: '`will-change` is a targeted hint. Applying it everywhere wastes memory and changes stacking and containing blocks.',
          },
          difficulty: 2,
        },
        {
          id: 'content-visibility',
          kind: 'single',
          prompt: { ru: 'Что делает `content-visibility: auto` у длинных секций страницы?', en: 'What does `content-visibility: auto` do on long page sections?' },
          options: [
            { id: 'a', text: { ru: 'Пропускает стиль, раскладку и отрисовку секций вне экрана, пока они не приблизятся', en: 'Skips style, layout and paint of off-screen sections until they come near' } },
            { id: 'b', text: { ru: 'Скрывает секции от скринридеров', en: 'Hides sections from screen readers' } },
            { id: 'c', text: { ru: 'Лениво загружает изображения в секциях', en: 'Lazy-loads images in the sections' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Содержимое остаётся в DOM и дереве доступности; браузер лишь откладывает работу рендеринга. `contain-intrinsic-size` задаёт размер-заглушку.',
            en: 'The content stays in the DOM and accessibility tree; the browser only defers rendering work. `contain-intrinsic-size` gives a placeholder size.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'property-cost',
          title: { ru: 'Стоимость анимации свойства', en: 'Cost of animating a property' },
          description: {
            ru: "Напишите `propertyCost(property)`, возвращающую самый ранний шаг конвейера, который запускает изменение свойства: `'layout'`, `'paint'` или `'composite'`.\n\n- `'composite'`: `transform`, `translate`, `scale`, `rotate`, `opacity`.\n- `'paint'`: `color`, `background`, `background-color`, `background-image`, `box-shadow`, `border-color`, `border-radius`, `outline`, `outline-color`, `visibility`, `text-decoration`.\n- Всё остальное (включая неизвестные свойства) — `'layout'`.\n\nЗатем `cheapestTransition(transition)`: по строке `transition` (через запятую, первое слово каждой части — свойство; `all` считается `'layout'`) верните самый дорогой шаг среди перечисленных свойств.",
            en: "Write `propertyCost(property)` returning the earliest pipeline step a change of the property triggers: `'layout'`, `'paint'` or `'composite'`.\n\n- `'composite'`: `transform`, `translate`, `scale`, `rotate`, `opacity`.\n- `'paint'`: `color`, `background`, `background-color`, `background-image`, `box-shadow`, `border-color`, `border-radius`, `outline`, `outline-color`, `visibility`, `text-decoration`.\n- Everything else (including unknown properties) — `'layout'`.\n\nThen `cheapestTransition(transition)`: given a `transition` string (comma-separated, the first word of each part is the property; `all` counts as `'layout'`), return the most expensive step among the listed properties.",
          },
          difficulty: 1,
          language: 'javascript',
          starter: "function propertyCost(property) {\n  return property === 'transform' ? 'composite' : 'paint';\n}\n\nfunction cheapestTransition(transition) {\n  return propertyCost(transition.split(' ')[0]);\n}\n",
          solution: `function propertyCost(property) {
  const composite = ['transform', 'translate', 'scale', 'rotate', 'opacity'];
  const paint = [
    'color', 'background', 'background-color', 'background-image', 'box-shadow', 'border-color',
    'border-radius', 'outline', 'outline-color', 'visibility', 'text-decoration',
  ];
  if (composite.includes(property)) return 'composite';
  if (paint.includes(property)) return 'paint';
  return 'layout';
}

function cheapestTransition(transition) {
  const rank = { composite: 0, paint: 1, layout: 2 };
  const costs = transition
    .split(',')
    .map((part) => part.trim().split(/\\s+/)[0])
    .map((property) => (property === 'all' ? 'layout' : propertyCost(property)));
  return costs.reduce((worst, cost) => (rank[cost] > rank[worst] ? cost : worst), 'composite');
}
`,
          tests: `
test('compositor-only properties', () => {
  expect(propertyCost('transform')).toBe('composite');
  expect(propertyCost('opacity')).toBe('composite');
  expect(propertyCost('scale')).toBe('composite');
});

test('paint properties', () => {
  expect(propertyCost('background-color')).toBe('paint');
  expect(propertyCost('box-shadow')).toBe('paint');
});

test('layout properties', () => {
  expect(propertyCost('width')).toBe('layout');
  expect(propertyCost('left')).toBe('layout');
  expect(propertyCost('margin-top')).toBe('layout');
});

test('transition cost is the most expensive property', () => {
  expect(cheapestTransition('transform 200ms ease, opacity 200ms')).toBe('composite');
  expect(cheapestTransition('opacity 200ms, box-shadow 300ms')).toBe('paint');
  expect(cheapestTransition('transform 200ms, height 300ms')).toBe('layout');
  expect(cheapestTransition('all 200ms')).toBe('layout');
});
`,
          hints: [
            { ru: 'Для строки `transition` сравнивайте шаги по рангу: composite < paint < layout.', en: 'For the `transition` string compare steps by rank: composite < paint < layout.' },
          ],
        },
      ],
    },
    {
      id: 'css-architecture',
      title: { ru: 'CSS Modules и архитектура стилей', en: 'CSS Modules and style architecture' },
      summary: {
        ru: 'Глобальное пространство имён, BEM, CSS Modules с composes и :global, utility-first, CSS-in-JS, @layer и @scope.',
        en: 'The global namespace, BEM, CSS Modules with composes and :global, utility-first, CSS-in-JS, @layer and @scope.',
      },
      sources: [
        { title: 'CSS Modules — specification and docs', url: 'https://github.com/css-modules/css-modules' },
        { title: 'MDN — @scope', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@scope' },
        { title: 'MDN — @layer', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@layer' },
      ],
      quiz: [
        {
          id: 'modules-scope',
          kind: 'single',
          prompt: { ru: 'Что CSS Modules делают с классом `.title` в `Card.module.css`?', en: 'What do CSS Modules do with the `.title` class in `Card.module.css`?' },
          options: [
            { id: 'a', text: { ru: 'Переименовывают его в уникальное имя при сборке и экспортируют соответствие', en: 'Rename it to a unique name at build time and export the mapping' } },
            { id: 'b', text: { ru: 'Помещают его в Shadow DOM', en: 'Put it into Shadow DOM' } },
            { id: 'c', text: { ru: 'Добавляют атрибут `data-v` ко всем элементам', en: 'Add a `data-v` attribute to all elements' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Изоляция достигается переименованием классов. Shadow DOM — это веб-компоненты, атрибуты `data-v` — подход scoped-стилей Vue.',
            en: 'Scoping comes from renaming classes. Shadow DOM is web components, `data-v` attributes are Vue scoped styles.',
          },
          difficulty: 1,
        },
        {
          id: 'not-scoped',
          kind: 'multiple',
          prompt: { ru: 'Что в CSS Module остаётся глобальным?', en: 'What stays global in a CSS Module?' },
          options: [
            { id: 'a', text: { ru: 'Селекторы элементов, например `button {}`', en: 'Element selectors such as `button {}`' } },
            { id: 'b', text: { ru: 'Классы внутри `:global(...)`', en: 'Classes inside `:global(...)`' } },
            { id: 'c', text: { ru: 'Обычные классы `.button`', en: 'Plain classes `.button`' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Переименовываются только классы (и id, анимации — в зависимости от настроек). Селекторы тегов действуют на всю страницу.',
            en: 'Only classes (and ids, animations depending on config) are renamed. Tag selectors apply to the whole page.',
          },
          difficulty: 2,
        },
        {
          id: 'runtime-css-in-js',
          kind: 'single',
          prompt: { ru: 'Какой главный недостаток CSS-in-JS, работающего во время выполнения?', en: 'What is the main drawback of runtime CSS-in-JS?' },
          options: [
            { id: 'a', text: { ru: 'Генерация и вставка стилей во время рендера стоят JavaScript-работы и усложняют потоковый SSR', en: 'Generating and injecting styles during render costs JavaScript work and complicates streaming SSR' } },
            { id: 'b', text: { ru: 'Нельзя использовать переменные', en: 'Variables cannot be used' } },
            { id: 'c', text: { ru: 'Стили не изолируются', en: 'Styles are not scoped' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Изоляция у таких библиотек есть, переменные тоже. Цена — работа во время рендера; решения без рантайма компилируют стили заранее.',
            en: 'Such libraries do scope styles and support variables. The cost is render-time work; zero-runtime solutions compile styles ahead of time.',
          },
          difficulty: 2,
        },
        {
          id: 'scope-rule',
          kind: 'single',
          prompt: { ru: 'Что делает `@scope (.card) to (.card__content) { img { … } }`?', en: 'What does `@scope (.card) to (.card__content) { img { … } }` do?' },
          options: [
            { id: 'a', text: { ru: 'Стилизует `img` внутри `.card`, но не внутри вложенного `.card__content`', en: 'Styles `img` inside `.card` but not inside a nested `.card__content`' } },
            { id: 'b', text: { ru: 'Стилизует все `img` на странице', en: 'Styles every `img` on the page' } },
            { id: 'c', text: { ru: 'Создаёт каскадный слой `card`', en: 'Creates a `card` cascade layer' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Нижняя граница `to (...)` вырезает внутреннюю область — это «donut scope». Слоёв `@scope` не создаёт.',
            en: 'The `to (...)` lower boundary cuts out the inner area — a "donut scope". `@scope` does not create layers.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'scope-css-modules',
          title: { ru: 'Мини CSS Modules', en: 'Mini CSS Modules' },
          description: {
            ru: "Напишите `scopeCss(css, hash)`. Переименуйте каждый класс в селекторах в `<имя>--<hash>`, кроме классов внутри `:global(...)` — там уберите обёртку и оставьте класс как есть. Значения свойств (то, что между `{` и `}` правила) не трогайте. Прелюдии at-правил (`@media …`) тоже не трогайте, но правила внутри них обрабатывайте. Верните `{ css, classes }`, где `classes` — объект «исходное имя → новое имя» для всех переименованных классов.",
            en: "Write `scopeCss(css, hash)`. Rename every class in selectors to `<name>--<hash>`, except classes inside `:global(...)` — there remove the wrapper and keep the class as is. Do not touch property values (what is between a rule's `{` and `}`). Do not touch at-rule preludes (`@media …`) either, but process the rules inside them. Return `{ css, classes }` where `classes` maps each original name to the new one for all renamed classes.",
          },
          difficulty: 3,
          language: 'javascript',
          starter: 'function scopeCss(css, hash) {\n  return { css, classes: {} };\n}\n',
          solution: `function scopeCss(css, hash) {
  const classes = {};
  const scopeSelector = (selector) => {
    const parts = selector.split(/(:global\\([^)]*\\))/);
    return parts
      .map((part) => {
        const global = /^:global\\(([^)]*)\\)$/.exec(part);
        if (global) return global[1];
        return part.replace(/\\.([A-Za-z_][\\w-]*)/g, (_, name) => {
          classes[name] = name + '--' + hash;
          return '.' + classes[name];
        });
      })
      .join('');
  };
  let out = '';
  let buffer = '';
  for (const ch of css) {
    if (ch === '{') {
      out += buffer.trim().startsWith('@') ? buffer : scopeSelector(buffer);
      out += ch;
      buffer = '';
    } else if (ch === '}') {
      out += buffer + ch;
      buffer = '';
    } else {
      buffer += ch;
    }
  }
  return { css: out + buffer, classes };
}
`,
          tests: `
test('renames classes and returns the map', () => {
  const result = scopeCss('.button { color: red; } .button.primary:hover { color: blue; }', 'x7Ka3');
  expect(result.css).toBe('.button--x7Ka3 { color: red; } .button--x7Ka3.primary--x7Ka3:hover { color: blue; }');
  expect(result.classes).toEqual({ button: 'button--x7Ka3', primary: 'primary--x7Ka3' });
});

test(':global keeps the class unscoped', () => {
  const result = scopeCss(':global(.dark) .title { color: white; }', 'h1');
  expect(result.css).toBe('.dark .title--h1 { color: white; }');
  expect(result.classes).toEqual({ title: 'title--h1' });
});

test('values are not touched', () => {
  const result = scopeCss('.icon { background: url(image.png); margin: .5em; }', 'q');
  expect(result.css).toBe('.icon--q { background: url(image.png); margin: .5em; }');
});

test('rules inside at-rules are scoped, the prelude is not', () => {
  const result = scopeCss('@media (min-width: 40.5em) { .grid { display: grid; } }', 'z');
  expect(result.css).toBe('@media (min-width: 40.5em) { .grid--z { display: grid; } }');
});

test('element selectors stay global', () => {
  expect(scopeCss('button > .label { font-weight: 600; }', 'k').css).toBe('button > .label--k { font-weight: 600; }');
});
`,
          hints: [
            { ru: 'Идите посимвольно: текст до `{` — прелюдия (селектор или at-правило), текст до `}` — объявления, их копируйте без изменений.', en: 'Walk character by character: text before `{` is a prelude (a selector or an at-rule), text before `}` is declarations — copy those unchanged.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'animate-safely',
      kind: 'single',
      prompt: { ru: 'Нужно анимировать появление выпадающего меню. Какой вариант лучше по производительности и доступности?', en: 'You need to animate a dropdown appearing. Which option is best for performance and accessibility?' },
      options: [
        { id: 'a', text: { ru: '`opacity` и `transform: translateY()`, а при `prefers-reduced-motion: reduce` — только `opacity`', en: '`opacity` and `transform: translateY()`, and only `opacity` under `prefers-reduced-motion: reduce`' } },
        { id: 'b', text: { ru: '`height` от 0 до auto для всех пользователей', en: '`height` from 0 to auto for everyone' } },
        { id: 'c', text: { ru: '`top` от −20px до 0 с `will-change: top`', en: '`top` from −20px to 0 with `will-change: top`' } },
      ],
      correct: ['a'],
      explanation: {
        ru: '`opacity` и `transform` — только композиция, а уважение к настройке убирает движение для тех, кому оно мешает. `height` и `top` вызывают раскладку в каждом кадре.',
        en: '`opacity` and `transform` are compositor-only, and respecting the preference removes motion for those it bothers. `height` and `top` trigger layout every frame.',
      },
      difficulty: 1,
    },
    {
      id: 'token-contrast',
      kind: 'multiple',
      prompt: { ru: 'Дизайн-система хранит цвета в custom properties. Как не потерять контраст при добавлении тёмной темы?', en: 'A design system stores colours in custom properties. How do you keep contrast when adding a dark theme?' },
      options: [
        { id: 'a', text: { ru: 'Проверять коэффициент для каждой пары «текст/фон» в обеих темах', en: 'Check the ratio of every text/background pair in both themes' } },
        { id: 'b', text: { ru: 'Проверять контраст индикатора фокуса и рамок полей (3:1)', en: 'Check the focus indicator and input borders (3:1)' } },
        { id: 'c', text: { ru: 'Инвертировать светлую палитру автоматически без проверки', en: 'Invert the light palette automatically without checking' } },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: 'Инвертированная палитра часто проваливает контраст: яркость нелинейна, а зелёный и синий вносят очень разный вклад.',
        en: 'An inverted palette often fails contrast: luminance is non-linear, and green and blue contribute very differently.',
      },
      difficulty: 2,
    },
    {
      id: 'modules-focus',
      kind: 'single',
      prompt: { ru: 'Глобальный сброс `*:focus { outline: none }` лежит в стороннем CSS. Как надёжно вернуть фокус для своих компонентов?', en: 'A global reset `*:focus { outline: none }` lives in third-party CSS. How do you reliably restore focus for your components?' },
      options: [
        { id: 'a', text: { ru: 'Поместить сторонний CSS в ранний `@layer` и задать `:focus-visible` в более позднем слое или вне слоёв', en: 'Put the third-party CSS in an early `@layer` and define `:focus-visible` in a later layer or unlayered' } },
        { id: 'b', text: { ru: 'Поднять специфичность каждого компонента через ID', en: 'Raise every component\'s specificity with IDs' } },
        { id: 'c', text: { ru: 'Ничего: CSS Modules изолируют сторонний CSS', en: 'Nothing: CSS Modules isolate third-party CSS' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Слои решают порядок независимо от специфичности. CSS Modules не изолируют чужие глобальные селекторы, а ID только раздувают специфичность.',
        en: 'Layers decide order regardless of specificity. CSS Modules do not isolate other people\'s global selectors, and IDs only inflate specificity.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'lint-css',
      title: { ru: 'Мини-линтер качества CSS', en: 'Mini CSS quality linter' },
      description: {
        ru: "Напишите `lintCss(rules)`. Правило: `{ selector, declarations }`, где `declarations` — объект «свойство → значение». Для каждого правила по порядку добавьте предупреждения `{ selector, code }`, проверяя в таком порядке:\n\n1. `'layout-transition'` — `transition` упоминает `all` или любое из `width`, `height`, `top`, `left`, `right`, `bottom`, `margin`, `padding` (как отдельное слово или с суффиксом, например `margin-top`).\n2. `'focus-outline-removed'` — в селекторе есть `:focus`, но нет `:focus-visible`, `outline` равен `none` или `0`, и нет `box-shadow`.\n3. `'low-contrast'` — заданы `color` и `background-color` (или `background`) в формате `#rrggbb`/`#rgb`, и их контраст WCAG меньше 4.5.",
        en: "Write `lintCss(rules)`. A rule is `{ selector, declarations }` where `declarations` maps property to value. For each rule in order add warnings `{ selector, code }`, checking in this order:\n\n1. `'layout-transition'` — `transition` mentions `all` or any of `width`, `height`, `top`, `left`, `right`, `bottom`, `margin`, `padding` (as a word or with a suffix like `margin-top`).\n2. `'focus-outline-removed'` — the selector has `:focus` but not `:focus-visible`, `outline` is `none` or `0`, and there is no `box-shadow`.\n3. `'low-contrast'` — `color` and `background-color` (or `background`) are set as `#rrggbb`/`#rgb`, and their WCAG contrast is below 4.5.",
      },
      difficulty: 3,
      language: 'javascript',
      starter: "function lintCss(rules) {\n  return rules\n    .filter((rule) => rule.declarations.transition)\n    .map((rule) => ({ selector: rule.selector, code: 'layout-transition' }));\n}\n",
      solution: `function lintCss(rules) {
  const luminance = (hex) => {
    let h = hex.replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const [r, g, b] = [0, 2, 4].map((i) => {
      const c = parseInt(h.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => {
    const [x, y] = [luminance(a), luminance(b)];
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };
  const isHex = (v) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test((v ?? '').trim());
  const warnings = [];
  for (const { selector, declarations: d } of rules) {
    const add = (code) => warnings.push({ selector, code });
    if (d.transition && /\\b(all|width|height|top|left|right|bottom|margin|padding)\\b/.test(d.transition)) add('layout-transition');
    const removesOutline = d.outline !== undefined && /^(none|0)$/.test(String(d.outline).trim());
    if (/:focus(?!-visible|-within)/.test(selector) && !selector.includes(':focus-visible') && removesOutline && !d['box-shadow']) {
      add('focus-outline-removed');
    }
    const background = d['background-color'] ?? d.background;
    if (isHex(d.color) && isHex(background) && contrast(d.color.trim(), background.trim()) < 4.5) add('low-contrast');
  }
  return warnings;
}
`,
      tests: `
test('flags layout transitions but not compositor ones', () => {
  const warnings = lintCss([
    { selector: '.a', declarations: { transition: 'transform 200ms, opacity 200ms' } },
    { selector: '.b', declarations: { transition: 'margin-top 300ms ease' } },
    { selector: '.c', declarations: { transition: 'all 150ms' } },
  ]);
  expect(warnings).toEqual([
    { selector: '.b', code: 'layout-transition' },
    { selector: '.c', code: 'layout-transition' },
  ]);
});

test('flags removed focus outlines without a replacement', () => {
  const warnings = lintCss([
    { selector: 'button:focus', declarations: { outline: 'none' } },
    { selector: 'button:focus', declarations: { outline: 'none', 'box-shadow': '0 0 0 3px #1d4ed8' } },
    { selector: 'button:focus:not(:focus-visible)', declarations: { outline: 'none' } },
    { selector: 'a:focus-visible', declarations: { outline: '0' } },
  ]);
  expect(warnings).toEqual([{ selector: 'button:focus', code: 'focus-outline-removed' }]);
});

test('flags low contrast colour pairs', () => {
  const warnings = lintCss([
    { selector: '.muted', declarations: { color: '#777777', 'background-color': '#ffffff' } },
    { selector: '.ok', declarations: { color: '#767676', background: '#fff' } },
    { selector: '.named', declarations: { color: 'gray', background: 'white' } },
  ]);
  expect(warnings).toEqual([{ selector: '.muted', code: 'low-contrast' }]);
});

test('several warnings for one rule keep the check order', () => {
  const warnings = lintCss([
    { selector: '.x:focus', declarations: { transition: 'width 1s', outline: 'none', color: '#aaa', background: '#fff' } },
  ]);
  expect(warnings.map((w) => w.code)).toEqual(['layout-transition', 'focus-outline-removed', 'low-contrast']);
});
`,
      hints: [
        { ru: 'Для контраста переиспользуйте формулу из статьи о цвете; для `:focus` проверьте, что это не `:focus-visible` и не `:focus-within`.', en: 'Reuse the formula from the colour article for contrast; for `:focus` make sure it is not `:focus-visible` or `:focus-within`.' },
      ],
    },
  ],
};
