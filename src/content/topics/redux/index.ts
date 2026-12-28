import type { TopicDef } from '../../types';
import { reduxFundamentals } from './redux-fundamentals/section';
import { middlewareAsync } from './middleware-async/section';
import { reduxToolkit } from './redux-toolkit/section';
import { selectors } from './selectors/section';
import { rtkQuery } from './rtk-query/section';
import { reduxObservable } from './redux-observable/section';
import { reactReduxPractices } from './react-redux-practices/section';

export const redux: TopicDef = {
  id: 'redux',
  title: { ru: 'Redux и Redux Toolkit', en: 'Redux & Redux Toolkit' },
  summary: {
    ru: 'Принципы Redux, middleware, Redux Toolkit, RTK Query, селекторы и Reselect, redux-observable.',
    en: 'Redux principles, middleware, Redux Toolkit, RTK Query, selectors and Reselect, redux-observable.',
  },
  badge: 'Rdx',
  hue: 265,
  sections: [
    reduxFundamentals,
    middlewareAsync,
    reduxToolkit,
    selectors,
    rtkQuery,
    reduxObservable,
    reactReduxPractices,
  ],
  quiz: [
    {
      id: 'reducers-before-side-effects',
      kind: 'single',
      prompt: {
        ru: 'Store создан с listener middleware и middleware epic-ов. Что происходит первым при `dispatch(todoAdded(todo))`?',
        en: 'A store is created with the listener middleware and the epic middleware. What happens first on `dispatch(todoAdded(todo))`?',
      },
      options: [
        { id: 'a', text: { ru: 'Reducer-ы обновляют состояние; effect listener-а и epic видят action уже после этого', en: 'The reducers update the state; the listener effect and the epic see the action only after that' } },
        { id: 'b', text: { ru: 'Effect listener-а, затем reducer-ы, затем epic', en: 'The listener effect, then the reducers, then the epic' } },
        { id: 'c', text: { ru: 'Epic, который может отменить action до reducer-ов', en: 'The epic, which may cancel the action before the reducers' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Оба middleware сначала передают action дальше (`next`), а реагируют на него после обновления состояния: `getState()` в effect и `state$.value` в epic уже новые. Ни listener, ни epic не могут отменить action.',
        en: 'Both middleware pass the action on (`next`) first and react after the state update: `getState()` in an effect and `state$.value` in an epic are already new. Neither a listener nor an epic can cancel the action.',
      },
      difficulty: 2,
    },
    {
      id: 'server-vs-client-state',
      kind: 'single',
      prompt: {
        ru: 'Приложению нужны список товаров с сервера и выбранная вкладка фильтра. Как их распределить?',
        en: 'An app needs a product list from the server and the selected filter tab. How do you split them?',
      },
      options: [
        { id: 'a', text: { ru: 'Товары — в RTK Query, вкладка — в slice или локальном состоянии', en: 'Products in RTK Query, the tab in a slice or local state' } },
        { id: 'b', text: { ru: 'Оба — в RTK Query', en: 'Both in RTK Query' } },
        { id: 'c', text: { ru: 'Товары — в slice с ручным thunk-ом, вкладка — в RTK Query', en: 'Products in a slice with a hand-written thunk, the tab in RTK Query' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'RTK Query управляет серверным кешем: загрузка, дедупликация, устаревание. Состояние интерфейса к серверу не относится и живёт в slice-ах или компонентах.',
        en: 'RTK Query manages the server cache: fetching, deduplication, staleness. UI state has nothing to do with the server and lives in slices or components.',
      },
      difficulty: 1,
    },
    {
      id: 'adapter-references',
      kind: 'multiple',
      prompt: {
        ru: 'Задачи хранятся через `createEntityAdapter` без `sortComparer`. Reducer `todoToggled` меняет `done` у одной задачи через Immer. Какие ссылки изменятся?',
        en: 'Todos are stored with `createEntityAdapter` without `sortComparer`. The `todoToggled` reducer changes `done` of one todo through Immer. Which references change?',
      },
      options: [
        { id: 'a', text: '`state.todos.entities`' },
        { id: 'b', text: { ru: 'Объект переключённой задачи', en: 'The toggled todo object' } },
        { id: 'c', text: { ru: 'Объекты остальных задач', en: 'The other todo objects' } },
        { id: 'd', text: '`state.todos.ids`' },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: 'Immer копирует только путь к изменению: задачу и словарь `entities` над ней (и корни выше). Остальные задачи и массив `ids` сохраняют ссылки — поэтому `selectIds` и строки других задач не перерисовываются.',
        en: 'Immer copies only the path to the change: the todo and the `entities` dictionary above it (and the roots above). The other todos and the `ids` array keep their references — so `selectIds` and other rows do not re-render.',
      },
      difficulty: 2,
    },
    {
      id: 'logout-reset',
      kind: 'single',
      prompt: {
        ru: 'При выходе пользователя нужно сбросить несколько slice-ов. Какой способ соответствует руководству по стилю?',
        en: 'On logout several slices must be reset. Which approach follows the style guide?',
      },
      options: [
        { id: 'a', text: { ru: 'Одно событие `auth/loggedOut`, которое каждый slice обрабатывает в `extraReducers`', en: 'One `auth/loggedOut` event that every slice handles in `extraReducers`' } },
        { id: 'b', text: { ru: 'Компонент отправляет `resetTodos`, `resetCart`, `resetProfile` подряд', en: 'The component dispatches `resetTodos`, `resetCart`, `resetProfile` in a row' } },
        { id: 'c', text: { ru: 'Thunk, который мутирует `getState()` напрямую', en: 'A thunk that mutates `getState()` directly' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Событие обрабатывается атомарно одним dispatch, а каждый slice сам решает, что для него значит выход. Серия сеттеров даёт промежуточные состояния, а мутация `getState()` нарушает правило A.',
        en: 'The event is handled atomically in one dispatch, and each slice decides what logout means for it. A series of setters produces intermediate states, and mutating `getState()` breaks a Priority A rule.',
      },
      difficulty: 1,
    },
    {
      id: 'memoized-select-all',
      kind: 'single',
      prompt: {
        ru: 'Компонент делает `useSelector(selectAllTodos)`, где `selectAllTodos` получен из `todosAdapter.getSelectors(...)`. Перерисуется ли он после `ui/themeToggled`?',
        en: 'A component does `useSelector(selectAllTodos)`, where `selectAllTodos` comes from `todosAdapter.getSelectors(...)`. Does it re-render after `ui/themeToggled`?',
      },
      options: [
        { id: 'a', text: { ru: 'Нет: `selectAll` мемоизирован и возвращает тот же массив, пока не изменились `ids` и `entities`', en: 'No: `selectAll` is memoised and returns the same array while `ids` and `entities` are unchanged' } },
        { id: 'b', text: { ru: 'Да: `selectAll` каждый раз строит новый массив', en: 'Yes: `selectAll` builds a new array every time' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Селекторы адаптера построены на `createSelector`, а `ui/themeToggled` не трогает slice задач. Ссылка на результат прежняя, и `useSelector` не перерисовывает компонент.',
        en: 'The adapter selectors are built with `createSelector`, and `ui/themeToggled` does not touch the todos slice. The result reference is the same, so `useSelector` does not re-render.',
      },
      difficulty: 2,
    },
    {
      id: 'integration-catches-mismatch',
      kind: 'single',
      prompt: {
        ru: 'Epic выдаёт `users/fetchSucceed`, а reducer ждёт `users/fetchSucceeded`. Какой тест поймает эту ошибку?',
        en: 'An epic emits `users/fetchSucceed`, while the reducer expects `users/fetchSucceeded`. Which test catches the bug?',
      },
      options: [
        { id: 'a', text: { ru: 'Интеграционный: store с epic middleware и поддельным API, проверка итогового состояния', en: 'An integration test: a store with the epic middleware and a fake API, checking the resulting state' } },
        { id: 'b', text: { ru: 'Marble-тест epic-а, сравнивающий его выход с тем же опечатанным типом', en: 'A marble test of the epic comparing its output with the same misspelled type' } },
        { id: 'c', text: { ru: 'Unit-тест reducer-а с правильным типом', en: 'A reducer unit test with the correct type' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Каждый unit-тест проверяет свою половину по своему представлению о типе, и оба проходят. Только связка epic → store → reducer показывает, что состояние не обновилось. Поэтому документация Redux ставит интеграционные тесты на первое место.',
        en: 'Each unit test checks its own half against its own idea of the type, and both pass. Only the epic → store → reducer chain shows that the state did not update. That is why the Redux docs put integration tests first.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'todo-feature',
      title: { ru: 'Функциональность целиком: adapter, thunk, селектор', en: 'A whole feature: adapter, thunk, selector' },
      description: {
        ru: 'Соберите функциональность задач на RTK:\n\n- `todosAdapter = createEntityAdapter()` для `{ id, title, done }`;\n- `fetchTodos = createAsyncThunk(\'todos/fetch\', …)`, который вызывает `extra.api.fetchTodos()`;\n- `todosSlice` (`name: \'todos\'`, состояние `todosAdapter.getInitialState({ status: \'idle\' })`): `pending` → `status: \'loading\'`, `fulfilled` → `status: \'idle\'` и замена всех задач, action `todoToggled(id)`;\n- `setupStore(api)` — `configureStore` с `todos` и `extraArgument: { api }`;\n- `selectOpenTodos(state)` — мемоизированный список незавершённых задач, который не пересчитывается, если менялся только `status`.',
        en: 'Build a todos feature with RTK:\n\n- `todosAdapter = createEntityAdapter()` for `{ id, title, done }`;\n- `fetchTodos = createAsyncThunk(\'todos/fetch\', …)` calling `extra.api.fetchTodos()`;\n- `todosSlice` (`name: \'todos\'`, state `todosAdapter.getInitialState({ status: \'idle\' })`): `pending` → `status: \'loading\'`, `fulfilled` → `status: \'idle\'` and all todos replaced, action `todoToggled(id)`;\n- `setupStore(api)` — `configureStore` with `todos` and `extraArgument: { api }`;\n- `selectOpenTodos(state)` — a memoised list of unfinished todos that does not recompute when only `status` changed.',
      },
      difficulty: 3,
      language: 'typescript',
      starter: `import { createAsyncThunk, createEntityAdapter, createSlice, configureStore } from '@reduxjs/toolkit';

const todosAdapter = createEntityAdapter<{ id: string; title: string; done: boolean }>();

const fetchTodos = createAsyncThunk('todos/fetch', async (_arg: void, { extra }: any) => extra.api.fetchTodos());

const todosSlice = createSlice({
  name: 'todos',
  initialState: todosAdapter.getInitialState({ status: 'idle' }),
  reducers: {},
});

function setupStore(api: any) {
  return configureStore({
    reducer: { todos: todosSlice.reducer },
    middleware: (getDefault) => getDefault({ thunk: { extraArgument: { api } } }),
  });
}

const selectOpenTodos = (state: any) => Object.values(state.todos.entities).filter((t: any) => !t.done);
`,
      solution: `import { createAsyncThunk, createEntityAdapter, createSlice, configureStore, createSelector } from '@reduxjs/toolkit';

const todosAdapter = createEntityAdapter<{ id: string; title: string; done: boolean }>();

const fetchTodos = createAsyncThunk('todos/fetch', async (_arg: void, { extra }: any) => extra.api.fetchTodos());

const todosSlice = createSlice({
  name: 'todos',
  initialState: todosAdapter.getInitialState({ status: 'idle' }),
  reducers: {
    todoToggled(state, action) {
      const todo = state.entities[action.payload];
      if (todo) todo.done = !todo.done;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTodos.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchTodos.fulfilled, (state, action) => {
        state.status = 'idle';
        todosAdapter.setAll(state, action.payload);
      });
  },
});

function setupStore(api: any) {
  return configureStore({
    reducer: { todos: todosSlice.reducer },
    middleware: (getDefault) => getDefault({ thunk: { extraArgument: { api } } }),
  });
}

const { selectAll: selectAllTodos } = todosAdapter.getSelectors((state: any) => state.todos);

const selectOpenTodos = createSelector([selectAllTodos], (todos) => todos.filter((t) => !t.done));
`,
      tests: `
const data = [
  { id: 'a', title: 'write', done: false },
  { id: 'b', title: 'read', done: true },
];

test('fetchTodos replaces the todos and tracks status', async () => {
  const store = setupStore({ fetchTodos: async () => data });
  const pending = store.dispatch(fetchTodos());
  expect(store.getState().todos.status).toBe('loading');
  await pending;
  expect(store.getState().todos.ids).toEqual(['a', 'b']);
  expect(store.getState().todos.status).toBe('idle');
});

test('selectOpenTodos is memoised across status changes', async () => {
  let release;
  const api = { fetchTodos: fn(async () => data) };
  const store = setupStore(api);
  await store.dispatch(fetchTodos());
  selectOpenTodos.resetRecomputations();
  const open = selectOpenTodos(store.getState());
  expect(open.map((t) => t.id)).toEqual(['a']);

  api.fetchTodos.mockImplementation(() => new Promise((resolve) => { release = resolve; }));
  const second = store.dispatch(fetchTodos());
  expect(store.getState().todos.status).toBe('loading');
  expect(selectOpenTodos(store.getState())).toBe(open);
  expect(selectOpenTodos.recomputations()).toBe(1);

  store.dispatch(todosSlice.actions.todoToggled('a'));
  expect(selectOpenTodos(store.getState())).toEqual([]);
  expect(selectOpenTodos.recomputations()).toBe(2);
  release(data);
  await second;
});
`,
      hints: [
        {
          ru: 'В `fulfilled` используйте `todosAdapter.setAll`; селектор постройте на `selectAll` из `todosAdapter.getSelectors`, а не на `Object.values`.',
          en: 'Use `todosAdapter.setAll` in `fulfilled`; build the selector on `selectAll` from `todosAdapter.getSelectors`, not on `Object.values`.',
        },
      ],
    },
  ],
};
