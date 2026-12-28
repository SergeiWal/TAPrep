## Subject — одновременно Observable и Observer

Обычный Observable — **unicast**: каждый подписчик получает своё выполнение. **Subject** — **multicast**: он хранит список подписчиков и пересылает каждое полученное уведомление всем. Он ещё и Observer, поэтому в него можно отправлять значения через `next`, `error` и `complete` или передать его в `source$.subscribe(subject)`, чтобы раздать одно выполнение многим подписчикам.

```ts
import { Subject } from 'rxjs';

const subject = new Subject<number>();
subject.subscribe((v) => console.log('A', v));
subject.next(1);                                 // A 1
subject.subscribe((v) => console.log('B', v));
subject.next(2);                                 // A 2, B 2
```

`B` так и не увидит `1`: у обычного Subject нет памяти, опоздавшие подписчики пропускают прошлые значения.

## Четыре вида

| Тип | Что получает новый подписчик | Типичное применение |
|---|---|---|
| `Subject` | только будущие значения | шина событий, уведомитель `destroy$` |
| `BehaviorSubject(initial)` | сразу текущее значение, затем будущие | состояние, у которого всегда есть значение |
| `ReplaySubject(n, windowMs?)` | последние `n` значений (по желанию только моложе `windowMs`), затем будущие | кеширование истории, поздние подписчики |
| `AsyncSubject` | только последнее значение и только после `complete` | единственный результат, как у Promise |

`BehaviorSubject` требует начальное значение и отдаёт текущее синхронно через `getValue()` или геттер `value`. Поэтому он — основа простых хранилищ состояния. `ReplaySubject(1)` похож на него, но у него нет начального значения и геттера `value`: до первого `next` подписчик не получит ничего.

```ts
const state = new BehaviorSubject({ count: 0 });
state.subscribe(console.log);                     // { count: 0 } сразу
state.next({ ...state.value, count: state.value.count + 1 });
```

## После завершения

Завершившийся или упавший Subject остановлен навсегда:

- последующий `next` игнорируется;
- новый подписчик завершённого `Subject` или `BehaviorSubject` получает только `complete` — `BehaviorSubject` не повторяет последнее значение после `complete`;
- `ReplaySubject` по-прежнему отдаёт свой буфер, затем `complete`;
- `AsyncSubject` выдаёт последнее значение, затем `complete`;
- новый подписчик упавшего Subject сразу получает ошибку.

## Инкапсуляция через `asObservable`

Если отдать наружу сам Subject, любой потребитель сможет вызвать `next` и испортить состояние. Держите Subject закрытым, а наружу отдавайте представление только для чтения:

```ts
class CartService {
  private readonly items$$ = new BehaviorSubject<Item[]>([]);
  readonly items$ = this.items$$.asObservable();

  add(item: Item) {
    this.items$$.next([...this.items$$.value, item]);
  }
}
```

`asObservable()` возвращает Observable без `next`, и запись идёт только через методы сервиса.

## Когда Subject не нужен

Subject императивен: значения в него отправляют вручную. Если значения приходят из существующего источника — событий, HTTP, таймера, — лучше функции создания и операторы. Желание «перегнать» источник через Subject часто означает, что нужен `share` или `shareReplay`. Subject хорош на границе императивного кода (обработчик клика, API на колбэках) и реактивных потоков.

## Что спрашивают на собеседовании

- Чем Subject отличается от обычного Observable?
- Что получит опоздавший подписчик от `Subject`, `BehaviorSubject`, `ReplaySubject` и `AsyncSubject`?
- Чем `BehaviorSubject` отличается от `ReplaySubject(1)`?
- Зачем отдавать наружу `asObservable()`, а не сам Subject?
