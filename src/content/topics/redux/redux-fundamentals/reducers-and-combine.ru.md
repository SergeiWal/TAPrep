## Правила reducer-а

Reducer — это `(state, action) => newState`. Redux опирается на три правила:

1. Новое состояние вычисляется **только** из `state` и `action`.
2. Существующее состояние никогда не **мутируется** — возвращается копия с изменениями.
3. **Нет побочных эффектов**: никаких запросов, таймеров, случайности (`Math.random`, `Date.now`), значимого логирования и dispatch.

На action, который reducer не обрабатывает, он возвращает **ту же** ссылку на состояние, а на `undefined` вместо состояния — своё начальное значение.

```ts
function counter(state = 0, action) {
  switch (action.type) {
    case 'counter/incremented':
      return state + 1;
    default:
      return state;
  }
}
```

## Почему важна неизменяемость

Redux и React-Redux замечают изменения по **ссылке**: `prev !== next`. Если reducer сделает `state.items.push(x)` и вернёт тот же объект, store его сохранит, но любое сравнение скажет «ничего не изменилось»: `useSelector` не перерисует компонент, мемоизированные селекторы вернут устаревший результат, в DevTools вся история будет одним и тем же изменённым объектом, а перемотка во времени сломается.

## Шаблоны неизменяемого обновления

```ts
// поле объекта
return { ...state, status: 'loading' };

// вложенный объект: копируется каждый уровень на пути
return { ...state, user: { ...state.user, address: { ...state.user.address, city } } };

// добавить в массив
return [...state, newItem];

// изменить один элемент
return state.map((t) => (t.id === id ? { ...t, done: !t.done } : t));

// удалить
return state.filter((t) => t.id !== id);
```

Копируются только объекты на пути к изменению; нетронутые элементы сохраняют ссылки, и благодаря этому селекторы и `React.memo` пропускают лишнюю работу. Immer в Redux Toolkit пишет эти копии за вас по «мутирующему» коду.

## Разделение reducer-ов

Одна функция на всё состояние быстро становится неуправляемой, поэтому состояние делят на **slice**-ы, и каждым владеет свой reducer:

```ts
const rootReducer = combineReducers({ todos: todosReducer, filters: filtersReducer });
// форма состояния: { todos: [...], filters: {...} }
```

`combineReducers` возвращает reducer, который:

- вызывает **каждый** slice reducer с его частью состояния и action;
- создаёт новый корневой объект, только если изменился хотя бы один slice, иначе возвращает **прежний** корневой объект;
- выбрасывает ошибку, если slice reducer вернул `undefined` (на init или любой другой action): `undefined` почти всегда означает забытый `return`.

```ts
function combineReducers(reducers) {
  const keys = Object.keys(reducers);
  return function combination(state = {}, action) {
    let changed = false;
    const next = {};
    for (const key of keys) {
      const prevSlice = state[key];
      const nextSlice = reducers[key](prevSlice, action);
      if (nextSlice === undefined) throw new Error(`Reducer "${key}" returned undefined`);
      next[key] = nextSlice;
      changed = changed || nextSlice !== prevSlice;
    }
    return changed ? next : state;
  };
}
```

## Логика между slice-ами

`combineReducers` даёт каждому slice reducer только его часть. Если обновлению нужны данные другой части, есть варианты: положить их в payload action-а (вычислив в thunk через `getState`), обработать один и тот же action в нескольких slice-ах или написать собственный корневой reducer, передающий дополнительные аргументы. Для чтения части объединяют селекторы.

## Что спрашивают на собеседовании

- Каким правилам должен следовать reducer и почему?
- Что сломается, если reducer мутирует состояние и вернёт ту же ссылку?
- Как неизменяемо обновить элемент, вложенный на два уровня?
- Что возвращает `combineReducers`, если ни один slice не изменился, и почему он выбрасывает ошибку на `undefined`?
