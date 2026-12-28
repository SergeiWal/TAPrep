## `finalize`: код, который выполнится при любом завершении

`finalize(callback)` вызывает `callback` один раз, когда подписка заканчивается, — при `complete`, при `error` **и** при `unsubscribe`. Это аналог `finally` в RxJS и правильное место для очистки, которая не должна зависеть от того, как закончился поток: спрятать индикатор загрузки, освободить блокировку, записать в лог окончание операции.

```ts
import { finalize } from 'rxjs';

loading = true;
api.load().pipe(finalize(() => (loading = false))).subscribe({
  next: render,
  error: showError,
});
```

Сравнение с альтернативами:

| Способ | `complete` | `error` | `unsubscribe` |
|---|---|---|---|
| колбэк `complete` | ✓ | — | — |
| колбэк `error` | — | ✓ | — |
| `tap({ finalize })` | ✓ | ✓ | ✓ |
| `finalize(cb)` | ✓ | ✓ | ✓ |

Отмену покрывает только `finalize` (или равнозначный колбэк `finalize` у `tap`). Индикатор загрузки, который прячут в `complete`, останется на экране навсегда, если пользователь ушёл со страницы и компонент отписался.

## Порядок выполнения

`finalize` срабатывает **после** того, как завершающее уведомление доставлено подписчику, — во время teardown. Если операторов `finalize` несколько, в RxJS 7 первым срабатывает тот, что ближе к источнику:

```ts
of(1).pipe(
  finalize(() => console.log('first in pipe')),
  finalize(() => console.log('second in pipe')),
).subscribe({ complete: () => console.log('complete') });
// complete, first in pipe, second in pipe
```

Не стройте логику, зависящую от этого порядка: каждый колбэк должен быть самостоятельным.

## Побочный эффект в момент подписки

У `finalize` обычно есть пара — то, что устанавливается **при подписке**. Устанавливать это при *создании* Observable — ошибка: на Observable могут подписаться позже, несколько раз или ни разу. `defer` выполняет код на каждую подписку:

```ts
import { defer, finalize } from 'rxjs';

function withLoading<T>(source$: Observable<T>, setLoading: (v: boolean) => void) {
  return defer(() => {
    setLoading(true);
    return source$.pipe(finalize(() => setLoading(false)));
  });
}
```

`tap({ subscribe: () => …, finalize: () => … })` делает то же самое в форме оператора.

## `timeout`

`timeout` превращает молчание в ошибку, которую потом обработают `retry` или `catchError`:

```ts
import { timeout, of } from 'rxjs';

request$.pipe(timeout({ first: 5000, each: 1000, with: () => of(fallback) }));
```

- `first` — сколько ждать первое значение;
- `each` — максимальный интервал между значениями;
- `with` — фабрика Observable, на который нужно переключиться вместо ошибки `TimeoutError`.

## Всё вместе

Надёжный запрос часто выглядит так:

```ts
const data$ = defer(() => api.load()).pipe(
  timeout({ first: 5000 }),
  retry({ count: 2, delay: 500 }),
  catchError(() => of(fallback)),
  finalize(() => metrics.record('load-finished')),
);
```

Порядок важен: `timeout` перед `retry` ограничивает каждую попытку отдельно; `catchError` после `retry` обрабатывает только окончательный сбой; `finalize` в конце срабатывает один раз на подписку, а не на каждую попытку.

## Что спрашивают на собеседовании

- Когда срабатывает `finalize` и почему он лучше, чем прятать индикатор загрузки в `complete`?
- Почему побочный эффект «включить загрузку» нужно оборачивать в `defer`?
- Что делают опции `first`, `each` и `with` у `timeout`?
- Почему важно, стоит `finalize` до или после `retry`?
