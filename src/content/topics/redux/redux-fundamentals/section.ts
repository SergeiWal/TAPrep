import type { SectionDef } from '../../../types';

export const reduxFundamentals: SectionDef = {
  id: 'redux-fundamentals',
  title: { ru: 'Основы Redux', en: 'Redux fundamentals' },
  summary: {
    ru: 'Три принципа и однонаправленный поток данных, store своими руками, правила reducer-ов, неизменяемость и combineReducers.',
    en: 'The three principles and one-way data flow, a store from scratch, reducer rules, immutability and combineReducers.',
  },
  articles: [
    {
      id: 'three-principles-data-flow',
      title: { ru: 'Три принципа и поток данных', en: 'Three principles and data flow' },
      summary: {
        ru: 'Единый источник истины, состояние только для чтения, чистые reducer-ы, actions как события и когда Redux не нужен.',
        en: 'Single source of truth, read-only state, pure reducers, actions as events and when Redux is not needed.',
      },
      sources: [
        { title: 'Redux — Fundamentals: Redux Overview', url: 'https://redux.js.org/tutorials/fundamentals/part-1-overview' },
        { title: 'Redux — Fundamentals: Concepts and Data Flow', url: 'https://redux.js.org/tutorials/fundamentals/part-2-concepts-data-flow' },
        { title: 'Redux — Style Guide: Model actions as events', url: 'https://redux.js.org/style-guide/#model-actions-as-events-not-setters' },
      ],
      quiz: [
        {
          id: 'three-principles',
          kind: 'multiple',
          prompt: { ru: 'Какие из утверждений — принципы Redux?', en: 'Which of these are Redux principles?' },
          options: [
            { id: 'a', text: { ru: 'Глобальное состояние хранится одним деревом в одном store', en: 'Global state is stored as one tree in one store' } },
            { id: 'b', text: { ru: 'Состояние меняется только отправкой action', en: 'State changes only by dispatching an action' } },
            { id: 'c', text: { ru: 'Новое состояние вычисляют чистые функции', en: 'New state is computed by pure functions' } },
            { id: 'd', text: { ru: 'У каждого компонента свой store', en: 'Every component has its own store' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Единый источник истины, состояние только для чтения и изменения через чистые reducer-ы — три принципа Redux. Store на компонент противоречит первому из них.',
            en: 'A single source of truth, read-only state and changes through pure reducers are the three Redux principles. A store per component contradicts the first of them.',
          },
          difficulty: 1,
        },
        {
          id: 'read-only-meaning',
          kind: 'single',
          prompt: { ru: 'Что означает принцип «состояние только для чтения»?', en: 'What does the "state is read-only" principle mean?' },
          options: [
            { id: 'a', text: { ru: 'Код не меняет состояние напрямую, а описывает изменение action-ом', en: 'Code does not change state directly but describes the change with an action' } },
            { id: 'b', text: { ru: 'Redux замораживает состояние через `Object.freeze` в production', en: 'Redux freezes the state with `Object.freeze` in production' } },
            { id: 'c', text: { ru: 'Состояние нельзя читать вне reducer-ов', en: 'State cannot be read outside reducers' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Принцип о дисциплине: единственный путь к изменению — dispatch. Ядро Redux ничего не замораживает; проверку мутаций в разработке добавляет Redux Toolkit, и в production её нет.',
            en: 'The principle is about discipline: the only path to a change is dispatch. Redux core freezes nothing; Redux Toolkit adds a mutation check in development, and it is absent in production.',
          },
          difficulty: 1,
        },
        {
          id: 'event-naming',
          kind: 'single',
          prompt: { ru: 'Какой `type` соответствует руководству по стилю Redux?', en: 'Which `type` follows the Redux style guide?' },
          options: [
            { id: 'a', text: "`'checkout/orderPlaced'`" },
            { id: 'b', text: "`'SET_CART_ITEMS'`" },
            { id: 'c', text: "`'setOrdersAndClearCart'`" },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Action описывает произошедшее событие в формате `domain/eventName`; что при этом меняется, решают reducer-ы. Сеттеры вроде `SET_CART_ITEMS` переносят логику изменения в место отправки.',
            en: 'An action describes an event that happened, in the `domain/eventName` format; reducers decide what changes. Setters like `SET_CART_ITEMS` move the update logic to the dispatching code.',
          },
          difficulty: 1,
        },
        {
          id: 'when-not',
          kind: 'single',
          prompt: { ru: 'В каком случае Redux скорее избыточен?', en: 'In which case is Redux most likely overkill?' },
          options: [
            { id: 'a', text: { ru: 'Небольшое приложение, где состояние почти всё локальное для компонентов', en: 'A small app where almost all state is local to components' } },
            { id: 'b', text: { ru: 'Много состояния нужно во многих местах и меняется из разных источников', en: 'Lots of state is needed in many places and changes from many sources' } },
            { id: 'c', text: { ru: 'Нужно видеть историю изменений состояния в DevTools', en: 'You need to see the history of state changes in DevTools' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Redux окупается при общем, часто меняющемся состоянии и сложной логике обновлений. Для локального состояния интерфейса он добавляет церемонию без выгоды.',
            en: 'Redux pays off with shared, frequently changing state and complex update logic. For local UI state it adds ceremony without benefit.',
          },
          difficulty: 1,
        },
      ],
    },
    {
      id: 'store-from-scratch',
      title: { ru: 'Store своими руками', en: 'A store from scratch' },
      summary: {
        ru: 'getState, dispatch и subscribe, начальный action, снимок слушателей, enhancer-ы и legacy_createStore.',
        en: 'getState, dispatch and subscribe, the initial action, the listener snapshot, enhancers and legacy_createStore.',
      },
      sources: [
        { title: 'Redux API — createStore', url: 'https://redux.js.org/api/createstore' },
        { title: 'Redux API — Store', url: 'https://redux.js.org/api/store' },
        { title: 'Redux — Fundamentals: Store', url: 'https://redux.js.org/tutorials/fundamentals/part-4-store' },
      ],
      quiz: [
        {
          id: 'why-init',
          kind: 'single',
          prompt: { ru: 'Зачем `createStore` сразу отправляет служебный action `@@redux/INIT`?', en: 'Why does `createStore` dispatch the internal `@@redux/INIT` action right away?' },
          options: [
            { id: 'a', text: { ru: 'Чтобы reducer-ы вернули свои начальные значения и построили дерево состояния', en: 'So that reducers return their initial values and build the state tree' } },
            { id: 'b', text: { ru: 'Чтобы подключить DevTools', en: 'To connect DevTools' } },
            { id: 'c', text: { ru: 'Чтобы уведомить подписчиков о создании store', en: 'To notify subscribers that the store was created' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Reducer-ы получают `undefined` и неизвестный action и возвращают значение по умолчанию. Подписчиков в момент создания ещё нет, а DevTools подключаются через enhancer.',
            en: 'Reducers receive `undefined` and an unknown action and return their default value. There are no subscribers at creation time, and DevTools connect through an enhancer.',
          },
          difficulty: 1,
        },
        {
          id: 'listener-args',
          kind: 'single',
          prompt: { ru: 'Что получает слушатель, переданный в `store.subscribe`?', en: 'What does a listener passed to `store.subscribe` receive?' },
          options: [
            { id: 'a', text: { ru: 'Ничего; новое состояние он читает через `getState()`', en: 'Nothing; it reads the new state with `getState()`' } },
            { id: 'b', text: { ru: 'Предыдущее и новое состояние', en: 'The previous and the new state' } },
            { id: 'c', text: { ru: 'Отправленный action', en: 'The dispatched action' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Слушатель вызывается без аргументов после каждого dispatch — даже если состояние не изменилось. Сравнивать старое и новое значение должен сам подписчик, как это делает React-Redux.',
            en: 'A listener is called with no arguments after every dispatch — even if the state did not change. The subscriber must compare old and new values itself, as React-Redux does.',
          },
          difficulty: 1,
        },
        {
          id: 'snapshot',
          kind: 'single',
          prompt: {
            ru: 'Во время dispatch первый слушатель отписывает второго. Вызовется ли второй в этом же dispatch?',
            en: 'During a dispatch the first listener unsubscribes the second one. Is the second one called in the same dispatch?',
          },
          options: [
            { id: 'a', text: { ru: 'Да: перед уведомлением делается снимок списка слушателей', en: 'Yes: the listener list is snapshotted before notifying' } },
            { id: 'b', text: { ru: 'Нет: отписка действует немедленно', en: 'No: the unsubscribe takes effect immediately' } },
            { id: 'c', text: { ru: 'Store выбросит ошибку', en: 'The store throws an error' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Redux уведомляет по снимку, сделанному в начале круга уведомлений, поэтому изменения подписок влияют только на следующий dispatch. Ошибку store выбрасывает при dispatch внутри reducer-а, а не при отписке.',
            en: 'Redux notifies from a snapshot taken at the start of the notification round, so subscription changes affect only the next dispatch. The store throws on dispatch inside a reducer, not on unsubscribe.',
          },
          difficulty: 2,
        },
        {
          id: 'enhancer',
          kind: 'single',
          prompt: { ru: 'Что такое enhancer в Redux?', en: 'What is an enhancer in Redux?' },
          options: [
            { id: 'a', text: { ru: 'Функция `createStore => createStore`, которая может обернуть методы store', en: 'A function `createStore => createStore` that can wrap store methods' } },
            { id: 'b', text: { ru: 'Reducer, который обрабатывает все actions раньше остальных', en: 'A reducer that handles all actions before the others' } },
            { id: 'c', text: { ru: 'Селектор с мемоизацией', en: 'A memoised selector' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Enhancer получает `createStore` и возвращает улучшенную версию: так работают `applyMiddleware` и DevTools. Reducer-ы и селекторы — другие уровни.',
            en: 'An enhancer takes `createStore` and returns an enhanced version: that is how `applyMiddleware` and DevTools work. Reducers and selectors are different layers.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'own-create-store',
          title: { ru: 'Свой createStore', en: 'Your own createStore' },
          description: {
            ru: 'Реализуйте `createStore(reducer, preloadedState?)`, возвращающую `{ getState, dispatch, subscribe }`.\n\n- При создании отправляется служебный action, чтобы reducer вернул начальное состояние (если `preloadedState` не передан).\n- `dispatch(action)` вычисляет новое состояние, вызывает всех слушателей и возвращает `action`; для action не-объекта или без `type` выбрасывает ошибку.\n- `subscribe(listener)` возвращает функцию отписки.\n- Слушатели уведомляются по снимку: отписка или подписка во время dispatch действует со следующего dispatch.',
            en: 'Implement `createStore(reducer, preloadedState?)` returning `{ getState, dispatch, subscribe }`.\n\n- On creation an internal action is dispatched so that the reducer returns the initial state (when `preloadedState` is not given).\n- `dispatch(action)` computes the new state, calls every listener and returns `action`; for a non-object action or one without `type` it throws.\n- `subscribe(listener)` returns an unsubscribe function.\n- Listeners are notified from a snapshot: subscribing or unsubscribing during a dispatch takes effect from the next dispatch.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `function createStore(reducer: any, preloadedState?: any) {
  let state = preloadedState;
  const listeners: any[] = [];
  return {
    getState: () => state,
    dispatch(action: any) {
      state = reducer(state, action);
      listeners.forEach((listener) => listener());
    },
    subscribe(listener: any) {
      listeners.push(listener);
      return () => listeners.splice(listeners.indexOf(listener), 1);
    },
  };
}
`,
          solution: `function createStore(reducer: any, preloadedState?: any) {
  let state = preloadedState;
  let listeners: Array<() => void> = [];

  function getState() {
    return state;
  }

  function subscribe(listener: () => void) {
    listeners = [...listeners, listener];
    return () => {
      listeners = listeners.filter((l) => l !== listener);
    };
  }

  function dispatch(action: any) {
    if (typeof action !== 'object' || action === null || Array.isArray(action)) {
      throw new Error('Actions must be plain objects');
    }
    if (typeof action.type === 'undefined') throw new Error('Actions must have a type');
    state = reducer(state, action);
    const snapshot = listeners;
    snapshot.forEach((listener) => listener());
    return action;
  }

  dispatch({ type: '@@store/INIT' });
  return { getState, dispatch, subscribe };
}
`,
          tests: `
const counter = (state = { n: 0 }, action) => (action.type === 'inc' ? { n: state.n + 1 } : state);

test('builds the initial state', () => {
  expect(createStore(counter).getState()).toEqual({ n: 0 });
});

test('uses preloaded state', () => {
  expect(createStore(counter, { n: 5 }).getState()).toEqual({ n: 5 });
});

test('dispatch updates state and returns the action', () => {
  const store = createStore(counter);
  const action = { type: 'inc' };
  expect(store.dispatch(action)).toBe(action);
  expect(store.getState()).toEqual({ n: 1 });
});

test('rejects invalid actions', () => {
  const store = createStore(counter);
  expect(() => store.dispatch(() => {})).toThrow();
  expect(() => store.dispatch({ payload: 1 })).toThrow();
});

test('subscribe and unsubscribe', () => {
  const store = createStore(counter);
  const listener = fn();
  const unsubscribe = store.subscribe(listener);
  store.dispatch({ type: 'inc' });
  unsubscribe();
  store.dispatch({ type: 'inc' });
  expect(listener).toHaveBeenCalledTimes(1);
});

test('listeners are notified from a snapshot', () => {
  const store = createStore(counter);
  const second = fn();
  let unsubscribeSecond;
  store.subscribe(() => unsubscribeSecond());
  unsubscribeSecond = store.subscribe(second);
  store.dispatch({ type: 'inc' });
  store.dispatch({ type: 'inc' });
  expect(second).toHaveBeenCalledTimes(1);
});
`,
          hints: [
            {
              ru: 'Заменяйте массив слушателей новым массивом при подписке и отписке, а при dispatch перебирайте ссылку, сохранённую до цикла.',
              en: 'Replace the listener array with a new array on subscribe and unsubscribe, and during dispatch iterate over the reference saved before the loop.',
            },
          ],
        },
      ],
    },
    {
      id: 'reducers-and-combine',
      title: { ru: 'Reducer-ы, неизменяемость и combineReducers', en: 'Reducers, immutability and combineReducers' },
      summary: {
        ru: 'Правила reducer-а, почему мутация ломает обновления, шаблоны неизменяемых изменений и как устроен combineReducers.',
        en: 'Reducer rules, why mutation breaks updates, immutable update patterns and how combineReducers works.',
      },
      sources: [
        { title: 'Redux — Fundamentals: State, Actions and Reducers', url: 'https://redux.js.org/tutorials/fundamentals/part-3-state-actions-reducers' },
        { title: 'Redux — Immutable Update Patterns', url: 'https://redux.js.org/usage/structuring-reducers/immutable-update-patterns' },
        { title: 'Redux API — combineReducers', url: 'https://redux.js.org/api/combinereducers' },
      ],
      quiz: [
        {
          id: 'mutation-effect',
          kind: 'single',
          prompt: {
            ru: 'Reducer делает `state.items.push(item); return state;`. Что произойдёт в приложении на React-Redux?',
            en: 'A reducer does `state.items.push(item); return state;`. What happens in a React-Redux app?',
          },
          options: [
            { id: 'a', text: { ru: 'Компоненты с `useSelector((s) => s.items)` не перерисуются: ссылка не изменилась', en: 'Components with `useSelector((s) => s.items)` do not re-render: the reference did not change' } },
            { id: 'b', text: { ru: 'Store выбросит ошибку в ядре Redux', en: 'The Redux core store throws an error' } },
            { id: 'c', text: { ru: 'Всё будет работать, просто медленнее', en: 'Everything works, just slower' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Изменения определяются сравнением ссылок, а мутация оставляет ссылку прежней — интерфейс показывает устаревшие данные. Ядро Redux мутацию не проверяет; в разработке её ловит middleware неизменяемости из Redux Toolkit.',
            en: 'Changes are detected by comparing references, and a mutation keeps the reference the same — the UI shows stale data. Redux core does not check for mutation; in development the immutability middleware of Redux Toolkit catches it.',
          },
          difficulty: 1,
        },
        {
          id: 'forbidden-in-reducer',
          kind: 'multiple',
          prompt: { ru: 'Что нельзя делать в reducer-е?', en: 'What must a reducer not do?' },
          options: [
            { id: 'a', text: { ru: 'Генерировать id через `Math.random()`', en: 'Generate an id with `Math.random()`' } },
            { id: 'b', text: { ru: 'Вызывать `fetch`', en: 'Call `fetch`' } },
            { id: 'c', text: { ru: 'Вызывать `store.dispatch`', en: 'Call `store.dispatch`' } },
            { id: 'd', text: { ru: 'Строить новый массив через `map` и `filter`', en: 'Build a new array with `map` and `filter`' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Случайность, запросы и dispatch — побочные эффекты, они делают результат непредсказуемым. Новый массив через `map`/`filter` — это и есть неизменяемое обновление. Случайный id генерируют до dispatch, например в prepare-колбэке.',
            en: 'Randomness, requests and dispatch are side effects that make the result unpredictable. A new array via `map`/`filter` is exactly an immutable update. A random id is generated before dispatch, for example in a prepare callback.',
          },
          difficulty: 1,
        },
        {
          id: 'combine-same-root',
          kind: 'single',
          prompt: {
            ru: 'Ни один slice reducer не изменил свою часть. Что вернёт reducer, созданный `combineReducers`?',
            en: 'No slice reducer changed its slice. What does the reducer created by `combineReducers` return?',
          },
          options: [
            { id: 'a', text: { ru: 'Прежний корневой объект', en: 'The previous root object' } },
            { id: 'b', text: { ru: 'Новый объект с теми же полями', en: 'A new object with the same fields' } },
            { id: 'c', text: { ru: '`undefined`', en: '`undefined`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`combineReducers` сравнивает каждый slice с прежним и создаёт новый корень, только если что-то изменилось. Новый объект на каждый action заставил бы всех подписчиков считать, что состояние изменилось.',
            en: '`combineReducers` compares every slice with the previous one and creates a new root only if something changed. A new object on every action would make every subscriber think the state changed.',
          },
          difficulty: 2,
        },
        {
          id: 'nested-update',
          kind: 'single',
          prompt: {
            ru: 'Как неизменяемо поменять `state.user.address.city`?',
            en: 'How do you immutably change `state.user.address.city`?',
          },
          options: [
            { id: 'a', text: '`return { ...state, user: { ...state.user, address: { ...state.user.address, city } } };`' },
            { id: 'b', text: '`return { ...state, user: { address: { city } } };`' },
            { id: 'c', text: '`const next = { ...state }; next.user.address.city = city; return next;`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Копировать нужно каждый уровень на пути к изменению. Второй вариант теряет остальные поля `user` и `address`, третий копирует только корень и мутирует вложенный объект, общий с прежним состоянием.',
            en: 'Every level on the path to the change must be copied. The second option loses the other fields of `user` and `address`; the third copies only the root and mutates a nested object shared with the previous state.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'immutable-todos',
          title: { ru: 'Неизменяемый reducer задач', en: 'Immutable todos reducer' },
          description: {
            ru: 'Напишите `todosReducer(state = [], action)`:\n\n- `todos/added` с `payload: { id, text }` добавляет `{ id, text, done: false }` в конец;\n- `todos/toggled` с `payload: id` инвертирует `done` у задачи;\n- `todos/removed` с `payload: id` удаляет задачу;\n- на неизвестный action возвращает то же состояние.\n\nСостояние не мутируется (тесты его замораживают), а нетронутые задачи сохраняют ссылки.',
            en: 'Write `todosReducer(state = [], action)`:\n\n- `todos/added` with `payload: { id, text }` appends `{ id, text, done: false }`;\n- `todos/toggled` with `payload: id` flips `done` of the todo;\n- `todos/removed` with `payload: id` removes the todo;\n- for an unknown action returns the same state.\n\nThe state is never mutated (the tests freeze it), and untouched todos keep their references.',
          },
          difficulty: 1,
          language: 'typescript',
          starter: `function todosReducer(state: any[] = [], action: any) {
  switch (action.type) {
    case 'todos/added':
      state.push({ ...action.payload, done: false });
      return state;
    case 'todos/toggled': {
      const todo = state.find((t) => t.id === action.payload);
      todo.done = !todo.done;
      return state;
    }
    default:
      return state;
  }
}
`,
          solution: `function todosReducer(state: any[] = [], action: any) {
  switch (action.type) {
    case 'todos/added':
      return [...state, { id: action.payload.id, text: action.payload.text, done: false }];
    case 'todos/toggled':
      return state.map((todo) => (todo.id === action.payload ? { ...todo, done: !todo.done } : todo));
    case 'todos/removed':
      return state.filter((todo) => todo.id !== action.payload);
    default:
      return state;
  }
}
`,
          tests: `
const deepFreeze = (value) => {
  Object.values(value).forEach((v) => typeof v === 'object' && v !== null && deepFreeze(v));
  return Object.freeze(value);
};

const initial = () => deepFreeze([{ id: 1, text: 'a', done: false }, { id: 2, text: 'b', done: false }]);

test('adds a todo without mutating', () => {
  const prev = initial();
  const next = todosReducer(prev, { type: 'todos/added', payload: { id: 3, text: 'c' } });
  expect(next).not.toBe(prev);
  expect(next).toEqual([...prev, { id: 3, text: 'c', done: false }]);
  expect(prev).toHaveLength(2);
});

test('toggles one todo and keeps the others', () => {
  const prev = initial();
  const next = todosReducer(prev, { type: 'todos/toggled', payload: 2 });
  expect(next[1]).toEqual({ id: 2, text: 'b', done: true });
  expect(next[0]).toBe(prev[0]);
  expect(prev[1].done).toBe(false);
});

test('removes a todo', () => {
  expect(todosReducer(initial(), { type: 'todos/removed', payload: 1 })).toEqual([{ id: 2, text: 'b', done: false }]);
});

test('unknown actions return the same state', () => {
  const prev = initial();
  expect(todosReducer(prev, { type: 'other' })).toBe(prev);
  expect(todosReducer(undefined, { type: '@@init' })).toEqual([]);
});
`,
          hints: [
            {
              ru: 'Добавление — spread в новый массив, изменение — `map` с копией одного элемента, удаление — `filter`.',
              en: 'Add with a spread into a new array, update with `map` copying one item, remove with `filter`.',
            },
          ],
        },
        {
          id: 'own-combine-reducers',
          title: { ru: 'Свой combineReducers', en: 'Your own combineReducers' },
          description: {
            ru: 'Реализуйте `combineReducers(reducers)`. Результат вызывает каждый slice reducer с его частью состояния и action, возвращает прежний корневой объект, если ни одна часть не изменилась, и новый — если изменилась хотя бы одна. Если slice reducer вернул `undefined`, выбрасывается ошибка.',
            en: 'Implement `combineReducers(reducers)`. The result calls every slice reducer with its slice of the state and the action, returns the previous root object when no slice changed and a new one when at least one did. If a slice reducer returns `undefined`, it throws.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `function combineReducers(reducers: Record<string, (state: any, action: any) => any>) {
  return (state: any = {}, action: any) => {
    const next: any = {};
    for (const key of Object.keys(reducers)) next[key] = reducers[key](state[key], action);
    return next;
  };
}
`,
          solution: `function combineReducers(reducers: Record<string, (state: any, action: any) => any>) {
  const keys = Object.keys(reducers);
  return (state: any = {}, action: any) => {
    let changed = false;
    const next: any = {};
    for (const key of keys) {
      const previous = state[key];
      const updated = reducers[key](previous, action);
      if (updated === undefined) throw new Error('Reducer "' + key + '" returned undefined');
      next[key] = updated;
      changed = changed || updated !== previous;
    }
    return changed ? next : state;
  };
}
`,
          tests: `
const count = (state = 0, action) => (action.type === 'inc' ? state + 1 : state);
const log = (state = [], action) => (action.type === 'log' ? [...state, action.payload] : state);

test('builds the state shape', () => {
  const root = combineReducers({ count, log });
  expect(root(undefined, { type: '@@init' })).toEqual({ count: 0, log: [] });
});

test('keeps the root when nothing changed', () => {
  const root = combineReducers({ count, log });
  const state = root(undefined, { type: '@@init' });
  expect(root(state, { type: 'unknown' })).toBe(state);
});

test('creates a new root and keeps untouched slices', () => {
  const root = combineReducers({ count, log });
  const state = root(undefined, { type: '@@init' });
  const next = root(state, { type: 'inc' });
  expect(next).not.toBe(state);
  expect(next.count).toBe(1);
  expect(next.log).toBe(state.log);
});

test('throws when a slice returns undefined', () => {
  const broken = (state, action) => (action.type === 'boom' ? undefined : state ?? 0);
  const root = combineReducers({ count, broken });
  const state = root(undefined, { type: '@@init' });
  expect(() => root(state, { type: 'boom' })).toThrow();
});
`,
          hints: [
            {
              ru: 'Сравнивайте каждый новый slice с прежним через `!==` и запоминайте, было ли хоть одно изменение.',
              en: 'Compare every new slice with the previous one using `!==` and remember whether anything changed.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'when-listeners-run',
      kind: 'single',
      prompt: { ru: 'Когда вызываются слушатели store после `dispatch(action)`?', en: 'When are store listeners called after `dispatch(action)`?' },
      options: [
        { id: 'a', text: { ru: 'Синхронно, сразу после того, как корневой reducer вернул новое состояние', en: 'Synchronously, right after the root reducer returned the new state' } },
        { id: 'b', text: { ru: 'Асинхронно, в следующем microtask', en: 'Asynchronously, in the next microtask' } },
        { id: 'c', text: { ru: 'Только если состояние изменилось по ссылке', en: 'Only if the state changed by reference' } },
      ],
      correct: ['a'],
      explanation: {
        ru: '`dispatch` синхронен: reducer, затем все слушатели, затем возврат action. Слушатели вызываются и без изменений состояния — проверять изменения должен подписчик.',
        en: '`dispatch` is synchronous: the reducer, then every listener, then the action is returned. Listeners are called even when nothing changed — the subscriber must check for changes.',
      },
      difficulty: 1,
    },
    {
      id: 'which-refs-change',
      kind: 'multiple',
      prompt: {
        ru: 'Корневой reducer — `combineReducers({ a, b })`. Action обрабатывает только `a`, причём неизменяемо. Что верно для нового состояния?',
        en: 'The root reducer is `combineReducers({ a, b })`. Only `a` handles the action, immutably. What is true about the new state?',
      },
      options: [
        { id: 'a', text: { ru: 'Корневой объект — новый', en: 'The root object is new' } },
        { id: 'b', text: { ru: '`state.a` — новая ссылка', en: '`state.a` is a new reference' } },
        { id: 'c', text: { ru: '`state.b` — новая ссылка', en: '`state.b` is a new reference' } },
        { id: 'd', text: { ru: 'Прежний корневой объект изменён на месте', en: 'The previous root object was changed in place' } },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: 'Изменённый slice получает новую ссылку, поэтому создаётся новый корень; нетронутый `b` сохраняет прежнюю ссылку. Прежний корень никто не мутирует — так сравнение `prev !== next` остаётся надёжным.',
        en: 'The changed slice gets a new reference, so a new root is created; the untouched `b` keeps its reference. Nobody mutates the previous root — that keeps the `prev !== next` comparison reliable.',
      },
      difficulty: 2,
    },
    {
      id: 'random-id-where',
      kind: 'single',
      prompt: {
        ru: 'Новой задаче нужен уникальный id. Где его создать, не нарушая правил Redux?',
        en: 'A new todo needs a unique id. Where do you create it without breaking Redux rules?',
      },
      options: [
        { id: 'a', text: { ru: 'До dispatch — в action creator или prepare-колбэке, и передать в payload', en: 'Before dispatch — in the action creator or a prepare callback — and pass it in the payload' } },
        { id: 'b', text: { ru: 'В reducer-е через `crypto.randomUUID()`', en: 'In the reducer with `crypto.randomUUID()`' } },
        { id: 'c', text: { ru: 'В слушателе store после dispatch', en: 'In a store listener after dispatch' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Reducer должен давать одинаковый результат на одинаковый вход, поэтому случайность выносится в момент создания action. Слушатель после dispatch уже не может повлиять на состояние без нового dispatch.',
        en: 'A reducer must give the same output for the same input, so randomness moves to the moment the action is created. A listener after dispatch cannot affect the state without another dispatch.',
      },
      difficulty: 1,
    },
  ],
  tasks: [
    {
      id: 'undoable',
      title: { ru: 'Reducer высшего порядка: undo/redo', en: 'Higher-order reducer: undo/redo' },
      description: {
        ru: 'Напишите `undoable(reducer)`, возвращающую reducer с состоянием `{ past, present, future }`.\n\n- Начальное `present` — начальное состояние `reducer`, `past` и `future` пусты.\n- `{ type: \'undo\' }` переносит `present` в начало `future` и берёт последнее из `past`; `{ type: \'redo\' }` — обратно. Если отменять или повторять нечего, возвращается то же состояние.\n- Любой другой action передаётся в `reducer(present, action)`; если результат — та же ссылка, возвращается то же состояние, иначе прежний `present` уходит в `past`, а `future` очищается.',
        en: 'Write `undoable(reducer)` returning a reducer with state `{ past, present, future }`.\n\n- The initial `present` is the initial state of `reducer`; `past` and `future` are empty.\n- `{ type: \'undo\' }` moves `present` to the front of `future` and takes the last item of `past`; `{ type: \'redo\' }` does the reverse. With nothing to undo or redo, the same state is returned.\n- Any other action goes to `reducer(present, action)`; if the result is the same reference, the same state is returned, otherwise the old `present` goes to `past` and `future` is cleared.',
      },
      difficulty: 2,
      language: 'typescript',
      starter: `function undoable(reducer: (state: any, action: any) => any) {
  return reducer;
}
`,
      solution: `function undoable(reducer: (state: any, action: any) => any) {
  const initial = { past: [], present: reducer(undefined, { type: '@@undoable/INIT' }), future: [] };
  return (state: any = initial, action: any) => {
    const { past, present, future } = state;
    if (action.type === 'undo') {
      if (past.length === 0) return state;
      return { past: past.slice(0, -1), present: past[past.length - 1], future: [present, ...future] };
    }
    if (action.type === 'redo') {
      if (future.length === 0) return state;
      const [next, ...rest] = future;
      return { past: [...past, present], present: next, future: rest };
    }
    const next = reducer(present, action);
    if (next === present) return state;
    return { past: [...past, present], present: next, future: [] };
  };
}
`,
      tests: `
import { legacy_createStore as makeStore } from 'redux';

const counter = (state = 0, action) => (action.type === 'inc' ? state + 1 : state);

test('undo and redo through a real store', () => {
  const store = makeStore(undoable(counter));
  store.dispatch({ type: 'inc' });
  store.dispatch({ type: 'inc' });
  store.dispatch({ type: 'undo' });
  expect(store.getState()).toEqual({ past: [0], present: 1, future: [2] });
  store.dispatch({ type: 'redo' });
  expect(store.getState()).toEqual({ past: [0, 1], present: 2, future: [] });
});

test('a new action clears the future', () => {
  const store = makeStore(undoable(counter));
  store.dispatch({ type: 'inc' });
  store.dispatch({ type: 'undo' });
  store.dispatch({ type: 'inc' });
  expect(store.getState()).toEqual({ past: [0], present: 1, future: [] });
});

test('no-op actions keep the same state reference', () => {
  const reducer = undoable(counter);
  const state = reducer(undefined, { type: '@@init' });
  expect(reducer(state, { type: 'unknown' })).toBe(state);
  expect(reducer(state, { type: 'undo' })).toBe(state);
  expect(reducer(state, { type: 'redo' })).toBe(state);
});
`,
      hints: [
        {
          ru: 'Начальное состояние получите вызовом `reducer(undefined, { type: ... })`, а «ничего не изменилось» определяйте сравнением ссылок.',
          en: 'Get the initial state by calling `reducer(undefined, { type: ... })`, and detect "nothing changed" by comparing references.',
        },
      ],
    },
  ],
};
