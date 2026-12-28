## Главный принцип

Документация Redux советует тестировать логику Redux так, как ею пользуется приложение: **интеграционными тестами**, которые рендерят компоненты с **настоящим store**, настоящими reducer-ами и селекторами и подменяют только сеть. Тесты, проверяющие, что конкретный action creator возвращает конкретный объект или что компонент вызвал `dispatch`, привязаны к деталям реализации: они ломаются при переработке кода и не ловят реальных ошибок.

| Вид теста | Что покрывать | Замечания |
|---|---|---|
| Интеграционный (компонент + store) | видимое пользователю поведение: отрисовка, клик, результат | основной вид; HTTP подменяют через MSW, а не thunk-и |
| Reducer-ы | сложная логика обновления | чистые функции: `reducer(state, action)` → ожидаемое состояние |
| Селекторы | нетривиальные вычисления, мемоизация | чистые функции от состояния |
| Thunk-и / listener-ы / epic-и | асинхронные сценарии со сложным ветвлением | dispatch в настоящий store с поддельными зависимостями |
| Отдельные action creator-ы | редко имеет смысл | RTK генерирует их сам |

## Фабрика store

Тесты не должны делить один глобальный store: каждому тесту нужен свежий изолированный store, часто с предзаполненным состоянием. Экспортируйте фабрику рядом со store приложения:

```ts
const rootReducer = combineReducers({ todos: todosReducer, filters: filtersReducer });

export function setupStore(preloadedState?: Partial<RootState>) {
  return configureStore({ reducer: rootReducer, preloadedState });
}

export type RootState = ReturnType<typeof rootReducer>;
export type AppStore = ReturnType<typeof setupStore>;
```

Приложение вызывает `setupStore()` один раз, каждый тест — заново. Тип `RootState`, выведенный из корневого reducer-а (а не из экземпляра store), доступен и самой фабрике.

## `renderWithProviders`

```ts
export function renderWithProviders(ui, { preloadedState, store = setupStore(preloadedState), ...options } = {}) {
  const Wrapper = ({ children }) => <Provider store={store}>{children}</Provider>;
  return { store, ...render(ui, { wrapper: Wrapper, ...options }) };
}

test('marks a todo as done', async () => {
  const { store } = renderWithProviders(<TodoList />, {
    preloadedState: { todos: [{ id: '1', text: 'Buy milk', done: false }] },
  });
  await userEvent.click(screen.getByRole('checkbox', { name: 'Buy milk' }));
  expect(screen.getByRole('checkbox', { name: 'Buy milk' })).toBeChecked();
  expect(store.getState().todos[0].done).toBe(true);
});
```

## Тесты reducer-ов и селекторов

Reducer-ы чистые, поэтому тест — это таблица входов и выходов. Начинайте с начального состояния самого reducer-а (`reducer(undefined, { type: '' })`) и применяйте настоящие action creator-ы:

```ts
const state = [todoAdded('a'), todoAdded('b'), todoToggled(id)].reduce(todosReducer, undefined);
```

Настоящие action creator-ы заодно ловят переименованный action.

## Тесты асинхронной логики

Отправьте thunk в настоящий store, где сеть подменена (MSW перехватывает `fetch`) или дополнительный аргумент — поддельный API, и проверяйте **состояние**: «после `fetchTodos` в списке есть элементы, а статус — `idle`». Проверка точной последовательности отправленных actions хрупка; итоговое состояние — то, что важно пользователю.

## Чего не делать

- Не подменяйте `useSelector` и `useDispatch` — тест проверит, что компонент вызывает хуки, а не что он работает.
- Не делите store между тестами — состояние протекает, и начинает играть роль порядок тестов.
- Не снимайте снапшот всего состояния — он меняется по несвязанным причинам.

## Что спрашивают на собеседовании

- Почему документация Redux предпочитает интеграционные тесты с настоящим store?
- Зачем каждому тесту свой store и как создать его с предзаполненным состоянием?
- Как протестировать thunk, который обращается к API?
- Какие тесты Redux обычно писать не стоит?
