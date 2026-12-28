## Чем управляет планировщик

**Планировщик** (scheduler) решает, **когда** выполняется кусок работы, и даёт часы (`now()`). Каждый оператор, связанный со временем, — `interval`, `timer`, `delay`, `debounceTime` — планирует работу через планировщик и принимает его последним аргументом. Именно этот аргумент делает код со временем тестируемым: передайте планировщик виртуального времени, и таймеры перестанут ждать настоящие часы.

```ts
scheduler.schedule(function (state) {
  // работа; `this.schedule(nextState, delay)` перепланирует то же действие
}, delay, state);
```

## Встроенные планировщики

| Планировщик | Когда выполняет работу | На чём построен | Типичное применение |
|---|---|---|---|
| `queueScheduler` | синхронно, но через очередь: вложенная работа ждёт окончания текущей | трамплин | избежать глубокой рекурсии |
| `asapScheduler` | как **microtask**, после текущего синхронного кода | `Promise.resolve().then` | «как можно скорее, но асинхронно» |
| `asyncScheduler` | как **macrotask** после задержки | `setTimeout` / `setInterval` | таймеры; по умолчанию у операторов времени |
| `animationFrameScheduler` | перед следующей перерисовкой браузера | `requestAnimationFrame` | плавные анимации |

С задержкой больше нуля `asapScheduler` и `queueScheduler` ведут себя как `asyncScheduler`.

## Порядок выполнения

```ts
import { of, scheduled, asapScheduler, asyncScheduler, queueScheduler } from 'rxjs';

scheduled(['async'], asyncScheduler).subscribe(console.log);
scheduled(['asap'], asapScheduler).subscribe(console.log);
Promise.resolve('promise').then(console.log);
scheduled(['queue'], queueScheduler).subscribe(console.log);
of('sync').subscribe(console.log);
// queue, sync, asap, promise, async
```

`queue` и `of` выполняются синхронно в порядке подписки. `asap` и Promise — оба microtask и выполняются в порядке постановки в очередь. `async` — macrotask и выполняется последним.

## Планировщики по умолчанию

Функции создания, выдающие фиксированный набор значений (`of`, `from(array)`, `range`), планировщик не используют вовсе — они выдают значения синхронно. Операторы времени (`interval`, `timer`, `delay`, `debounceTime`, `throttleTime`, `bufferTime`) используют `asyncScheduler`. Старая форма `of(1, 2, asyncScheduler)` устарела; вместо неё пишут `scheduled([1, 2], asyncScheduler)`.

## `observeOn` и `subscribeOn`

- `observeOn(scheduler)` перепланирует каждое проходящее через него **уведомление** (`next`, `error`, `complete`). Всё, что ниже по цепочке, выполняется в новом контексте.
- `subscribeOn(scheduler)` планирует саму **подписку** — момент, когда источник начинает работу. Он влияет на то, где стартует источник, а не на то, где доставляются его последующие значения.

```ts
of(1, 2, 3).pipe(observeOn(asapScheduler)).subscribe(console.log);
console.log('after');
// after, 1, 2, 3
```

`observeOn(animationFrameScheduler)` — классический способ отрисовывать значения быстрого источника в моменты, привязанные к кадрам.

## Планировщики в тестах

`TestScheduler` — это `VirtualTimeScheduler`: внутри `testScheduler.run(...)` все операторы, которые использовали бы `asyncScheduler`, работают на виртуальных кадрах, и `delay(1000)` не занимает реального времени. Коду, принимающему явный параметр `scheduler`, можно передать `TestScheduler` напрямую. Поэтому собственные операторы времени должны принимать планировщик аргументом со значением `asyncScheduler` по умолчанию.

## Что спрашивают на собеседовании

- Чем управляет планировщик и зачем операторы времени принимают его аргументом?
- В каком порядке выполняют работу `asapScheduler`, `asyncScheduler`, `queueScheduler` и разрешённый Promise?
- Чем `observeOn` отличается от `subscribeOn`?
- Какой планировщик по умолчанию у `interval` и `debounceTime` и какой у `of`?
