import type { SectionDef } from '../../../types';

export const cascade: SectionDef = {
  id: 'cascade',
  title: { ru: 'Каскад, специфичность и слои', en: 'Cascade, specificity and layers' },
  summary: {
    ru: 'Как браузер выбирает победившее объявление: источники, слои, специфичность, наследование, современные селекторы.',
    en: 'How the browser picks the winning declaration: origins, layers, specificity, inheritance, modern selectors.',
  },
  articles: [
    {
      id: 'cascade-and-layers',
      title: { ru: 'Каскад и @layer', en: 'The cascade and @layer' },
      summary: {
        ru: 'Критерии каскада по порядку, источники и важность, каскадные слои и их порядок с `!important`.',
        en: 'The cascade criteria in order, origins and importance, cascade layers and their order with `!important`.',
      },
      sources: [
        { title: 'MDN — Introduction to the CSS cascade', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Introduction' },
        { title: 'MDN — Cascade layers', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Cascade_layers' },
        { title: 'CSS Cascading and Inheritance Level 5', url: 'https://www.w3.org/TR/css-cascade-5/' },
      ],
      quiz: [
        {
          id: 'layer-vs-specificity',
          kind: 'single',
          prompt: {
            ru: 'Какого цвета будет заголовок?\n\n```css\n@layer base, utilities;\n@layer base { #page .card h2 { color: navy; } }\n@layer utilities { .text-red { color: red; } }\n```\n\n```html\n<div id="page"><div class="card"><h2 class="text-red">Hi</h2></div></div>\n```',
            en: 'What colour is the heading?\n\n```css\n@layer base, utilities;\n@layer base { #page .card h2 { color: navy; } }\n@layer utilities { .text-red { color: red; } }\n```\n\n```html\n<div id="page"><div class="card"><h2 class="text-red">Hi</h2></div></div>\n```',
          },
          options: [
            { id: 'a', text: 'red' },
            { id: 'b', text: 'navy' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Слои сравниваются раньше специфичности: `utilities` объявлен позже `base`, поэтому побеждает, несмотря на ID в селекторе `base`.',
            en: 'Layers are compared before specificity: `utilities` is declared after `base`, so it wins despite the ID in the `base` selector.',
          },
          difficulty: 2,
        },
        {
          id: 'unlayered',
          kind: 'single',
          prompt: { ru: 'Обычное (без `!important`) правило вне слоёв конфликтует с правилом в слое `components`. Кто победит?', en: 'A normal (non-`!important`) unlayered rule conflicts with a rule in the `components` layer. Who wins?' },
          options: [
            { id: 'a', text: { ru: 'Правило вне слоёв', en: 'The unlayered rule' } },
            { id: 'b', text: { ru: 'Правило в слое', en: 'The layered rule' } },
            { id: 'c', text: { ru: 'То, у которого выше специфичность', en: 'The one with higher specificity' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Для обычных объявлений стили вне слоёв считаются последним, самым приоритетным слоем. С `!important` порядок переворачивается, и побеждает слой.',
            en: 'For normal declarations unlayered styles act as the last, highest-priority layer. With `!important` the order flips and the layer wins.',
          },
          difficulty: 2,
        },
        {
          id: 'important-origins',
          kind: 'single',
          prompt: { ru: 'Почему `!important` в пользовательских стилях побеждает `!important` автора сайта?', en: 'Why does a user `!important` beat a site author\'s `!important`?' },
          options: [
            { id: 'a', text: { ru: 'Для важных объявлений порядок источников обратный — чтобы пользователь мог переопределить сайт ради доступности', en: 'For important declarations the origin order is reversed — so users can override the site for accessibility' } },
            { id: 'b', text: { ru: 'Пользовательские стили всегда загружаются последними', en: 'User styles always load last' } },
            { id: 'c', text: { ru: 'У пользовательских селекторов выше специфичность', en: 'User selectors have higher specificity' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Обычные: author > user > UA. Важные: UA > user > author. Порядок загрузки и специфичность сравниваются позже источника.',
            en: 'Normal: author > user > UA. Important: UA > user > author. Load order and specificity are compared after origin.',
          },
          difficulty: 2,
        },
        {
          id: 'criteria-order',
          kind: 'multiple',
          prompt: { ru: 'Какие критерии каскада сравниваются **раньше** специфичности?', en: 'Which cascade criteria are compared **before** specificity?' },
          options: [
            { id: 'a', text: { ru: 'Источник и важность', en: 'Origin and importance' } },
            { id: 'b', text: { ru: 'Каскадные слои', en: 'Cascade layers' } },
            { id: 'c', text: { ru: 'Атрибут `style` (привязанные к элементу стили)', en: 'The `style` attribute (element-attached styles)' } },
            { id: 'd', text: { ru: 'Порядок появления', en: 'Order of appearance' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Порядок появления — последний критерий, он решает только при равной специфичности.',
            en: 'Order of appearance is the last criterion; it decides only when specificity ties.',
          },
          difficulty: 1,
        },
      ],
    },
    {
      id: 'specificity',
      title: { ru: 'Специфичность', en: 'Specificity' },
      summary: {
        ru: 'Тройка (A, B, C), функциональные псевдоклассы, вложенность и что лежит вне специфичности.',
        en: 'The (A, B, C) triple, functional pseudo-classes, nesting and what lies outside specificity.',
      },
      sources: [
        { title: 'MDN — Specificity', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Specificity' },
        { title: 'Selectors Level 4 — Calculating specificity', url: 'https://www.w3.org/TR/selectors-4/#specificity-rules' },
      ],
      quiz: [
        {
          id: 'id-vs-classes',
          kind: 'single',
          prompt: { ru: 'Что победит: `#a` или `.b.c.d.e.f.g.h.i.j.k.l` (11 классов)?', en: 'Which wins: `#a` or `.b.c.d.e.f.g.h.i.j.k.l` (11 classes)?' },
          options: [
            { id: 'a', text: '`#a`' },
            { id: 'b', text: { ru: 'Селектор из 11 классов', en: 'The 11-class selector' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Столбцы сравниваются слева направо и не переполняются: `(1,0,0)` больше `(0,11,0)`.',
            en: 'Columns are compared left to right and do not overflow: `(1,0,0)` is greater than `(0,11,0)`.',
          },
          difficulty: 1,
        },
        {
          id: 'is-where',
          kind: 'single',
          prompt: { ru: 'Какая специфичность у `:is(#main, .content) p` и `:where(#main, .content) p`?', en: 'What is the specificity of `:is(#main, .content) p` and `:where(#main, .content) p`?' },
          options: [
            { id: 'a', text: '(1,0,1) / (0,0,1)' },
            { id: 'b', text: '(0,1,1) / (0,0,1)' },
            { id: 'c', text: '(1,0,1) / (1,0,1)' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`:is()` берёт специфичность самого специфичного аргумента (`#main`) независимо от того, какой совпал. `:where()` всегда даёт ноль.',
            en: '`:is()` takes the most specific argument (`#main`) regardless of which one matched. `:where()` always contributes zero.',
          },
          difficulty: 2,
        },
        {
          id: 'inheritance-loses',
          kind: 'single',
          prompt: {
            ru: 'Какого цвета текст `<em>`?\n\n```css\n#post { color: red; }\nem { color: gray; }\n```\n\n```html\n<p id="post">Hello <em>world</em></p>\n```',
            en: 'What colour is the `<em>` text?\n\n```css\n#post { color: red; }\nem { color: gray; }\n```\n\n```html\n<p id="post">Hello <em>world</em></p>\n```',
          },
          options: [
            { id: 'a', text: 'gray' },
            { id: 'b', text: 'red' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'К `<em>` напрямую применяется `em { color: gray }`. Красный пришёл бы только наследованием, а унаследованное значение проигрывает любому прямому объявлению.',
            en: '`em { color: gray }` applies to `<em>` directly. Red would come only through inheritance, and an inherited value loses to any direct declaration.',
          },
          difficulty: 1,
        },
        {
          id: 'zero-weight',
          kind: 'multiple',
          prompt: { ru: 'Что не добавляет специфичности?', en: 'What adds no specificity?' },
          options: [
            { id: 'a', text: '`*`' },
            { id: 'b', text: { ru: 'Комбинаторы `>` и `+`', en: 'The `>` and `+` combinators' } },
            { id: 'c', text: '`:where(.x)`' },
            { id: 'd', text: '`::before`' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Псевдоэлемент `::before` считается в столбце C, как селектор типа.',
            en: 'The `::before` pseudo-element counts in column C, like a type selector.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'specificity-calculator',
          title: { ru: 'Калькулятор специфичности', en: 'Specificity calculator' },
          description: {
            ru: 'Напишите `specificity(selector)` для одного сложного селектора (без запятых на верхнем уровне). Верните массив `[a, b, c]`:\n\n- `a` — `#id`;\n- `b` — `.class`, `[attr]`, псевдоклассы;\n- `c` — селекторы типа, псевдоэлементы `::x` и устаревшие `:before`, `:after`, `:first-line`, `:first-letter`;\n- `*` и комбинаторы — ноль;\n- `:is()`, `:not()`, `:has()` — специфичность самого специфичного аргумента (аргументы через запятую);\n- `:where()` — ноль;\n- `:nth-child(… of S)` / `:nth-last-child(… of S)` — один псевдокласс плюс самый специфичный селектор из `S`.',
            en: 'Write `specificity(selector)` for one complex selector (no top-level commas). Return an array `[a, b, c]`:\n\n- `a` — `#id`;\n- `b` — `.class`, `[attr]`, pseudo-classes;\n- `c` — type selectors, `::x` pseudo-elements and the legacy `:before`, `:after`, `:first-line`, `:first-letter`;\n- `*` and combinators — zero;\n- `:is()`, `:not()`, `:has()` — the specificity of the most specific argument (arguments separated by commas);\n- `:where()` — zero;\n- `:nth-child(… of S)` / `:nth-last-child(… of S)` — one pseudo-class plus the most specific selector in `S`.',
          },
          difficulty: 3,
          language: 'javascript',
          starter: "function specificity(selector) {\n  const ids = (selector.match(/#/g) || []).length;\n  const classes = (selector.match(/\\./g) || []).length;\n  return [ids, classes, 0];\n}\n",
          solution: `function specificity(selector) {
  const s = selector.trim();
  const result = [0, 0, 0];
  const add = (sp) => {
    result[0] += sp[0];
    result[1] += sp[1];
    result[2] += sp[2];
  };
  const greater = (x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
  const maxOf = (list) => list.map(specificity).reduce((m, x) => (greater(x, m) > 0 ? x : m), [0, 0, 0]);
  const isIdent = (ch) => ch !== undefined && /[\\w-]/.test(ch);
  const skipIdent = (i) => {
    while (isIdent(s[i])) i++;
    return i;
  };
  const closing = (open) => {
    let depth = 0;
    for (let j = open; j < s.length; j++) {
      if (s[j] === '(') depth++;
      if (s[j] === ')' && --depth === 0) return j;
    }
    return s.length;
  };
  const splitTop = (text) => {
    const parts = [];
    let depth = 0;
    let start = 0;
    for (let j = 0; j < text.length; j++) {
      if (text[j] === '(') depth++;
      if (text[j] === ')') depth--;
      if (text[j] === ',' && depth === 0) {
        parts.push(text.slice(start, j));
        start = j + 1;
      }
    }
    parts.push(text.slice(start));
    return parts.map((p) => p.trim()).filter(Boolean);
  };
  const legacyElements = ['before', 'after', 'first-line', 'first-letter'];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (ch === '#') {
      result[0]++;
      i = skipIdent(i + 1);
    } else if (ch === '.') {
      result[1]++;
      i = skipIdent(i + 1);
    } else if (ch === '[') {
      result[1]++;
      i = s.indexOf(']', i) + 1;
    } else if (ch === ':' && s[i + 1] === ':') {
      result[2]++;
      i = skipIdent(i + 2);
      if (s[i] === '(') i = closing(i) + 1;
    } else if (ch === ':') {
      const start = i + 1;
      i = skipIdent(start);
      const name = s.slice(start, i).toLowerCase();
      let arg = null;
      if (s[i] === '(') {
        const end = closing(i);
        arg = s.slice(i + 1, end);
        i = end + 1;
      }
      if (legacyElements.includes(name)) result[2]++;
      else if (name === 'where') continue;
      else if (name === 'is' || name === 'not' || name === 'has') add(maxOf(splitTop(arg ?? '')));
      else if ((name === 'nth-child' || name === 'nth-last-child') && arg && /\\sof\\s/.test(arg)) {
        result[1]++;
        add(maxOf(splitTop(arg.slice(arg.search(/\\sof\\s/) + 4))));
      } else result[1]++;
    } else if (isIdent(ch)) {
      result[2]++;
      i = skipIdent(i);
    } else {
      i++;
    }
  }
  return result;
}
`,
          tests: `
test('basic selectors', () => {
  expect(specificity('*')).toEqual([0, 0, 0]);
  expect(specificity('li')).toEqual([0, 0, 1]);
  expect(specificity('ul li.active')).toEqual([0, 1, 2]);
  expect(specificity('#nav .item a:hover')).toEqual([1, 2, 1]);
});

test('attributes, pseudo-elements and combinators', () => {
  expect(specificity('a[href^="http"]::after')).toEqual([0, 1, 2]);
  expect(specificity('p:first-line')).toEqual([0, 0, 2]);
  expect(specificity('ul > li + li ~ li')).toEqual([0, 0, 4]);
  expect(specificity('input[type="text"]:focus')).toEqual([0, 2, 1]);
});

test(':is, :not and :has take the most specific argument', () => {
  expect(specificity(':is(#main, .content) p')).toEqual([1, 0, 1]);
  expect(specificity('.btn:not(.primary, .ghost)')).toEqual([0, 2, 0]);
  expect(specificity('.card:has(> img, #hero)')).toEqual([1, 1, 0]);
});

test(':where is zero', () => {
  expect(specificity(':where(#main, .content) p')).toEqual([0, 0, 1]);
  expect(specificity('.a:where(.b .c)')).toEqual([0, 1, 0]);
});

test(':nth-child with of', () => {
  expect(specificity('li:nth-child(2n+1)')).toEqual([0, 1, 1]);
  expect(specificity(':nth-child(2 of .item, #x)')).toEqual([1, 1, 0]);
});
`,
          hints: [
            { ru: 'Сканируйте строку посимвольно; для функциональных псевдоклассов найдите парную скобку и вызовите `specificity` рекурсивно для каждого аргумента.', en: 'Scan character by character; for functional pseudo-classes find the matching parenthesis and call `specificity` recursively for each argument.' },
          ],
        },
      ],
    },
    {
      id: 'inheritance-and-custom-properties',
      title: { ru: 'Наследование и custom properties', en: 'Inheritance and custom properties' },
      summary: {
        ru: 'Что наследуется, глобальные ключевые слова, custom properties, invalid at computed-value time и @property.',
        en: 'What inherits, global keywords, custom properties, invalid at computed-value time and @property.',
      },
      sources: [
        { title: 'MDN — Inheritance', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Inheritance' },
        { title: 'MDN — Using CSS custom properties', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties' },
        { title: 'MDN — @property', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@property' },
      ],
      quiz: [
        {
          id: 'unset',
          kind: 'single',
          prompt: { ru: 'Чему равно `margin: unset`?', en: 'What does `margin: unset` resolve to?' },
          options: [
            { id: 'a', text: { ru: 'Начальному значению `0`, потому что `margin` не наследуется', en: 'The initial value `0`, because `margin` is not inherited' } },
            { id: 'b', text: { ru: 'Отступу родителя', en: 'The parent\'s margin' } },
            { id: 'c', text: { ru: 'Стилю браузера по умолчанию', en: 'The browser default style' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`unset` = `inherit` для наследуемых и `initial` для ненаследуемых свойств. К стилям браузера откатывает `revert`.',
            en: '`unset` = `inherit` for inherited properties and `initial` for the rest. Rolling back to browser styles is `revert`.',
          },
          difficulty: 1,
        },
        {
          id: 'line-height',
          kind: 'single',
          prompt: { ru: 'У родителя `font-size: 16px; line-height: 150%`, у ребёнка `font-size: 32px`. Какой `line-height` у ребёнка?', en: 'The parent has `font-size: 16px; line-height: 150%`, the child has `font-size: 32px`. What is the child\'s `line-height`?' },
          options: [
            { id: 'a', text: '24px' },
            { id: 'b', text: '48px' },
            { id: 'c', text: '1.5' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Процент вычисляется у родителя в длину 24px, и наследуется уже она. С безразмерным `1.5` ребёнок получил бы 48px.',
            en: 'The percentage is computed on the parent into a 24px length, and that length is inherited. With a unitless `1.5` the child would get 48px.',
          },
          difficulty: 2,
        },
        {
          id: 'invalid-var',
          kind: 'single',
          prompt: {
            ru: 'Какой будет ширина `.box`?\n\n```css\n.box { width: 200px; }\n.box { --w: red; width: var(--w); }\n```',
            en: 'What is the width of `.box`?\n\n```css\n.box { width: 200px; }\n.box { --w: red; width: var(--w); }\n```',
          },
          options: [
            { id: 'a', text: { ru: '`auto` — объявление недопустимо на этапе вычисленного значения, свойство ведёт себя как `unset`', en: '`auto` — the declaration is invalid at computed-value time, so the property acts as `unset`' } },
            { id: 'b', text: '`200px`' },
            { id: 'c', text: '`0`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'На этапе разбора `var()` выглядит допустимым, поэтому второе объявление побеждает в каскаде. Ошибка обнаруживается позже, и откатиться к `200px` уже нельзя: `width` становится `unset`, то есть `auto`.',
            en: 'At parse time `var()` looks valid, so the second declaration wins the cascade. The error is found later, when falling back to `200px` is no longer possible: `width` becomes `unset`, i.e. `auto`.',
          },
          difficulty: 3,
        },
        {
          id: 'property-rule',
          kind: 'multiple',
          prompt: { ru: 'Что даёт регистрация через `@property`?', en: 'What does registering with `@property` give?' },
          options: [
            { id: 'a', text: { ru: 'Плавную анимацию и transition значения', en: 'Smooth animation and transitions of the value' } },
            { id: 'b', text: { ru: 'Проверку типа по `syntax`', en: 'Type checking by `syntax`' } },
            { id: 'c', text: { ru: 'Управление наследованием через `inherits`', en: 'Control over inheritance via `inherits`' } },
            { id: 'd', text: { ru: 'Глобальную область видимости вне каскада', en: 'Global scope outside the cascade' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Зарегистрированное свойство по-прежнему участвует в каскаде; меняется знание браузера о его типе.',
            en: 'A registered property still takes part in the cascade; what changes is the browser knowing its type.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'resolve-inherited',
          title: { ru: 'Вычисление наследуемого значения', en: 'Resolving inherited values' },
          description: {
            ru: "Напишите `resolveProperty(chain, property)`. `chain` — массив объектов с объявленными (уже победившими в каскаде) значениями от корня к элементу, например `[{ color: 'red' }, {}, { color: 'unset' }]`. `property` — `{ name, inherited, initial }`. Идите от корня, для каждого элемента:\n\n- нет объявления — значение родителя, если свойство наследуемое, иначе `initial`;\n- `'inherit'` — значение родителя;\n- `'initial'` — `initial`;\n- `'unset'` — как отсутствие объявления;\n- иначе — объявленное значение.\n\nУ корня «значение родителя» — `initial`. Верните значение для последнего элемента.",
            en: "Write `resolveProperty(chain, property)`. `chain` is an array of objects with declared (already cascade-winning) values from the root to the element, e.g. `[{ color: 'red' }, {}, { color: 'unset' }]`. `property` is `{ name, inherited, initial }`. Walk from the root, for each element:\n\n- no declaration — the parent's value if the property is inherited, otherwise `initial`;\n- `'inherit'` — the parent's value;\n- `'initial'` — `initial`;\n- `'unset'` — the same as no declaration;\n- otherwise — the declared value.\n\nFor the root the \"parent's value\" is `initial`. Return the value for the last element.",
          },
          difficulty: 2,
          language: 'javascript',
          starter: "function resolveProperty(chain, property) {\n  const last = chain[chain.length - 1][property.name];\n  return last ?? property.initial;\n}\n",
          solution: `function resolveProperty(chain, property) {
  let parent = property.initial;
  for (const element of chain) {
    const declared = element[property.name];
    const missing = declared === undefined || declared === 'unset';
    let value;
    if (missing) value = property.inherited ? parent : property.initial;
    else if (declared === 'inherit') value = parent;
    else if (declared === 'initial') value = property.initial;
    else value = declared;
    parent = value;
  }
  return parent;
}
`,
          tests: `
const color = { name: 'color', inherited: true, initial: 'canvastext' };
const margin = { name: 'margin', inherited: false, initial: '0' };

test('inherited property flows down', () => {
  expect(resolveProperty([{ color: 'red' }, {}, {}], color)).toBe('red');
});

test('non-inherited property falls back to initial', () => {
  expect(resolveProperty([{ margin: '8px' }, {}], margin)).toBe('0');
});

test('inherit forces inheritance', () => {
  expect(resolveProperty([{ margin: '8px' }, { margin: 'inherit' }], margin)).toBe('8px');
});

test('initial and unset', () => {
  expect(resolveProperty([{ color: 'red' }, { color: 'initial' }], color)).toBe('canvastext');
  expect(resolveProperty([{ color: 'red' }, { color: 'blue' }, { color: 'unset' }], color)).toBe('blue');
  expect(resolveProperty([{ margin: '8px' }, { margin: 'unset' }], margin)).toBe('0');
});

test('root inherit uses the initial value', () => {
  expect(resolveProperty([{ color: 'inherit' }], color)).toBe('canvastext');
});
`,
          hints: [
            { ru: 'Держите «значение родителя» в переменной и обновляйте её на каждом шаге.', en: 'Keep the "parent value" in a variable and update it at every step.' },
          ],
        },
      ],
    },
    {
      id: 'modern-selectors',
      title: { ru: ':has, :is, :where и вложенность', en: ':has, :is, :where and nesting' },
      summary: {
        ru: 'Реляционный `:has()`, прощающие списки `:is()`/`:where()`, `:not()` со списком и нативная вложенность.',
        en: 'The relational `:has()`, forgiving `:is()`/`:where()` lists, `:not()` with a list and native nesting.',
      },
      sources: [
        { title: 'MDN — :has()', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:has' },
        { title: 'MDN — :is()', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:is' },
        { title: 'MDN — CSS nesting', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Nesting' },
      ],
      quiz: [
        {
          id: 'has-sibling',
          kind: 'single',
          prompt: { ru: 'Что выбирает `h2:has(+ p)`?', en: 'What does `h2:has(+ p)` select?' },
          options: [
            { id: 'a', text: { ru: '`h2`, сразу за которым идёт `p`', en: 'An `h2` immediately followed by a `p`' } },
            { id: 'b', text: { ru: '`p`, идущий сразу за `h2`', en: 'A `p` immediately after an `h2`' } },
            { id: 'c', text: { ru: '`h2`, внутри которого есть `p`', en: 'An `h2` that contains a `p`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Субъект селектора — `h2`; аргумент `:has()` проверяется относительно него. Без `+` (`h2:has(p)`) проверялись бы потомки.',
            en: 'The subject is the `h2`; the `:has()` argument is checked relative to it. Without `+` (`h2:has(p)`) descendants would be checked.',
          },
          difficulty: 1,
        },
        {
          id: 'forgiving',
          kind: 'single',
          prompt: { ru: 'Что будет с правилом `a:hover, b:unknown-pseudo { color: red }`?', en: 'What happens to the rule `a:hover, b:unknown-pseudo { color: red }`?' },
          options: [
            { id: 'a', text: { ru: 'Всё правило отбрасывается', en: 'The whole rule is dropped' } },
            { id: 'b', text: { ru: 'Применяется только к `a:hover`', en: 'It applies only to `a:hover`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Обычный список селекторов не прощает ошибок. Внутри `:is(a:hover, b:unknown-pseudo)` недопустимая часть просто игнорировалась бы.',
            en: 'A plain selector list is not forgiving. Inside `:is(a:hover, b:unknown-pseudo)` the invalid part would just be ignored.',
          },
          difficulty: 2,
        },
        {
          id: 'nesting-bem',
          kind: 'single',
          prompt: { ru: 'Работает ли в нативной вложенности CSS `.card { &__title { … } }` как `.card__title`?', en: 'Does `.card { &__title { … } }` work as `.card__title` in native CSS nesting?' },
          options: [
            { id: 'a', text: { ru: 'Нет: склейка строк — возможность Sass, а не CSS', en: 'No: string concatenation is a Sass feature, not CSS' } },
            { id: 'b', text: { ru: 'Да, так же как в Sass', en: 'Yes, exactly as in Sass' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В CSS `&` — это ссылка на селектор родителя как `:is(...)`, а не текстовая подстановка.',
            en: 'In CSS `&` references the parent selector as `:is(...)`, not a text substitution.',
          },
          difficulty: 2,
        },
        {
          id: 'where-use',
          kind: 'multiple',
          prompt: { ru: 'Когда уместен `:where()`?', en: 'When is `:where()` appropriate?' },
          options: [
            { id: 'a', text: { ru: 'Стили по умолчанию в библиотеке, которые пользователь легко переопределит', en: 'Library default styles that users can easily override' } },
            { id: 'b', text: { ru: 'Сброс стилей (reset)', en: 'A CSS reset' } },
            { id: 'c', text: { ru: 'Правило, которое обязано побеждать все остальные', en: 'A rule that must beat all others' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Нулевая специфичность делает правило самым слабым. Чтобы правило побеждало, нужны слои или большая специфичность.',
            en: 'Zero specificity makes a rule the weakest. To make a rule win you need layers or higher specificity.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'modern-selectors-css',
          title: { ru: 'Современные селекторы', en: 'Modern selectors' },
          description: {
            ru: 'Напишите CSS:\n\n1. `.card`, внутри которого есть `img`, получает `display: grid` — через `:has()`.\n2. `label`, за которым **сразу** идёт обязательное поле (`input:required` или `input[required]`), получает `font-weight: 600` — через `:has()`.\n3. Списки `ul` и `ol` внутри `.prose` получают `margin: 0` с **нулевой специфичностью** — через `:where()` (например, `:where(.prose ul, .prose ol)` или `:where(.prose) :where(ul, ol)` — во втором случае специфичность тоже нулевая).',
            en: 'Write CSS:\n\n1. A `.card` that contains an `img` gets `display: grid` — using `:has()`.\n2. A `label` **immediately** followed by a required field (`input:required` or `input[required]`) gets `font-weight: 600` — using `:has()`.\n3. `ul` and `ol` lists inside `.prose` get `margin: 0` with **zero specificity** — using `:where()` (for example `:where(.prose ul, .prose ol)` or `:where(.prose) :where(ul, ol)` — the latter is zero as well).',
          },
          difficulty: 1,
          language: 'text',
          syntax: 'css',
          starter: '/* 1. card with an image */\n\n/* 2. label before a required input */\n\n/* 3. zero-specificity list reset */\n',
          solution: '.card:has(img) {\n  display: grid;\n}\n\nlabel:has(+ input:required) {\n  font-weight: 600;\n}\n\n:where(.prose ul, .prose ol) {\n  margin: 0;\n}\n',
          tests: `
const css = source.replace(/\\/\\*[\\s\\S]*?\\*\\//g, '');

test('card with an image uses :has()', () => {
  expect(css).toMatch(/\\.card:has\\(\\s*img\\s*\\)\\s*\\{[^}]*display\\s*:\\s*grid/);
});

test('label immediately before a required input', () => {
  expect(css).toMatch(/label:has\\(\\s*\\+\\s*input(:required|\\[required\\])\\s*\\)\\s*\\{[^}]*font-weight\\s*:\\s*600/);
});

test('list reset has zero specificity', () => {
  const single = /:where\\(\\s*\\.prose\\s+(ul|ol)\\s*,\\s*\\.prose\\s+(ul|ol)\\s*\\)\\s*\\{[^}]*margin\\s*:\\s*0/;
  const split = /:where\\(\\s*\\.prose\\s*\\)\\s*:where\\(\\s*(ul|ol)\\s*,\\s*(ul|ol)\\s*\\)\\s*\\{[^}]*margin\\s*:\\s*0/;
  expect(single.test(css) || split.test(css)).toBe(true);
});
`,
          hints: [
            { ru: 'Соседний комбинатор внутри `:has()` пишется в начале аргумента: `:has(+ input)`.', en: 'The sibling combinator inside `:has()` goes at the start of the argument: `:has(+ input)`.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'inline-vs-important',
      kind: 'single',
      prompt: {
        ru: 'Какого цвета кнопка?\n\n```html\n<button class="btn" style="color: blue">OK</button>\n```\n\n```css\n.btn { color: red !important; }\n```',
        en: 'What colour is the button?\n\n```html\n<button class="btn" style="color: blue">OK</button>\n```\n\n```css\n.btn { color: red !important; }\n```',
      },
      options: [
        { id: 'a', text: 'red' },
        { id: 'b', text: 'blue' },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Важность сравнивается раньше привязки к элементу: `!important` автора сильнее обычного встроенного стиля. Только `style="color: blue !important"` вернул бы синий.',
        en: 'Importance is compared before element attachment: an author `!important` beats a normal inline style. Only `style="color: blue !important"` would bring back blue.',
      },
      difficulty: 2,
    },
    {
      id: 'layered-reset-where',
      kind: 'multiple',
      prompt: { ru: 'Как сделать, чтобы стили библиотеки легко переопределялись стилями приложения?', en: 'How do you make library styles easy to override with app styles?' },
      options: [
        { id: 'a', text: { ru: 'Импортировать библиотеку в ранний слой: `@import url(lib.css) layer(vendor)`', en: 'Import the library into an early layer: `@import url(lib.css) layer(vendor)`' } },
        { id: 'b', text: { ru: 'Обернуть селекторы библиотеки в `:where()`', en: 'Wrap the library selectors in `:where()`' } },
        { id: 'c', text: { ru: 'Добавить `!important` в стили библиотеки', en: 'Add `!important` to the library styles' } },
        { id: 'd', text: { ru: 'Поднять специфичность библиотеки через ID', en: 'Raise the library specificity with IDs' } },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: 'Ранний слой проигрывает поздним слоям и стилям вне слоёв, `:where()` обнуляет специфичность. `!important` и ID делают переопределение труднее.',
        en: 'An early layer loses to later layers and unlayered styles, `:where()` zeroes specificity. `!important` and IDs make overriding harder.',
      },
      difficulty: 2,
    },
    {
      id: 'theme-custom-props',
      kind: 'single',
      prompt: { ru: 'Почему темы удобно строить на custom properties, а не на переменных Sass?', en: 'Why are themes easier with custom properties than with Sass variables?' },
      options: [
        { id: 'a', text: { ru: 'Custom properties наследуются и меняются во время работы для поддерева, а переменные Sass исчезают после сборки', en: 'Custom properties inherit and can change at runtime for a subtree, while Sass variables vanish after the build' } },
        { id: 'b', text: { ru: 'Custom properties имеют более высокую специфичность', en: 'Custom properties have higher specificity' } },
        { id: 'c', text: { ru: 'Переменные Sass не поддерживают цвета', en: 'Sass variables do not support colours' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Переопределение `--brand` на `.dark` меняет все использования внутри без перекомпиляции. У custom properties нет особой специфичности — она у селектора, где их объявили.',
        en: 'Redefining `--brand` on `.dark` changes every usage inside without recompiling. Custom properties have no special specificity — it belongs to the selector that declares them.',
      },
      difficulty: 1,
    },
  ],
  tasks: [
    {
      id: 'resolve-cascade',
      title: { ru: 'Кто победит в каскаде', en: 'Who wins the cascade' },
      description: {
        ru: "Напишите `resolveCascade(declarations, layerOrder)`, возвращающую `value` победившего объявления. Объявление: `{ value, origin, important?, inline?, layer?, specificity, order }`, где `origin` — `'user-agent'`, `'user'` или `'author'`, `layer` — имя из `layerOrder` или отсутствует (вне слоёв), `specificity` — `[a, b, c]`, `order` — порядок появления.\n\nСравнивайте по порядку:\n\n1. Источник и важность: обычные UA < обычные user < обычные author < важные author < важные user < важные UA.\n2. `inline: true` сильнее, чем без него.\n3. Слои: для обычных — поздний слой в `layerOrder` сильнее раннего, вне слоёв — сильнее всех; для важных — наоборот: ранний слой сильнее, вне слоёв — слабее всех.\n4. Специфичность по столбцам.\n5. Больший `order`.",
        en: "Write `resolveCascade(declarations, layerOrder)` returning the `value` of the winning declaration. A declaration is `{ value, origin, important?, inline?, layer?, specificity, order }` where `origin` is `'user-agent'`, `'user'` or `'author'`, `layer` is a name from `layerOrder` or missing (unlayered), `specificity` is `[a, b, c]` and `order` is the order of appearance.\n\nCompare in this order:\n\n1. Origin and importance: normal UA < normal user < normal author < important author < important user < important UA.\n2. `inline: true` beats no inline.\n3. Layers: for normal declarations a later layer in `layerOrder` beats an earlier one and unlayered beats all; for important ones it is reversed: an earlier layer is stronger and unlayered is the weakest.\n4. Specificity column by column.\n5. The larger `order`.",
      },
      difficulty: 3,
      language: 'javascript',
      starter: "function resolveCascade(declarations, layerOrder) {\n  const sorted = [...declarations].sort((x, y) => x.order - y.order);\n  return sorted[sorted.length - 1].value;\n}\n",
      solution: `function resolveCascade(declarations, layerOrder) {
  const originRank = (d) => {
    const normal = { 'user-agent': 0, user: 1, author: 2 };
    const important = { author: 3, user: 4, 'user-agent': 5 };
    return d.important ? important[d.origin] : normal[d.origin];
  };
  const layerRank = (d) => {
    const total = layerOrder.length;
    const index = d.layer == null ? -1 : layerOrder.indexOf(d.layer);
    if (!d.important) return index === -1 ? total : index;
    return index === -1 ? -1 : total - index;
  };
  const keys = (d) => [originRank(d), d.inline ? 1 : 0, layerRank(d), ...d.specificity, d.order];
  const compare = (x, y) => {
    const kx = keys(x);
    const ky = keys(y);
    for (let i = 0; i < kx.length; i++) {
      if (kx[i] !== ky[i]) return kx[i] - ky[i];
    }
    return 0;
  };
  return declarations.reduce((best, d) => (compare(d, best) > 0 ? d : best)).value;
}
`,
      tests: `
const layers = ['reset', 'components', 'utilities'];
const d = (value, extra) => ({ value, origin: 'author', specificity: [0, 1, 0], order: 0, ...extra });

test('specificity then order', () => {
  expect(resolveCascade([d('a', { specificity: [0, 2, 0], order: 1 }), d('b', { order: 2 })], layers)).toBe('a');
  expect(resolveCascade([d('a', { order: 1 }), d('b', { order: 2 })], layers)).toBe('b');
});

test('later layer beats specificity, unlayered beats layers', () => {
  const comp = d('comp', { layer: 'components', specificity: [1, 2, 0], order: 1 });
  const util = d('util', { layer: 'utilities', order: 0 });
  expect(resolveCascade([comp, util], layers)).toBe('util');
  expect(resolveCascade([util, d('plain', { specificity: [0, 0, 1] })], layers)).toBe('plain');
});

test('important reverses layer order', () => {
  const reset = d('reset', { layer: 'reset', important: true });
  const util = d('util', { layer: 'utilities', important: true, order: 5 });
  const plain = d('plain', { important: true, specificity: [1, 0, 0], order: 9 });
  expect(resolveCascade([util, reset, plain], layers)).toBe('reset');
});

test('origins and importance', () => {
  const ua = { value: 'ua', origin: 'user-agent', specificity: [0, 0, 1], order: 0 };
  const user = { value: 'user', origin: 'user', specificity: [0, 0, 1], order: 0 };
  const author = d('author');
  expect(resolveCascade([ua, user, author], layers)).toBe('author');
  expect(resolveCascade([{ ...user, important: true }, d('authorImportant', { important: true })], layers)).toBe('user');
});

test('inline beats selectors but not author !important', () => {
  const inline = d('inline', { inline: true, specificity: [0, 0, 0] });
  expect(resolveCascade([d('id', { specificity: [1, 0, 0] }), inline], layers)).toBe('inline');
  expect(resolveCascade([inline, d('imp', { important: true })], layers)).toBe('imp');
});
`,
      hints: [
        { ru: 'Сведите каждое объявление к массиву ключей `[источник, inline, слой, a, b, c, order]` и сравнивайте их лексикографически.', en: 'Reduce each declaration to a key array `[origin, inline, layer, a, b, c, order]` and compare them lexicographically.' },
      ],
    },
  ],
};
