## Промис нельзя отменить

Промис — представление результата только для чтения: владелец промиса может его ждать, но не может остановить работу за ним. Поэтому для отмены нужен отдельный канал от вызывающего кода к операции. Стандартный канал — **`AbortController` / `AbortSignal`**, он есть и в браузерах, и в Node.js.

```js
const controller = new AbortController();
fetch('/api/search?q=js', { signal: controller.signal })
  .then((res) => res.json())
  .catch((error) => {
    if (error.name === 'AbortError') return; // отменено намеренно
    throw error;
  });
controller.abort(); // fetch отклоняется с DOMException AbortError
```

Контроллер — пишущий конец (отменить может только его владелец), сигнал — читающий конец (его можно передать в любое число операций).

## API `AbortSignal`

| Член | Значение |
|---|---|
| `signal.aborted` | `true` после `abort()` |
| `signal.reason` | значение, переданное в `abort(reason)`, или по умолчанию `DOMException` с именем `AbortError` |
| `signal.throwIfAborted()` | бросает `signal.reason`, если сигнал отменён |
| событие `'abort'` | срабатывает один раз при отмене; используйте `{ once: true }` |
| `AbortSignal.timeout(ms)` | сигнал, который сам отменяется через `ms` с `TimeoutError` |
| `AbortSignal.any([s1, s2])` | сигнал, который отменяется, когда отменяется любой из переданных |
| `AbortSignal.abort(reason)` | уже отменённый сигнал |

`abort()` идемпотентен: повторный вызов ничего не делает, причина остаётся первой.

## Как написать отменяемую функцию

Любая асинхронная функция может принимать сигнал. Встроенные API соблюдают такой контракт:

1. Если сигнал уже отменён, сразу отклоните промис с `signal.reason`.
2. Подпишитесь на `'abort'`; при срабатывании остановите работу, освободите ресурсы и отклоните промис с `signal.reason`.
3. Когда работа завершилась обычным образом, снимите обработчик, чтобы он не утекал.

```js
function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}
```

В длинных асинхронных функциях вызывайте `signal.throwIfAborted()` между шагами и передавайте сигнал во все вложенные вызовы (`fetch`, другие функции). Отмена кооперативная: код, игнорирующий сигнал, продолжит работать.

## Таймауты: `race` против сигналов

`Promise.race([work(), timeout(1000)])` заставляет *вызывающий код* перестать ждать, но работа продолжается: запрос всё так же скачивается, запрос к базе всё так же выполняется. Сигнал действительно её останавливает:

```js
// ждём не дольше 5 с и отменяем сам запрос
const res = await fetch(url, { signal: AbortSignal.timeout(5000) });

// отмена пользователем ИЛИ таймаут — что наступит раньше
const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(5000)]);
```

| Подход | Вызывающий код перестаёт ждать | Работа останавливается | Ресурсы освобождаются |
|---|---|---|---|
| `Promise.race` с таймером | да | нет | нет (и таймер нужно очистить) |
| `AbortSignal`, переданный в операцию | да | да, если операция его учитывает | да |

## Типичные сценарии

**Поиск по мере ввода**: отменяйте предыдущий запрос перед новым, чтобы медленный старый ответ не перезаписал более свежий.

```js
let current;
async function search(query) {
  current?.abort();
  current = new AbortController();
  const res = await fetch(`/search?q=${encodeURIComponent(query)}`, { signal: current.signal });
  return res.json();
}
```

**Размонтирование компонента** (очистка в `useEffect` в React): отмените запросы, запущенные компонентом, чтобы их колбэки не трогали состояние размонтированного компонента.

**Снятие многих обработчиков разом**: `addEventListener(type, handler, { signal })` снимает обработчик при отмене сигнала и заменяет список вызовов `removeEventListener`.

## Отличаем отмену от сбоя

Обычно вызывающий код игнорирует отмену и сообщает о настоящих ошибках. Проверяйте `error.name === 'AbortError'` (или `'TimeoutError'` для `AbortSignal.timeout`) либо сравнивайте с `signal.reason`, если передавали свою причину.

## Что спрашивают на собеседовании

- Почему промис нельзя отменить и что добавляет `AbortController`?
- Что должна делать отменяемая функция, если сигнал уже отменён?
- Почему `Promise.race` с таймаутом не останавливает запрос и что его останавливает?
- Как работают `AbortSignal.timeout` и `AbortSignal.any`?
- Как не дать устаревшему ответу перезаписать более свежий в строке поиска?
