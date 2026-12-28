## Отмена — это выбор оператора

Epic-и — конвейеры RxJS, поэтому отмена работы сводится к выбору оператора, отдельного API нет.

```ts
const fetchUserEpic = (action$, state$, { api }) =>
  action$.pipe(
    ofType('users/fetchRequested'),
    switchMap(({ payload: id }) =>
      api.getUser(id).pipe(
        map((user) => ({ type: 'users/fetchSucceeded', payload: user })),
        takeUntil(action$.pipe(ofType('users/fetchCancelled'))),
        catchError((error) => of({ type: 'users/fetchFailed', payload: error.message })),
      ),
    ),
  );
```

| Задача | Оператор |
|---|---|
| Новый запрос заменяет старый (поиск, выбор элемента) | `switchMap` — отписывается от предыдущего внутреннего Observable; с `ajax` HTTP-запрос прерывается |
| Отмена по конкретному action (кнопка «Отмена», уход со страницы) | `takeUntil(action$.pipe(ofType('cancel')))` внутри внутреннего Observable |
| Игнорировать запуски, пока идёт работа (кнопка отправки) | `exhaustMap` |
| Сохранить порядок (последовательные сохранения) | `concatMap` |
| Дождаться паузы в потоке actions | `debounceTime` перед `switchMap` |
| Побеждает первый из исходов (ответ, тайм-аут или отмена) | `race` |

`takeUntil` ставят **внутри** проекции: на внешнем потоке он завершил бы весь epic после первой же отмены, и epic больше ни на что бы не реагировал.

## Ошибки убивают epic-и

Epic — долгоживущий поток. Если ошибка дошла до его внешнего уровня, Observable epic-а падает и останавливается — на будущие actions он больше не отреагирует. Поскольку `combineEpics` сливает epic-и, ошибка роняет и **корневой epic**, останавливаются все остальные, и приложение незаметно теряет побочные эффекты.

Правило то же, что в обычном RxJS: ловить ошибки **внутри** внутреннего Observable и превращать их в actions.

```ts
// ❌ первый неудачный запрос завершает epic
action$.pipe(ofType('load'), switchMap(() => api.load()), map(loaded), catchError(() => of(failed())));

// ✅ падает только этот запрос, epic продолжает слушать
action$.pipe(
  ofType('load'),
  switchMap(() => api.load().pipe(map(loaded), catchError((e) => of(failed(e))))),
);
```

`catchError`, вернувший Observable, завершает внутренний поток — и это нормально: внешний `action$` жив.

## Страховка в корневом epic-е

В документации redux-observable показан глобальный обработчик, который логирует ошибку и заново подписывает упавший epic:

```ts
const rootEpic = (action$, state$, deps) =>
  combineEpics(...epics)(action$, state$, deps).pipe(
    catchError((error, source) => {
      console.error(error);
      return source; // подписаться заново
    }),
  );
```

Повторная подписка перезапускает все epic-и и теряет незавершённую работу, поэтому это последний рубеж, а не замена локальному `catchError`.

## Debounce для actions

```ts
const searchEpic = (action$, state$, { api }) =>
  action$.pipe(
    ofType('search/queryChanged'),
    debounceTime(300),
    map((action) => action.payload.trim()),
    filter((query) => query.length > 1),
    distinctUntilChanged(),
    switchMap((query) =>
      api.search(query).pipe(
        map((results) => ({ type: 'search/resultsReceived', payload: results })),
        catchError(() => of({ type: 'search/failed' })),
      ),
    ),
  );
```

Это конвейер поиска по мере ввода из RxJS, только запускают его actions, а не DOM-события, — и его можно проверить marble-тестом.

## Что спрашивают на собеседовании

- Как в epic-е отменить выполняющийся запрос, когда пользователь нажал «Отмена»?
- Почему `takeUntil` и `catchError` должны стоять внутри внутреннего Observable?
- Что происходит с остальными epic-ами, когда один упал без `catchError`?
- Когда в epic-е нужен `exhaustMap`?
