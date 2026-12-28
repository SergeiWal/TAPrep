import type { SectionDef } from '../../../types';

export const rendering: SectionDef = {
  id: 'rendering',
  title: { ru: 'Модель рендеринга', en: 'Rendering model' },
  summary: {
    ru: 'Фазы render и commit, reconciliation, ключи и чистота компонентов.',
    en: 'Render and commit phases, reconciliation, keys and component purity.',
  },
  articles: [
    {
      id: 'render-and-commit',
      title: { ru: 'Фазы render и commit', en: 'Render and commit phases' },
      summary: {
        ru: 'Trigger, render, commit: что React делает на каждом шаге и почему рендер не равен обновлению DOM.',
        en: 'Trigger, render, commit: what React does at each step and why rendering is not updating the DOM.',
      },
      sources: [
        { title: 'react.dev — Render and Commit', url: 'https://react.dev/learn/render-and-commit' },
        { title: 'react.dev — State as a Snapshot', url: 'https://react.dev/learn/state-as-a-snapshot' },
      ],
      quiz: [
        {
          id: 'render-vs-commit',
          kind: 'single',
          prompt: { ru: 'Какая фаза в React применяет изменения к DOM?', en: 'Which React phase applies changes to the DOM?' },
          options: [
            { id: 'a', text: 'Trigger' },
            { id: 'b', text: 'Render' },
            { id: 'c', text: 'Commit' },
            { id: 'd', text: 'Paint' },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Render только вызывает компоненты и вычисляет новое дерево. DOM меняется в commit. Paint — шаг браузера после коммита, а не React.',
            en: 'Render only calls components and computes the new tree. The DOM changes in the commit. Paint is the browser step after the commit, not a React one.',
          },
          difficulty: 1,
        },
        {
          id: 'interruptible',
          kind: 'multiple',
          prompt: { ru: 'Что верно про фазу render?', en: 'What is true about the render phase?' },
          options: [
            { id: 'a', text: { ru: 'Её работа может быть отброшена и выполнена заново', en: 'Its work may be thrown away and redone' } },
            { id: 'b', text: { ru: 'При конкурентном рендеринге её можно прервать', en: 'It can be interrupted in concurrent rendering' } },
            { id: 'c', text: { ru: 'В ней привязываются refs к DOM-узлам', en: 'Refs are attached to DOM nodes in it' } },
            { id: 'd', text: { ru: 'В ней нельзя делать побочные эффекты', en: 'Side effects are not allowed in it' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Render — чистое вычисление: его можно прервать, повторить или выбросить, поэтому эффекты в нём запрещены. Refs привязываются в commit, когда DOM-узлы уже готовы.',
            en: 'Render is pure computation: it can be interrupted, repeated or discarded, so effects are forbidden in it. Refs are attached in the commit, when DOM nodes are ready.',
          },
          difficulty: 2,
        },
        {
          id: 'snapshot',
          kind: 'single',
          prompt: {
            ru: 'Каким будет `count` после клика, если до него он был `0`?\n\n```jsx\nfunction onClick() {\n  setCount(count + 1);\n  setCount(count + 1);\n  setCount(count + 1);\n}\n```',
            en: 'What is `count` after the click if it was `0` before?\n\n```jsx\nfunction onClick() {\n  setCount(count + 1);\n  setCount(count + 1);\n  setCount(count + 1);\n}\n```',
          },
          options: [
            { id: 'a', text: '1' },
            { id: 'b', text: '3' },
            { id: 'c', text: '0' },
            { id: 'd', text: { ru: 'Зависит от батчинга', en: 'Depends on batching' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В этом рендере `count` — константа `0`, поэтому все три вызова ставят в очередь значение `1`. Чтобы получить `3`, нужна функция-обновитель `setCount(c => c + 1)`. Батчинг влияет на число рендеров, а не на значение.',
            en: 'In this render `count` is the constant `0`, so all three calls queue the value `1`. To get `3` you need an updater `setCount(c => c + 1)`. Batching changes the number of renders, not the value.',
          },
          difficulty: 1,
        },
        {
          id: 'parent-rerender',
          kind: 'single',
          prompt: {
            ru: 'Компонент `Parent` изменил своё состояние. Какие компоненты React вызовет снова (без `memo`)?',
            en: '`Parent` changed its state. Which components does React call again (no `memo`)?',
          },
          options: [
            { id: 'a', text: { ru: 'Только `Parent`', en: 'Only `Parent`' } },
            { id: 'b', text: { ru: '`Parent` и всё поддерево, которое он возвращает', en: '`Parent` and the whole subtree it returns' } },
            { id: 'c', text: { ru: 'Всё приложение от корня', en: 'The whole app from the root' } },
            { id: 'd', text: { ru: 'Только дочерние компоненты, чьи props изменились', en: 'Only children whose props changed' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Рендер рекурсивен: React вызывает компонент с новым состоянием и всех его потомков. Пропуск по сравнению props добавляет только `memo` (или React Compiler). Предки и соседи не затрагиваются.',
            en: 'Rendering is recursive: React calls the component with new state and all its descendants. Skipping by props comparison is what `memo` (or the React Compiler) adds. Ancestors and siblings are not touched.',
          },
          difficulty: 1,
        },
        {
          id: 'layout-before-paint',
          kind: 'single',
          prompt: { ru: 'Что выполняется до того, как браузер нарисует кадр после коммита?', en: 'What runs before the browser paints after a commit?' },
          options: [
            { id: 'a', text: '`useEffect`' },
            { id: 'b', text: '`useLayoutEffect`' },
            { id: 'c', text: { ru: 'Оба эффекта', en: 'Both effects' } },
            { id: 'd', text: { ru: 'Ни один', en: 'Neither' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`useLayoutEffect` выполняется синхронно после мутаций DOM и до отрисовки, поэтому подходит для измерений. `useEffect` обычно выполняется после отрисовки.',
            en: '`useLayoutEffect` runs synchronously after DOM mutations and before paint, which makes it suitable for measuring. `useEffect` normally runs after paint.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'reconciliation',
      title: { ru: 'Reconciliation и сохранение состояния', en: 'Reconciliation and state preservation' },
      summary: {
        ru: 'Эвристика сравнения деревьев за O(n), обновление на месте и перемонтирование, состояние как свойство позиции.',
        en: 'The O(n) tree diffing heuristic, updating in place vs remounting, state as a property of position.',
      },
      sources: [
        { title: 'react.dev — Preserving and Resetting State', url: 'https://react.dev/learn/preserving-and-resetting-state' },
        { title: 'legacy.reactjs.org — Reconciliation', url: 'https://legacy.reactjs.org/docs/reconciliation.html' },
      ],
      quiz: [
        {
          id: 'type-change',
          kind: 'single',
          prompt: {
            ru: 'Что произойдёт с состоянием `Counter`?\n\n```jsx\n{wrapped ? <div><Counter /></div> : <section><Counter /></section>}\n```',
            en: 'What happens to the state of `Counter`?\n\n```jsx\n{wrapped ? <div><Counter /></div> : <section><Counter /></section>}\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Сохранится: тип `Counter` тот же', en: 'It is kept: the type of `Counter` is the same' } },
            { id: 'b', text: { ru: 'Сбросится: родитель сменил тип, и поддерево перемонтируется', en: 'It resets: the parent changed type, so the subtree remounts' } },
            { id: 'c', text: { ru: 'Сохранится, если у `Counter` есть `key`', en: 'It is kept if `Counter` has a `key`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Смена типа элемента (`div` → `section`) уничтожает всё его поддерево. Ключ на `Counter` не спасает: ключи сравниваются только среди соседей одного родителя.',
            en: 'Changing the element type (`div` → `section`) destroys its whole subtree. A key on `Counter` does not help: keys are compared only among siblings of one parent.',
          },
          difficulty: 2,
        },
        {
          id: 'nested-definition',
          kind: 'single',
          prompt: {
            ru: 'Почему `Input` теряет введённый текст при каждом рендере `Form`?\n\n```jsx\nfunction Form() {\n  const [n, setN] = useState(0);\n  function Input() { return <input />; }\n  return <><Input /><button onClick={() => setN(n + 1)}>+</button></>;\n}\n```',
            en: 'Why does `Input` lose the typed text on every render of `Form`?\n\n```jsx\nfunction Form() {\n  const [n, setN] = useState(0);\n  function Input() { return <input />; }\n  return <><Input /><button onClick={() => setN(n + 1)}>+</button></>;\n}\n```',
          },
          options: [
            { id: 'a', text: { ru: 'У `input` нет `value`', en: '`input` has no `value`' } },
            { id: 'b', text: { ru: 'Каждый рендер создаёт новую функцию `Input`, то есть новый тип', en: 'Every render creates a new `Input` function, i.e. a new type' } },
            { id: 'c', text: { ru: 'Не хватает `key`', en: 'A `key` is missing' } },
            { id: 'd', text: { ru: 'React всегда пересоздаёт неконтролируемые поля', en: 'React always recreates uncontrolled inputs' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Тип компонента сравнивается по ссылке на функцию. Вложенное объявление даёт новую функцию на каждом рендере, и React перемонтирует поддерево. Неконтролируемый `input` сам по себе текст не теряет.',
            en: 'A component type is compared by function reference. A nested declaration yields a new function every render, so React remounts the subtree. An uncontrolled `input` keeps its text by itself.',
          },
          difficulty: 2,
        },
        {
          id: 'reset-ways',
          kind: 'multiple',
          prompt: { ru: 'Какие способы намеренно сбрасывают состояние компонента?', en: "Which techniques deliberately reset a component's state?" },
          options: [
            { id: 'a', text: { ru: 'Передать другой `key`', en: 'Pass a different `key`' } },
            { id: 'b', text: { ru: 'Отрендерить его на другой позиции дерева', en: 'Render it at a different position in the tree' } },
            { id: 'c', text: { ru: 'Передать новые props тому же компоненту на той же позиции', en: 'Pass new props to the same component at the same position' } },
            { id: 'd', text: { ru: 'Обернуть в `memo`', en: 'Wrap it in `memo`' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Состояние привязано к позиции и ключу. Новые props на той же позиции обновляют компонент, сохраняя состояние; `memo` влияет только на пропуск рендера.',
            en: 'State is tied to position and key. New props at the same position update the component and keep the state; `memo` only affects skipping renders.',
          },
          difficulty: 1,
        },
        {
          id: 'heuristic',
          kind: 'single',
          prompt: { ru: 'На каких допущениях держится линейная сложность сравнения деревьев в React?', en: "What assumptions keep React's tree diff linear?" },
          options: [
            { id: 'a', text: { ru: 'Разные типы дают разные деревья; ключи обозначают устойчивую идентичность соседей', en: 'Different types produce different trees; keys mark stable identity of siblings' } },
            { id: 'b', text: { ru: 'Деревья сравниваются целиком алгоритмом редакционного расстояния', en: 'Trees are compared whole with an edit-distance algorithm' } },
            { id: 'c', text: { ru: 'React сравнивает только корневой элемент', en: 'React compares only the root element' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Точный минимальный diff деревьев стоит O(n³). React отказывается от точности: при смене типа пересоздаёт поддерево и сопоставляет детей по ключам за один проход.',
            en: 'An exact minimal tree diff costs O(n³). React gives up exactness: it recreates the subtree on a type change and matches children by keys in one pass.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'reconcile-action',
          title: { ru: 'Решение reconciliation для одной позиции', en: 'Reconciliation decision for one position' },
          description: {
            ru: "Напишите `reconcileAction(prev, next)`. Элемент — это `null`, строка или число (текстовый узел) либо объект `{ type, key }` (`key` может отсутствовать). Верните:\n\n- `'none'` — оба `null`;\n- `'mount'` — был `null`, стал элемент;\n- `'unmount'` — был элемент, стал `null`;\n- `'update'` — оба текстовые или у объектов совпадают `type` и `key` (отсутствующий ключ равен `null`);\n- `'replace'` — во всех остальных случаях (старое поддерево удаляется, новое монтируется).",
            en: "Write `reconcileAction(prev, next)`. An element is `null`, a string or a number (a text node), or an object `{ type, key }` (`key` may be missing). Return:\n\n- `'none'` — both are `null`;\n- `'mount'` — was `null`, now an element;\n- `'unmount'` — was an element, now `null`;\n- `'update'` — both are text, or both objects have equal `type` and `key` (a missing key equals `null`);\n- `'replace'` — every other case (the old subtree is removed, the new one mounted).",
          },
          difficulty: 1,
          language: 'javascript',
          starter: "function reconcileAction(prev, next) {\n  return prev === next ? 'none' : 'update';\n}\n",
          solution: `function reconcileAction(prev, next) {
  if (prev == null && next == null) return 'none';
  if (prev == null) return 'mount';
  if (next == null) return 'unmount';
  const isText = (el) => typeof el === 'string' || typeof el === 'number';
  if (isText(prev) && isText(next)) return 'update';
  if (isText(prev) || isText(next)) return 'replace';
  const sameKey = (prev.key ?? null) === (next.key ?? null);
  return prev.type === next.type && sameKey ? 'update' : 'replace';
}
`,
          tests: `
function Counter() {}
function Other() {}

test('null cases', () => {
  expect(reconcileAction(null, null)).toBe('none');
  expect(reconcileAction(null, { type: 'div' })).toBe('mount');
  expect(reconcileAction({ type: 'div' }, null)).toBe('unmount');
});

test('same type and key updates', () => {
  expect(reconcileAction({ type: 'div' }, { type: 'div' })).toBe('update');
  expect(reconcileAction({ type: Counter, key: 'a' }, { type: Counter, key: 'a' })).toBe('update');
  expect(reconcileAction({ type: Counter }, { type: Counter, key: null })).toBe('update');
});

test('different type replaces', () => {
  expect(reconcileAction({ type: 'div' }, { type: 'section' })).toBe('replace');
  expect(reconcileAction({ type: Counter }, { type: Other })).toBe('replace');
});

test('different key replaces', () => {
  expect(reconcileAction({ type: Counter, key: 1 }, { type: Counter, key: 2 })).toBe('replace');
});

test('text nodes', () => {
  expect(reconcileAction('a', 'b')).toBe('update');
  expect(reconcileAction(1, 'x')).toBe('update');
  expect(reconcileAction('a', { type: 'span' })).toBe('replace');
});
`,
          hints: [
            { ru: 'Сначала разберите `null`, затем текстовые узлы, затем сравните `type` и `key ?? null`.', en: 'Handle `null` first, then text nodes, then compare `type` and `key ?? null`.' },
          ],
        },
      ],
    },
    {
      id: 'keys',
      title: { ru: 'Ключи и идентичность элементов', en: 'Keys and element identity' },
      summary: {
        ru: 'Зачем нужны ключи, чем плохи индекс и случайные значения и как React решает, что элемент нужно переместить.',
        en: 'Why keys exist, what is wrong with indexes and random values and how React decides that an element must move.',
      },
      sources: [
        { title: 'react.dev — Rendering Lists', url: 'https://react.dev/learn/rendering-lists' },
        { title: 'jser.dev — How does React do the diffing of arrays', url: 'https://jser.dev/react/2022/02/08/the-diffing-algorithm-for-array-in-react/' },
      ],
      quiz: [
        {
          id: 'index-key',
          kind: 'single',
          prompt: { ru: 'Когда индекс в роли ключа не приводит к ошибкам?', en: 'When does using the index as a key cause no bugs?' },
          options: [
            { id: 'a', text: { ru: 'Когда список статичен: его не сортируют, не фильтруют и не вставляют в начало или середину', en: 'When the list is static: never sorted, filtered or inserted into at the start or middle' } },
            { id: 'b', text: { ru: 'Когда элементов меньше 100', en: 'When there are fewer than 100 items' } },
            { id: 'c', text: { ru: 'Когда элементы — компоненты с состоянием', en: 'When items are stateful components' } },
            { id: 'd', text: { ru: 'Никогда', en: 'Never' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Проблема индекса — смена соответствия «ключ → данные» при перестановках. Если порядок не меняется, индекс стабилен. Компоненты с состоянием как раз страдают сильнее всего.',
            en: 'The index fails when the "key → data" mapping changes on reorder. If the order never changes, the index is stable. Stateful items are exactly the ones that suffer most.',
          },
          difficulty: 1,
        },
        {
          id: 'random-key',
          kind: 'multiple',
          prompt: { ru: 'Что произойдёт, если в рендере писать `key={Math.random()}`?', en: 'What happens with `key={Math.random()}` in render?' },
          options: [
            { id: 'a', text: { ru: 'Все элементы перемонтируются на каждом рендере', en: 'Every item remounts on every render' } },
            { id: 'b', text: { ru: 'Теряется состояние и фокус внутри элементов', en: 'State and focus inside items are lost' } },
            { id: 'c', text: { ru: 'React выдаст ошибку о дубликатах ключей', en: 'React throws a duplicate key error' } },
            { id: 'd', text: { ru: 'Производительность улучшится, так как diff не нужен', en: 'Performance improves because no diff is needed' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Новые ключи не совпадают со старыми, поэтому каждый элемент считается новым: старые удаляются, новые создаются. Дубликатов при этом практически не бывает, а пересоздание DOM дороже обновления.',
            en: 'New keys never match the old ones, so every item is new: old ones are deleted, new ones created. Duplicates are practically impossible, and recreating DOM costs more than updating it.',
          },
          difficulty: 1,
        },
        {
          id: 'moves',
          kind: 'single',
          prompt: {
            ru: 'Сколько элементов React пометит на перемещение при переходе `A B C D` → `D A B C` (все ключи стабильны)?',
            en: 'How many items does React mark as moved for `A B C D` → `D A B C` (all keys stable)?',
          },
          options: [
            { id: 'a', text: '1' },
            { id: 'b', text: '3' },
            { id: 'c', text: '4' },
            { id: 'd', text: '0' },
          ],
          correct: ['b'],
          explanation: {
            ru: '`D` (старый индекс 3) остаётся и поднимает `lastPlacedIndex` до 3. У `A`, `B`, `C` старые индексы меньше 3 — все трое перемещаются. Интуитивный ответ «1» неверен: React не ищет минимальное число перемещений.',
            en: '`D` (old index 3) stays and raises `lastPlacedIndex` to 3. `A`, `B`, `C` have smaller old indexes, so all three move. The intuitive "1" is wrong: React does not search for the minimum number of moves.',
          },
          difficulty: 3,
        },
        {
          id: 'key-scope',
          kind: 'single',
          prompt: { ru: 'Где ключ должен быть уникален?', en: 'Where must a key be unique?' },
          options: [
            { id: 'a', text: { ru: 'Во всём приложении', en: 'Across the whole app' } },
            { id: 'b', text: { ru: 'Среди соседних элементов одного родителя', en: 'Among siblings of one parent' } },
            { id: 'c', text: { ru: 'Внутри одного компонента', en: 'Inside one component' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Ключи сравниваются при reconciliation детей одного родителя. Два разных списка могут использовать одинаковые ключи.',
            en: 'Keys are compared while reconciling the children of one parent. Two different lists may use the same keys.',
          },
          difficulty: 1,
        },
      ],
    },
    {
      id: 'purity-strict-mode',
      title: { ru: 'Чистота компонентов и StrictMode', en: 'Component purity and StrictMode' },
      summary: {
        ru: 'Почему рендер должен быть чистым, какая мутация допустима и что проверяет StrictMode двойными вызовами.',
        en: 'Why rendering must be pure, which mutation is allowed and what StrictMode checks with double calls.',
      },
      sources: [
        { title: 'react.dev — Keeping Components Pure', url: 'https://react.dev/learn/keeping-components-pure' },
        { title: 'react.dev — StrictMode', url: 'https://react.dev/reference/react/StrictMode' },
        { title: 'react.dev — Rules of React', url: 'https://react.dev/reference/rules' },
      ],
      quiz: [
        {
          id: 'local-mutation',
          kind: 'single',
          prompt: {
            ru: 'Нарушает ли этот компонент чистоту?\n\n```jsx\nfunction List({ items }) {\n  const rows = [];\n  for (const item of items) rows.push(<li key={item.id}>{item.name}</li>);\n  return <ul>{rows}</ul>;\n}\n```',
            en: 'Does this component break purity?\n\n```jsx\nfunction List({ items }) {\n  const rows = [];\n  for (const item of items) rows.push(<li key={item.id}>{item.name}</li>);\n  return <ul>{rows}</ul>;\n}\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Нет: мутируется массив, созданный в этом рендере', en: 'No: it mutates an array created in this render' } },
            { id: 'b', text: { ru: 'Да: `push` — мутация', en: 'Yes: `push` is a mutation' } },
            { id: 'c', text: { ru: 'Да: нужно использовать `map`', en: 'Yes: `map` must be used' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Локальная мутация допустима: `rows` никто снаружи не видит. Запрещено менять то, что существовало до рендера, — props, состояние, переменные модуля.',
            en: 'Local mutation is allowed: nobody outside sees `rows`. What is forbidden is changing things that existed before the render — props, state, module variables.',
          },
          difficulty: 1,
        },
        {
          id: 'strict-double',
          kind: 'multiple',
          prompt: { ru: 'Что StrictMode вызывает дважды в режиме разработки?', en: 'What does StrictMode call twice in development?' },
          options: [
            { id: 'a', text: { ru: 'Тело функционального компонента', en: 'The function component body' } },
            { id: 'b', text: { ru: 'Инициализатор `useState(() => …)`', en: 'The `useState(() => …)` initializer' } },
            { id: 'c', text: { ru: 'Обработчик `onClick`', en: 'The `onClick` handler' } },
            { id: 'd', text: { ru: 'Setup эффекта (с cleanup между вызовами) при монтировании', en: 'An effect setup on mount (with a cleanup in between)' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Двойные вызовы проверяют то, что должно быть чистым или корректно очищаться: рендер, инициализаторы, обновители, эффекты. Обработчики событий — место для побочных эффектов, их StrictMode не дублирует.',
            en: 'Double calls check what must be pure or clean up correctly: rendering, initializers, updaters, effects. Event handlers are where side effects belong, and StrictMode does not duplicate them.',
          },
          difficulty: 2,
        },
        {
          id: 'strict-prod',
          kind: 'single',
          prompt: { ru: 'Происходят ли двойные вызовы StrictMode в production-сборке?', en: 'Do StrictMode double calls happen in a production build?' },
          options: [
            { id: 'a', text: { ru: 'Нет, только в режиме разработки', en: 'No, only in development' } },
            { id: 'b', text: { ru: 'Да, всегда', en: 'Yes, always' } },
            { id: 'c', text: { ru: 'Только для эффектов', en: 'Only for effects' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Все проверки StrictMode работают только в development. В production компонент вызывается столько раз, сколько нужно React, без искусственного дублирования.',
            en: 'All StrictMode checks are development-only. In production a component is called as many times as React needs, with no artificial duplication.',
          },
          difficulty: 1,
        },
        {
          id: 'mutate-state',
          kind: 'single',
          prompt: {
            ru: 'Почему после этого кода список может не обновиться?\n\n```jsx\nitems.push(newItem);\nsetItems(items);\n```',
            en: 'Why may the list not update after this code?\n\n```jsx\nitems.push(newItem);\nsetItems(items);\n```',
          },
          options: [
            { id: 'a', text: { ru: '`setItems` получает ту же ссылку, и React по `Object.is` решает, что ничего не изменилось', en: '`setItems` receives the same reference, and React decides via `Object.is` that nothing changed' } },
            { id: 'b', text: { ru: '`push` асинхронный', en: '`push` is asynchronous' } },
            { id: 'c', text: { ru: 'Нужно вызвать `forceUpdate`', en: '`forceUpdate` must be called' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'React сравнивает новое состояние со старым через `Object.is`. Мутированный массив — тот же объект, поэтому рендер может быть пропущен. Нужно создать новый массив: `setItems([...items, newItem])`.',
            en: 'React compares new state with the old via `Object.is`. A mutated array is the same object, so the render may be skipped. Create a new array: `setItems([...items, newItem])`.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'check-purity',
          title: { ru: 'Проверка чистоты, как в StrictMode', en: 'A StrictMode-style purity check' },
          description: {
            ru: "Напишите `checkPurity(component, props)`. Компонент — функция от `props`, возвращающая JSON-сериализуемое значение. Вызовите её дважды, каждый раз с глубокой копией `props` (`structuredClone`), и верните:\n\n- `{ pure: false, reason: 'mutation' }`, если вызов изменил свою копию props (сравните `JSON.stringify` до и после);\n- `{ pure: false, reason: 'output' }`, если результаты двух вызовов различаются по `JSON.stringify`;\n- `{ pure: true }` иначе.\n\nИсходный объект `props` не должен меняться.",
            en: "Write `checkPurity(component, props)`. A component is a function of `props` returning a JSON-serializable value. Call it twice, each time with a deep copy of `props` (`structuredClone`), and return:\n\n- `{ pure: false, reason: 'mutation' }` if a call changed its props copy (compare `JSON.stringify` before and after);\n- `{ pure: false, reason: 'output' }` if the two results differ by `JSON.stringify`;\n- `{ pure: true }` otherwise.\n\nThe original `props` object must not change.",
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function checkPurity(component, props) {\n  component(props);\n  return { pure: true };\n}\n',
          solution: `function checkPurity(component, props) {
  const outputs = [];
  for (let i = 0; i < 2; i++) {
    const copy = structuredClone(props);
    const before = JSON.stringify(copy);
    outputs.push(JSON.stringify(component(copy)));
    if (JSON.stringify(copy) !== before) return { pure: false, reason: 'mutation' };
  }
  return outputs[0] === outputs[1] ? { pure: true } : { pure: false, reason: 'output' };
}
`,
          tests: `
test('a pure component', () => {
  const Greeting = ({ name }) => ({ tag: 'h1', text: 'Hi ' + name });
  expect(checkPurity(Greeting, { name: 'Ann' })).toEqual({ pure: true });
});

test('detects props mutation and keeps the original intact', () => {
  const Sorted = (props) => props.items.sort();
  const props = { items: [3, 1, 2] };
  expect(checkPurity(Sorted, props)).toEqual({ pure: false, reason: 'mutation' });
  expect(props.items).toEqual([3, 1, 2]);
});

test('detects output that depends on outside state', () => {
  let guest = 0;
  const Cup = () => ({ text: 'guest ' + ++guest });
  expect(checkPurity(Cup, {})).toEqual({ pure: false, reason: 'output' });
});

test('local mutation is pure', () => {
  const List = ({ n }) => {
    const rows = [];
    for (let i = 0; i < n; i++) rows.push(i);
    return rows;
  };
  expect(checkPurity(List, { n: 3 })).toEqual({ pure: true });
});
`,
          hints: [
            { ru: 'Сериализуйте копию props до и после вызова и сравните строки.', en: 'Serialize the props copy before and after the call and compare the strings.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'key-on-single',
      kind: 'single',
      prompt: {
        ru: 'Как сбросить всё состояние формы `<EditProfile userId={id} />` при смене пользователя с наименьшим числом рендеров?',
        en: 'How do you reset all state of `<EditProfile userId={id} />` when the user changes, with the fewest renders?',
      },
      options: [
        { id: 'a', text: '`<EditProfile key={id} userId={id} />`' },
        { id: 'b', text: { ru: '`useEffect(() => reset(), [userId])` внутри формы', en: '`useEffect(() => reset(), [userId])` inside the form' } },
        { id: 'c', text: { ru: 'Обернуть форму в `memo`', en: 'Wrap the form in `memo`' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Новый ключ — новая идентичность: React перемонтирует компонент со свежим состоянием в том же рендере. Эффект сначала покажет устаревшее состояние, а затем вызовет ещё один рендер.',
        en: 'A new key is a new identity: React remounts the component with fresh state in the same render. The effect first shows stale state and then triggers one more render.',
      },
      difficulty: 2,
    },
    {
      id: 'phase-of-key-diff',
      kind: 'single',
      prompt: { ru: 'В какой фазе React сопоставляет детей по ключам?', en: 'In which phase does React match children by key?' },
      options: [
        { id: 'a', text: { ru: 'Render — при reconciliation детей', en: 'Render — while reconciling children' } },
        { id: 'b', text: { ru: 'Commit — при мутациях DOM', en: 'Commit — during DOM mutations' } },
        { id: 'c', text: { ru: 'После отрисовки браузером', en: 'After the browser paints' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Сравнение по ключам — часть вычисления нового дерева в render. Коммит лишь выполняет уже найденные операции: вставки, перемещения, удаления.',
        en: 'Key matching is part of computing the new tree in render. The commit only executes the operations already found: insertions, moves, deletions.',
      },
      difficulty: 2,
    },
    {
      id: 'identity-bugs',
      kind: 'multiple',
      prompt: { ru: 'Какие ошибки проявляются как потеря состояния элемента?', en: "Which bugs show up as a loss of an element's state?" },
      options: [
        { id: 'a', text: { ru: 'Ключ, генерируемый в рендере случайно', en: 'A key generated randomly in render' } },
        { id: 'b', text: { ru: 'Компонент, объявленный внутри другого компонента', en: 'A component declared inside another component' } },
        { id: 'c', text: { ru: 'Смена типа обёртки вокруг компонента', en: 'Changing the wrapper type around a component' } },
        { id: 'd', text: { ru: 'Использование `useCallback` для обработчика', en: 'Using `useCallback` for a handler' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Все три случая меняют идентичность (ключ или тип) на позиции, и React перемонтирует поддерево. `useCallback` лишь сохраняет ссылку на функцию.',
        en: 'All three change identity (key or type) at a position, so React remounts the subtree. `useCallback` only keeps a function reference stable.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'diff-keyed-list',
      title: { ru: 'Diff списка с ключами', en: 'Keyed list diff' },
      description: {
        ru: "Напишите `diffKeyedList(prevKeys, nextKeys)` — упрощённую версию reconciliation детей с ключами в React. Ключи уникальны в каждом массиве. Верните массив операций:\n\n1. Сначала `{ type: 'remove', key }` для каждого старого ключа, которого нет в новом списке, в порядке `prevKeys`.\n2. Затем пройдите `nextKeys` по порядку с `lastPlacedIndex = 0`:\n   - ключа не было — `{ type: 'insert', key, index }`, где `index` — позиция в `nextKeys`;\n   - ключ был со старым индексом `oldIndex < lastPlacedIndex` — `{ type: 'move', key, index }`;\n   - иначе элемент остаётся на месте, операции нет, а `lastPlacedIndex = oldIndex`.\n\nПример: `['a','b','c','d']` → `['d','a','b','c']` даёт три `move` (`a`, `b`, `c`).",
        en: "Write `diffKeyedList(prevKeys, nextKeys)` — a simplified version of React's keyed child reconciliation. Keys are unique within each array. Return an array of operations:\n\n1. First `{ type: 'remove', key }` for every old key missing from the new list, in `prevKeys` order.\n2. Then walk `nextKeys` in order with `lastPlacedIndex = 0`:\n   - the key is new — `{ type: 'insert', key, index }`, where `index` is its position in `nextKeys`;\n   - the key existed with `oldIndex < lastPlacedIndex` — `{ type: 'move', key, index }`;\n   - otherwise it stays, no operation, and `lastPlacedIndex = oldIndex`.\n\nExample: `['a','b','c','d']` → `['d','a','b','c']` gives three `move`s (`a`, `b`, `c`).",
      },
      difficulty: 3,
      language: 'javascript',
      starter: 'function diffKeyedList(prevKeys, nextKeys) {\n  const ops = [];\n  // your code\n  return ops;\n}\n',
      solution: `function diffKeyedList(prevKeys, nextKeys) {
  const ops = [];
  const oldIndex = new Map(prevKeys.map((key, index) => [key, index]));
  const nextSet = new Set(nextKeys);
  for (const key of prevKeys) {
    if (!nextSet.has(key)) ops.push({ type: 'remove', key });
  }
  let lastPlacedIndex = 0;
  nextKeys.forEach((key, index) => {
    if (!oldIndex.has(key)) {
      ops.push({ type: 'insert', key, index });
      return;
    }
    const old = oldIndex.get(key);
    if (old < lastPlacedIndex) {
      ops.push({ type: 'move', key, index });
    } else {
      lastPlacedIndex = old;
    }
  });
  return ops;
}
`,
      tests: `
test('no changes produce no operations', () => {
  expect(diffKeyedList(['a', 'b', 'c'], ['a', 'b', 'c'])).toEqual([]);
});

test('append inserts at the end', () => {
  expect(diffKeyedList(['a', 'b'], ['a', 'b', 'c'])).toEqual([{ type: 'insert', key: 'c', index: 2 }]);
});

test('prepend inserts without moves', () => {
  expect(diffKeyedList(['b', 'c'], ['a', 'b', 'c'])).toEqual([{ type: 'insert', key: 'a', index: 0 }]);
});

test('removals come first in old order', () => {
  expect(diffKeyedList(['a', 'b', 'c', 'd'], ['a', 'c'])).toEqual([
    { type: 'remove', key: 'b' },
    { type: 'remove', key: 'd' },
  ]);
});

test('moving the last item to the front moves the others', () => {
  expect(diffKeyedList(['a', 'b', 'c', 'd'], ['d', 'a', 'b', 'c'])).toEqual([
    { type: 'move', key: 'a', index: 1 },
    { type: 'move', key: 'b', index: 2 },
    { type: 'move', key: 'c', index: 3 },
  ]);
});

test('moving the first item to the end is one move', () => {
  expect(diffKeyedList(['a', 'b', 'c', 'd'], ['b', 'c', 'd', 'a'])).toEqual([{ type: 'move', key: 'a', index: 3 }]);
});

test('mixed operations', () => {
  expect(diffKeyedList(['a', 'b', 'c'], ['c', 'x', 'a'])).toEqual([
    { type: 'remove', key: 'b' },
    { type: 'insert', key: 'x', index: 1 },
    { type: 'move', key: 'a', index: 2 },
  ]);
});
`,
      hints: [
        { ru: 'Постройте `Map` ключ → старый индекс; `lastPlacedIndex` растёт только когда элемент остаётся на месте.', en: 'Build a `Map` key → old index; `lastPlacedIndex` grows only when an item stays in place.' },
      ],
    },
  ],
};
