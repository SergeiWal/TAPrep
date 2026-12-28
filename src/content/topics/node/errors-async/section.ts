import type { SectionDef } from '../../../types';

export const errorsAsync: SectionDef = {
  id: 'errors-async',
  title: { ru: 'Обработка ошибок и отмена', en: 'Error handling and cancellation' },
  summary: {
    ru: 'Операционные ошибки и баги, три канала доставки ошибки, необработанные отклонения, graceful shutdown и отмена через AbortSignal.',
    en: 'Operational errors and bugs, the three channels an error travels through, unhandled rejections, graceful shutdown and cancellation with AbortSignal.',
  },
  articles: [
    {
      id: 'error-classes',
      title: { ru: 'Виды ошибок и способы их доставки', en: 'Kinds of errors and how they are delivered' },
      summary: {
        ru: 'Операционные ошибки против ошибок программиста, поля Error, собственные классы и cause, throw, колбэки и промисы.',
        en: 'Operational errors versus programmer errors, Error fields, custom classes and cause, throw, callbacks and promises.',
      },
      sources: [
        { title: 'Node.js — Errors', url: 'https://nodejs.org/api/errors.html' },
        { title: 'Node.js — Asynchronous programming and callbacks (Learn)', url: 'https://nodejs.org/en/learn/asynchronous-work/javascript-asynchronous-programming-and-callbacks' },
        { title: 'MDN — Error: cause', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/cause' },
      ],
      quiz: [
        {
          id: 'try-catch-callback',
          kind: 'single',
          prompt: {
            ru: 'Файла `missing.json` нет. Что произойдёт?\n\n```js\ntry {\n  fs.readFile(\'missing.json\', (err, data) => {\n    if (err) console.log(\'callback\', err.code);\n  });\n} catch (e) {\n  console.log(\'catch\');\n}\n```',
            en: 'The file `missing.json` does not exist. What happens?\n\n```js\ntry {\n  fs.readFile(\'missing.json\', (err, data) => {\n    if (err) console.log(\'callback\', err.code);\n  });\n} catch (e) {\n  console.log(\'catch\');\n}\n```',
          },
          options: [
            { id: 'a', text: '`catch`' },
            { id: 'b', text: '`callback ENOENT`' },
            { id: 'c', text: '`catch`, `callback ENOENT`' },
            { id: 'd', text: { ru: 'Процесс падает с `uncaughtException`', en: 'The process crashes with `uncaughtException`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`fs.readFile` возвращается сразу, поэтому `try` завершается без исключения. Ошибка приходит позже, в другом тике, первым аргументом колбэка. `try/catch` ловит только синхронные исключения.',
            en: '`fs.readFile` returns immediately, so the `try` finishes without an exception. The error arrives later, on another tick, as the first callback argument. `try/catch` only catches synchronous exceptions.',
          },
          difficulty: 1,
        },
        {
          id: 'operational-errors',
          kind: 'multiple',
          prompt: { ru: 'Какие ошибки относятся к операционным?', en: 'Which errors are operational?' },
          options: [
            { id: 'a', text: { ru: '`ECONNREFUSED` при подключении к базе', en: '`ECONNREFUSED` when connecting to the database' } },
            { id: 'b', text: { ru: '`ENOENT` для пути, который прислал пользователь', en: '`ENOENT` for a path a user sent' } },
            { id: 'c', text: { ru: '`TypeError: Cannot read properties of undefined` в обработчике', en: '`TypeError: Cannot read properties of undefined` in a handler' } },
            { id: 'd', text: { ru: 'Таймаут запроса к внешнему API', en: 'A timeout of a request to an external API' } },
            { id: 'e', text: { ru: '`ERR_INVALID_ARG_TYPE`: в функцию передали число вместо строки', en: '`ERR_INVALID_ARG_TYPE`: a number was passed instead of a string' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Недоступная база, отсутствующий файл и таймаут — реакция внешнего мира на корректный код, их обрабатывают. `TypeError` от чтения `undefined` и неверный тип аргумента — баги в коде: их не обрабатывают, а исправляют.',
            en: 'An unreachable database, a missing file and a timeout are the outside world reacting to correct code; they are handled. A `TypeError` from reading `undefined` and a wrong argument type are bugs in the code: they are fixed, not handled.',
          },
          difficulty: 1,
        },
        {
          id: 'compare-by-code',
          kind: 'single',
          prompt: {
            ru: 'Почему системную ошибку проверяют через `err.code === \'ENOENT\'`, а не через `err.message.includes(\'no such file\')`?',
            en: 'Why is a system error checked with `err.code === \'ENOENT\'` rather than `err.message.includes(\'no such file\')`?',
          },
          options: [
            { id: 'a', text: { ru: '`code` — стабильный идентификатор, а текст `message` может меняться между версиями', en: '`code` is a stable identifier, while the `message` text may change between versions' } },
            { id: 'b', text: { ru: 'У системных ошибок нет поля `message`', en: 'System errors have no `message` field' } },
            { id: 'c', text: { ru: 'Сравнение строк по `code` быстрее, и это главная причина', en: 'Comparing `code` strings is faster, and that is the main reason' } },
            { id: 'd', text: { ru: '`message` доступен только в синхронных API', en: '`message` is only available in synchronous APIs' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Документация Node.js гарантирует стабильность `code`, а текст сообщения считается деталью реализации и может уточняться. `message` у системных ошибок есть, просто опираться на него ненадёжно.',
            en: 'The Node.js documentation guarantees `code` is stable, while the message text is an implementation detail that may be reworded. System errors do have a `message`; relying on it is simply fragile.',
          },
          difficulty: 1,
        },
        {
          id: 'return-without-await',
          kind: 'single',
          prompt: {
            ru: '`fetchData()` возвращает отклонённый Promise. Чем завершится `load()`?\n\n```js\nasync function load() {\n  try {\n    return fetchData();\n  } catch (err) {\n    return \'fallback\';\n  }\n}\n```',
            en: '`fetchData()` returns a rejected Promise. How does `load()` settle?\n\n```js\nasync function load() {\n  try {\n    return fetchData();\n  } catch (err) {\n    return \'fallback\';\n  }\n}\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Выполнится со значением `\'fallback\'`', en: 'Fulfils with `\'fallback\'`' } },
            { id: 'b', text: { ru: 'Отклонится с ошибкой `fetchData`', en: 'Rejects with the error from `fetchData`' } },
            { id: 'c', text: { ru: 'Выполнится со значением `undefined`', en: 'Fulfils with `undefined`' } },
            { id: 'd', text: { ru: 'Бросит исключение синхронно', en: 'Throws synchronously' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Без `await` функция возвращает Promise как есть, и блок `try` завершается без исключения. Отклонение происходит уже вне `try`, поэтому `catch` не выполняется. `return await fetchData()` исправит это.',
            en: 'Without `await` the function returns the Promise as is and the `try` block finishes without an exception. The rejection happens outside the `try`, so `catch` never runs. `return await fetchData()` fixes it.',
          },
          difficulty: 2,
        },
        {
          id: 'error-cause',
          kind: 'single',
          prompt: {
            ru: 'Где окажется исходная ошибка `err`?\n\n```js\nconst wrapped = new Error(\'Database unavailable\', { cause: err });\n```',
            en: 'Where does the original error `err` end up?\n\n```js\nconst wrapped = new Error(\'Database unavailable\', { cause: err });\n```',
          },
          options: [
            { id: 'a', text: '`wrapped.cause`' },
            { id: 'b', text: '`wrapped.inner`' },
            { id: 'c', text: { ru: 'Только в тексте `wrapped.stack`', en: 'Only in the text of `wrapped.stack`' } },
            { id: 'd', text: { ru: 'Нигде: второй аргумент игнорируется', en: 'Nowhere: the second argument is ignored' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Опция `cause` (ES2022) сохраняет исходную ошибку в свойстве `cause`. Так в логе сохраняется вся цепочка причин; поля `inner` у `Error` нет.',
            en: 'The `cause` option (ES2022) stores the original error in the `cause` property, so the log keeps the whole chain of causes. `Error` has no `inner` field.',
          },
          difficulty: 1,
        },
        {
          id: 'callback-rules',
          kind: 'multiple',
          prompt: { ru: 'Какие правила верны для API в стиле error-first callback?', en: 'Which rules hold for an error-first callback API?' },
          options: [
            { id: 'a', text: { ru: 'Первый аргумент колбэка — ошибка или `null`', en: 'The first callback argument is an error or `null`' } },
            { id: 'b', text: { ru: 'Колбэк вызывается ровно один раз', en: 'The callback is called exactly once' } },
            { id: 'c', text: { ru: 'Об ошибке внутри асинхронной части сообщают через `throw`', en: 'An error in the asynchronous part is reported with `throw`' } },
            { id: 'd', text: { ru: 'После `callback(err)` нужен `return`, чтобы не вызвать колбэк повторно', en: 'A `return` after `callback(err)` prevents a second call of the callback' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Ошибка идёт первым аргументом, колбэк вызывается один раз, а `return` после `callback(err)` защищает от двойного вызова. `throw` в асинхронной части никто не поймает — получится `uncaughtException`.',
            en: 'The error goes first, the callback is called once, and a `return` after `callback(err)` guards against a double call. A `throw` in the asynchronous part is caught by nobody and becomes an `uncaughtException`.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'promisify',
          title: { ru: 'Свой promisify', en: 'Your own promisify' },
          description: {
            ru: 'Напишите `promisify(fn)` — аналог `util.promisify`. Он принимает функцию в стиле error-first callback (колбэк — последний аргумент) и возвращает функцию, которая:\n\n- передаёт все аргументы в `fn` и добавляет колбэк последним;\n- выполняет Promise со значением, если колбэк получил `(null, value)`;\n- отклоняет Promise, если колбэк получил ошибку;\n- сохраняет `this`, с которым её вызвали;\n- отклоняет Promise, если `fn` бросила исключение синхронно.',
            en: 'Write `promisify(fn)`, an analogue of `util.promisify`. It takes an error-first callback function (the callback is the last argument) and returns a function that:\n\n- passes all arguments to `fn` and appends the callback last;\n- fulfils with the value when the callback receives `(null, value)`;\n- rejects when the callback receives an error;\n- keeps the `this` it was called with;\n- rejects when `fn` throws synchronously.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function promisify(fn) {\n  // your code\n}\n',
          solution:
            'function promisify(fn) {\n  return function (...args) {\n    return new Promise((resolve, reject) => {\n      const callback = (err, value) => (err ? reject(err) : resolve(value));\n      try {\n        fn.apply(this, [...args, callback]);\n      } catch (err) {\n        reject(err);\n      }\n    });\n  };\n}\n',
          tests: `
const add = (a, b, cb) => setTimeout(() => cb(null, a + b), 1);
const fail = (cb) => setTimeout(() => cb(new Error('boom')), 1);

test('fulfils with the callback value', async () => {
  await expect(promisify(add)(2, 3)).resolves.toBe(5);
});

test('rejects with the callback error', async () => {
  await expect(promisify(fail)()).rejects.toHaveProperty('message', 'boom');
});

test('keeps this', async () => {
  const counter = {
    value: 7,
    read: promisify(function (cb) {
      cb(null, this.value);
    }),
  };
  await expect(counter.read()).resolves.toBe(7);
});

test('rejects on a synchronous throw', async () => {
  const broken = () => {
    throw new TypeError('bad');
  };
  await expect(promisify(broken)()).rejects.toHaveProperty('message', 'bad');
});

test('a null error with no value fulfils with undefined', async () => {
  const done = (cb) => cb(null);
  await expect(promisify(done)()).resolves.toBeUndefined();
});
`,
          hints: [
            {
              ru: 'Верните обычную функцию (не стрелочную), чтобы получить `this`, и вызовите `fn.apply(this, [...args, callback])` внутри `new Promise`.',
              en: 'Return a regular function (not an arrow) to get `this`, and call `fn.apply(this, [...args, callback])` inside `new Promise`.',
            },
          ],
        },
      ],
    },
    {
      id: 'unhandled-rejections',
      title: { ru: 'Необработанные ошибки и graceful shutdown', en: 'Unhandled errors and graceful shutdown' },
      summary: {
        ru: 'uncaughtException и unhandledRejection, режим --unhandled-rejections, почему процесс должен падать и как корректно остановиться по SIGTERM.',
        en: 'uncaughtException and unhandledRejection, the --unhandled-rejections mode, why the process should crash and how to stop cleanly on SIGTERM.',
      },
      sources: [
        { title: 'Node.js — process: uncaughtException', url: 'https://nodejs.org/api/process.html#event-uncaughtexception' },
        { title: 'Node.js — process: unhandledRejection', url: 'https://nodejs.org/api/process.html#event-unhandledrejection' },
        { title: 'Node.js — CLI: --unhandled-rejections', url: 'https://nodejs.org/api/cli.html#--unhandled-rejectionsmode' },
        { title: 'Node.js — http: server.close()', url: 'https://nodejs.org/api/http.html#serverclosecallback' },
      ],
      quiz: [
        {
          id: 'default-mode',
          kind: 'single',
          prompt: {
            ru: 'Node.js 20, флаги не заданы, слушателей `unhandledRejection` нет. Что произойдёт?\n\n```js\nPromise.reject(new Error(\'lost\'));\nsetTimeout(() => console.log(\'still alive\'), 100);\n```',
            en: 'Node.js 20, no flags, no `unhandledRejection` listeners. What happens?\n\n```js\nPromise.reject(new Error(\'lost\'));\nsetTimeout(() => console.log(\'still alive\'), 100);\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Процесс падает с кодом `1`, `still alive` не выводится', en: 'The process crashes with code `1`; `still alive` is never printed' } },
            { id: 'b', text: { ru: 'Печатается предупреждение, затем `still alive`', en: 'A warning is printed, then `still alive`' } },
            { id: 'c', text: { ru: 'Ничего не печатается, затем `still alive`', en: 'Nothing is printed, then `still alive`' } },
            { id: 'd', text: { ru: 'Отклонение откладывается до срабатывания таймера', en: 'The rejection is postponed until the timer fires' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'С Node.js 15 режим по умолчанию — `throw`: необработанное отклонение без слушателя превращается в непойманное исключение, и процесс завершается с кодом `1` до таймера. Предупреждение без падения — поведение старых версий или режима `warn`.',
            en: 'Since Node.js 15 the default mode is `throw`: an unhandled rejection with no listener becomes an uncaught exception and the process exits with code `1` before the timer. A warning without a crash is the old behaviour or the `warn` mode.',
          },
          difficulty: 2,
        },
        {
          id: 'why-crash',
          kind: 'single',
          prompt: {
            ru: 'Почему документация не рекомендует продолжать работу после `uncaughtException`?',
            en: 'Why does the documentation advise against continuing after `uncaughtException`?',
          },
          options: [
            { id: 'a', text: { ru: 'Исключение могло прервать операцию посередине, и состояние процесса ненадёжно', en: 'The exception may have interrupted an operation halfway, so the process state is unreliable' } },
            { id: 'b', text: { ru: 'V8 запрещает выполнять код после этого события', en: 'V8 forbids running code after this event' } },
            { id: 'c', text: { ru: 'Обработчик замедляет event loop', en: 'The handler slows down the event loop' } },
            { id: 'd', text: { ru: 'После события перестают работать таймеры', en: 'Timers stop working after the event' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Код может продолжить выполняться, но незавершённые блокировки, транзакции и полуоткрытые ресурсы делают состояние неопределённым. Безопасно записать лог, выйти и позволить супервизору поднять чистый процесс. Технического запрета V8 нет.',
            en: 'Code can keep running, but unreleased locks, unfinished transactions and half-open resources leave the state undefined. The safe path is to log, exit and let a supervisor start a clean process. V8 imposes no technical ban.',
          },
          difficulty: 1,
        },
        {
          id: 'shutdown-order',
          kind: 'single',
          prompt: { ru: 'В каком порядке HTTP-сервис должен останавливаться по SIGTERM?', en: 'In what order should an HTTP service stop on SIGTERM?' },
          options: [
            { id: 'a', text: { ru: 'Закрыть пул БД → перестать принимать соединения → дождаться запросов → выйти', en: 'Close the DB pool → stop accepting connections → wait for requests → exit' } },
            { id: 'b', text: { ru: 'Перестать принимать соединения → дождаться текущих запросов → закрыть пул БД → выйти', en: 'Stop accepting connections → wait for current requests → close the DB pool → exit' } },
            { id: 'c', text: { ru: 'Сразу `process.exit(0)` — оркестратор всё равно перезапустит', en: 'Call `process.exit(0)` right away — the orchestrator restarts it anyway' } },
            { id: 'd', text: { ru: 'Дождаться текущих запросов, продолжая принимать новые, → выйти', en: 'Wait for current requests while still accepting new ones → exit' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Сначала прекращают приём новой работы, затем дожидаются текущей, и только потом освобождают ресурсы, которые эта работа использует. Если закрыть пул первым, запросы в полёте упадут; немедленный выход обрывает их совсем.',
            en: 'First stop taking new work, then wait for the current work, and only then release the resources that work uses. Closing the pool first fails in-flight requests; exiting at once cuts them off entirely.',
          },
          difficulty: 1,
        },
        {
          id: 'shell-form-signal',
          kind: 'single',
          prompt: {
            ru: 'В приложении есть обработчик SIGTERM, но `docker stop` каждый раз ждёт 10 секунд и убивает контейнер. В Dockerfile: `CMD node server.js`. Какая причина наиболее вероятна?',
            en: 'The app has a SIGTERM handler, yet `docker stop` always waits 10 seconds and kills the container. The Dockerfile says `CMD node server.js`. What is the most likely cause?',
          },
          options: [
            { id: 'a', text: { ru: 'Shell-форма запускает `/bin/sh -c`, и сигнал получает оболочка, а не Node.js', en: 'The shell form runs `/bin/sh -c`, so the shell, not Node.js, receives the signal' } },
            { id: 'b', text: { ru: 'Docker сначала посылает SIGKILL, а SIGTERM — потом', en: 'Docker sends SIGKILL first and SIGTERM afterwards' } },
            { id: 'c', text: { ru: 'Node.js не умеет обрабатывать SIGTERM', en: 'Node.js cannot handle SIGTERM' } },
            { id: 'd', text: { ru: 'Обработчик SIGTERM работает только в режиме cluster', en: 'A SIGTERM handler only works in cluster mode' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Документация Docker предупреждает: в shell-форме исполняемый файл не является PID 1 и не получает сигналы Unix. Exec-форма `CMD ["node", "server.js"]` делает Node.js PID 1. Docker посылает SIGTERM первым и SIGKILL только по истечении отсрочки.',
            en: 'The Docker documentation warns that with the shell form the executable is not PID 1 and does not receive Unix signals. The exec form `CMD ["node", "server.js"]` makes Node.js PID 1. Docker sends SIGTERM first and SIGKILL only after the grace period.',
          },
          difficulty: 2,
        },
        {
          id: 'exit-vs-exitcode',
          kind: 'multiple',
          prompt: { ru: 'Что верно про `process.exit()` и `process.exitCode`?', en: 'What is true about `process.exit()` and `process.exitCode`?' },
          options: [
            { id: 'a', text: { ru: '`process.exit()` завершает процесс немедленно, даже если есть запланированные колбэки', en: '`process.exit()` ends the process immediately, even with callbacks still scheduled' } },
            { id: 'b', text: { ru: 'Асинхронная запись в stdout-pipe может потеряться при `process.exit()`', en: 'An asynchronous write to a stdout pipe may be lost on `process.exit()`' } },
            { id: 'c', text: { ru: '`process.exitCode = 1` сразу останавливает процесс', en: '`process.exitCode = 1` stops the process at once' } },
            { id: 'd', text: { ru: '`process.exit()` сначала дожидается всех `setTimeout`', en: '`process.exit()` first waits for all `setTimeout` callbacks' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: '`process.exit()` обрывает event loop: ожидающие таймеры и незавершённая асинхронная запись теряются. `exitCode` лишь задаёт код, с которым процесс завершится, когда event loop опустеет сам.',
            en: '`process.exit()` cuts the event loop off: pending timers and unfinished asynchronous writes are lost. `exitCode` only sets the code the process exits with once the event loop drains on its own.',
          },
          difficulty: 2,
        },
        {
          id: 'uncatchable-signal',
          kind: 'single',
          prompt: { ru: 'Какой сигнал процесс не может перехватить обработчиком?', en: 'Which signal can a process not catch with a handler?' },
          options: [
            { id: 'a', text: '`SIGTERM`' },
            { id: 'b', text: '`SIGINT`' },
            { id: 'c', text: '`SIGKILL`' },
            { id: 'd', text: '`SIGHUP`' },
          ],
          correct: ['c'],
          explanation: {
            ru: '`SIGKILL` (как и `SIGSTOP`) обрабатывает ядро, процесс не получает шанса отреагировать. Поэтому оркестратор сначала шлёт перехватываемый `SIGTERM` и даёт время на корректную остановку.',
            en: '`SIGKILL` (like `SIGSTOP`) is handled by the kernel; the process gets no chance to react. That is why an orchestrator sends the catchable `SIGTERM` first and allows time for a clean stop.',
          },
          difficulty: 1,
        },
      ],
    },
    {
      id: 'abort-signal',
      title: { ru: 'Отмена операций: AbortController и AbortSignal', en: 'Cancelling operations: AbortController and AbortSignal' },
      summary: {
        ru: 'Как устроены AbortController и AbortSignal, AbortSignal.timeout и any, где Node.js принимает signal и как написать свой отменяемый API.',
        en: 'How AbortController and AbortSignal work, AbortSignal.timeout and any, where Node.js accepts a signal and how to write your own cancellable API.',
      },
      sources: [
        { title: 'Node.js — Globals: AbortController', url: 'https://nodejs.org/api/globals.html#class-abortcontroller' },
        { title: 'Node.js — Globals: AbortSignal', url: 'https://nodejs.org/api/globals.html#class-abortsignal' },
        { title: 'Node.js — Errors: AbortError', url: 'https://nodejs.org/api/errors.html#class-aborterror' },
        { title: 'Node.js — Timers Promises API', url: 'https://nodejs.org/api/timers.html#timers-promises-api' },
      ],
      quiz: [
        {
          id: 'timeout-reason',
          kind: 'single',
          prompt: {
            ru: 'Какое `name` у `signal.reason` после срабатывания `AbortSignal.timeout(100)`?',
            en: 'What is the `name` of `signal.reason` after `AbortSignal.timeout(100)` fires?',
          },
          options: [
            { id: 'a', text: "'AbortError'" },
            { id: 'b', text: "'TimeoutError'" },
            { id: 'c', text: "'RangeError'" },
            { id: 'd', text: "'ETIMEDOUT'" },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Сигнал таймаута отменяется с `DOMException` по имени `TimeoutError`, а `controller.abort()` без аргумента — с `AbortError`. Так таймаут можно отличить от ручной отмены, например чтобы ответить `504`.',
            en: 'A timeout signal aborts with a `DOMException` named `TimeoutError`, while `controller.abort()` without an argument uses `AbortError`. That lets you tell a timeout from a manual abort, for example to answer `504`.',
          },
          difficulty: 2,
        },
        {
          id: 'signal-any',
          kind: 'single',
          prompt: {
            ru: 'Когда отменится `AbortSignal.any([req.signal, AbortSignal.timeout(3000)])`?',
            en: 'When does `AbortSignal.any([req.signal, AbortSignal.timeout(3000)])` abort?',
          },
          options: [
            { id: 'a', text: { ru: 'Когда отменятся оба сигнала', en: 'When both signals have aborted' } },
            { id: 'b', text: { ru: 'Когда отменится любой из сигналов', en: 'When either signal aborts' } },
            { id: 'c', text: { ru: 'Только через 3 секунды', en: 'Only after 3 seconds' } },
            { id: 'd', text: { ru: 'Никогда: сигналы нельзя комбинировать', en: 'Never: signals cannot be combined' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`AbortSignal.any()` отменяется при первой отмене любого входного сигнала и берёт его `reason`. Это «ИЛИ», а не «И».',
            en: '`AbortSignal.any()` aborts on the first abort of any input signal and takes over its `reason`. It is an OR, not an AND.',
          },
          difficulty: 1,
        },
        {
          id: 'own-api-rules',
          kind: 'multiple',
          prompt: {
            ru: 'Вы пишете функцию, которая принимает `{ signal }`. Что она должна делать?',
            en: 'You write a function that accepts `{ signal }`. What should it do?',
          },
          options: [
            { id: 'a', text: { ru: 'Сразу отклониться, если `signal.aborted` уже `true`', en: 'Reject at once if `signal.aborted` is already `true`' } },
            { id: 'b', text: { ru: 'Снять слушатель `abort`, когда работа завершилась сама', en: 'Remove its `abort` listener when the work completes on its own' } },
            { id: 'c', text: { ru: 'Проверить сигнал только в начале и дальше его игнорировать', en: 'Check the signal only at the start and ignore it afterwards' } },
            { id: 'd', text: { ru: 'При отмене выполниться со значением `undefined`, чтобы не было ошибок', en: 'On abort fulfil with `undefined` so there are no errors' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Функция отклоняется сразу для уже отменённого сигнала, реагирует на `abort` во время работы и снимает слушатель после успеха, чтобы не копить его на долгоживущем сигнале. Тихое `undefined` маскирует отмену: вызывающий не отличит её от результата.',
            en: 'The function rejects at once for an already aborted signal, reacts to `abort` while working and removes the listener after success so it does not pile up on a long-lived signal. A silent `undefined` hides the abort: the caller cannot tell it from a result.',
          },
          difficulty: 2,
        },
        {
          id: 'reuse-controller',
          kind: 'single',
          prompt: {
            ru: 'После `controller.abort()` нужно выполнить следующий запрос с возможностью отмены. Как поступить?',
            en: 'After `controller.abort()` you need to make the next request cancellable. What do you do?',
          },
          options: [
            { id: 'a', text: '`controller.reset()`' },
            { id: 'b', text: '`controller.signal.aborted = false`' },
            { id: 'c', text: { ru: 'Создать новый `AbortController`', en: 'Create a new `AbortController`' } },
            { id: 'd', text: '`controller.abort(false)`' },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Контроллер одноразовый: `aborted` доступно только для чтения, метода `reset()` нет, а повторный `abort()` ничего не меняет. Каждой новой операции нужен новый контроллер.',
            en: 'A controller is single-use: `aborted` is read-only, there is no `reset()` method and a second `abort()` changes nothing. Each new operation needs a new controller.',
          },
          difficulty: 1,
        },
        {
          id: 'core-abort-error',
          kind: 'single',
          prompt: {
            ru: 'Чем завершится `p`?\n\n```js\nimport { setTimeout as delay } from \'node:timers/promises\';\nconst ac = new AbortController();\nconst p = delay(1000, \'done\', { signal: ac.signal });\nac.abort();\n```',
            en: 'How does `p` settle?\n\n```js\nimport { setTimeout as delay } from \'node:timers/promises\';\nconst ac = new AbortController();\nconst p = delay(1000, \'done\', { signal: ac.signal });\nac.abort();\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Отклонится ошибкой с `name === \'AbortError\'` и `code === \'ABORT_ERR\'`', en: 'Rejects with an error whose `name === \'AbortError\'` and `code === \'ABORT_ERR\'`' } },
            { id: 'b', text: { ru: 'Выполнится со значением `\'done\'` через секунду', en: 'Fulfils with `\'done\'` after a second' } },
            { id: 'c', text: { ru: 'Выполнится сразу со значением `undefined`', en: 'Fulfils at once with `undefined`' } },
            { id: 'd', text: { ru: 'Отклонится ошибкой `TimeoutError`', en: 'Rejects with a `TimeoutError`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Встроенные API Node.js при отмене отклоняются `AbortError` с кодом `ABORT_ERR`, а причину кладут в `cause`. `TimeoutError` — причина у `AbortSignal.timeout()`, здесь же отменили вручную.',
            en: 'Built-in Node.js APIs reject with an `AbortError` with code `ABORT_ERR` on cancellation and put the reason in `cause`. `TimeoutError` is the reason of `AbortSignal.timeout()`; here the abort was manual.',
          },
          difficulty: 2,
        },
        {
          id: 'abort-side-effects',
          kind: 'single',
          prompt: {
            ru: 'POST-запрос на списание уже дошёл до сервера, после чего клиент вызвал `controller.abort()`. Что со списанием?',
            en: 'A POST request for a charge has already reached the server, and then the client calls `controller.abort()`. What about the charge?',
          },
          options: [
            { id: 'a', text: { ru: 'Сервер может его выполнить: отмена на клиенте не откатывает побочные эффекты', en: 'The server may still perform it: a client-side abort does not undo side effects' } },
            { id: 'b', text: { ru: 'Оно гарантированно откатится', en: 'It is guaranteed to be rolled back' } },
            { id: 'c', text: { ru: 'Сервер получит ошибку `AbortError` и откатит транзакцию', en: 'The server receives an `AbortError` and rolls the transaction back' } },
            { id: 'd', text: { ru: 'Запрос повторится автоматически', en: 'The request is retried automatically' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Отмена означает, что клиенту больше не нужен ответ; сервер мог уже выполнить работу. Поэтому такие операции делают идемпотентными (ключ идемпотентности) или транзакционными на стороне сервера.',
            en: 'An abort means the client no longer needs the answer; the server may have done the work already. That is why such operations are made idempotent (an idempotency key) or transactional on the server side.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'abortable',
          title: { ru: 'Отменяемое ожидание', en: 'Abortable wait' },
          description: {
            ru: 'Напишите `abortable(promise, signal)`. Функция возвращает Promise, который:\n\n- завершается так же, как `promise` (значением или ошибкой), если сигнал не отменён;\n- отклоняется ошибкой с `name === \'AbortError\'` и `cause === signal.reason`, если сигнал отменили раньше;\n- отклоняется сразу, если `signal.aborted` уже `true`;\n- снимает свой слушатель `abort` с сигнала, когда `promise` завершился первым.',
            en: 'Write `abortable(promise, signal)`. It returns a Promise that:\n\n- settles like `promise` (value or error) when the signal is not aborted;\n- rejects with an error whose `name === \'AbortError\'` and `cause === signal.reason` when the signal aborts first;\n- rejects at once when `signal.aborted` is already `true`;\n- removes its `abort` listener from the signal when `promise` settles first.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function abortable(promise, signal) {\n  return promise;\n}\n',
          solution:
            "function abortable(promise, signal) {\n  const abortError = () => {\n    const error = new Error('The operation was aborted');\n    error.name = 'AbortError';\n    error.cause = signal.reason;\n    return error;\n  };\n  if (signal.aborted) return Promise.reject(abortError());\n  return new Promise((resolve, reject) => {\n    const onAbort = () => reject(abortError());\n    signal.addEventListener('abort', onAbort, { once: true });\n    promise.then(\n      (value) => {\n        signal.removeEventListener('abort', onAbort);\n        resolve(value);\n      },\n      (error) => {\n        signal.removeEventListener('abort', onAbort);\n        reject(error);\n      },\n    );\n  });\n}\n",
          tests: `
const later = (value, ms) => new Promise((resolve) => setTimeout(() => resolve(value), ms));

test('settles like the promise when not aborted', async () => {
  const controller = new AbortController();
  await expect(abortable(later('ok', 5), controller.signal)).resolves.toBe('ok');
  await expect(abortable(Promise.reject(new Error('fail')), controller.signal)).rejects.toHaveProperty('message', 'fail');
});

test('rejects with AbortError when aborted first', async () => {
  const controller = new AbortController();
  const result = abortable(later('late', 100), controller.signal);
  setTimeout(() => controller.abort('user left'), 5);
  const error = await result.catch((e) => e);
  expect(error.name).toBe('AbortError');
  expect(error.cause).toBe('user left');
});

test('rejects at once for an already aborted signal', async () => {
  const controller = new AbortController();
  controller.abort('early');
  let settled = false;
  const result = abortable(later('late', 100), controller.signal).catch((e) => {
    settled = true;
    return e;
  });
  await sleep(10);
  expect(settled).toBe(true);
  expect((await result).name).toBe('AbortError');
});

test('removes its listener when the promise wins', async () => {
  const controller = new AbortController();
  const signal = controller.signal;
  const added = [];
  const removed = [];
  const add = signal.addEventListener.bind(signal);
  const remove = signal.removeEventListener.bind(signal);
  signal.addEventListener = (type, listener, options) => {
    added.push(listener);
    add(type, listener, options);
  };
  signal.removeEventListener = (type, listener, options) => {
    removed.push(listener);
    remove(type, listener, options);
  };
  await abortable(later(1, 1), signal);
  await abortable(later(2, 1), signal);
  expect(added).toHaveLength(2);
  expect(removed).toEqual(added);
});
`,
          hints: [
            {
              ru: 'Подпишитесь на `abort` с `{ once: true }` и в обоих обработчиках `promise.then(...)` вызывайте `removeEventListener` с той же функцией.',
              en: 'Listen for `abort` with `{ once: true }` and call `removeEventListener` with the same function in both `promise.then(...)` handlers.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'right-reaction',
      kind: 'multiple',
      prompt: { ru: 'Какие реакции на ошибку в HTTP-сервисе правильные?', en: 'Which reactions to an error in an HTTP service are right?' },
      options: [
        { id: 'a', text: { ru: '`TimeoutError` при запросе к внешнему API — ответить `504` и продолжить работу', en: 'A `TimeoutError` calling an external API — answer `504` and keep serving' } },
        { id: 'b', text: { ru: '`TypeError` из кода обработчика дошёл до `uncaughtException` — записать лог и завершить процесс', en: 'A `TypeError` from handler code reached `uncaughtException` — log it and exit the process' } },
        { id: 'c', text: { ru: 'Повесить пустой обработчик `unhandledRejection`, чтобы процесс не падал', en: 'Install an empty `unhandledRejection` handler so the process never crashes' } },
        { id: 'd', text: { ru: '`ECONNRESET` от базы — повторить запрос ограниченное число раз', en: '`ECONNRESET` from the database — retry a limited number of times' } },
      ],
      correct: ['a', 'b', 'd'],
      explanation: {
        ru: 'Таймаут и сброс соединения — операционные ошибки: их обрабатывают ответом или ограниченным повтором. Баг, дошедший до глобального обработчика, требует перезапуска. Пустой обработчик `unhandledRejection` прячет и баги, и потерянные операционные ошибки.',
        en: 'A timeout and a reset connection are operational errors: they are handled with a response or a limited retry. A bug that reached the global handler calls for a restart. An empty `unhandledRejection` handler hides both bugs and lost operational errors.',
      },
      difficulty: 2,
    },
    {
      id: 'shutdown-cancel',
      kind: 'single',
      prompt: {
        ru: 'При graceful shutdown исходящие запросы в полёте нужно оборвать, когда сервис получил SIGTERM, а у каждого запроса уже есть свой таймаут. Какой вариант подходит лучше всего?',
        en: 'During a graceful shutdown in-flight outgoing requests must be cut off once the service receives SIGTERM, and each request already has its own timeout. Which option fits best?',
      },
      options: [
        { id: 'a', text: '`fetch(url, { signal: AbortSignal.any([shutdown.signal, AbortSignal.timeout(5000)]) })`' },
        { id: 'b', text: { ru: '`process.exit(0)` прямо в обработчике SIGTERM', en: '`process.exit(0)` right in the SIGTERM handler' } },
        { id: 'c', text: { ru: 'Бросить исключение в обработчике SIGTERM, чтобы сработал `uncaughtException`', en: 'Throw in the SIGTERM handler so `uncaughtException` fires' } },
        { id: 'd', text: { ru: 'Пустой обработчик `unhandledRejection`', en: 'An empty `unhandledRejection` handler' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Общий контроллер остановки, объединённый с таймаутом запроса через `AbortSignal.any()`, обрывает запросы по любому из условий и даёт коду корректно обработать `AbortError`. `process.exit` обрывает всё без очистки, а исключение превращает штатную остановку в аварию.',
        en: 'A shared shutdown controller combined with the per-request timeout through `AbortSignal.any()` cuts requests off on either condition and lets the code handle the `AbortError` properly. `process.exit` cuts everything off without cleanup, and throwing turns a routine stop into a crash.',
      },
      difficulty: 2,
    },
    {
      id: 'abort-unhandled',
      kind: 'single',
      prompt: {
        ru: 'Node.js 20. Что произойдёт, если событие `ready` так и не наступит?\n\n```js\nimport { once } from \'node:events\';\nconst ac = new AbortController();\nonce(emitter, \'ready\', { signal: ac.signal });\nsetTimeout(() => ac.abort(), 10);\n```',
        en: 'Node.js 20. What happens if the `ready` event never comes?\n\n```js\nimport { once } from \'node:events\';\nconst ac = new AbortController();\nonce(emitter, \'ready\', { signal: ac.signal });\nsetTimeout(() => ac.abort(), 10);\n```',
      },
      options: [
        { id: 'a', text: { ru: 'Promise от `once` отклонится `AbortError`; обработчика нет, и процесс упадёт', en: 'The `once` Promise rejects with `AbortError`; there is no handler, so the process crashes' } },
        { id: 'b', text: { ru: 'Ничего: отменённый Promise просто никогда не завершится', en: 'Nothing: an aborted Promise simply never settles' } },
        { id: 'c', text: { ru: 'Promise выполнится со значением `undefined`', en: 'The Promise fulfils with `undefined`' } },
        { id: 'd', text: { ru: 'Только предупреждение в консоли', en: 'Only a console warning' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Отмена — это отклонение с `AbortError`, а не «вечное ожидание». Отклонённый Promise без `.catch` в режиме `throw` по умолчанию роняет процесс. Отменяемые операции тоже нужно ожидать или обрабатывать.',
        en: 'An abort is a rejection with `AbortError`, not a "forever pending" state. A rejected Promise without `.catch` crashes the process under the default `throw` mode. Cancellable operations must be awaited or handled too.',
      },
      difficulty: 3,
    },
    {
      id: 'do-not-retry',
      kind: 'single',
      prompt: { ru: 'Какую ошибку политика повторов НЕ должна повторять?', en: 'Which error should a retry policy NOT retry?' },
      options: [
        { id: 'a', text: '`ETIMEDOUT`' },
        { id: 'b', text: '`ECONNRESET`' },
        { id: 'c', text: 'HTTP `503 Service Unavailable`' },
        { id: 'd', text: '`ERR_INVALID_ARG_TYPE`' },
      ],
      correct: ['d'],
      explanation: {
        ru: '`ERR_INVALID_ARG_TYPE` означает, что код передал аргумент неверного типа: это ошибка программиста, и повтор даст тот же результат. Таймаут, сброс соединения и `503` — временные операционные сбои, их повтор с ограничением осмыслен.',
        en: '`ERR_INVALID_ARG_TYPE` means the code passed an argument of the wrong type: a programmer error, and a retry gives the same result. A timeout, a reset connection and a `503` are transient operational failures, so a limited retry makes sense.',
      },
      difficulty: 1,
    },
  ],
  tasks: [
    {
      id: 'retry-operational',
      title: { ru: 'Повтор только операционных ошибок', en: 'Retry operational errors only' },
      description: {
        ru: 'Напишите `retry(fn, { retries, isRetryable })`. Функция вызывает `fn(attempt)` (номер попытки с `1`) и возвращает Promise с её результатом. Если `fn` отклонилась или бросила исключение синхронно:\n\n- ошибка, для которой `isRetryable(error)` вернул `true`, повторяется, пока число повторов не превысит `retries` (всего не больше `retries + 1` вызовов);\n- ошибка, для которой `isRetryable` вернул `false`, сразу отклоняет результат без повторов;\n- после исчерпания повторов результат отклоняется последней ошибкой.',
        en: 'Write `retry(fn, { retries, isRetryable })`. It calls `fn(attempt)` (attempt numbers start at `1`) and returns a Promise of its result. When `fn` rejects or throws synchronously:\n\n- an error for which `isRetryable(error)` returns `true` is retried until the number of retries exceeds `retries` (at most `retries + 1` calls in total);\n- an error for which `isRetryable` returns `false` rejects the result at once, without retries;\n- once retries run out, the result rejects with the last error.',
      },
      difficulty: 2,
      language: 'javascript',
      starter: 'async function retry(fn, { retries, isRetryable }) {\n  return fn(1);\n}\n',
      solution:
        'async function retry(fn, { retries, isRetryable }) {\n  for (let attempt = 1; ; attempt++) {\n    try {\n      return await fn(attempt);\n    } catch (error) {\n      if (attempt > retries || !isRetryable(error)) throw error;\n    }\n  }\n}\n',
      tests: `
const operational = (code) => Object.assign(new Error(code), { code });
const isRetryable = (error) => ['ECONNRESET', 'ETIMEDOUT'].includes(error.code);

test('returns the first successful result', async () => {
  const task = fn(async () => 'ok');
  await expect(retry(task, { retries: 3, isRetryable })).resolves.toBe('ok');
  expect(task).toHaveBeenCalledTimes(1);
});

test('retries operational errors until success', async () => {
  const task = fn(async (attempt) => {
    if (attempt < 3) throw operational('ECONNRESET');
    return 'third time';
  });
  await expect(retry(task, { retries: 3, isRetryable })).resolves.toBe('third time');
  expect(task).toHaveBeenCalledTimes(3);
  expect(task.mock.calls.map((call) => call[0])).toEqual([1, 2, 3]);
});

test('gives up after retries with the last error', async () => {
  let attempt = 0;
  const task = fn(async () => {
    attempt += 1;
    throw operational(attempt === 3 ? 'ETIMEDOUT' : 'ECONNRESET');
  });
  const error = await retry(task, { retries: 2, isRetryable }).catch((e) => e);
  expect(task).toHaveBeenCalledTimes(3);
  expect(error.code).toBe('ETIMEDOUT');
});

test('does not retry programmer errors', async () => {
  const task = fn(async () => {
    throw new TypeError('x is undefined');
  });
  const error = await retry(task, { retries: 5, isRetryable }).catch((e) => e);
  expect(task).toHaveBeenCalledTimes(1);
  expect(error).toBeInstanceOf(TypeError);
});

test('treats a synchronous throw like a rejection', async () => {
  const task = fn((attempt) => {
    if (attempt === 1) throw operational('ECONNRESET');
    return 'sync ok';
  });
  await expect(retry(task, { retries: 1, isRetryable })).resolves.toBe('sync ok');
});
`,
      hints: [
        {
          ru: 'Цикл `for` с `try { return await fn(attempt) } catch` и проверкой `attempt > retries || !isRetryable(error)` перед `throw`.',
          en: 'A `for` loop with `try { return await fn(attempt) } catch` and a check of `attempt > retries || !isRetryable(error)` before `throw`.',
        },
      ],
    },
  ],
};
