import type { TopicDef } from '../../types';
import { architectureEventLoop } from './architecture-event-loop/section';
import { buffersFsHttp } from './buffers-fs-http/section';
import { concurrencyScaling } from './concurrency-scaling/section';
import { errorsAsync } from './errors-async/section';
import { eventsStreams } from './events-streams/section';
import { modules } from './modules/section';
import { production } from './production/section';

export const node: TopicDef = {
  id: 'node',
  title: { ru: 'Node.js', en: 'Node.js' },
  summary: {
    ru: 'Архитектура Node.js, event loop и libuv, модули, потоки, буферы, процессы и воркеры, HTTP.',
    en: 'Node.js architecture, event loop and libuv, modules, streams, buffers, processes and workers, HTTP.',
  },
  badge: 'N',
  hue: 120,
  sections: [architectureEventLoop, modules, eventsStreams, buffersFsHttp, errorsAsync, concurrencyScaling, production],
  quiz: [
    {
      id: 'readfilesync-in-handler',
      kind: 'single',
      prompt: {
        ru: 'HTTP-сервер на каждый запрос делает `fs.readFileSync(\'report.csv\')` (файл 200 МБ) и отправляет его в ответ. Что происходит под нагрузкой?',
        en: 'An HTTP server calls `fs.readFileSync(\'report.csv\')` (a 200 MB file) on every request and sends it in the response. What happens under load?',
      },
      options: [
        {
          id: 'a',
          text: {
            ru: 'Чтение уходит в пул потоков libuv, поэтому другие запросы обслуживаются параллельно',
            en: 'The read goes to the libuv thread pool, so other requests are served in parallel',
          },
        },
        {
          id: 'b',
          text: {
            ru: 'Event loop блокируется на всё время чтения, а каждый запрос держит в памяти весь файл',
            en: 'The event loop is blocked for the whole read, and every request holds the entire file in memory',
          },
        },
        {
          id: 'c',
          text: {
            ru: 'Node автоматически превращает синхронный вызов в поток, если файл больше `highWaterMark`',
            en: 'Node automatically turns the sync call into a stream when the file exceeds `highWaterMark`',
          },
        },
        {
          id: 'd',
          text: {
            ru: 'Ничего плохого: после первого чтения файл берётся из кэша `require`',
            en: 'Nothing bad: after the first read the file comes from the `require` cache',
          },
        },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Синхронные методы `fs` выполняются в главном потоке: пока файл читается, ни один другой колбэк не запустится. Кроме того, весь файл целиком попадает в `Buffer`, и десять одновременных запросов — это 2 ГБ памяти. Правильный вариант — `pipeline(fs.createReadStream(path), res)`: чтение идёт порциями через пул потоков, а backpressure не даёт буферу расти. Пул потоков используют только асинхронные методы `fs`, а кэш `require` к `fs` не относится.',
        en: 'Synchronous `fs` methods run on the main thread: while the file is read, no other callback can run. The whole file also lands in one `Buffer`, so ten concurrent requests mean 2 GB of memory. The right approach is `pipeline(fs.createReadStream(path), res)`: reading happens in chunks on the thread pool and backpressure keeps the buffer bounded. Only the asynchronous `fs` methods use the thread pool, and the `require` cache has nothing to do with `fs`.',
      },
      difficulty: 1,
    },
    {
      id: 'order-inside-io-callback',
      kind: 'single',
      prompt: {
        ru: 'Что выведет код (CommonJS-скрипт)?\n\n```js\nconst fs = require(\'node:fs\');\n\nfs.readFile(__filename, () => {\n  setTimeout(() => console.log(\'timeout\'), 0);\n  setImmediate(() => console.log(\'immediate\'));\n  Promise.resolve().then(() => console.log(\'promise\'));\n  process.nextTick(() => console.log(\'tick\'));\n});\n```',
        en: 'What does the code print (a CommonJS script)?\n\n```js\nconst fs = require(\'node:fs\');\n\nfs.readFile(__filename, () => {\n  setTimeout(() => console.log(\'timeout\'), 0);\n  setImmediate(() => console.log(\'immediate\'));\n  Promise.resolve().then(() => console.log(\'promise\'));\n  process.nextTick(() => console.log(\'tick\'));\n});\n```',
      },
      options: [
        { id: 'a', text: '`tick promise immediate timeout`' },
        { id: 'b', text: '`promise tick timeout immediate`' },
        { id: 'c', text: '`tick promise timeout immediate`' },
        { id: 'd', text: { ru: 'Порядок `timeout` и `immediate` недетерминирован', en: 'The order of `timeout` and `immediate` is nondeterministic' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Колбэк `readFile` выполняется в фазе poll. После него Node сначала опустошает очередь `nextTick`, затем очередь микрозадач — отсюда `tick promise`. Следующая фаза после poll — check, поэтому `immediate` гарантированно раньше `timeout`, который ждёт фазы timers следующей итерации. Недетерминированность `timeout`/`immediate` бывает только при вызове из главного модуля, а не из I/O-колбэка.',
        en: 'The `readFile` callback runs in the poll phase. After it Node drains the `nextTick` queue first and the microtask queue second, hence `tick promise`. The phase after poll is check, so `immediate` is guaranteed to run before `timeout`, which waits for the timers phase of the next iteration. The `timeout`/`immediate` race exists only when they are scheduled from the main module, not from an I/O callback.',
      },
      difficulty: 2,
    },
    {
      id: 'cpu-heavy-endpoint',
      kind: 'multiple',
      prompt: {
        ru: 'Эндпоинт считает хеш пароля чистым JS-кодом 300 мс на запрос, и остальные запросы в это время зависают. Какие изменения действительно возвращают отзывчивость серверу?',
        en: 'An endpoint hashes a password in pure JS for 300 ms per request, and other requests stall meanwhile. Which changes actually make the server responsive again?',
      },
      options: [
        {
          id: 'a',
          text: { ru: 'Вынести вычисление в пул `worker_threads`', en: 'Move the computation to a `worker_threads` pool' },
        },
        {
          id: 'b',
          text: {
            ru: 'Использовать асинхронный `crypto.scrypt`, который считает в пуле потоков libuv',
            en: 'Use the asynchronous `crypto.scrypt`, which runs on the libuv thread pool',
          },
        },
        {
          id: 'c',
          text: {
            ru: 'Увеличить `UV_THREADPOOL_SIZE`, оставив JS-реализацию',
            en: 'Increase `UV_THREADPOOL_SIZE` and keep the JS implementation',
          },
        },
        {
          id: 'd',
          text: {
            ru: 'Обернуть вычисление в `process.nextTick`',
            en: 'Wrap the computation in `process.nextTick`',
          },
        },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: 'JavaScript выполняется в одном потоке, поэтому помогает только перенос работы с него: в воркер или в нативную асинхронную функцию, которая работает в пуле потоков libuv. Размер пула влияет лишь на нативные задачи (`fs`, `crypto`, `zlib`, `dns.lookup`) — JS-код в нём не выполняется. `process.nextTick` откладывает работу на конец текущей операции, но выполняет её в том же потоке и блокирует его так же.',
        en: 'JavaScript runs on one thread, so only moving the work off it helps: into a worker or into a native asynchronous function that runs on the libuv thread pool. The pool size affects only native jobs (`fs`, `crypto`, `zlib`, `dns.lookup`); JS code never runs there. `process.nextTick` defers the work to the end of the current operation but still runs it on the same thread and blocks it just the same.',
      },
      difficulty: 2,
    },
    {
      id: 'stream-error-crash',
      kind: 'single',
      prompt: {
        ru: 'Сервер отдаёт файл через `fs.createReadStream(path).pipe(res)`. Когда файла нет, процесс падает с необработанной ошибкой `ENOENT`. Почему и что правильно сделать?',
        en: 'A server sends a file with `fs.createReadStream(path).pipe(res)`. When the file is missing, the process crashes with an unhandled `ENOENT`. Why, and what is the right fix?',
      },
      options: [
        {
          id: 'a',
          text: {
            ru: 'Поток — это EventEmitter, а `\'error\'` без слушателя выбрасывается; `pipe` ошибки не передаёт. Использовать `pipeline` с обработкой ошибки и ответом 404/500',
            en: 'A stream is an EventEmitter and an `\'error\'` without a listener is thrown; `pipe` does not forward errors. Use `pipeline` with an error handler that responds 404/500',
          },
        },
        {
          id: 'b',
          text: {
            ru: 'Обернуть строку с `pipe` в `try/catch`',
            en: 'Wrap the `pipe` line in `try/catch`',
          },
        },
        {
          id: 'c',
          text: {
            ru: 'Добавить `process.on(\'uncaughtException\', () => {})`, чтобы процесс не падал',
            en: 'Add `process.on(\'uncaughtException\', () => {})` so the process does not crash',
          },
        },
        {
          id: 'd',
          text: {
            ru: 'Проверять `fs.existsSync(path)` перед созданием потока — этого достаточно',
            en: 'Check `fs.existsSync(path)` before creating the stream; that is enough',
          },
        },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Ошибка открытия файла приходит асинхронно событием `\'error\'`, и `EventEmitter` выбрасывает его, если слушателя нет. `pipe` не пробрасывает ошибки между потоками и не закрывает их, а `pipeline` передаёт ошибку в колбэк и уничтожает все потоки цепочки. `try/catch` не поймает асинхронное событие. Пустой обработчик `uncaughtException` оставляет процесс в неизвестном состоянии. `existsSync` создаёт гонку: файл может исчезнуть между проверкой и открытием, и ошибка чтения всё равно возможна.',
        en: 'The open error arrives asynchronously as an `\'error\'` event, and `EventEmitter` throws it when nobody listens. `pipe` neither forwards errors between streams nor closes them, while `pipeline` passes the error to its callback and destroys every stream in the chain. `try/catch` cannot catch an asynchronous event. An empty `uncaughtException` handler leaves the process in an unknown state. `existsSync` creates a race: the file can vanish between the check and the open, and a read error is still possible.',
      },
      difficulty: 2,
    },
    {
      id: 'listener-per-request',
      kind: 'single',
      prompt: {
        ru: 'В обработчике каждого HTTP-запроса выполняется `config.on(\'change\', () => { res.locals.reload = true; })`, где `config` — общий долгоживущий EventEmitter. Через час в логах `MaxListenersExceededWarning`, а память растёт. Что происходит?',
        en: 'Every HTTP request handler runs `config.on(\'change\', () => { res.locals.reload = true; })`, where `config` is a shared long-lived EventEmitter. An hour later the logs show `MaxListenersExceededWarning` and memory grows. What is going on?',
      },
      options: [
        {
          id: 'a',
          text: {
            ru: 'Утечка: каждый слушатель — замыкание над `res`, эмиттер держит их все, и сборщик мусора не может освободить ответы',
            en: 'A leak: each listener is a closure over `res`, the emitter keeps all of them, and the garbage collector cannot free the responses',
          },
        },
        {
          id: 'b',
          text: {
            ru: 'Предупреждение ложное: слушатели удаляются автоматически, когда ответ отправлен',
            en: 'The warning is a false alarm: listeners are removed automatically once the response is sent',
          },
        },
        {
          id: 'c',
          text: {
            ru: 'Достаточно вызвать `config.setMaxListeners(0)`, чтобы исправить проблему',
            en: 'Calling `config.setMaxListeners(0)` is enough to fix the problem',
          },
        },
        {
          id: 'd',
          text: {
            ru: 'Это переполнение очереди `nextTick` из-за слишком частых событий',
            en: 'It is a `nextTick` queue overflow caused by events that fire too often',
          },
        },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Эмиттер хранит ссылку на каждый слушатель, а слушатель через замыкание удерживает `res` и всё, что с ним связано. Предупреждение после 10 слушателей одного события — как раз сигнал о такой утечке. `setMaxListeners(0)` лишь скрывает предупреждение. Исправление — снимать слушатель (`off` в `res.on(\'close\')`) или не подписываться на каждый запрос, а читать общее состояние.',
        en: 'The emitter keeps a reference to every listener, and each listener holds `res` and everything attached to it through its closure. The warning after 10 listeners for one event is exactly the signal of such a leak. `setMaxListeners(0)` only hides the warning. The fix is to remove the listener (`off` in `res.on(\'close\')`) or not to subscribe per request at all and read shared state instead.',
      },
      difficulty: 2,
    },
    {
      id: 'graceful-shutdown',
      kind: 'multiple',
      prompt: {
        ru: 'Node.js-сервер в контейнере получает `SIGTERM` при деплое. Что входит в корректное плавное завершение (graceful shutdown)?',
        en: 'A Node.js server in a container receives `SIGTERM` during a deploy. What belongs to a correct graceful shutdown?',
      },
      options: [
        {
          id: 'a',
          text: {
            ru: 'Обработчик `process.on(\'SIGTERM\')` вызывает `server.close()`, чтобы перестать принимать новые соединения',
            en: 'A `process.on(\'SIGTERM\')` handler calls `server.close()` to stop accepting new connections',
          },
        },
        {
          id: 'b',
          text: {
            ru: 'Простаивающие keep-alive-соединения закрываются, иначе `close` может ждать их до таймаута',
            en: 'Idle keep-alive connections are closed, otherwise `close` may wait for them until they time out',
          },
        },
        {
          id: 'c',
          text: {
            ru: 'Пулы БД и очереди закрываются после завершения текущих запросов, а таймер принудительного выхода страхует от зависания',
            en: 'Database pools and queues are closed after in-flight requests finish, and a forced-exit timer guards against hanging',
          },
        },
        {
          id: 'd',
          text: {
            ru: 'Сразу вызвать `process.exit(0)` — оркестратор всё равно повторит запросы',
            en: 'Call `process.exit(0)` immediately; the orchestrator will retry the requests anyway',
          },
        },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: '`server.close()` перестаёт принимать соединения и ждёт завершения открытых. Keep-alive-соединения без активного запроса могут держать сервер до `keepAliveTimeout`, поэтому их закрывают (`server.closeIdleConnections()`; начиная с Node 19 `close()` делает это сам). Затем закрывают ресурсы и ставят таймер на `process.exit` на случай зависшего запроса. Немедленный `process.exit` обрывает запросы на середине, и повторять их никто не обязан.',
        en: '`server.close()` stops accepting connections and waits for open ones to finish. Keep-alive connections without an active request can hold the server until `keepAliveTimeout`, so they are closed (`server.closeIdleConnections()`; since Node 19 `close()` does it itself). Then resources are closed and a timer calls `process.exit` in case a request hangs. An immediate `process.exit` cuts requests mid-flight, and nobody is obliged to retry them.',
      },
      difficulty: 3,
    },
    {
      id: 'unhandled-rejection-in-handler',
      kind: 'single',
      prompt: {
        ru: 'В обработчике запроса вызывается `async`-функция без `await` и без `.catch()`, и она отклоняется. Что происходит в Node.js 15+ с настройками по умолчанию?',
        en: 'A request handler calls an `async` function without `await` and without `.catch()`, and it rejects. What happens in Node.js 15+ with default settings?',
      },
      options: [
        {
          id: 'a',
          text: { ru: 'Ничего: отклонённый промис молча игнорируется', en: 'Nothing: the rejected promise is silently ignored' },
        },
        {
          id: 'b',
          text: {
            ru: 'Выводится предупреждение, процесс продолжает работу',
            en: 'A warning is printed and the process keeps running',
          },
        },
        {
          id: 'c',
          text: {
            ru: 'Если нет обработчика `unhandledRejection`, отклонение выбрасывается как неперехваченное исключение и процесс завершается',
            en: 'Without an `unhandledRejection` handler the rejection is raised as an uncaught exception and the process exits',
          },
        },
        {
          id: 'd',
          text: {
            ru: 'Ошибка передаётся в ближайший `try/catch` вызывающего кода',
            en: 'The error is passed to the nearest `try/catch` of the calling code',
          },
        },
      ],
      correct: ['c'],
      explanation: {
        ru: 'Начиная с Node 15 режим `--unhandled-rejections` по умолчанию — `throw`: необработанное отклонение становится неперехваченным исключением, и процесс падает. Предупреждение без падения было поведением до Node 15. `try/catch` вокруг вызова без `await` ничего не ловит: функция уже вернула промис. Падение здесь полезно: процесс перезапускается, а ошибка видна в логах.',
        en: 'Since Node 15 the default `--unhandled-rejections` mode is `throw`: an unhandled rejection becomes an uncaught exception and the process exits. A warning without a crash was the behaviour before Node 15. A `try/catch` around a call without `await` catches nothing: the function has already returned a promise. The crash is useful here: the process restarts and the error shows up in the logs.',
      },
      difficulty: 1,
    },
  ],
  tasks: [
    {
      id: 'koa-compose',
      title: { ru: 'Композиция middleware как в Koa', en: 'Koa-style middleware composition' },
      description: {
        ru: 'Напишите `compose(middleware)`, которая принимает массив функций `async (ctx, next) => {}` и возвращает функцию `(ctx, next?) => Promise`.\n\n- Middleware вызываются по порядку; `await next()` передаёт управление следующей и возвращается, когда та закончит (модель «луковицы»).\n- После последней middleware вызывается переданный `next`, если он есть; иначе цепочка просто завершается.\n- Синхронное исключение в middleware превращается в отклонённый промис, и его можно поймать `try/catch` вокруг `await next()` выше по цепочке.\n- Повторный вызов `next()` в одной middleware отклоняет промис ошибкой с сообщением `next() called multiple times`.\n- Если `middleware` не массив функций, `compose` бросает `TypeError`.',
        en: 'Write `compose(middleware)` that takes an array of `async (ctx, next) => {}` functions and returns a function `(ctx, next?) => Promise`.\n\n- Middleware run in order; `await next()` hands control to the next one and resumes when it finishes (the onion model).\n- After the last middleware the passed `next` is called if there is one; otherwise the chain just ends.\n- A synchronous throw inside a middleware becomes a rejected promise and can be caught by a `try/catch` around `await next()` higher in the chain.\n- Calling `next()` twice in one middleware rejects with an error whose message is `next() called multiple times`.\n- If `middleware` is not an array of functions, `compose` throws a `TypeError`.',
      },
      difficulty: 2,
      language: 'javascript',
      starter:
        'function compose(middleware) {\n  return async function (ctx, next) {\n    for (const fn of middleware) {\n      await fn(ctx, async () => {});\n    }\n  };\n}\n',
      solution:
        "function compose(middleware) {\n  if (!Array.isArray(middleware) || !middleware.every((fn) => typeof fn === 'function')) {\n    throw new TypeError('middleware must be an array of functions');\n  }\n  return function (ctx, next) {\n    let lastIndex = -1;\n    function dispatch(index) {\n      if (index <= lastIndex) return Promise.reject(new Error('next() called multiple times'));\n      lastIndex = index;\n      const fn = index === middleware.length ? next : middleware[index];\n      if (!fn) return Promise.resolve();\n      try {\n        return Promise.resolve(fn(ctx, () => dispatch(index + 1)));\n      } catch (error) {\n        return Promise.reject(error);\n      }\n    }\n    return dispatch(0);\n  };\n}\n",
      tests: `
test('runs middleware in onion order', async () => {
  const log = [];
  const app = compose([
    async (ctx, next) => { log.push('a1'); await next(); log.push('a2'); },
    async (ctx, next) => { log.push('b1'); await next(); log.push('b2'); },
    async () => { log.push('c'); },
  ]);
  await app({});
  expect(log).toEqual(['a1', 'b1', 'c', 'b2', 'a2']);
});

test('waits for asynchronous work downstream', async () => {
  const log = [];
  const app = compose([
    async (ctx, next) => { await next(); log.push('after ' + ctx.body); },
    async (ctx) => { await sleep(10); ctx.body = 'ok'; },
  ]);
  await app({});
  expect(log).toEqual(['after ok']);
});

test('calls the outer next after the last middleware', async () => {
  const outer = fn();
  const app = compose([async (ctx, next) => { await next(); }]);
  await app({}, outer);
  expect(outer).toHaveBeenCalledTimes(1);
});

test('an error downstream can be caught upstream', async () => {
  const app = compose([
    async (ctx, next) => {
      try { await next(); } catch (error) { ctx.status = 500; ctx.message = error.message; }
    },
    () => { throw new Error('boom'); },
  ]);
  const ctx = {};
  await app(ctx);
  expect(ctx).toEqual({ status: 500, message: 'boom' });
});

test('a synchronous throw becomes a rejection', async () => {
  const app = compose([() => { throw new Error('sync'); }]);
  let result;
  expect(() => { result = app({}); }).not.toThrow();
  expect(result).toBeInstanceOf(Promise);
  await expect(result).rejects.toHaveProperty('message', 'sync');
});

test('rejects when next() is called twice', async () => {
  const app = compose([
    async (ctx, next) => { await next(); await next(); },
    async () => {},
  ]);
  await expect(app({})).rejects.toHaveProperty('message', 'next() called multiple times');
});

test('validates its input', () => {
  expect(() => compose('nope')).toThrow(TypeError);
  expect(() => compose([() => {}, 42])).toThrow(TypeError);
});
`,
      hints: [
        {
          ru: 'Опишите внутреннюю функцию `dispatch(i)`, которая вызывает `middleware[i]` и передаёт ей `() => dispatch(i + 1)` в качестве `next`.',
          en: 'Write an inner `dispatch(i)` that calls `middleware[i]` and passes it `() => dispatch(i + 1)` as `next`.',
        },
        {
          ru: 'Храните индекс последнего вызова: если `dispatch` вызвана с индексом не больше него, `next` вызвали повторно.',
          en: 'Keep the index of the last call: if `dispatch` gets an index not greater than it, `next` was called again.',
        },
      ],
    },
    {
      id: 'express-router',
      title: { ru: 'Роутер в стиле Express', en: 'Express-style router' },
      description: {
        ru: 'Напишите `createRouter()`, которая возвращает объект с методами `use(fn)`, `get(path, ...handlers)`, `post(path, ...handlers)` и `handle(req, res)`. Всё синхронно.\n\n- `req` — объект `{ method, url }`. Перед обработкой `handle` записывает в него `req.path` (часть `url` до `?`), `req.query` (параметры строки запроса, значения — строки, декодированные `decodeURIComponent`) и `req.params`.\n- Путь маршрута состоит из сегментов; `:name` захватывает ровно один непустой сегмент и кладёт его в `req.params.name` (декодированным). Количество сегментов должно совпадать, завершающий `/` игнорируется.\n- Слои (`use`, `get`, `post`) проверяются в порядке регистрации. `use(fn)` подходит для любого метода и пути. Обработчик вызывается как `(req, res, next)`.\n- `next()` переходит к следующему обработчику или подходящему слою. `next(err)` или синхронное исключение пропускают обычные обработчики до ближайшей функции из `use` с четырьмя параметрами `(err, req, res, next)`; без ошибки такие функции пропускаются.\n- Если `next` вызван после последнего слоя: при необработанной ошибке выставить `res.statusCode = 500` и `res.body = \'Internal Server Error\'`, иначе `res.statusCode = 404` и `res.body = \'Not Found\'`.\n- Ответ обработчик формирует сам, записывая поля в `res`.',
        en: 'Write `createRouter()` that returns an object with `use(fn)`, `get(path, ...handlers)`, `post(path, ...handlers)` and `handle(req, res)`. Everything is synchronous.\n\n- `req` is an object `{ method, url }`. Before dispatching, `handle` sets `req.path` (the part of `url` before `?`), `req.query` (query-string parameters, string values decoded with `decodeURIComponent`) and `req.params`.\n- A route path is made of segments; `:name` captures exactly one non-empty segment into `req.params.name` (decoded). The segment count must match; a trailing `/` is ignored.\n- Layers (`use`, `get`, `post`) are tried in registration order. `use(fn)` matches any method and path. A handler is called as `(req, res, next)`.\n- `next()` moves to the next handler or matching layer. `next(err)` or a synchronous throw skips regular handlers up to the nearest `use` function with four parameters `(err, req, res, next)`; without an error such functions are skipped.\n- If `next` is called past the last layer: with an unhandled error set `res.statusCode = 500` and `res.body = \'Internal Server Error\'`, otherwise `res.statusCode = 404` and `res.body = \'Not Found\'`.\n- Handlers build the response themselves by setting fields on `res`.',
      },
      difficulty: 3,
      language: 'javascript',
      starter:
        "function createRouter() {\n  const routes = [];\n  return {\n    use(fn) {},\n    get(path, ...handlers) {\n      routes.push({ method: 'GET', path, handlers });\n    },\n    post(path, ...handlers) {},\n    handle(req, res) {\n      const route = routes.find((r) => r.method === req.method && r.path === req.url);\n      if (route) route.handlers[0](req, res, () => {});\n    },\n  };\n}\n",
      solution:
        "function createRouter() {\n  const layers = [];\n\n  const split = (path) => path.split('/').filter(Boolean);\n\n  function matchPath(pattern, path) {\n    const expected = split(pattern);\n    const actual = split(path);\n    if (expected.length !== actual.length) return null;\n    const params = {};\n    for (let i = 0; i < expected.length; i++) {\n      if (expected[i].startsWith(':')) params[expected[i].slice(1)] = decodeURIComponent(actual[i]);\n      else if (expected[i] !== actual[i]) return null;\n    }\n    return params;\n  }\n\n  function parseQuery(search) {\n    const query = {};\n    for (const pair of search.split('&').filter(Boolean)) {\n      const [key, value = ''] = pair.split('=');\n      query[decodeURIComponent(key)] = decodeURIComponent(value);\n    }\n    return query;\n  }\n\n  const route = (method) => (path, ...handlers) => {\n    handlers.forEach((handler) => layers.push({ method, path, handler }));\n  };\n\n  return {\n    use(fn) {\n      layers.push({ method: null, path: null, handler: fn });\n    },\n    get: route('GET'),\n    post: route('POST'),\n    handle(req, res) {\n      const [path, search = ''] = req.url.split('?');\n      req.path = path;\n      req.query = parseQuery(search);\n      req.params = {};\n      let index = 0;\n\n      function next(err) {\n        while (index < layers.length) {\n          const layer = layers[index++];\n          if (layer.method && layer.method !== req.method) continue;\n          const params = layer.path === null ? {} : matchPath(layer.path, path);\n          if (!params) continue;\n          const isErrorHandler = layer.handler.length === 4;\n          if ((err !== undefined) !== isErrorHandler) continue;\n          if (layer.path !== null) req.params = params;\n          try {\n            if (isErrorHandler) layer.handler(err, req, res, next);\n            else layer.handler(req, res, next);\n          } catch (error) {\n            next(error);\n          }\n          return;\n        }\n        if (err !== undefined) {\n          res.statusCode = 500;\n          res.body = 'Internal Server Error';\n        } else {\n          res.statusCode = 404;\n          res.body = 'Not Found';\n        }\n      }\n\n      next();\n    },\n  };\n}\n",
      tests: `
const send = (router, method, url) => {
  const req = { method, url };
  const res = {};
  router.handle(req, res);
  return { req, res };
};

test('captures route params and query', () => {
  const router = createRouter();
  router.get('/users/:id/posts/:postId', (req, res) => {
    res.statusCode = 200;
    res.body = { params: req.params, query: req.query };
  });
  const { res } = send(router, 'GET', '/users/42/posts/hello%20world?sort=desc&q=a%26b');
  expect(res).toEqual({
    statusCode: 200,
    body: { params: { id: '42', postId: 'hello world' }, query: { sort: 'desc', q: 'a&b' } },
  });
});

test('ignores a trailing slash and requires the same segment count', () => {
  const router = createRouter();
  router.get('/users/:id', (req, res) => { res.body = req.params.id; });
  expect(send(router, 'GET', '/users/7/').res.body).toBe('7');
  expect(send(router, 'GET', '/users/7/extra').res).toEqual({ statusCode: 404, body: 'Not Found' });
  expect(send(router, 'GET', '/users').res.statusCode).toBe(404);
});

test('matches the method', () => {
  const router = createRouter();
  router.post('/items', (req, res) => { res.statusCode = 201; });
  expect(send(router, 'GET', '/items').res.statusCode).toBe(404);
  expect(send(router, 'POST', '/items').res.statusCode).toBe(201);
});

test('runs middleware and handlers in registration order', () => {
  const log = [];
  const router = createRouter();
  router.use((req, res, next) => { log.push('mw'); next(); });
  router.get('/a', (req, res, next) => { log.push('h1'); next(); }, (req, res) => { log.push('h2'); res.body = 'done'; });
  router.get('/a', () => log.push('never'));
  const { res } = send(router, 'GET', '/a');
  expect(log).toEqual(['mw', 'h1', 'h2']);
  expect(res.body).toBe('done');
});

test('next(err) skips to the error handler', () => {
  const log = [];
  const router = createRouter();
  router.get('/x', (req, res, next) => next(new Error('bad')));
  router.use((req, res, next) => { log.push('regular'); next(); });
  router.use((err, req, res, next) => { res.statusCode = 400; res.body = err.message; });
  const { res } = send(router, 'GET', '/x');
  expect(log).toEqual([]);
  expect(res).toEqual({ statusCode: 400, body: 'bad' });
});

test('a thrown error reaches the error handler', () => {
  const router = createRouter();
  router.get('/boom', () => { throw new Error('thrown'); });
  router.use((err, req, res, next) => { res.statusCode = 500; res.body = 'handled: ' + err.message; });
  expect(send(router, 'GET', '/boom').res.body).toBe('handled: thrown');
});

test('error handlers are skipped without an error', () => {
  const router = createRouter();
  router.use((err, req, res, next) => { res.body = 'wrong'; });
  router.get('/ok', (req, res) => { res.body = 'ok'; });
  expect(send(router, 'GET', '/ok').res.body).toBe('ok');
});

test('an unhandled error ends with 500', () => {
  const router = createRouter();
  router.get('/fail', (req, res, next) => next(new Error('x')));
  expect(send(router, 'GET', '/fail').res).toEqual({ statusCode: 500, body: 'Internal Server Error' });
});
`,
      hints: [
        {
          ru: 'Храните плоский список слоёв `{ method, path, handler }`: несколько обработчиков одного маршрута — это несколько слоёв подряд.',
          en: 'Keep a flat list of layers `{ method, path, handler }`: several handlers of one route are several consecutive layers.',
        },
        {
          ru: '`next` — замыкание над индексом текущего слоя; обработчик ошибок отличается от обычного по `fn.length === 4`.',
          en: '`next` is a closure over the current layer index; an error handler differs from a regular one by `fn.length === 4`.',
        },
      ],
    },
  ],
};
