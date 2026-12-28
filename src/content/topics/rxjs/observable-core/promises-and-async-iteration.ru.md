## Две модели асинхронности

Promise представляет **одно будущее значение** работы, которая уже запущена. Observable представляет **рецепт** для нуля или многих значений, который запускается при подписке и может быть отменён. В реальном коде обе модели смешиваются: `fetch` возвращает Promise, `async`-функции ждут Promise, а многие библиотеки отдают async iterable. RxJS переводит одно в другое в обе стороны.

## Promise → Observable

`from(promise)` (а также любой оператор, принимающий `ObservableInput`, например `switchMap`) превращает Promise в Observable, который испускает результат и завершается или падает с причиной отказа.

```ts
import { from, defer, switchMap } from 'rxjs';

from(fetch('/api/a'));                    // запрос уже отправлен
defer(() => fetch('/api/a'));             // запрос на каждую подписку
query$.pipe(switchMap((q) => fetch(`/search?q=${q}`))); // Promise как внутренний источник
```

Отписка от такого Observable **не отменяет** Promise: он продолжает выполняться, а его результат просто игнорируется. Чтобы отменить по-настоящему, оберните API, принимающий `AbortSignal`:

```ts
const request$ = new Observable<Response>((subscriber) => {
  const controller = new AbortController();
  fetch('/api', { signal: controller.signal }).then(
    (res) => { subscriber.next(res); subscriber.complete(); },
    (err) => subscriber.error(err),
  );
  return () => controller.abort();
});
```

## Observable → Promise

`firstValueFrom(source$)` подписывается, разрешается первым значением и **сразу отписывается**. `lastValueFrom(source$)` ждёт завершения и разрешается последним значением. Если источник завершился без значений, оба отклоняются с `EmptyError`, если не передан `defaultValue`:

```ts
import { firstValueFrom, lastValueFrom, EMPTY, interval } from 'rxjs';

await firstValueFrom(interval(10));                 // 0, interval остановлен
await lastValueFrom(EMPTY, { defaultValue: null }); // null
await lastValueFrom(EMPTY);                         // отказ с EmptyError
```

| | `firstValueFrom` | `lastValueFrom` | `toPromise()` (устарел) |
|---|---|---|---|
| Разрешается | первым значением | последним значением | последним значением |
| Бесконечный источник | работает | никогда не завершится | никогда не завершится |
| Пустой источник | `EmptyError` | `EmptyError` | `undefined` |

`toPromise` объявлен устаревшим: разрешение пустого потока значением `undefined` прятало ошибки, а по названию было непонятно, какое значение вы получите.

## Асинхронная итерация

`from` принимает и **async iterable** — объект с `Symbol.asyncIterator`, например async-генератор или поток Node. Значения вытягиваются по одному и передаются подписчику; отписка прекращает вытягивание.

```ts
async function* pages() {
  yield 1;
  yield 2;
}
from(pages()).subscribe(console.log); // 1, 2
```

Обратное направление — чтение Observable через `for await` — в RxJS 7 не встроено. Между push-источником и pull-потребителем нужен буфер: его дают библиотеки вроде `rxjs-for-await`, либо адаптер с очередью пишут вручную.

## Как выбирать

Оставляйте Observable, пока данные — это поток или их нужно уметь отменять; переводите в Promise на границе, где API требует именно его (`async`-обработчик маршрута, тест). `firstValueFrom` подходит для «дай текущее значение», а `lastValueFrom` — только для конечных источников.

## Что спрашивают на собеседовании

- Отменяет ли отписка от `from(fetch(url))` HTTP-запрос? Как сделать запрос отменяемым?
- Чем отличаются `firstValueFrom`, `lastValueFrom` и устаревший `toPromise`?
- Что произойдёт, если `firstValueFrom` получит источник, завершившийся без значений?
- Как `from` работает с async-генератором?
