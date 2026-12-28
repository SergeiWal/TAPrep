import type { SectionDef } from '../../../types';

export const memoryConcurrency: SectionDef = {
  id: 'memory-concurrency',
  title: { ru: 'Память и конкурентность', en: 'Memory and concurrency' },
  summary: {
    ru: 'Стек и куча, сборка мусора и утечки, состояния гонки, блокировки и взаимные блокировки, event loop против потоков.',
    en: 'Stack and heap, garbage collection and leaks, race conditions, locks and deadlocks, the event loop versus threads.',
  },
  articles: [
    {
      id: 'stack-heap-memory',
      title: { ru: 'Стек, куча и сборка мусора', en: 'Stack, heap and garbage collection' },
      summary: {
        ru: 'Кадры стека, значения и ссылки в JS, достижимость, пометка и очистка, поколения и утечки памяти во фронтенде.',
        en: 'Stack frames, values and references in JS, reachability, mark-and-sweep, generations and frontend memory leaks.',
      },
      sources: [
        { title: 'MDN — Memory management', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Memory_management' },
        { title: 'V8 — Trash talk: the Orinoco garbage collector', url: 'https://v8.dev/blog/trash-talk' },
        { title: 'Chrome DevTools — Fix memory problems', url: 'https://developer.chrome.com/docs/devtools/memory-problems' },
      ],
      quiz: [
        {
          id: 'reassign-vs-mutate',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nfunction update(user) {\n  user.name = \'Bob\';\n  user = { name: \'Eve\' };\n}\nconst u = { name: \'Ann\' };\nupdate(u);\nconsole.log(u.name);\n```',
            en: "What does the code print?\n\n```js\nfunction update(user) {\n  user.name = 'Bob';\n  user = { name: 'Eve' };\n}\nconst u = { name: 'Ann' };\nupdate(u);\nconsole.log(u.name);\n```",
          },
          options: [
            { id: 'a', text: '`Ann`' },
            { id: 'b', text: '`Bob`' },
            { id: 'c', text: '`Eve`' },
            { id: 'd', text: { ru: '`TypeError`: нельзя менять `const`', en: '`TypeError`: cannot change a `const`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Параметр получает копию ссылки. Изменение `user.name` меняет общий объект, а `user = …` лишь перенаправляет локальную копию ссылки. `const` фиксирует привязку `u`, а не содержимое объекта.',
            en: 'The parameter receives a copy of the reference. Setting `user.name` changes the shared object, while `user = …` only redirects the local copy of the reference. `const` freezes the binding `u`, not the object contents.',
          },
          difficulty: 1,
        },
        {
          id: 'cycle-collected',
          kind: 'single',
          prompt: {
            ru: 'Будет ли собрана пара объектов, ссылающихся друг на друга, если на них больше никто не ссылается?\n\n```js\nlet a = {};\nlet b = { a };\na.b = b;\na = b = null;\n```',
            en: 'Will two objects that reference each other be collected once nothing else references them?\n\n```js\nlet a = {};\nlet b = { a };\na.b = b;\na = b = null;\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Да: трассирующий сборщик не достигнет их из корней', en: 'Yes: a tracing collector cannot reach them from the roots' } },
            { id: 'b', text: { ru: 'Нет: у каждого объекта есть ссылка', en: 'No: each object still has a reference' } },
            { id: 'c', text: { ru: 'Только после `delete a.b`', en: 'Only after `delete a.b`' } },
            { id: 'd', text: { ru: 'Только при перезагрузке страницы', en: 'Only on page reload' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Современные движки используют пометку от корней: недостижимый цикл не помечается и освобождается. Вариант «нет» верен лишь для чистого подсчёта ссылок, который циклы не собирает.',
            en: 'Modern engines mark from the roots: an unreachable cycle is never marked and is freed. "No" would only hold for pure reference counting, which cannot collect cycles.',
          },
          difficulty: 2,
        },
        {
          id: 'leak-sources',
          kind: 'multiple',
          prompt: {
            ru: 'Что может удерживать память компонента после его удаления со страницы?',
            en: 'What can keep a component’s memory alive after it is removed from the page?',
          },
          options: [
            { id: 'a', text: { ru: 'Незачищенный `setInterval`, колбэк которого ссылается на компонент', en: 'An uncleared `setInterval` whose callback references the component' } },
            { id: 'b', text: { ru: 'Обработчик на `window`, который не удалили', en: 'A listener on `window` that was never removed' } },
            { id: 'c', text: { ru: 'Запись в `WeakMap`, где ключом служит DOM-узел компонента', en: 'A `WeakMap` entry keyed by the component’s DOM node' } },
            { id: 'd', text: { ru: 'Модульный массив-кэш, куда сложили DOM-узлы', en: 'A module-level cache array holding the DOM nodes' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Таймер, глобальный обработчик и кэш делают объекты достижимыми из корней. `WeakMap` держит ключи слабо: когда узел больше нигде не используется, запись исчезает сама.',
            en: 'A timer, a global listener and a cache keep objects reachable from the roots. A `WeakMap` holds keys weakly: once the node is used nowhere else, the entry disappears by itself.',
          },
          difficulty: 2,
        },
        {
          id: 'generational',
          kind: 'single',
          prompt: {
            ru: 'На каком наблюдении основана поколенческая сборка мусора?',
            en: 'What observation is generational garbage collection based on?',
          },
          options: [
            { id: 'a', text: { ru: 'Большинство объектов умирают вскоре после создания', en: 'Most objects die soon after they are created' } },
            { id: 'b', text: { ru: 'Старые объекты занимают меньше памяти', en: 'Old objects take less memory' } },
            { id: 'c', text: { ru: 'Объекты в стеке живут дольше объектов в куче', en: 'Stack objects live longer than heap objects' } },
            { id: 'd', text: { ru: 'Циклические ссылки встречаются только у старых объектов', en: 'Cycles only occur among old objects' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Гипотеза о поколениях: молодые объекты умирают часто. Поэтому маленькое молодое поколение собирают часто и дёшево, а выживших переводят в старое, которое собирают реже.',
            en: 'The generational hypothesis: young objects die often. So the small young generation is collected often and cheaply, and survivors are promoted to the old generation, collected less often.',
          },
          difficulty: 1,
        },
        {
          id: 'shallow-copy',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nconst a = { tags: [\'x\'] };\nconst b = { ...a };\nb.tags.push(\'y\');\nconsole.log(a.tags.length);\n```',
            en: "What does the code print?\n\n```js\nconst a = { tags: ['x'] };\nconst b = { ...a };\nb.tags.push('y');\nconsole.log(a.tags.length);\n```",
          },
          options: [
            { id: 'a', text: '`1`' },
            { id: 'b', text: '`2`' },
            { id: 'c', text: '`0`' },
            { id: 'd', text: '`undefined`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Spread копирует только верхний уровень: `b.tags` — та же ссылка на массив, что и `a.tags`. Для глубокой копии используйте `structuredClone(a)`.',
            en: 'Spread copies only the top level: `b.tags` is the same array reference as `a.tags`. Use `structuredClone(a)` for a deep copy.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'iterative-tree-sum',
          title: { ru: 'Сумма дерева без рекурсии', en: 'Tree sum without recursion' },
          description: {
            ru: 'Напишите `sumTree(root)` для дерева из узлов `{ value, children }` (`children` — массив узлов, может быть пустым; `root` может быть `null`). Вернуть сумму всех `value`. Дерево может быть цепочкой глубиной 100 000 узлов — рекурсия переполнит стек, используйте явный стек.',
            en: 'Write `sumTree(root)` for a tree of `{ value, children }` nodes (`children` is an array of nodes, possibly empty; `root` may be `null`). Return the sum of all `value`s. The tree can be a chain 100 000 nodes deep: recursion will overflow the stack, so use an explicit stack.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function sumTree(root) {\n  if (!root) return 0;\n  return root.value + root.children.reduce((sum, child) => sum + sumTree(child), 0);\n}\n',
          solution:
            'function sumTree(root) {\n  if (!root) return 0;\n  let sum = 0;\n  const stack = [root];\n  while (stack.length) {\n    const node = stack.pop();\n    sum += node.value;\n    for (const child of node.children) stack.push(child);\n  }\n  return sum;\n}\n',
          tests: `
const node = (value, ...children) => ({ value, children });

test('sums a small tree', () => {
  expect(sumTree(node(1, node(2, node(4)), node(3)))).toBe(10);
  expect(sumTree(null)).toBe(0);
  expect(sumTree(node(5))).toBe(5);
});

test('handles negative values', () => {
  expect(sumTree(node(-1, node(-2), node(3)))).toBe(0);
});

test('survives a very deep chain', () => {
  let root = node(1);
  for (let i = 0; i < 99999; i++) root = node(1, root);
  expect(sumTree(root)).toBe(100000);
});
`,
          hints: [
            { ru: 'Заведите массив-стек с корнем; извлекайте узел, прибавляйте значение и кладите детей.', en: 'Start a stack array with the root; pop a node, add its value and push its children.' },
          ],
        },
      ],
    },
    {
      id: 'race-conditions-locks',
      title: { ru: 'Гонки данных и блокировки', en: 'Race conditions and locks' },
      summary: {
        ru: 'Чтение — изменение — запись и проверка — действие, мьютексы, семафоры, CAS, взаимные блокировки и гонки в базах данных.',
        en: 'Read-modify-write and check-then-act, mutexes, semaphores, CAS, deadlocks and database races.',
      },
      sources: [
        { title: 'Wikipedia — Race condition', url: 'https://en.wikipedia.org/wiki/Race_condition' },
        { title: 'Wikipedia — Deadlock', url: 'https://en.wikipedia.org/wiki/Deadlock_(computer_science)' },
        { title: 'MDN — Atomics', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics' },
        { title: 'RFC 9110 — Conditional requests', url: 'https://www.rfc-editor.org/rfc/rfc9110#name-conditional-requests' },
      ],
      quiz: [
        {
          id: 'counter-race',
          kind: 'single',
          prompt: {
            ru: 'Два потока по 1000 раз выполняют `counter++` над общей переменной без синхронизации. Какой результат возможен?',
            en: 'Two threads each run `counter++` 1000 times on a shared variable with no synchronisation. What result is possible?',
          },
          options: [
            { id: 'a', text: { ru: 'Любое значение не больше 2000, потому что увеличения могут теряться', en: 'Any value up to 2000, because increments can be lost' } },
            { id: 'b', text: { ru: 'Всегда ровно 2000', en: 'Always exactly 2000' } },
            { id: 'c', text: { ru: 'Всегда 1000', en: 'Always 1000' } },
            { id: 'd', text: { ru: 'Программа обязательно упадёт', en: 'The program always crashes' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`counter++` — это чтение, сложение и запись. Если два потока прочитали одно значение, одно увеличение потеряется. Итог непредсказуем и обычно меньше 2000; нужны атомарная операция или мьютекс.',
            en: '`counter++` is read, add and write. If two threads read the same value, one increment is lost. The result is unpredictable and often below 2000; it needs an atomic operation or a mutex.',
          },
          difficulty: 1,
        },
        {
          id: 'mutex-vs-semaphore',
          kind: 'single',
          prompt: {
            ru: 'Нужно ограничить число одновременных запросов к внешнему API пятью. Что подходит?',
            en: 'You need to cap concurrent calls to an external API at five. What fits?',
          },
          options: [
            { id: 'a', text: { ru: 'Семафор со счётчиком 5', en: 'A semaphore with a count of 5' } },
            { id: 'b', text: { ru: 'Мьютекс', en: 'A mutex' } },
            { id: 'c', text: { ru: 'Блокировка чтения-записи', en: 'A read-write lock' } },
            { id: 'd', text: { ru: 'Compare-and-swap', en: 'Compare-and-swap' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Семафор пропускает не больше N владельцев одновременно. Мьютекс — частный случай с N = 1 и выстроил бы запросы по одному. Блокировка чтения-записи различает читателей и писателей, а не считает их.',
            en: 'A semaphore admits at most N holders at once. A mutex is the N = 1 case and would serialise the calls. A read-write lock distinguishes readers from writers rather than counting them.',
          },
          difficulty: 1,
        },
        {
          id: 'deadlock-prevention',
          kind: 'single',
          prompt: {
            ru: 'Поток 1 берёт блокировку A, затем B; поток 2 — B, затем A. Иногда программа зависает. Какое исправление самое простое?',
            en: 'Thread 1 takes lock A then B; thread 2 takes B then A. Sometimes the program hangs. What is the simplest fix?',
          },
          options: [
            { id: 'a', text: { ru: 'Брать блокировки в одном глобальном порядке: всегда A, затем B', en: 'Acquire locks in one global order: always A, then B' } },
            { id: 'b', text: { ru: 'Добавить `sleep` между захватами', en: 'Add a `sleep` between acquisitions' } },
            { id: 'c', text: { ru: 'Увеличить число потоков', en: 'Add more threads' } },
            { id: 'd', text: { ru: 'Заменить мьютексы на семафоры со счётчиком 1', en: 'Replace the mutexes with count-1 semaphores' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Зависание — взаимная блокировка из-за циклического ожидания. Единый порядок захвата делает цикл невозможным. `sleep` лишь меняет вероятность, а семафор со счётчиком 1 ведёт себя как тот же мьютекс.',
            en: 'The hang is a deadlock caused by circular wait. A single acquisition order makes the cycle impossible. A `sleep` only changes the odds, and a count-1 semaphore behaves like the same mutex.',
          },
          difficulty: 2,
        },
        {
          id: 'optimistic',
          kind: 'single',
          prompt: {
            ru: 'Клиент отправляет `PUT /doc/1` с заголовком `If-Match: "v7"`, а документ уже обновлён до `"v8"`. Что ответит сервер, поддерживающий условные запросы?',
            en: 'A client sends `PUT /doc/1` with `If-Match: "v7"`, but the document is already at `"v8"`. What does a server that supports conditional requests answer?',
          },
          options: [
            { id: 'a', text: '`412 Precondition Failed`' },
            { id: 'b', text: '`304 Not Modified`' },
            { id: 'c', text: '`409 Conflict`' },
            { id: 'd', text: '`200 OK`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Это оптимистичная блокировка: условие `If-Match` ложно, поэтому сервер отвечает 412, не применяя запись, и клиент должен перечитать документ. `304` относится к условным GET с `If-None-Match`.',
            en: 'This is optimistic locking: the `If-Match` condition is false, so the server answers 412 without applying the write, and the client must re-read. `304` belongs to conditional GETs with `If-None-Match`.',
          },
          difficulty: 2,
        },
        {
          id: 'db-race-fixes',
          kind: 'multiple',
          prompt: {
            ru: 'Как гарантировать, что два одновременных запроса не зарегистрируют один email дважды?',
            en: 'How do you guarantee two concurrent requests cannot register the same email twice?',
          },
          options: [
            { id: 'a', text: { ru: 'Уникальный индекс на колонке email в базе', en: 'A unique index on the email column' } },
            { id: 'b', text: { ru: 'Проверить `SELECT` перед `INSERT` в коде приложения', en: 'Check with `SELECT` before `INSERT` in application code' } },
            { id: 'c', text: { ru: '`INSERT … ON CONFLICT DO NOTHING` (атомарная вставка)', en: '`INSERT … ON CONFLICT DO NOTHING` (an atomic insert)' } },
            { id: 'd', text: { ru: 'Проверка email на клиенте перед отправкой', en: 'Checking the email on the client before sending' } },
          ],
          correct: ['a', 'c'],
          explanation: {
            ru: 'Уникальное ограничение и атомарная вставка проверяют и действуют внутри базы за один шаг. `SELECT` перед `INSERT` — классическая гонка «проверка — действие», а проверка на клиенте ничего не гарантирует.',
            en: 'A unique constraint and an atomic insert check and act inside the database in one step. `SELECT` before `INSERT` is the classic check-then-act race, and a client-side check guarantees nothing.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'async-mutex',
          title: { ru: 'Асинхронный мьютекс', en: 'Async mutex' },
          description: {
            ru: 'Реализуйте `class Mutex`. `lock()` возвращает промис, который разрешается функцией `release`, когда блокировка получена; ожидающие получают её в порядке вызова `lock()`. `runExclusive(fn)` берёт блокировку, выполняет `fn` (может вернуть промис), отпускает блокировку **даже при ошибке** и возвращает результат `fn` (или отклоняется с её ошибкой).',
            en: 'Implement `class Mutex`. `lock()` returns a promise that resolves to a `release` function once the lock is acquired; waiters get it in the order they called `lock()`. `runExclusive(fn)` acquires the lock, runs `fn` (which may return a promise), releases the lock **even on error** and returns the result of `fn` (or rejects with its error).',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'class Mutex {\n  async lock() {\n    return () => {};\n  }\n  async runExclusive(fn) {\n    return fn();\n  }\n}\n',
          solution:
            'class Mutex {\n  #tail = Promise.resolve();\n  lock() {\n    let release;\n    const next = new Promise((resolve) => {\n      release = resolve;\n    });\n    const acquired = this.#tail.then(() => release);\n    this.#tail = this.#tail.then(() => next);\n    return acquired;\n  }\n  async runExclusive(fn) {\n    const release = await this.lock();\n    try {\n      return await fn();\n    } finally {\n      release();\n    }\n  }\n}\n',
          tests: `
test('serialises critical sections', async () => {
  const mutex = new Mutex();
  let active = 0;
  let maxActive = 0;
  const log = [];
  const job = (name, ms) => mutex.runExclusive(async () => {
    active++;
    maxActive = Math.max(maxActive, active);
    log.push(name + ':start');
    await sleep(ms);
    log.push(name + ':end');
    active--;
    return name;
  });
  const results = await Promise.all([job('a', 30), job('b', 5), job('c', 10)]);
  expect(results).toEqual(['a', 'b', 'c']);
  expect(maxActive).toBe(1);
  expect(log).toEqual(['a:start', 'a:end', 'b:start', 'b:end', 'c:start', 'c:end']);
});

test('fixes a lost update', async () => {
  const mutex = new Mutex();
  let balance = 0;
  const deposit = () => mutex.runExclusive(async () => {
    const current = balance;
    await sleep(1);
    balance = current + 10;
  });
  await Promise.all([deposit(), deposit(), deposit(), deposit()]);
  expect(balance).toBe(40);
});

test('releases the lock when fn throws', async () => {
  const mutex = new Mutex();
  await expect(mutex.runExclusive(async () => { throw new Error('boom'); })).rejects.toHaveProperty('message', 'boom');
  await expect(mutex.runExclusive(() => 42)).resolves.toBe(42);
});

test('manual lock and release', async () => {
  const mutex = new Mutex();
  const order = [];
  const release = await mutex.lock();
  const waiting = mutex.lock().then((r) => { order.push('second'); r(); });
  await sleep(10);
  order.push('first done');
  release();
  await waiting;
  expect(order).toEqual(['first done', 'second']);
});
`,
          hints: [
            { ru: 'Держите «хвост» — промис, который разрешится, когда отпустит последний владелец. Новый `lock()` ждёт хвост и подменяет его своим промисом освобождения.', en: 'Keep a "tail" promise that resolves when the last holder releases. A new `lock()` waits for the tail and replaces it with its own release promise.' },
          ],
        },
      ],
    },
    {
      id: 'event-loop-vs-threads',
      title: { ru: 'Event loop против потоков', en: 'Event loop versus threads' },
      summary: {
        ru: 'Вытесняющие потоки и кооперативный цикл событий, run-to-completion, гонки между await, воркеры и SharedArrayBuffer.',
        en: 'Preemptive threads and a cooperative event loop, run-to-completion, races between awaits, workers and SharedArrayBuffer.',
      },
      sources: [
        { title: 'MDN — JavaScript execution model', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Event_loop' },
        { title: 'HTML Standard — Event loops', url: 'https://html.spec.whatwg.org/multipage/webappapis.html#event-loops' },
        { title: 'MDN — Web Workers API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API' },
        { title: 'Node.js — The Node.js event loop', url: 'https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick' },
      ],
      quiz: [
        {
          id: 'order-puzzle',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nsetTimeout(() => console.log(\'A\'));\nPromise.resolve().then(() => {\n  console.log(\'B\');\n  setTimeout(() => console.log(\'C\'));\n  queueMicrotask(() => console.log(\'D\'));\n});\nconsole.log(\'E\');\n```',
            en: "What does the code print?\n\n```js\nsetTimeout(() => console.log('A'));\nPromise.resolve().then(() => {\n  console.log('B');\n  setTimeout(() => console.log('C'));\n  queueMicrotask(() => console.log('D'));\n});\nconsole.log('E');\n```",
          },
          options: [
            { id: 'a', text: '`E B D A C`' },
            { id: 'b', text: '`E B A D C`' },
            { id: 'c', text: '`B E D A C`' },
            { id: 'd', text: '`E A B D C`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Сначала синхронный `E`. Затем очередь микрозадач: `B`, и микрозадача `D`, добавленная во время её выполнения, тоже выполняется до задач. Потом задачи по порядку постановки: `A`, затем `C`.',
            en: 'First the synchronous `E`. Then the microtask queue: `B`, and the microtask `D` queued while it runs also executes before any task. Then tasks in queue order: `A`, then `C`.',
          },
          difficulty: 2,
        },
        {
          id: 'no-data-race',
          kind: 'single',
          prompt: {
            ru: 'Почему в однопоточном JavaScript нет гонок данных на обычных объектах?',
            en: 'Why are there no data races on ordinary objects in single-threaded JavaScript?',
          },
          options: [
            { id: 'a', text: { ru: 'Каждая задача и микрозадача выполняется до конца, и другой JS-код не может вклиниться посередине', en: 'Each task and microtask runs to completion, and no other JS code can interleave in the middle' } },
            { id: 'b', text: { ru: 'Движок автоматически ставит блокировки на все объекты', en: 'The engine automatically locks every object' } },
            { id: 'c', text: { ru: 'Объекты копируются при каждом обращении', en: 'Objects are copied on every access' } },
            { id: 'd', text: { ru: 'Логических гонок в JS тоже не бывает', en: 'Logical races do not happen in JS either' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Run-to-completion исключает одновременный доступ к памяти. Блокировок движок не ставит. Логические гонки между точками `await` при этом вполне возможны.',
            en: 'Run-to-completion rules out simultaneous memory access. The engine sets no locks. Logical races between `await` points are still entirely possible.',
          },
          difficulty: 1,
        },
        {
          id: 'await-race',
          kind: 'single',
          prompt: {
            ru: 'Два компонента одновременно вызывают `getConfig()`. Сколько запросов уйдёт и как это исправить?\n\n```js\nlet cache = null;\nasync function getConfig() {\n  if (!cache) cache = await fetchConfig();\n  return cache;\n}\n```',
            en: 'Two components call `getConfig()` at the same time. How many requests go out, and how do you fix it?\n\n```js\nlet cache = null;\nasync function getConfig() {\n  if (!cache) cache = await fetchConfig();\n  return cache;\n}\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Два; кэшировать промис: `cache ??= fetchConfig(); return cache;`', en: 'Two; cache the promise: `cache ??= fetchConfig(); return cache;`' } },
            { id: 'b', text: { ru: 'Один, потому что JS однопоточный', en: 'One, because JS is single-threaded' } },
            { id: 'c', text: { ru: 'Два; обернуть в `try/catch`', en: 'Two; wrap it in `try/catch`' } },
            { id: 'd', text: { ru: 'Один; `await` блокирует второй вызов', en: 'One; `await` blocks the second call' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Первый вызов уходит на `await`, не записав `cache`, и второй тоже видит `null`. `await` приостанавливает только свою функцию, а не весь поток. Кэширование промиса заставляет второй вызов ждать тот же запрос.',
            en: 'The first call suspends at `await` before `cache` is set, so the second call also sees `null`. `await` suspends only its own function, not the thread. Caching the promise makes the second call await the same request.',
          },
          difficulty: 2,
        },
        {
          id: 'worker-when',
          kind: 'multiple',
          prompt: {
            ru: 'Какие утверждения о Web Workers верны?',
            en: 'Which statements about Web Workers are true?',
          },
          options: [
            { id: 'a', text: { ru: 'Воркер выполняется в отдельном потоке со своим event loop', en: 'A worker runs on a separate thread with its own event loop' } },
            { id: 'b', text: { ru: '`postMessage` копирует данные (structured clone) или передаёт владение `ArrayBuffer`', en: '`postMessage` copies data (structured clone) or transfers `ArrayBuffer` ownership' } },
            { id: 'c', text: { ru: 'Воркер имеет прямой доступ к DOM страницы', en: 'A worker has direct access to the page DOM' } },
            { id: 'd', text: { ru: 'Общая память возможна через `SharedArrayBuffer` при изоляции между источниками', en: 'Shared memory is possible through `SharedArrayBuffer` with cross-origin isolation' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Воркер — отдельный поток и отдельная куча; данные передаются копией или передачей владения, общая память — только через `SharedArrayBuffer` (нужны заголовки COOP/COEP). Доступа к DOM у воркера нет.',
            en: 'A worker is a separate thread and heap; data moves by copy or transfer, and shared memory only via `SharedArrayBuffer` (COOP/COEP headers required). Workers have no DOM access.',
          },
          difficulty: 2,
        },
        {
          id: 'long-task',
          kind: 'single',
          prompt: {
            ru: 'Обработчик клика синхронно сортирует 2 млн записей за 800 мс. Что увидит пользователь?',
            en: 'A click handler synchronously sorts 2 million records in 800 ms. What does the user see?',
          },
          options: [
            { id: 'a', text: { ru: 'Страница замирает: ни ввод, ни отрисовка не обрабатываются до конца сортировки', en: 'The page freezes: neither input nor rendering is processed until the sort ends' } },
            { id: 'b', text: { ru: 'Анимации продолжаются, браузер сортирует в фоне', en: 'Animations continue while the browser sorts in the background' } },
            { id: 'c', text: { ru: 'Браузер автоматически переносит сортировку в воркер', en: 'The browser moves the sort to a worker automatically' } },
            { id: 'd', text: { ru: 'Сортировка прерывается каждые 50 мс', en: 'The sort is interrupted every 50 ms' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Главный поток один: пока задача выполняется, event loop не может обработать события и отрисовать кадр. Решения — разбить работу на части с уступкой потока или вынести её в Web Worker. (Анимации только на композиторе, например CSS `transform`, могут продолжаться, но JS-логика — нет.)',
            en: 'There is one main thread: while the task runs, the event loop cannot handle events or paint. Fixes: split the work and yield, or move it to a Web Worker. (Compositor-only animations such as CSS `transform` may keep running, but JS logic does not.)',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'promise-pool',
          title: { ru: 'Пул промисов с лимитом', en: 'Promise pool with a limit' },
          description: {
            ru: 'Напишите `promisePool(tasks, limit)`. `tasks` — массив функций без аргументов, каждая возвращает промис. Одновременно выполняется не больше `limit` задач; новая стартует, как только завершается одна из текущих. Вернуть промис массива результатов **в порядке `tasks`**. Если какая-то задача отклонена, общий промис отклоняется с её ошибкой. Пустой массив даёт `[]`.',
            en: 'Write `promisePool(tasks, limit)`. `tasks` is an array of zero-argument functions, each returning a promise. At most `limit` tasks run at once; a new one starts as soon as a running one finishes. Return a promise of the results **in `tasks` order**. If any task rejects, the returned promise rejects with its error. An empty array gives `[]`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function promisePool(tasks, limit) {\n  return Promise.all(tasks.map((task) => task()));\n}\n',
          solution:
            'function promisePool(tasks, limit) {\n  return new Promise((resolve, reject) => {\n    const results = new Array(tasks.length);\n    let next = 0;\n    let done = 0;\n    let failed = false;\n    if (tasks.length === 0) {\n      resolve(results);\n      return;\n    }\n    const launch = () => {\n      if (failed || next >= tasks.length) return;\n      const index = next++;\n      Promise.resolve()\n        .then(() => tasks[index]())\n        .then(\n          (value) => {\n            results[index] = value;\n            done++;\n            if (done === tasks.length) resolve(results);\n            else launch();\n          },\n          (error) => {\n            failed = true;\n            reject(error);\n          },\n        );\n    };\n    for (let i = 0; i < Math.min(limit, tasks.length); i++) launch();\n  });\n}\n',
          tests: `
const tracker = () => {
  let active = 0;
  let max = 0;
  const make = (value, ms) => async () => {
    active++;
    max = Math.max(max, active);
    await sleep(ms);
    active--;
    return value;
  };
  return { make, max: () => max };
};

test('respects the limit and keeps order', async () => {
  const t = tracker();
  const tasks = [t.make('a', 30), t.make('b', 10), t.make('c', 20), t.make('d', 5), t.make('e', 15)];
  const results = await promisePool(tasks, 2);
  expect(results).toEqual(['a', 'b', 'c', 'd', 'e']);
  expect(t.max()).toBe(2);
});

test('starts the next task as soon as a slot frees up', async () => {
  const started = [];
  const task = (name, ms) => async () => { started.push(name); await sleep(ms); return name; };
  const pool = promisePool([task('slow', 60), task('fast', 5), task('third', 5)], 2);
  await sleep(25);
  expect(started).toEqual(['slow', 'fast', 'third']);
  await pool;
});

test('limit larger than the task count', async () => {
  const t = tracker();
  expect(await promisePool([t.make(1, 5), t.make(2, 5)], 10)).toEqual([1, 2]);
  expect(await promisePool([], 3)).toEqual([]);
});

test('rejects when a task fails', async () => {
  const failing = async () => { await sleep(5); throw new Error('nope'); };
  await expect(promisePool([async () => 1, failing, async () => 3], 2)).rejects.toHaveProperty('message', 'nope');
});
`,
          hints: [
            { ru: 'Запустите `limit` «рабочих»; каждый по завершении задачи берёт следующий индекс. Результат кладите по индексу задачи.', en: 'Start `limit` "workers"; each takes the next index when its task finishes. Store each result at its task index.' },
          ],
        },
        {
          id: 'take-latest',
          title: { ru: 'Только последний ответ', en: 'Latest response only' },
          description: {
            ru: 'Напишите `latest(fn)`, где `fn` — асинхронная функция. Вернуть функцию `run(...args)`, которая вызывает `fn(...args)` и возвращает промис. Если до завершения вызова был сделан **более новый** вызов `run`, промис старого вызова разрешается объектом `{ stale: true }` (даже если `fn` для него завершилась ошибкой). Иначе — `{ stale: false, value }` с результатом `fn`, а при ошибке промис отклоняется.',
            en: 'Write `latest(fn)` where `fn` is an async function. Return a function `run(...args)` that calls `fn(...args)` and returns a promise. If a **newer** `run` call was made before this call settles, the older call’s promise resolves to `{ stale: true }` (even if its `fn` failed). Otherwise it resolves to `{ stale: false, value }` with the result of `fn`, and rejects if `fn` fails.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function latest(fn) {\n  return async (...args) => ({ stale: false, value: await fn(...args) });\n}\n',
          solution:
            'function latest(fn) {\n  let lastId = 0;\n  return async (...args) => {\n    const id = ++lastId;\n    try {\n      const value = await fn(...args);\n      return id === lastId ? { stale: false, value } : { stale: true };\n    } catch (error) {\n      if (id !== lastId) return { stale: true };\n      throw error;\n    }\n  };\n}\n',
          tests: `
const search = async (query, ms) => { await sleep(ms); return 'results for ' + query; };

test('an older slow response is marked stale', async () => {
  const run = latest(search);
  const first = run('re', 40);
  const second = run('rea', 5);
  expect(await second).toEqual({ stale: false, value: 'results for rea' });
  expect(await first).toEqual({ stale: true });
});

test('sequential calls are all fresh', async () => {
  const run = latest(search);
  expect(await run('a', 1)).toEqual({ stale: false, value: 'results for a' });
  expect(await run('b', 1)).toEqual({ stale: false, value: 'results for b' });
});

test('an older call that resolves first is still stale', async () => {
  const run = latest(search);
  const first = run('x', 5);
  const second = run('xy', 20);
  expect(await first).toEqual({ stale: true });
  expect(await second).toEqual({ stale: false, value: 'results for xy' });
});

test('errors: stale ones are swallowed, the latest one rejects', async () => {
  const flaky = async (ok, ms) => { await sleep(ms); if (!ok) throw new Error('failed'); return 'ok'; };
  const run = latest(flaky);
  const old = run(false, 5);
  const fresh = run(false, 10);
  fresh.catch(() => {});
  old.catch(() => {});
  expect(await old).toEqual({ stale: true });
  await expect(fresh).rejects.toHaveProperty('message', 'failed');
});
`,
          hints: [
            { ru: 'Замыкание хранит счётчик вызовов; каждый вызов запоминает свой номер и после `await` сравнивает его с текущим.', en: 'Keep a call counter in a closure; each call remembers its number and compares it with the current one after `await`.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'threads-vs-loop-fit',
      kind: 'single',
      prompt: {
        ru: 'Сервис в основном ждёт сеть и базу и почти не считает. Почему event loop хорошо подходит?',
        en: 'A service mostly waits on the network and the database and barely computes. Why does an event loop fit well?',
      },
      options: [
        { id: 'a', text: { ru: 'Каждое ожидание стоит лишь колбэк или промис, а не поток со стеком, и нет блокировок на общей памяти', en: 'Each wait costs only a callback or promise, not a thread with a stack, and there are no locks on shared memory' } },
        { id: 'b', text: { ru: 'Event loop выполняет JS параллельно на всех ядрах', en: 'The event loop runs JS in parallel on all cores' } },
        { id: 'c', text: { ru: 'В event loop невозможны никакие гонки', en: 'No races at all are possible in an event loop' } },
        { id: 'd', text: { ru: 'Сетевые запросы в event loop выполняются синхронно', en: 'Network calls run synchronously in an event loop' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Для задач, ограниченных вводом-выводом, тысячи ожиданий обходятся дёшево, а run-to-completion избавляет от гонок данных. Параллелизма JS-кода нет, а логические гонки между `await` остаются.',
        en: 'For I/O-bound work thousands of waits are cheap, and run-to-completion removes data races. There is no parallel JS execution, and logical races between `await`s remain.',
      },
      difficulty: 1,
    },
    {
      id: 'leak-or-race',
      kind: 'multiple',
      prompt: {
        ru: 'Поиск в SPA: на каждый ввод отправляется запрос, ответ пишется в состояние компонента. Какие проблемы здесь возможны?',
        en: 'A search box in an SPA sends a request per keystroke and writes the response into component state. Which problems can occur?',
      },
      options: [
        { id: 'a', text: { ru: 'Старый медленный ответ затирает новый', en: 'An old slow response overwrites a newer one' } },
        { id: 'b', text: { ru: 'Ответ приходит после размонтирования и удерживает компонент в памяти через замыкание', en: 'A response arrives after unmount and keeps the component alive through a closure' } },
        { id: 'c', text: { ru: 'Два обработчика ввода выполнятся одновременно в разных потоках', en: 'Two input handlers run simultaneously on different threads' } },
        { id: 'd', text: { ru: 'Лишняя нагрузка на сервер без debounce или отмены', en: 'Extra server load without debounce or cancellation' } },
      ],
      correct: ['a', 'b', 'd'],
      explanation: {
        ru: 'Ответы не по порядку, удержание памяти до завершения запроса и лишние запросы реальны; лечатся `AbortController`, проверкой «последнего» запроса и debounce. Обработчики в одном главном потоке одновременно не выполняются.',
        en: 'Out-of-order responses, memory held until requests finish and extra requests are real; fixes are `AbortController`, a latest-request check and debounce. Handlers on the single main thread never run simultaneously.',
      },
      difficulty: 2,
    },
    {
      id: 'shared-memory-tools',
      kind: 'single',
      prompt: {
        ru: 'Два воркера увеличивают счётчик в `SharedArrayBuffer`. Как избежать потерянных увеличений?',
        en: 'Two workers increment a counter in a `SharedArrayBuffer`. How do you avoid lost increments?',
      },
      options: [
        { id: 'a', text: '`Atomics.add(view, 0, 1)`' },
        { id: 'b', text: '`view[0]++`' },
        { id: 'c', text: { ru: 'Обернуть `view[0]++` в `async`-функцию', en: 'Wrap `view[0]++` in an `async` function' } },
        { id: 'd', text: { ru: 'Отправлять значение через `postMessage` после каждого увеличения', en: 'Send the value with `postMessage` after each increment' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'С общей памятью гонки данных возвращаются: `view[0]++` — это чтение и запись, которые могут чередоваться между потоками. `Atomics.add` выполняет чтение-изменение-запись неделимо. `async` здесь ничего не меняет.',
        en: 'With shared memory data races return: `view[0]++` is a read and a write that can interleave across threads. `Atomics.add` performs the read-modify-write indivisibly. `async` changes nothing here.',
      },
      difficulty: 2,
    },
    {
      id: 'microtask-starvation',
      kind: 'single',
      prompt: {
        ru: 'Что произойдёт, если микрозадача каждый раз ставит в очередь новую микрозадачу?\n\n```js\nfunction loop() { queueMicrotask(loop); }\nloop();\n```',
        en: 'What happens if a microtask keeps queueing a new microtask?\n\n```js\nfunction loop() { queueMicrotask(loop); }\nloop();\n```',
      },
      options: [
        { id: 'a', text: { ru: 'Страница зависнет: очередь микрозадач опустошается полностью до следующей задачи и отрисовки', en: 'The page hangs: the microtask queue is drained completely before the next task and rendering' } },
        { id: 'b', text: { ru: 'Браузер выполнит одну микрозадачу за кадр', en: 'The browser runs one microtask per frame' } },
        { id: 'c', text: { ru: 'Произойдёт `RangeError` из-за переполнения стека', en: 'A `RangeError` stack overflow occurs' } },
        { id: 'd', text: { ru: 'Таймеры продолжат срабатывать между микрозадачами', en: 'Timers keep firing between microtasks' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Цикл обрабатывает микрозадачи до пустой очереди, а она никогда не пустеет — задачи, ввод и отрисовка голодают. Стек не растёт: каждая микрозадача запускается с пустого стека, поэтому `RangeError` не будет.',
        en: 'The loop drains microtasks until the queue is empty, and it never empties, so tasks, input and rendering starve. The stack does not grow: each microtask starts on an empty stack, so there is no `RangeError`.',
      },
      difficulty: 3,
    },
  ],
  tasks: [
    {
      id: 'token-bucket',
      title: { ru: 'Ограничитель частоты: token bucket', en: 'Rate limiter: token bucket' },
      description: {
        ru: 'Напишите `createTokenBucket({ capacity, refillPerSecond, now })`. `now()` возвращает текущее время в миллисекундах (тесты подменяют часы). Ведро стартует полным (`capacity` токенов) и непрерывно пополняется со скоростью `refillPerSecond` токенов в секунду, но не выше `capacity`. Вернуть объект с методами `tryRemove(count = 1)` — если токенов не меньше `count`, списать их и вернуть `true`, иначе вернуть `false` и ничего не списывать — и `available()` — текущее (возможно дробное) число токенов.',
        en: 'Write `createTokenBucket({ capacity, refillPerSecond, now })`. `now()` returns the current time in milliseconds (the tests fake the clock). The bucket starts full (`capacity` tokens) and refills continuously at `refillPerSecond` tokens per second, never above `capacity`. Return an object with `tryRemove(count = 1)` — if at least `count` tokens are available, take them and return `true`, otherwise return `false` and take nothing — and `available()` — the current (possibly fractional) token count.',
      },
      difficulty: 2,
      language: 'javascript',
      starter: 'function createTokenBucket({ capacity, refillPerSecond, now }) {\n  let tokens = capacity;\n  return {\n    tryRemove(count = 1) {\n      if (tokens < count) return false;\n      tokens -= count;\n      return true;\n    },\n    available() {\n      return tokens;\n    },\n  };\n}\n',
      solution:
        'function createTokenBucket({ capacity, refillPerSecond, now }) {\n  let tokens = capacity;\n  let last = now();\n  const refill = () => {\n    const current = now();\n    tokens = Math.min(capacity, tokens + ((current - last) / 1000) * refillPerSecond);\n    last = current;\n  };\n  return {\n    tryRemove(count = 1) {\n      refill();\n      if (tokens < count) return false;\n      tokens -= count;\n      return true;\n    },\n    available() {\n      refill();\n      return tokens;\n    },\n  };\n}\n',
      tests: `
const clock = () => { let t = 1000; return { now: () => t, advance: (ms) => { t += ms; } }; };

test('allows a burst up to the capacity', () => {
  const c = clock();
  const bucket = createTokenBucket({ capacity: 3, refillPerSecond: 1, now: c.now });
  expect([bucket.tryRemove(), bucket.tryRemove(), bucket.tryRemove(), bucket.tryRemove()]).toEqual([true, true, true, false]);
});

test('refills over time', () => {
  const c = clock();
  const bucket = createTokenBucket({ capacity: 2, refillPerSecond: 4, now: c.now });
  bucket.tryRemove(2);
  expect(bucket.tryRemove()).toBe(false);
  c.advance(250);
  expect(bucket.tryRemove()).toBe(true);
  expect(bucket.tryRemove()).toBe(false);
  c.advance(125);
  expect(bucket.available()).toBeCloseTo(0.5);
});

test('never exceeds the capacity', () => {
  const c = clock();
  const bucket = createTokenBucket({ capacity: 5, refillPerSecond: 10, now: c.now });
  bucket.tryRemove(5);
  c.advance(60000);
  expect(bucket.available()).toBe(5);
});

test('a failed removal takes nothing', () => {
  const c = clock();
  const bucket = createTokenBucket({ capacity: 4, refillPerSecond: 1, now: c.now });
  bucket.tryRemove(3);
  expect(bucket.tryRemove(2)).toBe(false);
  expect(bucket.available()).toBe(1);
  c.advance(1000);
  expect(bucket.tryRemove(2)).toBe(true);
});
`,
      hints: [
        { ru: 'Храните число токенов и время последнего пересчёта; перед каждой операцией добавляйте `(now - last) / 1000 * refillPerSecond`, ограничивая сверху `capacity`.', en: 'Store the token count and the time of the last update; before each operation add `(now - last) / 1000 * refillPerSecond`, capped at `capacity`.' },
      ],
    },
  ],
};
