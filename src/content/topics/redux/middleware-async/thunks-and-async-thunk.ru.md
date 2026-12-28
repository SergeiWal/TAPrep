## Middleware thunk

**Thunk** — функция, которую отправляют вместо action. Middleware thunk вызывает её с `dispatch` и `getState`, поэтому функция может выполнить асинхронную логику и по готовности отправить настоящие actions. Весь middleware умещается в несколько строк:

```ts
function createThunkMiddleware(extraArgument) {
  return ({ dispatch, getState }) => (next) => (action) => {
    if (typeof action === 'function') {
      return action(dispatch, getState, extraArgument);
    }
    return next(action);
  };
}
export const thunk = createThunkMiddleware();
export const withExtraArgument = createThunkMiddleware;
```

То, что вернул thunk, становится результатом `dispatch`, поэтому `await dispatch(loadTodos())` работает, если thunk возвращает Promise. **Дополнительный аргумент** (extra argument) — место для внедрения зависимостей: API-клиент передают один раз, и его получает каждый thunk, а в тестах его легко подменить. `configureStore` добавляет middleware thunk по умолчанию; аргумент задают через `getDefaultMiddleware({ thunk: { extraArgument: { api } } })`.

```ts
const loadTodos = () => async (dispatch, getState, { api }) => {
  if (getState().todos.status === 'loading') return;
  dispatch({ type: 'todos/loading' });
  const todos = await api.fetchTodos();
  dispatch({ type: 'todos/loaded', payload: todos });
};
```

## `createAsyncThunk`

Писать «pending / fulfilled / rejected» вручную для каждого запроса — шаблонный код. `createAsyncThunk(type, payloadCreator, options)` генерирует его:

```ts
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

export const fetchUser = createAsyncThunk('users/fetch', async (id: string, { extra, rejectWithValue }) => {
  const response = await extra.api.getUser(id);
  if (response.status === 404) return rejectWithValue('not-found');
  return response.data;
});

const usersSlice = createSlice({
  name: 'users',
  initialState: { entity: null, status: 'idle', error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUser.pending, (state) => { state.status = 'loading'; })
      .addCase(fetchUser.fulfilled, (state, action) => { state.status = 'idle'; state.entity = action.payload; })
      .addCase(fetchUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? action.error.message;
      });
  },
});
```

| Элемент | Что делает |
|---|---|
| `fetchUser.pending/fulfilled/rejected` | action creator-ы с типами `users/fetch/pending` и т. д.; в `meta` лежат `arg` и `requestId` |
| `thunkAPI` | `{ dispatch, getState, extra, requestId, signal, rejectWithValue, fulfillWithValue }` |
| `rejectWithValue(value)` | отклоняет с собственным `payload` вместо сериализованной ошибки |
| `condition(arg, { getState })` | верните `false`, чтобы пропустить запрос (actions не отправляются) |
| `signal` / `promise.abort()` | отмена: `dispatch(thunk(arg))` возвращает promise с `abort()`; сигнал можно передать в `fetch` |
| `.unwrap()` | превращает результат в Promise, который разрешается payload-ом или выбрасывает ошибку |

Выброшенная ошибка преобразуется через `miniSerializeError` в `action.error` (`{ name, message, stack, code }`), потому что actions должны оставаться сериализуемыми. Результат dispatch всегда разрешается — даже при неудаче — итоговым action; `unwrap()` нужен, когда вызывающему коду нужен try/catch.

## Когда подходят thunk-и

Thunk — вариант по умолчанию для простой асинхронной логики: запрос, несколько dispatch, доступ к состоянию. Реактивные сценарии — «сделать X, когда произошёл action Y», debounce, отмена по другому action — лучше выражаются через listener middleware или redux-observable, а для серверного кеша RTK Query вообще избавляет от ручных thunk-ов.

## Что спрашивают на собеседовании

- Напишите middleware thunk. Что возвращает `dispatch`, если отправить thunk?
- Зачем нужен дополнительный аргумент?
- Какие actions отправляет `createAsyncThunk` и что меняют `rejectWithValue` и `condition`?
- Почему отклонённый promise от `createAsyncThunk` не выбрасывает ошибку без `unwrap()`?
