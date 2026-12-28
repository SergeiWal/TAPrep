import type { SectionDef } from '../../../types';

export const reduxToolkit: SectionDef = {
  id: 'redux-toolkit',
  title: { ru: 'Redux Toolkit', en: 'Redux Toolkit' },
  summary: {
    ru: 'configureStore и его значения по умолчанию, createSlice, createAction/createReducer и builder, правила Immer, нормализация и createEntityAdapter.',
    en: 'configureStore and its defaults, createSlice, createAction/createReducer and the builder, Immer rules, normalisation and createEntityAdapter.',
  },
  articles: [
    {
      id: 'configure-store-and-slices',
      title: { ru: 'configureStore, createSlice и builder', en: 'configureStore, createSlice and the builder' },
      summary: {
        ru: 'Что настраивает configureStore, как createSlice порождает actions, prepare-колбэки, extraReducers и matcher-ы.',
        en: 'What configureStore sets up, how createSlice generates actions, prepare callbacks, extraReducers and matchers.',
      },
      sources: [
        { title: 'Redux Toolkit — configureStore', url: 'https://redux-toolkit.js.org/api/configureStore' },
        { title: 'Redux Toolkit — createSlice', url: 'https://redux-toolkit.js.org/api/createSlice' },
        { title: 'Redux Toolkit — createReducer', url: 'https://redux-toolkit.js.org/api/createReducer' },
        { title: 'Redux Toolkit — Matching utilities', url: 'https://redux-toolkit.js.org/api/matching-utilities' },
      ],
      quiz: [
        {
          id: 'configure-defaults',
          kind: 'multiple',
          prompt: { ru: 'Что `configureStore` добавляет по умолчанию?', en: 'What does `configureStore` add by default?' },
          options: [
            { id: 'a', text: { ru: 'Middleware thunk', en: 'The thunk middleware' } },
            { id: 'b', text: { ru: 'Проверку мутаций состояния в режиме разработки', en: 'A state mutation check in development' } },
            { id: 'c', text: { ru: 'Проверку несериализуемых значений в режиме разработки', en: 'A non-serializable value check in development' } },
            { id: 'd', text: { ru: 'Логгер, печатающий каждый action', en: 'A logger that prints every action' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: '`getDefaultMiddleware` даёт thunk и две проверки, работающие только в разработке. Логгера в наборе нет — его добавляют сами через `.concat(logger)`.',
            en: '`getDefaultMiddleware` gives thunk and two development-only checks. There is no logger in the set — you add one yourself with `.concat(logger)`.',
          },
          difficulty: 1,
        },
        {
          id: 'middleware-array',
          kind: 'single',
          prompt: {
            ru: 'Что будет с thunk-ами в store, созданном с `middleware: () => [logger]`?',
            en: 'What happens to thunks in a store created with `middleware: () => [logger]`?',
          },
          options: [
            { id: 'a', text: { ru: 'Они перестанут работать: массив заменил middleware по умолчанию', en: 'They stop working: the array replaced the default middleware' } },
            { id: 'b', text: { ru: 'Ничего: thunk встроен в store', en: 'Nothing: thunk is built into the store' } },
            { id: 'c', text: { ru: 'Логгер добавится к thunk автоматически', en: 'The logger is added to thunk automatically' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Возвращённый массив — это полный список middleware. Чтобы сохранить значения по умолчанию, пишут `(getDefault) => getDefault().concat(logger)`.',
            en: 'The returned array is the complete middleware list. To keep the defaults, write `(getDefault) => getDefault().concat(logger)`.',
          },
          difficulty: 2,
        },
        {
          id: 'reducers-vs-extra',
          kind: 'single',
          prompt: { ru: 'Чем `reducers` отличается от `extraReducers` в `createSlice`?', en: 'How do `reducers` and `extraReducers` differ in `createSlice`?' },
          options: [
            { id: 'a', text: { ru: '`reducers` порождают action creator-ы slice-а, `extraReducers` обрабатывают actions, объявленные в другом месте', en: '`reducers` generate the slice action creators, `extraReducers` handle actions defined elsewhere' } },
            { id: 'b', text: { ru: '`extraReducers` выполняются асинхронно', en: '`extraReducers` run asynchronously' } },
            { id: 'c', text: { ru: '`extraReducers` не используют Immer', en: '`extraReducers` do not use Immer' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Для каждого ключа `reducers` создаётся action creator `name/key`. `extraReducers` реагируют на чужие actions — события других slice-ов и жизненный цикл `createAsyncThunk` — и тоже работают через Immer, синхронно.',
            en: 'Each `reducers` key gets an action creator `name/key`. `extraReducers` react to foreign actions — other slices’ events and the `createAsyncThunk` lifecycle — and also run through Immer, synchronously.',
          },
          difficulty: 1,
        },
        {
          id: 'generated-type',
          kind: 'single',
          prompt: {
            ru: 'Какой `type` у action, созданного `todosSlice.actions.todoAdded(...)`, если `name: \'todos\'`?',
            en: 'What is the `type` of an action created by `todosSlice.actions.todoAdded(...)` when `name: \'todos\'`?',
          },
          options: [
            { id: 'a', text: "`'todos/todoAdded'`" },
            { id: 'b', text: "`'TODO_ADDED'`" },
            { id: 'c', text: "`'todoAdded'`" },
          ],
          correct: ['a'],
          explanation: {
            ru: '`createSlice` склеивает имя slice-а и ключ reducer-а через `/`. Такой формат совпадает с рекомендацией `domain/eventName` из руководства по стилю.',
            en: '`createSlice` joins the slice name and the reducer key with `/`. The format matches the `domain/eventName` recommendation of the style guide.',
          },
          difficulty: 1,
        },
        {
          id: 'builder-order',
          kind: 'single',
          prompt: {
            ru: 'Что произойдёт, если в builder вызвать `addMatcher(...)`, а после него `addCase(...)`?',
            en: 'What happens if you call `addMatcher(...)` and then `addCase(...)` on a builder?',
          },
          options: [
            { id: 'a', text: { ru: 'Ошибка: `addCase` должен идти раньше всех `addMatcher`', en: 'An error: `addCase` must come before every `addMatcher`' } },
            { id: 'b', text: { ru: 'Ничего: порядок не важен', en: 'Nothing: order does not matter' } },
            { id: 'c', text: { ru: '`addCase` будет проигнорирован', en: '`addCase` is ignored' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Builder требует порядок `addCase` → `addMatcher` → `addDefaultCase` и выбрасывает ошибку при нарушении. Так точные совпадения всегда объявлены до общих правил.',
            en: 'The builder requires the order `addCase` → `addMatcher` → `addDefaultCase` and throws when it is broken. That keeps exact matches declared before general rules.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'cart-slice',
          title: { ru: 'Slice корзины', en: 'Cart slice' },
          description: {
            ru: 'Напишите `cartSlice = createSlice({ name: \'cart\', … })` с состоянием `{ items: [] }`, где элемент — `{ productId, qty }`.\n\n- `itemAdded(productId, qty = 1)` — prepare-колбэк формирует `payload: { productId, qty }`; если товар уже есть, `qty` складывается.\n- `quantityChanged({ productId, qty })` — задаёт количество; при `qty <= 0` товар удаляется.\n- `itemRemoved(productId)` — удаляет товар.\n- `cleared()` — очищает корзину.',
            en: 'Write `cartSlice = createSlice({ name: \'cart\', … })` with state `{ items: [] }`, where an item is `{ productId, qty }`.\n\n- `itemAdded(productId, qty = 1)` — a prepare callback builds `payload: { productId, qty }`; if the product is already there, `qty` is added.\n- `quantityChanged({ productId, qty })` — sets the quantity; with `qty <= 0` the product is removed.\n- `itemRemoved(productId)` — removes the product.\n- `cleared()` — empties the cart.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `import { createSlice } from '@reduxjs/toolkit';

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [] as { productId: string; qty: number }[] },
  reducers: {
    itemAdded(state, action) {
      state.items.push({ productId: action.payload, qty: 1 });
    },
  },
});
`,
          solution: `import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [] as { productId: string; qty: number }[] },
  reducers: {
    itemAdded: {
      reducer(state, action: PayloadAction<{ productId: string; qty: number }>) {
        const existing = state.items.find((item) => item.productId === action.payload.productId);
        if (existing) existing.qty += action.payload.qty;
        else state.items.push(action.payload);
      },
      prepare(productId: string, qty = 1) {
        return { payload: { productId, qty } };
      },
    },
    quantityChanged(state, action: PayloadAction<{ productId: string; qty: number }>) {
      const { productId, qty } = action.payload;
      if (qty <= 0) {
        state.items = state.items.filter((item) => item.productId !== productId);
        return;
      }
      const item = state.items.find((i) => i.productId === productId);
      if (item) item.qty = qty;
    },
    itemRemoved(state, action: PayloadAction<string>) {
      state.items = state.items.filter((item) => item.productId !== action.payload);
    },
    cleared(state) {
      state.items = [];
    },
  },
});
`,
          tests: `
import { configureStore } from '@reduxjs/toolkit';

const setup = () => configureStore({ reducer: { cart: cartSlice.reducer } });

test('action creators and types', () => {
  const { itemAdded, cleared } = cartSlice.actions;
  expect(itemAdded('p1')).toEqual({ type: 'cart/itemAdded', payload: { productId: 'p1', qty: 1 } });
  expect(itemAdded('p2', 3).payload).toEqual({ productId: 'p2', qty: 3 });
  expect(cleared().type).toBe('cart/cleared');
});

test('adding the same product sums quantities', () => {
  const store = setup();
  const { itemAdded } = cartSlice.actions;
  store.dispatch(itemAdded('p1'));
  store.dispatch(itemAdded('p1', 2));
  store.dispatch(itemAdded('p2'));
  expect(store.getState().cart.items).toEqual([{ productId: 'p1', qty: 3 }, { productId: 'p2', qty: 1 }]);
});

test('quantityChanged, itemRemoved and cleared', () => {
  const store = setup();
  const { itemAdded, quantityChanged, itemRemoved, cleared } = cartSlice.actions;
  store.dispatch(itemAdded('p1'));
  store.dispatch(itemAdded('p2'));
  store.dispatch(itemAdded('p3'));
  store.dispatch(quantityChanged({ productId: 'p1', qty: 5 }));
  store.dispatch(quantityChanged({ productId: 'p2', qty: 0 }));
  store.dispatch(itemRemoved('p3'));
  expect(store.getState().cart.items).toEqual([{ productId: 'p1', qty: 5 }]);
  store.dispatch(cleared());
  expect(store.getState().cart.items).toEqual([]);
});
`,
          hints: [
            {
              ru: 'Ключ reducer-а может быть объектом `{ reducer, prepare }`; `prepare(productId, qty = 1)` возвращает `{ payload }`.',
              en: 'A reducer key can be an object `{ reducer, prepare }`; `prepare(productId, qty = 1)` returns `{ payload }`.',
            },
          ],
        },
      ],
    },
    {
      id: 'immer-rules',
      title: { ru: 'Immer и его правила', en: 'Immer and its rules' },
      summary: {
        ru: 'Draft и копирование при записи, мутировать или возвращать, ловушки со стрелками и переприсваиванием, current и original.',
        en: 'Drafts and copy-on-write, mutate or return, the arrow and reassignment traps, current and original.',
      },
      sources: [
        { title: 'Redux Toolkit — Writing Reducers with Immer', url: 'https://redux-toolkit.js.org/usage/immer-reducers' },
        { title: 'Immer — Pitfalls', url: 'https://immerjs.github.io/immer/pitfalls' },
        { title: 'Immer — Returning new data from producers', url: 'https://immerjs.github.io/immer/return' },
      ],
      quiz: [
        {
          id: 'arrow-shorthand',
          kind: 'single',
          prompt: {
            ru: 'Почему case reducer `valueSet: (state) => state.value = 5` выбрасывает ошибку?',
            en: 'Why does the case reducer `valueSet: (state) => state.value = 5` throw?',
          },
          options: [
            { id: 'a', text: { ru: 'Стрелка возвращает `5` и при этом мутирует draft — Immer запрещает и то, и другое сразу', en: 'The arrow returns `5` while also mutating the draft — Immer forbids doing both' } },
            { id: 'b', text: { ru: 'Draft заморожен, присваивать ему нельзя', en: 'The draft is frozen and cannot be assigned' } },
            { id: 'c', text: { ru: 'Case reducer обязан что-то возвращать', en: 'A case reducer must return something' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Сокращённая стрелка возвращает результат присваивания. Immer видит и изменённый draft, и возвращённое значение и выбрасывает ошибку. Фигурные скобки `{ state.value = 5; }` возвращают `undefined`, и всё работает. Draft не заморожен — заморожен итоговый результат.',
            en: 'An arrow shorthand returns the assignment result. Immer sees both a modified draft and a returned value and throws. Braces `{ state.value = 5; }` return `undefined` and everything works. The draft is not frozen — the produced result is.',
          },
          difficulty: 2,
        },
        {
          id: 'reset-slice',
          kind: 'single',
          prompt: { ru: 'Как правильно сбросить slice к начальному состоянию?', en: 'How do you correctly reset a slice to its initial state?' },
          options: [
            { id: 'a', text: '`reset: () => initialState`' },
            { id: 'b', text: '`reset: (state) => { state = initialState; }`' },
            { id: 'c', text: '`reset: (state) => { Object.assign(initialState, state); }`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Возврат нового значения заменяет состояние. Переприсваивание параметра меняет только локальную переменную — draft остаётся прежним. Третий вариант мутирует сам `initialState`.',
            en: 'Returning a new value replaces the state. Reassigning the parameter changes only a local variable — the draft stays the same. The third option mutates `initialState` itself.',
          },
          difficulty: 1,
        },
        {
          id: 'log-draft',
          kind: 'single',
          prompt: { ru: 'Как вывести в лог текущее значение draft-а внутри reducer-а?', en: 'How do you log the current value of a draft inside a reducer?' },
          options: [
            { id: 'a', text: '`console.log(current(state))`' },
            { id: 'b', text: '`console.log(state)`' },
            { id: 'c', text: '`console.log(JSON.parse(state))`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`current` из `@reduxjs/toolkit` делает обычный снимок draft-а со всеми изменениями на этот момент. Сам `state` — Proxy, и в логе он выглядит непонятно; `original` дал бы значение до изменений.',
            en: '`current` from `@reduxjs/toolkit` takes a plain snapshot of the draft with all changes so far. `state` itself is a Proxy and logs unhelpfully; `original` would give the value before the changes.',
          },
          difficulty: 1,
        },
        {
          id: 'mutation-outside',
          kind: 'single',
          prompt: {
            ru: 'Компонент делает `const items = useSelector(selectItems); items.sort();`. Что произойдёт в режиме разработки с `configureStore`?',
            en: 'A component does `const items = useSelector(selectItems); items.sort();`. What happens in development with `configureStore`?',
          },
          options: [
            { id: 'a', text: { ru: 'Ошибка: массив состояния заморожен или мутацию поймает проверка неизменяемости', en: 'An error: the state array is frozen or the immutability check catches the mutation' } },
            { id: 'b', text: { ru: 'Immer создаст копию, и всё сработает', en: 'Immer makes a copy and it works' } },
            { id: 'c', text: { ru: 'Массив отсортируется, и все подписчики увидят новый порядок', en: 'The array is sorted and every subscriber sees the new order' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Immer работает только внутри `createSlice`/`createReducer`. Вне их состояние — обычные объекты, которые Immer заморозил, поэтому `sort` на месте падает. Сортируют копию: `[...items].sort()` или в мемоизированном селекторе.',
            en: 'Immer works only inside `createSlice`/`createReducer`. Outside them the state is plain objects that Immer froze, so an in-place `sort` fails. Sort a copy: `[...items].sort()` or in a memoised selector.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'fix-immer-pitfalls',
          title: { ru: 'Исправьте ошибки Immer', en: 'Fix the Immer pitfalls' },
          description: {
            ru: 'В `settingsSlice` три классические ошибки Immer. Исправьте reducer-ы так, чтобы:\n\n- `themeToggled()` переключал `theme` между `\'light\'` и `\'dark\'`;\n- `tagAdded(tag)` добавлял тег в конец `tags`;\n- `reset()` возвращал начальное состояние `{ theme: \'light\', tags: [] }`.',
            en: '`settingsSlice` contains three classic Immer mistakes. Fix the reducers so that:\n\n- `themeToggled()` switches `theme` between `\'light\'` and `\'dark\'`;\n- `tagAdded(tag)` appends the tag to `tags`;\n- `reset()` returns the initial state `{ theme: \'light\', tags: [] }`.',
          },
          difficulty: 1,
          language: 'typescript',
          starter: `import { createSlice } from '@reduxjs/toolkit';

const initialState = { theme: 'light', tags: [] as string[] };

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    themeToggled: (state) => (state.theme = state.theme === 'light' ? 'dark' : 'light'),
    tagAdded: (state, action) => {
      state.tags.push(action.payload);
      return state.tags;
    },
    reset: (state) => {
      state = initialState;
    },
  },
});
`,
          solution: `import { createSlice } from '@reduxjs/toolkit';

const initialState = { theme: 'light', tags: [] as string[] };

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    themeToggled: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
    },
    tagAdded: (state, action) => {
      state.tags.push(action.payload);
    },
    reset: () => initialState,
  },
});
`,
          tests: `
const { themeToggled, tagAdded, reset } = settingsSlice.actions;
const reducer = settingsSlice.reducer;

test('themeToggled switches the theme', () => {
  const once = reducer(undefined, themeToggled());
  expect(once.theme).toBe('dark');
  expect(reducer(once, themeToggled()).theme).toBe('light');
});

test('tagAdded appends a tag and keeps the state shape', () => {
  const state = reducer(reducer(undefined, tagAdded('a')), tagAdded('b'));
  expect(state).toEqual({ theme: 'light', tags: ['a', 'b'] });
});

test('reset returns the initial state', () => {
  const changed = reducer(reducer(undefined, tagAdded('a')), themeToggled());
  expect(reducer(changed, reset())).toEqual({ theme: 'light', tags: [] });
});
`,
          hints: [
            {
              ru: 'Оберните тело стрелки в фигурные скобки, не возвращайте значение после мутации и замените переприсваивание на `return`.',
              en: 'Wrap the arrow body in braces, do not return a value after mutating, and replace the reassignment with `return`.',
            },
          ],
        },
      ],
    },
    {
      id: 'entity-adapter',
      title: { ru: 'Нормализация и createEntityAdapter', en: 'Normalisation and createEntityAdapter' },
      summary: {
        ru: 'Форма ids + entities, методы CRUD адаптера, сортировка, селекторы и связи между сущностями.',
        en: 'The ids + entities shape, the adapter CRUD methods, sorting, selectors and relations between entities.',
      },
      sources: [
        { title: 'Redux — Normalizing State Shape', url: 'https://redux.js.org/usage/structuring-reducers/normalizing-state-shape' },
        { title: 'Redux Toolkit — createEntityAdapter', url: 'https://redux-toolkit.js.org/api/createEntityAdapter' },
        { title: 'Redux — Essentials: Performance and Normalizing Data', url: 'https://redux.js.org/tutorials/essentials/part-6-performance-normalization' },
      ],
      quiz: [
        {
          id: 'why-normalize',
          kind: 'multiple',
          prompt: { ru: 'Что даёт нормализованное состояние?', en: 'What does normalised state give you?' },
          options: [
            { id: 'a', text: { ru: 'Каждая сущность хранится один раз', en: 'Every entity is stored once' } },
            { id: 'b', text: { ru: 'Поиск сущности по id за O(1)', en: 'O(1) lookup of an entity by id' } },
            { id: 'c', text: { ru: 'Обновление сущности не требует копировать массив', en: 'Updating an entity does not require copying an array' } },
            { id: 'd', text: { ru: 'Состояние больше не нужно обновлять неизменяемо', en: 'State no longer needs immutable updates' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Словарь `entities` убирает дубликаты и поиск по массиву, а изменение одной сущности копирует только её и словарь. Правило неизменяемости при этом остаётся.',
            en: 'The `entities` dictionary removes duplicates and array scans, and changing one entity copies only it and the dictionary. The immutability rule still applies.',
          },
          difficulty: 1,
        },
        {
          id: 'add-vs-upsert',
          kind: 'single',
          prompt: {
            ru: 'В состоянии уже есть `{ id: 1, title: \'A\', likes: 3 }`. Что сделает `addOne(state, { id: 1, title: \'B\' })`?',
            en: 'The state already has `{ id: 1, title: \'A\', likes: 3 }`. What does `addOne(state, { id: 1, title: \'B\' })` do?',
          },
          options: [
            { id: 'a', text: { ru: 'Ничего: существующий id игнорируется', en: 'Nothing: an existing id is ignored' } },
            { id: 'b', text: { ru: 'Заменит сущность на `{ id: 1, title: \'B\' }`', en: 'Replaces the entity with `{ id: 1, title: \'B\' }`' } },
            { id: 'c', text: { ru: 'Сольёт: `{ id: 1, title: \'B\', likes: 3 }`', en: 'Merges: `{ id: 1, title: \'B\', likes: 3 }`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`addOne` добавляет только новые id. Замену делает `setOne`, слияние — `upsertOne` или `updateOne`.',
            en: '`addOne` adds only new ids. Replacing is what `setOne` does, merging is `upsertOne` or `updateOne`.',
          },
          difficulty: 2,
        },
        {
          id: 'update-payload',
          kind: 'single',
          prompt: { ru: 'Какой payload ожидает `adapter.updateOne`?', en: 'What payload does `adapter.updateOne` expect?' },
          options: [
            { id: 'a', text: '`{ id, changes }`' },
            { id: 'b', text: { ru: 'Сущность целиком', en: 'The whole entity' } },
            { id: 'c', text: '`[id, changes]`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`updateOne` поверхностно сливает `changes` с сущностью `id`; если её нет, ничего не происходит. Сущность целиком принимают `setOne` и `upsertOne`.',
            en: '`updateOne` shallow-merges `changes` into the entity `id`; if it does not exist, nothing happens. `setOne` and `upsertOne` take the whole entity.',
          },
          difficulty: 1,
        },
        {
          id: 'sort-comparer',
          kind: 'single',
          prompt: { ru: 'Что меняет опция `sortComparer`?', en: 'What does the `sortComparer` option change?' },
          options: [
            { id: 'a', text: { ru: 'Массив `ids` поддерживается отсортированным при каждом изменении', en: 'The `ids` array is kept sorted on every change' } },
            { id: 'b', text: { ru: 'Сортирует результат `selectAll`, но не `ids`', en: 'It sorts the result of `selectAll` but not `ids`' } },
            { id: 'c', text: { ru: 'Сортирует ключи объекта `entities`', en: 'It sorts the keys of the `entities` object' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Адаптер пересортировывает `ids` после добавлений и обновлений, а `selectAll` просто проходит по `ids`. Порядок ключей в `entities` значения не имеет.',
            en: 'The adapter re-sorts `ids` after additions and updates, and `selectAll` simply walks `ids`. The key order of `entities` does not matter.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'posts-adapter',
          title: { ru: 'CRUD через entity adapter', en: 'CRUD with an entity adapter' },
          description: {
            ru: 'Напишите `postsSlice` (`name: \'posts\'`) на `createEntityAdapter`, где пост — `{ id, title, date }` (`date` — строка ISO), а `ids` отсортированы по `date` от новых к старым.\n\n- `postAdded(post)`, `postUpdated({ id, changes })`, `postRemoved(id)`;\n- `postsReceived(posts)` — добавляет новые и сливает изменения в существующие.\n\nЭкспортируйте `selectAllPosts` и `selectPostById` для корневого состояния `{ posts }`.',
            en: 'Write `postsSlice` (`name: \'posts\'`) with `createEntityAdapter`, where a post is `{ id, title, date }` (`date` is an ISO string) and `ids` are sorted by `date`, newest first.\n\n- `postAdded(post)`, `postUpdated({ id, changes })`, `postRemoved(id)`;\n- `postsReceived(posts)` — adds new posts and merges changes into existing ones.\n\nExport `selectAllPosts` and `selectPostById` for the root state `{ posts }`.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `import { createEntityAdapter, createSlice } from '@reduxjs/toolkit';

const postsAdapter = createEntityAdapter<{ id: string; title: string; date: string }>();

const postsSlice = createSlice({
  name: 'posts',
  initialState: postsAdapter.getInitialState(),
  reducers: {
    postAdded: postsAdapter.addOne,
    postsReceived: postsAdapter.addMany,
  },
});

const { selectAll: selectAllPosts, selectById: selectPostById } = postsAdapter.getSelectors((state: any) => state.posts);
`,
          solution: `import { createEntityAdapter, createSlice } from '@reduxjs/toolkit';

const postsAdapter = createEntityAdapter<{ id: string; title: string; date: string }>({
  sortComparer: (a, b) => b.date.localeCompare(a.date),
});

const postsSlice = createSlice({
  name: 'posts',
  initialState: postsAdapter.getInitialState(),
  reducers: {
    postAdded: postsAdapter.addOne,
    postUpdated: postsAdapter.updateOne,
    postRemoved: postsAdapter.removeOne,
    postsReceived: postsAdapter.upsertMany,
  },
});

const { selectAll: selectAllPosts, selectById: selectPostById } = postsAdapter.getSelectors((state: any) => state.posts);
`,
          tests: `
import { configureStore } from '@reduxjs/toolkit';

const setup = () => configureStore({ reducer: { posts: postsSlice.reducer } });
const a = { id: 'a', title: 'Old', date: '2024-01-01' };
const b = { id: 'b', title: 'New', date: '2024-03-01' };
const c = { id: 'c', title: 'Mid', date: '2024-02-01' };

test('keeps posts sorted by date, newest first', () => {
  const store = setup();
  const { postAdded } = postsSlice.actions;
  store.dispatch(postAdded(a));
  store.dispatch(postAdded(b));
  store.dispatch(postAdded(c));
  expect(store.getState().posts.ids).toEqual(['b', 'c', 'a']);
  expect(selectAllPosts(store.getState()).map((p) => p.title)).toEqual(['New', 'Mid', 'Old']);
});

test('update and remove', () => {
  const store = setup();
  const { postAdded, postUpdated, postRemoved } = postsSlice.actions;
  store.dispatch(postAdded(a));
  store.dispatch(postAdded(b));
  store.dispatch(postUpdated({ id: 'a', changes: { title: 'Edited' } }));
  store.dispatch(postRemoved('b'));
  expect(selectPostById(store.getState(), 'a')).toEqual({ ...a, title: 'Edited' });
  expect(store.getState().posts.ids).toEqual(['a']);
});

test('postsReceived adds new posts and merges existing ones', () => {
  const store = setup();
  const { postAdded, postsReceived } = postsSlice.actions;
  store.dispatch(postAdded(a));
  store.dispatch(postsReceived([{ id: 'a', title: 'Fresh' }, c]));
  expect(selectPostById(store.getState(), 'a')).toEqual({ ...a, title: 'Fresh' });
  expect(store.getState().posts.ids).toEqual(['c', 'a']);
});
`,
          hints: [
            {
              ru: '`sortComparer` задаёт порядок `ids`; «добавить или слить» — это `upsertMany`.',
              en: '`sortComparer` sets the order of `ids`; "add or merge" is `upsertMany`.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'valid-case-reducers',
      kind: 'multiple',
      prompt: { ru: 'Какие case reducer-ы корректны для `createSlice`?', en: 'Which case reducers are correct in `createSlice`?' },
      options: [
        { id: 'a', text: '`(state, action) => { state.items.push(action.payload); }`' },
        { id: 'b', text: { ru: '`(state, action) => [...state, action.payload]` при состоянии-массиве', en: '`(state, action) => [...state, action.payload]` with array state' } },
        { id: 'c', text: '`(state) => { state.items.push(1); return state.items; }`' },
        { id: 'd', text: '`(state) => { state = []; }`' },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: 'Мутировать draft или вернуть новое значение — оба способа допустимы. Третий вариант делает и то и другое (ошибка Immer), четвёртый переприсваивает локальную переменную и ничего не меняет.',
        en: 'Mutating the draft or returning a new value are both fine. The third option does both (an Immer error), the fourth reassigns a local variable and changes nothing.',
      },
      difficulty: 2,
    },
    {
      id: 'fulfilled-set-all',
      kind: 'single',
      prompt: {
        ru: '`fetchPosts.fulfilled` приносит полный актуальный список постов. Какой метод адаптера использовать в `extraReducers`?',
        en: '`fetchPosts.fulfilled` brings the complete, current list of posts. Which adapter method do you use in `extraReducers`?',
      },
      options: [
        { id: 'a', text: '`postsAdapter.setAll(state, action.payload)`' },
        { id: 'b', text: '`postsAdapter.addMany(state, action.payload)`' },
        { id: 'c', text: '`postsAdapter.updateMany(state, action.payload)`' },
      ],
      correct: ['a'],
      explanation: {
        ru: '`setAll` заменяет все сущности, поэтому удалённые на сервере посты исчезнут и из состояния. `addMany` проигнорирует существующие id и оставит удалённые, а `updateMany` ждёт `{ id, changes }` и не добавляет новые.',
        en: '`setAll` replaces every entity, so posts deleted on the server disappear from the state too. `addMany` ignores existing ids and keeps deleted ones, and `updateMany` expects `{ id, changes }` and adds nothing new.',
      },
      difficulty: 2,
    },
    {
      id: 'serializable-check',
      kind: 'single',
      prompt: {
        ru: 'Reducer кладёт в состояние `new Map()`. Что сделает `configureStore` в режиме разработки?',
        en: 'A reducer puts a `new Map()` into the state. What does `configureStore` do in development?',
      },
      options: [
        { id: 'a', text: { ru: 'Middleware сериализуемости выведет предупреждение в консоль', en: 'The serializability middleware logs a warning to the console' } },
        { id: 'b', text: { ru: 'Автоматически превратит `Map` в объект', en: 'Converts the `Map` to an object automatically' } },
        { id: 'c', text: { ru: 'Ничего не заметит', en: 'Notices nothing' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Проверка сериализуемости ищет в состоянии и actions значения, которые не переживут сериализацию (Map, Set, функции, Promise, экземпляры классов), и предупреждает. Ничего она не преобразует, а в production её нет.',
        en: 'The serializability check looks for values in state and actions that would not survive serialization (Map, Set, functions, Promises, class instances) and warns. It converts nothing, and it is absent in production.',
      },
      difficulty: 1,
    },
  ],
  tasks: [
    {
      id: 'loading-counter',
      title: { ru: 'Счётчик активных запросов', en: 'In-flight request counter' },
      description: {
        ru: 'Напишите `createLoadingReducer(...thunks)` на `createReducer` и matcher-ах: состояние — число активных запросов (начинается с `0`); `pending` любого из переданных thunk-ов увеличивает его на 1, `fulfilled` или `rejected` — уменьшает (не ниже `0`). Actions других thunk-ов не влияют.',
        en: 'Write `createLoadingReducer(...thunks)` with `createReducer` and matchers: the state is the number of in-flight requests (starting at `0`); `pending` of any passed thunk increments it, `fulfilled` or `rejected` decrements it (never below `0`). Actions of other thunks have no effect.',
      },
      difficulty: 2,
      language: 'typescript',
      starter: `import { createReducer } from '@reduxjs/toolkit';

function createLoadingReducer(...thunks: any[]) {
  return createReducer(0, (builder) => {
    builder.addDefaultCase((state) => state);
  });
}
`,
      solution: `import { createReducer, isPending, isFulfilled, isRejected, isAnyOf } from '@reduxjs/toolkit';

function createLoadingReducer(...thunks: any[]) {
  return createReducer(0, (builder) => {
    builder
      .addMatcher(isPending(...thunks), (count) => count + 1)
      .addMatcher(isAnyOf(isFulfilled(...thunks), isRejected(...thunks)), (count) => Math.max(0, count - 1));
  });
}
`,
      tests: `
import { createAsyncThunk } from '@reduxjs/toolkit';

const fetchA = createAsyncThunk('a/fetch', async () => 1);
const fetchB = createAsyncThunk('b/fetch', async () => 2);
const fetchOther = createAsyncThunk('other/fetch', async () => 3);

test('counts pending requests of the given thunks', () => {
  const reducer = createLoadingReducer(fetchA, fetchB);
  let state = reducer(undefined, { type: '@@init' });
  state = reducer(state, fetchA.pending('r1', undefined));
  state = reducer(state, fetchB.pending('r2', undefined));
  expect(state).toBe(2);
  state = reducer(state, fetchA.fulfilled(1, 'r1', undefined));
  state = reducer(state, fetchB.rejected(new Error('x'), 'r2', undefined));
  expect(state).toBe(0);
});

test('ignores other thunks and never goes below zero', () => {
  const reducer = createLoadingReducer(fetchA);
  let state = reducer(undefined, { type: '@@init' });
  state = reducer(state, fetchOther.pending('r3', undefined));
  expect(state).toBe(0);
  state = reducer(state, fetchA.fulfilled(1, 'r4', undefined));
  expect(state).toBe(0);
});
`,
      hints: [
        {
          ru: '`isPending(...thunks)`, `isFulfilled(...thunks)` и `isRejected(...thunks)` возвращают matcher-ы; объединить два из них можно через `isAnyOf`.',
          en: '`isPending(...thunks)`, `isFulfilled(...thunks)` and `isRejected(...thunks)` return matchers; combine two of them with `isAnyOf`.',
        },
      ],
    },
  ],
};
