## `share`: одно выполнение на многих подписчиков

`share()` ставит Subject между источником и подписчиками. Первый подписчик вызывает одну подписку на источник, следующие подключаются к тому же выполнению. Оператор считает ссылки: когда отписывается последний подписчик, он отписывается от источника, а следующий подписчик запустит новое выполнение.

```ts
import { interval, share, take } from 'rxjs';

const ticks$ = interval(1000).pipe(take(5), share());
ticks$.subscribe((v) => console.log('A', v));
setTimeout(() => ticks$.subscribe((v) => console.log('B', v)), 2500);
// B подключается поздно и начинает с 2: таймер общий
```

В RxJS 7 `share` настраивается:

```ts
share({
  connector: () => new ReplaySubject(1), // какой Subject использовать (по умолчанию new Subject())
  resetOnError: true,          // после ошибки следующий подписчик перезапустит источник
  resetOnComplete: true,       // после complete следующий подписчик перезапустит источник
  resetOnRefCountZero: true,   // когда подписчиков не осталось, остановить и позже запустить заново
});
```

Каждая опция `reset*` принимает и функцию, возвращающую уведомитель, например `resetOnRefCountZero: () => timer(1000)`, чтобы источник жил ещё секунду после ухода последнего подписчика.

## `shareReplay`: поделиться и запомнить

`shareReplay({ bufferSize, refCount, windowTime })` — это `share` с `ReplaySubject` внутри: опоздавшие подписчики сразу получают последние `bufferSize` значений. `shareReplay(1)` — классический кеш для HTTP-запроса:

```ts
const config$ = http.get('/config').pipe(shareReplay({ bufferSize: 1, refCount: true }));
```

## Подводные камни

| Ловушка | Что происходит |
|---|---|
| `shareReplay(1)` без `refCount` (по умолчанию `refCount: false`) на бесконечном источнике | когда все подписчики ушли, подписка на источник **остаётся** навсегда — утечка таймеров, сокетов и памяти, которую они держат |
| `refCount: true` с завершённым источником | нормально: завершённому источнику нечего удерживать, а буфер обслуживает поздних подписчиков |
| Ошибка | не кешируется: внутренний `ReplaySubject` сбрасывается, и следующий подписчик снова подписывается на источник |
| `shareReplay` перед операторами, которые выполняются для каждого подписчика | каждый подписчик всё равно выполняет свою часть цепочки ниже; ставьте его после дорогой части |

Практическое правило: используйте `shareReplay({ bufferSize: 1, refCount: true })`, если только вы сознательно не хотите, чтобы источник пережил своих подписчиков, — например, для кеша на всё приложение, который должен сохраниться, пока ни один компонент не слушает.

## `connectable` и ручное подключение

Иногда нужно управлять тем, **когда** запустится общее выполнение, — например, после того как все подписчики готовы. `connectable(source, { connector, resetOnDisconnect })` возвращает Observable, который не подписывается на источник, пока вы не вызовете `connect()`:

```ts
import { connectable, Subject } from 'rxjs';

const shared = connectable(source$, { connector: () => new Subject() });
shared.subscribe(a);
shared.subscribe(b);
const connection = shared.connect(); // источник запускается сейчас
// позже: connection.unsubscribe();
```

Оператор `connect(selector)` — вариант с ограниченной областью: внутри `selector` вы получаете multicast-копию источника и можете подписаться на неё несколько раз; подключение происходит после того, как селектор всё подготовил.

## Чем заменили старые операторы

| RxJS 6 | RxJS 7 |
|---|---|
| `multicast(new Subject())`, `publish()` | `connectable(source)` или `share()` |
| `publish(), refCount()` | `share()` |
| `publishReplay(1), refCount()` | `shareReplay({ bufferSize: 1, refCount: true })` |
| `publishBehavior(v)` | `connectable(source, { connector: () => new BehaviorSubject(v) })` |

## Что спрашивают на собеседовании

- Что делает `share()`, когда число подписчиков падает до нуля, а потом снова растёт?
- Почему `shareReplay(1)` может приводить к утечке и какая опция это исправляет?
- Повторяет ли `shareReplay` ошибки?
- Когда нужен `connectable`, а не `share`?
