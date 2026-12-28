## The thunk middleware

A **thunk** is a function dispatched instead of an action. The thunk middleware calls it with `dispatch` and `getState`, so the function can run async logic and dispatch real actions when it is done. The whole middleware fits in a few lines:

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

Whatever the thunk returns becomes the result of `dispatch`, so `await dispatch(loadTodos())` works when the thunk returns a Promise. The **extra argument** is a dependency-injection slot: pass an API client once, and every thunk receives it — easy to replace with a fake in tests. `configureStore` adds the thunk middleware by default; set the argument with `getDefaultMiddleware({ thunk: { extraArgument: { api } } })`.

```ts
const loadTodos = () => async (dispatch, getState, { api }) => {
  if (getState().todos.status === 'loading') return;
  dispatch({ type: 'todos/loading' });
  const todos = await api.fetchTodos();
  dispatch({ type: 'todos/loaded', payload: todos });
};
```

## `createAsyncThunk`

Writing "pending / fulfilled / rejected" by hand for every request is boilerplate. `createAsyncThunk(type, payloadCreator, options)` generates it:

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

| Piece | What it does |
|---|---|
| `fetchUser.pending/fulfilled/rejected` | action creators with types `users/fetch/pending` etc.; `meta` holds `arg` and `requestId` |
| `thunkAPI` | `{ dispatch, getState, extra, requestId, signal, rejectWithValue, fulfillWithValue }` |
| `rejectWithValue(value)` | rejects with a custom `payload` instead of a serialized error |
| `condition(arg, { getState })` | return `false` to skip the request (no actions are dispatched) |
| `signal` / `promise.abort()` | cancellation: `dispatch(thunk(arg))` returns a promise with `abort()`; the signal can be passed to `fetch` |
| `.unwrap()` | turns the result into a Promise that resolves with the payload or throws |

A thrown error is converted with `miniSerializeError` into `action.error` (`{ name, message, stack, code }`), because actions must stay serializable. The dispatched result always resolves — even on failure — with the final action; use `unwrap()` when the caller needs try/catch.

## When thunks fit

Thunks are the default for simple async logic: a request, a few dispatches, access to state. For reactive workflows — "do X when action Y happens", debouncing, cancelling on another action — the listener middleware or redux-observable expresses them better, and for server cache RTK Query removes the hand-written thunks altogether.

## Interview questions

- Write the thunk middleware. What does `dispatch` return when you dispatch a thunk?
- What is the extra argument for?
- Which actions does `createAsyncThunk` dispatch, and what do `rejectWithValue` and `condition` change?
- Why does a rejected `createAsyncThunk` promise not throw unless you call `unwrap()`?
