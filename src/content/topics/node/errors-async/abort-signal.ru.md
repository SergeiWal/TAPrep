## Зачем отмена

Promise нельзя отменить: он лишь сообщает о результате работы, которая уже идёт. Но в сервере отмена нужна постоянно: клиент закрыл соединение, истёк таймаут запроса, пользователь начал новый поиск и старый больше не нужен. Если не отменить работу, она продолжит занимать сокеты, память и соединения с базой.

Node.js использует для этого тот же стандарт, что и браузер: **`AbortController`** и **`AbortSignal`**. Контроллер — это «пульт», которым отменяют; сигнал — объект, который передают в операцию, чтобы она узнала об отмене.

```js
const controller = new AbortController();
const { signal } = controller;

fetch('https://api.example.com/report', { signal })
  .then((res) => res.json())
  .catch((err) => {
    if (err.name === 'AbortError') return; // отменили сами — не ошибка
    throw err;
  });

controller.abort(); // fetch отклонится
```

## Устройство сигнала

`AbortSignal` — это `EventTarget` с несколькими полями:

- `signal.aborted` — `true` после отмены;
- `signal.reason` — причина отмены; по умолчанию `DOMException` с именем `'AbortError'`, но в `controller.abort(reason)` можно передать любое значение;
- событие `'abort'` — срабатывает один раз;
- `signal.throwIfAborted()` — бросает `reason`, если сигнал уже отменён. Удобно вызывать между шагами длинной операции.

Контроллер одноразовый: отменённый сигнал нельзя «вернуть». Для новой операции создают новый контроллер.

## Готовые сигналы

**`AbortSignal.timeout(ms)`** возвращает сигнал, который отменится сам через `ms` миллисекунд. Причина у него — `DOMException` с именем `'TimeoutError'`, что позволяет отличить таймаут от ручной отмены:

```js
try {
  const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
} catch (err) {
  if (err.name === 'TimeoutError') return reply(504);
  throw err;
}
```

**`AbortSignal.any([a, b])`** объединяет сигналы: результат отменится, как только отменится любой из входных, и унаследует его `reason`. Типичный случай — «отменить, если клиент ушёл *или* истёк таймаут»:

```js
const signal = AbortSignal.any([req.signal, AbortSignal.timeout(3000)]);
```

## Где Node.js принимает `signal`

Опцию `signal` поддерживает большая часть асинхронного API:

| API | Пример |
|---|---|
| `fetch` | `fetch(url, { signal })` |
| `fs/promises` | `readFile(path, { signal })` |
| `timers/promises` | `setTimeout(1000, value, { signal })` |
| `events` | `once(emitter, 'ready', { signal })` |
| `child_process` | `spawn(cmd, args, { signal })` — процесс получит сигнал завершения |
| `stream` | `pipeline(a, b, { signal })`, `finished(stream, { signal })` |
| `http` | `http.request(url, { signal })` |

Встроенные API Node.js при отмене отклоняют Promise ошибкой с `name === 'AbortError'` и `code === 'ABORT_ERR'`; исходная причина лежит в её `cause`. Проверяйте `name` или `code`, а не `instanceof` конкретного класса.

## Свой отменяемый API

Если вы пишете функцию, которая долго работает, примите `signal` и поддержите три правила:

1. Если сигнал уже отменён до старта — отклониться сразу.
2. Подписаться на `'abort'`, прервать работу и отклониться с `AbortError`.
3. **Отписаться** от `'abort'`, когда работа завершилась сама, — иначе каждый вызов оставит слушатель на долгоживущем сигнале.

```js
function delay(ms, { signal } = {}) {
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

Третье правило часто забывают. Сигнал запроса живёт столько же, сколько запрос, а сигнал приложения — вечно; сотни забытых слушателей дают утечку памяти и предупреждение `MaxListenersExceededWarning`.

## Отмена не откатывает побочные эффекты

Отмена означает «результат больше не нужен», а не «сделай вид, что ничего не было». Если запрос на запись уже ушёл в базу, отмена `fetch` на клиенте его не откатит. Поэтому операции, которые могут прерваться, делают идемпотентными или транзакционными, а отмену используют прежде всего для чтения и вычислений, результат которых можно выбросить.

## Что спрашивают на собеседовании

- Как отменить `fetch` или чтение файла в Node.js?
- Чем причина `AbortSignal.timeout()` отличается от причины `controller.abort()`?
- Как отменить операцию по любому из двух условий: клиент закрыл соединение или истёк таймаут?
- Почему в собственной функции нужно снимать слушатель `'abort'` после успешного завершения?
- Откатывает ли отмена уже выполненные побочные эффекты?
