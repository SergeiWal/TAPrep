## Что такое функция создания

**Функция создания** (creation function) строит новый Observable из того, что им ещё не является: значений, массива, Promise, DOM-события, таймера. Её вызывают напрямую (`of(1, 2)`), в отличие от pipeable-оператора, который передают в `pipe`. Каждая из них — готовый `new Observable(...)` с правильной очисткой, поэтому в прикладном коде `new Observable` вручную пишут редко.

## Основные функции

```ts
import { of, from, fromEvent, interval, timer, range, defer, EMPTY, NEVER, throwError, iif } from 'rxjs';

of(1, 2, 3);                          // 1, 2, 3, complete — синхронно
from([1, 2, 3]);                      // то же из массива или любого iterable
from(fetch('/api'));                  // Promise: одно значение или ошибка
fromEvent(button, 'click');           // события DOM/EventEmitter; при отписке removeEventListener
interval(1000);                       // 0, 1, 2… раз в секунду, не завершается
timer(500);                           // 0 через 500 мс, затем complete
timer(0, 1000);                       // 0 сразу, потом каждую секунду
range(1, 3);                          // 1, 2, 3
EMPTY;                                // сразу завершается, без значений
NEVER;                                // ничего не испускает и не завершается
throwError(() => new Error('boom'));  // ошибка в момент подписки
```

| Функция | Значения | Завершается | Синхронно/асинхронно |
|---|---|---|---|
| `of`, `from(array)`, `range` | переданные | да | синхронно |
| `from(promise)` | одно | да | асинхронно |
| `interval`, `timer(a, b)` | бесконечный счётчик | нет | асинхронно |
| `timer(a)` | `0` | да | асинхронно |
| `fromEvent` | события | нет | асинхронно |
| `EMPTY` / `NEVER` | нет | да / нет | синхронно / — |

## Синхронная выдача важна

`of` и `from(array)` отдают всё **внутри вызова `subscribe`**. Код после `subscribe` выполнится, когда источник уже завершился:

```ts
of(1, 2).subscribe((v) => console.log(v));
console.log('after');
// 1, 2, after
```

`from(promise)` асинхронен, потому что Promise всегда разрешается в microtask.

## `defer`: ленивость для жадных источников

Promise начинает работу в момент создания. Поэтому `from(fetch(url))` отправляет запрос, когда выполняется эта строка, а не при подписке, и все подписчики делят один ответ. `defer` принимает **фабрику** и вызывает её при каждой подписке:

```ts
const user$ = defer(() => fetch('/api/user'));
// запроса пока нет
user$.subscribe(); // запрос №1
user$.subscribe(); // запрос №2
```

Через `defer` же читают значение в момент подписки, а не в момент создания: `defer(() => of(Date.now()))`. Фабрика может вернуть Observable, Promise, массив или любой другой `ObservableInput`.

## `throwError` и `iif`

Начиная с RxJS 7, `throwError` принимает фабрику: `throwError(() => new Error('x'))`. Объект ошибки создаётся, когда кто-то подписался, и стек вызовов указывает в нужное место. `iif(condition, trueResult$, falseResult$)` выбирает источник в момент подписки; по сути это `defer(() => condition() ? a$ : b$)`.

## `generate` и `fromEventPattern`

`generate({ initialState: 0, condition: (x) => x < 3, iterate: (x) => x + 1 })` — цикл `for` в виде Observable. `fromEventPattern(add, remove)` адаптирует любой API на колбэках, у которого есть функции подписки и отписки.

## Что спрашивают на собеседовании

- Почему `from(fetch(url))` отправляет запрос до подписки и как это исправляет `defer`?
- Какие функции создания выдают значения синхронно и почему это важно для кода после `subscribe`?
- Чем отличаются `EMPTY`, `NEVER` и `throwError`?
- Почему в RxJS 7 `throwError` принимает фабрику?
