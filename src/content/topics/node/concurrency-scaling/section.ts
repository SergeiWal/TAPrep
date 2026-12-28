import type { SectionDef } from '../../../types';

export const concurrencyScaling: SectionDef = {
  id: 'concurrency-scaling',
  title: { ru: 'Процессы, воркеры и кластер', en: 'Processes, workers and cluster' },
  summary: {
    ru: 'Как выйти за пределы одного потока: дочерние процессы, worker_threads для вычислений и cluster для использования всех ядер.',
    en: 'How to go beyond one thread: child processes, worker_threads for computation and cluster for using every core.',
  },
  articles: [
    {
      id: 'child-process',
      title: { ru: 'Дочерние процессы', en: 'Child processes' },
      summary: {
        ru: 'spawn, exec, execFile и fork: вывод потоками и буфером, инъекция команд через оболочку, stdio и IPC.',
        en: 'spawn, exec, execFile and fork: streamed and buffered output, command injection through the shell, stdio and IPC.',
      },
      sources: [
        { title: 'Node.js — Child process', url: 'https://nodejs.org/api/child_process.html' },
        { title: 'Node.js — child_process.fork()', url: 'https://nodejs.org/api/child_process.html#child_processforkmodulepath-args-options' },
      ],
      quiz: [
        {
          id: 'injection-fix',
          kind: 'single',
          prompt: {
            ru: '`filename` приходит от пользователя. Какой вызов безопасен от инъекции команд?',
            en: '`filename` comes from a user. Which call is safe from command injection?',
          },
          options: [
            { id: 'a', text: "exec('convert ' + filename + ' out.png')" },
            { id: 'b', text: "execFile('convert', [filename, 'out.png'])" },
            { id: 'c', text: "spawn('convert ' + filename + ' out.png', { shell: true })" },
            { id: 'd', text: "exec(`convert \"${filename}\" out.png`)" },
          ],
          correct: ['b'],
          explanation: {
            ru: '`execFile` с массивом аргументов не запускает оболочку: `;`, `|` и `$()` остаются частью одного аргумента. `exec` и `spawn` с `shell: true` передают строку оболочке, и кавычки не спасают — имя файла может само содержать `"` и закрыть их.',
            en: '`execFile` with an argument array starts no shell: `;`, `|` and `$()` stay part of one argument. `exec` and `spawn` with `shell: true` hand the string to a shell, and quotes do not help — the file name can contain `"` itself and close them.',
          },
          difficulty: 1,
        },
        {
          id: 'large-output',
          kind: 'single',
          prompt: {
            ru: 'Команда выдаёт несколько гигабайт данных, которые нужно записать в файл. Какую функцию выбрать?',
            en: 'A command produces several gigabytes of data that must go to a file. Which function do you pick?',
          },
          options: [
            { id: 'a', text: '`exec`' },
            { id: 'b', text: '`execFile`' },
            { id: 'c', text: '`spawn`' },
            { id: 'd', text: '`execSync`' },
          ],
          correct: ['c'],
          explanation: {
            ru: '`spawn` отдаёт вывод потоком, его можно направить в файл через `pipe` без роста памяти. `exec` и `execFile` копят вывод в буфере, ограниченном `maxBuffer`, а `execSync` к тому же блокирует event loop.',
            en: '`spawn` hands output over as a stream that can be piped to a file without growing memory. `exec` and `execFile` collect output in a buffer capped by `maxBuffer`, and `execSync` also blocks the event loop.',
          },
          difficulty: 1,
        },
        {
          id: 'fork-facts',
          kind: 'multiple',
          prompt: { ru: 'Что верно про `child_process.fork()`?', en: 'What is true about `child_process.fork()`?' },
          options: [
            { id: 'a', text: { ru: 'Запускает новый процесс Node.js', en: 'It starts a new Node.js process' } },
            { id: 'b', text: { ru: 'Открывает IPC-канал: `child.send()` и событие `message`', en: 'It opens an IPC channel: `child.send()` and the `message` event' } },
            { id: 'c', text: { ru: 'Дочерний процесс разделяет кучу с родителем', en: 'The child shares its heap with the parent' } },
            { id: 'd', text: { ru: 'Через `child.send()` можно передать функцию', en: 'A function can be sent through `child.send()`' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: '`fork` запускает отдельный процесс Node.js с IPC-каналом. Память у процессов своя, а сообщения сериализуются, поэтому функции и открытые соединения передать нельзя.',
            en: '`fork` starts a separate Node.js process with an IPC channel. The processes have separate memory and messages are serialized, so functions and open connections cannot be sent.',
          },
          difficulty: 1,
        },
        {
          id: 'pipe-hang',
          kind: 'single',
          prompt: {
            ru: 'Дочерний процесс запущен со `stdio: \'pipe\'`, родитель не читает `child.stdout`. Процесс вывел около 64 КБ и перестал работать, хотя не завершился. Почему?',
            en: 'A child runs with `stdio: \'pipe\'` and the parent never reads `child.stdout`. The child printed about 64 KB and stopped making progress without exiting. Why?',
          },
          options: [
            { id: 'a', text: { ru: 'Буфер pipe заполнился, и запись в stdout блокирует ребёнка', en: 'The pipe buffer is full, so writing to stdout blocks the child' } },
            { id: 'b', text: { ru: 'Node.js убил процесс по `maxBuffer`', en: 'Node.js killed the process because of `maxBuffer`' } },
            { id: 'c', text: { ru: 'Дочерний процесс ждёт сообщения по IPC', en: 'The child is waiting for an IPC message' } },
            { id: 'd', text: { ru: 'Закончился пул потоков libuv', en: 'The libuv thread pool ran out' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'У pipe конечный буфер ядра. Когда его никто не читает, следующая запись ребёнка блокируется. `maxBuffer` относится к `exec`/`execFile` и приводит к завершению процесса с ошибкой, а не к зависанию.',
            en: 'A pipe has a finite kernel buffer. When nobody reads it, the child\'s next write blocks. `maxBuffer` belongs to `exec`/`execFile` and ends the process with an error rather than hanging it.',
          },
          difficulty: 2,
        },
        {
          id: 'spawn-enoent',
          kind: 'single',
          prompt: {
            ru: 'Как `spawn(\'no-such-program\', [])` (без `shell`) сообщит, что программы нет?',
            en: 'How does `spawn(\'no-such-program\', [])` (without `shell`) report that the program does not exist?',
          },
          options: [
            { id: 'a', text: { ru: 'Синхронным исключением из `spawn`', en: 'With a synchronous exception from `spawn`' } },
            { id: 'b', text: { ru: 'Событием `error` с кодом `ENOENT`', en: 'With an `error` event whose code is `ENOENT`' } },
            { id: 'c', text: { ru: 'Только событием `exit` с кодом `127`', en: 'Only with an `exit` event with code `127`' } },
            { id: 'd', text: { ru: 'Никак: процесс просто не выведет ничего', en: 'It does not: the process simply prints nothing' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Неудачный запуск приходит асинхронно событием `error` с `code === \'ENOENT\'`; без слушателя оно уронит родителя. Код `127` возвращает оболочка, а здесь её нет.',
            en: 'A failed start arrives asynchronously as an `error` event with `code === \'ENOENT\'`; without a listener it crashes the parent. Code `127` comes from a shell, and there is none here.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'quote-shell-arg',
          title: { ru: 'Экранирование аргумента оболочки', en: 'Quoting a shell argument' },
          description: {
            ru: 'Иногда оболочки не избежать (например, нужен конвейер `|`). Напишите `quoteShellArg(arg)`, которая превращает строку в один безопасный аргумент POSIX-оболочки: заключает её в одинарные кавычки, а каждую одинарную кавычку внутри заменяет на последовательность `\'\\\'\'` (закрыть кавычку, экранированная кавычка, открыть снова). Пустая строка превращается в `\'\'`.\n\nВнутри одинарных кавычек оболочка не раскрывает ни `$`, ни `;`, ни обратные кавычки. Если оболочка не нужна, лучше `execFile` с массивом аргументов.',
            en: 'Sometimes a shell cannot be avoided (say, you need a `|` pipe). Write `quoteShellArg(arg)` that turns a string into one safe POSIX shell argument: wrap it in single quotes and replace every single quote inside with the sequence `\'\\\'\'` (close the quote, an escaped quote, reopen). An empty string becomes `\'\'`.\n\nInside single quotes the shell expands neither `$`, nor `;`, nor backticks. When no shell is needed, prefer `execFile` with an argument array.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function quoteShellArg(arg) {\n  return arg;\n}\n',
          solution: `function quoteShellArg(arg) {
  return "'" + arg.split("'").join("'\\\\''") + "'";
}
`,
          tests: `
const backslash = String.fromCharCode(92);

test('wraps a plain argument', () => {
  expect(quoteShellArg('photo.jpg')).toBe("'photo.jpg'");
});

test('keeps spaces inside one argument', () => {
  expect(quoteShellArg('my file.txt')).toBe("'my file.txt'");
});

test('neutralises command substitution and separators', () => {
  expect(quoteShellArg('$(rm -rf ~); echo hi')).toBe("'$(rm -rf ~); echo hi'");
});

test('escapes single quotes', () => {
  expect(quoteShellArg("it's")).toBe("'it'" + backslash + "''s'");
});

test('quotes an empty string', () => {
  expect(quoteShellArg('')).toBe("''");
});
`,
          hints: [
            {
              ru: 'Разбейте строку по `\'` и склейте части через `\'\\\'\'`, затем оберните результат в `\'...\'`.',
              en: 'Split the string on `\'`, join the parts with `\'\\\'\'`, then wrap the result in `\'...\'`.',
            },
          ],
        },
      ],
    },
    {
      id: 'worker-threads',
      title: { ru: 'Потоки: worker_threads', en: 'Threads: worker_threads' },
      summary: {
        ru: 'Worker, parentPort и workerData, структурное клонирование и передача владения, SharedArrayBuffer и Atomics, воркеры против пула libuv.',
        en: 'Worker, parentPort and workerData, structured clone and transfer, SharedArrayBuffer and Atomics, workers versus the libuv pool.',
      },
      sources: [
        { title: 'Node.js — Worker threads', url: 'https://nodejs.org/api/worker_threads.html' },
        { title: "Node.js — Don't block the event loop (Learn)", url: 'https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop' },
        { title: 'MDN — Atomics', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics' },
      ],
      quiz: [
        {
          id: 'io-bound',
          kind: 'single',
          prompt: {
            ru: 'Сервис почти всё время ждёт ответов PostgreSQL и внешних API. Поднимет ли пропускную способность перенос обработчиков в `worker_threads`?',
            en: 'A service spends almost all its time waiting for PostgreSQL and external APIs. Will moving the handlers into `worker_threads` raise throughput?',
          },
          options: [
            { id: 'a', text: { ru: 'Да, в разы: каждый воркер — отдельный поток', en: 'Yes, many times over: each worker is a separate thread' } },
            { id: 'b', text: { ru: 'Нет: ввод-вывод уже неблокирующий, а воркеры добавят расходы на сериализацию', en: 'No: the I/O is already non-blocking, and workers add serialization overhead' } },
            { id: 'c', text: { ru: 'Да, потому что воркеры используют пул libuv', en: 'Yes, because workers use the libuv pool' } },
            { id: 'd', text: { ru: 'Нет, потому что воркеры не умеют ходить в сеть', en: 'No, because workers cannot use the network' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Воркеры помогают, когда поток занят вычислениями. Ожидание базы и сети и так не занимает поток, поэтому выигрыша нет, а копирование сообщений добавляет работу. Сеть в воркере доступна — дело не в этом.',
            en: 'Workers help when the thread is busy computing. Waiting for the database and network does not occupy the thread anyway, so nothing is gained while copying messages adds work. Workers can use the network — that is not the reason.',
          },
          difficulty: 1,
        },
        {
          id: 'transfer-detached',
          kind: 'single',
          prompt: {
            ru: 'Что выведет главный поток?\n\n```js\nconst buffer = new ArrayBuffer(1024);\nworker.postMessage({ buffer }, [buffer]);\nconsole.log(buffer.byteLength);\n```',
            en: 'What does the main thread print?\n\n```js\nconst buffer = new ArrayBuffer(1024);\nworker.postMessage({ buffer }, [buffer]);\nconsole.log(buffer.byteLength);\n```',
          },
          options: [
            { id: 'a', text: '`1024`' },
            { id: 'b', text: '`0`' },
            { id: 'c', text: '`undefined`' },
            { id: 'd', text: { ru: '`TypeError`', en: '`TypeError`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Буфер из списка передачи перемещается в воркер без копирования, а в отправителе становится отсоединённым с длиной `0`. Без второго аргумента буфер был бы скопирован и остался бы `1024`.',
            en: 'A buffer in the transfer list moves to the worker without a copy and becomes detached in the sender with length `0`. Without the second argument the buffer would be copied and stay `1024`.',
          },
          difficulty: 2,
        },
        {
          id: 'structured-clone',
          kind: 'multiple',
          prompt: {
            ru: 'Что сохранится при передаче через `postMessage()` (структурное клонирование)?',
            en: 'What survives being sent through `postMessage()` (structured clone)?',
          },
          options: [
            { id: 'a', text: '`Map`' },
            { id: 'b', text: '`Date`' },
            { id: 'c', text: '`Uint8Array`' },
            { id: 'd', text: { ru: 'Функция-колбэк', en: 'A callback function' } },
            { id: 'e', text: { ru: 'Прототип и методы экземпляра класса', en: 'The prototype and methods of a class instance' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Структурное клонирование поддерживает `Map`, `Set`, `Date`, типизированные массивы и обычные объекты. Функции вызывают `DataCloneError`, а экземпляр класса приходит простым объектом без прототипа и методов.',
            en: 'Structured clone supports `Map`, `Set`, `Date`, typed arrays and plain objects. Functions cause a `DataCloneError`, and a class instance arrives as a plain object without its prototype and methods.',
          },
          difficulty: 2,
        },
        {
          id: 'libuv-pool',
          kind: 'single',
          prompt: { ru: 'Что выполняется в пуле потоков libuv?', en: 'What runs in the libuv thread pool?' },
          options: [
            { id: 'a', text: { ru: 'Колбэк `setTimeout`', en: 'A `setTimeout` callback' } },
            { id: 'b', text: { ru: 'Вычисление `crypto.pbkdf2()`', en: 'The computation of `crypto.pbkdf2()`' } },
            { id: 'c', text: { ru: 'Ваш обработчик HTTP-запроса', en: 'Your HTTP request handler' } },
            { id: 'd', text: { ru: 'Цикл на JavaScript, считающий простые числа', en: 'A JavaScript loop computing primes' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'В пул libuv уходят нативные операции Node.js: асинхронные `crypto.pbkdf2`, `zlib`, часть `fs`, `dns.lookup`. Любой ваш JavaScript, включая колбэки таймеров и обработчики, выполняется в главном потоке; для него нужен `worker_threads`.',
            en: 'The libuv pool runs Node.js native operations: asynchronous `crypto.pbkdf2`, `zlib`, some of `fs`, `dns.lookup`. All of your JavaScript, timer callbacks and handlers included, runs on the main thread; that is what `worker_threads` is for.',
          },
          difficulty: 2,
        },
        {
          id: 'worker-exception',
          kind: 'single',
          prompt: {
            ru: 'В воркере произошло непойманное исключение. Что будет?',
            en: 'An uncaught exception happens inside a worker. What follows?',
          },
          options: [
            { id: 'a', text: { ru: 'Падает весь процесс вместе с главным потоком', en: 'The whole process crashes together with the main thread' } },
            { id: 'b', text: { ru: 'На объекте `Worker` в главном потоке срабатывает `error`, воркер завершается', en: 'The `Worker` object in the main thread emits `error` and the worker exits' } },
            { id: 'c', text: { ru: 'Исключение молча игнорируется, воркер продолжает работу', en: 'The exception is silently ignored and the worker keeps running' } },
            { id: 'd', text: { ru: 'Воркер автоматически перезапускается', en: 'The worker restarts automatically' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Исключение воркера доставляется главному потоку событием `error` на объекте `Worker`, затем приходит `exit`. Главный поток продолжает работу; перезапуск — ваша задача (обычно её делает пул).',
            en: 'A worker exception is delivered to the main thread as an `error` event on the `Worker` object, followed by `exit`. The main thread keeps running; restarting is your job (usually the pool does it).',
          },
          difficulty: 1,
        },
        {
          id: 'atomics-why',
          kind: 'single',
          prompt: {
            ru: 'Два потока увеличивают один счётчик в `Int32Array` поверх `SharedArrayBuffer` через `counter[0]++`. Итог иногда меньше ожидаемого. Что исправит?',
            en: 'Two threads increment one counter in an `Int32Array` over a `SharedArrayBuffer` with `counter[0]++`. The total is sometimes lower than expected. What fixes it?',
          },
          options: [
            { id: 'a', text: '`Atomics.add(counter, 0, 1)`' },
            { id: 'b', text: { ru: 'Передать буфер в списке передачи', en: 'Pass the buffer in the transfer list' } },
            { id: 'c', text: '`await counter[0]++`' },
            { id: 'd', text: { ru: 'Увеличить `UV_THREADPOOL_SIZE`', en: 'Raise `UV_THREADPOOL_SIZE`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`counter[0]++` — это чтение, сложение и запись; два потока могут прочитать одно значение и потерять приращение. `Atomics.add` выполняет эту операцию атомарно. Передача владения сделала бы память недоступной второму потоку.',
            en: '`counter[0]++` is a read, an add and a write; two threads can read the same value and lose an increment. `Atomics.add` performs it atomically. A transfer would make the memory unavailable to the second thread.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'worker-pool',
          title: { ru: 'Пул с ограничением параллелизма', en: 'A pool with a concurrency limit' },
          description: {
            ru: 'Пул воркеров отправляет задачи не больше чем в N потоков, остальные ждут в очереди. Смоделируйте это без потоков: напишите `createPool(limit)`, которая возвращает объект с методом `run(task)`.\n\n- `task` — функция без аргументов, возвращающая Promise;\n- `run` возвращает Promise с результатом или ошибкой этой задачи;\n- одновременно выполняется не больше `limit` задач, остальные запускаются по мере освобождения слотов в порядке вызова `run` (FIFO);\n- упавшая задача отклоняет только свой Promise и освобождает слот.',
            en: 'A worker pool sends tasks to at most N threads while the rest wait in a queue. Model it without threads: write `createPool(limit)` that returns an object with a `run(task)` method.\n\n- `task` is a function with no arguments that returns a Promise;\n- `run` returns a Promise of that task\'s result or error;\n- at most `limit` tasks run at once; the rest start as slots free up, in the order `run` was called (FIFO);\n- a failing task rejects only its own Promise and frees its slot.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function createPool(limit) {\n  return {\n    run: (task) => task(),\n  };\n}\n',
          solution:
            'function createPool(limit) {\n  let active = 0;\n  const queue = [];\n  const next = () => {\n    if (active >= limit || queue.length === 0) return;\n    const { task, resolve, reject } = queue.shift();\n    active++;\n    Promise.resolve()\n      .then(task)\n      .then(resolve, reject)\n      .finally(() => {\n        active--;\n        next();\n      });\n  };\n  return {\n    run(task) {\n      return new Promise((resolve, reject) => {\n        queue.push({ task, resolve, reject });\n        next();\n      });\n    },\n  };\n}\n',
          tests: `
test('returns each task result', async () => {
  const pool = createPool(2);
  const results = await Promise.all([1, 2, 3].map((n) => pool.run(async () => {
    await sleep(5);
    return n * 2;
  })));
  expect(results).toEqual([2, 4, 6]);
});

test('never runs more than limit tasks at once and uses all slots', async () => {
  const pool = createPool(2);
  let active = 0;
  let peak = 0;
  const task = async () => {
    active++;
    peak = Math.max(peak, active);
    await sleep(10);
    active--;
  };
  await Promise.all(Array.from({ length: 6 }, () => pool.run(task)));
  expect(peak).toBe(2);
});

test('starts queued tasks in FIFO order', async () => {
  const pool = createPool(1);
  const started = [];
  await Promise.all([0, 1, 2, 3].map((n) => pool.run(async () => {
    started.push(n);
    await sleep(2);
  })));
  expect(started).toEqual([0, 1, 2, 3]);
});

test('a failing task rejects only its own promise and frees the slot', async () => {
  const pool = createPool(1);
  const failed = pool.run(async () => {
    throw new Error('crashed');
  }).catch((e) => e.message);
  const next = pool.run(async () => 'next');
  expect(await failed).toBe('crashed');
  expect(await next).toBe('next');
});
`,
          hints: [
            {
              ru: 'Храните счётчик активных задач и очередь `{ task, resolve, reject }`. После завершения задачи в `finally` уменьшайте счётчик и запускайте следующую.',
              en: 'Keep a count of active tasks and a queue of `{ task, resolve, reject }`. When a task settles, decrement the count in `finally` and start the next one.',
            },
          ],
        },
      ],
    },
    {
      id: 'cluster',
      title: { ru: 'Модуль cluster и масштабирование', en: 'The cluster module and scaling' },
      summary: {
        ru: 'Первичный и рабочие процессы, общий порт, round-robin, состояние и sticky sessions, cluster против PM2 и контейнеров.',
        en: 'Primary and worker processes, a shared port, round-robin, state and sticky sessions, cluster versus PM2 and containers.',
      },
      sources: [
        { title: 'Node.js — Cluster', url: 'https://nodejs.org/api/cluster.html' },
        { title: 'Node.js — Cluster: how it works', url: 'https://nodejs.org/api/cluster.html#how-it-works' },
      ],
      quiz: [
        {
          id: 'port-sharing',
          kind: 'single',
          prompt: {
            ru: 'Как по умолчанию в Linux четыре рабочих процесса кластера обслуживают порт 3000?',
            en: 'By default on Linux, how do four cluster workers serve port 3000?',
          },
          options: [
            { id: 'a', text: { ru: 'Первичный процесс принимает соединения и раздаёт их рабочим по кругу', en: 'The primary accepts connections and hands them to workers in turn' } },
            { id: 'b', text: { ru: 'Каждый рабочий слушает свой порт 3000–3003', en: 'Each worker listens on its own port, 3000–3003' } },
            { id: 'c', text: { ru: 'Рабочие процессы — это потоки одного процесса с общим сокетом', en: 'Workers are threads of one process with a shared socket' } },
            { id: 'd', text: { ru: 'Соединение получает тот рабочий, который запустился первым', en: 'The worker that started first gets every connection' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'На всех платформах, кроме Windows, политика по умолчанию — round-robin: первичный процесс принимает соединение и передаёт его рабочему. Рабочие — отдельные процессы, а не потоки, и порт у них общий.',
            en: 'On every platform except Windows the default policy is round-robin: the primary accepts a connection and passes it to a worker. Workers are separate processes, not threads, and they share the port.',
          },
          difficulty: 1,
        },
        {
          id: 'memory-sessions',
          kind: 'single',
          prompt: {
            ru: 'Сессии хранятся в `Map` в памяти. После перехода на кластер из 4 процессов пользователей случайно «разлогинивает». Почему?',
            en: 'Sessions are kept in an in-memory `Map`. After switching to a 4-process cluster, users get logged out at random. Why?',
          },
          options: [
            { id: 'a', text: { ru: 'У каждого процесса своя память, а запросы одного пользователя попадают в разные процессы', en: 'Each process has its own memory, and one user\'s requests land on different processes' } },
            { id: 'b', text: { ru: 'Кластер очищает память при каждом соединении', en: 'The cluster clears memory on every connection' } },
            { id: 'c', text: { ru: '`Map` не работает в рабочих процессах', en: '`Map` does not work in worker processes' } },
            { id: 'd', text: { ru: 'Первичный процесс удаляет cookie', en: 'The primary process strips cookies' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Round-robin отправляет следующий запрос в другой процесс, а там сессии нет. Состояние нужно вынести во внешнее хранилище или закрепить клиента за процессом.',
            en: 'Round-robin sends the next request to another process, which has no such session. State must move to external storage, or the client must be pinned to one process.',
          },
          difficulty: 1,
        },
        {
          id: 'session-fixes',
          kind: 'multiple',
          prompt: { ru: 'Что решает проблему сессий в памяти при кластере?', en: 'What fixes the in-memory session problem in a cluster?' },
          options: [
            { id: 'a', text: { ru: 'Хранить сессии в Redis', en: 'Store sessions in Redis' } },
            { id: 'b', text: { ru: 'Sticky sessions на балансировщике', en: 'Sticky sessions at the load balancer' } },
            { id: 'c', text: { ru: 'Увеличить `UV_THREADPOOL_SIZE`', en: 'Raise `UV_THREADPOOL_SIZE`' } },
            { id: 'd', text: { ru: 'Перейти на `worker_threads` с той же `Map` на уровне модуля', en: 'Switch to `worker_threads` with the same module-level `Map`' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Общее хранилище делает сессию видимой всем процессам, а sticky sessions направляют клиента всегда в один процесс. Пул libuv тут ни при чём, а у каждого воркера `worker_threads` тоже своя куча и свой экземпляр модуля.',
            en: 'Shared storage makes a session visible to every process, and sticky sessions always route the client to one process. The libuv pool is unrelated, and each `worker_threads` worker also has its own heap and its own module instance.',
          },
          difficulty: 2,
        },
        {
          id: 'containers',
          kind: 'single',
          prompt: {
            ru: 'Как обычно масштабируют Node.js-сервис в Kubernetes?',
            en: 'How is a Node.js service usually scaled in Kubernetes?',
          },
          options: [
            { id: 'a', text: { ru: 'Один процесс Node.js на контейнер, больше реплик', en: 'One Node.js process per container, more replicas' } },
            { id: 'b', text: { ru: 'Один под с `cluster` на все ядра узла', en: 'One pod running `cluster` across all node cores' } },
            { id: 'c', text: { ru: 'PM2 в каждом контейнере с максимальным числом процессов', en: 'PM2 in every container with the maximum number of processes' } },
            { id: 'd', text: { ru: 'Увеличить `UV_THREADPOOL_SIZE` до числа ядер', en: 'Raise `UV_THREADPOOL_SIZE` to the number of cores' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Оркестратор уже перезапускает экземпляры, балансирует нагрузку и выкатывает версии, поэтому проще держать один процесс на контейнер и менять число реплик. Кластер внутри контейнера дублирует эти функции и усложняет лимиты ресурсов и обработку сигналов.',
            en: 'The orchestrator already restarts instances, balances load and rolls out versions, so one process per container with a variable replica count is simpler. A cluster inside a container duplicates those functions and complicates resource limits and signal handling.',
          },
          difficulty: 1,
        },
        {
          id: 'latency-vs-throughput',
          kind: 'single',
          prompt: {
            ru: 'Один тяжёлый запрос обрабатывается 800 мс CPU. Что даст кластер из 8 процессов на 8 ядрах?',
            en: 'One heavy request takes 800 ms of CPU. What does an 8-process cluster on 8 cores give you?',
          },
          options: [
            { id: 'a', text: { ru: 'Этот запрос станет обрабатываться за 100 мс', en: 'That request drops to 100 ms' } },
            { id: 'b', text: { ru: 'Время запроса не изменится, но параллельно обработается до 8 таких запросов', en: 'The request time stays the same, but up to 8 such requests run in parallel' } },
            { id: 'c', text: { ru: 'Запрос автоматически разделится между процессами', en: 'The request is split across the processes automatically' } },
            { id: 'd', text: { ru: 'Ничего: кластер работает только для статических файлов', en: 'Nothing: cluster only works for static files' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Кластер повышает пропускную способность: каждый запрос по-прежнему выполняется в одном процессе, но процессы работают на разных ядрах одновременно. Ускорить сам запрос можно только распараллелив вычисление, например через воркеры.',
            en: 'A cluster raises throughput: each request still runs in one process, but the processes work on different cores at once. Speeding up the request itself requires parallelizing the computation, for example with workers.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'sticky-balancer',
          title: { ru: 'Round-robin со sticky sessions', en: 'Round-robin with sticky sessions' },
          description: {
            ru: 'Напишите `createBalancer(workers)` — модель балансировщика. Он возвращает объект с методами:\n\n- `pick(clientId?)` — без `clientId` выбирает следующего рабочего по кругу; с `clientId` возвращает рабочего, за которым клиент уже закреплён, а нового клиента закрепляет за следующим по кругу;\n- `remove(worker)` — рабочий упал: он больше никогда не выбирается, а его клиенты при следующем `pick` закрепляются заново.\n\nПример: для `[\'a\', \'b\', \'c\']` вызовы `pick(\'u1\')`, `pick(\'u2\')`, `pick(\'u1\')`, `pick()` вернут `a`, `b`, `a`, `c`.',
            en: 'Write `createBalancer(workers)`, a model of a load balancer. It returns an object with methods:\n\n- `pick(clientId?)` — without `clientId` picks the next worker in round-robin order; with `clientId` returns the worker the client is already pinned to, and pins a new client to the next worker in order;\n- `remove(worker)` — the worker died: it is never picked again, and its clients are re-pinned on their next `pick`.\n\nExample: for `[\'a\', \'b\', \'c\']` the calls `pick(\'u1\')`, `pick(\'u2\')`, `pick(\'u1\')`, `pick()` return `a`, `b`, `a`, `c`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function createBalancer(workers) {\n  return {\n    pick: (clientId) => workers[0],\n    remove: (worker) => {},\n  };\n}\n',
          solution:
            'function createBalancer(workers) {\n  const pool = [...workers];\n  const pinned = new Map();\n  let cursor = 0;\n  const next = () => {\n    const worker = pool[cursor % pool.length];\n    cursor = (cursor + 1) % pool.length;\n    return worker;\n  };\n  return {\n    pick(clientId) {\n      if (clientId === undefined) return next();\n      const known = pinned.get(clientId);\n      if (known !== undefined && pool.includes(known)) return known;\n      const worker = next();\n      pinned.set(clientId, worker);\n      return worker;\n    },\n    remove(worker) {\n      const index = pool.indexOf(worker);\n      if (index === -1) return;\n      pool.splice(index, 1);\n      if (index < cursor) cursor--;\n      cursor = pool.length ? cursor % pool.length : 0;\n      for (const [clientId, owner] of pinned) {\n        if (owner === worker) pinned.delete(clientId);\n      }\n    },\n  };\n}\n',
          tests: `
test('round-robin without a client id', () => {
  const balancer = createBalancer(['a', 'b', 'c']);
  expect([balancer.pick(), balancer.pick(), balancer.pick(), balancer.pick()]).toEqual(['a', 'b', 'c', 'a']);
});

test('pins a client to one worker', () => {
  const balancer = createBalancer(['a', 'b', 'c']);
  expect([balancer.pick('u1'), balancer.pick('u2'), balancer.pick('u1'), balancer.pick()]).toEqual(['a', 'b', 'a', 'c']);
});

test('re-pins clients of a removed worker', () => {
  const balancer = createBalancer(['a', 'b', 'c']);
  expect(balancer.pick('u1')).toBe('a');
  balancer.remove('a');
  const moved = balancer.pick('u1');
  expect(['b', 'c']).toContain(moved);
  expect(balancer.pick('u1')).toBe(moved);
});

test('never picks a removed worker', () => {
  const balancer = createBalancer(['a', 'b', 'c']);
  balancer.pick();
  balancer.remove('b');
  const picks = Array.from({ length: 6 }, () => balancer.pick());
  expect(picks).not.toContain('b');
  expect(new Set(picks)).toEqual(new Set(['a', 'c']));
});
`,
          hints: [
            {
              ru: 'Храните копию списка рабочих, курсор round-robin и `Map` «клиент → рабочий». При `pick(clientId)` проверяйте, что закреплённый рабочий ещё в списке.',
              en: 'Keep a copy of the worker list, a round-robin cursor and a `Map` of client → worker. In `pick(clientId)` check that the pinned worker is still in the list.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'pick-tool',
      kind: 'single',
      prompt: {
        ru: 'Какое сопоставление задач и инструментов верно?\n\n1. Запустить системную утилиту `git`.\n2. Ресайз изображений на чистом JavaScript без блокировки HTTP-сервера.\n3. Задействовать все 8 ядер виртуальной машины без оркестратора.',
        en: 'Which mapping of tasks to tools is right?\n\n1. Run the system `git` utility.\n2. Resize images in pure JavaScript without blocking the HTTP server.\n3. Use all 8 cores of a VM without an orchestrator.',
      },
      options: [
        { id: 'a', text: '1 — `child_process`, 2 — `worker_threads`, 3 — `cluster`' },
        { id: 'b', text: '1 — `worker_threads`, 2 — `cluster`, 3 — `child_process`' },
        { id: 'c', text: '1 — `child_process`, 2 — `cluster`, 3 — `worker_threads`' },
        { id: 'd', text: { ru: '1 — `cluster`, 2 — пул libuv, 3 — `child_process`', en: '1 — `cluster`, 2 — the libuv pool, 3 — `child_process`' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Внешнюю программу запускают через `child_process`. Тяжёлое вычисление на JavaScript выносят в `worker_threads`, иначе оно блокирует event loop. Несколько процессов на общем порту для всех ядер даёт `cluster`. Пул libuv не исполняет ваш JavaScript.',
        en: 'An external program is started with `child_process`. A heavy JavaScript computation moves to `worker_threads`, or it blocks the event loop. Several processes on a shared port for all cores is what `cluster` gives. The libuv pool never runs your JavaScript.',
      },
      difficulty: 1,
    },
    {
      id: 'isolation-facts',
      kind: 'multiple',
      prompt: { ru: 'Что верно про изоляцию памяти?', en: 'What is true about memory isolation?' },
      options: [
        { id: 'a', text: { ru: 'Воркеры `worker_threads` живут в том же процессе, что и главный поток', en: '`worker_threads` workers live in the same process as the main thread' } },
        { id: 'b', text: { ru: 'Рабочие процессы `cluster` создаются через `child_process.fork()`', en: '`cluster` workers are created with `child_process.fork()`' } },
        { id: 'c', text: { ru: 'Процесс из `child_process.fork()` разделяет кучу с родителем', en: 'A process from `child_process.fork()` shares its heap with the parent' } },
        { id: 'd', text: { ru: 'Воркеры могут разделять память через `SharedArrayBuffer`', en: 'Workers can share memory through `SharedArrayBuffer`' } },
      ],
      correct: ['a', 'b', 'd'],
      explanation: {
        ru: 'Воркеры — потоки одного процесса, у каждого своя куча V8, но `SharedArrayBuffer` они могут разделять. Рабочие процессы кластера порождаются через `fork()` и, как любые процессы, кучу с родителем не делят.',
        en: 'Workers are threads of one process, each with its own V8 heap, yet they can share a `SharedArrayBuffer`. Cluster workers are spawned with `fork()` and, like any processes, do not share the heap with the parent.',
      },
      difficulty: 2,
    },
    {
      id: 'cache-memory',
      kind: 'single',
      prompt: {
        ru: 'Каждый процесс держит кэш справочников в памяти, около 500 МБ. Сколько памяти займёт кэш в кластере из 8 процессов?',
        en: 'Each process keeps an in-memory reference-data cache of about 500 MB. How much memory does the cache take in an 8-process cluster?',
      },
      options: [
        { id: 'a', text: { ru: 'Около 500 МБ: процессы делят кэш', en: 'About 500 MB: the processes share the cache' } },
        { id: 'b', text: { ru: 'Около 4 ГБ: у каждого процесса своя копия', en: 'About 4 GB: every process has its own copy' } },
        { id: 'c', text: { ru: 'Около 62 МБ: кэш делится на 8 частей', en: 'About 62 MB: the cache is split into 8 parts' } },
        { id: 'd', text: { ru: 'Около 1 ГБ: копию держит только первичный процесс', en: 'About 1 GB: only the primary keeps a copy' } },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Процессы не разделяют кучу, поэтому каждый загружает свою копию: 8 × 500 МБ. Это частая причина OOM после включения кластера; крупные общие данные выносят во внешнее хранилище.',
        en: 'Processes do not share a heap, so each loads its own copy: 8 × 500 MB. This is a common cause of OOM after enabling a cluster; large shared data moves to external storage.',
      },
      difficulty: 1,
    },
    {
      id: 'pool-size',
      kind: 'single',
      prompt: {
        ru: 'Какой размер пула воркеров разумен для CPU-тяжёлых задач на машине с 8 ядрами?',
        en: 'What worker pool size is reasonable for CPU-heavy tasks on an 8-core machine?',
      },
      options: [
        { id: 'a', text: { ru: 'Около числа ядер, например `availableParallelism()`', en: 'Around the number of cores, e.g. `availableParallelism()`' } },
        { id: 'b', text: { ru: 'По воркеру на каждый входящий запрос', en: 'One worker per incoming request' } },
        { id: 'c', text: { ru: '100 воркеров — чем больше, тем быстрее', en: '100 workers — the more the faster' } },
        { id: 'd', text: { ru: 'Ровно 4, как пул libuv', en: 'Exactly 4, like the libuv pool' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'CPU-задачи не выполняются быстрее, если потоков больше, чем ядер: растут переключения контекста и память (у каждого воркера свой isolate). Воркер на запрос ещё и платит за запуск каждый раз. Размер пула libuv к этому выбору отношения не имеет.',
        en: 'CPU tasks do not run faster with more threads than cores: context switches and memory (each worker has its own isolate) grow. A worker per request also pays the startup cost every time. The libuv pool size has nothing to do with this choice.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'map-limit',
      title: { ru: 'mapLimit: параллельно, но не больше N', en: 'mapLimit: parallel, but at most N' },
      description: {
        ru: 'Напишите `mapLimit(items, limit, fn)`. Функция вызывает `fn(item, index)` для каждого элемента (возвращает Promise) и возвращает Promise с массивом результатов **в исходном порядке**.\n\n- Одновременно выполняется не больше `limit` вызовов `fn`, и слоты используются полностью.\n- Если какой-то вызов отклонился, результат отклоняется этой ошибкой, а новые вызовы больше не запускаются.\n- Для пустого массива результат — `[]`.',
        en: 'Write `mapLimit(items, limit, fn)`. It calls `fn(item, index)` for every item (it returns a Promise) and returns a Promise of the results array **in the original order**.\n\n- At most `limit` calls of `fn` run at once, and all slots are used.\n- If a call rejects, the result rejects with that error and no new calls are started.\n- For an empty array the result is `[]`.',
      },
      difficulty: 2,
      language: 'javascript',
      starter: 'function mapLimit(items, limit, fn) {\n  return Promise.all(items.map(fn));\n}\n',
      solution:
        'function mapLimit(items, limit, fn) {\n  return new Promise((resolve, reject) => {\n    const results = new Array(items.length);\n    if (items.length === 0) return resolve(results);\n    let nextIndex = 0;\n    let finished = 0;\n    let failed = false;\n    const launch = () => {\n      if (failed || nextIndex >= items.length) return;\n      const index = nextIndex++;\n      Promise.resolve()\n        .then(() => fn(items[index], index))\n        .then(\n          (value) => {\n            results[index] = value;\n            finished++;\n            if (finished === items.length) resolve(results);\n            else launch();\n          },\n          (error) => {\n            failed = true;\n            reject(error);\n          },\n        );\n    };\n    for (let i = 0; i < Math.min(limit, items.length); i++) launch();\n  });\n}\n',
      tests: `
test('keeps the original order', async () => {
  const delays = [30, 5, 15, 1];
  const result = await mapLimit(delays, 2, async (ms, index) => {
    await sleep(ms);
    return index;
  });
  expect(result).toEqual([0, 1, 2, 3]);
});

test('runs exactly up to limit calls at once', async () => {
  let active = 0;
  let peak = 0;
  await mapLimit([1, 2, 3, 4, 5, 6, 7], 3, async () => {
    active++;
    peak = Math.max(peak, active);
    await sleep(5);
    active--;
  });
  expect(peak).toBe(3);
});

test('returns [] for an empty array', async () => {
  await expect(mapLimit([], 2, async (x) => x)).resolves.toEqual([]);
});

test('rejects on the first error and starts no new calls', async () => {
  const worker = fn(async (item) => {
    await sleep(2);
    if (item === 2) throw new Error('bad item');
    return item;
  });
  const error = await mapLimit([1, 2, 3, 4], 1, worker).catch((e) => e);
  await sleep(20);
  expect(error.message).toBe('bad item');
  expect(worker).toHaveBeenCalledTimes(2);
});
`,
      hints: [
        {
          ru: 'Запустите `limit` «исполнителей»; каждый после завершения своего вызова берёт следующий индекс. Записывайте результат в `results[index]`, а не через `push`.',
          en: 'Start `limit` "runners"; each takes the next index when its call settles. Store a result in `results[index]`, not with `push`.',
        },
      ],
    },
  ],
};
