import type { SectionDef } from '../../../types';

export const reactJsPatterns: SectionDef = {
  id: 'react-js-patterns',
  title: { ru: 'Паттерны React и JavaScript', en: 'React and JavaScript patterns' },
  summary: {
    ru: 'Модули, компоненты высшего порядка, render props, хуки как стратегия и наблюдатель, составные и контейнерные компоненты, middleware — и их предки из GoF.',
    en: 'Modules, higher-order components, render props, hooks as Strategy and Observer, compound and container components, middleware — and their GoF ancestors.',
  },
  articles: [
    {
      id: 'module-pattern',
      title: { ru: 'Паттерн «Модуль»', en: 'Module pattern' },
      summary: {
        ru: 'IIFE и раскрывающийся модуль, ES-модули с живыми привязками, способы приватности и модуль как фасад.',
        en: 'IIFE and the revealing module, ES modules with live bindings, privacy options and the module as a facade.',
      },
      sources: [
        { title: 'patterns.dev — Module Pattern', url: 'https://www.patterns.dev/vanilla/module-pattern' },
        { title: 'MDN — JavaScript modules', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules' },
        { title: 'MDN — Private properties', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_properties' },
      ],
      quiz: [
        {
          id: 'iife-privacy',
          kind: 'single',
          prompt: {
            ru: 'Что вернёт `counter.count`?\n\n```js\nconst counter = (function () {\n  let count = 0;\n  return { inc: () => ++count };\n})();\ncounter.inc();\n```',
            en: 'What does `counter.count` return?\n\n```js\nconst counter = (function () {\n  let count = 0;\n  return { inc: () => ++count };\n})();\ncounter.inc();\n```',
          },
          options: [
            { id: 'a', text: '`undefined`' },
            { id: 'b', text: '`1`' },
            { id: 'c', text: '`0`' },
            { id: 'd', text: '`ReferenceError`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`count` живёт в замыкании IIFE и не является свойством возвращённого объекта. Обращение к отсутствующему свойству даёт `undefined`, а не ошибку.',
            en: '`count` lives in the IIFE closure and is not a property of the returned object. Reading a missing property yields `undefined`, not an error.',
          },
          difficulty: 1,
        },
        {
          id: 'live-binding',
          kind: 'single',
          prompt: {
            ru: 'Модуль экспортирует `export let count = 0; export const inc = () => count++;`. Импортёр делает `inc()` и читает `count`. Что он увидит?',
            en: 'A module exports `export let count = 0; export const inc = () => count++;`. An importer calls `inc()` and reads `count`. What does it see?',
          },
          options: [
            { id: 'a', text: { ru: '`1` — ES-модули экспортируют живые привязки', en: '`1` — ES modules export live bindings' } },
            { id: 'b', text: { ru: '`0` — импорт копирует значение', en: '`0` — the import copies the value' } },
            { id: 'c', text: { ru: '`undefined`', en: '`undefined`' } },
            { id: 'd', text: { ru: 'Ошибку при вызове `inc`', en: 'An error when calling `inc`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Импорт — это ссылка на переменную модуля, поэтому видно текущее значение. При деструктуризации `module.exports` в CommonJS значение копировалось бы в момент импорта.',
            en: 'An import is a reference to the module\'s variable, so the current value is visible. Destructuring CommonJS `module.exports` would copy the value at import time.',
          },
          difficulty: 2,
        },
        {
          id: 'privacy-options',
          kind: 'multiple',
          prompt: { ru: 'Какие способы дают настоящую приватность во время выполнения?', en: 'Which techniques give real runtime privacy?' },
          options: [
            { id: 'a', text: { ru: 'Переменная в замыкании', en: 'A variable in a closure' } },
            { id: 'b', text: { ru: 'Неэкспортированная переменная модуля', en: 'An unexported module variable' } },
            { id: 'c', text: { ru: 'Поле класса `#secret`', en: 'A `#secret` class field' } },
            { id: 'd', text: { ru: 'Модификатор `private` в TypeScript', en: 'The TypeScript `private` modifier' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Замыкание, область модуля и `#private` недоступны извне на уровне движка. `private` в TypeScript проверяется только при компиляции и исчезает в JavaScript.',
            en: 'Closures, module scope and `#private` are inaccessible from outside at the engine level. TypeScript `private` is checked only at compile time and disappears in JavaScript.',
          },
          difficulty: 1,
        },
        {
          id: 'module-singleton',
          kind: 'single',
          prompt: { ru: 'Почему состояние уровня модуля опасно при SSR?', en: 'Why is module-level state dangerous with SSR?' },
          options: [
            { id: 'a', text: { ru: 'Модуль вычисляется один раз на процесс, и его состояние общее для запросов разных пользователей', en: 'The module is evaluated once per process, and its state is shared by different users\' requests' } },
            { id: 'b', text: { ru: 'На сервере модули не поддерживаются', en: 'Modules are not supported on the server' } },
            { id: 'c', text: { ru: 'Модуль перевычисляется на каждый запрос, и состояние теряется', en: 'The module is re-evaluated per request and state is lost' } },
            { id: 'd', text: { ru: 'Это не опасно', en: 'It is not dangerous' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Модуль — естественный одиночка. В долгоживущем процессе Node его состояние переживает запросы, и данные одного пользователя могут попасть к другому.',
            en: 'A module is a natural singleton. In a long-lived Node process its state outlives requests, and one user\'s data can reach another.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'revealing-module',
          title: { ru: 'Раскрывающийся модуль', en: 'Revealing module' },
          description: {
            ru: 'Напишите фабрику `createCartModule()`, которая возвращает только публичный API: `add(item)` (item — `{ id, price, qty }`; повторный `id` увеличивает `qty`), `remove(id)`, `total()` и `items()` — возвращает копию массива позиций, изменение которой не влияет на модуль. Внутренний массив и вспомогательные функции наружу не выставляются: у объекта ровно эти четыре ключа. Модули независимы.',
            en: 'Write a factory `createCartModule()` returning only the public API: `add(item)` (item is `{ id, price, qty }`; a repeated `id` increases `qty`), `remove(id)`, `total()` and `items()` — returns a copy of the line items whose changes do not affect the module. The internal array and helpers are not exposed: the object has exactly these four keys. Modules are independent.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function createCartModule() {\n  const lines = [];\n  return {\n    lines,\n    add(item) {\n      lines.push(item);\n    },\n    remove(id) {},\n    total: () => 0,\n    items: () => lines,\n  };\n}\n',
          solution:
            'function createCartModule() {\n  let lines = [];\n  const find = (id) => lines.find((line) => line.id === id);\n\n  function add(item) {\n    const existing = find(item.id);\n    if (existing) existing.qty += item.qty;\n    else lines.push({ ...item });\n  }\n  function remove(id) {\n    lines = lines.filter((line) => line.id !== id);\n  }\n  function total() {\n    return lines.reduce((sum, line) => sum + line.price * line.qty, 0);\n  }\n  function items() {\n    return lines.map((line) => ({ ...line }));\n  }\n\n  return { add, remove, total, items };\n}\n',
          tests: `
test('adds, merges and totals', () => {
  const cart = createCartModule();
  cart.add({ id: 'a', price: 10, qty: 1 });
  cart.add({ id: 'b', price: 5, qty: 2 });
  cart.add({ id: 'a', price: 10, qty: 2 });
  expect(cart.total()).toBe(40);
  expect(cart.items()).toEqual([{ id: 'a', price: 10, qty: 3 }, { id: 'b', price: 5, qty: 2 }]);
});

test('remove', () => {
  const cart = createCartModule();
  cart.add({ id: 'a', price: 10, qty: 1 });
  cart.remove('a');
  expect(cart.total()).toBe(0);
});

test('only the public API is exposed', () => {
  expect(Object.keys(createCartModule()).sort()).toEqual(['add', 'items', 'remove', 'total']);
});

test('items() returns a copy', () => {
  const cart = createCartModule();
  cart.add({ id: 'a', price: 10, qty: 1 });
  const list = cart.items();
  list[0].qty = 100;
  list.push({ id: 'x', price: 1, qty: 1 });
  expect(cart.total()).toBe(10);
});

test('modules are independent', () => {
  const a = createCartModule();
  const b = createCartModule();
  a.add({ id: 'a', price: 1, qty: 1 });
  expect(b.items()).toEqual([]);
});
`,
          hints: [
            { ru: 'Объявите функции внутри фабрики и верните объект только с публичными именами.', en: 'Declare functions inside the factory and return an object with only the public names.' },
          ],
        },
      ],
    },
    {
      id: 'hoc-render-props',
      title: { ru: 'HOC и render props', en: 'HOC and render props' },
      summary: {
        ru: 'Компоненты высшего порядка как декораторы, render props как инверсия отрисовки, их ловушки и замена хуками.',
        en: 'Higher-order components as decorators, render props as inverted rendering, their pitfalls and replacement by hooks.',
      },
      sources: [
        { title: 'React (legacy docs) — Higher-Order Components', url: 'https://legacy.reactjs.org/docs/higher-order-components.html' },
        { title: 'React (legacy docs) — Render Props', url: 'https://legacy.reactjs.org/docs/render-props.html' },
        { title: 'patterns.dev — HOC Pattern', url: 'https://www.patterns.dev/react/hoc-pattern' },
        { title: 'patterns.dev — Render Props Pattern', url: 'https://www.patterns.dev/react/render-props-pattern' },
      ],
      quiz: [
        {
          id: 'hoc-is',
          kind: 'single',
          prompt: { ru: 'Какой паттерн GoF реализует компонент высшего порядка?', en: 'Which GoF pattern does a higher-order component implement?' },
          options: [
            { id: 'a', text: { ru: 'Декоратор', en: 'Decorator' } },
            { id: 'b', text: { ru: 'Одиночка', en: 'Singleton' } },
            { id: 'c', text: { ru: 'Посетитель', en: 'Visitor' } },
            { id: 'd', text: { ru: 'Строитель', en: 'Builder' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'HOC оборачивает компонент, сохраняя его API (пропсы пробрасываются), и добавляет поведение — это декоратор.',
            en: 'A HOC wraps a component, keeping its API (props pass through), and adds behaviour — that is a Decorator.',
          },
          difficulty: 1,
        },
        {
          id: 'hoc-in-render',
          kind: 'single',
          prompt: {
            ru: 'Что не так с кодом?\n\n```jsx\nfunction Page() {\n  const Enhanced = withTheme(Card);\n  return <Enhanced />;\n}\n```',
            en: 'What is wrong with this code?\n\n```jsx\nfunction Page() {\n  const Enhanced = withTheme(Card);\n  return <Enhanced />;\n}\n```',
          },
          options: [
            { id: 'a', text: { ru: 'На каждом рендере создаётся новый тип компонента: `Card` перемонтируется и теряет состояние', en: 'Every render creates a new component type: `Card` remounts and loses state' } },
            { id: 'b', text: { ru: 'HOC нельзя вызывать с аргументами', en: 'HOCs cannot be called with arguments' } },
            { id: 'c', text: { ru: 'Ничего', en: 'Nothing' } },
            { id: 'd', text: { ru: 'JSX не поддерживает переменные с большой буквы', en: 'JSX does not support capitalised variables' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'React сравнивает типы элементов по ссылке; новая функция-компонент на каждом рендере выглядит как другой тип. HOC применяют вне компонента, один раз.',
            en: 'React compares element types by reference; a new component function every render looks like a different type. Apply HOCs outside components, once.',
          },
          difficulty: 2,
        },
        {
          id: 'hoc-pitfalls',
          kind: 'multiple',
          prompt: { ru: 'Какие проблемы характерны для HOC?', en: 'Which problems are typical for HOCs?' },
          options: [
            { id: 'a', text: { ru: 'Конфликты имён внедряемых пропсов', en: 'Name collisions of injected props' } },
            { id: 'b', text: { ru: '«Ад обёрток» в DevTools', en: '"Wrapper hell" in DevTools' } },
            { id: 'c', text: { ru: 'Неочевидно, какой HOC даёт какой проп', en: 'It is unclear which HOC provides which prop' } },
            { id: 'd', text: { ru: 'Невозможность пробросить пропсы', en: 'Inability to pass props through' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Пропсы пробрасываются через `{...props}` — это стандартное соглашение. Проблемы в неявности источника данных, конфликтах имён и глубине дерева.',
            en: 'Props pass through with `{...props}` — the standard convention. The problems are the implicit data source, name collisions and tree depth.',
          },
          difficulty: 1,
        },
        {
          id: 'still-useful',
          kind: 'single',
          prompt: { ru: 'Где render props по-прежнему естественный выбор?', en: 'Where are render props still a natural choice?' },
          options: [
            { id: 'a', text: { ru: '`renderItem` у виртуального списка: компонент управляет прокруткой, вызывающий решает, как выглядит элемент', en: 'A virtual list\'s `renderItem`: the component manages scrolling, the caller decides how an item looks' } },
            { id: 'b', text: { ru: 'Для хранения глобального состояния', en: 'For storing global state' } },
            { id: 'c', text: { ru: 'Для замены CSS', en: 'For replacing CSS' } },
            { id: 'd', text: { ru: 'Нигде, их полностью заменили хуки', en: 'Nowhere; hooks replaced them completely' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Когда нужно инвертировать отрисовку конкретных частей, функция-проп — самый прямой API. Хуки заменили render props для переиспользования логики, но не для «отрисуй это сам».',
            en: 'When rendering of specific parts must be inverted, a function prop is the most direct API. Hooks replaced render props for logic reuse, not for "render this yourself".',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'with-defaults-hoc',
          title: { ru: 'HOC withDefaults', en: 'withDefaults HOC' },
          description: {
            ru: 'Компоненты здесь — функции `props => string`. Напишите `withDefaults(Component, defaults)`, возвращающий новый компонент: он вызывает `Component` с `defaults`, поверх которых наложены переданные пропсы (явные пропсы побеждают). У результата `displayName` = `withDefaults(<имя>)`, где имя — `Component.displayName`, иначе `Component.name`, иначе `"Component"`. Объект `defaults` не мутируется.',
            en: 'Components here are functions `props => string`. Write `withDefaults(Component, defaults)` returning a new component: it calls `Component` with `defaults` overlaid by the passed props (explicit props win). The result has `displayName` = `withDefaults(<name>)`, where the name is `Component.displayName`, else `Component.name`, else `"Component"`. The `defaults` object is not mutated.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function withDefaults(Component, defaults) {\n  return (props) => Component(Object.assign(defaults, props));\n}\n',
          solution:
            'function withDefaults(Component, defaults) {\n  const Wrapped = (props) => Component({ ...defaults, ...props });\n  const name = Component.displayName || Component.name || "Component";\n  Wrapped.displayName = "withDefaults(" + name + ")";\n  return Wrapped;\n}\n',
          tests: `
function Button(props) {
  return '<button class="' + props.variant + '">' + props.label + '</button>';
}

test('applies defaults', () => {
  const Primary = withDefaults(Button, { variant: 'primary', label: 'OK' });
  expect(Primary({})).toBe('<button class="primary">OK</button>');
});

test('explicit props win and defaults stay intact', () => {
  const defaults = { variant: 'primary', label: 'OK' };
  const Primary = withDefaults(Button, defaults);
  expect(Primary({ label: 'Save' })).toBe('<button class="primary">Save</button>');
  expect(Primary({})).toBe('<button class="primary">OK</button>');
  expect(defaults).toEqual({ variant: 'primary', label: 'OK' });
});

test('sets displayName', () => {
  expect(withDefaults(Button, {}).displayName).toBe('withDefaults(Button)');
  const Named = () => '';
  Named.displayName = 'Fancy';
  expect(withDefaults(Named, {}).displayName).toBe('withDefaults(Fancy)');
});
`,
          hints: [
            { ru: 'Собирайте пропсы как `{ ...defaults, ...props }`, не меняя `defaults`.', en: 'Build props as `{ ...defaults, ...props }` without changing `defaults`.' },
          ],
        },
      ],
    },
    {
      id: 'hooks-patterns',
      title: { ru: 'Хуки как паттерны', en: 'Hooks as patterns' },
      summary: {
        ru: 'Кастомные хуки, подписки и `useSyncExternalStore` как наблюдатель, функции-параметры как стратегия, headless-хуки и правила хуков.',
        en: 'Custom hooks, subscriptions and `useSyncExternalStore` as Observer, function parameters as Strategy, headless hooks and the rules of hooks.',
      },
      sources: [
        { title: 'React — Reusing Logic with Custom Hooks', url: 'https://react.dev/learn/reusing-logic-with-custom-hooks' },
        { title: 'React — useSyncExternalStore', url: 'https://react.dev/reference/react/useSyncExternalStore' },
        { title: 'React — Rules of Hooks', url: 'https://react.dev/reference/rules/rules-of-hooks' },
        { title: 'patterns.dev — Hooks Pattern', url: 'https://www.patterns.dev/react/hooks-pattern' },
      ],
      quiz: [
        {
          id: 'shared-state',
          kind: 'single',
          prompt: {
            ru: 'Два компонента вызывают один и тот же кастомный хук `useCounter()` с `useState` внутри. Делят ли они состояние?',
            en: 'Two components call the same custom hook `useCounter()` with `useState` inside. Do they share state?',
          },
          options: [
            { id: 'a', text: { ru: 'Нет: каждый вызов хука получает своё независимое состояние', en: 'No: each hook call gets its own independent state' } },
            { id: 'b', text: { ru: 'Да: хук — общий модуль', en: 'Yes: the hook is a shared module' } },
            { id: 'c', text: { ru: 'Только если компоненты соседние', en: 'Only if the components are siblings' } },
            { id: 'd', text: { ru: 'Только в Strict Mode', en: 'Only in Strict Mode' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Кастомный хук делится логикой, а не состоянием — как если бы код был написан в каждом компоненте. Для общего состояния нужен подъём состояния, контекст или внешний стор.',
            en: 'A custom hook shares logic, not state — as if the code were written inside each component. Shared state needs lifting state up, context or an external store.',
          },
          difficulty: 1,
        },
        {
          id: 'snapshot-stable',
          kind: 'single',
          prompt: {
            ru: 'Что произойдёт, если `getSnapshot` в `useSyncExternalStore` каждый раз возвращает новый объект `{ ...state }`?',
            en: 'What happens if `getSnapshot` in `useSyncExternalStore` returns a new object `{ ...state }` every time?',
          },
          options: [
            { id: 'a', text: { ru: 'React посчитает, что снимок всё время меняется, и уйдёт в бесконечный цикл рендеров', en: 'React will think the snapshot keeps changing and fall into an infinite render loop' } },
            { id: 'b', text: { ru: 'Ничего, это рекомендуемый способ', en: 'Nothing; that is the recommended way' } },
            { id: 'c', text: { ru: 'Компонент никогда не перерисуется', en: 'The component will never re-render' } },
            { id: 'd', text: { ru: 'React выбросит ошибку типов', en: 'React throws a type error' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Снимки сравниваются через `Object.is`; новый объект на каждый вызов всегда «отличается». `getSnapshot` должен возвращать тот же объект, пока состояние не изменилось.',
            en: 'Snapshots are compared with `Object.is`; a new object per call always "differs". `getSnapshot` must return the same object until state changes.',
          },
          difficulty: 2,
        },
        {
          id: 'rules-why',
          kind: 'single',
          prompt: { ru: 'Почему хуки нельзя вызывать внутри условий?', en: 'Why can hooks not be called inside conditions?' },
          options: [
            { id: 'a', text: { ru: 'React сопоставляет вызовы хуков с их состоянием по порядку вызова', en: 'React matches hook calls to their state by call order' } },
            { id: 'b', text: { ru: 'Условия медленные', en: 'Conditions are slow' } },
            { id: 'c', text: { ru: 'Так требует синтаксис JSX', en: 'JSX syntax requires it' } },
            { id: 'd', text: { ru: 'Хуки работают только в классах', en: 'Hooks only work in classes' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Состояние хуков хранится списком в fiber компонента; пропуск одного вызова сдвигает все последующие на чужие ячейки. Условие нужно переносить внутрь хука.',
            en: 'Hook state is stored as a list on the component\'s fiber; skipping one call shifts every following call to the wrong slot. Move the condition inside the hook.',
          },
          difficulty: 1,
        },
        {
          id: 'hooks-gof',
          kind: 'multiple',
          prompt: { ru: 'Какие соответствия «хук — паттерн GoF» верны?', en: 'Which "hook — GoF pattern" mappings are correct?' },
          options: [
            { id: 'a', text: { ru: '`useEffect` с подпиской и очисткой — наблюдатель', en: '`useEffect` with a subscription and cleanup — Observer' } },
            { id: 'b', text: { ru: 'Хук, принимающий функцию `compare` или `select`, — стратегия', en: 'A hook taking a `compare` or `select` function — Strategy' } },
            { id: 'c', text: { ru: '`useSyncExternalStore` — подписка на внешний издатель (наблюдатель)', en: '`useSyncExternalStore` — subscribing to an external publisher (Observer)' } },
            { id: 'd', text: { ru: '`useState` — абстрактная фабрика', en: '`useState` — Abstract Factory' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Подписки — наблюдатель, функции-параметры — стратегия. `useState` хранит состояние компонента и к семействам продуктов отношения не имеет.',
            en: 'Subscriptions are Observer and function parameters are Strategy. `useState` holds component state and has nothing to do with product families.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'external-store',
          title: { ru: 'Внешний стор для useSyncExternalStore', en: 'External store for useSyncExternalStore' },
          description: {
            ru: 'Напишите `createExternalStore(initial)` с методами `getSnapshot()`, `setState(update)` и `subscribe(listener)`. `update` — новое значение или функция `prev => next`. Если новое значение `Object.is`-равно текущему, ничего не происходит; иначе состояние меняется и все слушатели вызываются без аргументов. `subscribe` возвращает функцию отписки. `getSnapshot` между изменениями возвращает один и тот же объект. Затем `select(store, selector)` возвращает функцию, которая при неизменном состоянии отдаёт закэшированный результат селектора.',
            en: 'Write `createExternalStore(initial)` with `getSnapshot()`, `setState(update)` and `subscribe(listener)`. `update` is a new value or a function `prev => next`. If the new value is `Object.is`-equal to the current one, nothing happens; otherwise state changes and every listener is called with no arguments. `subscribe` returns an unsubscribe function. Between changes `getSnapshot` returns the same object. Then `select(store, selector)` returns a function that, while the state is unchanged, returns the cached selector result.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function createExternalStore(initial) {\n  let state = initial;\n  const listeners = [];\n  return {\n    getSnapshot: () => ({ ...state }),\n    setState(update) {\n      state = update;\n      listeners.forEach((l) => l());\n    },\n    subscribe(listener) {\n      listeners.push(listener);\n    },\n  };\n}\n\nfunction select(store, selector) {\n  return () => selector(store.getSnapshot());\n}\n',
          solution:
            'function createExternalStore(initial) {\n  let state = initial;\n  const listeners = new Set();\n  return {\n    getSnapshot: () => state,\n    setState(update) {\n      const next = typeof update === "function" ? update(state) : update;\n      if (Object.is(next, state)) return;\n      state = next;\n      [...listeners].forEach((listener) => listener());\n    },\n    subscribe(listener) {\n      listeners.add(listener);\n      return () => listeners.delete(listener);\n    },\n  };\n}\n\nfunction select(store, selector) {\n  let lastState;\n  let lastResult;\n  let initialised = false;\n  return () => {\n    const state = store.getSnapshot();\n    if (!initialised || !Object.is(state, lastState)) {\n      lastState = state;\n      lastResult = selector(state);\n      initialised = true;\n    }\n    return lastResult;\n  };\n}\n',
          tests: `
test('snapshot is stable between changes', () => {
  const store = createExternalStore({ count: 0 });
  expect(store.getSnapshot()).toBe(store.getSnapshot());
});

test('setState with value and updater notifies listeners', () => {
  const store = createExternalStore({ count: 0 });
  const listener = fn();
  store.subscribe(listener);
  store.setState((s) => ({ count: s.count + 1 }));
  store.setState({ count: 5 });
  expect(store.getSnapshot()).toEqual({ count: 5 });
  expect(listener).toHaveBeenCalledTimes(2);
});

test('equal state does not notify; unsubscribe works', () => {
  const store = createExternalStore(1);
  const listener = fn();
  const unsubscribe = store.subscribe(listener);
  store.setState(1);
  store.setState((s) => s);
  expect(listener).toHaveBeenCalledTimes(0);
  unsubscribe();
  store.setState(2);
  expect(listener).toHaveBeenCalledTimes(0);
});

test('select caches by state identity', () => {
  const store = createExternalStore({ items: [1, 2, 3] });
  const selector = fn((s) => s.items.filter((x) => x > 1));
  const getBig = select(store, selector);
  const first = getBig();
  expect(getBig()).toBe(first);
  expect(selector).toHaveBeenCalledTimes(1);
  store.setState((s) => ({ items: [...s.items, 4] }));
  expect(getBig()).toEqual([2, 3, 4]);
  expect(selector).toHaveBeenCalledTimes(2);
});
`,
          hints: [
            { ru: '`getSnapshot` должен возвращать саму переменную `state`, а не копию.', en: '`getSnapshot` must return the `state` variable itself, not a copy.' },
            { ru: 'В `select` запоминайте последнее состояние и результат.', en: 'In `select` remember the last state and result.' },
          ],
        },
      ],
    },
    {
      id: 'compound-container',
      title: { ru: 'Составные и контейнерные компоненты', en: 'Compound and container components' },
      summary: {
        ru: 'Компоненты с общим неявным состоянием через контекст, headless-библиотеки и разделение на контейнеры и представления в эпоху хуков.',
        en: 'Components sharing implicit state via context, headless libraries, and the container/presentational split in the hooks era.',
      },
      sources: [
        { title: 'patterns.dev — Compound Pattern', url: 'https://www.patterns.dev/react/compound-pattern' },
        { title: 'patterns.dev — Container/Presentational Pattern', url: 'https://www.patterns.dev/react/presentational-container-pattern' },
        { title: 'Dan Abramov — Presentational and Container Components', url: 'https://medium.com/@dan_abramov/smart-and-dumb-components-7ca2f9a7c7d0' },
        { title: 'Radix UI — Primitives', url: 'https://www.radix-ui.com/primitives' },
      ],
      quiz: [
        {
          id: 'compound-benefit',
          kind: 'single',
          prompt: { ru: 'Главное преимущество составных компонентов перед API `items={[{ label, content }]}`?', en: 'The main advantage of compound components over an `items={[{ label, content }]}` API?' },
          options: [
            { id: 'a', text: { ru: 'Гибкая разметка при маленьком API: потребитель сам компонует части', en: 'Flexible markup with a small API: the consumer composes the parts' } },
            { id: 'b', text: { ru: 'Меньше кода в бандле при любом использовании', en: 'Less bundle code in every case' } },
            { id: 'c', text: { ru: 'Отсутствие состояния', en: 'No state at all' } },
            { id: 'd', text: { ru: 'Работают без React', en: 'They work without React' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Иконки, бейджи и нестандартное расположение не требуют новых пропсов-настроек. Состояние у составных компонентов есть — оно общее и неявное.',
            en: 'Icons, badges and unusual layouts need no new configuration props. Compound components do have state — it is shared and implicit.',
          },
          difficulty: 1,
        },
        {
          id: 'context-vs-clone',
          kind: 'single',
          prompt: { ru: 'Почему для общего состояния составных компонентов предпочитают контекст, а не `Children.map` + `cloneElement`?', en: 'Why is context preferred over `Children.map` + `cloneElement` for compound component state?' },
          options: [
            { id: 'a', text: { ru: '`cloneElement` видит только прямых детей и ломается при обёртке в другой элемент', en: '`cloneElement` sees only direct children and breaks when a child is wrapped in another element' } },
            { id: 'b', text: { ru: '`cloneElement` удалён из React', en: '`cloneElement` was removed from React' } },
            { id: 'c', text: { ru: 'Контекст не вызывает рендеров', en: 'Context causes no renders' } },
            { id: 'd', text: { ru: 'Разницы нет', en: 'There is no difference' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Контекст доступен на любой глубине, поэтому `<Tabs.Tab>` можно обернуть в `<div>` или свой компонент. `cloneElement` не удалён, но документация называет его редким и хрупким.',
            en: 'Context is available at any depth, so `<Tabs.Tab>` can be wrapped in a `<div>` or a custom component. `cloneElement` is not removed, but the docs call it uncommon and fragile.',
          },
          difficulty: 2,
        },
        {
          id: 'abramov-update',
          kind: 'single',
          prompt: { ru: 'Что Дэн Абрамов позже написал о разделении на контейнерные и презентационные компоненты?', en: 'What did Dan Abramov later write about the container/presentational split?' },
          options: [
            { id: 'a', text: { ru: 'Что больше не советует так делить компоненты: хуки позволяют вынести логику без лишнего слоя', en: 'That he no longer suggests splitting components this way: hooks let you extract logic without an extra layer' } },
            { id: 'b', text: { ru: 'Что разделение обязательно во всех приложениях', en: 'That the split is mandatory in every app' } },
            { id: 'c', text: { ru: 'Что контейнеры должны рендерить разметку', en: 'That containers must render markup' } },
            { id: 'd', text: { ru: 'Ничего не писал', en: 'He wrote nothing' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В примечании 2019 года Абрамов отметил, что хуки делают то же без искусственного деления. Полезная часть — чистые презентационные компоненты и данные у краёв — осталась.',
            en: 'In a 2019 note Abramov said hooks do the same without an artificial split. The useful part — pure presentational components and data at the edges — remains.',
          },
          difficulty: 1,
        },
        {
          id: 'headless',
          kind: 'multiple',
          prompt: { ru: 'Что берут на себя headless-библиотеки вроде Radix UI?', en: 'What do headless libraries like Radix UI take care of?' },
          options: [
            { id: 'a', text: { ru: 'Состояние компонента (открыт/закрыт, выбранное значение)', en: 'Component state (open/closed, selected value)' } },
            { id: 'b', text: { ru: 'Управление фокусом и клавиатурой', en: 'Focus and keyboard management' } },
            { id: 'c', text: { ru: 'ARIA-атрибуты', en: 'ARIA attributes' } },
            { id: 'd', text: { ru: 'Готовые стили фирменного дизайна', en: 'Ready-made branded styles' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Headless-примитивы дают поведение и доступность, а разметку и стили оставляют вам. Готовый фирменный дизайн — это задача дизайн-системы поверх них.',
            en: 'Headless primitives provide behaviour and accessibility and leave markup and styles to you. A branded look is the job of a design system built on top.',
          },
          difficulty: 1,
        },
      ],
    },
    {
      id: 'middleware',
      title: { ru: 'Middleware', en: 'Middleware' },
      summary: {
        ru: 'Линейный `next` в Express, луковица Koa, `store => next => action` и `applyMiddleware` в Redux, порядок слоёв.',
        en: 'Express\'s linear `next`, Koa\'s onion, `store => next => action` and `applyMiddleware` in Redux, and layer order.',
      },
      sources: [
        { title: 'Redux — Middleware', url: 'https://redux.js.org/understanding/history-and-design/middleware' },
        { title: 'Koa — Cascading', url: 'https://koajs.com/#cascading' },
        { title: 'Express — Using middleware', url: 'https://expressjs.com/en/guide/using-middleware.html' },
      ],
      quiz: [
        {
          id: 'onion-order',
          kind: 'single',
          prompt: {
            ru: 'Каждый middleware Koa логирует `X-in`, делает `await next()`, затем логирует `X-out`. Порядок для `[a, b]`?',
            en: 'Each Koa middleware logs `X-in`, does `await next()`, then logs `X-out`. What is the order for `[a, b]`?',
          },
          options: [
            { id: 'a', text: '`a-in, b-in, b-out, a-out`' },
            { id: 'b', text: '`a-in, a-out, b-in, b-out`' },
            { id: 'c', text: '`b-in, a-in, a-out, b-out`' },
            { id: 'd', text: '`a-in, b-in, a-out, b-out`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`await next()` выполняет всё, что ниже по стеку, и только потом возвращает управление — это «луковица»: внутрь по порядку, наружу в обратном порядке.',
            en: '`await next()` runs everything downstream before returning control — the "onion": in order on the way in, reverse order on the way out.',
          },
          difficulty: 1,
        },
        {
          id: 'redux-signature',
          kind: 'single',
          prompt: { ru: 'Что получает каждый уровень сигнатуры `store => next => action`?', en: 'What does each level of the `store => next => action` signature receive?' },
          options: [
            { id: 'a', text: { ru: 'API стора `{ getState, dispatch }`, следующий dispatch в цепочке, само действие', en: 'The store API `{ getState, dispatch }`, the next dispatch in the chain, the action itself' } },
            { id: 'b', text: { ru: 'Редьюсер, состояние, действие', en: 'The reducer, the state, the action' } },
            { id: 'c', text: { ru: 'Компонент, пропсы, событие', en: 'The component, props, an event' } },
            { id: 'd', text: { ru: 'Три одинаковые функции dispatch', en: 'Three identical dispatch functions' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Каррирование позволяет `applyMiddleware` сначала передать API стора, затем связать цепочку через `next`, а действие приходит при каждом `dispatch`.',
            en: 'Currying lets `applyMiddleware` pass the store API first, then link the chain via `next`, while the action arrives on each `dispatch`.',
          },
          difficulty: 2,
        },
        {
          id: 'logger-thunk-order',
          kind: 'single',
          prompt: {
            ru: 'Middleware подключены как `applyMiddleware(thunk, logger)`. Увидит ли логгер функцию-thunk, переданную в `dispatch`?',
            en: 'Middleware are applied as `applyMiddleware(thunk, logger)`. Will the logger see a thunk function passed to `dispatch`?',
          },
          options: [
            { id: 'a', text: { ru: 'Нет: thunk стоит раньше, вызывает функцию и не передаёт её в `next`', en: 'No: thunk comes first, calls the function and does not pass it to `next`' } },
            { id: 'b', text: { ru: 'Да, логгер видит всё', en: 'Yes, the logger sees everything' } },
            { id: 'c', text: { ru: 'Порядок middleware в Redux не важен', en: 'Middleware order in Redux does not matter' } },
            { id: 'd', text: { ru: 'Redux бросит ошибку', en: 'Redux throws an error' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Первый middleware — внешний. Thunk перехватывает функцию и не зовёт `next`, поэтому логгер увидит только обычные действия, которые thunk диспатчит позже.',
            en: 'The first middleware is the outermost. Thunk intercepts the function and does not call `next`, so the logger sees only the plain actions thunk dispatches later.',
          },
          difficulty: 2,
        },
        {
          id: 'middleware-examples',
          kind: 'multiple',
          prompt: { ru: 'Что из перечисленного устроено как middleware?', en: 'Which of these work like middleware?' },
          options: [
            { id: 'a', text: { ru: 'Перехватчики axios', en: 'axios interceptors' } },
            { id: 'b', text: { ru: 'Цепочка Apollo Link с `forward(operation)`', en: 'An Apollo Link chain with `forward(operation)`' } },
            { id: 'c', text: { ru: 'redux-observable', en: 'redux-observable' } },
            { id: 'd', text: '`Array.prototype.sort`' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Все три встраиваются между отправкой запроса или действия и его обработкой и могут передать его дальше. `sort` — алгоритм со стратегией сравнения, а не цепочка обработчиков.',
            en: 'All three sit between sending a request or action and handling it, and can pass it on. `sort` is an algorithm with a comparison strategy, not a handler chain.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'koa-compose',
          title: { ru: 'compose для middleware в стиле Koa', en: 'Koa-style middleware compose' },
          description: {
            ru: 'Напишите `compose(middlewares)`, возвращающую `(ctx) => Promise`. Каждый middleware — `async (ctx, next) => {}`; `next()` запускает следующий и возвращает промис, который выполняется после завершения всего нижележащего стека. Порядок — «луковица». Пустой массив — сразу выполненный промис. Повторный вызов `next()` в одном middleware отклоняет промис ошибкой `next() called multiple times`. Ошибка в любом middleware отклоняет итоговый промис.',
            en: 'Write `compose(middlewares)` returning `(ctx) => Promise`. Each middleware is `async (ctx, next) => {}`; `next()` runs the next one and returns a promise that settles after the whole downstream stack finishes. The order is an "onion". An empty array gives an immediately resolved promise. Calling `next()` twice in one middleware rejects with `next() called multiple times`. An error in any middleware rejects the resulting promise.',
          },
          difficulty: 3,
          language: 'javascript',
          starter: 'function compose(middlewares) {\n  return async (ctx) => {\n    for (const mw of middlewares) await mw(ctx, async () => {});\n  };\n}\n',
          solution:
            'function compose(middlewares) {\n  return (ctx) => {\n    let index = -1;\n    const dispatch = (i) => {\n      if (i <= index) return Promise.reject(new Error("next() called multiple times"));\n      index = i;\n      const fn = middlewares[i];\n      if (!fn) return Promise.resolve();\n      try {\n        return Promise.resolve(fn(ctx, () => dispatch(i + 1)));\n      } catch (error) {\n        return Promise.reject(error);\n      }\n    };\n    return dispatch(0);\n  };\n}\n',
          tests: `
test('onion order', async () => {
  const log = [];
  const mw = (name) => async (ctx, next) => { log.push(name + '-in'); await next(); log.push(name + '-out'); };
  await compose([mw('a'), mw('b'), mw('c')])({});
  expect(log).toEqual(['a-in', 'b-in', 'c-in', 'c-out', 'b-out', 'a-out']);
});

test('next waits for async downstream work', async () => {
  const ctx = { body: null };
  await compose([
    async (c, next) => { await next(); c.body = c.body.toUpperCase(); },
    async (c) => { await sleep(10); c.body = 'hello'; },
  ])(ctx);
  expect(ctx.body).toBe('HELLO');
});

test('a middleware may stop the chain', async () => {
  const last = fn();
  await compose([async () => {}, last])({});
  expect(last).toHaveBeenCalledTimes(0);
});

test('empty stack resolves', async () => {
  await expect(compose([])({})).resolves.toBeUndefined();
});

test('next twice rejects', async () => {
  await expect(compose([async (c, next) => { await next(); await next(); }])({})).rejects.toHaveProperty('message', 'next() called multiple times');
});

test('errors propagate', async () => {
  await expect(compose([async (c, next) => next(), async () => { throw new Error('boom'); }])({})).rejects.toHaveProperty('message', 'boom');
});
`,
          hints: [
            { ru: 'Рекурсивный `dispatch(i)` с запоминанием последнего вызванного индекса.', en: 'A recursive `dispatch(i)` that remembers the last called index.' },
          ],
        },
        {
          id: 'apply-middleware',
          title: { ru: 'applyMiddleware для Redux', en: 'Redux applyMiddleware' },
          description: {
            ru: 'Дан простой `createStore(reducer, initialState)` (он объявлен в стартовом коде, не меняйте его). Напишите `applyMiddleware(...middlewares)`, возвращающую `(createStore) => (reducer, initialState) => store`, где `store.dispatch` проходит через middleware с сигнатурой `api => next => action`. `api` — `{ getState, dispatch }`, и его `dispatch` снова идёт через всю цепочку. Первый middleware — внешний. Также напишите `thunk`: если действие — функция, вызывает её с `(dispatch, getState)` и возвращает результат, иначе передаёт в `next`.',
            en: 'A simple `createStore(reducer, initialState)` is given (declared in the starter; do not change it). Write `applyMiddleware(...middlewares)` returning `(createStore) => (reducer, initialState) => store`, where `store.dispatch` goes through middleware with the signature `api => next => action`. `api` is `{ getState, dispatch }`, and its `dispatch` goes through the whole chain again. The first middleware is the outermost. Also write `thunk`: if the action is a function, call it with `(dispatch, getState)` and return the result, otherwise pass it to `next`.',
          },
          difficulty: 3,
          language: 'javascript',
          starter: 'function createStore(reducer, initialState) {\n  let state = initialState;\n  return {\n    getState: () => state,\n    dispatch(action) {\n      state = reducer(state, action);\n      return action;\n    },\n  };\n}\n\nfunction applyMiddleware(...middlewares) {\n  return (createStore) => createStore;\n}\n\nconst thunk = () => (next) => (action) => next(action);\n',
          solution:
            'function createStore(reducer, initialState) {\n  let state = initialState;\n  return {\n    getState: () => state,\n    dispatch(action) {\n      state = reducer(state, action);\n      return action;\n    },\n  };\n}\n\nfunction applyMiddleware(...middlewares) {\n  return (createStore) => (reducer, initialState) => {\n    const store = createStore(reducer, initialState);\n    let dispatch = () => {\n      throw new Error("Dispatching while constructing middleware");\n    };\n    const api = { getState: store.getState, dispatch: (action) => dispatch(action) };\n    const chain = middlewares.map((middleware) => middleware(api));\n    dispatch = chain.reduceRight((next, layer) => layer(next), store.dispatch);\n    return { ...store, dispatch };\n  };\n}\n\nconst thunk = ({ dispatch, getState }) => (next) => (action) =>\n  typeof action === "function" ? action(dispatch, getState) : next(action);\n',
          tests: `
const reducer = (state, action) => (action.type === 'add' ? state + action.by : state);

test('middleware order: first is outermost', () => {
  const log = [];
  const mw = (name) => () => (next) => (action) => { log.push(name); return next(action); };
  const store = applyMiddleware(mw('a'), mw('b'))(createStore)(reducer, 0);
  store.dispatch({ type: 'add', by: 2 });
  expect(log).toEqual(['a', 'b']);
  expect(store.getState()).toBe(2);
});

test('middleware can transform actions', () => {
  const double = () => (next) => (action) => next({ ...action, by: action.by * 2 });
  const store = applyMiddleware(double)(createStore)(reducer, 0);
  store.dispatch({ type: 'add', by: 5 });
  expect(store.getState()).toBe(10);
});

test('thunk dispatches through the whole chain', () => {
  const seen = [];
  const logger = () => (next) => (action) => { seen.push(action.type); return next(action); };
  const store = applyMiddleware(thunk, logger)(createStore)(reducer, 1);
  const result = store.dispatch((dispatch, getState) => {
    dispatch({ type: 'add', by: 1 });
    dispatch({ type: 'add', by: getState() });
    return 'done';
  });
  expect(result).toBe('done');
  expect(store.getState()).toBe(4);
  expect(seen).toEqual(['add', 'add']);
});

test('no middleware behaves like the plain store', () => {
  const store = applyMiddleware()(createStore)(reducer, 3);
  store.dispatch({ type: 'add', by: 1 });
  expect(store.getState()).toBe(4);
});
`,
          hints: [
            { ru: '`api.dispatch` должен ссылаться на переменную `dispatch`, которую вы переопределите после сборки цепочки.', en: '`api.dispatch` must refer to a `dispatch` variable you reassign after building the chain.' },
            { ru: 'Соберите цепочку через `reduceRight`, начиная с `store.dispatch`.', en: 'Build the chain with `reduceRight`, starting from `store.dispatch`.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'gof-ancestors',
      kind: 'multiple',
      prompt: { ru: 'Какие пары «паттерн React/JS — предок из GoF» верны?', en: 'Which "React/JS pattern — GoF ancestor" pairs are correct?' },
      options: [
        { id: 'a', text: { ru: 'HOC — декоратор', en: 'HOC — Decorator' } },
        { id: 'b', text: { ru: 'Middleware — цепочка обязанностей', en: 'Middleware — Chain of Responsibility' } },
        { id: 'c', text: { ru: '`useSyncExternalStore` — наблюдатель', en: '`useSyncExternalStore` — Observer' } },
        { id: 'd', text: { ru: 'Составные компоненты — одиночка', en: 'Compound components — Singleton' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'HOC оборачивает и добавляет поведение, middleware передают запрос по цепочке, подписка на стор — наблюдатель. Составные компоненты ближе к компоновщику и посреднику (общий контекст), а не к одиночке.',
        en: 'HOCs wrap and add behaviour, middleware pass a request along a chain, a store subscription is Observer. Compound components are closer to Composite and Mediator (shared context), not Singleton.',
      },
      difficulty: 2,
    },
    {
      id: 'reuse-choice',
      kind: 'single',
      prompt: {
        ru: 'Нужно переиспользовать в пяти компонентах логику подписки на размер окна. Что выбрать в современном React?',
        en: 'You need to reuse window-size subscription logic in five components. What do you choose in modern React?',
      },
      options: [
        { id: 'a', text: { ru: 'Кастомный хук `useWindowSize()`', en: 'A custom hook `useWindowSize()`' } },
        { id: 'b', text: { ru: 'HOC `withWindowSize` вокруг каждого компонента', en: 'A `withWindowSize` HOC around each component' } },
        { id: 'c', text: { ru: 'Глобальную переменную, которую компоненты читают при рендере', en: 'A global variable components read during render' } },
        { id: 'd', text: { ru: 'Наследование компонентов от общего класса', en: 'Component inheritance from a shared class' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Хук даёт явный источник данных, нет лишних узлов дерева и конфликтов имён. HOC сработает, но хуже по всем этим пунктам; глобальная переменная не вызовет перерисовку.',
        en: 'A hook gives an explicit data source, no extra tree nodes and no name collisions. A HOC works but is worse on all those points; a global variable does not trigger re-renders.',
      },
      difficulty: 1,
    },
    {
      id: 'module-and-store',
      kind: 'single',
      prompt: {
        ru: 'Внешний стор создан в модуле `store.js` и подключён через `useSyncExternalStore`. Какие паттерны здесь сочетаются?',
        en: 'An external store is created in a `store.js` module and connected via `useSyncExternalStore`. Which patterns combine here?',
      },
      options: [
        { id: 'a', text: { ru: 'Модуль (одиночка по природе) и наблюдатель', en: 'Module (a singleton by nature) and Observer' } },
        { id: 'b', text: { ru: 'Строитель и прототип', en: 'Builder and Prototype' } },
        { id: 'c', text: { ru: 'Мост и легковес', en: 'Bridge and Flyweight' } },
        { id: 'd', text: { ru: 'Посетитель и итератор', en: 'Visitor and Iterator' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Модуль вычисляется один раз и делит стор между импортёрами, а `subscribe`/`getSnapshot` — контракт наблюдателя. Осторожно при SSR: такой стор общий для всех запросов.',
        en: 'The module is evaluated once and shares the store among importers, while `subscribe`/`getSnapshot` is the Observer contract. Beware with SSR: such a store is shared by all requests.',
      },
      difficulty: 2,
    },
  ],
};
