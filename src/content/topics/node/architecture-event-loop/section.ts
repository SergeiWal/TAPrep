import type { SectionDef } from '../../../types';

export const architectureEventLoop: SectionDef = {
  id: 'architecture-event-loop',
  title: { ru: 'Архитектура и event loop', en: 'Architecture and the event loop' },
  summary: {
    ru: 'Из чего состоит Node.js, как устроены фазы event loop, очереди nextTick и микрозадач и почему нельзя блокировать поток.',
    en: 'What Node.js is made of, how the event-loop phases, the nextTick and microtask queues work, and why the thread must not be blocked.',
  },
  articles: [
    {
      id: 'architecture',
      title: { ru: 'Архитектура Node.js: V8, libuv и пул потоков', en: 'Node.js architecture: V8, libuv and the thread pool' },
      summary: {
        ru: 'Роли V8, libuv, привязок и встроенных библиотек; какие операции уходят в пул потоков.',
        en: 'The roles of V8, libuv, bindings and bundled libraries; which operations go to the thread pool.',
      },
      sources: [
        { title: 'Node.js — Introduction to Node.js', url: 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs' },
        { title: 'Node.js — Don\'t Block the Event Loop (or the Worker Pool)', url: 'https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop' },
        { title: 'libuv — Design overview', url: 'https://docs.libuv.org/en/v1.x/design.html' },
        { title: 'Node.js — Node-API', url: 'https://nodejs.org/api/n-api.html' },
      ],
      quiz: [
        {
          id: 'thread-pool-ops',
          kind: 'multiple',
          prompt: { ru: 'Какие операции выполняются в пуле потоков libuv?', en: 'Which operations run on the libuv thread pool?' },
          options: [
            { id: 'a', text: '`fs.readFile()`' },
            { id: 'b', text: { ru: 'Чтение данных из TCP-сокета (`socket.on(\'data\')`)', en: 'Reading data from a TCP socket (`socket.on(\'data\')`)' } },
            { id: 'c', text: '`dns.lookup()`' },
            { id: 'd', text: { ru: 'Асинхронный `crypto.pbkdf2()`', en: 'Async `crypto.pbkdf2()`' } },
            { id: 'e', text: '`setTimeout()`' },
          ],
          correct: ['a', 'c', 'd'],
          explanation: {
            ru: 'Файловые операции, `dns.lookup` (он вызывает блокирующий `getaddrinfo`) и асинхронная криптография уходят в пул. Сокеты обслуживаются механизмом уведомлений ОС (`epoll`, `kqueue`, IOCP), а таймеры — самим event loop, поэтому пул им не нужен.',
            en: 'File operations, `dns.lookup` (it calls the blocking `getaddrinfo`) and async crypto go to the pool. Sockets are served by the OS notification mechanism (`epoll`, `kqueue`, IOCP), and timers by the event loop itself, so they need no pool.',
          },
          difficulty: 2,
        },
        {
          id: 'pool-saturation',
          kind: 'single',
          prompt: {
            ru: 'Процесс с настройками по умолчанию на машине с 8 ядрами одновременно запускает 6 асинхронных `crypto.pbkdf2`. Один такой вызов в одиночку занимает около 1 с. Когда завершатся вызовы?',
            en: 'A process with default settings on an 8-core machine starts 6 async `crypto.pbkdf2` calls at once. One such call alone takes about 1 s. When do the calls finish?',
          },
          options: [
            { id: 'a', text: { ru: 'Все шесть примерно через 1 с', en: 'All six after about 1 s' } },
            { id: 'b', text: { ru: 'Четыре примерно через 1 с, два — примерно через 2 с', en: 'Four after about 1 s, two after about 2 s' } },
            { id: 'c', text: { ru: 'По очереди: через 1, 2, 3, 4, 5 и 6 с', en: 'One by one: after 1, 2, 3, 4, 5 and 6 s' } },
            { id: 'd', text: { ru: 'Все шесть примерно через 6 с', en: 'All six after about 6 s' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'В пуле по умолчанию 4 потока. Первые четыре задачи выполняются параллельно, две оставшиеся ждут свободного потока. Последовательного выполнения нет: это был бы синхронный `pbkdf2Sync` в главном потоке.',
            en: 'The pool has 4 threads by default. The first four jobs run in parallel, the remaining two wait for a free thread. There is no one-by-one execution: that would be the synchronous `pbkdf2Sync` on the main thread.',
          },
          difficulty: 2,
        },
        {
          id: 'who-runs-loop',
          kind: 'single',
          prompt: { ru: 'Какой компонент Node.js реализует event loop?', en: 'Which Node.js component implements the event loop?' },
          options: [
            { id: 'a', text: 'V8' },
            { id: 'b', text: 'libuv' },
            { id: 'c', text: 'llhttp' },
            { id: 'd', text: 'OpenSSL' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Event loop, асинхронный ввод-вывод и пул потоков — это libuv. V8 только выполняет JavaScript и управляет кучей; он не знает о файлах, сокетах и таймерах ОС.',
            en: 'The event loop, asynchronous I/O and the thread pool are libuv. V8 only runs JavaScript and manages the heap; it knows nothing about files, sockets or OS timers.',
          },
          difficulty: 1,
        },
        {
          id: 'single-threaded',
          kind: 'multiple',
          prompt: { ru: 'Какие утверждения о потоках в Node.js верны?', en: 'Which statements about threads in Node.js are true?' },
          options: [
            { id: 'a', text: { ru: 'Колбэки JavaScript выполняются по одному в главном потоке', en: 'JavaScript callbacks run one at a time on the main thread' } },
            { id: 'b', text: { ru: 'В процессе есть и другие потоки: пул libuv, вспомогательные потоки V8', en: 'The process has other threads too: the libuv pool, V8 helper threads' } },
            { id: 'c', text: { ru: 'Каждое входящее HTTP-соединение получает свой поток', en: 'Every incoming HTTP connection gets its own thread' } },
            { id: 'd', text: { ru: '`worker_threads` выполняют JavaScript параллельно в отдельных экземплярах V8', en: '`worker_threads` run JavaScript in parallel in separate V8 instances' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Однопоточен только ваш JavaScript в главном потоке. Соединения не получают отдельных потоков: libuv ждёт события тысяч сокетов в одном потоке через механизм ОС. Параллельный JavaScript дают воркеры.',
            en: 'Only your JavaScript on the main thread is single-threaded. Connections do not get their own threads: libuv waits for events from thousands of sockets on one thread through an OS mechanism. Workers provide parallel JavaScript.',
          },
          difficulty: 1,
        },
        {
          id: 'pool-size',
          kind: 'single',
          prompt: { ru: 'Как надёжно увеличить размер пула потоков libuv до 8?', en: 'How do you reliably increase the libuv thread pool size to 8?' },
          options: [
            { id: 'a', text: { ru: 'Запустить процесс с переменной окружения `UV_THREADPOOL_SIZE=8`', en: 'Start the process with the `UV_THREADPOOL_SIZE=8` environment variable' } },
            { id: 'b', text: { ru: 'Флагом `--max-old-space-size=8`', en: 'With the `--max-old-space-size=8` flag' } },
            { id: 'c', text: { ru: 'Вызвать `os.setThreadPoolSize(8)` в любой момент работы', en: 'Call `os.setThreadPoolSize(8)` at any point' } },
            { id: 'd', text: { ru: 'Никак, размер пула фиксирован', en: 'You cannot, the pool size is fixed' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Размер пула читается из `UV_THREADPOOL_SIZE`, когда пул создаётся при первой задаче. Поэтому переменную задают при запуске. `--max-old-space-size` ограничивает кучу V8, а функции `os.setThreadPoolSize` не существует.',
            en: 'The pool size is read from `UV_THREADPOOL_SIZE` when the pool is created on the first job. That is why the variable is set at launch. `--max-old-space-size` limits the V8 heap, and `os.setThreadPoolSize` does not exist.',
          },
          difficulty: 1,
        },
        {
          id: 'node-api',
          kind: 'single',
          prompt: { ru: 'Главное преимущество Node-API для нативных аддонов?', en: 'The main advantage of Node-API for native addons?' },
          options: [
            { id: 'a', text: { ru: 'Стабильный ABI: аддон не нужно пересобирать при смене версии V8 и Node', en: 'A stable ABI: the addon does not need rebuilding when the V8 and Node versions change' } },
            { id: 'b', text: { ru: 'Аддон выполняется в пуле потоков автоматически', en: 'The addon runs on the thread pool automatically' } },
            { id: 'c', text: { ru: 'Аддон можно писать на JavaScript', en: 'The addon can be written in JavaScript' } },
            { id: 'd', text: { ru: 'Аддон загружается без `require`', en: 'The addon loads without `require`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Node-API изолирует аддон от внутренностей V8, которые меняются между версиями. Код аддона по-прежнему выполняется там, где его вызвали, и подключается через `require` файла `.node`.',
            en: 'Node-API isolates the addon from V8 internals, which change between versions. The addon code still runs where it is called and is loaded with `require` of a `.node` file.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'event-loop-phases',
      title: { ru: 'Фазы event loop', en: 'Event-loop phases' },
      summary: {
        ru: 'Timers, pending callbacks, poll, check, close: что выполняется в каждой фазе и когда цикл завершается.',
        en: 'Timers, pending callbacks, poll, check, close: what runs in each phase and when the loop exits.',
      },
      sources: [
        { title: 'Node.js — The Node.js Event Loop', url: 'https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick' },
        { title: 'Node.js — Timers', url: 'https://nodejs.org/api/timers.html' },
        { title: 'libuv — Design overview: the I/O loop', url: 'https://docs.libuv.org/en/v1.x/design.html#the-i-o-loop' },
      ],
      quiz: [
        {
          id: 'phase-order',
          kind: 'single',
          prompt: { ru: 'В каком порядке event loop проходит фазы за одну итерацию?', en: 'In what order does the event loop go through its phases in one iteration?' },
          options: [
            { id: 'a', text: 'timers → pending callbacks → idle/prepare → poll → check → close callbacks' },
            { id: 'b', text: 'poll → timers → check → close callbacks → pending callbacks' },
            { id: 'c', text: 'timers → check → poll → close callbacks' },
            { id: 'd', text: 'check → timers → poll → pending callbacks → close callbacks' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Порядок фиксирован: таймеры, отложенные системные колбэки, внутренние idle/prepare, poll с новыми событиями I/O, check с `setImmediate` и колбэки закрытия. Поэтому `setImmediate` из колбэка I/O всегда опережает таймер: check идёт сразу после poll.',
            en: 'The order is fixed: timers, deferred system callbacks, internal idle/prepare, poll with new I/O events, check with `setImmediate`, and close callbacks. That is why `setImmediate` from an I/O callback always beats a timer: check comes right after poll.',
          },
          difficulty: 1,
        },
        {
          id: 'io-callback-order',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nconst fs = require(\'node:fs\');\nfs.readFile(__filename, () => {\n  setTimeout(() => console.log(\'timeout\'), 0);\n  setImmediate(() => console.log(\'immediate\'));\n});\n```',
            en: 'What does the code print?\n\n```js\nconst fs = require(\'node:fs\');\nfs.readFile(__filename, () => {\n  setTimeout(() => console.log(\'timeout\'), 0);\n  setImmediate(() => console.log(\'immediate\'));\n});\n```',
          },
          options: [
            { id: 'a', text: '`immediate`, `timeout`' },
            { id: 'b', text: '`timeout`, `immediate`' },
            { id: 'c', text: { ru: 'Порядок не определён', en: 'The order is undetermined' } },
            { id: 'd', text: { ru: 'Только `immediate`', en: 'Only `immediate`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Колбэк `readFile` выполняется в фазе poll. Следующая фаза — check, где выполнится `setImmediate`; таймер дождётся фазы timers следующей итерации. Неопределённость бывает только в главном модуле.',
            en: 'The `readFile` callback runs in the poll phase. The next phase is check, where `setImmediate` runs; the timer waits for the timers phase of the next iteration. The order is undetermined only in the main module.',
          },
          difficulty: 2,
        },
        {
          id: 'main-module-order',
          kind: 'single',
          prompt: {
            ru: 'Что выведет CommonJS-скрипт?\n\n```js\nsetTimeout(() => console.log(\'timeout\'), 0);\nsetImmediate(() => console.log(\'immediate\'));\n```',
            en: 'What does the CommonJS script print?\n\n```js\nsetTimeout(() => console.log(\'timeout\'), 0);\nsetImmediate(() => console.log(\'immediate\'));\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Всегда `timeout`, `immediate`', en: 'Always `timeout`, `immediate`' } },
            { id: 'b', text: { ru: 'Всегда `immediate`, `timeout`', en: 'Always `immediate`, `timeout`' } },
            { id: 'c', text: { ru: 'Любой из двух порядков: зависит от того, прошла ли 1 мс к началу цикла', en: 'Either order: it depends on whether 1 ms has passed when the loop starts' } },
            { id: 'd', text: { ru: 'Только `timeout`', en: 'Only `timeout`' } },
          ],
          correct: ['c'],
          explanation: {
            ru: '`setTimeout(fn, 0)` превращается в 1 мс. Если к первой фазе timers порог истёк, таймер выполнится первым; если нет, цикл дойдёт до check и выполнит `setImmediate`. Это зависит от загрузки машины, поэтому порядок не гарантирован.',
            en: '`setTimeout(fn, 0)` becomes 1 ms. If the threshold has passed by the first timers phase, the timer runs first; if not, the loop reaches check and runs `setImmediate`. That depends on machine load, so the order is not guaranteed.',
          },
          difficulty: 2,
        },
        {
          id: 'timer-late',
          kind: 'single',
          prompt: {
            ru: 'Таймер на 100 мс сработал через 150 мс. Самая вероятная причина?',
            en: 'A 100 ms timer fired after 150 ms. The most likely cause?',
          },
          options: [
            { id: 'a', text: { ru: 'Другой колбэк занимал поток JavaScript около 150 мс', en: 'Another callback occupied the JavaScript thread for about 150 ms' } },
            { id: 'b', text: { ru: 'Таймеры выполняются в пуле потоков, и пул был занят', en: 'Timers run on the thread pool and the pool was busy' } },
            { id: 'c', text: { ru: 'Node округляет задержки до 50 мс', en: 'Node rounds delays to 50 ms' } },
            { id: 'd', text: { ru: 'Фаза check выполняется дважды за итерацию', en: 'The check phase runs twice per iteration' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Задержка — минимальный порог. Event loop проверяет таймеры, только когда текущий колбэк завершился, поэтому долгий синхронный код откладывает их. Таймеры не используют пул потоков.',
            en: 'The delay is a minimum threshold. The event loop checks timers only once the current callback has finished, so long synchronous code delays them. Timers do not use the thread pool.',
          },
          difficulty: 1,
        },
        {
          id: 'loop-alive',
          kind: 'multiple',
          prompt: { ru: 'Что удерживает Node-процесс от завершения?', en: 'What keeps a Node process from exiting?' },
          options: [
            { id: 'a', text: { ru: 'Сервер, который слушает порт', en: 'A server listening on a port' } },
            { id: 'b', text: { ru: 'Активный `setInterval`', en: 'An active `setInterval`' } },
            { id: 'c', text: { ru: 'Таймер, у которого вызван `unref()`', en: 'A timer on which `unref()` was called' } },
            { id: 'd', text: { ru: 'Промис, который никогда не разрешится и не связан с I/O', en: 'A promise that never settles and is not tied to I/O' } },
            { id: 'e', text: { ru: 'Незавершённый `fs.readFile`', en: 'A pending `fs.readFile`' } },
          ],
          correct: ['a', 'b', 'e'],
          explanation: {
            ru: 'Цикл живёт, пока есть активные handles и requests libuv: сервер, таймер, запрос к файлу. `unref()` снимает таймер с учёта. Промис сам по себе ничего не держит: если, кроме него, работы нет, процесс завершится, не дождавшись его.',
            en: 'The loop lives while there are active libuv handles and requests: a server, a timer, a file request. `unref()` stops a timer from counting. A promise holds nothing by itself: if there is no other work, the process exits without waiting for it.',
          },
          difficulty: 2,
        },
        {
          id: 'close-phase',
          kind: 'single',
          prompt: { ru: 'В какой фазе выполнится обработчик `socket.on(\'close\')` после `socket.destroy()`?', en: 'In which phase does a `socket.on(\'close\')` handler run after `socket.destroy()`?' },
          options: [
            { id: 'a', text: 'timers' },
            { id: 'b', text: 'poll' },
            { id: 'c', text: 'check' },
            { id: 'd', text: 'close callbacks' },
          ],
          correct: ['d'],
          explanation: {
            ru: 'Когда handle закрывается внезапно (`destroy()`), событие `close` выполняется в последней фазе итерации — close callbacks. Poll выполняет колбэки обычных событий ввода-вывода, check — `setImmediate`.',
            en: 'When a handle is closed abruptly (`destroy()`), the `close` event runs in the last phase of the iteration, close callbacks. Poll runs ordinary I/O callbacks, check runs `setImmediate`.',
          },
          difficulty: 1,
        },
      ],
    },
    {
      id: 'nexttick-microtasks',
      title: { ru: 'process.nextTick, микрозадачи и setImmediate', en: 'process.nextTick, microtasks and setImmediate' },
      summary: {
        ru: 'Две очереди вне фаз, порядок их опустошения, разница с setImmediate и setTimeout, голодание I/O.',
        en: 'The two queues outside the phases, the order they drain in, the difference from setImmediate and setTimeout, I/O starvation.',
      },
      sources: [
        { title: 'Node.js — Understanding process.nextTick()', url: 'https://nodejs.org/en/learn/asynchronous-work/understanding-processnexttick' },
        { title: 'Node.js — Understanding setImmediate()', url: 'https://nodejs.org/en/learn/asynchronous-work/understanding-setimmediate' },
        { title: 'Node.js — The Node.js Event Loop', url: 'https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick' },
        { title: 'Node.js — process.nextTick()', url: 'https://nodejs.org/api/process.html#processnexttickcallback-args' },
      ],
      quiz: [
        {
          id: 'basic-order',
          kind: 'single',
          prompt: {
            ru: 'Что гарантированно выведется первыми тремя строками в CommonJS-скрипте?\n\n```js\nsetTimeout(() => console.log(\'timeout\'), 0);\nPromise.resolve().then(() => console.log(\'promise\'));\nprocess.nextTick(() => console.log(\'tick\'));\nconsole.log(\'sync\');\n```',
            en: 'What is guaranteed to be printed as the first three lines in a CommonJS script?\n\n```js\nsetTimeout(() => console.log(\'timeout\'), 0);\nPromise.resolve().then(() => console.log(\'promise\'));\nprocess.nextTick(() => console.log(\'tick\'));\nconsole.log(\'sync\');\n```',
          },
          options: [
            { id: 'a', text: '`sync`, `tick`, `promise`' },
            { id: 'b', text: '`sync`, `promise`, `tick`' },
            { id: 'c', text: '`tick`, `sync`, `promise`' },
            { id: 'd', text: '`sync`, `timeout`, `tick`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Сначала синхронный код. Затем Node опустошает очередь `nextTick` и только потом очередь микрозадач V8 с реакциями промисов. Таймер ждёт фазы timers. В ES-модуле `promise` мог бы оказаться раньше `tick`, поэтому в условии указан CommonJS.',
            en: 'Synchronous code first. Then Node drains the `nextTick` queue, and only after it the V8 microtask queue with promise reactions. The timer waits for the timers phase. In an ES module `promise` could come before `tick`, which is why the prompt says CommonJS.',
          },
          difficulty: 1,
        },
        {
          id: 'nested-queues',
          kind: 'single',
          prompt: {
            ru: 'Что выведет CommonJS-скрипт?\n\n```js\nPromise.resolve().then(() => {\n  console.log(\'p1\');\n  process.nextTick(() => console.log(\'t2\'));\n  Promise.resolve().then(() => console.log(\'p2\'));\n});\nprocess.nextTick(() => console.log(\'t1\'));\n```',
            en: 'What does the CommonJS script print?\n\n```js\nPromise.resolve().then(() => {\n  console.log(\'p1\');\n  process.nextTick(() => console.log(\'t2\'));\n  Promise.resolve().then(() => console.log(\'p2\'));\n});\nprocess.nextTick(() => console.log(\'t1\'));\n```',
          },
          options: [
            { id: 'a', text: '`t1 p1 p2 t2`' },
            { id: 'b', text: '`t1 p1 t2 p2`' },
            { id: 'c', text: '`p1 t1 t2 p2`' },
            { id: 'd', text: '`p1 p2 t1 t2`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Очередь `nextTick` идёт первой: `t1`. Затем V8 опустошает очередь микрозадач целиком, включая добавленную по ходу `p2`. `t2` добавлен из микрозадачи и выполняется, когда микрозадачи закончились. Вариант `t1 p1 t2 p2` ошибочно предполагает, что `nextTick` прерывает очередь микрозадач.',
            en: 'The `nextTick` queue goes first: `t1`. Then V8 drains the whole microtask queue, including `p2` added along the way. `t2` was added from a microtask and runs once the microtasks are done. `t1 p1 t2 p2` wrongly assumes that `nextTick` interrupts the microtask queue.',
          },
          difficulty: 3,
        },
        {
          id: 'between-timers',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код в современном Node?\n\n```js\nsetTimeout(() => {\n  console.log(\'T1\');\n  Promise.resolve().then(() => console.log(\'P1\'));\n}, 0);\nsetTimeout(() => {\n  console.log(\'T2\');\n  Promise.resolve().then(() => console.log(\'P2\'));\n}, 0);\n```',
            en: 'What does the code print in modern Node?\n\n```js\nsetTimeout(() => {\n  console.log(\'T1\');\n  Promise.resolve().then(() => console.log(\'P1\'));\n}, 0);\nsetTimeout(() => {\n  console.log(\'T2\');\n  Promise.resolve().then(() => console.log(\'P2\'));\n}, 0);\n```',
          },
          options: [
            { id: 'a', text: '`T1 P1 T2 P2`' },
            { id: 'b', text: '`T1 T2 P1 P2`' },
            { id: 'c', text: '`P1 P2 T1 T2`' },
            { id: 'd', text: '`T2 P2 T1 P1`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Начиная с Node 11 очереди `nextTick` и микрозадач опустошаются после каждого таймера, а не после всей фазы timers. Вывод `T1 T2 P1 P2` был характерен для Node 10 и старше.',
            en: 'Since Node 11 the `nextTick` and microtask queues are drained after every timer, not after the whole timers phase. `T1 T2 P1 P2` was typical of Node 10 and older.',
          },
          difficulty: 2,
        },
        {
          id: 'starvation',
          kind: 'single',
          prompt: {
            ru: 'Что произойдёт?\n\n```js\nfunction loop() { process.nextTick(loop); }\nloop();\nsetTimeout(() => console.log(\'timer\'), 0);\n```',
            en: 'What happens?\n\n```js\nfunction loop() { process.nextTick(loop); }\nloop();\nsetTimeout(() => console.log(\'timer\'), 0);\n```',
          },
          options: [
            { id: 'a', text: { ru: '`timer` выведется примерно через 1 мс', en: '`timer` is printed after about 1 ms' } },
            { id: 'b', text: { ru: '`timer` не выведется никогда, процесс крутится в очереди `nextTick`', en: '`timer` is never printed, the process spins in the `nextTick` queue' } },
            { id: 'c', text: { ru: 'Сразу будет `RangeError: Maximum call stack size exceeded`', en: 'An immediate `RangeError: Maximum call stack size exceeded`' } },
            { id: 'd', text: { ru: 'Node обнаружит цикл и прервёт его', en: 'Node detects the loop and breaks it' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Event loop не перейдёт к фазе timers, пока очередь `nextTick` не пуста, а она пополняется бесконечно. Стек не переполняется: каждый вызов выполняется из очереди, а не рекурсивно. С `setImmediate` таймер бы сработал.',
            en: 'The event loop does not move to the timers phase while the `nextTick` queue is not empty, and it is refilled forever. The stack does not overflow: each call runs from the queue, not recursively. With `setImmediate` the timer would fire.',
          },
          difficulty: 2,
        },
        {
          id: 'nexttick-uses',
          kind: 'multiple',
          prompt: { ru: 'Для чего `process.nextTick` применяют по делу?', en: 'What is `process.nextTick` legitimately used for?' },
          options: [
            { id: 'a', text: { ru: 'Сгенерировать событие из конструктора так, чтобы подписчик успел подписаться', en: 'Emitting an event from a constructor so that a listener has time to subscribe' } },
            { id: 'b', text: { ru: 'Всегда вызывать колбэк асинхронно, даже когда ошибка известна сразу', en: 'Always calling a callback asynchronously, even when the error is known at once' } },
            { id: 'c', text: { ru: 'Разбивать долгую CPU-работу на порции, чтобы пропустить I/O', en: 'Splitting long CPU work into chunks so that I/O can run' } },
            { id: 'd', text: { ru: 'Периодический опрос раз в секунду', en: 'Periodic polling once a second' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: '`nextTick` откладывает работу до конца текущей операции, что и нужно для событий после конструктора и единообразного асинхронного API. Для разбиения работы он не подходит: очередь опустошается до I/O, так что I/O так и не получит управление. Для этого нужен `setImmediate`, для опроса — `setInterval`.',
            en: '`nextTick` defers work to the end of the current operation, which is what events after a constructor and a consistently asynchronous API need. It does not suit chunking: the queue drains before I/O, so I/O never gets a turn. Chunking needs `setImmediate`, polling needs `setInterval`.',
          },
          difficulty: 2,
        },
        {
          id: 'await-queue',
          kind: 'single',
          prompt: { ru: 'В какую очередь попадает продолжение после `await` в async-функции?', en: 'Which queue does the continuation after `await` in an async function go to?' },
          options: [
            { id: 'a', text: { ru: 'В очередь микрозадач V8', en: 'The V8 microtask queue' } },
            { id: 'b', text: { ru: 'В очередь `process.nextTick`', en: 'The `process.nextTick` queue' } },
            { id: 'c', text: { ru: 'В фазу check', en: 'The check phase' } },
            { id: 'd', text: { ru: 'В фазу timers', en: 'The timers phase' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`await` — это синтаксис над промисами: продолжение — реакция промиса, то есть микрозадача V8. Очередь `nextTick` принадлежит Node и заполняется только явными вызовами `process.nextTick`.',
            en: '`await` is syntax over promises: the continuation is a promise reaction, that is, a V8 microtask. The `nextTick` queue belongs to Node and is filled only by explicit `process.nextTick` calls.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'event-loop-model',
          title: { ru: 'Модель event loop', en: 'An event-loop model' },
          description: {
            ru: 'Напишите `runSchedule(main)` — упрощённую модель порядка выполнения в Node для CommonJS-скрипта. `main` получает объект `{ log, nextTick, microtask, timeout, immediate }`:\n\n- `log(value)` — добавить значение в журнал;\n- `nextTick(cb)`, `microtask(cb)`, `immediate(cb)` — поставить колбэк в соответствующую очередь;\n- `timeout(cb, ms = 0)` — таймер.\n\n`runSchedule` возвращает массив журнала. Правила модели:\n\n1. Сначала выполняется `main`, затем очереди опустошаются: вся очередь `nextTick`, затем вся очередь микрозадач; если появились новые `nextTick`, повторить, пока обе очереди не пусты. То же опустошение выполняется после **каждого** колбэка таймера и `immediate`.\n2. Виртуальные часы стартуют с 0; срок таймера — текущее время плюс `ms`.\n3. Итерация цикла: фаза timers выполняет таймеры, которые **существовали на момент начала фазы** и чей срок ≤ текущего времени, по возрастанию срока, а при равенстве — в порядке создания. Затем фаза check выполняет `immediate`, поставленные **до начала фазы** (новые — на следующей итерации).\n4. Если за итерацию ничего не выполнилось, часы переводятся на ближайший срок таймера. Цикл заканчивается, когда нет ни таймеров, ни `immediate`.\n\nМодель считает, что `timeout(cb, 0)` из главного скрипта уже истёк к первой итерации; в настоящем Node такой порядок не гарантирован.',
            en: 'Write `runSchedule(main)`, a simplified model of Node\'s execution order for a CommonJS script. `main` receives an object `{ log, nextTick, microtask, timeout, immediate }`:\n\n- `log(value)` appends a value to the log;\n- `nextTick(cb)`, `microtask(cb)`, `immediate(cb)` queue a callback in the matching queue;\n- `timeout(cb, ms = 0)` is a timer.\n\n`runSchedule` returns the log array. Model rules:\n\n1. `main` runs first, then the queues are drained: the whole `nextTick` queue, then the whole microtask queue; if new `nextTick` callbacks appeared, repeat until both queues are empty. The same drain runs after **every** timer and `immediate` callback.\n2. The virtual clock starts at 0; a timer is due at the current time plus `ms`.\n3. A loop iteration: the timers phase runs the timers that **existed when the phase started** and are due at or before the current time, by due time, ties in creation order. Then the check phase runs the `immediate` callbacks queued **before the phase started** (new ones wait for the next iteration).\n4. If nothing ran during an iteration, the clock jumps to the nearest timer due time. The loop ends when there are no timers and no `immediate` callbacks.\n\nThe model assumes that `timeout(cb, 0)` from the main script has expired by the first iteration; real Node does not guarantee that order.',
          },
          difficulty: 3,
          language: 'javascript',
          starter:
            'function runSchedule(main) {\n  const log = [];\n  main({\n    log: (value) => log.push(value),\n    nextTick: (cb) => cb(),\n    microtask: (cb) => cb(),\n    timeout: (cb) => cb(),\n    immediate: (cb) => cb(),\n  });\n  return log;\n}\n',
          solution: `function runSchedule(main) {
  const log = [];
  const ticks = [];
  const microtasks = [];
  let timers = [];
  let immediates = [];
  let now = 0;
  let created = 0;

  const drain = () => {
    while (ticks.length || microtasks.length) {
      while (ticks.length) ticks.shift()();
      while (microtasks.length) microtasks.shift()();
    }
  };

  main({
    log: (value) => log.push(value),
    nextTick: (cb) => ticks.push(cb),
    microtask: (cb) => microtasks.push(cb),
    timeout: (cb, ms = 0) => timers.push({ cb, due: now + ms, order: created++ }),
    immediate: (cb) => immediates.push(cb),
  });
  drain();

  while (timers.length || immediates.length) {
    const dueTimers = timers
      .filter((timer) => timer.due <= now)
      .sort((a, b) => a.due - b.due || a.order - b.order);
    timers = timers.filter((timer) => !dueTimers.includes(timer));
    for (const timer of dueTimers) {
      timer.cb();
      drain();
    }

    const batch = immediates;
    immediates = [];
    for (const cb of batch) {
      cb();
      drain();
    }

    if (dueTimers.length === 0 && batch.length === 0) {
      now = Math.min(...timers.map((timer) => timer.due));
    }
  }
  return log;
}
`,
          tests: `
test('sync code, then nextTick, then microtasks', () => {
  const log = runSchedule(({ log, nextTick, microtask }) => {
    microtask(() => log('promise'));
    nextTick(() => log('tick'));
    log('sync');
  });
  expect(log).toEqual(['sync', 'tick', 'promise']);
});

test('nextTick added from a microtask waits for the whole microtask queue', () => {
  const log = runSchedule(({ log, nextTick, microtask }) => {
    microtask(() => {
      log('p1');
      nextTick(() => log('t2'));
      microtask(() => log('p2'));
    });
    nextTick(() => log('t1'));
  });
  expect(log).toEqual(['t1', 'p1', 'p2', 't2']);
});

test('queues are drained after every timer', () => {
  const log = runSchedule(({ log, timeout, microtask }) => {
    timeout(() => { log('T1'); microtask(() => log('P1')); });
    timeout(() => { log('T2'); microtask(() => log('P2')); });
  });
  expect(log).toEqual(['T1', 'P1', 'T2', 'P2']);
});

test('queues are drained after every immediate', () => {
  const log = runSchedule(({ log, immediate, nextTick }) => {
    immediate(() => { log('I1'); nextTick(() => log('tick')); });
    immediate(() => log('I2'));
  });
  expect(log).toEqual(['I1', 'tick', 'I2']);
});

test('timers run by due time, immediates before later timers', () => {
  const log = runSchedule(({ log, timeout, immediate }) => {
    timeout(() => log('slow'), 20);
    timeout(() => log('fast'), 5);
    immediate(() => log('immediate'));
  });
  expect(log).toEqual(['immediate', 'fast', 'slow']);
});

test('an immediate queued from a timer runs before a new zero timer', () => {
  const log = runSchedule(({ log, timeout, immediate }) => {
    timeout(() => {
      timeout(() => log('T2'));
      immediate(() => log('I'));
    });
  });
  expect(log).toEqual(['I', 'T2']);
});

test('an immediate queued from an immediate waits for the next iteration', () => {
  const log = runSchedule(({ log, timeout, immediate }) => {
    immediate(() => {
      log('I1');
      timeout(() => log('T'));
      immediate(() => log('I3'));
    });
    immediate(() => log('I2'));
  });
  expect(log).toEqual(['I1', 'I2', 'T', 'I3']);
});
`,
          hints: [
            {
              ru: 'Храните таймеры как `{ cb, due, order }`. В начале фазы timers отберите истёкшие и отсортируйте их, а новую очередь `immediate` заведите до выполнения пачки.',
              en: 'Store timers as `{ cb, due, order }`. At the start of the timers phase pick the due ones and sort them, and start a fresh `immediate` queue before running the batch.',
            },
          ],
        },
      ],
    },
    {
      id: 'blocking-vs-non-blocking',
      title: { ru: 'Блокирующий и неблокирующий код', en: 'Blocking and non-blocking code' },
      summary: {
        ru: 'Синхронные API, CPU-работа, ReDoS и большой JSON; разбиение работы и вынос в воркеры.',
        en: 'Synchronous APIs, CPU work, ReDoS and large JSON; partitioning work and offloading it to workers.',
      },
      sources: [
        { title: 'Node.js — Overview of Blocking vs Non-Blocking', url: 'https://nodejs.org/en/learn/asynchronous-work/overview-of-blocking-vs-non-blocking' },
        { title: 'Node.js — Don\'t Block the Event Loop (or the Worker Pool)', url: 'https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop' },
      ],
      quiz: [
        {
          id: 'redos-pattern',
          kind: 'single',
          prompt: { ru: 'Какое регулярное выражение уязвимо к ReDoS?', en: 'Which regular expression is vulnerable to ReDoS?' },
          options: [
            { id: 'a', text: '`/^(a+)+$/`' },
            { id: 'b', text: '`/^a+$/`' },
            { id: 'c', text: '`/^[a-z]{1,10}$/`' },
            { id: 'd', text: '`/^\\d{3}-\\d{4}$/`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Вложенные квантификаторы `(a+)+` дают экспоненциальное число способов разбить строку `aaa…a!`, и при неудаче движок перебирает их все. В остальных шаблонах каждый символ сопоставляется единственным способом.',
            en: 'The nested quantifiers `(a+)+` give an exponential number of ways to split `aaa…a!`, and on failure the engine tries them all. In the other patterns every character can match in only one way.',
          },
          difficulty: 2,
        },
        {
          id: 'sync-acceptable',
          kind: 'multiple',
          prompt: { ru: 'Где использование `fs.readFileSync` допустимо?', en: 'Where is using `fs.readFileSync` acceptable?' },
          options: [
            { id: 'a', text: { ru: 'Чтение конфигурации при старте, до `server.listen()`', en: 'Reading configuration at startup, before `server.listen()`' } },
            { id: 'b', text: { ru: 'CLI-утилита, которая обрабатывает один файл и завершается', en: 'A CLI tool that processes one file and exits' } },
            { id: 'c', text: { ru: 'Обработчик HTTP-запроса, отдающий файл', en: 'An HTTP request handler that serves a file' } },
            { id: 'd', text: { ru: 'Скрипт сборки', en: 'A build script' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Синхронный вызов вредит, только когда в это время должны обслуживаться другие клиенты. При старте, в CLI и сборке конкурентной работы нет. В обработчике запроса чтение блокирует всех остальных клиентов.',
            en: 'A synchronous call hurts only when other clients must be served meanwhile. At startup, in a CLI and in a build there is no concurrent work. In a request handler the read blocks every other client.',
          },
          difficulty: 1,
        },
        {
          id: 'mixing-sync-async',
          kind: 'single',
          prompt: {
            ru: 'Чем опасен код?\n\n```js\nfs.readFile(\'/data.json\', (err, data) => { /* ... */ });\nfs.unlinkSync(\'/data.json\');\n```',
            en: 'What is dangerous about this code?\n\n```js\nfs.readFile(\'/data.json\', (err, data) => { /* ... */ });\nfs.unlinkSync(\'/data.json\');\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Файл может быть удалён раньше, чем прочитан, и колбэк получит ошибку', en: 'The file may be deleted before it is read, and the callback gets an error' } },
            { id: 'b', text: { ru: 'Ничем: `unlinkSync` дождётся завершения `readFile`', en: 'Nothing: `unlinkSync` waits for `readFile` to finish' } },
            { id: 'c', text: { ru: '`readFile` выполнится синхронно, раз рядом есть синхронный вызов', en: '`readFile` runs synchronously because a synchronous call is next to it' } },
            { id: 'd', text: { ru: 'Это синтаксическая ошибка', en: 'It is a syntax error' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`readFile` только запускает операцию и сразу возвращается; `unlinkSync` выполняется немедленно и не знает о незавершённом чтении. Зависимую операцию нужно выполнять в колбэке или после `await`.',
            en: '`readFile` only starts the operation and returns at once; `unlinkSync` runs immediately and knows nothing about the pending read. The dependent operation belongs in the callback or after `await`.',
          },
          difficulty: 1,
        },
        {
          id: 'partition-yield',
          kind: 'single',
          prompt: {
            ru: 'Долгий цикл разбили на порции. Чем передавать управление между порциями, чтобы сервер успевал обрабатывать I/O?',
            en: 'A long loop was split into chunks. What should yield between chunks so that the server keeps handling I/O?',
          },
          options: [
            { id: 'a', text: '`setImmediate(step)`' },
            { id: 'b', text: '`process.nextTick(step)`' },
            { id: 'c', text: '`Promise.resolve().then(step)`' },
            { id: 'd', text: '`step()`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`setImmediate` ставит следующую порцию в фазу check следующей итерации, и между порциями цикл проходит poll. `nextTick` и микрозадачи опустошаются до перехода к следующей фазе, поэтому вся работа выполнится без пауз на I/O.',
            en: '`setImmediate` puts the next chunk in the check phase of the next iteration, and the loop goes through poll between chunks. `nextTick` and microtasks drain before the next phase, so all the work runs without pauses for I/O.',
          },
          difficulty: 2,
        },
        {
          id: 'async-json',
          kind: 'single',
          prompt: {
            ru: 'Обработчик объявлен как `async` и делает `JSON.parse` тела запроса размером 100 МБ. Что происходит с другими запросами?',
            en: 'A handler is declared `async` and runs `JSON.parse` on a 100 MB request body. What happens to other requests?',
          },
          options: [
            { id: 'a', text: { ru: 'Ждут: `JSON.parse` синхронен и занимает главный поток', en: 'They wait: `JSON.parse` is synchronous and occupies the main thread' } },
            { id: 'b', text: { ru: 'Обрабатываются параллельно, ведь функция `async`', en: 'They run in parallel because the function is `async`' } },
            { id: 'c', text: { ru: 'Обрабатываются параллельно: `JSON.parse` уходит в пул потоков', en: 'They run in parallel: `JSON.parse` goes to the thread pool' } },
            { id: 'd', text: { ru: 'Получают ошибку `EBUSY`', en: 'They get an `EBUSY` error' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`async` не переносит код в другой поток: тело функции выполняется в главном потоке до первого `await`. `JSON.parse` — синхронная операция V8, в пул потоков она не попадает. Решение — лимит размера тела, потоковый парсер или воркер.',
            en: '`async` does not move code to another thread: the function body runs on the main thread up to the first `await`. `JSON.parse` is a synchronous V8 operation and never reaches the thread pool. The fix is a body size limit, a streaming parser or a worker.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'map-in-chunks',
          title: { ru: 'Обработка массива порциями', en: 'Processing an array in chunks' },
          description: {
            ru: 'Напишите `mapInChunks(items, chunkSize, fn)`, которая возвращает промис массива `items.map(fn)`, но обрабатывает элементы порциями по `chunkSize` и между порциями отдаёт управление циклу событий через макрозадачу `setTimeout(resolve, 0)` (в песочнице нет `setImmediate`). `fn` вызывается с `(item, index)`. Таймер, запланированный до вызова, должен успеть сработать до обработки последней порции, а внутри одной порции управление не отдаётся.',
            en: 'Write `mapInChunks(items, chunkSize, fn)` that returns a promise of the array `items.map(fn)`, but processes the items in chunks of `chunkSize` and yields to the event loop between chunks with a `setTimeout(resolve, 0)` macrotask (the sandbox has no `setImmediate`). `fn` is called with `(item, index)`. A timer scheduled before the call must fire before the last chunk is processed, and there is no yielding inside one chunk.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'async function mapInChunks(items, chunkSize, fn) {\n  return items.map(fn);\n}\n',
          solution: `async function mapInChunks(items, chunkSize, fn) {
  const result = [];
  for (let start = 0; start < items.length; start += chunkSize) {
    if (start > 0) await new Promise((resolve) => setTimeout(resolve, 0));
    const end = Math.min(start + chunkSize, items.length);
    for (let index = start; index < end; index++) {
      result.push(fn(items[index], index));
    }
  }
  return result;
}
`,
          tests: `
test('returns the mapped array', async () => {
  const result = await mapInChunks([1, 2, 3, 4, 5], 2, (x, i) => x * 10 + i);
  expect(result).toEqual([10, 21, 32, 43, 54]);
});

test('yields to the event loop between chunks', async () => {
  let timerFired = false;
  setTimeout(() => { timerFired = true; }, 0);
  let firedBeforeLast;
  await mapInChunks([1, 2, 3, 4, 5, 6, 7], 3, (x) => {
    if (x === 7) firedBeforeLast = timerFired;
    return x;
  });
  expect(firedBeforeLast).toBe(true);
});

test('does not yield inside a chunk', async () => {
  let timerFired = false;
  setTimeout(() => { timerFired = true; }, 0);
  const seen = [];
  await mapInChunks([1, 2, 3, 4], 4, (x) => { seen.push(timerFired); return x; });
  expect(seen).toEqual([false, false, false, false]);
});

test('handles an empty array', async () => {
  expect(await mapInChunks([], 3, (x) => x)).toEqual([]);
});
`,
          hints: [
            {
              ru: 'Идите по массиву шагом `chunkSize` и перед каждой порцией, кроме первой, делайте `await new Promise((r) => setTimeout(r, 0))`.',
              en: 'Walk the array in steps of `chunkSize` and before every chunk except the first do `await new Promise((r) => setTimeout(r, 0))`.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'io-full-order',
      kind: 'single',
      prompt: {
        ru: 'Что выведет CommonJS-скрипт?\n\n```js\nconst fs = require(\'node:fs\');\nfs.readFile(__filename, () => {\n  setTimeout(() => console.log(\'timeout\'), 0);\n  setImmediate(() => console.log(\'immediate\'));\n  process.nextTick(() => console.log(\'tick\'));\n  Promise.resolve().then(() => console.log(\'promise\'));\n});\n```',
        en: 'What does the CommonJS script print?\n\n```js\nconst fs = require(\'node:fs\');\nfs.readFile(__filename, () => {\n  setTimeout(() => console.log(\'timeout\'), 0);\n  setImmediate(() => console.log(\'immediate\'));\n  process.nextTick(() => console.log(\'tick\'));\n  Promise.resolve().then(() => console.log(\'promise\'));\n});\n```',
      },
      options: [
        { id: 'a', text: '`tick promise immediate timeout`' },
        { id: 'b', text: '`promise tick immediate timeout`' },
        { id: 'c', text: '`tick promise timeout immediate`' },
        { id: 'd', text: '`immediate timeout tick promise`' },
      ],
      correct: ['a'],
      explanation: {
        ru: 'После колбэка poll сразу опустошаются очереди: сначала `nextTick`, потом промисы. Затем фаза check с `setImmediate`, и только на следующей итерации — таймер. Здесь всё детерминировано, потому что колбэк выполняется в фазе poll.',
        en: 'Right after the poll callback the queues drain: `nextTick` first, then promises. Then the check phase with `setImmediate`, and only on the next iteration the timer. Everything is deterministic here because the callback runs in the poll phase.',
      },
      difficulty: 2,
    },
    {
      id: 'what-blocks-everyone',
      kind: 'multiple',
      prompt: { ru: 'Что в обработчике запроса замедлит ответы всем клиентам?', en: 'What in a request handler slows down responses for every client?' },
      options: [
        { id: 'a', text: '`crypto.pbkdf2Sync(password, salt, 1_000_000, 64, \'sha512\')`' },
        { id: 'b', text: { ru: '`await db.query(...)`, если запрос к базе идёт 2 секунды', en: '`await db.query(...)` when the database query takes 2 seconds' } },
        { id: 'c', text: { ru: '`JSON.stringify` объекта на 200 МБ', en: '`JSON.stringify` of a 200 MB object' } },
        { id: 'd', text: { ru: 'Рекурсивный `process.nextTick` без условия остановки', en: 'A recursive `process.nextTick` without a stop condition' } },
        { id: 'e', text: { ru: 'Цикл, разбитый на порции через `setImmediate`', en: 'A loop split into chunks with `setImmediate`' } },
      ],
      correct: ['a', 'c', 'd'],
      explanation: {
        ru: 'Синхронная криптография, сериализация огромного объекта и бесконечная очередь `nextTick` держат главный поток. Медленный запрос к базе — это ожидание I/O: поток свободен, пока ответ не пришёл. Порции через `setImmediate` пропускают I/O между собой.',
        en: 'Synchronous crypto, serializing a huge object and an endless `nextTick` queue hold the main thread. A slow database query is waiting on I/O: the thread is free until the reply arrives. Chunks via `setImmediate` let I/O run between them.',
      },
      difficulty: 2,
    },
    {
      id: 'pool-starved-fs',
      kind: 'single',
      prompt: {
        ru: 'Под нагрузкой каждый запрос вызывает асинхронный `crypto.scrypt` с тяжёлыми параметрами. Задержка event loop низкая, но чтение файлов стало медленным. Почему?',
        en: 'Under load every request calls async `crypto.scrypt` with heavy parameters. Event-loop lag is low, but file reads became slow. Why?',
      },
      options: [
        { id: 'a', text: { ru: '`scrypt` и `fs` делят один пул потоков, и он занят', en: '`scrypt` and `fs` share one thread pool, and it is busy' } },
        { id: 'b', text: { ru: '`scrypt` блокирует главный поток', en: '`scrypt` blocks the main thread' } },
        { id: 'c', text: { ru: 'Очередь `nextTick` переполнена', en: 'The `nextTick` queue is overflowing' } },
        { id: 'd', text: { ru: 'Фаза close callbacks выполняется слишком долго', en: 'The close callbacks phase takes too long' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Асинхронный `scrypt` выполняется в пуле libuv, поэтому главный поток свободен и задержка цикла мала. Но в пуле по умолчанию 4 потока, и операции `fs` ждут в той же очереди. Блокировка главного потока проявилась бы как рост задержки event loop.',
        en: 'Async `scrypt` runs on the libuv pool, so the main thread is free and loop lag is low. But the pool has 4 threads by default, and `fs` operations wait in the same queue. Blocking the main thread would show up as growing event-loop lag.',
      },
      difficulty: 3,
    },
    {
      id: 'outside-phases',
      kind: 'multiple',
      prompt: { ru: 'Какие колбэки выполняются не в фазе event loop, а при опустошении очередей между колбэками?', en: 'Which callbacks run not in an event-loop phase but when the queues drain between callbacks?' },
      options: [
        { id: 'a', text: '`process.nextTick`' },
        { id: 'b', text: { ru: 'Реакции промисов', en: 'Promise reactions' } },
        { id: 'c', text: '`setImmediate`' },
        { id: 'd', text: '`socket.on(\'close\')`' },
        { id: 'e', text: '`setTimeout`' },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: 'Очереди `nextTick` и микрозадач не принадлежат libuv и опустошаются после каждого колбэка любой фазы. `setImmediate` — фаза check, `close` — фаза close callbacks, `setTimeout` — фаза timers.',
        en: 'The `nextTick` and microtask queues do not belong to libuv and drain after every callback of any phase. `setImmediate` is the check phase, `close` is close callbacks, `setTimeout` is timers.',
      },
      difficulty: 1,
    },
    {
      id: 'dns-slows-fs',
      kind: 'single',
      prompt: {
        ru: 'Сервис делает много исходящих HTTP-запросов по доменным именам, и DNS отвечает медленно. Почему от этого может замедлиться `fs.readFile`?',
        en: 'A service makes many outgoing HTTP requests by host name, and DNS is slow. Why can this slow down `fs.readFile`?',
      },
      options: [
        { id: 'a', text: { ru: 'По умолчанию имена разрешаются через `dns.lookup`, который занимает потоки общего пула', en: 'Names are resolved with `dns.lookup` by default, which occupies threads of the shared pool' } },
        { id: 'b', text: { ru: 'HTTP-сокеты читаются в пуле потоков', en: 'HTTP sockets are read on the thread pool' } },
        { id: 'c', text: { ru: 'DNS-ответы обрабатываются в фазе timers', en: 'DNS replies are handled in the timers phase' } },
        { id: 'd', text: { ru: 'Не может: DNS и файловая система никак не связаны', en: 'It cannot: DNS and the file system are unrelated' } },
      ],
      correct: ['a'],
      explanation: {
        ru: '`http` по умолчанию использует `dns.lookup`, а тот вызывает блокирующий `getaddrinfo` в пуле libuv. Медленные ответы держат потоки, и файловым операциям не хватает свободных. Сами сокеты пул не занимают; `dns.resolve*` через c-ares тоже.',
        en: '`http` uses `dns.lookup` by default, which calls the blocking `getaddrinfo` on the libuv pool. Slow replies hold threads, and file operations run short of free ones. Sockets themselves do not occupy the pool; neither does `dns.resolve*` via c-ares.',
      },
      difficulty: 3,
    },
  ],
};
