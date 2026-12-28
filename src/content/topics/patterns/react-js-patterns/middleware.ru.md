## Идея

Middleware (промежуточный обработчик) — функция, которая стоит **между запросом и его конечным обработчиком**, может просмотреть или изменить запрос, выполнить побочные эффекты и решить, передавать ли его дальше. Стек middleware — это паттерн Цепочка обязанностей, а в большинстве JS-фреймворков ещё и стек декораторов вокруг обработчика.

## Express: линейный `next`

```js
app.use((req, res, next) => { req.start = Date.now(); next(); });         // отработал и передал дальше
app.use((req, res, next) => (req.user ? next() : res.status(401).end())); // может остановить цепочку
app.get('/orders', (req, res) => res.json(orders));
```

Каждый middleware вызывает `next()`, чтобы продолжить, или завершает ответ, чтобы остановить цепочку. Ошибки уходят в middleware с четырьмя аргументами `(err, req, res, next)`.

## Koa: луковица

Middleware в Koa — это `async (ctx, next) => {}`, и `await next()` выполняет **всё, что ниже по стеку**, а потом возвращает управление. Код до `await next()` выполняется на пути внутрь, код после — на пути наружу:

```js
app.use(async (ctx, next) => {
  const start = Date.now();
  await next();                                  // здесь выполняется остальной стек
  ctx.set('X-Response-Time', `${Date.now() - start}ms`);
});
```

Ядро — `koa-compose`: он превращает массив middleware в одну функцию. Суть:

```js
function compose(middleware) {
  return (ctx) => {
    let index = -1;
    const dispatch = (i) => {
      if (i <= index) return Promise.reject(new Error('next() called multiple times'));
      index = i;
      const fn = middleware[i];
      if (!fn) return Promise.resolve();
      return Promise.resolve(fn(ctx, () => dispatch(i + 1)));
    };
    return dispatch(0);
  };
}
```

Если middleware `a`, `b`, `c` логируют до и после `next`, порядок будет `a-in, b-in, c-in, c-out, b-out, a-out`.

## Middleware Redux: `store => next => action`

Middleware Redux оборачивают `dispatch`. Каррированная сигнатура даёт каждому слою доступ к API стора, к следующему `dispatch` в цепочке и к действию:

```js
const logger = (store) => (next) => (action) => {
  console.log('dispatching', action.type);
  const result = next(action);                  // передать следующему middleware или редьюсеру
  console.log('next state', store.getState());
  return result;
};

const thunk = (store) => (next) => (action) =>
  typeof action === 'function' ? action(store.dispatch, store.getState) : next(action);
```

`applyMiddleware(...middlewares)` строит цепочку: передаёт каждому middleware `{ getState, dispatch }`, где `dispatch` снова проходит через **всю** цепочку (поэтому thunk может диспатчить другие действия), и компонует слои так, что первый middleware оказывается внешним:

```js
const applyMiddleware = (...middlewares) => (createStore) => (reducer, initialState) => {
  const store = createStore(reducer, initialState);
  let dispatch = () => { throw new Error('Dispatching while constructing middleware'); };
  const api = { getState: store.getState, dispatch: (action) => dispatch(action) };
  const chain = middlewares.map((mw) => mw(api));
  dispatch = chain.reduceRight((next, mw) => mw(next), store.dispatch);
  return { ...store, dispatch };
};
```

redux-thunk, redux-saga, redux-observable и listener middleware из RTK — всё это middleware, официальное место для побочных эффектов, благодаря которому редьюсеры остаются чистыми.

## Другие middleware во фронтенде

| Механизм | Форма |
|---|---|
| Перехватчики axios | `axios.interceptors.request.use(config => …)`; перехватчики ответов для ответов идут в обратном порядке регистрации |
| Middleware в Next.js | функция в `middleware.ts`, выполняемая до маршрута: редиректы, авторизация, переписывание путей |
| GraphQL-ссылки (Apollo) | `ApolloLink.from([authLink, errorLink, httpLink])` — цепочка с `forward(operation)` |
| Обёртки над fetch | `withAuth(withRetry(fetch))` — декораторы, ведущие себя как middleware |

## Порядок важен

- Логгер, стоящий первым, видит все действия, включая функции, которые перехватит thunk; стоящий после thunk — только обычные действия.
- Аутентификация должна выполняться раньше обработчиков, которым нужен `req.user`.
- Middleware обработки ошибок должен оборачивать те части, ошибки которых ловит (в Koa — самым внешним).

## Что спрашивают на собеседовании

- Чем линейный `next()` в Express отличается от модели «луковицы» в Koa?
- Реализуйте `compose` для middleware в стиле Koa. Зачем отклонять промис при повторном вызове `next()`?
- Объясните сигнатуру `store => next => action` и что делает `applyMiddleware`.
- Почему важен порядок middleware в Redux, например логгера и thunk?
