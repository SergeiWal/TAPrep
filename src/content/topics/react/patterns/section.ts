import type { SectionDef } from '../../../types';

export const patterns: SectionDef = {
  id: 'patterns',
  title: { ru: 'Паттерны, производительность и тесты', en: 'Patterns, performance and testing' },
  summary: {
    ru: 'Compound components, render props, HOC, кастомные хуки, слоты, порталы, профилирование и тестирование.',
    en: 'Compound components, render props, HOC, custom hooks, slots, portals, profiling and testing.',
  },
  articles: [
    {
      id: 'component-patterns',
      title: { ru: 'Паттерны компонентов', en: 'Component patterns' },
      summary: {
        ru: 'Compound components, render props, HOC и кастомные хуки: что решает каждый и чего стоит.',
        en: 'Compound components, render props, HOC and custom hooks: what each solves and what it costs.',
      },
      sources: [
        { title: 'react.dev — Reusing Logic with Custom Hooks', url: 'https://react.dev/learn/reusing-logic-with-custom-hooks' },
        { title: 'legacy.reactjs.org — Higher-Order Components', url: 'https://legacy.reactjs.org/docs/higher-order-components.html' },
        { title: 'legacy.reactjs.org — Render Props', url: 'https://legacy.reactjs.org/docs/render-props.html' },
      ],
      quiz: [
        {
          id: 'hoc-in-render',
          kind: 'single',
          prompt: { ru: 'Почему `const Enhanced = withLogger(Child)` нельзя писать внутри рендера компонента?', en: 'Why must `const Enhanced = withLogger(Child)` not be written inside a component\'s render?' },
          options: [
            { id: 'a', text: { ru: 'Каждый рендер создаёт новый тип, и поддерево перемонтируется с потерей состояния', en: 'Every render creates a new type, so the subtree remounts and loses state' } },
            { id: 'b', text: { ru: 'HOC нельзя вызывать с аргументами', en: 'HOCs cannot be called with arguments' } },
            { id: 'c', text: { ru: 'Это запрещено синтаксисом JSX', en: 'JSX syntax forbids it' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Reconciliation сравнивает тип по ссылке. Новый тип на каждом рендере означает размонтирование и монтирование заново.',
            en: 'Reconciliation compares the type by reference. A new type each render means unmounting and mounting again.',
          },
          difficulty: 2,
        },
        {
          id: 'compound-state',
          kind: 'single',
          prompt: { ru: 'Как compound components (`<Tabs>`, `<Tabs.Tab>`, `<Tabs.Panel>`) обычно делят состояние?', en: 'How do compound components (`<Tabs>`, `<Tabs.Tab>`, `<Tabs.Panel>`) usually share state?' },
          options: [
            { id: 'a', text: { ru: 'Через контекст, который предоставляет родитель', en: 'Through context provided by the parent' } },
            { id: 'b', text: { ru: 'Через глобальные переменные модуля', en: 'Through module global variables' } },
            { id: 'c', text: { ru: 'Через `cloneElement` с каждым ребёнком', en: 'Through `cloneElement` on each child' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Контекст работает при любой вложенности и порядке детей. `cloneElement` ломается при обёртках, а глобальные переменные смешали бы состояние разных экземпляров.',
            en: 'Context works at any nesting and child order. `cloneElement` breaks with wrappers, and globals would mix the state of different instances.',
          },
          difficulty: 1,
        },
        {
          id: 'render-prop-memo',
          kind: 'single',
          prompt: { ru: 'Какой недостаток у встроенного render prop `render={(x) => <Row x={x} />}`, если получатель обёрнут в `memo`?', en: 'What is the drawback of an inline render prop `render={(x) => <Row x={x} />}` when the receiver is wrapped in `memo`?' },
          options: [
            { id: 'a', text: { ru: 'Новая функция на каждом рендере проваливает сравнение props', en: 'A new function every render fails the props comparison' } },
            { id: 'b', text: { ru: 'Render props не работают с `memo`', en: 'Render props do not work with `memo`' } },
            { id: 'c', text: { ru: 'Функция вызывается дважды', en: 'The function is called twice' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Встроенная функция — новая ссылка, поэтому `memo` всегда видит изменившийся проп. Помогают `useCallback` или React Compiler.',
            en: 'An inline function is a new reference, so `memo` always sees a changed prop. `useCallback` or the React Compiler help.',
          },
          difficulty: 2,
        },
        {
          id: 'hooks-replaced',
          kind: 'multiple',
          prompt: { ru: 'Какие недостатки HOC устраняют кастомные хуки?', en: 'Which HOC drawbacks do custom hooks remove?' },
          options: [
            { id: 'a', text: { ru: 'Лишние уровни обёрток в дереве', en: 'Extra wrapper levels in the tree' } },
            { id: 'b', text: { ru: 'Конфликты имён внедряемых props', en: 'Name collisions of injected props' } },
            { id: 'c', text: { ru: 'Неявное происхождение данных', en: 'Implicit origin of data' } },
            { id: 'd', text: { ru: 'Возможность использовать в классовых компонентах', en: 'The ability to use them in class components' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Хук возвращает значения явно, в переменные с выбранными вами именами, и не добавляет узлов. Зато хуки работают только в функциональных компонентах.',
            en: 'A hook returns values explicitly into variables you name and adds no nodes. But hooks work only in function components.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'compose-hocs',
          title: { ru: 'compose для HOC', en: 'compose for HOCs' },
          description: {
            ru: 'Напишите `compose(...hocs)`, возвращающую функцию от компонента: `compose(a, b, c)(C)` должно быть равно `a(b(c(C)))`. Без аргументов `compose()` возвращает компонент без изменений. Компоненты в тестах — функции от props, возвращающие строку.',
            en: 'Write `compose(...hocs)` returning a function of a component: `compose(a, b, c)(C)` must equal `a(b(c(C)))`. With no arguments `compose()` returns the component unchanged. Components in the tests are functions of props returning a string.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function compose(...hocs) {\n  return (Component) => hocs.reduce((acc, hoc) => hoc(acc), Component);\n}\n',
          solution: 'function compose(...hocs) {\n  return (Component) => hocs.reduceRight((acc, hoc) => hoc(acc), Component);\n}\n',
          tests: `
function makeHoc(label) {
  return (Component) => {
    const Wrapped = (props) => label + '(' + Component(props) + ')';
    Wrapped.displayName = 'with' + label + '(' + (Component.displayName || Component.name) + ')';
    return Wrapped;
  };
}
const withA = makeHoc('A');
const withB = makeHoc('B');
const withC = makeHoc('C');
function Hello({ name }) {
  return 'Hello ' + name;
}

test('applies right to left', () => {
  const Enhanced = compose(withA, withB, withC)(Hello);
  expect(Enhanced({ name: 'Ann' })).toBe('A(B(C(Hello Ann)))');
});

test('displayName shows the nesting', () => {
  expect(compose(withA, withB)(Hello).displayName).toBe('withA(withB(Hello))');
});

test('no HOCs returns the component itself', () => {
  expect(compose()(Hello)).toBe(Hello);
});
`,
          hints: [
            { ru: 'Самый правый HOC должен обернуть компонент первым — `reduceRight`.', en: 'The rightmost HOC must wrap the component first — `reduceRight`.' },
          ],
        },
      ],
    },
    {
      id: 'slots-composition',
      title: { ru: 'Композиция и слоты через children и props', en: 'Composition and slots via children and props' },
      summary: {
        ru: 'children как слот по умолчанию, именованные слоты через props, соответствие слотам Vue и минусы Children API.',
        en: 'children as the default slot, named slots via props, mapping to Vue slots and the drawbacks of the Children API.',
      },
      sources: [
        { title: 'react.dev — Passing JSX as children', url: 'https://react.dev/learn/passing-props-to-a-component#passing-jsx-as-children' },
        { title: 'Vue — Slots', url: 'https://vuejs.org/guide/components/slots.html' },
        { title: 'react.dev — Children (legacy)', url: 'https://react.dev/reference/react/Children' },
      ],
      quiz: [
        {
          id: 'scoped-slot',
          kind: 'single',
          prompt: { ru: 'Что в React соответствует scoped slot из Vue?', en: 'What in React corresponds to a Vue scoped slot?' },
          options: [
            { id: 'a', text: { ru: 'Render prop: функция, которой дочерний компонент передаёт данные', en: 'A render prop: a function the child passes data to' } },
            { id: 'b', text: '`children`' },
            { id: 'c', text: { ru: 'Портал', en: 'A portal' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Scoped slot передаёт данные ребёнка в шаблон родителя. В React это функция-проп, которую ребёнок вызывает со своими данными. Обычные `children` данных обратно не получают.',
            en: 'A scoped slot passes child data into the parent\'s template. In React that is a function prop the child calls with its data. Plain `children` receive no data back.',
          },
          difficulty: 1,
        },
        {
          id: 'named-slots',
          kind: 'single',
          prompt: { ru: 'Как в React сделать именованные слоты `header` и `footer`?', en: 'How do you make named slots `header` and `footer` in React?' },
          options: [
            { id: 'a', text: { ru: 'Принять props `header` и `footer` с JSX и отрендерить их в нужных местах', en: 'Accept `header` and `footer` props holding JSX and render them in place' } },
            { id: 'b', text: { ru: 'Использовать тег `<slot name="header">`', en: 'Use a `<slot name="header">` tag' } },
            { id: 'c', text: { ru: 'Только через контекст', en: 'Only through context' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'JSX-элементы — значения, их можно передать в любом пропе. Тег `<slot>` в React не имеет особого смысла.',
            en: 'JSX elements are values and can be passed in any prop. A `<slot>` tag has no special meaning in React.',
          },
          difficulty: 1,
        },
        {
          id: 'composition-perf',
          kind: 'single',
          prompt: { ru: 'Почему `<Layout sidebar={<Nav />}>` не перерендеривает `Nav`, когда меняется состояние `Layout`?', en: 'Why does `<Layout sidebar={<Nav />}>` not re-render `Nav` when `Layout`\'s state changes?' },
          options: [
            { id: 'a', text: { ru: 'Элемент `<Nav />` создан родителем и остаётся тем же объектом, поэтому React делает bailout', en: 'The `<Nav />` element was created by the parent and stays the same object, so React bails out' } },
            { id: 'b', text: { ru: 'Props-элементы всегда мемоизируются', en: 'Element props are always memoized' } },
            { id: 'c', text: { ru: '`Nav` автоматически обёрнут в `memo`', en: '`Nav` is automatically wrapped in `memo`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Рендер `Layout` не создаёт новый элемент `<Nav />` — его создал родитель. При том же объекте элемента React пропускает рендер.',
            en: 'Rendering `Layout` does not create a new `<Nav />` element — the parent did. With the same element object React skips the render.',
          },
          difficulty: 2,
        },
        {
          id: 'children-api',
          kind: 'multiple',
          prompt: { ru: 'Чем плох разбор детей через `Children.map` и `cloneElement`?', en: 'What is wrong with inspecting children via `Children.map` and `cloneElement`?' },
          options: [
            { id: 'a', text: { ru: 'Ломается, если ребёнка обернули в другой компонент или фрагмент', en: 'It breaks when a child is wrapped in another component or fragment' } },
            { id: 'b', text: { ru: 'Связывает родителя со структурой детей', en: 'It couples the parent to the children\'s structure' } },
            { id: 'c', text: { ru: 'Не видит props, которые родитель добавил', en: 'It cannot see props the parent added' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Документация относит Children API к устаревшим именно из-за хрупкости и связанности. Props, добавленные через `cloneElement`, ребёнок как раз получает.',
            en: 'The docs list the Children API as legacy because of fragility and coupling. Props added via `cloneElement` do reach the child.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'collect-slots',
          title: { ru: 'Разбор детей по слотам', en: 'Collecting children into slots' },
          description: {
            ru: 'Напишите `collectSlots(children)`. `children` — массив, элементы которого: строки, числа, объекты-дескрипторы `{ slot?, ... }`, вложенные массивы (любой глубины) или `null`/`undefined`/`true`/`false`. Верните объект, где ключ — имя слота, значение — массив элементов в исходном порядке. Объекты с полем `slot` идут в этот слот, всё остальное — в `default`. Пустые значения пропускаются, вложенные массивы разворачиваются. Ключ `default` есть всегда.',
            en: 'Write `collectSlots(children)`. `children` is an array whose items are strings, numbers, descriptor objects `{ slot?, ... }`, nested arrays (any depth) or `null`/`undefined`/`true`/`false`. Return an object where the key is the slot name and the value is an array of items in the original order. Objects with a `slot` field go to that slot, everything else to `default`. Empty values are skipped, nested arrays are flattened. The `default` key is always present.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: "function collectSlots(children) {\n  return { default: children };\n}\n",
          solution: `function collectSlots(children) {
  const slots = { default: [] };
  for (const child of children.flat(Infinity)) {
    if (child == null || typeof child === 'boolean') continue;
    const name = typeof child === 'object' && child.slot ? child.slot : 'default';
    (slots[name] ??= []).push(child);
  }
  return slots;
}
`,
          tests: `
test('groups by slot preserving order', () => {
  const h1 = { slot: 'header', text: 'Title' };
  const p = { text: 'Body' };
  const f = { slot: 'footer', text: 'End' };
  const h2 = { slot: 'header', text: 'Sub' };
  expect(collectSlots([h1, p, f, 'tail', h2])).toEqual({
    default: [p, 'tail'],
    header: [h1, h2],
    footer: [f],
  });
});

test('skips empty values and flattens arrays', () => {
  const a = { text: 'a' };
  const b = { slot: 'side', text: 'b' };
  expect(collectSlots([null, false, [a, [true, b]], undefined, 0])).toEqual({ default: [a, 0], side: [b] });
});

test('default is always present', () => {
  expect(collectSlots([])).toEqual({ default: [] });
});
`,
          hints: [
            { ru: '`children.flat(Infinity)` разворачивает любую вложенность.', en: '`children.flat(Infinity)` flattens any nesting.' },
          ],
        },
      ],
    },
    {
      id: 'portals',
      title: { ru: 'Порталы', en: 'Portals' },
      summary: {
        ru: 'Рендер в другой DOM-узел, всплытие событий по дереву React, доступность модальных окон и top layer.',
        en: 'Rendering into another DOM node, event bubbling through the React tree, modal accessibility and the top layer.',
      },
      sources: [
        { title: 'react.dev — createPortal', url: 'https://react.dev/reference/react-dom/createPortal' },
        { title: 'MDN — <dialog>', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog' },
      ],
      quiz: [
        {
          id: 'bubbling',
          kind: 'single',
          prompt: { ru: 'Кнопка внутри портала в `document.body`. Сработает ли `onClick` на `<div>` React-родителя, отрендерившего портал?', en: 'A button is inside a portal into `document.body`. Will `onClick` on the `<div>` of the React parent that rendered the portal fire?' },
          options: [
            { id: 'a', text: { ru: 'Да: синтетические события всплывают по дереву React', en: 'Yes: synthetic events bubble through the React tree' } },
            { id: 'b', text: { ru: 'Нет: в DOM кнопка не внутри этого `div`', en: 'No: in the DOM the button is not inside that `div`' } },
            { id: 'c', text: { ru: 'Только при `capture`', en: 'Only with `capture`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Портал меняет место в DOM, но не в дереве React, а React-обработчики следуют дереву React. Нативный слушатель на том `div` событие бы не увидел.',
            en: 'A portal changes the DOM location but not the React tree, and React handlers follow the React tree. A native listener on that `div` would not see the event.',
          },
          difficulty: 2,
        },
        {
          id: 'context',
          kind: 'single',
          prompt: { ru: 'Получит ли компонент внутри портала значение контекста от провайдера над компонентом, который создал портал?', en: 'Does a component inside a portal receive a context value from a provider above the component that created the portal?' },
          options: [
            { id: 'a', text: { ru: 'Да', en: 'Yes' } },
            { id: 'b', text: { ru: 'Нет, нужен отдельный провайдер внутри портала', en: 'No, a separate provider is needed inside the portal' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Контекст распространяется по дереву React, а портал остаётся его частью.',
            en: 'Context propagates through the React tree, and the portal stays part of it.',
          },
          difficulty: 1,
        },
        {
          id: 'why-portal',
          kind: 'multiple',
          prompt: { ru: 'Какие CSS-ограничения обходит портал в `document.body`?', en: 'Which CSS constraints does a portal into `document.body` escape?' },
          options: [
            { id: 'a', text: { ru: '`overflow: hidden` у предка', en: '`overflow: hidden` on an ancestor' } },
            { id: 'b', text: { ru: 'Контекст наложения предка, запирающий `z-index`', en: 'An ancestor stacking context that traps `z-index`' } },
            { id: 'c', text: { ru: '`transform` у предка, меняющий containing block для `position: fixed`', en: 'An ancestor `transform` changing the containing block for `position: fixed`' } },
            { id: 'd', text: { ru: 'Наследование `color` от `body`', en: 'Inheriting `color` from `body`' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Все три ограничения задаются предками в DOM, и портал из-под них выходит. Наследование от `body` при этом сохраняется — портал всё ещё внутри `body`.',
            en: 'All three come from DOM ancestors, and the portal escapes them. Inheritance from `body` remains — the portal is still inside `body`.',
          },
          difficulty: 2,
        },
        {
          id: 'a11y',
          kind: 'single',
          prompt: { ru: 'Что портал делает для доступности модального окна?', en: 'What does a portal do for a modal\'s accessibility?' },
          options: [
            { id: 'a', text: { ru: 'Ничего: фокус, роль и инертность фона нужно обеспечить отдельно', en: 'Nothing: focus, role and background inertness must be handled separately' } },
            { id: 'b', text: { ru: 'Автоматически удерживает фокус внутри', en: 'It traps focus inside automatically' } },
            { id: 'c', text: { ru: 'Добавляет `role="dialog"`', en: 'It adds `role="dialog"`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Портал переносит DOM, но не семантику. Нативный `<dialog>` с `showModal()` даёт инертность фона и `Escape`, а портал — нет.',
            en: 'A portal moves DOM, not semantics. A native `<dialog>` with `showModal()` gives background inertness and `Escape`; a portal does not.',
          },
          difficulty: 1,
        },
      ],
    },
    {
      id: 'profiling',
      title: { ru: 'Профилирование производительности', en: 'Performance profiling' },
      summary: {
        ru: 'Profiler в DevTools, компонент <Profiler>, дорожки Performance и типичные причины лишних рендеров.',
        en: 'The DevTools Profiler, the <Profiler> component, Performance tracks and typical causes of extra renders.',
      },
      sources: [
        { title: 'react.dev — <Profiler>', url: 'https://react.dev/reference/react/Profiler' },
        { title: 'react.dev — React Performance tracks', url: 'https://react.dev/reference/dev-tools/react-performance-tracks' },
        { title: 'react.dev — React Developer Tools', url: 'https://react.dev/learn/react-developer-tools' },
      ],
      quiz: [
        {
          id: 'durations',
          kind: 'single',
          prompt: { ru: 'Чем `baseDuration` отличается от `actualDuration` в `onRender`?', en: 'How does `baseDuration` differ from `actualDuration` in `onRender`?' },
          options: [
            { id: 'a', text: { ru: '`baseDuration` — оценка полного рендера поддерева без мемоизации, `actualDuration` — фактическое время в этом коммите', en: '`baseDuration` estimates a full subtree render without memoization, `actualDuration` is the real time in this commit' } },
            { id: 'b', text: { ru: '`baseDuration` — время коммита, `actualDuration` — время рендера', en: '`baseDuration` is commit time, `actualDuration` is render time' } },
            { id: 'c', text: { ru: 'Это одно и то же в разных единицах', en: 'They are the same in different units' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Разница между ними показывает, сколько экономит мемоизация. Время коммита передаётся отдельно в `commitTime`.',
            en: 'The difference shows how much memoization saves. The commit timestamp is passed separately as `commitTime`.',
          },
          difficulty: 2,
        },
        {
          id: 'prod-build',
          kind: 'single',
          prompt: { ru: 'Почему профилировать нужно production-сборку?', en: 'Why should you profile a production build?' },
          options: [
            { id: 'a', text: { ru: 'Режим разработки добавляет проверки и двойные рендеры StrictMode, искажая измерения', en: 'Development mode adds checks and StrictMode double renders that skew measurements' } },
            { id: 'b', text: { ru: 'Profiler работает только в production', en: 'The Profiler works only in production' } },
            { id: 'c', text: { ru: 'В разработке компоненты не рендерятся', en: 'Components do not render in development' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Profiler работает и в разработке, но цифры там завышены. Для production нужна сборка с профилированием (`react-dom/profiling`).',
            en: 'The Profiler works in development too, but the numbers are inflated there. Production needs the profiling build (`react-dom/profiling`).',
          },
          difficulty: 1,
        },
        {
          id: 'fixes',
          kind: 'multiple',
          prompt: { ru: 'Список из 10 000 строк медленно прокручивается и обновляется. Что поможет?', en: 'A 10,000-row list scrolls and updates slowly. What helps?' },
          options: [
            { id: 'a', text: { ru: 'Виртуализация списка', en: 'List virtualisation' } },
            { id: 'b', text: { ru: '`memo` для строки и стабильные props', en: '`memo` for the row and stable props' } },
            { id: 'c', text: { ru: '`useDeferredValue` для фильтра, от которого зависит список', en: '`useDeferredValue` for the filter the list depends on' } },
            { id: 'd', text: { ru: 'Ключи-индексы вместо id', en: 'Index keys instead of ids' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Виртуализация уменьшает число DOM-узлов, `memo` — число рендеров, отложенное значение сохраняет отзывчивость ввода. Индексы-ключи только ломают сопоставление строк.',
            en: 'Virtualisation cuts DOM nodes, `memo` cuts renders, a deferred value keeps input responsive. Index keys only break row matching.',
          },
          difficulty: 2,
        },
        {
          id: 'why-render',
          kind: 'single',
          prompt: { ru: 'Как быстрее всего узнать, почему компонент перерендерился?', en: 'What is the fastest way to find out why a component re-rendered?' },
          options: [
            { id: 'a', text: { ru: 'Включить «Record why each component rendered» в Profiler и посмотреть коммит', en: 'Enable "Record why each component rendered" in the Profiler and inspect the commit' } },
            { id: 'b', text: { ru: 'Добавить `console.log` во все компоненты', en: 'Add `console.log` to every component' } },
            { id: 'c', text: { ru: 'Обернуть всё в `memo`', en: 'Wrap everything in `memo`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Профайлер показывает причину: изменившиеся props, состояние, хуки или рендер родителя. Логи этого не скажут, а `memo` повсюду — оптимизация вслепую.',
            en: 'The Profiler shows the cause: changed props, state, hooks or a parent render. Logs do not tell you that, and `memo` everywhere is blind optimisation.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'profiler-summary',
          title: { ru: 'Сводка по onRender', en: 'Summarising onRender' },
          description: {
            ru: "Напишите `summarizeProfiler(records)`. Запись: `{ id, phase, actualDuration, baseDuration }`, `phase` — `'mount'`, `'update'` или `'nested-update'`. Верните `{ byId, slowest }`:\n\n- `byId[id] = { mounts, updates, totalActual }` (`nested-update` считается как update);\n- `slowest` — `{ id, actualDuration }` записи с наибольшим `actualDuration` (при равенстве — первая), или `null` для пустого массива.",
            en: "Write `summarizeProfiler(records)`. A record is `{ id, phase, actualDuration, baseDuration }`, `phase` is `'mount'`, `'update'` or `'nested-update'`. Return `{ byId, slowest }`:\n\n- `byId[id] = { mounts, updates, totalActual }` (`nested-update` counts as an update);\n- `slowest` — `{ id, actualDuration }` of the record with the largest `actualDuration` (the first one on a tie), or `null` for an empty array.",
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function summarizeProfiler(records) {\n  return { byId: {}, slowest: null };\n}\n',
          solution: `function summarizeProfiler(records) {
  const byId = {};
  let slowest = null;
  for (const record of records) {
    const entry = (byId[record.id] ??= { mounts: 0, updates: 0, totalActual: 0 });
    if (record.phase === 'mount') entry.mounts++;
    else entry.updates++;
    entry.totalActual += record.actualDuration;
    if (!slowest || record.actualDuration > slowest.actualDuration) {
      slowest = { id: record.id, actualDuration: record.actualDuration };
    }
  }
  return { byId, slowest };
}
`,
          tests: `
test('aggregates per id', () => {
  const result = summarizeProfiler([
    { id: 'List', phase: 'mount', actualDuration: 12, baseDuration: 12 },
    { id: 'Nav', phase: 'mount', actualDuration: 3, baseDuration: 3 },
    { id: 'List', phase: 'update', actualDuration: 4, baseDuration: 12 },
    { id: 'List', phase: 'nested-update', actualDuration: 2, baseDuration: 12 },
  ]);
  expect(result.byId).toEqual({
    List: { mounts: 1, updates: 2, totalActual: 18 },
    Nav: { mounts: 1, updates: 0, totalActual: 3 },
  });
  expect(result.slowest).toEqual({ id: 'List', actualDuration: 12 });
});

test('first record wins a tie', () => {
  const result = summarizeProfiler([
    { id: 'A', phase: 'update', actualDuration: 5, baseDuration: 5 },
    { id: 'B', phase: 'update', actualDuration: 5, baseDuration: 5 },
  ]);
  expect(result.slowest.id).toBe('A');
});

test('empty input', () => {
  expect(summarizeProfiler([])).toEqual({ byId: {}, slowest: null });
  expect(summarizeProfiler([{ id: 'X', phase: 'mount', actualDuration: 1, baseDuration: 1 }]).byId.X.mounts).toBe(1);
});
`,
          hints: [
            { ru: 'Один проход: копите счётчики по `id` и отслеживайте максимум.', en: 'One pass: accumulate counters by `id` and track the maximum.' },
          ],
        },
      ],
    },
    {
      id: 'testing',
      title: { ru: 'Тестирование компонентов', en: 'Testing components' },
      summary: {
        ru: 'Принципы Testing Library, приоритет запросов, user-event, act, renderHook и подмена сети.',
        en: 'Testing Library principles, query priority, user-event, act, renderHook and network mocking.',
      },
      sources: [
        { title: 'Testing Library — Guiding Principles', url: 'https://testing-library.com/docs/guiding-principles' },
        { title: 'Testing Library — Which query should I use?', url: 'https://testing-library.com/docs/queries/about#priority' },
        { title: 'Testing Library — user-event', url: 'https://testing-library.com/docs/user-event/intro' },
        { title: 'react.dev — act', url: 'https://react.dev/reference/react/act' },
      ],
      quiz: [
        {
          id: 'query-absent',
          kind: 'single',
          prompt: { ru: 'Какой запрос использовать, чтобы проверить, что сообщения об ошибке **нет** на экране?', en: 'Which query do you use to assert that an error message is **not** on screen?' },
          options: [
            { id: 'a', text: '`queryByText`' },
            { id: 'b', text: '`getByText`' },
            { id: 'c', text: '`findByText`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`queryBy` возвращает `null` при отсутствии элемента. `getBy` бросит исключение, а `findBy` будет ждать появления и отклонится по таймауту.',
            en: '`queryBy` returns `null` when the element is absent. `getBy` throws, and `findBy` waits for it to appear and rejects on timeout.',
          },
          difficulty: 1,
        },
        {
          id: 'priority',
          kind: 'single',
          prompt: { ru: 'Какой запрос Testing Library рекомендует в первую очередь?', en: 'Which query does Testing Library recommend first?' },
          options: [
            { id: 'a', text: '`getByRole`' },
            { id: 'b', text: '`getByTestId`' },
            { id: 'c', text: '`container.querySelector`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Роль и доступное имя — то, как страницу воспринимают вспомогательные технологии; заодно тест проверяет доступность. `data-testid` — крайний случай, а CSS-селекторы привязывают тест к разметке.',
            en: 'Role and accessible name are how assistive technology perceives the page, so the test also checks accessibility. `data-testid` is a last resort, and CSS selectors tie the test to markup.',
          },
          difficulty: 1,
        },
        {
          id: 'act-warning',
          kind: 'single',
          prompt: { ru: 'Тест падает с предупреждением «An update to X inside a test was not wrapped in act(...)» после загрузки данных. Как правильно исправить?', en: 'A test warns "An update to X inside a test was not wrapped in act(...)" after data loads. What is the right fix?' },
          options: [
            { id: 'a', text: { ru: 'Дождаться результата через `await screen.findBy…` или `waitFor`', en: 'Await the result with `await screen.findBy…` or `waitFor`' } },
            { id: 'b', text: { ru: 'Подавить предупреждение в консоли', en: 'Suppress the warning in the console' } },
            { id: 'c', text: { ru: 'Добавить `sleep(1000)`', en: 'Add `sleep(1000)`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Обновление произошло после того, как тест перестал ждать. `findBy`/`waitFor` оборачивают ожидание в `act`. Подавление скрывает проблему, а фиксированная пауза делает тест медленным и нестабильным.',
            en: 'The update happened after the test stopped waiting. `findBy`/`waitFor` wrap the wait in `act`. Suppression hides the problem, and a fixed sleep makes the test slow and flaky.',
          },
          difficulty: 2,
        },
        {
          id: 'what-to-test',
          kind: 'multiple',
          prompt: { ru: 'Что соответствует подходу Testing Library?', en: 'What follows the Testing Library approach?' },
          options: [
            { id: 'a', text: { ru: 'Проверять текст и роли в отрендеренном выводе', en: 'Assert text and roles in the rendered output' } },
            { id: 'b', text: { ru: 'Имитировать действия через `user-event`', en: 'Simulate actions with `user-event`' } },
            { id: 'c', text: { ru: 'Подменять сеть через MSW', en: 'Mock the network with MSW' } },
            { id: 'd', text: { ru: 'Проверять значение внутреннего состояния компонента', en: 'Assert the component\'s internal state value' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Внутреннее состояние — деталь реализации: рефакторинг ломает такие тесты без изменения поведения.',
            en: 'Internal state is an implementation detail: refactoring breaks such tests without changing behaviour.',
          },
          difficulty: 1,
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'modal-design',
      kind: 'multiple',
      prompt: { ru: 'Вы проектируете компонент `<Dialog>` для дизайн-системы. Какие решения разумны?', en: 'You are designing a `<Dialog>` for a design system. Which decisions are reasonable?' },
      options: [
        { id: 'a', text: { ru: 'Compound API: `<Dialog.Title>`, `<Dialog.Body>`, `<Dialog.Actions>` с общим контекстом', en: 'A compound API: `<Dialog.Title>`, `<Dialog.Body>`, `<Dialog.Actions>` sharing context' } },
        { id: 'b', text: { ru: 'Рендер через портал или нативный `<dialog>` в top layer', en: 'Rendering through a portal or a native `<dialog>` in the top layer' } },
        { id: 'c', text: { ru: 'Тесты через `getByRole("dialog", { name })`', en: 'Tests via `getByRole("dialog", { name })`' } },
        { id: 'd', text: { ru: 'Разбор `children` через `cloneElement`, чтобы найти заголовок', en: 'Inspecting `children` with `cloneElement` to find the title' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Контекст, портал или top layer и запросы по роли — устойчивые решения. Разбор детей через `cloneElement` ломается при обёртках.',
        en: 'Context, a portal or the top layer, and role queries are robust choices. Inspecting children with `cloneElement` breaks with wrappers.',
      },
      difficulty: 2,
    },
    {
      id: 'portal-event-test',
      kind: 'single',
      prompt: { ru: 'Модальное окно рендерится порталом в `document.body`. Найдёт ли `screen.getByRole("dialog")` его в тесте RTL?', en: 'A modal renders through a portal into `document.body`. Will `screen.getByRole("dialog")` find it in an RTL test?' },
      options: [
        { id: 'a', text: { ru: 'Да: `screen` ищет по всему `document.body`', en: 'Yes: `screen` queries the whole `document.body`' } },
        { id: 'b', text: { ru: 'Нет: нужен `container` компонента', en: 'No: the component\'s `container` is needed' } },
      ],
      correct: ['a'],
      explanation: {
        ru: '`screen` привязан к `document.body`, поэтому видит и содержимое порталов. Запросы через `container` ограничены его поддеревом и портал не найдут.',
        en: '`screen` is bound to `document.body`, so it sees portal content too. Queries via `container` are limited to its subtree and would miss the portal.',
      },
      difficulty: 2,
    },
    {
      id: 'hoc-vs-hook-perf',
      kind: 'single',
      prompt: { ru: 'Профайлер показывает пять уровней обёрток `withX(withY(...))` вокруг каждого элемента списка. Какой рефакторинг уберёт их?', en: 'The Profiler shows five wrapper levels `withX(withY(...))` around each list item. Which refactoring removes them?' },
      options: [
        { id: 'a', text: { ru: 'Перенести логику HOC в кастомные хуки', en: 'Move the HOC logic into custom hooks' } },
        { id: 'b', text: { ru: 'Обернуть каждый HOC в `memo`', en: 'Wrap each HOC in `memo`' } },
        { id: 'c', text: { ru: 'Переписать на render props', en: 'Rewrite with render props' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Хуки дают ту же логику без дополнительных узлов дерева. `memo` оставляет обёртки, а render props добавляют свою вложенность.',
        en: 'Hooks give the same logic without extra tree nodes. `memo` keeps the wrappers, and render props add their own nesting.',
      },
      difficulty: 1,
    },
  ],
  tasks: [
    {
      id: 'get-by-role',
      title: { ru: 'Свой getByRole', en: 'Your own getByRole' },
      description: {
        ru: "Напишите `getByRole(tree, role, options)` для виртуального дерева. Узел: `{ tag, attrs?, children? }`, где `children` — массив узлов и строк.\n\n- Роль узла: `attrs.role`, если задан; иначе неявная: `button` → `'button'`; `a` с `attrs.href` → `'link'`; `h1`–`h6` → `'heading'`; `input` с `type: 'checkbox'` → `'checkbox'`; прочие `input` → `'textbox'`; `ul`/`ol` → `'list'`; `li` → `'listitem'`; иначе роли нет.\n- Доступное имя: `attrs['aria-label']`, если задан; иначе текст всех строк-потомков, склеенный, с пробелами, схлопнутыми до одного, и обрезанный по краям.\n- `options.name` (необязательно) — строка (точное совпадение) или RegExp.\n- Ровно одно совпадение — вернуть узел. Ноль — бросить `Error` с текстом, содержащим `Unable to find role`. Больше одного — `Error` с текстом, содержащим `multiple`.",
        en: "Write `getByRole(tree, role, options)` for a virtual tree. A node is `{ tag, attrs?, children? }` where `children` is an array of nodes and strings.\n\n- A node's role: `attrs.role` if set; otherwise implicit: `button` → `'button'`; `a` with `attrs.href` → `'link'`; `h1`–`h6` → `'heading'`; `input` with `type: 'checkbox'` → `'checkbox'`; other `input`s → `'textbox'`; `ul`/`ol` → `'list'`; `li` → `'listitem'`; otherwise no role.\n- Accessible name: `attrs['aria-label']` if set; otherwise the text of all descendant strings joined, with whitespace collapsed to one space and trimmed.\n- `options.name` (optional) is a string (exact match) or a RegExp.\n- Exactly one match — return the node. Zero — throw an `Error` whose text contains `Unable to find role`. More than one — an `Error` whose text contains `multiple`.",
      },
      difficulty: 3,
      language: 'javascript',
      starter: 'function getByRole(tree, role, options = {}) {\n  if (tree.tag === role) return tree;\n  for (const child of tree.children ?? []) {\n    if (typeof child === \'object\' && child.tag === role) return child;\n  }\n  throw new Error(\'Unable to find role \' + role);\n}\n',
      solution: `function getByRole(tree, role, options = {}) {
  const attrs = (node) => node.attrs ?? {};
  function roleOf(node) {
    const a = attrs(node);
    if (a.role) return a.role;
    if (node.tag === 'button') return 'button';
    if (node.tag === 'a' && a.href) return 'link';
    if (/^h[1-6]$/.test(node.tag)) return 'heading';
    if (node.tag === 'input') return a.type === 'checkbox' ? 'checkbox' : 'textbox';
    if (node.tag === 'ul' || node.tag === 'ol') return 'list';
    if (node.tag === 'li') return 'listitem';
    return null;
  }
  function text(node) {
    if (typeof node === 'string') return node;
    return (node.children ?? []).map(text).join(' ');
  }
  function nameOf(node) {
    const label = attrs(node)['aria-label'];
    if (label != null) return label;
    return text(node).replace(/\\s+/g, ' ').trim();
  }
  function nameMatches(node) {
    if (options.name == null) return true;
    const name = nameOf(node);
    return options.name instanceof RegExp ? options.name.test(name) : name === options.name;
  }
  const matches = [];
  (function walk(node) {
    if (typeof node === 'string') return;
    if (roleOf(node) === role && nameMatches(node)) matches.push(node);
    (node.children ?? []).forEach(walk);
  })(tree);
  if (matches.length === 0) throw new Error('Unable to find role "' + role + '"');
  if (matches.length > 1) throw new Error('Found multiple elements with role "' + role + '"');
  return matches[0];
}
`,
      tests: `
const page = {
  tag: 'main',
  children: [
    { tag: 'h1', children: ['Todo   list'] },
    { tag: 'input', attrs: { type: 'text', 'aria-label': 'New todo' } },
    { tag: 'button', children: ['Add'] },
    { tag: 'button', attrs: { 'aria-label': 'Close dialog' }, children: ['×'] },
    {
      tag: 'ul',
      children: [
        { tag: 'li', children: [{ tag: 'input', attrs: { type: 'checkbox', 'aria-label': 'Done: milk' } }, ' Buy ', 'milk'] },
        { tag: 'li', children: ['Walk the dog'] },
      ],
    },
    { tag: 'a', attrs: { href: '/help' }, children: ['Help'] },
    { tag: 'a', children: ['Not a link'] },
    { tag: 'div', attrs: { role: 'alert' }, children: ['Saved'] },
  ],
};

test('finds by implicit role', () => {
  expect(getByRole(page, 'heading').tag).toBe('h1');
  expect(getByRole(page, 'link').attrs.href).toBe('/help');
  expect(getByRole(page, 'list').tag).toBe('ul');
  expect(getByRole(page, 'textbox').attrs['aria-label']).toBe('New todo');
});

test('explicit role attribute wins', () => {
  expect(getByRole(page, 'alert').children).toEqual(['Saved']);
});

test('filters by accessible name', () => {
  expect(getByRole(page, 'button', { name: 'Add' }).children).toEqual(['Add']);
  expect(getByRole(page, 'button', { name: /close/i }).attrs['aria-label']).toBe('Close dialog');
  expect(getByRole(page, 'heading', { name: 'Todo list' }).tag).toBe('h1');
  expect(getByRole(page, 'listitem', { name: 'Buy milk' }).tag).toBe('li');
});

test('throws on multiple matches', () => {
  expect(() => getByRole(page, 'button')).toThrow(/multiple/);
  expect(() => getByRole(page, 'listitem')).toThrow(/multiple/);
});

test('throws when nothing matches', () => {
  expect(() => getByRole(page, 'button', { name: 'Delete' })).toThrow(/Unable to find role/);
  expect(() => getByRole(page, 'navigation')).toThrow(/Unable to find role/);
});
`,
      hints: [
        { ru: 'Разделите задачу на три функции: роль узла, доступное имя и обход дерева со сбором совпадений.', en: 'Split the task into three functions: a node\'s role, its accessible name and a tree walk collecting matches.' },
      ],
    },
  ],
};
