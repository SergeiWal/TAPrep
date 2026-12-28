import type { SectionDef } from '../../../types';

export const asynchrony: SectionDef = {
  id: 'asynchrony',
  title: { ru: 'Асинхронность', en: 'Asynchrony' },
  summary: {
    ru: 'Event loop, задачи и микрозадачи, промисы и комбинаторы, async/await, обработка ошибок и отмена через AbortController.',
    en: 'The event loop, tasks and microtasks, promises and combinators, async/await, error handling and cancellation with AbortController.',
  },
  articles: [
    {
      id: 'event-loop',
      title: { ru: 'Event loop, задачи и микрозадачи', en: 'The event loop, tasks and microtasks' },
      summary: {
        ru: 'Один поток и выполнение до конца, очереди задач и микрозадач, порядок вывода, точность таймеров, отзывчивость страницы.',
        en: 'One thread and run-to-completion, task and microtask queues, output order, timer precision, keeping the page responsive.',
      },
      sources: [
        { title: 'MDN — The event loop', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Event_loop' },
        { title: 'MDN — Using microtasks', url: 'https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide' },
        { title: 'javascript.info — Event loop: microtasks and macrotasks', url: 'https://javascript.info/event-loop' },
        { title: 'HTML Standard — Event loops', url: 'https://html.spec.whatwg.org/multipage/webappapis.html#event-loops' },
      ],
      quiz: [
        {
          id: 'basic-order',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nconsole.log(\'A\');\nsetTimeout(() => console.log(\'B\'), 0);\nPromise.resolve().then(() => console.log(\'C\'));\nconsole.log(\'D\');\n```',
            en: 'What does the code print?\n\n```js\nconsole.log(\'A\');\nsetTimeout(() => console.log(\'B\'), 0);\nPromise.resolve().then(() => console.log(\'C\'));\nconsole.log(\'D\');\n```',
          },
          options: [
            { id: 'a', text: '`A B C D`' },
            { id: 'b', text: '`A D C B`' },
            { id: 'c', text: '`A D B C`' },
            { id: 'd', text: '`A C D B`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Сначала весь синхронный код (`A`, `D`), затем очередь микрозадач (`C`), и только потом следующая задача — колбэк таймера (`B`), даже с задержкой 0.',
            en: 'All synchronous code runs first (`A`, `D`), then the microtask queue (`C`), and only then the next task — the timer callback (`B`), even with a 0 delay.',
          },
          difficulty: 1,
        },
        {
          id: 'executor-sync',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nconsole.log(1);\nnew Promise((resolve) => {\n  console.log(2);\n  resolve();\n  console.log(3);\n}).then(() => console.log(4));\nconsole.log(5);\n```',
            en: 'What does the code print?\n\n```js\nconsole.log(1);\nnew Promise((resolve) => {\n  console.log(2);\n  resolve();\n  console.log(3);\n}).then(() => console.log(4));\nconsole.log(5);\n```',
          },
          options: [
            { id: 'a', text: '`1 2 3 5 4`' },
            { id: 'b', text: '`1 2 4 3 5`' },
            { id: 'c', text: '`1 5 2 3 4`' },
            { id: 'd', text: '`1 2 5 3 4`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Исполнитель промиса выполняется синхронно, и `resolve()` не прерывает его, поэтому `2` и `3` идут сразу. Реакция `then` — микрозадача, она выполнится после синхронного `5`.',
            en: 'The promise executor runs synchronously and `resolve()` does not stop it, so `2` and `3` come right away. The `then` reaction is a microtask and runs after the synchronous `5`.',
          },
          difficulty: 1,
        },
        {
          id: 'microtask-chain',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nsetTimeout(() => console.log(\'t1\'));\nPromise.resolve().then(() => {\n  console.log(\'p1\');\n  setTimeout(() => console.log(\'t2\'));\n  queueMicrotask(() => console.log(\'m\'));\n}).then(() => console.log(\'p2\'));\n```',
            en: 'What does the code print?\n\n```js\nsetTimeout(() => console.log(\'t1\'));\nPromise.resolve().then(() => {\n  console.log(\'p1\');\n  setTimeout(() => console.log(\'t2\'));\n  queueMicrotask(() => console.log(\'m\'));\n}).then(() => console.log(\'p2\'));\n```',
          },
          options: [
            { id: 'a', text: '`p1 m p2 t1 t2`' },
            { id: 'b', text: '`p1 p2 m t1 t2`' },
            { id: 'c', text: '`p1 t1 m p2 t2`' },
            { id: 'd', text: '`t1 p1 m p2 t2`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Внутри `p1` микрозадача `m` ставится в очередь раньше, чем завершение колбэка поставит реакцию `p2`. Все микрозадачи выполняются до следующей задачи, затем таймеры в порядке постановки: `t1`, `t2`.',
            en: 'Inside `p1` the `m` microtask is queued before the callback returns and queues the `p2` reaction. All microtasks run before the next task, then the timers in the order they were queued: `t1`, `t2`.',
          },
          difficulty: 3,
        },
        {
          id: 'async-order',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nasync function f() {\n  console.log(\'f1\');\n  await null;\n  console.log(\'f2\');\n}\nconsole.log(\'start\');\nf();\nconsole.log(\'end\');\n```',
            en: 'What does the code print?\n\n```js\nasync function f() {\n  console.log(\'f1\');\n  await null;\n  console.log(\'f2\');\n}\nconsole.log(\'start\');\nf();\nconsole.log(\'end\');\n```',
          },
          options: [
            { id: 'a', text: '`start f1 f2 end`' },
            { id: 'b', text: '`start f1 end f2`' },
            { id: 'c', text: '`start end f1 f2`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Код асинхронной функции до первого `await` выполняется синхронно в момент вызова. Продолжение после `await` — микрозадача, поэтому `f2` выводится после синхронного `end`.',
            en: 'An async function runs synchronously up to the first `await` during the call. The continuation after `await` is a microtask, so `f2` prints after the synchronous `end`.',
          },
          difficulty: 2,
        },
        {
          id: 'blocking',
          kind: 'multiple',
          prompt: {
            ru: 'Что заблокирует отрисовку страницы?',
            en: 'What blocks page rendering?',
          },
          options: [
            { id: 'a', text: { ru: 'Синхронный цикл на 2 секунды', en: 'A synchronous loop running for 2 seconds' } },
            { id: 'b', text: { ru: 'Микрозадача, которая всегда планирует следующую микрозадачу', en: 'A microtask that always schedules another microtask' } },
            { id: 'c', text: { ru: '`setTimeout`, который планирует следующий `setTimeout`', en: 'A `setTimeout` that schedules another `setTimeout`' } },
            { id: 'd', text: { ru: 'Ожидание `fetch` через `await`', en: 'Awaiting a `fetch`' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Отрисовка возможна только между задачами, когда стек и очередь микрозадач пусты. Синхронный цикл и бесконечная цепочка микрозадач туда не пускают. Цепочка таймеров уступает управление между задачами, а `await fetch` вообще не занимает поток.',
            en: 'Rendering can happen only between tasks, once the stack and the microtask queue are empty. A synchronous loop and an endless microtask chain never get there. A timer chain yields between tasks, and `await fetch` does not occupy the thread at all.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'process-in-chunks',
          title: { ru: 'Обработка порциями', en: 'Processing in chunks' },
          description: {
            ru: 'Напишите `processInChunks(items, size, fn)`, которая вызывает `fn(item)` для всех элементов порциями по `size`. **Перед каждой порцией**, включая первую, уступайте управление циклу событий через задачу (`setTimeout(…, 0)`), чтобы между порциями успевали выполняться таймеры и события. Функция возвращает промис, который выполняется числом обработанных элементов.',
            en: 'Write `processInChunks(items, size, fn)` that calls `fn(item)` for every item in chunks of `size`. **Before every chunk**, the first one included, yield to the event loop with a task (`setTimeout(…, 0)`) so timers and events can run between chunks. The function returns a promise that fulfills with the number of processed items.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'async function processInChunks(items, size, fn) {\n  for (const item of items) fn(item);\n  return items.length;\n}\n',
          solution: `async function processInChunks(items, size, fn) {
  let processed = 0;
  for (let start = 0; start < items.length; start += size) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    for (const item of items.slice(start, start + size)) {
      fn(item);
      processed++;
    }
  }
  return processed;
}
`,
          tests: `
test('processes every item and reports the count', async () => {
  const seen = [];
  const count = await processInChunks([1, 2, 3, 4, 5], 2, (x) => seen.push(x));
  expect(seen).toEqual([1, 2, 3, 4, 5]);
  expect(count).toBe(5);
});

test('lets a timer run between chunks', async () => {
  const order = [];
  const done = processInChunks([1, 2, 3, 4], 2, (x) => order.push(x));
  setTimeout(() => order.push('timer'), 0);
  await done;
  expect(order).toEqual([1, 2, 'timer', 3, 4]);
});

test('does not process synchronously', () => {
  const seen = [];
  processInChunks([1], 1, (x) => seen.push(x));
  expect(seen).toEqual([]);
});
`,
          hints: [
            {
              ru: '`await null` уступает только микрозадачам — таймер так не успеет. Нужна задача: `await new Promise((r) => setTimeout(r, 0))`.',
              en: '`await null` yields only to microtasks — a timer will not get in. You need a task: `await new Promise((r) => setTimeout(r, 0))`.',
            },
          ],
        },
      ],
    },
    {
      id: 'promises',
      title: { ru: 'Промисы', en: 'Promises' },
      summary: {
        ru: 'Состояния, исполнитель, цепочки then, catch и finally, thenable, необработанные отклонения, промисификация.',
        en: 'States, the executor, then chains, catch and finally, thenables, unhandled rejections, promisification.',
      },
      sources: [
        { title: 'MDN — Using promises', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises' },
        { title: 'MDN — Promise', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise' },
        { title: 'javascript.info — Promises chaining', url: 'https://javascript.info/promise-chaining' },
      ],
      quiz: [
        {
          id: 'resolve-once',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nnew Promise((resolve, reject) => {\n  resolve(1);\n  reject(new Error(\'x\'));\n  resolve(2);\n}).then(console.log, () => console.log(\'error\'));\n```',
            en: 'What does the code print?\n\n```js\nnew Promise((resolve, reject) => {\n  resolve(1);\n  reject(new Error(\'x\'));\n  resolve(2);\n}).then(console.log, () => console.log(\'error\'));\n```',
          },
          options: [
            { id: 'a', text: '`1`' },
            { id: 'b', text: '`2`' },
            { id: 'c', text: '`error`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Действует только первый вызов `resolve` или `reject`; дальше промис уже завершён, и остальные вызовы игнорируются.',
            en: 'Only the first call to `resolve` or `reject` takes effect; after that the promise is settled and the other calls are ignored.',
          },
          difficulty: 1,
        },
        {
          id: 'catch-recovers',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nPromise.reject(new Error(\'boom\'))\n  .catch(() => 42)\n  .then((v) => console.log(\'then\', v))\n  .catch(() => console.log(\'catch\'));\n```',
            en: 'What does the code print?\n\n```js\nPromise.reject(new Error(\'boom\'))\n  .catch(() => 42)\n  .then((v) => console.log(\'then\', v))\n  .catch(() => console.log(\'catch\'));\n```',
          },
          options: [
            { id: 'a', text: '`then 42`' },
            { id: 'b', text: '`catch`' },
            { id: 'c', text: '`then undefined`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`catch`, вернувший значение, восстанавливает цепочку: следующий промис выполнен со значением 42. Второй `catch` не срабатывает, потому что ошибок больше нет.',
            en: 'A `catch` that returns a value recovers the chain: the next promise is fulfilled with 42. The second `catch` does not run because there are no more errors.',
          },
          difficulty: 1,
        },
        {
          id: 'then-two-args',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nPromise.resolve(1)\n  .then(\n    () => { throw new Error(\'in f\'); },\n    () => console.log(\'g\'),\n  )\n  .catch((e) => console.log(\'catch\', e.message));\n```',
            en: 'What does the code print?\n\n```js\nPromise.resolve(1)\n  .then(\n    () => { throw new Error(\'in f\'); },\n    () => console.log(\'g\'),\n  )\n  .catch((e) => console.log(\'catch\', e.message));\n```',
          },
          options: [
            { id: 'a', text: '`g`' },
            { id: 'b', text: '`catch in f`' },
            { id: 'c', text: '`g` `catch in f`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Второй аргумент `then` обрабатывает только отклонение исходного промиса, а не ошибку, брошенную в первом обработчике. Её ловит следующий `catch`.',
            en: 'The second argument of `then` handles only a rejection of the original promise, not an error thrown in the first handler. The following `catch` handles it.',
          },
          difficulty: 2,
        },
        {
          id: 'finally-passes',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nPromise.resolve(\'value\')\n  .finally(() => \'from finally\')\n  .then((v) => console.log(v));\n```',
            en: 'What does the code print?\n\n```js\nPromise.resolve(\'value\')\n  .finally(() => \'from finally\')\n  .then((v) => console.log(v));\n```',
          },
          options: [
            { id: 'a', text: '`value`' },
            { id: 'b', text: '`from finally`' },
            { id: 'c', text: '`undefined`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`finally` пропускает исходное значение дальше; то, что вернул его колбэк, игнорируется. Исключение — если колбэк бросил ошибку или вернул отклонённый промис.',
            en: '`finally` passes the original value through; whatever its callback returns is ignored. The exception is a callback that throws or returns a rejected promise.',
          },
          difficulty: 2,
        },
        {
          id: 'forgot-return',
          kind: 'multiple',
          prompt: {
            ru: 'Что не так с кодом?\n\n```js\nsaveUser(user)\n  .then(() => {\n    sendEmail(user); // возвращает промис\n  })\n  .then(() => console.log(\'done\'));\n```',
            en: 'What is wrong with the code?\n\n```js\nsaveUser(user)\n  .then(() => {\n    sendEmail(user); // returns a promise\n  })\n  .then(() => console.log(\'done\'));\n```',
          },
          options: [
            { id: 'a', text: { ru: '`done` выведется, не дожидаясь отправки письма', en: '`done` is printed without waiting for the email' } },
            { id: 'b', text: { ru: 'Ошибка `sendEmail` не попадёт в цепочку и останется необработанной', en: 'An error from `sendEmail` does not reach the chain and stays unhandled' } },
            { id: 'c', text: { ru: '`saveUser` выполнится дважды', en: '`saveUser` runs twice' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Колбэк не возвращает промис `sendEmail`, поэтому цепочка сразу идёт дальше со значением `undefined`, а отклонение этого промиса ни к чему не привязано. `saveUser` вызывается один раз.',
            en: 'The callback does not return the `sendEmail` promise, so the chain moves on at once with `undefined`, and that promise\'s rejection is attached to nothing. `saveUser` is called once.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'promisify',
          title: { ru: 'Промисификация', en: 'Promisify' },
          description: {
            ru: 'Напишите `promisify(fn)` для функций в стиле Node.js, последний аргумент которых — колбэк `(err, result)`. Возвращённая функция принимает те же аргументы без колбэка и возвращает промис: выполненный с `result` или отклонённый с `err`. `this` вызова должен передаваться в `fn`.',
            en: 'Write `promisify(fn)` for Node.js-style functions whose last argument is an `(err, result)` callback. The returned function takes the same arguments without the callback and returns a promise fulfilled with `result` or rejected with `err`. The call\'s `this` must be passed to `fn`.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function promisify(fn) {\n  return (...args) => Promise.resolve(fn(...args));\n}\n',
          solution: `function promisify(fn) {
  return function (...args) {
    return new Promise((resolve, reject) => {
      fn.call(this, ...args, (err, result) => (err ? reject(err) : resolve(result)));
    });
  };
}
`,
          tests: `
function divide(a, b, callback) {
  if (b === 0) callback(new Error('division by zero'));
  else callback(null, a / b);
}

test('resolves with the result', async () => {
  await expect(promisify(divide)(10, 2)).resolves.toBe(5);
});

test('rejects with the error', async () => {
  await expect(promisify(divide)(1, 0)).rejects.toThrow('division by zero');
});

test('keeps this', async () => {
  const db = {
    prefix: 'user:',
    get(id, callback) { callback(null, this.prefix + id); },
  };
  db.getAsync = promisify(db.get);
  await expect(db.getAsync(7)).resolves.toBe('user:7');
});
`,
          hints: [
            {
              ru: 'Верните обычную `function`, внутри создайте `new Promise` и вызовите `fn.call(this, ...args, callback)`.',
              en: 'Return a regular `function`, create a `new Promise` inside and call `fn.call(this, ...args, callback)`.',
            },
          ],
        },
      ],
    },
    {
      id: 'promise-combinators',
      title: { ru: 'Комбинаторы промисов', en: 'Promise combinators' },
      summary: {
        ru: 'Promise.all, allSettled, race и any: когда выполняются и отклоняются, пустой вход, таймауты, последовательно и параллельно.',
        en: 'Promise.all, allSettled, race and any: when they fulfill and reject, empty input, timeouts, sequential vs parallel.',
      },
      sources: [
        { title: 'MDN — Promise.all', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all' },
        { title: 'MDN — Promise.any', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/any' },
        { title: 'javascript.info — Promise API', url: 'https://javascript.info/promise-api' },
      ],
      quiz: [
        {
          id: 'all-order',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nconst wait = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));\nPromise.all([wait(30, \'a\'), wait(10, \'b\'), \'c\']).then(console.log);\n```',
            en: 'What does the code print?\n\n```js\nconst wait = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));\nPromise.all([wait(30, \'a\'), wait(10, \'b\'), \'c\']).then(console.log);\n```',
          },
          options: [
            { id: 'a', text: "`['a', 'b', 'c']`" },
            { id: 'b', text: "`['c', 'b', 'a']`" },
            { id: 'c', text: "`['b', 'a', 'c']`" },
            { id: 'd', text: { ru: 'Ошибку: `\'c\'` не промис', en: 'An error: `\'c\'` is not a promise' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`Promise.all` складывает результаты в порядке входа, а не завершения. Обычное значение считается уже выполненным промисом.',
            en: '`Promise.all` keeps results in input order, not completion order. A plain value is treated as an already fulfilled promise.',
          },
          difficulty: 1,
        },
        {
          id: 'empty-inputs',
          kind: 'multiple',
          prompt: {
            ru: 'Что верно для пустого массива на входе?',
            en: 'What is true for an empty input array?',
          },
          options: [
            { id: 'a', text: { ru: '`Promise.all([])` выполняется с `[]`', en: '`Promise.all([])` fulfills with `[]`' } },
            { id: 'b', text: { ru: '`Promise.race([])` навсегда остаётся в ожидании', en: '`Promise.race([])` stays pending forever' } },
            { id: 'c', text: { ru: '`Promise.any([])` отклоняется с `AggregateError`', en: '`Promise.any([])` rejects with an `AggregateError`' } },
            { id: 'd', text: { ru: '`Promise.allSettled([])` отклоняется', en: '`Promise.allSettled([])` rejects' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Для `all` и `allSettled` «все завершились» верно сразу, поэтому они выполняются с `[]`. У `race` нет участников, и он никогда не завершится. `any` не может получить ни одного успеха и отклоняется с `AggregateError`.',
            en: 'For `all` and `allSettled` "all settled" holds immediately, so they fulfill with `[]`. `race` has no contenders and never settles. `any` cannot get a single success and rejects with an `AggregateError`.',
          },
          difficulty: 2,
        },
        {
          id: 'all-no-cancel',
          kind: 'single',
          prompt: {
            ru: 'Один из трёх запросов в `Promise.all` отклонился через 10 мс, два других идут 1 секунду. Что происходит с ними?',
            en: 'One of three requests in `Promise.all` rejects after 10 ms, the other two take 1 second. What happens to them?',
          },
          options: [
            { id: 'a', text: { ru: 'Они продолжают выполняться, их результаты игнорируются', en: 'They keep running and their results are ignored' } },
            { id: 'b', text: { ru: 'Они автоматически отменяются', en: 'They are cancelled automatically' } },
            { id: 'c', text: { ru: '`Promise.all` ждёт их и только потом отклоняется', en: '`Promise.all` waits for them and only then rejects' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`Promise.all` отклоняется сразу при первой ошибке, но промисы не умеют отменять работу. Остальные запросы доработают; чтобы их остановить, нужен `AbortSignal`.',
            en: '`Promise.all` rejects right at the first error, but promises cannot cancel work. The other requests run to completion; stopping them needs an `AbortSignal`.',
          },
          difficulty: 1,
        },
        {
          id: 'race-vs-any',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nconst fail = new Promise((_, rej) => setTimeout(() => rej(new Error(\'fast fail\')), 10));\nconst ok = new Promise((res) => setTimeout(() => res(\'slow ok\'), 30));\nPromise.race([fail, ok]).then(console.log, (e) => console.log(e.message));\nPromise.any([fail, ok]).then(console.log, (e) => console.log(e.message));\n```',
            en: 'What does the code print?\n\n```js\nconst fail = new Promise((_, rej) => setTimeout(() => rej(new Error(\'fast fail\')), 10));\nconst ok = new Promise((res) => setTimeout(() => res(\'slow ok\'), 30));\nPromise.race([fail, ok]).then(console.log, (e) => console.log(e.message));\nPromise.any([fail, ok]).then(console.log, (e) => console.log(e.message));\n```',
          },
          options: [
            { id: 'a', text: '`fast fail` `slow ok`' },
            { id: 'b', text: '`slow ok` `slow ok`' },
            { id: 'c', text: '`fast fail` `fast fail`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`race` завершается так же, как первый завершившийся промис, — здесь это отклонение через 10 мс. `any` пропускает отклонения и ждёт первый успех — `slow ok`.',
            en: '`race` settles like the first promise to settle — here a rejection after 10 ms. `any` skips rejections and waits for the first success — `slow ok`.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'promise-all-settled',
          title: { ru: 'Свой Promise.allSettled', en: 'Your own Promise.allSettled' },
          description: {
            ru: 'Напишите `promiseAllSettled(iterable)` без `Promise.allSettled` и `Promise.all`. Результат — промис, который всегда выполняется массивом объектов `{ status: \'fulfilled\', value }` или `{ status: \'rejected\', reason }` в порядке входа. Обычные значения на входе считаются выполненными промисами; пустой вход даёт `[]`.',
            en: 'Write `promiseAllSettled(iterable)` without `Promise.allSettled` or `Promise.all`. The result is a promise that always fulfills with an array of `{ status: \'fulfilled\', value }` or `{ status: \'rejected\', reason }` objects in input order. Plain values in the input count as fulfilled promises; empty input gives `[]`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter:
            "function promiseAllSettled(iterable) {\n  return Promise.all(\n    Array.from(iterable, (item) => Promise.resolve(item).then((value) => ({ status: 'fulfilled', value }))),\n  );\n}\n",
          solution: `function promiseAllSettled(iterable) {
  return new Promise((resolve) => {
    const items = Array.from(iterable);
    const results = new Array(items.length);
    let remaining = items.length;
    if (remaining === 0) return resolve(results);
    items.forEach((item, index) => {
      Promise.resolve(item).then(
        (value) => { results[index] = { status: 'fulfilled', value }; },
        (reason) => { results[index] = { status: 'rejected', reason }; },
      ).then(() => {
        if (--remaining === 0) resolve(results);
      });
    });
  });
}
`,
          tests: `
const wait = (ms, value, fail = false) =>
  new Promise((resolve, reject) => setTimeout(() => (fail ? reject(value) : resolve(value)), ms));

test('does not use the built-in combinators', () => {
  expect(/Promise\\.(allSettled|all)\\b/.test(source)).toBe(false);
});

test('reports every outcome in input order', async () => {
  const error = new Error('no');
  const result = await promiseAllSettled([wait(20, 'a'), wait(5, error, true), 'plain']);
  expect(result).toEqual([
    { status: 'fulfilled', value: 'a' },
    { status: 'rejected', reason: error },
    { status: 'fulfilled', value: 'plain' },
  ]);
});

test('never rejects', async () => {
  const result = await promiseAllSettled([Promise.reject(1), Promise.reject(2)]);
  expect(result.map((r) => r.status)).toEqual(['rejected', 'rejected']);
});

test('accepts any iterable and empty input', async () => {
  expect(await promiseAllSettled(new Set([1]))).toEqual([{ status: 'fulfilled', value: 1 }]);
  expect(await promiseAllSettled([])).toEqual([]);
});
`,
          hints: [
            {
              ru: 'Оберните каждый элемент в `Promise.resolve`, записывайте результат по индексу и считайте завершения.',
              en: 'Wrap every item with `Promise.resolve`, store the result by index and count completions.',
            },
          ],
        },
        {
          id: 'promise-any',
          title: { ru: 'Свой Promise.any', en: 'Your own Promise.any' },
          description: {
            ru: 'Напишите `promiseAny(iterable)` без `Promise.any`. Промис выполняется значением первого выполненного входа. Если отклонились все (или вход пуст), он отклоняется с `AggregateError`, у которого `errors` — причины в порядке входа.',
            en: 'Write `promiseAny(iterable)` without `Promise.any`. The promise fulfills with the value of the first input to fulfill. If all inputs reject (or the input is empty), it rejects with an `AggregateError` whose `errors` are the reasons in input order.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function promiseAny(iterable) {\n  return Promise.race(iterable);\n}\n',
          solution: `function promiseAny(iterable) {
  return new Promise((resolve, reject) => {
    const items = Array.from(iterable);
    const errors = new Array(items.length);
    let remaining = items.length;
    if (remaining === 0) return reject(new AggregateError([], 'All promises were rejected'));
    items.forEach((item, index) => {
      Promise.resolve(item).then(resolve, (reason) => {
        errors[index] = reason;
        if (--remaining === 0) reject(new AggregateError(errors, 'All promises were rejected'));
      });
    });
  });
}
`,
          tests: `
const wait = (ms, value, fail = false) =>
  new Promise((resolve, reject) => setTimeout(() => (fail ? reject(value) : resolve(value)), ms));

test('does not use Promise.any', () => {
  expect(/Promise\\.any\\b/.test(source)).toBe(false);
});

test('fulfills with the first success, skipping faster failures', async () => {
  await expect(promiseAny([wait(5, 'e1', true), wait(20, 'slow'), wait(10, 'fast')])).resolves.toBe('fast');
});

test('rejects with AggregateError when all fail', async () => {
  try {
    await promiseAny([wait(15, 'a', true), wait(5, 'b', true)]);
    throw new Error('should have rejected');
  } catch (error) {
    expect(error).toBeInstanceOf(AggregateError);
    expect(error.errors).toEqual(['a', 'b']);
  }
});

test('empty input rejects', async () => {
  await expect(promiseAny([])).rejects.toBeInstanceOf(AggregateError);
});
`,
          hints: [
            {
              ru: 'Передайте `resolve` как обработчик успеха каждому входу, а отклонения складывайте по индексу и считайте.',
              en: 'Pass `resolve` as the success handler for every input, and collect rejections by index while counting them.',
            },
          ],
        },
      ],
    },
    {
      id: 'async-await',
      title: { ru: 'async/await и обработка ошибок', en: 'async/await and error handling' },
      summary: {
        ru: 'Что возвращает async-функция, синхронная часть до await, try/catch, return await, последовательность и параллельность, циклы, top-level await.',
        en: 'What an async function returns, the synchronous part before await, try/catch, return await, sequential vs parallel, loops, top-level await.',
      },
      sources: [
        { title: 'MDN — async function', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function' },
        { title: 'MDN — await', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await' },
        { title: 'javascript.info — Async/await', url: 'https://javascript.info/async-await' },
      ],
      quiz: [
        {
          id: 'async-returns',
          kind: 'single',
          prompt: {
            ru: 'Что выведет `async function f() { return 1; } console.log(f() instanceof Promise)`?',
            en: 'What does `async function f() { return 1; } console.log(f() instanceof Promise)` print?',
          },
          options: [
            { id: 'a', text: '`true`' },
            { id: 'b', text: '`false`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Асинхронная функция всегда возвращает промис; возвращённое значение `1` становится значением выполненного промиса.',
            en: 'An async function always returns a promise; the returned value `1` becomes the value of the fulfilled promise.',
          },
          difficulty: 1,
        },
        {
          id: 'sequential-time',
          kind: 'single',
          prompt: {
            ru: 'Сколько примерно займёт `run()`, если `task()` выполняется 100 мс?\n\n```js\nasync function run() {\n  const a = await task();\n  const b = await task();\n  return [a, b];\n}\n```',
            en: 'Roughly how long does `run()` take if `task()` takes 100 ms?\n\n```js\nasync function run() {\n  const a = await task();\n  const b = await task();\n  return [a, b];\n}\n```',
          },
          options: [
            { id: 'a', text: { ru: '≈100 мс', en: '≈100 ms' } },
            { id: 'b', text: { ru: '≈200 мс', en: '≈200 ms' } },
            { id: 'c', text: { ru: '≈0 мс', en: '≈0 ms' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Второй `task()` вызывается только после завершения первого, поэтому время складывается. Для параллельного выполнения нужен `await Promise.all([task(), task()])` — около 100 мс.',
            en: 'The second `task()` is called only after the first finishes, so the times add up. Running them in parallel needs `await Promise.all([task(), task()])` — about 100 ms.',
          },
          difficulty: 1,
        },
        {
          id: 'foreach-async',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код, если `save` ждёт 10 мс?\n\n```js\nasync function saveAll(items) {\n  items.forEach(async (item) => {\n    await save(item);\n    console.log(\'saved\', item);\n  });\n  console.log(\'all saved\');\n}\nsaveAll([1, 2]);\n```',
            en: 'What does the code print if `save` waits 10 ms?\n\n```js\nasync function saveAll(items) {\n  items.forEach(async (item) => {\n    await save(item);\n    console.log(\'saved\', item);\n  });\n  console.log(\'all saved\');\n}\nsaveAll([1, 2]);\n```',
          },
          options: [
            { id: 'a', text: '`saved 1` `saved 2` `all saved`' },
            { id: 'b', text: '`all saved` `saved 1` `saved 2`' },
            { id: 'c', text: '`all saved`' },
          ],
          correct: ['b'],
          explanation: {
            ru: '`forEach` вызывает асинхронные колбэки и не ждёт возвращённых промисов, поэтому `all saved` печатается сразу, а сохранения завершаются позже. Нужен `for...of` с `await` или `Promise.all`.',
            en: '`forEach` calls the async callbacks and does not wait for the returned promises, so `all saved` prints at once and the saves finish later. Use `for...of` with `await` or `Promise.all`.',
          },
          difficulty: 2,
        },
        {
          id: 'return-await-try',
          kind: 'single',
          prompt: {
            ru: 'Что вернёт `f()`, если `load()` возвращает отклонённый промис?\n\n```js\nasync function f() {\n  try {\n    return load();\n  } catch {\n    return \'fallback\';\n  }\n}\n```',
            en: 'What does `f()` return if `load()` returns a rejected promise?\n\n```js\nasync function f() {\n  try {\n    return load();\n  } catch {\n    return \'fallback\';\n  }\n}\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Промис, выполненный с `\'fallback\'`', en: 'A promise fulfilled with `\'fallback\'`' } },
            { id: 'b', text: { ru: 'Отклонённый промис: `catch` не срабатывает', en: 'A rejected promise: the `catch` does not run' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Без `await` промис возвращается из `try` до того, как он отклонится, и ошибка проходит мимо `catch`. С `return await load()` отклонение произошло бы внутри `try` и было бы перехвачено.',
            en: 'Without `await` the promise leaves the `try` before it rejects, and the error bypasses the `catch`. With `return await load()` the rejection would happen inside the `try` and be caught.',
          },
          difficulty: 3,
        },
        {
          id: 'async-mistakes',
          kind: 'multiple',
          prompt: {
            ru: 'Какие утверждения верны?',
            en: 'Which statements are true?',
          },
          options: [
            { id: 'a', text: { ru: '`async` переносит вычисления в отдельный поток', en: '`async` moves computation to another thread' } },
            { id: 'b', text: { ru: '`if (isAllowed())` с асинхронной `isAllowed` всегда истинно', en: '`if (isAllowed())` with an async `isAllowed` is always truthy' } },
            { id: 'c', text: { ru: '`await` на обычном значении тоже уступает управление микрозадачам', en: '`await` on a plain value also yields to the microtask queue' } },
            { id: 'd', text: { ru: '`await` можно писать на верхнем уровне ES-модуля', en: '`await` can be used at the top level of an ES module' } },
          ],
          correct: ['b', 'c', 'd'],
          explanation: {
            ru: 'Асинхронная функция возвращает промис — объект, а он всегда истинен. `await` оборачивает любое значение в промис и продолжает выполнение микрозадачей. В модулях разрешён top-level await. А вот потока `async` не добавляет: тяжёлые вычисления блокируют основной поток.',
            en: 'An async function returns a promise — an object, which is always truthy. `await` wraps any value in a promise and resumes in a microtask. Modules allow top-level await. But `async` adds no thread: heavy computation still blocks the main thread.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'retry',
          title: { ru: 'Повтор с экспоненциальной задержкой', en: 'Retry with exponential backoff' },
          description: {
            ru: 'Напишите `retry(fn, { retries = 3, delay = 100, factor = 2 } = {})`. Функция вызывает асинхронную `fn(attempt)` (номер попытки с 0) и возвращает её результат при первом успехе. После неудачи ждёт `delay * factor ** attempt` мс и пробует снова, всего не больше `retries + 1` вызовов. Если все попытки упали, промис отклоняется последней ошибкой.',
            en: 'Write `retry(fn, { retries = 3, delay = 100, factor = 2 } = {})`. It calls the async `fn(attempt)` (attempt numbers start at 0) and returns its result on the first success. After a failure it waits `delay * factor ** attempt` ms and tries again, with at most `retries + 1` calls in total. If every attempt fails, the promise rejects with the last error.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'async function retry(fn, { retries = 3, delay = 100, factor = 2 } = {}) {\n  return fn(0);\n}\n',
          solution: `async function retry(fn, { retries = 3, delay = 100, factor = 2 } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn(attempt);
    } catch (error) {
      lastError = error;
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, delay * factor ** attempt));
      }
    }
  }
  throw lastError;
}
`,
          tests: `
test('returns the first success', async () => {
  const fnMock = fn(async (attempt) => {
    if (attempt < 2) throw new Error('fail ' + attempt);
    return 'ok';
  });
  await expect(retry(fnMock, { retries: 3, delay: 1 })).resolves.toBe('ok');
  expect(fnMock).toHaveBeenCalledTimes(3);
});

test('rejects with the last error after all attempts', async () => {
  const fnMock = fn(async (attempt) => { throw new Error('fail ' + attempt); });
  await expect(retry(fnMock, { retries: 2, delay: 1 })).rejects.toThrow('fail 2');
  expect(fnMock).toHaveBeenCalledTimes(3);
});

test('waits longer after each failure', async () => {
  const times = [];
  const failing = async () => {
    times.push(Date.now());
    throw new Error('x');
  };
  await retry(failing, { retries: 2, delay: 20, factor: 3 }).catch(() => {});
  const first = times[1] - times[0];
  const second = times[2] - times[1];
  expect(first).toBeGreaterThanOrEqual(15);
  expect(second).toBeGreaterThanOrEqual(50);
});

test('does not wait after the last attempt', async () => {
  const start = Date.now();
  await retry(async () => { throw new Error('x'); }, { retries: 0, delay: 300 }).catch(() => {});
  expect(Date.now() - start).toBeLessThan(150);
});
`,
          hints: [
            {
              ru: 'Цикл по попыткам с `try { return await fn(attempt) } catch`; ждите через `await new Promise((r) => setTimeout(r, ms))` только если впереди ещё попытка.',
              en: 'Loop over attempts with `try { return await fn(attempt) } catch`; wait via `await new Promise((r) => setTimeout(r, ms))` only if another attempt follows.',
            },
          ],
        },
      ],
    },
    {
      id: 'cancellation',
      title: { ru: 'Отмена: AbortController и таймауты', en: 'Cancellation: AbortController and timeouts' },
      summary: {
        ru: 'Почему промис нельзя отменить, AbortController и AbortSignal, отменяемые функции, таймауты через race и через сигналы, устаревшие ответы.',
        en: 'Why a promise cannot be cancelled, AbortController and AbortSignal, abortable functions, timeouts with race vs signals, stale responses.',
      },
      sources: [
        { title: 'MDN — AbortController', url: 'https://developer.mozilla.org/en-US/docs/Web/API/AbortController' },
        { title: 'MDN — AbortSignal', url: 'https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal' },
        { title: 'javascript.info — Fetch: Abort', url: 'https://javascript.info/fetch-abort' },
      ],
      quiz: [
        {
          id: 'race-timeout-work',
          kind: 'single',
          prompt: {
            ru: 'После `await Promise.race([fetch(url), timeout(1000)])` сработал таймаут. Что с запросом?',
            en: 'After `await Promise.race([fetch(url), timeout(1000)])` the timeout fired. What happens to the request?',
          },
          options: [
            { id: 'a', text: { ru: 'Он продолжает выполняться, просто его результат никто не ждёт', en: 'It keeps running; nobody waits for its result' } },
            { id: 'b', text: { ru: 'Он отменяется', en: 'It is cancelled' } },
            { id: 'c', text: { ru: 'Он перезапускается', en: 'It is restarted' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`race` лишь перестаёт ждать проигравшего. Чтобы действительно прервать запрос, передайте в `fetch` сигнал, например `AbortSignal.timeout(1000)`.',
            en: '`race` only stops waiting for the loser. To actually abort the request, pass a signal to `fetch`, for example `AbortSignal.timeout(1000)`.',
          },
          difficulty: 1,
        },
        {
          id: 'already-aborted',
          kind: 'single',
          prompt: {
            ru: 'Что должна сделать отменяемая функция, если получила уже отменённый сигнал?',
            en: 'What should an abortable function do when it receives an already aborted signal?',
          },
          options: [
            { id: 'a', text: { ru: 'Сразу отклонить промис с `signal.reason`', en: 'Reject immediately with `signal.reason`' } },
            { id: 'b', text: { ru: 'Подписаться на `abort` и ждать события', en: 'Subscribe to `abort` and wait for the event' } },
            { id: 'c', text: { ru: 'Выполнить работу и проигнорировать сигнал', en: 'Do the work and ignore the signal' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Событие `abort` срабатывает один раз, в момент отмены. Если сигнал уже отменён, события больше не будет, поэтому нужно проверить `signal.aborted` заранее и сразу отклонить промис.',
            en: 'The `abort` event fires once, at the moment of aborting. If the signal is already aborted the event will never come again, so check `signal.aborted` up front and reject at once.',
          },
          difficulty: 2,
        },
        {
          id: 'signal-api',
          kind: 'multiple',
          prompt: { ru: 'Что верно про `AbortSignal`?', en: 'What is true about `AbortSignal`?' },
          options: [
            { id: 'a', text: { ru: '`AbortSignal.timeout(ms)` отменяется сам через `ms` с `TimeoutError`', en: '`AbortSignal.timeout(ms)` aborts itself after `ms` with a `TimeoutError`' } },
            { id: 'b', text: { ru: '`AbortSignal.any([a, b])` отменяется, когда отменится любой из сигналов', en: '`AbortSignal.any([a, b])` aborts when any of the signals aborts' } },
            { id: 'c', text: { ru: 'Отменить можно только через `signal.abort()`', en: 'Aborting is done with `signal.abort()`' } },
            { id: 'd', text: { ru: 'Повторный `controller.abort()` меняет `reason`', en: 'A second `controller.abort()` changes `reason`' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: '`timeout` и `any` — статические фабрики сигналов. У самого сигнала нет метода `abort`: отменяет контроллер. Повторный `abort()` ничего не делает, причина остаётся первой.',
            en: '`timeout` and `any` are static signal factories. A signal has no `abort` method: the controller aborts. A second `abort()` does nothing, and the reason stays the first one.',
          },
          difficulty: 2,
        },
        {
          id: 'stale-response',
          kind: 'single',
          prompt: {
            ru: 'Пользователь быстро вводит «re», затем «react». Ответ на «re» пришёл позже ответа на «react» и перезаписал результаты. Как правильно исправить?',
            en: 'A user types "re" and then "react" quickly. The response for "re" arrived after the one for "react" and overwrote the results. What is the right fix?',
          },
          options: [
            { id: 'a', text: { ru: 'Перед новым запросом отменять предыдущий через его `AbortController`', en: 'Abort the previous request with its `AbortController` before starting a new one' } },
            { id: 'b', text: { ru: 'Увеличить таймаут запроса', en: 'Increase the request timeout' } },
            { id: 'c', text: { ru: 'Обернуть запросы в `Promise.all`', en: 'Wrap the requests in `Promise.all`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Отмена предыдущего запроса гарантирует, что его ответ не будет обработан (его промис отклонится с `AbortError`), и заодно экономит сеть. Таймаут и `Promise.all` порядок ответов не контролируют.',
            en: 'Aborting the previous request guarantees its response is not handled (its promise rejects with an `AbortError`) and also saves bandwidth. A timeout and `Promise.all` do not control response order.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'with-timeout',
          title: { ru: 'Таймаут, который отменяет работу', en: 'A timeout that cancels the work' },
          description: {
            ru: 'Напишите `withTimeout(task, ms, signal)`. `task(innerSignal)` — функция, возвращающая промис и учитывающая сигнал. `withTimeout` создаёт свой `AbortController` и передаёт его сигнал в `task`. Через `ms` мс внутренний сигнал отменяется с причиной — ошибкой с `name === \'TimeoutError\'`. Если внешний `signal` отменён, внутренний отменяется с той же причиной; если он уже отменён до вызова — промис сразу отклоняется с `signal.reason`, а `task` не вызывается. Результат повторяет исход `task`. После завершения `task` таймер очищается, и внутренний сигнал больше не отменяется.',
            en: 'Write `withTimeout(task, ms, signal)`. `task(innerSignal)` returns a promise and honours the signal. `withTimeout` creates its own `AbortController` and passes its signal to `task`. After `ms` ms the inner signal aborts with a reason — an error whose `name === \'TimeoutError\'`. If the outer `signal` aborts, the inner one aborts with the same reason; if it is already aborted before the call, the promise rejects at once with `signal.reason` and `task` is not called. The result mirrors the outcome of `task`. Once `task` settles, the timer is cleared and the inner signal no longer aborts.',
          },
          difficulty: 3,
          language: 'javascript',
          starter: `function withTimeout(task, ms, signal) {
  const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), ms));
  return Promise.race([task(new AbortController().signal), timeout]);
}
`,
          solution: `function withTimeout(task, ms, signal) {
  if (signal?.aborted) return Promise.reject(signal.reason);
  const controller = new AbortController();
  const timer = setTimeout(() => {
    const error = new Error('Operation timed out');
    error.name = 'TimeoutError';
    controller.abort(error);
  }, ms);
  const onAbort = () => controller.abort(signal.reason);
  signal?.addEventListener('abort', onAbort, { once: true });
  const cleanup = () => {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  };
  return Promise.resolve()
    .then(() => task(controller.signal))
    .finally(cleanup);
}
`,
          tests: `
const abortable = (ms, value) => (signal) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve(value), ms);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    }, { once: true });
  });

test('resolves when the task finishes in time and clears the timer', async () => {
  let inner;
  const result = await withTimeout((signal) => { inner = signal; return abortable(5, 'ok')(signal); }, 30);
  expect(result).toBe('ok');
  await sleep(50);
  expect(inner.aborted).toBe(false);
});

test('aborts the task on timeout with a TimeoutError', async () => {
  let inner;
  const promise = withTimeout((signal) => { inner = signal; return abortable(200, 'late')(signal); }, 20);
  await expect(promise).rejects.toHaveProperty('name', 'TimeoutError');
  expect(inner.aborted).toBe(true);
});

test('forwards an outer abort', async () => {
  const controller = new AbortController();
  const reason = new Error('user cancelled');
  const promise = withTimeout(abortable(200, 'x'), 500, controller.signal);
  setTimeout(() => controller.abort(reason), 10);
  await expect(promise).rejects.toBe(reason);
});

test('rejects at once for an already aborted signal', async () => {
  const controller = new AbortController();
  controller.abort(new Error('early'));
  const task = fn(abortable(10, 'x'));
  await expect(withTimeout(task, 100, controller.signal)).rejects.toThrow('early');
  expect(task).toHaveBeenCalledTimes(0);
});
`,
          hints: [
            {
              ru: 'Таймер и обработчик внешнего сигнала вызывают `controller.abort(reason)`. Очистку (таймер и `removeEventListener`) делайте в `finally`.',
              en: 'Both the timer and the outer-signal listener call `controller.abort(reason)`. Do the cleanup (timer and `removeEventListener`) in `finally`.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'mixed-order',
      kind: 'single',
      prompt: {
        ru: 'Что выведет код?\n\n```js\nasync function a() {\n  console.log(\'a1\');\n  await b();\n  console.log(\'a2\');\n}\nasync function b() {\n  console.log(\'b\');\n}\nsetTimeout(() => console.log(\'t\'));\na();\nPromise.resolve().then(() => console.log(\'p\'));\nconsole.log(\'s\');\n```',
        en: 'What does the code print?\n\n```js\nasync function a() {\n  console.log(\'a1\');\n  await b();\n  console.log(\'a2\');\n}\nasync function b() {\n  console.log(\'b\');\n}\nsetTimeout(() => console.log(\'t\'));\na();\nPromise.resolve().then(() => console.log(\'p\'));\nconsole.log(\'s\');\n```',
      },
      options: [
        { id: 'a', text: '`a1 b s a2 p t`' },
        { id: 'b', text: '`a1 b a2 s p t`' },
        { id: 'c', text: '`a1 s b a2 p t`' },
        { id: 'd', text: '`s a1 b p a2 t`' },
      ],
      correct: ['a'],
      explanation: {
        ru: '`a1` и `b` выполняются синхронно при вызове `a()`. `b()` возвращает уже выполненный промис, и продолжение `a2` ставится в очередь микрозадач раньше, чем `p`. После синхронного `s` идут микрозадачи `a2`, `p`, и только потом таймер `t`.',
        en: '`a1` and `b` run synchronously during the `a()` call. `b()` returns an already fulfilled promise, and the `a2` continuation is queued as a microtask before `p`. After the synchronous `s` come the microtasks `a2`, `p`, and only then the timer `t`.',
      },
      difficulty: 3,
    },
    {
      id: 'error-handling-choice',
      kind: 'multiple',
      prompt: {
        ru: 'Нужно загрузить 10 независимых виджетов; ошибка одного не должна мешать остальным, и нужно знать, какие упали. Что подходит?',
        en: 'You load 10 independent widgets; one failing must not stop the others, and you need to know which failed. What fits?',
      },
      options: [
        { id: 'a', text: '`await Promise.allSettled(widgets.map(load))`' },
        { id: 'b', text: '`await Promise.all(widgets.map(load))`' },
        { id: 'c', text: '`await Promise.all(widgets.map((w) => load(w).catch((e) => ({ error: e }))))`' },
        { id: 'd', text: '`await Promise.race(widgets.map(load))`' },
      ],
      correct: ['a', 'c'],
      explanation: {
        ru: '`allSettled` собирает все исходы. Тот же эффект даёт `Promise.all`, если каждую ошибку превратить в значение через `catch`. Обычный `all` отклонится при первой ошибке, а `race` вернёт только первый результат.',
        en: '`allSettled` collects every outcome. `Promise.all` does the same if each error is turned into a value with `catch`. A plain `all` rejects at the first error, and `race` returns only the first result.',
      },
      difficulty: 2,
    },
    {
      id: 'unhandled',
      kind: 'single',
      prompt: {
        ru: 'Какой фрагмент оставит необработанное отклонение, если обе операции падают?',
        en: 'Which snippet leaves an unhandled rejection when both operations fail?',
      },
      options: [
        { id: 'a', text: '`const a = loadA(); const b = loadB(); try { await a; await b; } catch {}`' },
        { id: 'b', text: '`try { await Promise.all([loadA(), loadB()]); } catch {}`' },
        { id: 'c', text: '`try { await loadA(); await loadB(); } catch {}`' },
      ],
      correct: ['a'],
      explanation: {
        ru: 'В первом варианте оба промиса созданы заранее. `await a` бросает, управление уходит в `catch`, и до `await b` дело не доходит — отклонение `b` остаётся без обработчика. `Promise.all` подписывается на оба промиса, а в третьем варианте `loadB` после ошибки даже не вызывается.',
        en: 'In the first option both promises are created up front. `await a` throws, control jumps to `catch`, and `await b` is never reached — `b`\'s rejection has no handler. `Promise.all` subscribes to both promises, and in the third option `loadB` is not even called after the error.',
      },
      difficulty: 3,
    },
  ],
  tasks: [
    {
      id: 'async-pool',
      title: { ru: 'Пул с ограничением параллельности', en: 'A concurrency-limited pool' },
      description: {
        ru: 'Напишите `asyncPool(limit, items, worker)`, которая вызывает асинхронную `worker(item, index)` для всех элементов так, чтобы одновременно выполнялось не больше `limit` вызовов, и новый вызов начинался сразу после завершения любого из текущих. Результат — промис массива результатов в порядке `items`. При первой ошибке промис отклоняется этой ошибкой, и новые вызовы больше не начинаются.',
        en: 'Write `asyncPool(limit, items, worker)` that calls the async `worker(item, index)` for every item so that at most `limit` calls run at once, and a new call starts as soon as any running call finishes. The result is a promise of the results in `items` order. On the first error the promise rejects with that error and no new calls start.',
      },
      difficulty: 3,
      language: 'javascript',
      starter: 'function asyncPool(limit, items, worker) {\n  return Promise.all(items.map((item, index) => worker(item, index)));\n}\n',
      solution: `function asyncPool(limit, items, worker) {
  return new Promise((resolve, reject) => {
    const results = new Array(items.length);
    let next = 0;
    let done = 0;
    let failed = false;
    if (items.length === 0) return resolve(results);
    const launch = () => {
      if (failed || next >= items.length) return;
      const index = next++;
      Promise.resolve()
        .then(() => worker(items[index], index))
        .then((value) => {
          results[index] = value;
          done++;
          if (done === items.length) resolve(results);
          else launch();
        }, (error) => {
          failed = true;
          reject(error);
        });
    };
    for (let i = 0; i < Math.min(limit, items.length); i++) launch();
  });
}
`,
      tests: `
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

test('keeps results in input order', async () => {
  const result = await asyncPool(2, [30, 10, 20], async (ms, i) => {
    await wait(ms);
    return 'r' + i;
  });
  expect(result).toEqual(['r0', 'r1', 'r2']);
});

test('never exceeds the limit and uses it fully', async () => {
  let active = 0;
  let peak = 0;
  await asyncPool(3, [1, 2, 3, 4, 5, 6, 7], async () => {
    active++;
    peak = Math.max(peak, active);
    await wait(10);
    active--;
  });
  expect(peak).toBe(3);
});

test('starts a new task as soon as one finishes', async () => {
  const started = [];
  const t0 = Date.now();
  await asyncPool(2, [60, 10, 10], async (ms, i) => {
    started.push([i, Date.now() - t0]);
    await wait(ms);
  });
  const third = started.find(([i]) => i === 2)[1];
  expect(third).toBeLessThan(45);
});

test('rejects on the first error and stops launching', async () => {
  const worker = fn(async (x) => {
    await wait(5);
    if (x === 2) throw new Error('bad ' + x);
    return x;
  });
  await expect(asyncPool(1, [1, 2, 3, 4], worker)).rejects.toThrow('bad 2');
  await wait(30);
  expect(worker).toHaveBeenCalledTimes(2);
});

test('empty input', async () => {
  expect(await asyncPool(2, [], async () => 1)).toEqual([]);
});
`,
      hints: [
        {
          ru: 'Запустите `limit` «рабочих»: каждый после завершения своего вызова берёт следующий индекс. Результаты пишите по индексу, а промис выполняйте, когда завершены все.',
          en: 'Start `limit` "workers": each one takes the next index after its call finishes. Store results by index and resolve once all are done.',
        },
      ],
    },
  ],
};
