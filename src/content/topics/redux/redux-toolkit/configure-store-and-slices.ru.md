## Зачем Redux Toolkit

Redux Toolkit (RTK) — официальный и рекомендуемый способ писать на Redux. Он убирает шаблонный код: ручные типы actions, action creator-ы, `switch` и неизменяемые spread-копии, — и настраивает store с разумными значениями по умолчанию.

## `configureStore`

```ts
import { configureStore } from '@reduxjs/toolkit';

export const store = configureStore({
  reducer: { todos: todosReducer, filters: filtersReducer }, // уходит в combineReducers
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(logger),
  preloadedState,
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
```

| Что настраивает | Подробности |
|---|---|
| Корневой reducer | объект slice reducer-ов проходит через `combineReducers` |
| Middleware по умолчанию | thunk; в разработке ещё проверка **неизменяемости** (ошибка при мутации состояния) и **сериализуемости** (предупреждение о функциях, Promise, экземплярах классов в состоянии или actions) |
| DevTools | включены по умолчанию (`devTools: false` отключает) |
| Enhancer-ы | `enhancers: (getDefaultEnhancers) => getDefaultEnhancers().concat(x)` в RTK 2 |

Опция `middleware` — колбэк: возвращённый массив заменяет значения по умолчанию, поэтому обычно расширяют `getDefaultMiddleware()` через `.concat()` или `.prepend()`, а не перечисляют middleware вручную.

## `createSlice`

Slice объединяет логику reducer-а и actions одной функциональности:

```ts
import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';

const todosSlice = createSlice({
  name: 'todos',
  initialState: [] as Todo[],
  reducers: {
    todoToggled(state, action: PayloadAction<string>) {
      const todo = state.find((t) => t.id === action.payload);
      if (todo) todo.done = !todo.done;     // Immer: «мутация» создаёт копию
    },
    todoAdded: {
      reducer(state, action: PayloadAction<Todo>) {
        state.push(action.payload);
      },
      prepare(text: string) {               // выполняется до dispatch: здесь можно нечистое
        return { payload: { id: nanoid(), text, done: false } };
      },
    },
  },
  extraReducers: (builder) => {
    builder.addCase(userLoggedOut, () => []);
  },
  selectors: {
    selectOpenCount: (todos) => todos.filter((t) => !t.done).length,
  },
});

export const { todoAdded, todoToggled } = todosSlice.actions; // типы 'todos/todoAdded', 'todos/todoToggled'
export default todosSlice.reducer;
```

- Каждый ключ в `reducers` порождает action creator с типом `` `${name}/${key}` ``.
- **Prepare-колбэк** формирует payload (и может добавить `meta` или `error`); это место для id и меток времени, которые нельзя генерировать в reducer-ах.
- `extraReducers` обрабатывает actions, объявленные **в другом месте**: события других slice-ов, actions жизненного цикла `createAsyncThunk`. Action creator-ы для них не создаются.
- `selectors` получают состояние slice-а; `slice.selectors` оборачивает их так, чтобы они принимали корневое состояние (по `reducerPath`, по умолчанию равному `name`).

## `createAction` и `createReducer`

`createSlice` построен на двух более низкоуровневых функциях, полезных и сами по себе:

```ts
const userLoggedOut = createAction('auth/userLoggedOut');
userLoggedOut.type;                 // 'auth/userLoggedOut'
userLoggedOut.match(action);        // type guard

const counter = createReducer(0, (builder) => {
  builder
    .addCase(increment, (state) => state + 1)
    .addMatcher(isAnyOf(reset, userLoggedOut), () => 0)
    .addDefaultCase((state) => state);
});
```

Методы builder-а вызываются в строгом порядке: все `addCase`, затем `addMatcher`, затем не больше одного `addDefaultCase`. Для одного action может сработать несколько matcher-ов — в порядке добавления. Объектная запись (`createReducer(0, { [type]: fn })`) удалена в RTK 2 в пользу builder-а, у которого лучше вывод типов TypeScript.

## Что спрашивают на собеседовании

- Что настраивает `configureStore` из того, чего нет в `createStore`?
- Почему опция `middleware` принимает колбэк?
- Чем `reducers` отличается от `extraReducers` в `createSlice`?
- Зачем нужен prepare-колбэк?
