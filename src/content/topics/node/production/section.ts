import type { SectionDef } from '../../../types';

export const production: SectionDef = {
  id: 'production',
  title: { ru: 'Производительность, безопасность и пакеты', en: 'Performance, security and packages' },
  summary: {
    ru: 'Как найти горячий код и утечку памяти, защитить сервис от инъекций и атак на зависимости и управлять версиями пакетов.',
    en: 'How to find hot code and memory leaks, protect a service from injection and dependency attacks, and manage package versions.',
  },
  articles: [
    {
      id: 'performance-profiling',
      title: { ru: 'Производительность и профилирование', en: 'Performance and profiling' },
      summary: {
        ru: 'Задержка event loop, ELU, CPU-профили, flame graph и порядок диагностики медленного сервиса.',
        en: 'Event loop delay, ELU, CPU profiles, flame graphs and the order of diagnosing a slow service.',
      },
      sources: [
        { title: 'Node.js — Profiling Node.js Applications', url: 'https://nodejs.org/en/learn/getting-started/profiling' },
        { title: 'Node.js — Flame Graphs', url: 'https://nodejs.org/en/learn/diagnostics/flame-graphs' },
        { title: 'Node.js API — Performance measurement APIs (perf_hooks)', url: 'https://nodejs.org/api/perf_hooks.html' },
        { title: 'Node.js API — Command-line options (--cpu-prof, --inspect)', url: 'https://nodejs.org/api/cli.html' },
      ],
      quiz: [
        {
          id: 'elu-near-one',
          kind: 'single',
          prompt: {
            ru: 'Под нагрузкой `performance.eventLoopUtilization().utilization` держится около `0.98`, задержка p99 растёт, CPU одного ядра загружен полностью. Что поможет?',
            en: 'Under load `performance.eventLoopUtilization().utilization` stays around `0.98`, p99 latency grows and one core is fully busy. What helps?',
          },
          options: [
            { id: 'a', text: { ru: 'Обернуть тяжёлое вычисление в `async`-функцию', en: 'Wrap the heavy computation in an `async` function' } },
            { id: 'b', text: { ru: 'Сократить работу на главном потоке или вынести её в `worker_threads`', en: 'Reduce the work on the main thread or move it to `worker_threads`' } },
            { id: 'c', text: { ru: 'Увеличить пул соединений к базе данных', en: 'Enlarge the database connection pool' } },
            { id: 'd', text: { ru: 'Поднять `UV_THREADPOOL_SIZE`', en: 'Raise `UV_THREADPOOL_SIZE`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'ELU около 1 означает, что цикл почти всё время выполняет JavaScript: процесс упёрся в CPU главного потока. Помогает только уменьшение этой работы или перенос в другой поток. `async` не переносит синхронный код в другой поток, а пул libuv и пул соединений не исполняют ваш JavaScript.',
            en: 'An ELU near 1 means the loop spends almost all its time running JavaScript: the process is bound by the main thread CPU. Only less work or moving it to another thread helps. `async` does not move synchronous code to another thread, and neither the libuv pool nor the connection pool runs your JavaScript.',
          },
          difficulty: 2,
        },
        {
          id: 'flame-graph-axes',
          kind: 'single',
          prompt: {
            ru: 'Что означает ширина прямоугольника функции на flame graph CPU-профиля?',
            en: 'What does the width of a function box on a CPU-profile flame graph mean?',
          },
          options: [
            { id: 'a', text: { ru: 'Момент времени, когда функция была вызвана', en: 'The moment the function was called' } },
            { id: 'b', text: { ru: 'Долю семплов, в которых функция была на стеке вместе со своими вызовами', en: 'The share of samples in which the function was on the stack together with its callees' } },
            { id: 'c', text: { ru: 'Глубину стека вызовов', en: 'The depth of the call stack' } },
            { id: 'd', text: { ru: 'Объём памяти, выделенный функцией', en: 'The amount of memory the function allocated' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Flame graph агрегирует семплы: ось X — доля времени на стеке, а не хронология. Глубину стека показывает ось Y. Память показывает профиль кучи, а не CPU-профиль.',
            en: 'A flame graph aggregates samples: the X axis is the share of time on the stack, not a timeline. Stack depth is the Y axis. Memory is shown by a heap profile, not a CPU profile.',
          },
          difficulty: 1,
        },
        {
          id: 'cpu-bound-signs',
          kind: 'multiple',
          prompt: {
            ru: 'Какие наблюдения указывают, что сервис ограничен CPU главного потока?',
            en: 'Which observations show that a service is bound by the main thread CPU?',
          },
          options: [
            { id: 'a', text: { ru: 'Высокая задержка event loop по `monitorEventLoopDelay`', en: 'High event loop delay from `monitorEventLoopDelay`' } },
            { id: 'b', text: { ru: 'ELU близок к 1', en: 'ELU close to 1' } },
            { id: 'c', text: { ru: 'Процесс загружает одно ядро почти на 100%', en: 'The process keeps one core near 100%' } },
            { id: 'd', text: { ru: 'CPU низкий, а запросы долго ждут ответа базы', en: 'CPU is low while requests wait long for the database' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Задержка цикла, ELU около 1 и полностью загруженное ядро — признаки занятого главного потока. Низкий CPU при долгих ответах базы — обратная ситуация: процесс ждёт I/O, и искать нужно в запросах и пулах.',
            en: 'Loop delay, an ELU near 1 and a saturated core all point to a busy main thread. Low CPU with slow database responses is the opposite case: the process waits on I/O, so look at queries and pools.',
          },
          difficulty: 2,
        },
        {
          id: 'inspect-exposed',
          kind: 'single',
          prompt: {
            ru: 'Почему нельзя запускать продакшен-процесс с `--inspect=0.0.0.0:9229`, доступным из сети?',
            en: 'Why must a production process never run with `--inspect=0.0.0.0:9229` reachable from the network?',
          },
          options: [
            { id: 'a', text: { ru: 'Инспектор замедляет код в несколько раз', en: 'The inspector slows code down several times' } },
            { id: 'b', text: { ru: 'Любой, кто достучится до порта, может выполнить произвольный код в процессе', en: 'Anyone who reaches the port can run arbitrary code in the process' } },
            { id: 'c', text: { ru: 'Инспектор отключает сборку мусора', en: 'The inspector disables garbage collection' } },
            { id: 'd', text: { ru: 'Порт 9229 конфликтует с HTTP-сервером', en: 'Port 9229 conflicts with the HTTP server' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Протокол инспектора позволяет вычислять выражения в процессе, то есть даёт полный контроль над ним без аутентификации. Поэтому по умолчанию он слушает только `127.0.0.1`. Простое подключение флага код заметно не замедляет и сборку мусора не отключает.',
            en: 'The inspector protocol lets a client evaluate expressions in the process, giving full control without authentication. That is why it listens on `127.0.0.1` by default. Merely enabling the flag does not slow code noticeably or disable garbage collection.',
          },
          difficulty: 1,
        },
        {
          id: 'timer-lag',
          kind: 'single',
          prompt: {
            ru: 'Примерно какое число выведет код?\n\n```js\nconst start = Date.now();\nsetTimeout(() => console.log(Date.now() - start), 10);\nconst end = Date.now() + 200;\nwhile (Date.now() < end) {}\n```',
            en: 'Roughly what number does the code print?\n\n```js\nconst start = Date.now();\nsetTimeout(() => console.log(Date.now() - start), 10);\nconst end = Date.now() + 200;\nwhile (Date.now() < end) {}\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Около `10`', en: 'About `10`' } },
            { id: 'b', text: { ru: 'Около `200` или немного больше', en: 'About `200` or slightly more' } },
            { id: 'c', text: { ru: 'Около `210`: задержки складываются', en: 'About `210`: the delays add up' } },
            { id: 'd', text: { ru: 'Ничего: таймер отменяется', en: 'Nothing: the timer is cancelled' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Таймер истекает через 10 мс, но колбэк может выполниться только когда главный поток освободится, то есть после цикла в 200 мс. Задержки не складываются: время считается от одной точки `start`. Это и есть задержка event loop, которую измеряет `monitorEventLoopDelay`.',
            en: 'The timer expires after 10 ms, but its callback runs only when the main thread is free, after the 200 ms loop. The delays do not add up: both are measured from the same `start`. This is the event loop delay that `monitorEventLoopDelay` measures.',
          },
          difficulty: 1,
        },
      ],
    },
    {
      id: 'memory-leaks',
      title: { ru: 'Утечки памяти', en: 'Memory leaks' },
      summary: {
        ru: 'Поколения кучи V8, типичные источники утечек, снимки кучи и слабые ссылки.',
        en: 'V8 heap generations, typical leak sources, heap snapshots and weak references.',
      },
      sources: [
        { title: 'Node.js — Understanding and Tuning Memory', url: 'https://nodejs.org/en/learn/diagnostics/memory/understanding-and-tuning-memory' },
        { title: 'Node.js — Using Heap Snapshot', url: 'https://nodejs.org/en/learn/diagnostics/memory/using-heap-snapshot' },
        { title: 'V8 — Trash talk: the Orinoco garbage collector', url: 'https://v8.dev/blog/trash-talk' },
        { title: 'MDN — WeakMap', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap' },
      ],
      quiz: [
        {
          id: 'leak-definition',
          kind: 'single',
          prompt: { ru: 'Что такое утечка памяти в JavaScript?', en: 'What is a memory leak in JavaScript?' },
          options: [
            { id: 'a', text: { ru: 'Объект, для которого забыли вызвать `delete`', en: 'An object nobody called `delete` on' } },
            { id: 'b', text: { ru: 'Ненужный объект, который всё ещё достижим по ссылкам от корней', en: 'An unneeded object that is still reachable from the roots' } },
            { id: 'c', text: { ru: 'Объект, который сборщик мусора не успел обойти', en: 'An object the garbage collector has not reached yet' } },
            { id: 'd', text: { ru: 'Любой объект в old space', en: 'Any object in old space' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Сборщик освобождает недостижимые объекты. Если ненужный объект остался достижим — через кэш, слушатель, таймер или замыкание, — он никогда не будет собран. `delete` удаляет свойство, а не освобождает память, а объекты в old space нормальны для долгоживущих данных.',
            en: 'The collector frees unreachable objects. If an unneeded object stays reachable, through a cache, a listener, a timer or a closure, it is never collected. `delete` removes a property, it does not free memory, and objects in old space are normal for long-lived data.',
          },
          difficulty: 1,
        },
        {
          id: 'generations',
          kind: 'single',
          prompt: {
            ru: 'Как V8 собирает только что созданные объекты?',
            en: 'How does V8 collect freshly created objects?',
          },
          options: [
            { id: 'a', text: { ru: 'В young generation быстрым копированием живых объектов (Scavenge)', en: 'In the young generation by quickly copying live objects (Scavenge)' } },
            { id: 'b', text: { ru: 'Подсчётом ссылок сразу при обнулении последней ссылки', en: 'By reference counting as soon as the last reference is dropped' } },
            { id: 'c', text: { ru: 'Только полной сборкой Mark-Sweep-Compact всей кучи', en: 'Only with a full Mark-Sweep-Compact of the whole heap' } },
            { id: 'd', text: { ru: 'Никак: их освобождает сам программист', en: 'It does not: the programmer frees them' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Большинство объектов умирают молодыми, поэтому V8 держит их в new space и собирает частым дешёвым Scavenge, копируя только выживших. Пережившие две такие сборки переезжают в old space, где работает Mark-Sweep-Compact. Подсчёта ссылок в V8 нет.',
            en: 'Most objects die young, so V8 keeps them in new space and collects it with frequent cheap Scavenges that copy only survivors. Objects that survive two of them move to old space, which Mark-Sweep-Compact handles. V8 does not use reference counting.',
          },
          difficulty: 2,
        },
        {
          id: 'leak-sources',
          kind: 'multiple',
          prompt: { ru: 'Что из этого приводит к утечке?', en: 'Which of these cause a leak?' },
          options: [
            { id: 'a', text: { ru: 'На каждый запрос добавляется слушатель на глобальный `EventEmitter` и никогда не снимается', en: 'Every request adds a listener to a global `EventEmitter` that is never removed' } },
            { id: 'b', text: { ru: 'Модульный `Map`-кэш без ограничения размера с ключом по id пользователя', en: 'A module-level `Map` cache keyed by user id with no size limit' } },
            { id: 'c', text: { ru: 'Большой массив в локальной переменной функции, которая вернула число', en: 'A large array in a local variable of a function that returned a number' } },
            { id: 'd', text: { ru: '`setInterval`, захвативший большой объект, без `clearInterval`', en: 'A `setInterval` that captured a large object and is never cleared' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Слушатель, неограниченный кэш и активный интервал держат ссылки бесконечно. Локальный массив функции, которая вернула примитив и не создала замыканий, становится недостижим после выхода и будет собран.',
            en: 'The listener, the unbounded cache and the active interval keep references forever. A local array of a function that returned a primitive and created no closures becomes unreachable after return and is collected.',
          },
          difficulty: 1,
        },
        {
          id: 'three-snapshots',
          kind: 'single',
          prompt: {
            ru: 'Сняты три снимка кучи: после прогрева, после нагрузки и после такой же второй нагрузки. Что искать?',
            en: 'Three heap snapshots are taken: after warm-up, after a load run and after an identical second run. What do you look for?',
          },
          options: [
            { id: 'a', text: { ru: 'Самые большие объекты первого снимка', en: 'The largest objects of the first snapshot' } },
            { id: 'b', text: { ru: 'Объекты, число которых растёт от снимка к снимку, и цепочки их удерживающих ссылок', en: 'Objects whose count grows from snapshot to snapshot, and their retainer chains' } },
            { id: 'c', text: { ru: 'Объекты, которые есть только в третьем снимке', en: 'Objects that exist only in the third snapshot' } },
            { id: 'd', text: { ru: 'Количество строк в куче', en: 'The number of strings in the heap' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Утечка — это рост, который повторяется при одинаковой нагрузке. Сравнение снимков показывает, какие конструкторы растут, а панель Retainers объясняет, кто их удерживает. Большие объекты первого снимка могут быть нормальным кэшем, а объекты только третьего снимка — данными текущих запросов.',
            en: 'A leak is growth that repeats under the same load. Comparing snapshots shows which constructors grow, and the Retainers panel explains what keeps them alive. Large objects in the first snapshot may be a legitimate cache, and objects only in the third may be in-flight requests.',
          },
          difficulty: 2,
        },
        {
          id: 'old-space-container',
          kind: 'single',
          prompt: {
            ru: 'Контейнеру с Node-сервисом выделено 512 МБ. Как выбрать `--max-old-space-size`?',
            en: 'A container running a Node service has a 512 MB memory limit. How do you choose `--max-old-space-size`?',
          },
          options: [
            { id: 'a', text: { ru: 'Поставить `4096`, чтобы процесс никогда не падал с OOM', en: 'Set `4096` so the process never fails with OOM' } },
            { id: 'b', text: { ru: 'Ниже лимита контейнера, оставив место под стек, буферы и нативную память', en: 'Below the container limit, leaving room for the stack, buffers and native memory' } },
            { id: 'c', text: { ru: 'Ровно `512`', en: 'Exactly `512`' } },
            { id: 'd', text: { ru: 'Флаг в контейнере не действует', en: 'The flag has no effect in a container' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Лимит касается только old space, а процесс использует ещё young generation, буферы вне кучи и нативный код. Если куча может вырасти до лимита контейнера, ядро убьёт процесс без понятной ошибки V8. Завышенный лимит не лечит утечку, а лишь меняет понятное падение на OOM kill.',
            en: 'The limit covers only old space, while the process also uses the young generation, off-heap buffers and native code. If the heap can grow to the container limit, the kernel kills the process with no clear V8 error. An oversized limit does not cure a leak; it trades a clear crash for an OOM kill.',
          },
          difficulty: 2,
        },
        {
          id: 'weakmap-key',
          kind: 'single',
          prompt: {
            ru: 'Что произойдёт с записью, когда на `req` не останется других ссылок?\n\n```js\nconst meta = new WeakMap();\nfunction handle(req) {\n  meta.set(req, { startedAt: Date.now() });\n}\n```',
            en: 'What happens to the entry once `req` has no other references?\n\n```js\nconst meta = new WeakMap();\nfunction handle(req) {\n  meta.set(req, { startedAt: Date.now() });\n}\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Запись останется навсегда, как в `Map`', en: 'The entry stays forever, as in a `Map`' } },
            { id: 'b', text: { ru: 'Ключ и значение могут быть собраны сборщиком', en: 'The key and the value may be garbage-collected' } },
            { id: 'c', text: { ru: 'Запись удалится синхронно в момент выхода из `handle`', en: 'The entry is deleted synchronously when `handle` returns' } },
            { id: 'd', text: { ru: '`WeakMap` бросит ошибку: ключом может быть только строка', en: '`WeakMap` throws: only strings can be keys' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`WeakMap` держит ключ слабо: когда объект недостижим иначе, запись становится кандидатом на сборку вместе со значением. Момент сборки не определён, поэтому «синхронно при выходе» неверно. Ключами `WeakMap` бывают объекты, а не строки.',
            en: '`WeakMap` holds its key weakly: once the object is otherwise unreachable, the entry becomes collectable together with its value. The moment is not defined, so "synchronously on return" is wrong. `WeakMap` keys are objects, not strings.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'lru-cache',
          title: { ru: 'LRU-кэш с ограниченной ёмкостью', en: 'Bounded LRU cache' },
          description: {
            ru: 'Неограниченный кэш — частая утечка. Реализуйте класс `LRUCache` с конструктором `new LRUCache(capacity)` и методами:\n\n- `get(key)` — значение или `undefined`; успешное чтение делает ключ самым свежим;\n- `set(key, value)` — добавляет или обновляет значение (ключ становится самым свежим); если записей стало больше `capacity`, удаляет самую давно использованную;\n- `has(key)` — `true`/`false`, **не** меняет порядок;\n- геттер `size` — число записей.',
            en: 'An unbounded cache is a common leak. Implement a class `LRUCache` with the constructor `new LRUCache(capacity)` and:\n\n- `get(key)` returns the value or `undefined`; a successful read makes the key the most recent;\n- `set(key, value)` adds or updates a value (the key becomes the most recent); when there are more than `capacity` entries it removes the least recently used one;\n- `has(key)` returns `true`/`false` and does **not** change the order;\n- a `size` getter returns the number of entries.',
          },
          difficulty: 2,
          language: 'javascript',
          starter:
            'class LRUCache {\n  constructor(capacity) {\n    this.capacity = capacity;\n    this.map = new Map();\n  }\n\n  get size() {\n    return this.map.size;\n  }\n\n  has(key) {\n    return this.map.has(key);\n  }\n\n  get(key) {\n    return this.map.get(key);\n  }\n\n  set(key, value) {\n    this.map.set(key, value);\n    return this;\n  }\n}\n',
          solution:
            'class LRUCache {\n  constructor(capacity) {\n    this.capacity = capacity;\n    this.map = new Map();\n  }\n\n  get size() {\n    return this.map.size;\n  }\n\n  has(key) {\n    return this.map.has(key);\n  }\n\n  get(key) {\n    if (!this.map.has(key)) return undefined;\n    const value = this.map.get(key);\n    this.map.delete(key);\n    this.map.set(key, value);\n    return value;\n  }\n\n  set(key, value) {\n    this.map.delete(key);\n    this.map.set(key, value);\n    if (this.map.size > this.capacity) {\n      this.map.delete(this.map.keys().next().value);\n    }\n    return this;\n  }\n}\n',
          tests: `
test('stores and reads values', () => {
  const cache = new LRUCache(2);
  cache.set('a', 1);
  expect(cache.get('a')).toBe(1);
  expect(cache.get('missing')).toBeUndefined();
});

test('evicts the least recently used entry', () => {
  const cache = new LRUCache(2);
  cache.set('a', 1);
  cache.set('b', 2);
  cache.set('c', 3);
  expect(cache.has('a')).toBe(false);
  expect(cache.has('b')).toBe(true);
  expect(cache.has('c')).toBe(true);
  expect(cache.size).toBe(2);
});

test('get refreshes recency', () => {
  const cache = new LRUCache(2);
  cache.set('a', 1);
  cache.set('b', 2);
  cache.get('a');
  cache.set('c', 3);
  expect(cache.has('a')).toBe(true);
  expect(cache.has('b')).toBe(false);
});

test('updating a key refreshes it without growing', () => {
  const cache = new LRUCache(2);
  cache.set('a', 1);
  cache.set('b', 2);
  cache.set('a', 10);
  cache.set('c', 3);
  expect(cache.get('a')).toBe(10);
  expect(cache.has('b')).toBe(false);
  expect(cache.size).toBe(2);
});

test('has does not refresh recency', () => {
  const cache = new LRUCache(2);
  cache.set('a', 1);
  cache.set('b', 2);
  cache.has('a');
  cache.set('c', 3);
  expect(cache.has('a')).toBe(false);
});

test('size never exceeds capacity', () => {
  const cache = new LRUCache(3);
  for (let i = 0; i < 100; i++) cache.set(i, i);
  expect(cache.size).toBe(3);
  expect(cache.get(99)).toBe(99);
  expect(cache.get(96)).toBeUndefined();
});
`,
          hints: [
            {
              ru: '`Map` перебирает ключи в порядке вставки. Удалите ключ и вставьте заново — он станет последним; первый ключ `map.keys().next().value` — самый старый.',
              en: 'A `Map` iterates keys in insertion order. Delete a key and insert it again to make it the last; the first key, `map.keys().next().value`, is the oldest.',
            },
          ],
        },
      ],
    },
    {
      id: 'security-basics',
      title: { ru: 'Основы безопасности', en: 'Security basics' },
      summary: {
        ru: 'Секреты, инъекции команд и SQL, path traversal, prototype pollution, ReDoS, цепочка поставок и минимальные права.',
        en: 'Secrets, command and SQL injection, path traversal, prototype pollution, ReDoS, the supply chain and least privilege.',
      },
      sources: [
        { title: 'Node.js — Security Best Practices', url: 'https://nodejs.org/en/learn/getting-started/security-best-practices' },
        { title: 'Node.js API — Permissions', url: 'https://nodejs.org/api/permissions.html' },
        { title: 'Node.js API — child_process', url: 'https://nodejs.org/api/child_process.html' },
        { title: 'npm Docs — npm audit', url: 'https://docs.npmjs.com/cli/commands/npm-audit' },
      ],
      quiz: [
        {
          id: 'exec-injection',
          kind: 'single',
          prompt: {
            ru: 'Имя файла `name` приходит от пользователя. Какой вызов не даёт выполнить чужую команду?',
            en: 'The file name `name` comes from the user. Which call does not let them run another command?',
          },
          options: [
            { id: 'a', text: "`exec('convert ' + name + ' out.png')`" },
            { id: 'b', text: "`execFile('convert', [name, 'out.png'])`" },
            { id: 'c', text: "`spawn('convert ' + name, { shell: true })`" },
            { id: 'd', text: "`exec('convert \"' + name + '\" out.png')`" },
          ],
          correct: ['b'],
          explanation: {
            ru: '`execFile` запускает программу напрямую и передаёт аргументы массивом, без оболочки, поэтому `;` или `$(...)` в имени остаются частью аргумента. `exec` и `spawn` с `shell: true` отдают строку оболочке; кавычки не спасают — их можно закрыть внутри `name`.',
            en: '`execFile` runs the program directly and passes the arguments as an array with no shell, so `;` or `$(...)` in the name stay part of the argument. `exec` and `spawn` with `shell: true` hand the string to a shell; quotes do not help because `name` can close them.',
          },
          difficulty: 1,
        },
        {
          id: 'prototype-pollution',
          kind: 'single',
          prompt: {
            ru: "Что выведет последний `console.log`?\n\n```js\nfunction merge(target, source) {\n  for (const key in source) {\n    if (typeof source[key] === 'object') {\n      target[key] = merge(target[key] || {}, source[key]);\n    } else {\n      target[key] = source[key];\n    }\n  }\n  return target;\n}\nmerge({}, JSON.parse('{\"__proto__\": {\"isAdmin\": true}}'));\nconsole.log({}.isAdmin);\n```",
            en: "What does the last `console.log` print?\n\n```js\nfunction merge(target, source) {\n  for (const key in source) {\n    if (typeof source[key] === 'object') {\n      target[key] = merge(target[key] || {}, source[key]);\n    } else {\n      target[key] = source[key];\n    }\n  }\n  return target;\n}\nmerge({}, JSON.parse('{\"__proto__\": {\"isAdmin\": true}}'));\nconsole.log({}.isAdmin);\n```",
          },
          options: [
            { id: 'a', text: '`undefined`' },
            { id: 'b', text: '`true`' },
            { id: 'c', text: { ru: 'Ошибку `TypeError`', en: 'A `TypeError`' } },
            { id: 'd', text: '`false`' },
          ],
          correct: ['b'],
          explanation: {
            ru: '`JSON.parse` создаёт собственное свойство `__proto__`, и `for...in` его перебирает. `target["__proto__"]` у обычного объекта — это `Object.prototype`, поэтому рекурсивный вызов записывает `isAdmin` прямо в прототип всех объектов. Литерал `{ __proto__: ... }` в коде вёл бы себя иначе, но данные из JSON — именно этот случай.',
            en: '`JSON.parse` creates an own property `__proto__`, and `for...in` enumerates it. `target["__proto__"]` on a plain object is `Object.prototype`, so the recursive call writes `isAdmin` into the prototype of every object. A `{ __proto__: ... }` literal in code would behave differently, but data from JSON is exactly this case.',
          },
          difficulty: 3,
        },
        {
          id: 'redos',
          kind: 'single',
          prompt: {
            ru: 'Почему одна строка, на которой регулярное выражение `/^(a+)+$/` уходит в экспоненциальный перебор, останавливает весь Node-сервис?',
            en: 'Why does one string that sends the regex `/^(a+)+$/` into exponential backtracking stop the whole Node service?',
          },
          options: [
            { id: 'a', text: { ru: 'Регулярные выражения выполняются в пуле потоков libuv и занимают все его потоки', en: 'Regexes run in the libuv thread pool and occupy all its threads' } },
            { id: 'b', text: { ru: 'Сопоставление выполняется синхронно на главном потоке и блокирует event loop', en: 'Matching runs synchronously on the main thread and blocks the event loop' } },
            { id: 'c', text: { ru: 'Движок бросает исключение, которое роняет процесс', en: 'The engine throws an exception that crashes the process' } },
            { id: 'd', text: { ru: 'Строка переполняет кучу', en: 'The string overflows the heap' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`RegExp` выполняется синхронно в том же потоке, что и весь JavaScript. Пока идёт перебор, event loop не обрабатывает ни один другой запрос. Исключения нет, памяти перебор почти не тратит — он тратит время CPU.',
            en: '`RegExp` runs synchronously on the same thread as all JavaScript. While it backtracks, the event loop serves no other request. There is no exception, and backtracking uses almost no memory; it burns CPU time.',
          },
          difficulty: 2,
        },
        {
          id: 'supply-chain',
          kind: 'multiple',
          prompt: {
            ru: 'Что снижает риск атак через зависимости npm?',
            en: 'What reduces the risk of attacks through npm dependencies?',
          },
          options: [
            { id: 'a', text: { ru: 'Закоммиченный lockfile и `npm ci` в CI', en: 'A committed lockfile and `npm ci` in CI' } },
            { id: 'b', text: { ru: 'Отключение install-скриптов (`ignore-scripts`)', en: 'Disabling install scripts (`ignore-scripts`)' } },
            { id: 'c', text: { ru: 'Регулярный `npm audit`', en: 'Running `npm audit` regularly' } },
            { id: 'd', text: { ru: 'Диапазоны `*` и `latest`, чтобы быстрее получать исправления', en: 'Ranges `*` and `latest` to get fixes sooner' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Lockfile с хэшами `integrity` и `npm ci` гарантируют, что ставится проверенное дерево; без install-скриптов вредоносный `postinstall` не выполнится; `npm audit` находит известные уязвимости. `*` и `latest` наоборот подтянут любую новую, в том числе захваченную, версию без проверки.',
            en: 'A lockfile with `integrity` hashes plus `npm ci` installs exactly the reviewed tree; without install scripts a malicious `postinstall` never runs; `npm audit` finds known vulnerabilities. `*` and `latest` do the opposite and pull any new version, a hijacked one included, unchecked.',
          },
          difficulty: 1,
        },
        {
          id: 'secrets',
          kind: 'multiple',
          prompt: { ru: 'Какие практики работы с секретами верны?', en: 'Which practices for handling secrets are correct?' },
          options: [
            { id: 'a', text: { ru: 'Передавать секреты через переменные окружения или менеджер секретов', en: 'Pass secrets through environment variables or a secret manager' } },
            { id: 'b', text: { ru: 'Проверять обязательные переменные при старте и падать сразу', en: 'Check required variables at startup and fail immediately' } },
            { id: 'c', text: { ru: 'Скопировать `.env` в образ и удалить его следующей инструкцией `RUN rm .env`', en: 'Copy `.env` into the image and remove it with a following `RUN rm .env`' } },
            { id: 'd', text: { ru: 'Передавать дочернему процессу явный минимальный `env`', en: 'Pass a child process an explicit minimal `env`' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Секреты приходят извне при запуске, проверяются сразу и не утекают в дочерние процессы. Удаление файла в следующем слое образа не убирает его из предыдущего слоя: любой, кто скачает образ, извлечёт `.env`.',
            en: 'Secrets come from outside at startup, are validated at once and do not leak to child processes. Deleting the file in a later image layer does not remove it from the earlier layer: anyone who pulls the image can extract `.env`.',
          },
          difficulty: 2,
        },
        {
          id: 'path-traversal',
          kind: 'single',
          prompt: {
            ru: "Сервер отдаёт файлы так: `fs.createReadStream(path.join('/app/public', req.query.file))`. Что вернёт запрос `?file=../../etc/passwd`?",
            en: "A server serves files with `fs.createReadStream(path.join('/app/public', req.query.file))`. What does `?file=../../etc/passwd` return?",
          },
          options: [
            { id: 'a', text: { ru: 'Ошибку: `path.join` запрещает `..`', en: 'An error: `path.join` forbids `..`' } },
            { id: 'b', text: { ru: 'Содержимое `/etc/passwd`, если у процесса есть права на чтение', en: 'The contents of `/etc/passwd` if the process may read it' } },
            { id: 'c', text: { ru: 'Файл `/app/public/etc/passwd`', en: 'The file `/app/public/etc/passwd`' } },
            { id: 'd', text: { ru: 'Пустой ответ', en: 'An empty response' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`path.join` нормализует `..` и получает `/etc/passwd` — путь вне корня. Защита: `path.resolve` и проверка, что результат начинается с корня и разделителя, а также запуск не от root, чтобы ограничить, что вообще можно прочитать.',
            en: '`path.join` normalizes `..` and produces `/etc/passwd`, a path outside the root. The defense is `path.resolve` plus a check that the result starts with the root and a separator, and not running as root, which limits what can be read at all.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'safe-deep-merge',
          title: { ru: 'Глубокое слияние без prototype pollution', en: 'Deep merge without prototype pollution' },
          description: {
            ru: 'Напишите `deepMerge(target, source)`, которая рекурсивно переносит собственные перечисляемые ключи `source` в `target` и возвращает `target`:\n\n- если значение в `source` — обычный объект (не `null`, не массив), он сливается с объектом в `target` по тому же ключу (или с новым `{}`, если там не объект);\n- массивы и примитивы заменяют значение целиком;\n- ключи `__proto__`, `constructor` и `prototype` пропускаются на любой глубине.\n\n`source` может прийти из `JSON.parse` пользовательского тела.',
            en: 'Write `deepMerge(target, source)` that recursively copies the own enumerable keys of `source` into `target` and returns `target`:\n\n- when a value in `source` is a plain object (not `null`, not an array), it is merged into the object at the same key in `target` (or into a new `{}` if that is not an object);\n- arrays and primitives replace the value entirely;\n- the keys `__proto__`, `constructor` and `prototype` are skipped at any depth.\n\n`source` may come from `JSON.parse` of a user request body.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function deepMerge(target, source) {\n  return Object.assign(target, source);\n}\n',
          solution:
            "const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);\n\nfunction isPlainObject(value) {\n  return value !== null && typeof value === 'object' && !Array.isArray(value);\n}\n\nfunction deepMerge(target, source) {\n  for (const key of Object.keys(source)) {\n    if (FORBIDDEN_KEYS.has(key)) continue;\n    const value = source[key];\n    if (isPlainObject(value)) {\n      const current = Object.prototype.hasOwnProperty.call(target, key) && isPlainObject(target[key]) ? target[key] : {};\n      target[key] = deepMerge(current, value);\n    } else {\n      target[key] = value;\n    }\n  }\n  return target;\n}\n",
          tests: `
test('merges nested objects', () => {
  const result = deepMerge({ db: { host: 'a', port: 1 }, name: 'x' }, { db: { port: 2 }, debug: true });
  expect(result).toEqual({ db: { host: 'a', port: 2 }, name: 'x', debug: true });
});

test('arrays and primitives replace values', () => {
  const result = deepMerge({ tags: [1, 2], level: { a: 1 } }, { tags: [3], level: 5 });
  expect(result).toEqual({ tags: [3], level: 5 });
});

test('returns the target object', () => {
  const target = {};
  expect(deepMerge(target, { a: 1 })).toBe(target);
});

test('does not pollute Object.prototype through __proto__', () => {
  try {
    deepMerge({}, JSON.parse('{"__proto__": {"polluted": true}}'));
    expect(({}).polluted).toBeUndefined();
  } finally {
    delete Object.prototype.polluted;
  }
});

test('does not pollute through constructor.prototype', () => {
  try {
    deepMerge({}, JSON.parse('{"constructor": {"prototype": {"polluted2": true}}}'));
    expect(({}).polluted2).toBeUndefined();
  } finally {
    delete Object.prototype.polluted2;
  }
});

test('keeps the prototype of the target and copies other keys', () => {
  const result = deepMerge({}, JSON.parse('{"__proto__": {"x": 1}, "a": 1, "nested": {"__proto__": {"y": 2}, "b": 2}}'));
  expect(Object.getPrototypeOf(result)).toBe(Object.prototype);
  expect(result.a).toBe(1);
  expect(result.x).toBeUndefined();
  expect(result.nested.b).toBe(2);
  expect(result.nested.y).toBeUndefined();
});
`,
          hints: [
            {
              ru: '`Object.keys` возвращает собственное свойство `__proto__`, созданное `JSON.parse`, поэтому его нужно явно пропустить.',
              en: '`Object.keys` returns the own `__proto__` property that `JSON.parse` created, so it has to be skipped explicitly.',
            },
          ],
        },
      ],
    },
    {
      id: 'package-management',
      title: { ru: 'Управление пакетами', en: 'Package management' },
      summary: {
        ru: 'Semver и диапазоны, lockfile и `npm ci`, типы зависимостей, раскладка `node_modules` и overrides.',
        en: 'Semver and ranges, lockfiles and `npm ci`, dependency types, `node_modules` layouts and overrides.',
      },
      sources: [
        { title: 'npm Docs — About semantic versioning', url: 'https://docs.npmjs.com/about-semantic-versioning' },
        { title: 'node-semver — Ranges', url: 'https://github.com/npm/node-semver#ranges' },
        { title: 'npm Docs — npm ci', url: 'https://docs.npmjs.com/cli/commands/npm-ci' },
        { title: 'npm Docs — package.json (dependencies, peerDependencies, overrides)', url: 'https://docs.npmjs.com/cli/configuring-npm/package-json' },
        { title: 'pnpm — Motivation', url: 'https://pnpm.io/motivation' },
      ],
      quiz: [
        {
          id: 'caret-zero',
          kind: 'single',
          prompt: { ru: 'Какую версию разрешает диапазон `^0.2.3`?', en: 'Which version does the range `^0.2.3` allow?' },
          options: [
            { id: 'a', text: '`0.3.0`' },
            { id: 'b', text: '`1.0.0`' },
            { id: 'c', text: '`0.2.9`' },
            { id: 'd', text: '`0.2.2`' },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Каретка не меняет самую левую ненулевую часть. У `0.2.3` это `2`, поэтому диапазон равен `>=0.2.3 <0.3.0`. `0.3.0` уже выходит за него, хотя для `^1.2.3` переход на `1.3.0` был бы разрешён.',
            en: 'The caret keeps the leftmost non-zero part. For `0.2.3` that is `2`, so the range is `>=0.2.3 <0.3.0`. `0.3.0` is outside it, even though for `^1.2.3` moving to `1.3.0` would be allowed.',
          },
          difficulty: 2,
        },
        {
          id: 'tilde',
          kind: 'multiple',
          prompt: { ru: 'Какие версии подходят под `~1.4.2`?', en: 'Which versions match `~1.4.2`?' },
          options: [
            { id: 'a', text: '`1.4.2`' },
            { id: 'b', text: '`1.4.9`' },
            { id: 'c', text: '`1.5.0`' },
            { id: 'd', text: '`1.4.1`' },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: '`~1.4.2` означает `>=1.4.2 <1.5.0`: разрешены только PATCH-обновления. `1.5.0` — новая MINOR-версия, `1.4.1` ниже нижней границы.',
            en: '`~1.4.2` means `>=1.4.2 <1.5.0`: only PATCH updates are allowed. `1.5.0` is a new MINOR version, and `1.4.1` is below the lower bound.',
          },
          difficulty: 1,
        },
        {
          id: 'npm-ci',
          kind: 'single',
          prompt: {
            ru: 'В `package.json` добавили зависимость, а `package-lock.json` не обновили. Что сделает `npm ci`?',
            en: 'A dependency was added to `package.json`, but `package-lock.json` was not updated. What does `npm ci` do?',
          },
          options: [
            { id: 'a', text: { ru: 'Установит пакет и допишет его в lockfile', en: 'Install the package and add it to the lockfile' } },
            { id: 'b', text: { ru: 'Завершится ошибкой из-за расхождения', en: 'Fail because of the mismatch' } },
            { id: 'c', text: { ru: 'Проигнорирует новую зависимость', en: 'Ignore the new dependency' } },
            { id: 'd', text: { ru: 'Удалит lockfile и разрешит дерево заново', en: 'Delete the lockfile and resolve the tree again' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`npm ci` никогда не меняет lockfile: если он не соответствует `package.json`, команда падает. Так CI ловит забытый коммит lockfile. Дописать lockfile — поведение `npm install`.',
            en: '`npm ci` never writes the lockfile: if it does not match `package.json`, the command fails. That is how CI catches a forgotten lockfile commit. Updating the lockfile is what `npm install` does.',
          },
          difficulty: 1,
        },
        {
          id: 'peer-dependency',
          kind: 'single',
          prompt: {
            ru: 'Библиотека React-компонентов использует хуки React. Как объявить `react`?',
            en: 'A React component library uses React hooks. How should it declare `react`?',
          },
          options: [
            { id: 'a', text: { ru: 'В `dependencies`, чтобы React точно установился', en: 'In `dependencies`, so React is surely installed' } },
            { id: 'b', text: { ru: 'В `peerDependencies` (и в `devDependencies` для своих тестов)', en: 'In `peerDependencies` (and in `devDependencies` for its own tests)' } },
            { id: 'c', text: { ru: 'В `optionalDependencies`', en: 'In `optionalDependencies`' } },
            { id: 'd', text: { ru: 'Никак: React глобален', en: 'Not at all: React is global' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Библиотека должна работать с экземпляром React приложения. В `dependencies` она может получить свою копию, и хуки сломаются из-за двух React в одном дереве. `peerDependencies` описывает совместимый диапазон, а копию для разработки даёт `devDependencies`.',
            en: "The library must run against the application's React instance. In `dependencies` it may get its own copy, and hooks break with two Reacts in one tree. `peerDependencies` states the compatible range, and `devDependencies` provides a copy for development.",
          },
          difficulty: 2,
        },
        {
          id: 'phantom-dependency',
          kind: 'single',
          prompt: {
            ru: 'Код импортирует `debug`, которого нет в `package.json`, но он работает после `npm install`. Почему, и что изменится в pnpm?',
            en: 'Code imports `debug`, which is not in `package.json`, yet it works after `npm install`. Why, and what changes with pnpm?',
          },
          options: [
            {
              id: 'a',
              text: {
                ru: 'npm поднимает транзитивную зависимость в корневой `node_modules`; в pnpm импорт упадёт, потому что в `node_modules` пакета лежат только объявленные зависимости',
                en: "npm hoists the transitive dependency into the root `node_modules`; in pnpm the import fails because a package's `node_modules` holds only its declared dependencies",
              },
            },
            { id: 'b', text: { ru: '`debug` встроен в Node; в pnpm ничего не изменится', en: '`debug` is built into Node; nothing changes with pnpm' } },
            { id: 'c', text: { ru: 'npm ставит пакеты по имени импорта автоматически; pnpm тоже', en: 'npm installs packages by import name automatically; so does pnpm' } },
            { id: 'd', text: { ru: 'Импорт работает из-за lockfile; pnpm lockfile не использует', en: 'The import works because of the lockfile; pnpm has no lockfile' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Это фантомная зависимость: она доступна только благодаря поднятию в плоском дереве и исчезнет, если транзитивный пакет перестанет её тянуть. pnpm кладёт в `node_modules` симлинки только на объявленные зависимости, и такой импорт ломается сразу.',
            en: 'This is a phantom dependency: it is reachable only through hoisting in a flat tree and vanishes once the transitive package stops pulling it in. pnpm puts symlinks only to declared dependencies in `node_modules`, so such an import fails at once.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'semver-satisfies',
          title: { ru: 'Проверка версии по диапазону semver', en: 'Checking a version against a semver range' },
          description: {
            ru: 'Напишите `satisfies(version, range)`, которая возвращает `true`, если версия `MAJOR.MINOR.PATCH` (без пре-релизов) подходит под диапазон. Поддержите формы:\n\n- `1.2.3` — точное совпадение;\n- `>=1.2.3` — не меньше;\n- `~1.2.3` — `>=1.2.3 <1.3.0`;\n- `^1.2.3` — `>=1.2.3 <2.0.0`, а для нулевых частей: `^0.2.3` → `>=0.2.3 <0.3.0`, `^0.0.3` → `>=0.0.3 <0.0.4`.\n\nСравнение числовое: `1.10.0` больше `1.9.0`.',
            en: 'Write `satisfies(version, range)` that returns `true` when a `MAJOR.MINOR.PATCH` version (no prereleases) matches the range. Support these forms:\n\n- `1.2.3` is an exact match;\n- `>=1.2.3` means not lower;\n- `~1.2.3` means `>=1.2.3 <1.3.0`;\n- `^1.2.3` means `>=1.2.3 <2.0.0`, and with zero parts `^0.2.3` → `>=0.2.3 <0.3.0`, `^0.0.3` → `>=0.0.3 <0.0.4`.\n\nComparison is numeric: `1.10.0` is greater than `1.9.0`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function satisfies(version, range) {\n  return version === range;\n}\n',
          solution:
            "function parseVersion(text) {\n  return text.split('.').map(Number);\n}\n\nfunction compare(a, b) {\n  for (let i = 0; i < 3; i++) {\n    if (a[i] !== b[i]) return a[i] - b[i];\n  }\n  return 0;\n}\n\nfunction inRange(version, lower, upper) {\n  return compare(version, lower) >= 0 && compare(version, upper) < 0;\n}\n\nfunction satisfies(version, range) {\n  const v = parseVersion(version);\n  if (range.startsWith('>=')) return compare(v, parseVersion(range.slice(2))) >= 0;\n  if (range.startsWith('~')) {\n    const base = parseVersion(range.slice(1));\n    return inRange(v, base, [base[0], base[1] + 1, 0]);\n  }\n  if (range.startsWith('^')) {\n    const base = parseVersion(range.slice(1));\n    const [major, minor, patch] = base;\n    const upper = major > 0 ? [major + 1, 0, 0] : minor > 0 ? [0, minor + 1, 0] : [0, 0, patch + 1];\n    return inRange(v, base, upper);\n  }\n  return compare(v, parseVersion(range)) === 0;\n}\n",
          tests: `
test('exact version', () => {
  expect(satisfies('1.2.3', '1.2.3')).toBe(true);
  expect(satisfies('1.2.4', '1.2.3')).toBe(false);
});

test('>= range', () => {
  expect(satisfies('5.0.0', '>=1.2.3')).toBe(true);
  expect(satisfies('1.2.3', '>=1.2.3')).toBe(true);
  expect(satisfies('1.2.2', '>=1.2.3')).toBe(false);
});

test('tilde allows patch updates only', () => {
  expect(satisfies('1.2.9', '~1.2.3')).toBe(true);
  expect(satisfies('1.3.0', '~1.2.3')).toBe(false);
  expect(satisfies('1.2.2', '~1.2.3')).toBe(false);
});

test('caret on a stable version', () => {
  expect(satisfies('1.9.0', '^1.2.3')).toBe(true);
  expect(satisfies('1.2.3', '^1.2.3')).toBe(true);
  expect(satisfies('2.0.0', '^1.2.3')).toBe(false);
  expect(satisfies('1.2.2', '^1.2.3')).toBe(false);
});

test('caret on 0.x and 0.0.x', () => {
  expect(satisfies('0.2.9', '^0.2.3')).toBe(true);
  expect(satisfies('0.3.0', '^0.2.3')).toBe(false);
  expect(satisfies('0.0.3', '^0.0.3')).toBe(true);
  expect(satisfies('0.0.4', '^0.0.3')).toBe(false);
});

test('numeric comparison of parts', () => {
  expect(satisfies('1.10.0', '>=1.9.0')).toBe(true);
  expect(satisfies('1.10.0', '^1.9.0')).toBe(true);
  expect(satisfies('1.2.10', '~1.2.9')).toBe(true);
});
`,
          hints: [
            {
              ru: 'Сведите каждый диапазон к паре границ `[lower, upper)` и сравнивайте версии как массивы чисел.',
              en: 'Reduce every range to a pair of bounds `[lower, upper)` and compare versions as arrays of numbers.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'growing-heap-gc',
      kind: 'multiple',
      prompt: {
        ru: 'За сутки задержка сервиса медленно растёт, в CPU-профиле всё шире `(garbage collector)`, а нижние точки графика `heapUsed` поднимаются. Какие шаги уместны?',
        en: 'Over a day the service latency slowly grows, `(garbage collector)` gets wider in the CPU profile, and the low points of the `heapUsed` graph rise. Which steps fit?',
      },
      options: [
        { id: 'a', text: { ru: 'Сравнить несколько снимков кучи под одинаковой нагрузкой', en: 'Compare several heap snapshots under identical load' } },
        { id: 'b', text: { ru: 'Проверить неограниченные кэши и слушатели, добавляемые на запрос', en: 'Check unbounded caches and per-request listeners' } },
        { id: 'c', text: { ru: 'Поднять `UV_THREADPOOL_SIZE`', en: 'Raise `UV_THREADPOOL_SIZE`' } },
        { id: 'd', text: { ru: 'Считать проблему решённой, увеличив `--max-old-space-size`', en: 'Consider it solved by increasing `--max-old-space-size`' } },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: 'Растущая база кучи и всё более дорогая сборка мусора — признаки утечки: старое поколение растёт, и полные сборки занимают больше времени. Ищут её снимками и проверкой типичных источников. Пул libuv тут ни при чём, а больший лимит лишь отложит падение.',
        en: 'A rising heap baseline and increasingly expensive garbage collection are signs of a leak: old space grows and full collections take longer. You find it with snapshots and by checking typical sources. The libuv pool is unrelated, and a larger limit only postpones the crash.',
      },
      difficulty: 2,
    },
    {
      id: 'redos-diagnosis',
      kind: 'single',
      prompt: {
        ru: 'Иногда сервис полностью замирает на несколько секунд, затем работает нормально. Память стабильна. Какой инструмент быстрее всего покажет, что виновато регулярное выражение в валидации?',
        en: 'Sometimes the service freezes completely for a few seconds and then works normally. Memory is stable. Which tool shows fastest that a validation regex is to blame?',
      },
      options: [
        { id: 'a', text: { ru: 'Снимок кучи', en: 'A heap snapshot' } },
        { id: 'b', text: { ru: 'CPU-профиль, снятый во время замирания', en: 'A CPU profile taken during the freeze' } },
        { id: 'c', text: '`npm audit`' },
        { id: 'd', text: '`process.memoryUsage()`' },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Замирание при стабильной памяти — это занятый главный поток. CPU-профиль покажет широкую полосу сопоставления `RegExp` под функцией валидации. Снимок кучи и `memoryUsage` описывают память, а `npm audit` ищет известные уязвимости пакетов, а не горячий код.',
        en: 'A freeze with stable memory means a busy main thread. A CPU profile shows a wide `RegExp` matching bar under the validation function. A heap snapshot and `memoryUsage` describe memory, and `npm audit` looks for known package vulnerabilities, not hot code.',
      },
      difficulty: 2,
    },
    {
      id: 'docker-install',
      kind: 'multiple',
      prompt: {
        ru: 'Какие решения в Dockerfile Node-сервиса одновременно улучшают воспроизводимость и безопасность?',
        en: 'Which Dockerfile choices for a Node service improve both reproducibility and security?',
      },
      options: [
        { id: 'a', text: { ru: '`npm ci --omit=dev` по закоммиченному lockfile', en: '`npm ci --omit=dev` from a committed lockfile' } },
        { id: 'b', text: { ru: 'Запуск от пользователя `node`, а не от root', en: 'Running as the `node` user rather than root' } },
        { id: 'c', text: { ru: '`npm install` без lockfile, чтобы получить свежие патчи', en: '`npm install` without a lockfile to get fresh patches' } },
        { id: 'd', text: { ru: 'Передача секретов через `ENV` в Dockerfile', en: 'Passing secrets through `ENV` in the Dockerfile' } },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: '`npm ci` ставит ровно проверенное дерево, `--omit=dev` убирает инструменты сборки из рантайма, непривилегированный пользователь ограничивает ущерб от уязвимости. Установка без lockfile даёт разные образы из одного коммита, а `ENV` с секретом сохраняется в метаданных образа.',
        en: '`npm ci` installs exactly the reviewed tree, `--omit=dev` keeps build tools out of the runtime, and an unprivileged user limits the damage of a vulnerability. Installing without a lockfile yields different images from one commit, and an `ENV` secret is stored in the image metadata.',
      },
      difficulty: 2,
    },
    {
      id: 'transitive-vuln',
      kind: 'single',
      prompt: {
        ru: '`npm audit` нашёл уязвимость в транзитивном пакете, но `npm audit fix` не помог: прямая зависимость требует уязвимую ветку. Что сделать до выхода её обновления?',
        en: '`npm audit` found a vulnerability in a transitive package, but `npm audit fix` did not help: the direct dependency requires the vulnerable line. What do you do until it is updated?',
      },
      options: [
        { id: 'a', text: { ru: 'Задать исправленную версию через `overrides` и прогнать тесты', en: 'Force the fixed version with `overrides` and run the tests' } },
        { id: 'b', text: { ru: 'Удалить lockfile', en: 'Delete the lockfile' } },
        { id: 'c', text: { ru: 'Перенести пакет в `devDependencies`', en: 'Move the package to `devDependencies`' } },
        { id: 'd', text: { ru: 'Отключить `npm audit` в CI', en: 'Turn off `npm audit` in CI' } },
      ],
      correct: ['a'],
      explanation: {
        ru: '`overrides` (в Yarn — `resolutions`, в pnpm — `pnpm.overrides`) принудительно подставляет версию в глубине дерева. Это временная мера, поэтому нужны тесты. Удаление lockfile не изменит требований прямой зависимости, а перенос в `devDependencies` и отключение проверки уязвимость не убирают.',
        en: "`overrides` (`resolutions` in Yarn, `pnpm.overrides` in pnpm) forces a version deep in the tree. It is a temporary measure, so run the tests. Deleting the lockfile does not change the direct dependency's requirement, and moving it to `devDependencies` or disabling the check does not remove the vulnerability.",
      },
      difficulty: 2,
    },
  ],
};
