import type { SectionDef } from '../../../types';

export const selectors: SectionDef = {
  id: 'selectors',
  title: { ru: 'Селекторы и Reselect', en: 'Selectors and Reselect' },
  summary: {
    ru: 'Производные данные, селекторы и useSelector, createSelector и входные селекторы, weakMapMemoize и lruMemoize, фабрики и типичные ошибки.',
    en: 'Derived data, selectors and useSelector, createSelector and input selectors, weakMapMemoize and lruMemoize, factories and common mistakes.',
  },
  articles: [
    {
      id: 'deriving-data',
      title: { ru: 'Производные данные и селекторы', en: 'Derived data and selectors' },
      summary: {
        ru: 'Минимальное состояние, что дают селекторы, где их объявлять и почему новые ссылки перерисовывают компоненты.',
        en: 'Minimal state, what selectors give you, where to define them and why new references re-render components.',
      },
      sources: [
        { title: 'Redux — Deriving Data with Selectors', url: 'https://redux.js.org/usage/deriving-data-selectors' },
        { title: 'Redux Toolkit — createSlice (selectors)', url: 'https://redux-toolkit.js.org/api/createSlice#selectors' },
        { title: 'React Redux — useSelector', url: 'https://react-redux.js.org/api/hooks#useselector' },
      ],
      quiz: [
        {
          id: 'what-to-store',
          kind: 'single',
          prompt: {
            ru: 'В состоянии есть список задач и фильтр. Что ещё стоит хранить в store?',
            en: 'The state holds a list of todos and a filter. What else should be stored in the store?',
          },
          options: [
            { id: 'a', text: { ru: 'Ничего: число открытых и видимые задачи вычисляются селекторами', en: 'Nothing: the open count and visible todos are computed by selectors' } },
            { id: 'b', text: { ru: 'Массив видимых задач, чтобы не фильтровать при каждом рендере', en: 'The array of visible todos, to avoid filtering on every render' } },
            { id: 'c', text: { ru: 'Число открытых задач, обновляемое в каждом reducer-е', en: 'The open count, updated in every reducer' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Производные данные дублируют состояние и должны синхронизироваться при каждом изменении. Стоимость повторной фильтрации снимает мемоизированный селектор, а не копия в store.',
            en: 'Derived data duplicates state and must be kept in sync on every change. The cost of re-filtering is removed by a memoised selector, not by a copy in the store.',
          },
          difficulty: 1,
        },
        {
          id: 'filter-rerender',
          kind: 'single',
          prompt: {
            ru: 'Почему `useSelector((s) => s.todos.filter((t) => !t.done))` перерисовывает компонент на каждый action?',
            en: 'Why does `useSelector((s) => s.todos.filter((t) => !t.done))` re-render the component on every action?',
          },
          options: [
            { id: 'a', text: { ru: '`filter` возвращает новый массив, и сравнение `===` с прошлым результатом не проходит', en: '`filter` returns a new array, so the `===` comparison with the previous result fails' } },
            { id: 'b', text: { ru: '`useSelector` всегда перерисовывает компонент после dispatch', en: '`useSelector` always re-renders after a dispatch' } },
            { id: 'c', text: { ru: 'Массивы нельзя возвращать из селекторов', en: 'Selectors must not return arrays' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`useSelector` перерисовывает только при изменении результата по ссылке; новый массив на каждый вызов — всегда «изменение». Возвращать массивы можно, если ссылка стабильна — например, из мемоизированного селектора.',
            en: '`useSelector` re-renders only when the result changes by reference; a new array on every call is always a "change". Returning arrays is fine when the reference is stable — for example from a memoised selector.',
          },
          difficulty: 1,
        },
        {
          id: 'selector-benefits',
          kind: 'multiple',
          prompt: { ru: 'Что дают селекторы?', en: 'What do selectors give you?' },
          options: [
            { id: 'a', text: { ru: 'Знание о форме состояния в одном месте', en: 'Knowledge of the state shape in one place' } },
            { id: 'b', text: { ru: 'Переиспользование вычислений в компонентах и thunk-ах', en: 'Reuse of derivations in components and thunks' } },
            { id: 'c', text: { ru: 'Простые unit-тесты как функций от состояния', en: 'Simple unit tests as functions of state' } },
            { id: 'd', text: { ru: 'Ускорение reducer-ов', en: 'Faster reducers' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Селекторы — слой чтения: инкапсуляция, переиспользование, тестируемость и при мемоизации производительность рендера. На reducer-ы, то есть на запись, они не влияют.',
            en: 'Selectors are the read layer: encapsulation, reuse, testability and, when memoised, render performance. They do not affect reducers, i.e. writes.',
          },
          difficulty: 1,
        },
        {
          id: 'which-rerender-always',
          kind: 'multiple',
          prompt: {
            ru: 'Какие селекторы в `useSelector` (без функции сравнения) вызывают перерисовку на каждый action?',
            en: 'Which selectors in `useSelector` (without an equality function) cause a re-render on every action?',
          },
          options: [
            { id: 'a', text: '`(s) => s.todos.filter((t) => t.done)`' },
            { id: 'b', text: '`(s) => ({ name: s.user.name, age: s.user.age })`' },
            { id: 'c', text: '`(s) => s.todos.length`' },
            { id: 'd', text: '`(s) => s.todos`' },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: '`filter` и литерал объекта создают новую ссылку при каждом вызове. Число сравнивается по значению, а `s.todos` — существующая ссылка, которая меняется только при изменении задач.',
            en: '`filter` and an object literal create a new reference on every call. A number is compared by value, and `s.todos` is an existing reference that changes only when the todos change.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'create-selector',
      title: { ru: 'createSelector и входные селекторы', en: 'createSelector and input selectors' },
      summary: {
        ru: 'Как createSelector решает, пересчитывать ли результат, recomputations, параметры, композиция и проверки режима разработки.',
        en: 'How createSelector decides whether to recompute, recomputations, parameters, composition and dev-mode checks.',
      },
      sources: [
        { title: 'Reselect — createSelector', url: 'https://reselect.js.org/api/createselector' },
        { title: 'Reselect — Development-only stability checks', url: 'https://reselect.js.org/api/development-only-stability-checks' },
        { title: 'Redux — Deriving Data: Memoization', url: 'https://redux.js.org/usage/deriving-data-selectors#writing-memoized-selectors-with-reselect' },
      ],
      quiz: [
        {
          id: 'recomputation-count',
          kind: 'single',
          prompt: {
            ru: 'Чему равно `sel.recomputations()`?\n\n```js\nconst sel = createSelector([(s) => s.todos], (todos) => todos.filter((t) => t.done));\nconst state = { todos: [], theme: \'light\' };\nsel(state);\nsel(state);\nsel({ ...state, theme: \'dark\' });\n```',
            en: 'What is `sel.recomputations()`?\n\n```js\nconst sel = createSelector([(s) => s.todos], (todos) => todos.filter((t) => t.done));\nconst state = { todos: [], theme: \'light\' };\nsel(state);\nsel(state);\nsel({ ...state, theme: \'dark\' });\n```',
          },
          options: [
            { id: 'a', text: '1' },
            { id: 'b', text: '2' },
            { id: 'c', text: '3' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Spread копирует корень, но `todos` остаётся той же ссылкой, поэтому входной селектор возвращает прежнее значение и функция результата не выполняется. Пересчёт был только при первом вызове.',
            en: 'The spread copies the root, but `todos` stays the same reference, so the input selector returns the previous value and the result function does not run. Only the first call computed.',
          },
          difficulty: 1,
        },
        {
          id: 'map-in-input',
          kind: 'single',
          prompt: {
            ru: 'Что не так с `createSelector([(s) => s.todos.map((t) => t.id)], (ids) => ids.length)`?',
            en: 'What is wrong with `createSelector([(s) => s.todos.map((t) => t.id)], (ids) => ids.length)`?',
          },
          options: [
            { id: 'a', text: { ru: 'Входной селектор каждый раз возвращает новый массив, и функция результата пересчитывается при каждом вызове', en: 'The input selector returns a new array every time, so the result function recomputes on every call' } },
            { id: 'b', text: { ru: 'Функция результата не может возвращать число', en: 'The result function cannot return a number' } },
            { id: 'c', text: { ru: 'Ничего, это правильная мемоизация', en: 'Nothing, it is correct memoisation' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Мемоизация сравнивает результаты входных селекторов по ссылке, а `map` даёт новую ссылку. Входной селектор должен только извлекать `s.todos`, а `map` — делать функция результата. В разработке это заметит inputStabilityCheck.',
            en: 'Memoisation compares input-selector results by reference, and `map` gives a new reference. The input selector should only extract `s.todos`, and the result function should do the `map`. In development inputStabilityCheck flags it.',
          },
          difficulty: 2,
        },
        {
          id: 'param-selector',
          kind: 'single',
          prompt: { ru: 'Как передать id в мемоизированный селектор?', en: 'How do you pass an id into a memoised selector?' },
          options: [
            { id: 'a', text: '`createSelector([selectItems, (state, id) => id], (items, id) => items.find((i) => i.id === id))`' },
            { id: 'b', text: '`createSelector([selectItems], (items, id) => items.find((i) => i.id === id))`' },
            { id: 'c', text: '`(id) => createSelector([selectItems], (items) => items.find((i) => i.id === id))` при каждом вызове' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Аргументы селектора передаются всем входным селекторам; маленький входной селектор `(state, id) => id` делает id входом функции результата. Функция результата получает только результаты входных селекторов, а создание селектора при каждом вызове уничтожает кеш.',
            en: 'Selector arguments are passed to every input selector; the small input selector `(state, id) => id` makes the id an input of the result function. The result function receives only input-selector results, and creating a selector on every call throws the cache away.',
          },
          difficulty: 2,
        },
        {
          id: 'identity-check',
          kind: 'single',
          prompt: { ru: 'О чём предупреждает identityFunctionCheck в Reselect 5?', en: 'What does identityFunctionCheck warn about in Reselect 5?' },
          options: [
            { id: 'a', text: { ru: 'Функция результата возвращает свой первый вход без изменений — мемоизация бесполезна', en: 'The result function returns its first input unchanged — the memoisation is useless' } },
            { id: 'b', text: { ru: 'Входной селектор возвращает разные ссылки на одинаковые аргументы', en: 'An input selector returns different references for the same arguments' } },
            { id: 'c', text: { ru: 'Селектор вызывается с неизвестным состоянием', en: 'The selector is called with unknown state' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`createSelector([selectTodos], (todos) => todos)` ничего не вычисляет — достаточно `selectTodos`. Нестабильные входы ищет другая проверка — inputStabilityCheck.',
            en: '`createSelector([selectTodos], (todos) => todos)` computes nothing — `selectTodos` alone is enough. Unstable inputs are found by a different check, inputStabilityCheck.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'memoized-todo-selectors',
          title: { ru: 'Мемоизированные селекторы задач', en: 'Memoised todo selectors' },
          description: {
            ru: 'Состояние: `{ todos: [{ id, title, done }], filter: \'all\' | \'open\' | \'done\', ui: { theme } }`. Напишите через `createSelector`:\n\n- `selectVisibleTodos(state)` — задачи под текущий фильтр;\n- `selectTodoStats(state)` — `{ total, done }`, зависит только от `todos`.\n\nНесвязанные изменения (`ui`) не должны вызывать пересчёт, а смена фильтра не должна пересчитывать статистику.',
            en: 'State: `{ todos: [{ id, title, done }], filter: \'all\' | \'open\' | \'done\', ui: { theme } }`. Write with `createSelector`:\n\n- `selectVisibleTodos(state)` — todos matching the current filter;\n- `selectTodoStats(state)` — `{ total, done }`, depending only on `todos`.\n\nUnrelated changes (`ui`) must not cause recomputation, and a filter change must not recompute the stats.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `const selectVisibleTodos = (state: any) =>
  state.filter === 'all' ? state.todos : state.todos.filter((t: any) => (state.filter === 'done' ? t.done : !t.done));

const selectTodoStats = (state: any) => ({
  total: state.todos.length,
  done: state.todos.filter((t: any) => t.done).length,
});
`,
          solution: `import { createSelector } from '@reduxjs/toolkit';

const selectTodos = (state: any) => state.todos;
const selectFilter = (state: any) => state.filter;

const selectVisibleTodos = createSelector([selectTodos, selectFilter], (todos: any[], filter: string) =>
  filter === 'all' ? todos : todos.filter((t) => (filter === 'done' ? t.done : !t.done)),
);

const selectTodoStats = createSelector([selectTodos], (todos: any[]) => ({
  total: todos.length,
  done: todos.filter((t) => t.done).length,
}));
`,
          tests: `
const todos = [
  { id: 1, title: 'a', done: true },
  { id: 2, title: 'b', done: false },
];
const fresh = () => ({ todos: todos.map((t) => ({ ...t })), filter: 'open', ui: { theme: 'light' } });

test('returns the right values', () => {
  const base = fresh();
  expect(selectVisibleTodos(base)).toEqual([todos[1]]);
  expect(selectTodoStats(base)).toEqual({ total: 2, done: 1 });
});

test('unrelated changes do not recompute', () => {
  const base = fresh();
  selectVisibleTodos.resetRecomputations();
  selectTodoStats.resetRecomputations();
  const first = selectVisibleTodos(base);
  const stats = selectTodoStats(base);
  const next = { ...base, ui: { theme: 'dark' } };
  expect(selectVisibleTodos(next)).toBe(first);
  expect(selectTodoStats(next)).toBe(stats);
  expect(selectVisibleTodos.recomputations()).toBe(1);
  expect(selectTodoStats.recomputations()).toBe(1);
});

test('a filter change recomputes visible todos but not the stats', () => {
  const base = fresh();
  selectVisibleTodos.resetRecomputations();
  selectTodoStats.resetRecomputations();
  selectVisibleTodos(base);
  selectTodoStats(base);
  const next = { ...base, filter: 'done' };
  expect(selectVisibleTodos(next)).toEqual([todos[0]]);
  selectTodoStats(next);
  expect(selectVisibleTodos.recomputations()).toBe(2);
  expect(selectTodoStats.recomputations()).toBe(1);
});
`,
          hints: [
            {
              ru: 'Выделите входные селекторы `selectTodos` и `selectFilter`; статистика должна зависеть только от первого.',
              en: 'Extract the input selectors `selectTodos` and `selectFilter`; the stats must depend only on the first.',
            },
          ],
        },
      ],
    },
    {
      id: 'memoization-pitfalls',
      title: { ru: 'Стратегии мемоизации и ошибки', en: 'Memoisation strategies and mistakes' },
      summary: {
        ru: 'weakMapMemoize, lruMemoize и пробуксовка кеша, фабрики селекторов, resultEqualityCheck и типичные способы сломать мемоизацию.',
        en: 'weakMapMemoize, lruMemoize and cache thrashing, selector factories, resultEqualityCheck and typical ways to break memoisation.',
      },
      sources: [
        { title: 'Reselect — weakMapMemoize', url: 'https://reselect.js.org/api/weakmapmemoize' },
        { title: 'Reselect — lruMemoize', url: 'https://reselect.js.org/api/lruMemoize' },
        { title: 'Reselect — FAQ', url: 'https://reselect.js.org/FAQ' },
        { title: 'Redux — Deriving Data: Optimizing selectors', url: 'https://redux.js.org/usage/deriving-data-selectors#optimizing-selectors-with-memoization' },
      ],
      quiz: [
        {
          id: 'lru-thrash',
          kind: 'single',
          prompt: {
            ru: 'Селектор создан с `memoize: lruMemoize, argsMemoize: lruMemoize` (размер кеша 1). Сколько раз выполнится функция результата?\n\n```js\nsel(state, \'work\');\nsel(state, \'home\');\nsel(state, \'work\');\nsel(state, \'home\');\n```',
            en: 'A selector is created with `memoize: lruMemoize, argsMemoize: lruMemoize` (cache size 1). How many times does the result function run?\n\n```js\nsel(state, \'work\');\nsel(state, \'home\');\nsel(state, \'work\');\nsel(state, \'home\');\n```',
          },
          options: [
            { id: 'a', text: '4' },
            { id: 'b', text: '2' },
            { id: 'c', text: '1' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Кеш на одну запись каждый раз вытесняется другим аргументом — пробуксовка. С `weakMapMemoize` по умолчанию было бы 2: по одной записи на каждый тег.',
            en: 'A one-entry cache is evicted by the other argument every time — thrashing. With the default `weakMapMemoize` it would be 2: one entry per tag.',
          },
          difficulty: 2,
        },
        {
          id: 'factory-purpose',
          kind: 'single',
          prompt: { ru: 'Зачем нужна фабрика селекторов `makeSelectX = () => createSelector(...)`?', en: 'What is a selector factory `makeSelectX = () => createSelector(...)` for?' },
          options: [
            { id: 'a', text: { ru: 'Дать каждому экземпляру компонента свой кеш, чтобы они не вытесняли записи друг друга', en: 'To give each component instance its own cache so they do not evict each other’s entries' } },
            { id: 'b', text: { ru: 'Чтобы селектор выполнялся асинхронно', en: 'To make the selector run asynchronously' } },
            { id: 'c', text: { ru: 'Чтобы селектор мог изменять состояние', en: 'So the selector can modify state' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Каждый вызов фабрики создаёт новый мемоизированный селектор с отдельным кешем; в компоненте его сохраняют через `useMemo`. Это лекарство от пробуксовки при `lruMemoize` и способ задать поведение кеша на экземпляр.',
            en: 'Every factory call creates a new memoised selector with its own cache; a component keeps it with `useMemo`. It cures thrashing under `lruMemoize` and lets you set cache behaviour per instance.',
          },
          difficulty: 1,
        },
        {
          id: 'selector-in-body',
          kind: 'single',
          prompt: {
            ru: 'Что плохого в `const sel = createSelector(...)` прямо в теле функционального компонента?',
            en: 'What is wrong with `const sel = createSelector(...)` directly in a function component body?',
          },
          options: [
            { id: 'a', text: { ru: 'На каждый рендер создаётся новый селектор с пустым кешем — мемоизация не работает', en: 'Every render creates a new selector with an empty cache — memoisation does not work' } },
            { id: 'b', text: { ru: '`createSelector` нельзя вызывать вне модуля со slice', en: '`createSelector` cannot be called outside the slice module' } },
            { id: 'c', text: { ru: 'Ничего', en: 'Nothing' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Кеш живёт в экземпляре селектора. Новый экземпляр на каждый рендер всегда пересчитывает и возвращает новую ссылку. Объявляйте селектор на уровне модуля или создавайте один раз через `useMemo`.',
            en: 'The cache lives in the selector instance. A new instance on every render always recomputes and returns a new reference. Declare the selector at module level or create it once with `useMemo`.',
          },
          difficulty: 1,
        },
        {
          id: 'result-equality',
          kind: 'single',
          prompt: { ru: 'Что даёт `resultEqualityCheck: shallowEqual`?', en: 'What does `resultEqualityCheck: shallowEqual` give you?' },
          options: [
            { id: 'a', text: { ru: 'Если пересчитанный результат поверхностно равен прежнему, возвращается прежняя ссылка', en: 'If the recomputed result is shallowly equal to the previous one, the previous reference is returned' } },
            { id: 'b', text: { ru: 'Входные селекторы сравниваются поверхностно, а не по ссылке', en: 'Input selectors are compared shallowly instead of by reference' } },
            { id: 'c', text: { ru: 'Функция результата не выполняется никогда', en: 'The result function never runs' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Функция результата выполняется, но если новый массив содержит те же элементы, наружу уходит старая ссылка, и подписчики не перерисовываются. Сравнение входов настраивает `equalityCheck`, а не `resultEqualityCheck`.',
            en: 'The result function runs, but if the new array has the same elements the old reference is returned and subscribers do not re-render. Input comparison is configured by `equalityCheck`, not `resultEqualityCheck`.',
          },
          difficulty: 3,
        },
      ],
      tasks: [
        {
          id: 'selector-factory',
          title: { ru: 'Фабрика селекторов', en: 'Selector factory' },
          description: {
            ru: 'Напишите `makeSelectItemsByCategory()`, которая при каждом вызове возвращает **новый** мемоизированный селектор `(state, category) => items`, где `state = { items: [{ id, category }] }`. У каждого экземпляра свой счётчик `recomputations()`, и экземпляры с разными категориями не пересчитывают результаты друг друга.',
            en: 'Write `makeSelectItemsByCategory()` that returns a **new** memoised selector `(state, category) => items` on every call, where `state = { items: [{ id, category }] }`. Each instance has its own `recomputations()` counter, and instances with different categories do not recompute each other’s results.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `import { createSelector } from '@reduxjs/toolkit';

const sharedSelector = createSelector(
  [(state: any) => state.items, (_state: any, category: string) => category],
  (items: any[], category: string) => items.filter((item) => item.category === category),
);

function makeSelectItemsByCategory() {
  return sharedSelector;
}
`,
          solution: `import { createSelector } from '@reduxjs/toolkit';

function makeSelectItemsByCategory() {
  return createSelector(
    [(state: any) => state.items, (_state: any, category: string) => category],
    (items: any[], category: string) => items.filter((item) => item.category === category),
  );
}
`,
          tests: `
const state = {
  items: [
    { id: 1, category: 'fruit' },
    { id: 2, category: 'veg' },
    { id: 3, category: 'fruit' },
  ],
};

test('filters by category', () => {
  const select = makeSelectItemsByCategory();
  expect(select(state, 'fruit').map((i) => i.id)).toEqual([1, 3]);
});

test('every call returns an independent selector', () => {
  const fruits = makeSelectItemsByCategory();
  const veg = makeSelectItemsByCategory();
  expect(fruits).not.toBe(veg);
  const first = fruits(state, 'fruit');
  veg(state, 'veg');
  expect(fruits(state, 'fruit')).toBe(first);
  veg(state, 'veg');
  expect(fruits.recomputations()).toBe(1);
  expect(veg.recomputations()).toBe(1);
});
`,
          hints: [
            {
              ru: 'Вызывайте `createSelector` внутри фабрики, а не на уровне модуля.',
              en: 'Call `createSelector` inside the factory, not at module level.',
            },
          ],
        },
        {
          id: 'fix-unstable-input',
          title: { ru: 'Почините мемоизацию', en: 'Fix the memoisation' },
          description: {
            ru: '`selectInStockNames(state)` для `state = { products: [{ name, inStock }], cart: … }` возвращает имена товаров в наличии, но пересчитывается при каждом вызове. Перепишите его так, чтобы изменения `cart` не вызывали пересчёт и возвращалась та же ссылка, а изменение `products` — вызывало.',
            en: '`selectInStockNames(state)` for `state = { products: [{ name, inStock }], cart: … }` returns the names of products in stock, but recomputes on every call. Rewrite it so that changes to `cart` cause no recomputation and return the same reference, while changes to `products` do recompute.',
          },
          difficulty: 1,
          language: 'typescript',
          starter: `import { createSelector } from '@reduxjs/toolkit';

const selectInStockNames = createSelector(
  [(state: any) => state.products.filter((p: any) => p.inStock)],
  (inStock: any[]) => inStock.map((p) => p.name),
  { devModeChecks: { inputStabilityCheck: 'never' } },
);
`,
          solution: `import { createSelector } from '@reduxjs/toolkit';

const selectInStockNames = createSelector([(state: any) => state.products], (products: any[]) =>
  products.filter((p) => p.inStock).map((p) => p.name),
);
`,
          tests: `
const fresh = () => ({
  products: [
    { name: 'apple', inStock: true },
    { name: 'pear', inStock: false },
  ],
  cart: [],
});

test('returns in-stock names', () => {
  expect(selectInStockNames(fresh())).toEqual(['apple']);
});

test('cart changes keep the result and do not recompute', () => {
  const state = fresh();
  selectInStockNames.resetRecomputations();
  const first = selectInStockNames(state);
  expect(selectInStockNames({ ...state, cart: ['apple'] })).toBe(first);
  expect(selectInStockNames.recomputations()).toBe(1);
});

test('product changes recompute', () => {
  const state = fresh();
  selectInStockNames.resetRecomputations();
  selectInStockNames(state);
  const next = { ...state, products: [...state.products, { name: 'plum', inStock: true }] };
  expect(selectInStockNames(next)).toEqual(['apple', 'plum']);
  expect(selectInStockNames.recomputations()).toBe(2);
});
`,
          hints: [
            {
              ru: 'Входной селектор должен вернуть `state.products` как есть, а `filter` и `map` — выполняться в функции результата.',
              en: 'The input selector should return `state.products` as is, and `filter` and `map` belong in the result function.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'memoized-no-rerender',
      kind: 'single',
      prompt: {
        ru: 'Компонент использует `useSelector(selectVisibleTodos)`, где селектор мемоизирован по `todos` и `filter`. Перерисуется ли компонент после `ui/themeToggled`?',
        en: 'A component uses `useSelector(selectVisibleTodos)`, memoised on `todos` and `filter`. Does it re-render after `ui/themeToggled`?',
      },
      options: [
        { id: 'a', text: { ru: 'Нет: селектор вернёт ту же ссылку', en: 'No: the selector returns the same reference' } },
        { id: 'b', text: { ru: 'Да: любой dispatch перерисовывает подписанные компоненты', en: 'Yes: any dispatch re-renders subscribed components' } },
      ],
      correct: ['a'],
      explanation: {
        ru: '`useSelector` выполнит селектор после dispatch, но входы не изменились, и вернётся прежний массив — сравнение `===` пройдёт, перерисовки не будет. Выполнение селектора и перерисовка — разные вещи.',
        en: '`useSelector` runs the selector after the dispatch, but the inputs are unchanged and the previous array comes back — the `===` comparison passes and nothing re-renders. Running the selector and re-rendering are different things.',
      },
      difficulty: 1,
    },
    {
      id: 'stable-references',
      kind: 'multiple',
      prompt: {
        ru: 'Какие селекторы возвращают ту же ссылку, пока `todos` не изменились?',
        en: 'Which selectors return the same reference as long as `todos` are unchanged?',
      },
      options: [
        { id: 'a', text: '`createSelector([(s) => s.todos], (t) => t.filter((x) => x.done))`' },
        { id: 'b', text: '`createSelector([(s) => s.todos.filter((x) => x.done)], (t) => t)`' },
        { id: 'c', text: '`(s) => s.todos`' },
        { id: 'd', text: '`(s) => [...s.todos]`' },
      ],
      correct: ['a', 'c'],
      explanation: {
        ru: 'Мемоизированный селектор со стабильным входом и прямое чтение существующей ссылки стабильны. Во втором варианте `filter` во входном селекторе ломает мемоизацию, а spread создаёт новый массив при каждом вызове.',
        en: 'A memoised selector with a stable input and a direct read of an existing reference are stable. In the second option `filter` in the input selector breaks memoisation, and the spread creates a new array on every call.',
      },
      difficulty: 2,
    },
    {
      id: 'object-argument',
      kind: 'single',
      prompt: {
        ru: 'Компонент вызывает `selectItem(state, { id: props.id })`. Почему мемоизация не срабатывает?',
        en: 'A component calls `selectItem(state, { id: props.id })`. Why does memoisation never hit?',
      },
      options: [
        { id: 'a', text: { ru: 'Каждый рендер создаёт новый объект-аргумент, и сравнение аргументов по ссылке проваливается', en: 'Every render creates a new argument object, so the by-reference argument comparison fails' } },
        { id: 'b', text: { ru: 'Селекторы не принимают дополнительные аргументы', en: 'Selectors do not accept extra arguments' } },
        { id: 'c', text: { ru: '`weakMapMemoize` не работает с объектами', en: '`weakMapMemoize` does not work with objects' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'И аргументы, и результаты входных селекторов сравниваются по ссылке. Передавайте примитив: `selectItem(state, props.id)`. `weakMapMemoize` объекты поддерживает, но новый объект — это новый ключ.',
        en: 'Both arguments and input-selector results are compared by reference. Pass a primitive: `selectItem(state, props.id)`. `weakMapMemoize` supports objects, but a new object is a new key.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'selector-chain-on-store',
      title: { ru: 'Цепочка селекторов на настоящем store', en: 'A selector chain on a real store' },
      description: {
        ru: 'Состояние store — `{ todos: [{ id, title, done }], filter: \'all\' | \'open\', ui: { theme } }`. Напишите через `createSelector`:\n\n- `selectVisibleTodos(state)` — все задачи при `\'all\'` и только незавершённые при `\'open\'`;\n- `selectVisibleTitles(state)` — отсортированные по алфавиту заголовки видимых задач, построенный на `selectVisibleTodos`.\n\nТесты отправляют actions в store и проверяют число пересчётов каждого селектора.',
        en: 'The store state is `{ todos: [{ id, title, done }], filter: \'all\' | \'open\', ui: { theme } }`. Write with `createSelector`:\n\n- `selectVisibleTodos(state)` — all todos for `\'all\'` and only unfinished ones for `\'open\'`;\n- `selectVisibleTitles(state)` — alphabetically sorted titles of the visible todos, built on `selectVisibleTodos`.\n\nThe tests dispatch actions to a store and check how many times each selector recomputed.',
      },
      difficulty: 3,
      language: 'typescript',
      starter: `const selectVisibleTodos = (state: any) =>
  state.filter === 'open' ? state.todos.filter((t: any) => !t.done) : state.todos;

const selectVisibleTitles = (state: any) => selectVisibleTodos(state).map((t: any) => t.title).sort();
`,
      solution: `import { createSelector } from '@reduxjs/toolkit';

const selectVisibleTodos = createSelector(
  [(state: any) => state.todos, (state: any) => state.filter],
  (todos: any[], filter: string) => (filter === 'open' ? todos.filter((t) => !t.done) : todos),
);

const selectVisibleTitles = createSelector([selectVisibleTodos], (todos: any[]) =>
  todos.map((t) => t.title).sort(),
);
`,
      tests: `
import { configureStore, createSlice } from '@reduxjs/toolkit';

const todosSlice = createSlice({
  name: 'todos',
  initialState: [
    { id: 1, title: 'write', done: false },
    { id: 2, title: 'buy', done: true },
  ],
  reducers: {
    todoToggled: (state, action) => {
      const todo = state.find((t) => t.id === action.payload);
      todo.done = !todo.done;
    },
  },
});
const filterSlice = createSlice({ name: 'filter', initialState: 'all', reducers: { filterChanged: (_s, a) => a.payload } });
const uiSlice = createSlice({ name: 'ui', initialState: { theme: 'light' }, reducers: { themeToggled: (s) => { s.theme = s.theme === 'light' ? 'dark' : 'light'; } } });

const setup = () => configureStore({ reducer: { todos: todosSlice.reducer, filter: filterSlice.reducer, ui: uiSlice.reducer } });

test('recomputes only when its inputs change', () => {
  const store = setup();
  selectVisibleTodos.resetRecomputations();
  selectVisibleTitles.resetRecomputations();

  const titles = selectVisibleTitles(store.getState());
  expect(titles).toEqual(['buy', 'write']);

  store.dispatch(uiSlice.actions.themeToggled());
  expect(selectVisibleTitles(store.getState())).toBe(titles);
  expect(selectVisibleTodos.recomputations()).toBe(1);
  expect(selectVisibleTitles.recomputations()).toBe(1);

  store.dispatch(filterSlice.actions.filterChanged('open'));
  expect(selectVisibleTitles(store.getState())).toEqual(['write']);
  expect(selectVisibleTodos.recomputations()).toBe(2);
  expect(selectVisibleTitles.recomputations()).toBe(2);

  store.dispatch(todosSlice.actions.todoToggled(2));
  expect(selectVisibleTitles(store.getState())).toEqual(['buy', 'write']);
  expect(selectVisibleTodos.recomputations()).toBe(3);
  expect(selectVisibleTitles.recomputations()).toBe(3);
});
`,
      hints: [
        {
          ru: 'Второй селектор принимает первый как входной: он пересчитается только тогда, когда первый вернёт новую ссылку.',
          en: 'The second selector takes the first as its input: it recomputes only when the first returns a new reference.',
        },
      ],
    },
  ],
};
