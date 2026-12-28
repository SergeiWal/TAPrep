## Зачем нормализовать состояние

Хранение коллекций вложенными массивами создаёт проблемы: одна и та же сущность лежит в нескольких местах и копии расходятся, обновление одного элемента требует поиска по массиву и его копирования, а глубокая вложенность делает неизменяемые обновления многословными. Документация Redux советует **нормализованную** форму, как таблицы в базе данных:

```ts
{
  posts: {
    ids: ['p2', 'p1'],                       // порядок
    entities: {                              // доступ по id
      p1: { id: 'p1', title: 'Hello', authorId: 'u1' },
      p2: { id: 'p2', title: 'Redux', authorId: 'u2' },
    },
  },
  users: { ids: ['u1', 'u2'], entities: { /* … */ } },
}
```

- каждая сущность хранится **один раз**, остальные ссылаются на неё по id;
- поиск по id — `O(1)`;
- `ids` хранит порядок, а обновление сущности не трогает массив.

## `createEntityAdapter`

RTK генерирует reducer-ы и селекторы для такой формы:

```ts
import { createEntityAdapter, createSlice } from '@reduxjs/toolkit';

const postsAdapter = createEntityAdapter<Post>({
  // selectId: (post) => post.slug,       // по умолчанию entity.id
  sortComparer: (a, b) => b.date.localeCompare(a.date),
});

const postsSlice = createSlice({
  name: 'posts',
  initialState: postsAdapter.getInitialState({ status: 'idle' }), // { ids: [], entities: {}, status }
  reducers: {
    postAdded: postsAdapter.addOne,
    postUpdated: postsAdapter.updateOne,  // payload: { id, changes }
    postRemoved: postsAdapter.removeOne,  // payload: id
    postsReceived(state, action) {
      state.status = 'idle';
      postsAdapter.upsertMany(state, action.payload);
    },
  },
});

export const { selectAll: selectAllPosts, selectById: selectPostById } =
  postsAdapter.getSelectors((state: RootState) => state.posts);
```

## Методы CRUD

| Метод | Поведение |
|---|---|
| `addOne` / `addMany` | добавить; существующие id **игнорируются** |
| `setOne` / `setMany` | добавить или **заменить** сущность целиком |
| `setAll` | заменить все сущности |
| `upsertOne` / `upsertMany` | добавить или **поверхностно слить** с существующей |
| `updateOne` / `updateMany` | `{ id, changes }` поверхностно сливается с существующей; отсутствующий id игнорируется |
| `removeOne` / `removeMany` / `removeAll` | удалить |

Каждый метод работает и как case reducer (`postAdded: adapter.addOne`), и как вспомогательная функция внутри reducer-а (`adapter.addOne(state, entity)`), и с обычным состоянием вне Immer.

С `sortComparer` массив `ids` пересортировывается при каждом изменении; без него `ids` хранят порядок добавления.

## Селекторы

`adapter.getSelectors(selectSliceState)` возвращает `selectIds`, `selectEntities`, `selectAll`, `selectTotal` и `selectById(state, id)`. `selectAll` мемоизирован: он возвращает тот же массив, пока не изменились `ids` и `entities`. Без аргумента `getSelectors()` возвращает селекторы, которые принимают состояние slice-а напрямую.

## Связи

Ссылки храните как id (`authorId`) и соединяйте в селекторах: `selectPostsByAuthor = createSelector([selectAllPosts, (s, id) => id], (posts, id) => posts.filter((p) => p.authorId === id))`. Библиотеки вроде `normalizr` переводят вложенные ответы API в такую форму.

## Что спрашивают на собеседовании

- Почему документация Redux советует нормализованное состояние?
- Чем отличаются `addOne`, `setOne`, `upsertOne` и `updateOne`?
- Что меняет `sortComparer`?
- Как получить из entity adapter селекторы для корневого состояния?
