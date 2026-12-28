## Observable — это функция с контрактом

Если убрать операторы, Observable сводится к одной идее: **функция, которая принимает наблюдателя (observer) и начинает передавать ему значения**. Наблюдатель — объект с тремя колбэками: `next`, `error`, `complete`. Вызов `subscribe` просто вызывает эту функцию.

```ts
function interval(ms: number) {
  return {
    subscribe(observer: { next: (n: number) => void }) {
      let n = 0;
      const id = setInterval(() => observer.next(n++), ms);
      return { unsubscribe: () => clearInterval(id) };
    },
  };
}
```

Всё остальное в RxJS — класс `Observable`, `Subscription`, операторы — делает эту функцию безопасной и пригодной для композиции.

## Контракт Observable

Грамматика уведомлений: `next*(error|complete)?` — сколько угодно значений, затем не больше одного завершающего уведомления. После `error` или `complete` ничего доставлять нельзя. Рукописный источник может нарушить правило (вызвать `next` после `complete`), поэтому библиотека оборачивает наблюдателя в **безопасного подписчика** (safe subscriber), который:

- игнорирует уведомления после завершения или после `unsubscribe`;
- принимает частичного наблюдателя или одну функцию `next`;
- вызывает teardown ровно один раз — при `complete`, `error` или `unsubscribe`, смотря что случится раньше.

## Teardown и Subscription

Функция, переданная в `new Observable`, может вернуть **логику очистки** (teardown): функцию, `Subscription` или любой объект с методом `unsubscribe`. Она освобождает то, что захватил источник: таймер, сокет, обработчик события.

```ts
import { Observable } from 'rxjs';

const ticks$ = new Observable<number>((subscriber) => {
  let n = 0;
  const id = setInterval(() => subscriber.next(n++), 1000);
  return () => clearInterval(id);
});

const sub = ticks$.subscribe((n) => console.log(n));
sub.unsubscribe(); // выполнится clearInterval
```

`subscribe` возвращает `Subscription`. Флаг `closed` показывает, завершена ли подписка, а `add(teardown)` добавляет ещё одну очистку, так что один вызов `unsubscribe()` освобождает целую группу ресурсов.

## Почему Observable ленивый

При создании Observable ничего не происходит: функция-источник только сохраняется. Она запускается при `subscribe` и запускается **заново для каждого подписчика**. Два подписчика на `ticks$` получат два независимых таймера. Это и называют «холодным» Observable, и в этом главное отличие от Promise:

| | Promise | Observable |
|---|---|---|
| Начинает работу | при создании (жадно) | при подписке (лениво) |
| Значения | ровно одно | ноль, одно или много |
| Общий для потребителей | да, один результат | нет, каждый подписчик запускает источник |
| Отмена | встроенной нет | `unsubscribe()` вызывает teardown |
| Доставка | всегда асинхронно (microtask) | синхронно или асинхронно — решает источник |

Благодаря ленивости Observable — это декларативный рецепт: его можно строить, передавать и комбинировать без побочных эффектов, а решать, запускать ли его и сколько раз, позже.

## Минимальная реализация

```ts
class MiniObservable<T> {
  constructor(private producer: (o: Observer<T>) => (() => void) | void) {}
  subscribe(next: (v: T) => void) {
    let closed = false;
    let teardown: (() => void) | void;
    const close = () => {
      if (closed) return;
      closed = true;
      teardown?.();
    };
    teardown = this.producer({
      next: (v) => !closed && next(v),
      error: () => close(),
      complete: () => close(),
    });
    if (closed) teardown?.(); // источник завершился синхронно
    return { unsubscribe: close };
  }
}
```

Обратите внимание на синхронный случай: если источник завершился раньше, чем вернул teardown, очистку всё равно нужно выполнить, как только она стала доступна.

## Что спрашивают на собеседовании

- Что такое контракт Observable и что произойдёт, если источник вызовет `next` после `complete`?
- Почему Observable ленивый и чем это отличается от Promise?
- Что может вернуть функция-источник и когда выполняется этот teardown?
- Два компонента подписались на один `new Observable(...)`, который открывает WebSocket. Сколько сокетов откроется и почему?
