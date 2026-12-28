import type { SectionDef } from '../../../types';

export const middlewareAsync: SectionDef = {
  id: 'middleware-async',
  title: { ru: 'Middleware и асинхронная логика', en: 'Middleware and async logic' },
  summary: {
    ru: 'Сигнатура middleware, compose и applyMiddleware, thunk и createAsyncThunk, listener middleware для реактивной логики.',
    en: 'The middleware signature, compose and applyMiddleware, thunk and createAsyncThunk, the listener middleware for reactive logic.',
  },
  articles: [
    {
      id: 'middleware',
      title: { ru: 'Middleware, compose и applyMiddleware', en: 'Middleware, compose and applyMiddleware' },
      summary: {
        ru: 'Три уровня storeApi => next => action, разница между next и dispatch, сборка цепочки и порядок выполнения.',
        en: 'The three levels of storeApi => next => action, next vs dispatch, building the chain and execution order.',
      },
      sources: [
        { title: 'Redux — Fundamentals: Store (middleware)', url: 'https://redux.js.org/tutorials/fundamentals/part-4-store#middleware' },
        { title: 'Redux — Understanding Middleware', url: 'https://redux.js.org/understanding/history-and-design/middleware' },
        { title: 'Redux API — applyMiddleware', url: 'https://redux.js.org/api/applymiddleware' },
        { title: 'Redux API — compose', url: 'https://redux.js.org/api/compose' },
      ],
      quiz: [
        {
          id: 'outer-level',
          kind: 'single',
          prompt: { ru: 'Когда вызывается внешняя функция `storeApi => …` middleware?', en: 'When is the outer `storeApi => …` function of a middleware called?' },
          options: [
            { id: 'a', text: { ru: 'Один раз, при создании store', en: 'Once, when the store is created' } },
            { id: 'b', text: { ru: 'При каждом dispatch', en: 'On every dispatch' } },
            { id: 'c', text: { ru: 'При каждой подписке на store', en: 'On every store subscription' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`applyMiddleware` вызывает фабрики middleware один раз и собирает цепочку. При каждом dispatch выполняется только самая внутренняя функция `action => …`.',
            en: '`applyMiddleware` calls the middleware factories once and builds the chain. On every dispatch only the innermost `action => …` function runs.',
          },
          difficulty: 1,
        },
        {
          id: 'next-vs-dispatch',
          kind: 'single',
          prompt: { ru: 'Чем `next(action)` отличается от `storeApi.dispatch(action)` внутри middleware?', en: 'How does `next(action)` differ from `storeApi.dispatch(action)` inside middleware?' },
          options: [
            { id: 'a', text: { ru: '`next` передаёт action следующему звену, `dispatch` запускает его с начала цепочки', en: '`next` passes the action to the next link, `dispatch` starts it from the beginning of the chain' } },
            { id: 'b', text: { ru: '`next` пропускает reducer-ы, `dispatch` — нет', en: '`next` skips the reducers, `dispatch` does not' } },
            { id: 'c', text: { ru: 'Ничем, это одна и та же функция', en: 'No difference, they are the same function' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`next` ведёт дальше по цепочке и в итоге к reducer-у. `dispatch` снова проходит все middleware, включая текущее, — поэтому безусловный `dispatch` того же action зацикливается.',
            en: '`next` leads further down the chain and eventually to the reducer. `dispatch` goes through every middleware again, the current one included — which is why an unconditional `dispatch` of the same action loops forever.',
          },
          difficulty: 1,
        },
        {
          id: 'onion-order',
          kind: 'single',
          prompt: {
            ru: 'Что выведется при dispatch, если store создан с `applyMiddleware(a, b)`?\n\n```js\nconst a = () => (next) => (action) => { console.log(\'a-in\'); const r = next(action); console.log(\'a-out\'); return r; };\nconst b = () => (next) => (action) => { console.log(\'b-in\'); const r = next(action); console.log(\'b-out\'); return r; };\n```',
            en: 'What is printed on dispatch if the store is created with `applyMiddleware(a, b)`?\n\n```js\nconst a = () => (next) => (action) => { console.log(\'a-in\'); const r = next(action); console.log(\'a-out\'); return r; };\nconst b = () => (next) => (action) => { console.log(\'b-in\'); const r = next(action); console.log(\'b-out\'); return r; };\n```',
          },
          options: [
            { id: 'a', text: '`a-in b-in b-out a-out`' },
            { id: 'b', text: '`a-in a-out b-in b-out`' },
            { id: 'c', text: '`b-in a-in a-out b-out`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Action идёт по middleware в порядке перечисления, а код после `next()` выполняется на обратном пути — как слои луковицы. `b` вызывается изнутри `next` у `a`.',
            en: 'The action goes through middleware in the listed order, and the code after `next()` runs on the way back — like onion layers. `b` is called from inside `a`’s `next`.',
          },
          difficulty: 2,
        },
        {
          id: 'dispatch-during-setup',
          kind: 'single',
          prompt: {
            ru: 'Что произойдёт, если вызвать `storeApi.dispatch(...)` прямо в фабрике `storeApi => …`, до возврата `next => …`?',
            en: 'What happens if you call `storeApi.dispatch(...)` directly in the `storeApi => …` factory, before returning `next => …`?',
          },
          options: [
            { id: 'a', text: { ru: 'Ошибка: dispatch во время сборки middleware запрещён', en: 'An error: dispatching while constructing middleware is not allowed' } },
            { id: 'b', text: { ru: 'Action уйдёт прямо в reducer, минуя middleware', en: 'The action goes straight to the reducer, skipping middleware' } },
            { id: 'c', text: { ru: 'Action встанет в очередь до готовности цепочки', en: 'The action is queued until the chain is ready' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Пока цепочка не собрана, `applyMiddleware` подставляет `dispatch`, который выбрасывает ошибку. После сборки обёртка `storeApi.dispatch` вызывает итоговый `dispatch` всей цепочки.',
            en: 'Until the chain is built, `applyMiddleware` installs a `dispatch` that throws. After that, the `storeApi.dispatch` wrapper calls the final `dispatch` of the whole chain.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'own-apply-middleware',
          title: { ru: 'Свои compose и applyMiddleware', en: 'Your own compose and applyMiddleware' },
          description: {
            ru: 'Реализуйте:\n\n- `compose(...fns)` — композиция справа налево; без аргументов возвращает функцию тождества; последняя функция может принимать несколько аргументов.\n- `applyMiddleware(...middlewares)` — enhancer `createStore => (reducer, preloadedState) => store`. Каждое middleware получает `{ getState, dispatch }`, где `dispatch` всегда запускает всю собранную цепочку; dispatch во время сборки выбрасывает ошибку; результат последнего звена возвращается из `store.dispatch`.',
            en: 'Implement:\n\n- `compose(...fns)` — right-to-left composition; with no arguments returns the identity function; the last function may take several arguments.\n- `applyMiddleware(...middlewares)` — an enhancer `createStore => (reducer, preloadedState) => store`. Every middleware receives `{ getState, dispatch }` where `dispatch` always runs the whole composed chain; dispatching during construction throws; the value returned by the chain is returned from `store.dispatch`.',
          },
          difficulty: 3,
          language: 'typescript',
          starter: `function compose(...fns: Function[]) {
  return fns[0];
}

function applyMiddleware(...middlewares: any[]) {
  return (createStore: any) => createStore;
}
`,
          solution: `function compose(...fns: Function[]) {
  if (fns.length === 0) return (value: any) => value;
  return fns.reduce((a, b) => (...args: any[]) => a(b(...args)));
}

function applyMiddleware(...middlewares: any[]) {
  return (createStore: any) => (reducer: any, preloadedState?: any) => {
    const store = createStore(reducer, preloadedState);
    let dispatch: (...args: any[]) => any = () => {
      throw new Error('Dispatching while constructing your middleware is not allowed');
    };
    const storeApi = { getState: store.getState, dispatch: (...args: any[]) => dispatch(...args) };
    const chain = middlewares.map((middleware) => middleware(storeApi));
    dispatch = compose(...chain)(store.dispatch);
    return { ...store, dispatch };
  };
}
`,
          tests: `
import { legacy_createStore as makeStore } from 'redux';

const reducer = (state = { log: [] }, action) => (action.type.startsWith('@@') ? state : { log: [...state.log, action.type] });

test('compose', () => {
  expect(compose()(5)).toBe(5);
  const add = (a, b) => a + b;
  const double = (x) => x * 2;
  const inc = (x) => x + 1;
  expect(compose(inc, double, add)(1, 2)).toBe(7);
});

test('middleware run in order, like an onion', () => {
  const log = [];
  const make = (name) => () => (next) => (action) => {
    log.push(name + '-in');
    const result = next(action);
    log.push(name + '-out');
    return result;
  };
  const store = applyMiddleware(make('a'), make('b'))(makeStore)(reducer);
  store.dispatch({ type: 'x' });
  expect(log).toEqual(['a-in', 'b-in', 'b-out', 'a-out']);
  expect(store.getState().log).toEqual(['x']);
});

test('storeApi.dispatch re-enters the whole chain', () => {
  const seen = [];
  const spy = () => (next) => (action) => {
    seen.push(action.type);
    return next(action);
  };
  const ponger = (api) => (next) => (action) => {
    const result = next(action);
    if (action.type === 'ping') api.dispatch({ type: 'pong' });
    return result;
  };
  const store = applyMiddleware(spy, ponger)(makeStore)(reducer);
  store.dispatch({ type: 'ping' });
  expect(seen).toEqual(['ping', 'pong']);
  expect(store.getState().log).toEqual(['ping', 'pong']);
});

test('dispatch returns the chain result', () => {
  const answer = () => (next) => (action) => (action.type === 'ask' ? 42 : next(action));
  const store = applyMiddleware(answer)(makeStore)(reducer);
  expect(store.dispatch({ type: 'ask' })).toBe(42);
});

test('dispatching during construction throws', () => {
  const eager = (api) => {
    api.dispatch({ type: 'too-early' });
    return (next) => (action) => next(action);
  };
  expect(() => applyMiddleware(eager)(makeStore)(reducer)).toThrow();
});
`,
          hints: [
            {
              ru: 'В `storeApi` положите обёртку `(...args) => dispatch(...args)`, а саму переменную `dispatch` перезапишите после сборки цепочки.',
              en: 'Put a wrapper `(...args) => dispatch(...args)` into `storeApi` and reassign the `dispatch` variable itself after the chain is composed.',
            },
          ],
        },
      ],
    },
    {
      id: 'thunks-and-async-thunk',
      title: { ru: 'Thunk и createAsyncThunk', en: 'Thunks and createAsyncThunk' },
      summary: {
        ru: 'Устройство middleware thunk, дополнительный аргумент, createAsyncThunk: pending/fulfilled/rejected, rejectWithValue, condition, unwrap.',
        en: 'How the thunk middleware works, the extra argument, createAsyncThunk: pending/fulfilled/rejected, rejectWithValue, condition, unwrap.',
      },
      sources: [
        { title: 'Redux — Writing Logic with Thunks', url: 'https://redux.js.org/usage/writing-logic-thunks' },
        { title: 'Redux Toolkit — createAsyncThunk', url: 'https://redux-toolkit.js.org/api/createAsyncThunk' },
        { title: 'Redux — Essentials: Async Logic and Data Fetching', url: 'https://redux.js.org/tutorials/essentials/part-5-async-logic' },
      ],
      quiz: [
        {
          id: 'thunk-return',
          kind: 'single',
          prompt: {
            ru: 'Что вернёт `store.dispatch(thunk)`, если `thunk = async (dispatch) => { ...; return 7; }`?',
            en: 'What does `store.dispatch(thunk)` return if `thunk = async (dispatch) => { ...; return 7; }`?',
          },
          options: [
            { id: 'a', text: { ru: 'Promise, который разрешится значением `7`', en: 'A Promise that resolves with `7`' } },
            { id: 'b', text: { ru: 'Сам `thunk`', en: 'The `thunk` itself' } },
            { id: 'c', text: '`undefined`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Middleware thunk возвращает результат вызова функции, а async-функция возвращает Promise. Поэтому `await dispatch(thunk)` получает `7`.',
            en: 'The thunk middleware returns the result of calling the function, and an async function returns a Promise. So `await dispatch(thunk)` gets `7`.',
          },
          difficulty: 1,
        },
        {
          id: 'extra-argument',
          kind: 'single',
          prompt: { ru: 'Зачем у middleware thunk дополнительный аргумент (`extraArgument`)?', en: 'What is the thunk middleware extra argument (`extraArgument`) for?' },
          options: [
            { id: 'a', text: { ru: 'Чтобы внедрить зависимости (API-клиент) во все thunk-и и подменять их в тестах', en: 'To inject dependencies (an API client) into every thunk and replace them in tests' } },
            { id: 'b', text: { ru: 'Чтобы передать в thunk предыдущее состояние', en: 'To pass the previous state into a thunk' } },
            { id: 'c', text: { ru: 'Чтобы отменять thunk-и', en: 'To cancel thunks' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Третий аргумент thunk-а — объект, заданный при создании middleware: thunk не импортирует API напрямую, и в тестах его заменяют фейком. Состояние даёт `getState`, а отмену — `signal` в `createAsyncThunk`.',
            en: 'The third thunk argument is an object set when the middleware is created: thunks do not import the API directly, and tests replace it with a fake. State comes from `getState`, cancellation from `signal` in `createAsyncThunk`.',
          },
          difficulty: 1,
        },
        {
          id: 'reject-with-value',
          kind: 'single',
          prompt: {
            ru: 'Payload creator вернул `rejectWithValue(\'not-found\')`. Какие actions будут отправлены?',
            en: 'The payload creator returned `rejectWithValue(\'not-found\')`. Which actions are dispatched?',
          },
          options: [
            { id: 'a', text: { ru: '`pending`, затем `rejected` с `payload: \'not-found\'`', en: '`pending`, then `rejected` with `payload: \'not-found\'`' } },
            { id: 'b', text: { ru: '`pending`, затем `fulfilled` с `payload: \'not-found\'`', en: '`pending`, then `fulfilled` with `payload: \'not-found\'`' } },
            { id: 'c', text: { ru: 'Только `rejected` с `error.message: \'not-found\'`', en: 'Only `rejected` with `error.message: \'not-found\'`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`pending` отправляется всегда перед вызовом payload creator; `rejectWithValue` даёт `rejected`, где значение лежит в `payload`, а `action.error.message` — стандартное «Rejected». Без `rejectWithValue` выброшенная ошибка попала бы в `action.error`.',
            en: '`pending` is always dispatched before the payload creator runs; `rejectWithValue` produces `rejected` with the value in `payload`, while `action.error.message` is the generic "Rejected". Without `rejectWithValue` a thrown error would land in `action.error`.',
          },
          difficulty: 2,
        },
        {
          id: 'condition-false',
          kind: 'single',
          prompt: {
            ru: 'Опция `condition` вернула `false`. Что произойдёт?',
            en: 'The `condition` option returned `false`. What happens?',
          },
          options: [
            { id: 'a', text: { ru: 'Payload creator не вызывается и actions по умолчанию не отправляются', en: 'The payload creator is not called and, by default, no actions are dispatched' } },
            { id: 'b', text: { ru: 'Отправляется `rejected` с ошибкой «condition failed»', en: '`rejected` is dispatched with a "condition failed" error' } },
            { id: 'c', text: { ru: 'Отправляется `pending`, затем ничего', en: '`pending` is dispatched, then nothing' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`condition` проверяется до `pending`: при `false` thunk тихо пропускается. Отправить `rejected` в этом случае можно опцией `dispatchConditionRejection: true`, но по умолчанию её нет.',
            en: '`condition` is checked before `pending`: with `false` the thunk is skipped silently. You can dispatch `rejected` in that case with `dispatchConditionRejection: true`, but it is off by default.',
          },
          difficulty: 2,
        },
        {
          id: 'unwrap',
          kind: 'single',
          prompt: {
            ru: 'Почему `try { await dispatch(fetchUser(id)) } catch {}` не поймает неудачный запрос?',
            en: 'Why does `try { await dispatch(fetchUser(id)) } catch {}` not catch a failed request?',
          },
          options: [
            { id: 'a', text: { ru: 'Promise от `createAsyncThunk` всегда разрешается итоговым action; выбрасывает ошибку только `.unwrap()`', en: 'The `createAsyncThunk` promise always resolves with the final action; only `.unwrap()` throws' } },
            { id: 'b', text: { ru: '`dispatch` синхронный, поэтому `await` не работает', en: '`dispatch` is synchronous, so `await` does nothing' } },
            { id: 'c', text: { ru: 'Ошибки thunk-ов глотает middleware', en: 'The middleware swallows thunk errors' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Неудача — это обычный action `rejected`, и promise разрешается им. `dispatch(...).unwrap()` возвращает payload или выбрасывает ошибку (`payload` от `rejectWithValue` или сериализованную ошибку).',
            en: 'A failure is an ordinary `rejected` action, and the promise resolves with it. `dispatch(...).unwrap()` returns the payload or throws (the `rejectWithValue` payload or the serialized error).',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'own-thunk',
          title: { ru: 'Свой middleware thunk', en: 'Your own thunk middleware' },
          description: {
            ru: 'Напишите `createThunkMiddleware(extraArgument?)`, возвращающую middleware: если отправлена функция, она вызывается с `(dispatch, getState, extraArgument)` и её результат возвращается из `dispatch`; обычные actions передаются дальше.',
            en: 'Write `createThunkMiddleware(extraArgument?)` returning a middleware: when a function is dispatched, it is called with `(dispatch, getState, extraArgument)` and its result is returned from `dispatch`; plain actions are passed on.',
          },
          difficulty: 1,
          language: 'typescript',
          starter: `function createThunkMiddleware(extraArgument?: any) {
  return (storeApi: any) => (next: any) => (action: any) => next(action);
}
`,
          solution: `function createThunkMiddleware(extraArgument?: any) {
  return ({ dispatch, getState }: any) => (next: any) => (action: any) => {
    if (typeof action === 'function') return action(dispatch, getState, extraArgument);
    return next(action);
  };
}
`,
          tests: `
import { legacy_createStore as makeStore, applyMiddleware as apply } from 'redux';

const reducer = (state = 0, action) => (action.type === 'inc' ? state + 1 : state);

test('calls a thunk with dispatch, getState and the extra argument', () => {
  const api = { name: 'api' };
  const store = makeStore(reducer, apply(createThunkMiddleware(api)));
  let received;
  store.dispatch((dispatch, getState, extra) => {
    dispatch({ type: 'inc' });
    received = [getState(), extra];
  });
  expect(received).toEqual([1, api]);
});

test('returns the thunk result', async () => {
  const store = makeStore(reducer, apply(createThunkMiddleware()));
  const result = store.dispatch(async (dispatch) => {
    await sleep(1);
    dispatch({ type: 'inc' });
    return 'done';
  });
  await expect(result).resolves.toBe('done');
  expect(store.getState()).toBe(1);
});

test('nested thunks and plain actions', () => {
  const store = makeStore(reducer, apply(createThunkMiddleware()));
  const inner = (dispatch) => dispatch({ type: 'inc' });
  store.dispatch((dispatch) => {
    dispatch(inner);
    dispatch({ type: 'inc' });
  });
  expect(store.getState()).toBe(2);
});
`,
          hints: [
            {
              ru: 'Проверьте `typeof action === \'function\'`; передавайте `dispatch` из storeApi, чтобы вложенные thunk-и тоже проходили через middleware.',
              en: 'Check `typeof action === \'function\'`; pass the storeApi `dispatch` so nested thunks also go through the middleware.',
            },
          ],
        },
        {
          id: 'fetch-user-thunk',
          title: { ru: 'createAsyncThunk со статусами', en: 'createAsyncThunk with statuses' },
          description: {
            ru: 'Напишите:\n\n- `fetchUser = createAsyncThunk(\'users/fetch\', …)`, который вызывает `extra.api.getUser(id)` (возвращает `{ status, data }`); при `status === 404` — `rejectWithValue(\'not-found\')`; опция `condition` пропускает запрос, если `state.users.status === \'loading\'`.\n- `usersSlice` с состоянием `{ entity: null, status: \'idle\', error: null }`: `pending` → `status: \'loading\'`, `fulfilled` → `\'succeeded\'` и `entity`, `rejected` → `\'failed\'` и `error` (payload из `rejectWithValue` или `action.error.message`).\n- `setupStore(api)` — `configureStore` с `users` и `extraArgument: { api }`.',
            en: 'Write:\n\n- `fetchUser = createAsyncThunk(\'users/fetch\', …)` calling `extra.api.getUser(id)` (returns `{ status, data }`); for `status === 404` — `rejectWithValue(\'not-found\')`; the `condition` option skips the request when `state.users.status === \'loading\'`.\n- `usersSlice` with state `{ entity: null, status: \'idle\', error: null }`: `pending` → `status: \'loading\'`, `fulfilled` → `\'succeeded\'` and `entity`, `rejected` → `\'failed\'` and `error` (the `rejectWithValue` payload or `action.error.message`).\n- `setupStore(api)` — `configureStore` with `users` and `extraArgument: { api }`.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `import { createAsyncThunk, createSlice, configureStore } from '@reduxjs/toolkit';

const fetchUser = createAsyncThunk('users/fetch', async (id: string, { extra }: any) => {
  const response = await extra.api.getUser(id);
  return response.data;
});

const usersSlice = createSlice({
  name: 'users',
  initialState: { entity: null as any, status: 'idle', error: null as any },
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchUser.fulfilled, (state, action) => {
      state.status = 'succeeded';
      state.entity = action.payload;
    });
  },
});

function setupStore(api: any) {
  return configureStore({
    reducer: { users: usersSlice.reducer },
    middleware: (getDefault) => getDefault({ thunk: { extraArgument: { api } } }),
  });
}
`,
          solution: `import { createAsyncThunk, createSlice, configureStore } from '@reduxjs/toolkit';

const fetchUser = createAsyncThunk(
  'users/fetch',
  async (id: string, { extra, rejectWithValue }: any) => {
    const response = await extra.api.getUser(id);
    if (response.status === 404) return rejectWithValue('not-found');
    return response.data;
  },
  {
    condition: (_id, { getState }: any) => getState().users.status !== 'loading',
  },
);

const usersSlice = createSlice({
  name: 'users',
  initialState: { entity: null as any, status: 'idle', error: null as any },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.entity = action.payload;
      })
      .addCase(fetchUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? action.error.message;
      });
  },
});

function setupStore(api: any) {
  return configureStore({
    reducer: { users: usersSlice.reducer },
    middleware: (getDefault) => getDefault({ thunk: { extraArgument: { api } } }),
  });
}
`,
          tests: `
const user = { id: '1', name: 'Ann' };

test('success sets the entity', async () => {
  const store = setupStore({ getUser: async () => ({ status: 200, data: user }) });
  const pending = store.dispatch(fetchUser('1'));
  expect(store.getState().users.status).toBe('loading');
  await pending;
  expect(store.getState().users).toEqual({ entity: user, status: 'succeeded', error: null });
});

test('404 is rejected with a value', async () => {
  const store = setupStore({ getUser: async () => ({ status: 404 }) });
  const action = await store.dispatch(fetchUser('2'));
  expect(action.payload).toBe('not-found');
  expect(store.getState().users).toEqual({ entity: null, status: 'failed', error: 'not-found' });
});

test('a thrown error stores its message', async () => {
  const store = setupStore({ getUser: async () => { throw new Error('network down'); } });
  await store.dispatch(fetchUser('3'));
  expect(store.getState().users.error).toBe('network down');
});

test('condition skips a request while loading', async () => {
  const getUser = fn(async () => ({ status: 200, data: user }));
  const store = setupStore({ getUser });
  await Promise.all([store.dispatch(fetchUser('1')), store.dispatch(fetchUser('1'))]);
  expect(getUser).toHaveBeenCalledTimes(1);
});
`,
          hints: [
            {
              ru: '`condition` передаётся третьим аргументом `createAsyncThunk` и получает `(arg, { getState })`.',
              en: '`condition` goes in the third argument of `createAsyncThunk` and receives `(arg, { getState })`.',
            },
          ],
        },
      ],
    },
    {
      id: 'listener-middleware',
      title: { ru: 'Listener middleware', en: 'Listener middleware' },
      summary: {
        ru: 'Реакция на actions и изменения состояния, API listener-а, debounce через cancelActiveListeners и сравнение с другими инструментами.',
        en: 'Reacting to actions and state changes, the listener API, debounce with cancelActiveListeners and a comparison with other tools.',
      },
      sources: [
        { title: 'Redux Toolkit — createListenerMiddleware', url: 'https://redux-toolkit.js.org/api/createListenerMiddleware' },
        { title: 'Redux — Side Effects Approaches', url: 'https://redux.js.org/usage/side-effects-approaches' },
      ],
      quiz: [
        {
          id: 'effect-timing',
          kind: 'single',
          prompt: { ru: 'Когда выполняется effect listener-а относительно reducer-ов?', en: 'When does a listener effect run relative to the reducers?' },
          options: [
            { id: 'a', text: { ru: 'После того как action обработали reducer-ы: `getState()` уже обновлён', en: 'After the reducers processed the action: `getState()` is already updated' } },
            { id: 'b', text: { ru: 'До reducer-ов, и effect может отменить action', en: 'Before the reducers, and the effect can cancel the action' } },
            { id: 'c', text: { ru: 'Вместо reducer-ов', en: 'Instead of the reducers' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Listener middleware пропускает action дальше и запускает effects после обновления состояния. Состояние до action доступно через `getOriginalState()`. Отменять actions listener не умеет.',
            en: 'The listener middleware passes the action on and runs effects after the state update. The state before the action is available through `getOriginalState()`. Listeners cannot cancel actions.',
          },
          difficulty: 1,
        },
        {
          id: 'debounce-recipe',
          kind: 'single',
          prompt: { ru: 'Как сделать debounce сохранения в listener-е?', en: 'How do you debounce saving in a listener?' },
          options: [
            { id: 'a', text: '`api.cancelActiveListeners(); await api.delay(500); save(api.getState())`' },
            { id: 'b', text: '`setTimeout(() => save(api.getState()), 500)`' },
            { id: 'c', text: '`await api.take(() => true); save(api.getState())`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Новый экземпляр effect отменяет предыдущие, а отменяемый `delay` выбрасывает ошибку в отменённом экземпляре — сохраняет только последний. `setTimeout` не отменяется и сохранит после каждой правки.',
            en: 'A new effect instance cancels the previous ones, and the cancellable `delay` throws in a cancelled instance — only the last one saves. `setTimeout` is not cancelled and saves after every edit.',
          },
          difficulty: 2,
        },
        {
          id: 'match-options',
          kind: 'multiple',
          prompt: { ru: 'Какими опциями `startListening` можно задать, на что реагировать?', en: 'Which `startListening` options define what to react to?' },
          options: [
            { id: 'a', text: '`actionCreator`' },
            { id: 'b', text: '`type`' },
            { id: 'c', text: '`matcher`' },
            { id: 'd', text: '`predicate`' },
            { id: 'e', text: '`selector`' },
          ],
          correct: ['a', 'b', 'c', 'd'],
          explanation: {
            ru: 'Listener сопоставляется по action creator, строке типа, matcher-у RTK или произвольному предикату от action и состояний. Опции `selector` нет — изменение выбранного значения проверяют в `predicate`.',
            en: 'A listener matches by action creator, type string, RTK matcher or an arbitrary predicate over the action and states. There is no `selector` option — a change of a selected value is checked in `predicate`.',
          },
          difficulty: 2,
        },
        {
          id: 'which-tool',
          kind: 'single',
          prompt: {
            ru: 'Нужно отправлять аналитику каждый раз, когда происходит `cart/itemAdded`, не трогая код, который отправляет этот action. Что рекомендует документация Redux?',
            en: 'You need to send analytics every time `cart/itemAdded` happens, without touching the code that dispatches it. What do the Redux docs recommend?',
          },
          options: [
            { id: 'a', text: { ru: 'Listener middleware с `actionCreator: itemAdded`', en: 'The listener middleware with `actionCreator: itemAdded`' } },
            { id: 'b', text: { ru: 'Вызов аналитики в reducer-е корзины', en: 'Calling analytics in the cart reducer' } },
            { id: 'c', text: { ru: 'Thunk, который нужно отправлять вместо `itemAdded`', en: 'A thunk that must be dispatched instead of `itemAdded`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Реакция на action — задача listener-а: он подключается сбоку и не требует менять отправителей. В reducer-е побочные эффекты запрещены, а thunk пришлось бы отправлять во всех местах вместо action.',
            en: 'Reacting to an action is a listener’s job: it attaches from the side and needs no changes in dispatchers. Side effects are forbidden in reducers, and a thunk would have to be dispatched everywhere instead of the action.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'debounced-autosave',
          title: { ru: 'Автосохранение через listener', en: 'Autosave with a listener' },
          description: {
            ru: 'Напишите `draftSlice` с action `draftChanged(text)` (состояние — строка) и `setupAutosave(save, ms)`, которая создаёт store с `draft` и listener middleware: после `draftChanged` черновик сохраняется вызовом `save(text)`, но только если `ms` мс не было новых правок; сохраняется последнее значение из состояния.',
            en: 'Write `draftSlice` with the action `draftChanged(text)` (the state is a string) and `setupAutosave(save, ms)` that creates a store with `draft` and a listener middleware: after `draftChanged` the draft is saved with `save(text)`, but only if there were no new edits for `ms` ms; the latest value from the state is saved.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `import { createSlice, configureStore, createListenerMiddleware } from '@reduxjs/toolkit';

const draftSlice = createSlice({
  name: 'draft',
  initialState: '',
  reducers: { draftChanged: (_state, action) => action.payload },
});

function setupAutosave(save: (text: string) => void, ms: number) {
  const listener = createListenerMiddleware();
  listener.startListening({
    actionCreator: draftSlice.actions.draftChanged,
    effect: async (_action, api: any) => {
      save(api.getState().draft);
    },
  });
  return configureStore({
    reducer: { draft: draftSlice.reducer },
    middleware: (getDefault) => getDefault().prepend(listener.middleware),
  });
}
`,
          solution: `import { createSlice, configureStore, createListenerMiddleware } from '@reduxjs/toolkit';

const draftSlice = createSlice({
  name: 'draft',
  initialState: '',
  reducers: { draftChanged: (_state, action) => action.payload },
});

function setupAutosave(save: (text: string) => void, ms: number) {
  const listener = createListenerMiddleware();
  listener.startListening({
    actionCreator: draftSlice.actions.draftChanged,
    effect: async (_action, api: any) => {
      api.cancelActiveListeners();
      await api.delay(ms);
      save(api.getState().draft);
    },
  });
  return configureStore({
    reducer: { draft: draftSlice.reducer },
    middleware: (getDefault) => getDefault().prepend(listener.middleware),
  });
}
`,
          tests: `
test('saves once with the latest draft after a pause', async () => {
  const save = fn();
  const store = setupAutosave(save, 20);
  const { draftChanged } = draftSlice.actions;
  store.dispatch(draftChanged('a'));
  store.dispatch(draftChanged('ab'));
  store.dispatch(draftChanged('abc'));
  expect(save).toHaveBeenCalledTimes(0);
  await sleep(60);
  expect(save.calls).toEqual([['abc']]);
});

test('every pause triggers a save', async () => {
  const save = fn();
  const store = setupAutosave(save, 20);
  const { draftChanged } = draftSlice.actions;
  store.dispatch(draftChanged('x'));
  await sleep(50);
  store.dispatch(draftChanged('xy'));
  await sleep(50);
  expect(save.calls).toEqual([['x'], ['xy']]);
});
`,
          hints: [
            {
              ru: 'В начале effect вызовите `cancelActiveListeners()`, затем `await api.delay(ms)` — отменённый экземпляр не дойдёт до `save`.',
              en: 'Call `cancelActiveListeners()` at the start of the effect, then `await api.delay(ms)` — a cancelled instance never reaches `save`.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'logger-before-thunk',
      kind: 'single',
      prompt: {
        ru: 'Store создан с `applyMiddleware(logger, thunk)`, логгер пишет каждое полученное значение. Что окажется в логе при `dispatch(loadTodos())`, если thunk отправляет `todos/loaded`?',
        en: 'A store is created with `applyMiddleware(logger, thunk)`, and the logger records every value it receives. What ends up in the log on `dispatch(loadTodos())` if the thunk dispatches `todos/loaded`?',
      },
      options: [
        { id: 'a', text: { ru: 'Сама функция thunk-а и затем `todos/loaded`', en: 'The thunk function itself and then `todos/loaded`' } },
        { id: 'b', text: { ru: 'Только `todos/loaded`', en: 'Only `todos/loaded`' } },
        { id: 'c', text: { ru: 'Только функция thunk-а', en: 'Only the thunk function' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Логгер стоит первым и видит всё, включая функцию, до того как её перехватит thunk. Action, отправленный из thunk через `dispatch`, снова проходит всю цепочку и тоже попадает в лог. С `applyMiddleware(thunk, logger)` в логе был бы только `todos/loaded`.',
        en: 'The logger comes first and sees everything, the function included, before thunk intercepts it. The action dispatched from the thunk via `dispatch` goes through the whole chain again and is logged too. With `applyMiddleware(thunk, logger)` only `todos/loaded` would be logged.',
      },
      difficulty: 2,
    },
    {
      id: 'thunk-vs-listener',
      kind: 'single',
      prompt: {
        ru: 'Чем принципиально отличается момент запуска thunk-а и effect listener-а?',
        en: 'What is the fundamental difference in when a thunk and a listener effect start?',
      },
      options: [
        { id: 'a', text: { ru: 'Thunk запускается, когда его отправили; listener — когда произошёл подходящий action или изменение состояния', en: 'A thunk starts when it is dispatched; a listener starts when a matching action or state change happens' } },
        { id: 'b', text: { ru: 'Thunk выполняется до reducer-ов, listener — вместо них', en: 'A thunk runs before the reducers, a listener instead of them' } },
        { id: 'c', text: { ru: 'Thunk-и синхронны, listener-ы асинхронны', en: 'Thunks are synchronous, listeners asynchronous' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Thunk — императивный вызов: код явно отправляет функцию. Listener — реакция: логика подписана на actions и запускается сама. Оба могут быть асинхронными и ни один не заменяет reducer-ы.',
        en: 'A thunk is an imperative call: code explicitly dispatches a function. A listener is a reaction: logic subscribed to actions starts on its own. Both can be async and neither replaces reducers.',
      },
      difficulty: 1,
    },
    {
      id: 'dispatch-from-effect',
      kind: 'single',
      prompt: {
        ru: 'Effect listener-а вызывает `api.dispatch(fetchUser(id))`. Пройдёт ли этот thunk через middleware thunk?',
        en: 'A listener effect calls `api.dispatch(fetchUser(id))`. Does this thunk go through the thunk middleware?',
      },
      options: [
        { id: 'a', text: { ru: 'Да: `dispatch` в API middleware всегда запускает всю цепочку', en: 'Yes: `dispatch` in a middleware API always runs the whole chain' } },
        { id: 'b', text: { ru: 'Нет: из listener-а можно отправлять только обычные actions', en: 'No: a listener can dispatch only plain actions' } },
        { id: 'c', text: { ru: 'Только если listener middleware стоит после thunk', en: 'Only if the listener middleware comes after thunk' } },
      ],
      correct: ['a'],
      explanation: {
        ru: '`dispatch`, который получают middleware и их API, — обёртка над итоговым dispatch store. Порядок в цепочке не важен: новый dispatch начинается с первого middleware.',
        en: 'The `dispatch` that middleware and their APIs receive wraps the store’s final dispatch. Order in the chain does not matter: a new dispatch starts from the first middleware.',
      },
      difficulty: 2,
    },
  ],
};
