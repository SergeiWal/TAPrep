import type { SectionDef } from '../../../types';

export const positioning: SectionDef = {
  id: 'positioning',
  title: { ru: 'Позиционирование и наложение', en: 'Positioning and stacking' },
  summary: {
    ru: 'Схемы позиционирования, containing block, контекст наложения, z-index и top layer.',
    en: 'Positioning schemes, the containing block, stacking contexts, z-index and the top layer.',
  },
  articles: [
    {
      id: 'positioning',
      title: { ru: 'position и containing block', en: 'position and the containing block' },
      summary: {
        ru: 'Пять значений position, как находится containing block, исключение для fixed и почему sticky не прилипает.',
        en: 'The five position values, how the containing block is found, the fixed exception and why sticky does not stick.',
      },
      sources: [
        { title: 'MDN — position', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/position' },
        { title: 'MDN — Layout and the containing block', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Display/Containing_block' },
      ],
      quiz: [
        {
          id: 'abs-cb',
          kind: 'single',
          prompt: {
            ru: 'Относительно чего позиционируется `.badge`?\n\n```html\n<section style="position: relative">\n  <div style="transform: translateZ(0)">\n    <span class="badge" style="position: absolute; top: 0"></span>\n  </div>\n</section>\n```',
            en: 'What is `.badge` positioned relative to?\n\n```html\n<section style="position: relative">\n  <div style="transform: translateZ(0)">\n    <span class="badge" style="position: absolute; top: 0"></span>\n  </div>\n</section>\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Относительно `div` с `transform`', en: 'The `div` with `transform`' } },
            { id: 'b', text: { ru: 'Относительно `section`', en: 'The `section`' } },
            { id: 'c', text: { ru: 'Относительно viewport', en: 'The viewport' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Ближайший предок с `transform` создаёт containing block для абсолютных потомков, даже без `position`. До `section` поиск не доходит.',
            en: 'The nearest ancestor with `transform` forms the containing block for absolute descendants, even without `position`. The search never reaches `section`.',
          },
          difficulty: 2,
        },
        {
          id: 'fixed-transform',
          kind: 'single',
          prompt: { ru: 'Модальное окно с `position: fixed` прокручивается вместе с контейнером. Самая вероятная причина?', en: 'A `position: fixed` modal scrolls with its container. The most likely cause?' },
          options: [
            { id: 'a', text: { ru: 'У предка есть `transform`, `filter` или `perspective`, и он стал containing block', en: 'An ancestor has `transform`, `filter` or `perspective` and became the containing block' } },
            { id: 'b', text: { ru: 'Не задан `z-index`', en: '`z-index` is missing' } },
            { id: 'c', text: { ru: 'У окна нет `top: 0`', en: 'The modal has no `top: 0`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Эти свойства у предка заменяют viewport в роли containing block для fixed-потомков. `z-index` влияет только на порядок наложения.',
            en: 'These properties on an ancestor replace the viewport as the containing block for fixed descendants. `z-index` affects only stacking order.',
          },
          difficulty: 2,
        },
        {
          id: 'sticky-broken',
          kind: 'multiple',
          prompt: { ru: 'Почему `position: sticky; top: 0` может не работать?', en: 'Why might `position: sticky; top: 0` not work?' },
          options: [
            { id: 'a', text: { ru: 'У предка `overflow: hidden`, и прилипание считается относительно него', en: 'An ancestor has `overflow: hidden`, and sticking is computed relative to it' } },
            { id: 'b', text: { ru: 'Родитель не выше самого sticky-элемента, двигаться некуда', en: 'The parent is no taller than the sticky element, so it has no room to move' } },
            { id: 'c', text: { ru: 'У предка `overflow: clip`', en: 'An ancestor has `overflow: clip`' } },
            { id: 'd', text: { ru: 'Элемент не может покинуть своего родителя', en: 'The element cannot leave its parent' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: '`overflow: clip` обрезает, не создавая контейнер прокрутки, поэтому sticky не ломает. Остальные три пункта — частые причины.',
            en: '`overflow: clip` clips without creating a scroll container, so it does not break sticky. The other three are common causes.',
          },
          difficulty: 2,
        },
        {
          id: 'relative-space',
          kind: 'single',
          prompt: { ru: 'Что происходит с соседями, если элементу задать `position: relative; top: 20px`?', en: 'What happens to neighbours when an element gets `position: relative; top: 20px`?' },
          options: [
            { id: 'a', text: { ru: 'Ничего: элемент сдвигается визуально, его место в потоке сохраняется', en: 'Nothing: the element moves visually and keeps its place in flow' } },
            { id: 'b', text: { ru: 'Они сдвигаются вниз на 20px', en: 'They move down by 20px' } },
            { id: 'c', text: { ru: 'Они занимают его место', en: 'They take its place' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Относительное смещение не влияет на раскладку. Место освобождают только `absolute` и `fixed`.',
            en: 'A relative offset does not affect layout. Only `absolute` and `fixed` vacate the space.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'containing-block',
          title: { ru: 'Поиск containing block', en: 'Finding the containing block' },
          description: {
            ru: "Напишите `findContainingBlock(position, ancestors)`. `ancestors` — массив предков от ближайшего к дальнему: `{ name, position = 'static', display = 'block', transform = 'none', filter = 'none', perspective = 'none', contain = 'none', willChange = 'auto' }`. Верните `name` предка или строку:\n\n- `'static'`, `'relative'`, `'sticky'` — ближайший предок с `display`, отличным от `'inline'` и `'contents'`;\n- `'absolute'` — ближайший предок с `position` не `'static'` **или** «запирающим» свойством; иначе `'initial'`;\n- `'fixed'` — ближайший предок с «запирающим» свойством; иначе `'viewport'`.\n\n«Запирающее»: `transform`, `filter` или `perspective` не `'none'`, `contain` содержит `paint`, `layout`, `strict` или `content`, `willChange` содержит `transform`, `filter` или `perspective`.",
            en: "Write `findContainingBlock(position, ancestors)`. `ancestors` is an array from the nearest ancestor outward: `{ name, position = 'static', display = 'block', transform = 'none', filter = 'none', perspective = 'none', contain = 'none', willChange = 'auto' }`. Return the ancestor's `name` or a string:\n\n- `'static'`, `'relative'`, `'sticky'` — the nearest ancestor whose `display` is not `'inline'` or `'contents'`;\n- `'absolute'` — the nearest ancestor with `position` other than `'static'` **or** a \"trapping\" property; otherwise `'initial'`;\n- `'fixed'` — the nearest ancestor with a \"trapping\" property; otherwise `'viewport'`.\n\n\"Trapping\": `transform`, `filter` or `perspective` other than `'none'`, `contain` containing `paint`, `layout`, `strict` or `content`, `willChange` containing `transform`, `filter` or `perspective`.",
          },
          difficulty: 2,
          language: 'javascript',
          starter: "function findContainingBlock(position, ancestors) {\n  if (position === 'fixed') return 'viewport';\n  const positioned = ancestors.find((a) => a.position && a.position !== 'static');\n  return positioned ? positioned.name : 'initial';\n}\n",
          solution: `function findContainingBlock(position, ancestors) {
  const traps = (a) =>
    (a.transform ?? 'none') !== 'none' ||
    (a.filter ?? 'none') !== 'none' ||
    (a.perspective ?? 'none') !== 'none' ||
    /paint|layout|strict|content/.test(a.contain ?? 'none') ||
    /transform|filter|perspective/.test(a.willChange ?? 'auto');
  if (position === 'absolute') {
    const found = ancestors.find((a) => (a.position ?? 'static') !== 'static' || traps(a));
    return found ? found.name : 'initial';
  }
  if (position === 'fixed') {
    const found = ancestors.find(traps);
    return found ? found.name : 'viewport';
  }
  const block = ancestors.find((a) => !['inline', 'contents'].includes(a.display ?? 'block'));
  return block ? block.name : 'initial';
}
`,
          tests: `
test('absolute uses the nearest positioned ancestor', () => {
  const chain = [{ name: 'span', display: 'inline' }, { name: 'card', position: 'relative' }, { name: 'body' }];
  expect(findContainingBlock('absolute', chain)).toBe('card');
});

test('transform traps absolute and fixed', () => {
  const chain = [{ name: 'anim', transform: 'translateX(10px)' }, { name: 'card', position: 'relative' }];
  expect(findContainingBlock('absolute', chain)).toBe('anim');
  expect(findContainingBlock('fixed', chain)).toBe('anim');
});

test('fixed ignores positioned ancestors', () => {
  expect(findContainingBlock('fixed', [{ name: 'card', position: 'relative' }])).toBe('viewport');
});

test('contain and will-change trap', () => {
  expect(findContainingBlock('fixed', [{ name: 'a', contain: 'content' }])).toBe('a');
  expect(findContainingBlock('fixed', [{ name: 'b', willChange: 'opacity, transform' }])).toBe('b');
  expect(findContainingBlock('fixed', [{ name: 'c', willChange: 'opacity' }])).toBe('viewport');
});

test('in-flow boxes use the nearest block-level ancestor', () => {
  const chain = [{ name: 'em', display: 'inline' }, { name: 'wrap', display: 'contents' }, { name: 'p', display: 'block' }];
  expect(findContainingBlock('static', chain)).toBe('p');
  expect(findContainingBlock('absolute', chain)).toBe('initial');
});
`,
          hints: [
            { ru: 'Вынесите проверку «запирающих» свойств в отдельную функцию и используйте её для `absolute` и `fixed`.', en: 'Put the "trapping" check in a separate function and use it for both `absolute` and `fixed`.' },
          ],
        },
      ],
    },
    {
      id: 'stacking-context',
      title: { ru: 'Контекст наложения и z-index', en: 'Stacking context and z-index' },
      summary: {
        ru: 'Почему z-index не глобальный, что создаёт контекст наложения и порядок отрисовки внутри него.',
        en: 'Why z-index is not global, what creates a stacking context and the paint order inside it.',
      },
      sources: [
        { title: 'MDN — Stacking context', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Positioned_layout/Stacking_context' },
        { title: 'CSS 2.2 — Appendix E: Elaborate description of stacking contexts', url: 'https://www.w3.org/TR/CSS22/zindex.html' },
      ],
      quiz: [
        {
          id: 'trapped-modal',
          kind: 'single',
          prompt: { ru: 'Окно `z-index: 9999` внутри `main` (`position: relative; z-index: 1`) рисуется под шапкой (`position: relative; z-index: 2`), соседней с `main`. Как исправить?', en: 'A `z-index: 9999` modal inside `main` (`position: relative; z-index: 1`) paints under a header (`position: relative; z-index: 2`) that is a sibling of `main`. How do you fix it?' },
          options: [
            { id: 'a', text: { ru: 'Вынести окно из `main` (портал) или открыть его в top layer', en: 'Move the modal out of `main` (a portal) or open it in the top layer' } },
            { id: 'b', text: { ru: 'Поставить окну `z-index: 99999`', en: 'Give the modal `z-index: 99999`' } },
            { id: 'c', text: { ru: 'Убрать `position` у окна', en: 'Remove `position` from the modal' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Внутри контекста `main` любой `z-index` окна не поднимет его выше уровня 1. Помогает только выход из этого контекста (или понижение шапки ниже `main`).',
            en: 'Inside `main`\'s context no modal `z-index` can lift it above level 1. Only leaving that context helps (or putting the header below `main`).',
          },
          difficulty: 2,
        },
        {
          id: 'creators',
          kind: 'multiple',
          prompt: { ru: 'Что создаёт контекст наложения?', en: 'What creates a stacking context?' },
          options: [
            { id: 'a', text: '`opacity: 0.99`' },
            { id: 'b', text: '`transform: translateZ(0)`' },
            { id: 'c', text: '`isolation: isolate`' },
            { id: 'd', text: { ru: '`position: relative` без `z-index`', en: '`position: relative` without `z-index`' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: '`relative` создаёт контекст только вместе с `z-index`, отличным от `auto`. Прозрачность меньше 1, трансформация и `isolation` создают его всегда.',
            en: '`relative` creates a context only together with a non-`auto` `z-index`. Opacity below 1, a transform and `isolation` always create one.',
          },
          difficulty: 1,
        },
        {
          id: 'no-z-order',
          kind: 'single',
          prompt: { ru: 'Два абсолютно позиционированных элемента без `z-index` перекрываются. Какой сверху?', en: 'Two absolutely positioned elements without `z-index` overlap. Which one is on top?' },
          options: [
            { id: 'a', text: { ru: 'Тот, что позже в DOM', en: 'The one later in the DOM' } },
            { id: 'b', text: { ru: 'Тот, что раньше в DOM', en: 'The one earlier in the DOM' } },
            { id: 'c', text: { ru: 'Тот, что больше по размеру', en: 'The larger one' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Позиционированные элементы с `z-index: auto` рисуются на шаге 6 в порядке DOM, поэтому поздний перекрывает ранний.',
            en: 'Positioned elements with `z-index: auto` are painted in step 6 in DOM order, so the later one covers the earlier one.',
          },
          difficulty: 1,
        },
        {
          id: 'flex-z',
          kind: 'single',
          prompt: { ru: 'Работает ли `z-index: 2` у flex-элемента без `position`?', en: 'Does `z-index: 2` work on a flex item without `position`?' },
          options: [
            { id: 'a', text: { ru: 'Да: у flex- и grid-элементов `z-index` работает и создаёт контекст наложения', en: 'Yes: on flex and grid items `z-index` works and creates a stacking context' } },
            { id: 'b', text: { ru: 'Нет, нужен `position: relative`', en: 'No, `position: relative` is needed' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Для flex- и grid-элементов `z-index` применяется без позиционирования. У обычных блоков в потоке без `position` он игнорируется.',
            en: 'For flex and grid items `z-index` applies without positioning. On regular in-flow blocks without `position` it is ignored.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'creates-stacking-context',
          title: { ru: 'Создаёт ли элемент контекст наложения', en: 'Does the element create a stacking context' },
          description: {
            ru: "Напишите `createsStackingContext(style, parentDisplay = 'block')`. `style` — объект вычисленных значений в camelCase (`position`, `zIndex`, `opacity`, `transform`, `filter`, `backdropFilter`, `perspective`, `clipPath`, `mask`, `mixBlendMode`, `isolation`, `willChange`, `contain`, `containerType`); отсутствующее свойство имеет начальное значение (`zIndex: 'auto'`, `opacity: 1`, `'none'`/`'normal'`/`'auto'`). Верните `true`, если:\n\n- `position` — `fixed` или `sticky`;\n- `position` — `absolute` или `relative`, и `zIndex` не `'auto'`;\n- `parentDisplay` — `flex`, `inline-flex`, `grid` или `inline-grid`, и `zIndex` не `'auto'`;\n- `opacity < 1`;\n- `transform`, `filter`, `backdropFilter`, `perspective`, `clipPath` или `mask` не `'none'`;\n- `mixBlendMode` не `'normal'`; `isolation === 'isolate'`;\n- `willChange` упоминает `transform`, `opacity`, `filter`, `perspective`, `isolation` или `z-index`;\n- `contain` содержит `layout`, `paint`, `strict` или `content`; `containerType` — `size` или `inline-size`.",
            en: "Write `createsStackingContext(style, parentDisplay = 'block')`. `style` is an object of computed values in camelCase (`position`, `zIndex`, `opacity`, `transform`, `filter`, `backdropFilter`, `perspective`, `clipPath`, `mask`, `mixBlendMode`, `isolation`, `willChange`, `contain`, `containerType`); a missing property has its initial value (`zIndex: 'auto'`, `opacity: 1`, `'none'`/`'normal'`/`'auto'`). Return `true` if:\n\n- `position` is `fixed` or `sticky`;\n- `position` is `absolute` or `relative` and `zIndex` is not `'auto'`;\n- `parentDisplay` is `flex`, `inline-flex`, `grid` or `inline-grid` and `zIndex` is not `'auto'`;\n- `opacity < 1`;\n- `transform`, `filter`, `backdropFilter`, `perspective`, `clipPath` or `mask` is not `'none'`;\n- `mixBlendMode` is not `'normal'`; `isolation === 'isolate'`;\n- `willChange` mentions `transform`, `opacity`, `filter`, `perspective`, `isolation` or `z-index`;\n- `contain` contains `layout`, `paint`, `strict` or `content`; `containerType` is `size` or `inline-size`.",
          },
          difficulty: 2,
          language: 'javascript',
          starter: "function createsStackingContext(style, parentDisplay = 'block') {\n  return style.zIndex !== undefined && style.zIndex !== 'auto';\n}\n",
          solution: `function createsStackingContext(style, parentDisplay = 'block') {
  const s = {
    position: 'static', zIndex: 'auto', opacity: 1, transform: 'none', filter: 'none', backdropFilter: 'none',
    perspective: 'none', clipPath: 'none', mask: 'none', mixBlendMode: 'normal', isolation: 'auto',
    willChange: 'auto', contain: 'none', containerType: 'normal', ...style,
  };
  const hasZ = s.zIndex !== 'auto';
  if (s.position === 'fixed' || s.position === 'sticky') return true;
  if ((s.position === 'absolute' || s.position === 'relative') && hasZ) return true;
  if (['flex', 'inline-flex', 'grid', 'inline-grid'].includes(parentDisplay) && hasZ) return true;
  if (Number(s.opacity) < 1) return true;
  if (['transform', 'filter', 'backdropFilter', 'perspective', 'clipPath', 'mask'].some((key) => s[key] !== 'none')) return true;
  if (s.mixBlendMode !== 'normal' || s.isolation === 'isolate') return true;
  if (/transform|opacity|filter|perspective|isolation|z-index/.test(s.willChange)) return true;
  if (/layout|paint|strict|content/.test(s.contain)) return true;
  return s.containerType === 'size' || s.containerType === 'inline-size';
}
`,
          tests: `
test('positioning rules', () => {
  expect(createsStackingContext({ position: 'relative' })).toBe(false);
  expect(createsStackingContext({ position: 'relative', zIndex: 0 })).toBe(true);
  expect(createsStackingContext({ position: 'sticky' })).toBe(true);
  expect(createsStackingContext({ position: 'fixed' })).toBe(true);
  expect(createsStackingContext({ zIndex: 5 })).toBe(false);
});

test('flex and grid items with z-index', () => {
  expect(createsStackingContext({ zIndex: 1 }, 'flex')).toBe(true);
  expect(createsStackingContext({ zIndex: 'auto' }, 'grid')).toBe(false);
});

test('visual effects', () => {
  expect(createsStackingContext({ opacity: 0.99 })).toBe(true);
  expect(createsStackingContext({ opacity: 1 })).toBe(false);
  expect(createsStackingContext({ transform: 'translateZ(0)' })).toBe(true);
  expect(createsStackingContext({ filter: 'blur(2px)' })).toBe(true);
  expect(createsStackingContext({ mixBlendMode: 'multiply' })).toBe(true);
  expect(createsStackingContext({ isolation: 'isolate' })).toBe(true);
});

test('will-change, contain and container queries', () => {
  expect(createsStackingContext({ willChange: 'transform' })).toBe(true);
  expect(createsStackingContext({ willChange: 'scroll-position' })).toBe(false);
  expect(createsStackingContext({ contain: 'paint' })).toBe(true);
  expect(createsStackingContext({ contain: 'style' })).toBe(false);
  expect(createsStackingContext({ containerType: 'inline-size' })).toBe(true);
});
`,
          hints: [
            { ru: 'Сначала объедините `style` с начальными значениями, затем проверяйте правила по одному.', en: 'First merge `style` with initial values, then check the rules one by one.' },
          ],
        },
      ],
    },
    {
      id: 'top-layer-anchor',
      title: { ru: 'Top layer и anchor positioning', en: 'The top layer and anchor positioning' },
      summary: {
        ru: 'Модальный dialog и popover в top layer, их встроенное поведение и привязка элементов через anchor positioning.',
        en: 'Modal dialogs and popovers in the top layer, their built-in behaviour and anchoring elements with anchor positioning.',
      },
      sources: [
        { title: 'MDN — Top layer', url: 'https://developer.mozilla.org/en-US/docs/Glossary/Top_layer' },
        { title: 'MDN — Popover API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Popover_API' },
        { title: 'MDN — CSS anchor positioning', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Anchor_positioning' },
      ],
      quiz: [
        {
          id: 'top-layer-z',
          kind: 'single',
          prompt: { ru: 'Модальный `<dialog>` открыт через `showModal()` внутри предка с `transform` и `overflow: hidden`. Что произойдёт?', en: 'A modal `<dialog>` is opened with `showModal()` inside an ancestor with `transform` and `overflow: hidden`. What happens?' },
          options: [
            { id: 'a', text: { ru: 'Диалог рисуется поверх всей страницы: top layer вне контекстов наложения и обрезки предков', en: 'The dialog paints above the whole page: the top layer is outside ancestors\' stacking contexts and clipping' } },
            { id: 'b', text: { ru: 'Диалог обрежется предком', en: 'The ancestor clips the dialog' } },
            { id: 'c', text: { ru: 'Нужен `z-index: 9999`', en: '`z-index: 9999` is required' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Элементы top layer рисуются отдельно, поверх документа; предки их не обрезают и не запирают.',
            en: 'Top-layer elements are painted separately, above the document; ancestors neither clip nor trap them.',
          },
          difficulty: 1,
        },
        {
          id: 'dialog-vs-popover',
          kind: 'multiple',
          prompt: { ru: 'Чем модальный `<dialog>` отличается от `popover="auto"`?', en: 'How does a modal `<dialog>` differ from `popover="auto"`?' },
          options: [
            { id: 'a', text: { ru: 'Модальный диалог делает остальную страницу инертной', en: 'A modal dialog makes the rest of the page inert' } },
            { id: 'b', text: { ru: 'Popover по умолчанию закрывается кликом снаружи', en: 'A popover closes on an outside click by default' } },
            { id: 'c', text: { ru: 'Только диалог попадает в top layer', en: 'Only the dialog goes into the top layer' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Оба попадают в top layer и закрываются по `Escape`. Различие — модальность и light dismiss.',
            en: 'Both go into the top layer and close on `Escape`. The difference is modality and light dismiss.',
          },
          difficulty: 2,
        },
        {
          id: 'anchor-fn',
          kind: 'single',
          prompt: { ru: 'Что означает `top: anchor(bottom)` у элемента с `position-anchor: --btn`?', en: 'What does `top: anchor(bottom)` mean on an element with `position-anchor: --btn`?' },
          options: [
            { id: 'a', text: { ru: 'Верхний край элемента совпадает с нижним краем якоря `--btn`', en: 'The element\'s top edge matches the bottom edge of the `--btn` anchor' } },
            { id: 'b', text: { ru: 'Элемент прилипает к низу viewport', en: 'The element sticks to the bottom of the viewport' } },
            { id: 'c', text: { ru: 'Якорь ставится под элементом', en: 'The anchor is placed below the element' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`anchor()` в свойствах смещения возвращает позицию указанного края якоря, поэтому меню встаёт сразу под кнопкой.',
            en: '`anchor()` in inset properties returns the position of the given anchor edge, so the menu sits right below the button.',
          },
          difficulty: 1,
        },
        {
          id: 'fallbacks',
          kind: 'single',
          prompt: { ru: 'Для чего `position-try-fallbacks: flip-block`?', en: 'What is `position-try-fallbacks: flip-block` for?' },
          options: [
            { id: 'a', text: { ru: 'Перевернуть элемент на другую сторону якоря по блочной оси, если он не помещается', en: 'Flip the element to the other side of the anchor on the block axis when it does not fit' } },
            { id: 'b', text: { ru: 'Отразить содержимое элемента зеркально', en: 'Mirror the element\'s content' } },
            { id: 'c', text: { ru: 'Анимировать появление', en: 'Animate the appearance' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Если меню переполняет viewport снизу, браузер пробует запасную позицию — над якорем. Раньше это делали библиотеки на JavaScript.',
            en: 'If the menu overflows the viewport at the bottom, the browser tries the fallback — above the anchor. JavaScript libraries used to do this.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'anchor-css',
          title: { ru: 'Меню, привязанное к кнопке', en: 'A menu anchored to a button' },
          description: {
            ru: 'Напишите CSS:\n\n1. `.trigger` объявляет якорь `--menu` через `anchor-name`.\n2. `.menu` — `position: absolute` (или `fixed`), `position-anchor: --menu`, и ставится под кнопкой: либо `top: anchor(bottom)` вместе с `left: anchor(left)`, либо `position-area: bottom` (допустимы варианты вроде `bottom span-right`).\n3. У `.menu` есть запасная позиция `position-try-fallbacks: flip-block`.\n4. `.menu::backdrop` не нужен; вместо этого задайте `.menu:popover-open` с `opacity: 1`.',
            en: 'Write CSS:\n\n1. `.trigger` declares the anchor `--menu` with `anchor-name`.\n2. `.menu` is `position: absolute` (or `fixed`), `position-anchor: --menu`, and sits below the button: either `top: anchor(bottom)` together with `left: anchor(left)`, or `position-area: bottom` (variants like `bottom span-right` are fine).\n3. `.menu` has a fallback `position-try-fallbacks: flip-block`.\n4. No `.menu::backdrop` is needed; instead set `.menu:popover-open` with `opacity: 1`.',
          },
          difficulty: 2,
          language: 'text',
          syntax: 'css',
          starter: '.trigger {\n}\n\n.menu {\n  position: absolute;\n}\n',
          solution: '.trigger {\n  anchor-name: --menu;\n}\n\n.menu {\n  position: absolute;\n  position-anchor: --menu;\n  top: anchor(bottom);\n  left: anchor(left);\n  position-try-fallbacks: flip-block;\n}\n\n.menu:popover-open {\n  opacity: 1;\n}\n',
          tests: `
const css = source.replace(/\\/\\*[\\s\\S]*?\\*\\//g, '');
const body = (selector) => {
  const m = new RegExp(selector + '\\\\s*\\\\{([^}]*)\\\\}').exec(css);
  return m ? m[1] : '';
};

test('trigger declares the anchor', () => {
  expect(body('\\\\.trigger')).toMatch(/anchor-name\\s*:\\s*--menu\\b/);
});

test('menu uses the anchor and sits below it', () => {
  const menu = body('\\\\.menu');
  expect(menu).toMatch(/position\\s*:\\s*(absolute|fixed)/);
  expect(menu).toMatch(/position-anchor\\s*:\\s*--menu\\b/);
  const insets = /top\\s*:\\s*anchor\\(\\s*bottom\\s*\\)/.test(menu) && /left\\s*:\\s*anchor\\(\\s*left\\s*\\)/.test(menu);
  const area = /position-area\\s*:\\s*bottom\\b/.test(menu);
  expect(insets || area).toBe(true);
});

test('fallback position', () => {
  expect(body('\\\\.menu')).toMatch(/position-try-fallbacks\\s*:\\s*flip-block/);
});

test('open state', () => {
  expect(body('\\\\.menu:popover-open')).toMatch(/opacity\\s*:\\s*1/);
});
`,
          hints: [
            { ru: 'Имя якоря — идентификатор с двумя дефисами, как у custom property.', en: 'An anchor name is a dashed identifier, like a custom property.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'transform-two-effects',
      kind: 'multiple',
      prompt: { ru: 'Что меняет добавление `transform: translateX(0)` предку?', en: 'What does adding `transform: translateX(0)` to an ancestor change?' },
      options: [
        { id: 'a', text: { ru: 'Создаёт контекст наложения', en: 'It creates a stacking context' } },
        { id: 'b', text: { ru: 'Становится containing block для `fixed`-потомков', en: 'It becomes the containing block for `fixed` descendants' } },
        { id: 'c', text: { ru: 'Становится containing block для `absolute`-потомков', en: 'It becomes the containing block for `absolute` descendants' } },
        { id: 'd', text: { ru: 'Сдвигает соседние элементы', en: 'It moves neighbouring elements' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Даже «нулевая» трансформация меняет наложение и containing block. На раскладку соседей `transform` не влияет.',
        en: 'Even a "zero" transform changes stacking and the containing block. `transform` does not affect the layout of neighbours.',
      },
      difficulty: 2,
    },
    {
      id: 'best-overlay',
      kind: 'single',
      prompt: { ru: 'Выпадающее меню обрезается `overflow: hidden` у карточки и уходит под соседний блок. Какое решение современнее всего?', en: 'A dropdown is clipped by a card\'s `overflow: hidden` and goes under a neighbour. What is the most modern fix?' },
      options: [
        { id: 'a', text: { ru: '`popover` + anchor positioning', en: '`popover` + anchor positioning' } },
        { id: 'b', text: { ru: '`z-index: 9999` у меню', en: '`z-index: 9999` on the menu' } },
        { id: 'c', text: { ru: 'Убрать `overflow: hidden` у всех предков', en: 'Remove `overflow: hidden` from every ancestor' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Popover в top layer не обрезается и не запирается, а anchor positioning держит его рядом с кнопкой. `z-index` не спасает от обрезки и чужих контекстов.',
        en: 'A popover in the top layer is neither clipped nor trapped, and anchor positioning keeps it next to the button. `z-index` cannot escape clipping or foreign contexts.',
      },
      difficulty: 2,
    },
    {
      id: 'negative-z',
      kind: 'single',
      prompt: { ru: 'Ребёнок с `position: absolute; z-index: -1` исчез за фоном родителя. Что исправит, не меняя z-index ребёнка?', en: 'A child with `position: absolute; z-index: -1` disappeared behind its parent\'s background. What fixes it without changing the child\'s z-index?' },
      options: [
        { id: 'a', text: { ru: 'Создать контекст наложения у родителя, например `isolation: isolate`', en: 'Create a stacking context on the parent, e.g. `isolation: isolate`' } },
        { id: 'b', text: { ru: '`position: relative` у родителя без `z-index`', en: '`position: relative` on the parent without `z-index`' } },
        { id: 'c', text: { ru: '`overflow: hidden` у родителя', en: '`overflow: hidden` on the parent' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Отрицательный z-index рисуется перед фоном элемента, образующего контекст. Если родитель контекст не образует, ребёнок уходит за его фон к внешнему контексту.',
        en: 'Negative z-index paints in front of the background of the element forming the context. If the parent forms no context, the child drops behind its background into the outer context.',
      },
      difficulty: 3,
    },
  ],
  tasks: [
    {
      id: 'paint-order',
      title: { ru: 'Порядок отрисовки контекстов', en: 'Stacking context paint order' },
      description: {
        ru: "Напишите `paintOrder(root)` — порядок отрисовки (снизу вверх) в упрощённой модели. Узел: `{ name, context?, z?, children? }`; `context: true` — узел создаёт контекст наложения с `z` (число, по умолчанию 0). Корень всегда образует контекст.\n\nДля контекста: сначала его собственное имя; затем его «участники» — обход потомков в порядке DOM, где узел с `context: true` — участник со своим `z`, и в его поддерево обход не заходит, а узел без контекста — участник с `z = 0`, и обход идёт в его детей. Участники сортируются **стабильно** по `z`. Участник-контекст разворачивается рекурсивно, обычный узел даёт только своё имя.",
        en: "Write `paintOrder(root)` — the paint order (bottom to top) in a simplified model. A node is `{ name, context?, z?, children? }`; `context: true` means the node creates a stacking context with `z` (a number, default 0). The root always forms a context.\n\nFor a context: first its own name; then its \"participants\" — a DOM-order walk of descendants where a node with `context: true` is a participant with its `z` and the walk does not enter its subtree, while a node without a context is a participant with `z = 0` and the walk continues into its children. Participants are **stably** sorted by `z`. A context participant expands recursively, a plain node yields just its name.",
      },
      difficulty: 3,
      language: 'javascript',
      starter: 'function paintOrder(root) {\n  const result = [];\n  (function walk(node) {\n    result.push(node.name);\n    (node.children ?? []).forEach(walk);\n  })(root);\n  return result;\n}\n',
      solution: `function paintOrder(root) {
  function paintContext(node) {
    const participants = [];
    (function collect(children) {
      for (const child of children ?? []) {
        if (child.context) {
          participants.push({ node: child, z: child.z ?? 0 });
        } else {
          participants.push({ node: child, z: 0 });
          collect(child.children);
        }
      }
    })(node.children);
    const sorted = participants.map((p, i) => ({ ...p, i })).sort((a, b) => a.z - b.z || a.i - b.i);
    const out = [node.name];
    for (const p of sorted) {
      if (p.node.context) out.push(...paintContext(p.node));
      else out.push(p.node.name);
    }
    return out;
  }
  return paintContext(root);
}
`,
      tests: `
test('a deep z-index cannot escape its context', () => {
  const root = {
    name: 'html',
    children: [
      { name: 'main', context: true, z: 1, children: [{ name: 'modal', context: true, z: 9999 }] },
      { name: 'header', context: true, z: 2 },
    ],
  };
  expect(paintOrder(root)).toEqual(['html', 'main', 'modal', 'header']);
});

test('negative z paints before plain siblings but after the context root', () => {
  const root = {
    name: 'card',
    children: [{ name: 'text' }, { name: 'decor', context: true, z: -1 }],
  };
  expect(paintOrder(root)).toEqual(['card', 'decor', 'text']);
});

test('non-context nodes are flattened into the parent context', () => {
  const root = {
    name: 'html',
    children: [
      { name: 'wrapper', children: [{ name: 'tooltip', context: true, z: 10 }] },
      { name: 'banner', context: true, z: 5 },
    ],
  };
  expect(paintOrder(root)).toEqual(['html', 'wrapper', 'banner', 'tooltip']);
});

test('equal z keeps DOM order', () => {
  const root = {
    name: 'html',
    children: [
      { name: 'a', context: true, z: 0, children: [{ name: 'a-child' }] },
      { name: 'b' },
      { name: 'c', context: true, z: 0 },
    ],
  };
  expect(paintOrder(root)).toEqual(['html', 'a', 'a-child', 'b', 'c']);
});
`,
      hints: [
        { ru: 'Отдельная функция для контекста: собрать участников, отсортировать по `z` с индексом для стабильности, развернуть рекурсивно.', en: 'A separate function per context: collect participants, sort by `z` with the index for stability, expand recursively.' },
      ],
    },
  ],
};
