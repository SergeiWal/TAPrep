import type { SectionDef } from '../../../types';

export const reactReduxPractices: SectionDef = {
  id: 'react-redux-practices',
  title: { ru: 'React-Redux, тестирование и стиль', en: 'React-Redux, testing and style' },
  summary: {
    ru: 'useSelector и перерисовки, shallowEqual и batching, тестирование с настоящим store и правила руководства по стилю Redux.',
    en: 'useSelector and re-renders, shallowEqual and batching, testing with a real store and the rules of the Redux style guide.',
  },
  articles: [
    {
      id: 'use-selector-and-rendering',
      title: { ru: 'useSelector и перерисовки', en: 'useSelector and re-renders' },
      summary: {
        ru: 'Как useSelector решает, перерисовывать ли компонент, shallowEqual, batching в React 18, порядок подписок и приёмы для больших списков.',
        en: 'How useSelector decides whether to re-render, shallowEqual, React 18 batching, subscription order and patterns for large lists.',
      },
      sources: [
        { title: 'React Redux — Hooks', url: 'https://react-redux.js.org/api/hooks' },
        { title: 'React Redux — Batch', url: 'https://react-redux.js.org/api/batch' },
        { title: 'Redux — Essentials: Performance and Normalizing Data', url: 'https://redux.js.org/tutorials/essentials/part-6-performance-normalization' },
      ],
      quiz: [
        {
          id: 'after-dispatch',
          kind: 'single',
          prompt: { ru: 'Что делает `useSelector` после каждого dispatch?', en: 'What does `useSelector` do after every dispatch?' },
          options: [
            { id: 'a', text: { ru: 'Выполняет селектор и перерисовывает компонент, только если результат изменился по ссылке', en: 'Runs the selector and re-renders the component only if the result changed by reference' } },
            { id: 'b', text: { ru: 'Всегда перерисовывает компонент', en: 'Always re-renders the component' } },
            { id: 'c', text: { ru: 'Ничего, пока компонент не перерисуется по другой причине', en: 'Nothing until the component re-renders for another reason' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Подписка `useSelector` срабатывает на каждый action, но перерисовка происходит только при `!==` (или при `false` от переданной функции сравнения). Поэтому селекторы должны быть дешёвыми и возвращать стабильные ссылки.',
            en: 'The `useSelector` subscription fires on every action, but a re-render happens only on `!==` (or when the provided equality function returns `false`). That is why selectors must be cheap and return stable references.',
          },
          difficulty: 1,
        },
        {
          id: 'object-literal-fixes',
          kind: 'multiple',
          prompt: {
            ru: '`useSelector((s) => ({ a: s.a, b: s.b }))` перерисовывает на каждый action. Какие изменения это исправят?',
            en: '`useSelector((s) => ({ a: s.a, b: s.b }))` re-renders on every action. Which changes fix it?',
          },
          options: [
            { id: 'a', text: { ru: 'Два отдельных вызова `useSelector` для `a` и `b`', en: 'Two separate `useSelector` calls for `a` and `b`' } },
            { id: 'b', text: { ru: 'Передать `shallowEqual` вторым аргументом', en: 'Pass `shallowEqual` as the second argument' } },
            { id: 'c', text: { ru: 'Мемоизированный селектор через `createSelector`', en: 'A memoised selector with `createSelector`' } },
            { id: 'd', text: { ru: 'Обернуть компонент в `React.memo`', en: 'Wrap the component in `React.memo`' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Все три способа делают результат стабильным или сравнивают его по содержимому. `React.memo` защищает от перерисовок из-за родителя и props, а перерисовку от подписки `useSelector` не остановит.',
            en: 'All three make the result stable or compare it by content. `React.memo` protects against re-renders caused by the parent and props, but cannot stop a re-render triggered by the `useSelector` subscription.',
          },
          difficulty: 2,
        },
        {
          id: 'provider-context',
          kind: 'single',
          prompt: { ru: 'Что `Provider` кладёт в контекст React?', en: 'What does `Provider` put into React context?' },
          options: [
            { id: 'a', text: { ru: 'Сам store, а не текущее состояние', en: 'The store itself, not the current state' } },
            { id: 'b', text: { ru: 'Текущее состояние, обновляемое при каждом dispatch', en: 'The current state, updated on every dispatch' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Ссылка на store не меняется, поэтому контекст не перерисовывает всё дерево при каждом изменении состояния. Обновления доставляют подписки отдельных `useSelector`.',
            en: 'The store reference never changes, so context does not re-render the whole tree on every state change. Updates are delivered by the subscriptions of individual `useSelector` calls.',
          },
          difficulty: 1,
        },
        {
          id: 'batching',
          kind: 'single',
          prompt: {
            ru: 'Обработчик клика в React 18 делает три dispatch подряд. Сколько раз перерисуется компонент, зависящий от всех трёх изменений?',
            en: 'A click handler in React 18 dispatches three actions in a row. How many times does a component that depends on all three changes re-render?',
          },
          options: [
            { id: 'a', text: '1' },
            { id: 'b', text: '3' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'React 18 автоматически объединяет обновления в один рендер — и в обработчиках, и в promise, и в таймерах. Отдельный `batch()` из React-Redux для этого больше не нужен.',
            en: 'React 18 automatically batches updates into one render — in handlers, promises and timers alike. React-Redux’s separate `batch()` is no longer needed for this.',
          },
          difficulty: 2,
        },
        {
          id: 'list-pattern',
          kind: 'single',
          prompt: {
            ru: 'Как устроить список из 1000 задач, чтобы переключение одной задачи перерисовывало только её строку?',
            en: 'How do you structure a list of 1000 todos so that toggling one todo re-renders only its row?',
          },
          options: [
            { id: 'a', text: { ru: 'Список выбирает стабильный массив id, каждая строка выбирает свою задачу по id', en: 'The list selects a stable array of ids, each row selects its own todo by id' } },
            { id: 'b', text: { ru: 'Список выбирает все задачи и передаёт их строкам через props', en: 'The list selects all todos and passes them to rows via props' } },
            { id: 'c', text: { ru: 'Каждая строка выбирает весь массив задач и ищет свою', en: 'Each row selects the whole todo array and finds its own' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Переключение не меняет массив id, поэтому список не перерисовывается, а из строк меняется результат селектора только у одной. Во втором варианте перерисуется весь список, в третьем — все строки, потому что массив задач — новая ссылка.',
            en: 'Toggling does not change the ids array, so the list does not re-render, and only one row’s selector result changes. In the second option the whole list re-renders, in the third every row does, because the todos array is a new reference.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'own-shallow-equal',
          title: { ru: 'Свой shallowEqual', en: 'Your own shallowEqual' },
          description: {
            ru: 'Напишите `shallowEqual(a, b)` как в React-Redux: значения равны, если `Object.is(a, b)`, или если оба — объекты (не `null`) с одинаковым набором собственных ключей и `Object.is` для значений по каждому ключу. Вложенные объекты сравниваются по ссылке.',
            en: 'Write `shallowEqual(a, b)` like React-Redux’s: values are equal if `Object.is(a, b)`, or if both are objects (not `null`) with the same set of own keys and `Object.is` for the value of every key. Nested objects are compared by reference.',
          },
          difficulty: 1,
          language: 'typescript',
          starter: `function shallowEqual(a: any, b: any): boolean {
  return a === b;
}
`,
          solution: `function shallowEqual(a: any, b: any): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || a === null || typeof b !== 'object' || b === null) return false;
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((key) => Object.prototype.hasOwnProperty.call(b, key) && Object.is(a[key], b[key]));
}
`,
          tests: `
test('primitives use Object.is', () => {
  expect(shallowEqual(1, 1)).toBe(true);
  expect(shallowEqual(NaN, NaN)).toBe(true);
  expect(shallowEqual('a', 'b')).toBe(false);
  expect(shallowEqual(null, {})).toBe(false);
});

test('objects are compared one level deep', () => {
  const nested = { x: 1 };
  expect(shallowEqual({ a: 1, b: nested }, { a: 1, b: nested })).toBe(true);
  expect(shallowEqual({ a: 1, b: { x: 1 } }, { a: 1, b: { x: 1 } })).toBe(false);
});

test('key sets must match', () => {
  expect(shallowEqual({ a: 1 }, { a: 1, b: undefined })).toBe(false);
  expect(shallowEqual({ a: 1, b: 2 }, { a: 1, c: 2 })).toBe(false);
});

test('arrays are compared element by element', () => {
  const item = { id: 1 };
  expect(shallowEqual([item, 2], [item, 2])).toBe(true);
  expect(shallowEqual([1, 2], [1, 2, 3])).toBe(false);
});
`,
          hints: [
            {
              ru: 'Сначала `Object.is`, затем проверка, что оба — объекты, затем сравнение количества ключей и значений по каждому ключу.',
              en: 'First `Object.is`, then check both are objects, then compare the key counts and each key’s value.',
            },
          ],
        },
        {
          id: 'subscribe-selector',
          title: { ru: 'Модель useSelector', en: 'A useSelector model' },
          description: {
            ru: 'Напишите `subscribeSelector(store, selector, onChange, equalityFn = Object.is)`, моделирующую `useSelector`: запоминает `selector(store.getState())`, подписывается на store и после каждого dispatch вызывает `onChange(next)` только если `equalityFn(prev, next)` ложно. Возвращает функцию отписки.',
            en: 'Write `subscribeSelector(store, selector, onChange, equalityFn = Object.is)` modelling `useSelector`: it remembers `selector(store.getState())`, subscribes to the store and after every dispatch calls `onChange(next)` only if `equalityFn(prev, next)` is false. It returns an unsubscribe function.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `function subscribeSelector(store: any, selector: (state: any) => any, onChange: (value: any) => void, equalityFn = Object.is) {
  return store.subscribe(() => onChange(selector(store.getState())));
}
`,
          solution: `function subscribeSelector(store: any, selector: (state: any) => any, onChange: (value: any) => void, equalityFn = Object.is) {
  let previous = selector(store.getState());
  return store.subscribe(() => {
    const next = selector(store.getState());
    if (!equalityFn(previous, next)) {
      previous = next;
      onChange(next);
    }
  });
}
`,
          tests: `
import { configureStore, createSlice } from '@reduxjs/toolkit';

const counter = createSlice({ name: 'counter', initialState: 0, reducers: { inc: (n) => n + 1 } });
const ui = createSlice({ name: 'ui', initialState: { theme: 'light' }, reducers: { toggled: (s) => { s.theme = s.theme === 'light' ? 'dark' : 'light'; } } });
const setup = () => configureStore({ reducer: { counter: counter.reducer, ui: ui.reducer } });
const shallow = (a, b) => Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => Object.is(a[k], b[k]));

test('notifies only when the selected value changes', () => {
  const store = setup();
  const onChange = fn();
  subscribeSelector(store, (s) => s.counter, onChange);
  store.dispatch(ui.actions.toggled());
  store.dispatch(counter.actions.inc());
  expect(onChange.calls).toEqual([[1]]);
});

test('a new object every time notifies on every action', () => {
  const store = setup();
  const onChange = fn();
  subscribeSelector(store, (s) => ({ count: s.counter }), onChange);
  store.dispatch(ui.actions.toggled());
  store.dispatch(ui.actions.toggled());
  expect(onChange).toHaveBeenCalledTimes(2);
});

test('a shallow equality function removes the extra notifications', () => {
  const store = setup();
  const onChange = fn();
  subscribeSelector(store, (s) => ({ count: s.counter }), onChange, shallow);
  store.dispatch(ui.actions.toggled());
  store.dispatch(counter.actions.inc());
  expect(onChange.calls).toEqual([[{ count: 1 }]]);
});

test('unsubscribe stops notifications', () => {
  const store = setup();
  const onChange = fn();
  const unsubscribe = subscribeSelector(store, (s) => s.counter, onChange);
  unsubscribe();
  store.dispatch(counter.actions.inc());
  expect(onChange).toHaveBeenCalledTimes(0);
});
`,
          hints: [
            {
              ru: 'Храните предыдущий результат в замыкании и обновляйте его только при изменении.',
              en: 'Keep the previous result in a closure and update it only when it changes.',
            },
          ],
        },
      ],
    },
    {
      id: 'testing-redux',
      title: { ru: 'Тестирование Redux', en: 'Testing Redux' },
      summary: {
        ru: 'Интеграционные тесты с настоящим store, фабрика setupStore и renderWithProviders, тесты reducer-ов, селекторов и асинхронной логики.',
        en: 'Integration tests with a real store, the setupStore factory and renderWithProviders, tests for reducers, selectors and async logic.',
      },
      sources: [
        { title: 'Redux — Writing Tests', url: 'https://redux.js.org/usage/writing-tests' },
        { title: 'Redux — Usage with TypeScript', url: 'https://redux.js.org/usage/usage-with-typescript' },
      ],
      quiz: [
        {
          id: 'preferred-tests',
          kind: 'single',
          prompt: { ru: 'Какие тесты документация Redux называет основными?', en: 'Which tests do the Redux docs call the main kind?' },
          options: [
            { id: 'a', text: { ru: 'Интеграционные: компоненты с настоящим store и подменённой сетью', en: 'Integration tests: components with a real store and a mocked network' } },
            { id: 'b', text: { ru: 'Тесты каждого action creator-а', en: 'Tests of every action creator' } },
            { id: 'c', text: { ru: 'Тесты с подменёнными `useSelector` и `useDispatch`', en: 'Tests with mocked `useSelector` and `useDispatch`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Интеграционные тесты проверяют то, что видит пользователь, и переживают переработку кода. Тесты action creator-ов дублируют RTK, а подмена хуков проверяет вызовы, а не работу.',
            en: 'Integration tests check what the user sees and survive refactoring. Action creator tests duplicate RTK, and mocked hooks check calls rather than behaviour.',
          },
          difficulty: 1,
        },
        {
          id: 'fresh-store',
          kind: 'single',
          prompt: { ru: 'Зачем каждому тесту свой store из `setupStore()`?', en: 'Why does every test get its own store from `setupStore()`?' },
          options: [
            { id: 'a', text: { ru: 'Чтобы состояние не протекало между тестами и их порядок не влиял на результат', en: 'So that state does not leak between tests and their order does not affect the result' } },
            { id: 'b', text: { ru: 'Потому что store нельзя использовать дважды', en: 'Because a store cannot be used twice' } },
            { id: 'c', text: { ru: 'Чтобы тесты шли параллельно в разных потоках', en: 'So that tests run in parallel on different threads' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Общий store накапливает изменения: следующий тест начинает с результата предыдущего. Свежий store с `preloadedState` даёт каждому тесту известное начальное состояние.',
            en: 'A shared store accumulates changes: the next test starts from the previous one’s result. A fresh store with `preloadedState` gives each test a known starting state.',
          },
          difficulty: 1,
        },
        {
          id: 'mock-hooks',
          kind: 'single',
          prompt: { ru: 'Что плохого в подмене `useSelector` в тестах компонента?', en: 'What is wrong with mocking `useSelector` in component tests?' },
          options: [
            { id: 'a', text: { ru: 'Тест перестаёт проверять настоящие селекторы и reducer-ы и привязывается к реализации', en: 'The test stops exercising the real selectors and reducers and couples to the implementation' } },
            { id: 'b', text: { ru: 'React запрещает подменять хуки', en: 'React forbids mocking hooks' } },
            { id: 'c', text: { ru: 'Тест станет медленнее', en: 'The test becomes slower' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'С подменённым хуком тест проверяет, что компонент вызывает `useSelector` с какой-то функцией, а не что он показывает верные данные. Ошибки в селекторе или reducer-е такой тест не поймает.',
            en: 'With a mocked hook the test checks that the component calls `useSelector` with some function, not that it shows the right data. It will not catch bugs in the selector or reducer.',
          },
          difficulty: 1,
        },
        {
          id: 'thunk-test',
          kind: 'single',
          prompt: { ru: 'Как документация советует тестировать thunk, который обращается к API?', en: 'How do the docs recommend testing a thunk that calls an API?' },
          options: [
            { id: 'a', text: { ru: 'Отправить его в настоящий store с подменённой сетью (MSW) и проверить итоговое состояние', en: 'Dispatch it into a real store with a mocked network (MSW) and check the resulting state' } },
            { id: 'b', text: { ru: 'Подменить `dispatch` и проверить точную последовательность actions', en: 'Mock `dispatch` and check the exact sequence of actions' } },
            { id: 'c', text: { ru: 'Thunk-и не тестируют', en: 'Thunks are not tested' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Итоговое состояние — то, что важно пользователю, и такой тест не ломается при перестановке внутренних actions. Проверка точной последовательности хрупка и дублирует реализацию.',
            en: 'The resulting state is what users care about, and such a test does not break when internal actions are rearranged. Checking the exact sequence is brittle and mirrors the implementation.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'setup-store',
          title: { ru: 'Фабрика store для тестов', en: 'A store factory for tests' },
          description: {
            ru: 'Напишите `todosSlice` (`name: \'todos\'`, начальное `[]`, actions `todoAdded({ id, text })` → `{ id, text, done: false }` и `todoToggled(id)`), `filterSlice` (`name: \'filter\'`, начальное `\'all\'`, action `filterChanged(value)`) и `setupStore(preloadedState?)`, которая при каждом вызове создаёт **новый** store с `{ todos, filter }` и поддерживает частичное предзаполнение.',
            en: 'Write `todosSlice` (`name: \'todos\'`, initial `[]`, actions `todoAdded({ id, text })` → `{ id, text, done: false }` and `todoToggled(id)`), `filterSlice` (`name: \'filter\'`, initial `\'all\'`, action `filterChanged(value)`) and `setupStore(preloadedState?)` that creates a **new** store with `{ todos, filter }` on every call and supports partial preloading.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `import { configureStore, createSlice } from '@reduxjs/toolkit';

const todosSlice = createSlice({
  name: 'todos',
  initialState: [] as any[],
  reducers: {
    todoAdded: (state, action) => {
      state.push({ ...action.payload, done: false });
    },
    todoToggled: (state, action) => {
      const todo = state.find((t) => t.id === action.payload);
      if (todo) todo.done = !todo.done;
    },
  },
});

const filterSlice = createSlice({
  name: 'filter',
  initialState: 'all',
  reducers: { filterChanged: (_state, action) => action.payload },
});

const appStore = configureStore({ reducer: { todos: todosSlice.reducer, filter: filterSlice.reducer } });

function setupStore(preloadedState?: any) {
  return appStore;
}
`,
          solution: `import { configureStore, createSlice, combineReducers } from '@reduxjs/toolkit';

const todosSlice = createSlice({
  name: 'todos',
  initialState: [] as any[],
  reducers: {
    todoAdded: (state, action) => {
      state.push({ ...action.payload, done: false });
    },
    todoToggled: (state, action) => {
      const todo = state.find((t) => t.id === action.payload);
      if (todo) todo.done = !todo.done;
    },
  },
});

const filterSlice = createSlice({
  name: 'filter',
  initialState: 'all',
  reducers: { filterChanged: (_state, action) => action.payload },
});

const rootReducer = combineReducers({ todos: todosSlice.reducer, filter: filterSlice.reducer });

function setupStore(preloadedState?: any) {
  return configureStore({ reducer: rootReducer, preloadedState });
}
`,
          tests: `
test('every call creates an isolated store', () => {
  const first = setupStore();
  const second = setupStore();
  first.dispatch(todosSlice.actions.todoAdded({ id: '1', text: 'a' }));
  expect(first.getState().todos).toHaveLength(1);
  expect(second.getState().todos).toEqual([]);
});

test('supports partial preloaded state', () => {
  const store = setupStore({ todos: [{ id: '7', text: 'x', done: true }] });
  expect(store.getState()).toEqual({ todos: [{ id: '7', text: 'x', done: true }], filter: 'all' });
});

test('behaviour through dispatch', () => {
  const store = setupStore({ filter: 'open' });
  store.dispatch(todosSlice.actions.todoAdded({ id: '1', text: 'a' }));
  store.dispatch(todosSlice.actions.todoToggled('1'));
  store.dispatch(filterSlice.actions.filterChanged('done'));
  expect(store.getState()).toEqual({ todos: [{ id: '1', text: 'a', done: true }], filter: 'done' });
});
`,
          hints: [
            {
              ru: 'Создавайте store внутри `setupStore` и передавайте `preloadedState` в `configureStore`; корневой reducer можно собрать заранее.',
              en: 'Create the store inside `setupStore` and pass `preloadedState` to `configureStore`; the root reducer can be built once in advance.',
            },
          ],
        },
      ],
    },
    {
      id: 'style-guide',
      title: { ru: 'Руководство по стилю Redux', en: 'The Redux style guide' },
      summary: {
        ru: 'Обязательные правила приоритета A, рекомендации приоритета B с причинами и события вместо сеттеров.',
        en: 'The essential Priority A rules, Priority B recommendations with their reasons, and events instead of setters.',
      },
      sources: [
        { title: 'Redux — Style Guide', url: 'https://redux.js.org/style-guide/' },
        { title: 'Redux — FAQ: Organizing State', url: 'https://redux.js.org/faq/organizing-state' },
      ],
      quiz: [
        {
          id: 'priority-a',
          kind: 'multiple',
          prompt: { ru: 'Какие правила относятся к приоритету A (обязательные)?', en: 'Which rules are Priority A (essential)?' },
          options: [
            { id: 'a', text: { ru: 'Не мутировать состояние', en: 'Do not mutate state' } },
            { id: 'b', text: { ru: 'В reducer-ах нет побочных эффектов', en: 'Reducers must not have side effects' } },
            { id: 'c', text: { ru: 'Не класть несериализуемые значения в состояние и actions', en: 'Do not put non-serializable values in state or actions' } },
            { id: 'd', text: { ru: 'Один store на приложение', en: 'Only one store per app' } },
            { id: 'e', text: { ru: 'Использовать TypeScript', en: 'Use TypeScript' } },
          ],
          correct: ['a', 'b', 'c', 'd'],
          explanation: {
            ru: 'Нарушение правил A приводит к ошибкам: сломанные перерисовки, непредсказуемые повторы, нерабочие DevTools, потеря единого источника истины. Статическая типизация — рекомендация приоритета B.',
            en: 'Breaking Priority A rules causes bugs: broken re-renders, unpredictable replays, unusable DevTools, a lost single source of truth. Static typing is a Priority B recommendation.',
          },
          difficulty: 1,
        },
        {
          id: 'events-not-setters',
          kind: 'single',
          prompt: { ru: 'Почему actions лучше описывать как события, а не сеттеры?', en: 'Why model actions as events rather than setters?' },
          options: [
            { id: 'a', text: { ru: 'Одно событие могут обработать несколько slice-ов, логика остаётся в reducer-ах, а журнал читается как история', en: 'One event can be handled by several slices, logic stays in reducers, and the log reads as a history' } },
            { id: 'b', text: { ru: 'События обрабатываются быстрее сеттеров', en: 'Events are processed faster than setters' } },
            { id: 'c', text: { ru: 'Сеттеры не поддерживаются Redux Toolkit', en: 'Redux Toolkit does not support setters' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Сеттер переносит решение «что меняется» в компонент и часто требует нескольких dispatch. Событие описывает факт, а reducer-ы решают последствия. Скорость здесь ни при чём, и сеттеры технически возможны.',
            en: 'A setter moves the decision "what changes" into the component and often needs several dispatches. An event states a fact, and reducers decide the consequences. Speed is unrelated, and setters are technically possible.',
          },
          difficulty: 1,
        },
        {
          id: 'many-dispatches',
          kind: 'single',
          prompt: { ru: 'Почему не советуют отправлять несколько actions подряд для одного действия пользователя?', en: 'Why is dispatching several actions in a row for one user action discouraged?' },
          options: [
            { id: 'a', text: { ru: 'Каждый dispatch — отдельное обновление с промежуточными состояниями, которые видят подписчики', en: 'Each dispatch is a separate update with intermediate states that subscribers see' } },
            { id: 'b', text: { ru: 'Redux выбрасывает ошибку при повторных dispatch', en: 'Redux throws on repeated dispatches' } },
            { id: 'c', text: { ru: 'Второй action перезаписывает первый', en: 'The second action overwrites the first' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Между dispatch-ами состояние промежуточное (корзина очищена, а заказа ещё нет), каждый вызывает подписчиков, и журнал теряет смысл. Одно событие делает изменение атомарным.',
            en: 'Between dispatches the state is intermediate (the cart is cleared but the order is not there yet), each one notifies subscribers, and the log loses meaning. One event makes the change atomic.',
          },
          difficulty: 2,
        },
        {
          id: 'not-in-redux',
          kind: 'single',
          prompt: { ru: 'Какое состояние руководство советует обычно не класть в Redux?', en: 'Which state does the guide suggest usually keeping out of Redux?' },
          options: [
            { id: 'a', text: { ru: 'Черновик формы, который нужен одному компоненту', en: 'A form draft that only one component needs' } },
            { id: 'b', text: { ru: 'Данные текущего пользователя, нужные всему приложению', en: 'Current user data needed across the app' } },
            { id: 'c', text: { ru: 'Корзину, которую видят шапка и страница оформления', en: 'A cart seen by the header and the checkout page' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Состояние, которое нужно одному компоненту и меняется на каждое нажатие клавиши, проще и быстрее держать локально. Общие данные, нужные многим частям приложения, — как раз то, для чего Redux.',
            en: 'State needed by one component and changing on every keystroke is simpler and faster kept local. Shared data used by many parts of the app is exactly what Redux is for.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'order-placed-event',
          title: { ru: 'Событие вместо двух сеттеров', en: 'One event instead of two setters' },
          description: {
            ru: 'Вместо пары `cartCleared` + `orderAdded` используйте одно событие. Напишите:\n\n- `orderPlaced = createAction(\'checkout/orderPlaced\')` с payload `{ id, items }`;\n- `cartSlice` (`name: \'cart\'`, состояние `{ items: [] }`, action `itemAdded(item)`), который очищает `items` по `orderPlaced`;\n- `ordersSlice` (`name: \'orders\'`, состояние `[]`), который добавляет `{ id, items }` по `orderPlaced`;\n- `setupShop()` — store с `{ cart, orders }`.',
            en: 'Use one event instead of the `cartCleared` + `orderAdded` pair. Write:\n\n- `orderPlaced = createAction(\'checkout/orderPlaced\')` with payload `{ id, items }`;\n- `cartSlice` (`name: \'cart\'`, state `{ items: [] }`, action `itemAdded(item)`) that clears `items` on `orderPlaced`;\n- `ordersSlice` (`name: \'orders\'`, state `[]`) that appends `{ id, items }` on `orderPlaced`;\n- `setupShop()` — a store with `{ cart, orders }`.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `import { configureStore, createAction, createSlice } from '@reduxjs/toolkit';

const orderPlaced = createAction<{ id: string; items: string[] }>('checkout/orderPlaced');

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [] as string[] },
  reducers: {
    itemAdded: (state, action) => {
      state.items.push(action.payload);
    },
  },
});

const ordersSlice = createSlice({
  name: 'orders',
  initialState: [] as { id: string; items: string[] }[],
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(orderPlaced, (state, action) => {
      state.push(action.payload);
    });
  },
});

function setupShop() {
  return configureStore({ reducer: { cart: cartSlice.reducer, orders: ordersSlice.reducer } });
}
`,
          solution: `import { configureStore, createAction, createSlice } from '@reduxjs/toolkit';

const orderPlaced = createAction<{ id: string; items: string[] }>('checkout/orderPlaced');

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [] as string[] },
  reducers: {
    itemAdded: (state, action) => {
      state.items.push(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(orderPlaced, (state) => {
      state.items = [];
    });
  },
});

const ordersSlice = createSlice({
  name: 'orders',
  initialState: [] as { id: string; items: string[] }[],
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(orderPlaced, (state, action) => {
      state.push({ id: action.payload.id, items: action.payload.items });
    });
  },
});

function setupShop() {
  return configureStore({ reducer: { cart: cartSlice.reducer, orders: ordersSlice.reducer } });
}
`,
          tests: `
test('one event updates both slices', () => {
  const store = setupShop();
  store.dispatch(cartSlice.actions.itemAdded('apple'));
  store.dispatch(cartSlice.actions.itemAdded('pear'));
  const { items } = store.getState().cart;
  store.dispatch(orderPlaced({ id: 'o1', items }));
  expect(store.getState()).toEqual({ cart: { items: [] }, orders: [{ id: 'o1', items: ['apple', 'pear'] }] });
});

test('the event has a domain/eventName type', () => {
  expect(orderPlaced.type).toBe('checkout/orderPlaced');
  expect(cartSlice.actions.itemAdded('x').type).toBe('cart/itemAdded');
});
`,
          hints: [
            {
              ru: 'Оба slice-а подписываются на `orderPlaced` через `extraReducers` и `builder.addCase`.',
              en: 'Both slices handle `orderPlaced` through `extraReducers` and `builder.addCase`.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'keystroke-rerenders',
      kind: 'single',
      prompt: {
        ru: 'Текст поля поиска хранится в Redux, и при наборе перерисовывается вся страница, потому что её корневой компонент делает `useSelector((s) => s)`. Какое исправление соответствует рекомендациям?',
        en: 'A search input’s text is stored in Redux, and typing re-renders the whole page because its root component does `useSelector((s) => s)`. Which fix follows the recommendations?',
      },
      options: [
        { id: 'a', text: { ru: 'Выбирать только нужные поля, а черновик ввода держать локально, если он нужен одному компоненту', en: 'Select only the needed fields, and keep the input draft local if only one component needs it' } },
        { id: 'b', text: { ru: 'Обернуть корневой компонент в `React.memo`', en: 'Wrap the root component in `React.memo`' } },
        { id: 'c', text: { ru: 'Отправлять action только каждый пятый символ', en: 'Dispatch only on every fifth character' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Выбор всего состояния перерисовывает компонент при любом изменении. Узкие селекторы и локальное состояние форм — прямые рекомендации руководства; `React.memo` не остановит перерисовку от `useSelector`.',
        en: 'Selecting the whole state re-renders the component on any change. Narrow selectors and local form state are direct guide recommendations; `React.memo` cannot stop a re-render from `useSelector`.',
      },
      difficulty: 2,
    },
    {
      id: 'date-in-payload',
      kind: 'single',
      prompt: {
        ru: 'Action несёт `payload: { createdAt: new Date() }`, и RTK выводит предупреждение. Что сделать?',
        en: 'An action carries `payload: { createdAt: new Date() }`, and RTK logs a warning. What do you do?',
      },
      options: [
        { id: 'a', text: { ru: 'Передавать сериализуемое значение — строку ISO или число миллисекунд', en: 'Pass a serializable value — an ISO string or a number of milliseconds' } },
        { id: 'b', text: { ru: 'Отключить проверку сериализуемости', en: 'Disable the serializability check' } },
        { id: 'c', text: { ru: 'Хранить `Date` в замыкании reducer-а', en: 'Keep the `Date` in a reducer closure' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Правило A запрещает несериализуемые значения: `Date` ломает DevTools и сохранение состояния. Строка или число сохраняют информацию; отключение проверки прячет проблему, а состояние в замыкании нарушает чистоту reducer-а.',
        en: 'A Priority A rule forbids non-serializable values: a `Date` breaks DevTools and persistence. A string or a number keeps the information; disabling the check hides the problem, and state in a closure breaks reducer purity.',
      },
      difficulty: 1,
    },
    {
      id: 'test-the-event',
      kind: 'single',
      prompt: {
        ru: 'Как лучше всего проверить рефакторинг «два сеттера → одно событие `orderPlaced`»?',
        en: 'What is the best way to test the refactoring "two setters → one `orderPlaced` event"?',
      },
      options: [
        { id: 'a', text: { ru: 'Отправить `orderPlaced` в store из `setupStore()` и проверить состояние корзины и заказов', en: 'Dispatch `orderPlaced` into a store from `setupStore()` and check the cart and orders state' } },
        { id: 'b', text: { ru: 'Проверить, что компонент вызвал `dispatch` ровно один раз через подменённый `useDispatch`', en: 'Check via a mocked `useDispatch` that the component called `dispatch` exactly once' } },
        { id: 'c', text: { ru: 'Сравнить снапшот файла slice-а', en: 'Compare a snapshot of the slice file' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Поведенческий тест на настоящем store проверяет результат и переживёт дальнейшие изменения кода. Подсчёт вызовов `dispatch` через подмену хука проверяет реализацию, а снапшот файла не проверяет ничего.',
        en: 'A behavioural test on a real store checks the outcome and survives further code changes. Counting `dispatch` calls through a mocked hook checks the implementation, and a file snapshot checks nothing.',
      },
      difficulty: 1,
    },
  ],
};
