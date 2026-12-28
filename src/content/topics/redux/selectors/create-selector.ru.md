## Мемоизированные селекторы

`createSelector` (из Reselect, реэкспортирован RTK) строит селектор, который **запоминает** последние результаты. Он принимает **входные селекторы** (input selectors) и **функцию результата** (result function):

```ts
import { createSelector } from '@reduxjs/toolkit';

const selectTodos = (state: RootState) => state.todos;
const selectFilter = (state: RootState) => state.filter;

const selectVisibleTodos = createSelector(
  [selectTodos, selectFilter],               // входные селекторы
  (todos, filter) =>                          // функция результата
    filter === 'all' ? todos : todos.filter((t) => (filter === 'done' ? t.done : !t.done)),
);
```

При каждом вызове:

1. Все входные селекторы выполняются с теми же аргументами.
2. Их результаты сравниваются с результатами предыдущего вызова **по ссылке** (`===`).
3. Если все совпали, возвращается сохранённый результат — функция результата **не** выполняется, а ссылка на результат прежняя.
4. Иначе функция результата выполняется, и её результат запоминается.

Поэтому `selectVisibleTodos(state)` после несвязанного action (например, смены темы) вернёт **тот же массив**, и `useSelector` не перерисует компонент.

## Как заглянуть внутрь

| Метод | Назначение |
|---|---|
| `recomputations()` | сколько раз выполнялась функция результата |
| `resetRecomputations()` | сбросить этот счётчик |
| `dependencyRecomputations()` | сколько раз промахнулась мемоизация аргументов |
| `lastResult()` | последний результат |
| `resultFunc` | исходная функция результата, удобно для unit-тестов |

```ts
selectVisibleTodos(state);
selectVisibleTodos({ ...state, theme: 'dark' }); // todos и filter не изменились
selectVisibleTodos.recomputations(); // 1
```

## Входные селекторы должны быть дешёвыми и стабильными

Входные селекторы выполняются при **каждом** вызове, поэтому они должны только **извлекать** значения: `(state) => state.todos`, `(state, id) => id`. Если входной селектор преобразует данные — `(state) => state.todos.map((t) => t.id)`, — он каждый раз возвращает новый массив, сравнение всегда проваливается, и функция результата пересчитывается при каждом вызове. Преобразования место в функции результата.

Reselect 5 помогает в разработке двумя проверками (обе по умолчанию `'once'`): **inputStabilityCheck** выполняет входные селекторы дважды с одинаковыми аргументами и предупреждает, если результаты различаются по ссылке; **identityFunctionCheck** предупреждает, когда функция результата просто возвращает свой первый вход (`(todos) => todos`) — такая мемоизация бесполезна.

## Параметры

Дополнительные аргументы передаются каждому входному селектору. Выделяют их маленьким входным селектором:

```ts
const selectTodosByTag = createSelector(
  [selectTodos, (state: RootState, tag: string) => tag],
  (todos, tag) => todos.filter((t) => t.tags.includes(tag)),
);
selectTodosByTag(state, 'work');
```

## Композиция

Мемоизированные селекторы могут быть входами других мемоизированных селекторов:

```ts
const selectVisibleCount = createSelector([selectVisibleTodos], (todos) => todos.length);
```

Цепочка пересчитывает только те звенья, чьи входы изменились.

## Опции

`createSelector(inputs, resultFn, { memoize, argsMemoize, devModeChecks })` позволяет сменить стратегию мемоизации для функции результата (`memoize`) и для аргументов (`argsMemoize`). В Reselect 5 обе по умолчанию — `weakMapMemoize`; о них следующая статья. `createSelector.withTypes<RootState>()` заранее типизирует аргумент состояния.

## Что спрашивают на собеседовании

- Как `createSelector` решает, нужно ли пересчитывать результат?
- Почему во входных селекторах нельзя использовать `map` или `filter`?
- Как передать в мемоизированный селектор параметр, например id?
- Что помогают найти `recomputations()` и проверки режима разработки?
