import type { TopicDef } from '../../types';
import { typesCoercion } from './types-coercion/section';
import { scopeClosures } from './scope-closures/section';
import { thisFunctions } from './this-functions/section';
import { prototypesClasses } from './prototypes-classes/section';
import { objects } from './objects/section';
import { collectionsIteration } from './collections-iteration/section';
import { asynchrony } from './asynchrony/section';
import { modules } from './modules/section';
import { memory } from './memory/section';

export const javascript: TopicDef = {
  id: 'javascript',
  title: { ru: 'JavaScript', en: 'JavaScript' },
  summary: {
    ru: 'Ядро языка: типы, области видимости, замыкания, this, прототипы, асинхронность и event loop.',
    en: 'Language core: types, scope, closures, this, prototypes, asynchrony and the event loop.',
  },
  badge: 'JS',
  hue: 50,
  sections: [
    typesCoercion,
    scopeClosures,
    thisFunctions,
    prototypesClasses,
    objects,
    collectionsIteration,
    asynchrony,
    modules,
    memory,
  ],
  quiz: [
    {
      id: 'var-loop-microtasks',
      kind: 'single',
      prompt: {
        ru: 'Что выведет код?\n\n```js\nfor (var i = 0; i < 3; i++) {\n  Promise.resolve().then(() => console.log(i));\n}\nconsole.log(\'done\');\n```',
        en: 'What does the code print?\n\n```js\nfor (var i = 0; i < 3; i++) {\n  Promise.resolve().then(() => console.log(i));\n}\nconsole.log(\'done\');\n```',
      },
      options: [
        { id: 'a', text: '`0 1 2 done`' },
        { id: 'b', text: '`done 0 1 2`' },
        { id: 'c', text: '`done 3 3 3`' },
        { id: 'd', text: '`3 3 3 done`' },
      ],
      correct: ['c'],
      explanation: {
        ru: 'Колбэки — микрозадачи, они выполнятся после синхронного `done`. К этому моменту цикл закончился, а все замыкания делят одну переменную `var i`, равную 3. С `let` вывод был бы `done 0 1 2`.',
        en: 'The callbacks are microtasks and run after the synchronous `done`. By then the loop has finished, and all closures share one `var i`, which equals 3. With `let` the output would be `done 0 1 2`.',
      },
      difficulty: 2,
    },
    {
      id: 'class-methods-as-callbacks',
      kind: 'single',
      prompt: {
        ru: 'Что выведет код?\n\n```js\nclass Counter {\n  n = 1;\n  inc() { return ++this.n; }\n  incBound = () => ++this.n;\n}\nconst c = new Counter();\nPromise.resolve().then(c.incBound).then((v) => console.log(v));\nPromise.resolve().then(c.inc).catch((e) => console.log(e.constructor.name));\n```',
        en: 'What does the code print?\n\n```js\nclass Counter {\n  n = 1;\n  inc() { return ++this.n; }\n  incBound = () => ++this.n;\n}\nconst c = new Counter();\nPromise.resolve().then(c.incBound).then((v) => console.log(v));\nPromise.resolve().then(c.inc).catch((e) => console.log(e.constructor.name));\n```',
      },
      options: [
        { id: 'a', text: '`2` `TypeError`' },
        { id: 'b', text: '`2` `3`' },
        { id: 'c', text: '`TypeError` `2`' },
        { id: 'd', text: '`NaN` `NaN`' },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Стрелка в поле класса захватила экземпляр, поэтому `incBound` возвращает 2. Метод `inc`, переданный как колбэк, вызывается с `this = undefined` (тело класса строгое), и `this.n` бросает `TypeError`. Реакции идут в порядке постановки в очередь микрозадач: сначала лог `2`, затем `catch`.',
        en: 'The class-field arrow captured the instance, so `incBound` returns 2. The `inc` method passed as a callback is called with `this = undefined` (a class body is strict), and `this.n` throws a `TypeError`. Reactions run in microtask queue order: the `2` log first, then the `catch`.',
      },
      difficulty: 3,
    },
    {
      id: 'spread-class-instance',
      kind: 'single',
      prompt: {
        ru: 'Что выведет код?\n\n```js\nclass User {\n  #name;\n  constructor(name) {\n    this.#name = name;\n    this.role = \'admin\';\n  }\n  get name() { return this.#name; }\n}\nconst copy = { ...new User(\'Ann\') };\nconsole.log(Object.keys(copy), copy.name);\n```',
        en: 'What does the code print?\n\n```js\nclass User {\n  #name;\n  constructor(name) {\n    this.#name = name;\n    this.role = \'admin\';\n  }\n  get name() { return this.#name; }\n}\nconst copy = { ...new User(\'Ann\') };\nconsole.log(Object.keys(copy), copy.name);\n```',
      },
      options: [
        { id: 'a', text: "`['role'] undefined`" },
        { id: 'b', text: "`['role', 'name'] Ann`" },
        { id: 'c', text: "`['role'] Ann`" },
        { id: 'd', text: { ru: 'Ошибку `TypeError`', en: 'A `TypeError`' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Spread копирует только собственные перечисляемые свойства. Геттер `name` лежит на прототипе, а `#name` вообще не свойство. Копия — обычный объект без прототипа `User`, поэтому `copy.name` — `undefined`.',
        en: 'Spread copies only own enumerable properties. The `name` getter lives on the prototype, and `#name` is not a property at all. The copy is a plain object without the `User` prototype, so `copy.name` is `undefined`.',
      },
      difficulty: 2,
    },
    {
      id: 'typeof-tdz-class',
      kind: 'single',
      prompt: {
        ru: 'Что произойдёт?\n\n```js\nconsole.log(typeof Missing);\nconsole.log(typeof Foo);\nclass Foo {}\n```',
        en: 'What happens?\n\n```js\nconsole.log(typeof Missing);\nconsole.log(typeof Foo);\nclass Foo {}\n```',
      },
      options: [
        { id: 'a', text: '`undefined` `undefined`' },
        { id: 'b', text: '`undefined` `function`' },
        { id: 'c', text: { ru: '`undefined`, затем `ReferenceError`', en: '`undefined`, then a `ReferenceError`' } },
        { id: 'd', text: { ru: '`ReferenceError` на первой строке', en: 'A `ReferenceError` on the first line' } },
      ],
      correct: ['c'],
      explanation: {
        ru: '`typeof` для необъявленного имени безопасно возвращает `"undefined"`. Но `Foo` объявлен ниже через `class`: привязка существует и находится в TDZ, а обращение к ней в TDZ бросает `ReferenceError` даже через `typeof`.',
        en: '`typeof` on an undeclared name safely returns `"undefined"`. But `Foo` is declared below with `class`: the binding exists and is in its TDZ, and touching it in the TDZ throws a `ReferenceError`, even through `typeof`.',
      },
      difficulty: 2,
    },
    {
      id: 'async-generator-order',
      kind: 'single',
      prompt: {
        ru: 'Что выведет код?\n\n```js\nasync function* gen() {\n  yield 1;\n  yield 2;\n}\n(async () => {\n  for await (const x of gen()) console.log(x);\n  console.log(\'end\');\n})();\nconsole.log(\'sync\');\n```',
        en: 'What does the code print?\n\n```js\nasync function* gen() {\n  yield 1;\n  yield 2;\n}\n(async () => {\n  for await (const x of gen()) console.log(x);\n  console.log(\'end\');\n})();\nconsole.log(\'sync\');\n```',
      },
      options: [
        { id: 'a', text: '`1 2 end sync`' },
        { id: 'b', text: '`sync 1 2 end`' },
        { id: 'c', text: '`1 sync 2 end`' },
        { id: 'd', text: '`sync end 1 2`' },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Асинхронная IIFE синхронно доходит до первого `await` внутри `for await` и уступает управление, поэтому сначала печатается `sync`. Затем значения генератора приходят по одному, и после цикла — `end`.',
        en: 'The async IIFE runs synchronously up to the first `await` inside `for await` and yields, so `sync` prints first. Then the generator values arrive one by one, followed by `end` after the loop.',
      },
      difficulty: 2,
    },
    {
      id: 'equality-algorithms',
      kind: 'single',
      prompt: {
        ru: 'Что выведет код?\n\n```js\nconst m = new Map([[NaN, \'nan\'], [0, \'zero\']]);\nconsole.log(m.get(NaN), m.get(-0), [NaN].indexOf(NaN), Object.is(-0, 0));\n```',
        en: 'What does the code print?\n\n```js\nconst m = new Map([[NaN, \'nan\'], [0, \'zero\']]);\nconsole.log(m.get(NaN), m.get(-0), [NaN].indexOf(NaN), Object.is(-0, 0));\n```',
      },
      options: [
        { id: 'a', text: '`nan zero -1 false`' },
        { id: 'b', text: '`undefined zero -1 false`' },
        { id: 'c', text: '`nan undefined 0 true`' },
        { id: 'd', text: '`nan zero 0 false`' },
      ],
      correct: ['a'],
      explanation: {
        ru: '`Map` сравнивает ключи по SameValueZero: `NaN` находит `NaN`, а `-0` — `0`. `indexOf` использует `===`, поэтому `NaN` не находится. `Object.is` различает `-0` и `0`.',
        en: '`Map` compares keys with SameValueZero: `NaN` finds `NaN` and `-0` finds `0`. `indexOf` uses `===`, so `NaN` is not found. `Object.is` tells `-0` and `0` apart.',
      },
      difficulty: 2,
    },
    {
      id: 'retained-by-what',
      kind: 'multiple',
      prompt: {
        ru: 'Модуль экспортирует `const cache = new Map()`, а компонент при монтировании делает `cache.set(this, data)` и подписывает стрелку на `window.onresize` без отписки. Что держит компонент в памяти после размонтирования?',
        en: 'A module exports `const cache = new Map()`, and a component on mount does `cache.set(this, data)` and subscribes an arrow to `window` resize without unsubscribing. What keeps the component in memory after unmount?',
      },
      options: [
        { id: 'a', text: { ru: 'Ключ в `Map` на уровне модуля', en: 'The key in the module-level `Map`' } },
        { id: 'b', text: { ru: 'Стрелка-обработчик, захватившая `this`', en: 'The arrow listener that captured `this`' } },
        { id: 'c', text: { ru: 'Сама переменная `data` после выхода из метода', en: 'The `data` variable itself after the method returns' } },
        { id: 'd', text: { ru: 'Ничего, если заменить `Map` на `WeakMap` и оставить обработчик', en: 'Nothing, if the `Map` is replaced with a `WeakMap` and the listener stays' } },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: 'Модуль живёт всё время работы приложения, и его `Map` держит ключ сильно. Обработчик на `window` достижим и через замыкание держит `this`. Замена на `WeakMap` убирает только первую причину — обработчик всё равно удерживает компонент.',
        en: 'A module lives as long as the application, and its `Map` holds the key strongly. The `window` listener is reachable and holds `this` through its closure. Switching to a `WeakMap` removes only the first cause — the listener still retains the component.',
      },
      difficulty: 3,
    },
  ],
  tasks: [
    {
      id: 'memoize-async',
      title: { ru: 'Асинхронная мемоизация', en: 'Async memoization' },
      description: {
        ru: 'Напишите `memoizeAsync(fn)` для асинхронной функции одного аргумента. Одновременные и повторные вызовы с одним ключом получают **тот же промис**, а `fn` вызывается один раз. Если промис отклонился, ключ удаляется из кэша, и следующий вызов снова вызывает `fn`. Синхронное исключение внутри `fn` превращается в отклонённый промис. `this` вызова передаётся в `fn`.',
        en: 'Write `memoizeAsync(fn)` for a one-argument async function. Concurrent and repeated calls with the same key get **the same promise**, and `fn` is called once. If the promise rejects, the key is removed from the cache and the next call invokes `fn` again. A synchronous exception inside `fn` becomes a rejected promise. The call\'s `this` is passed to `fn`.',
      },
      difficulty: 2,
      language: 'javascript',
      starter: 'function memoizeAsync(fn) {\n  return (key) => fn(key);\n}\n',
      solution: `function memoizeAsync(fn) {
  const cache = new Map();
  return function (key) {
    if (!cache.has(key)) {
      const promise = new Promise((resolve) => resolve(fn.call(this, key)));
      cache.set(key, promise);
      promise.catch(() => cache.delete(key));
    }
    return cache.get(key);
  };
}
`,
      tests: `
test('shares one promise for concurrent calls', async () => {
  const load = fn(async (id) => {
    await sleep(10);
    return { id };
  });
  const cached = memoizeAsync(load);
  const a = cached(1);
  const b = cached(1);
  expect(a).toBe(b);
  expect(await a).toEqual({ id: 1 });
  await cached(1);
  expect(load).toHaveBeenCalledTimes(1);
});

test('different keys are loaded separately', async () => {
  const load = fn(async (id) => id * 2);
  const cached = memoizeAsync(load);
  expect(await Promise.all([cached(1), cached(2)])).toEqual([2, 4]);
  expect(load).toHaveBeenCalledTimes(2);
});

test('forgets rejected keys', async () => {
  let attempt = 0;
  const cached = memoizeAsync(async () => {
    attempt++;
    if (attempt === 1) throw new Error('flaky');
    return 'ok';
  });
  await expect(cached('k')).rejects.toThrow('flaky');
  await expect(cached('k')).resolves.toBe('ok');
});

test('turns a synchronous throw into a rejection and keeps this', async () => {
  const cached = memoizeAsync(() => { throw new Error('sync'); });
  const result = cached('x');
  expect(result).toBeInstanceOf(Promise);
  await expect(result).rejects.toThrow('sync');
  const api = { base: 10, get: memoizeAsync(async function (n) { return this.base + n; }) };
  await expect(api.get(5)).resolves.toBe(15);
});
`,
      hints: [
        {
          ru: 'Кэш `Map` в замыкании, промис через `new Promise((resolve) => resolve(fn.call(this, key)))`, а в его `catch` — удаление ключа.',
          en: 'A `Map` cache in the closure, the promise via `new Promise((resolve) => resolve(fn.call(this, key)))`, and key removal in its `catch`.',
        },
      ],
    },
    {
      id: 'task-queue',
      title: { ru: 'Очередь задач на классе', en: 'A class-based task queue' },
      description: {
        ru: 'Напишите класс `TaskQueue` с конструктором `(concurrency = 1)`. `add(task)` принимает функцию, возвращающую промис (или значение), ставит её в очередь и возвращает промис её результата. Одновременно выполняется не больше `concurrency` задач, следующая запускается, как только освободилось место. Ошибка задачи отклоняет только её промис — очередь продолжает работу. Геттеры `pending` (ожидают запуска) и `running` (выполняются). `onIdle()` возвращает промис, который выполняется, когда очередь пуста и ничего не выполняется. Состояние храните в приватных полях.',
        en: 'Write a `TaskQueue` class with a `(concurrency = 1)` constructor. `add(task)` takes a function returning a promise (or a value), queues it and returns a promise of its result. At most `concurrency` tasks run at once; the next one starts as soon as a slot frees up. A failing task rejects only its own promise — the queue keeps going. Getters `pending` (waiting to start) and `running` (in progress). `onIdle()` returns a promise that fulfills when the queue is empty and nothing is running. Keep the state in private fields.',
      },
      difficulty: 3,
      language: 'javascript',
      starter: `class TaskQueue {
  constructor(concurrency = 1) {
    this.concurrency = concurrency;
  }
  add(task) {
    return Promise.resolve().then(task);
  }
  get pending() {
    return 0;
  }
  get running() {
    return 0;
  }
  onIdle() {
    return Promise.resolve();
  }
}
`,
      solution: `class TaskQueue {
  #concurrency;
  #queue = [];
  #running = 0;
  #idleWaiters = [];

  constructor(concurrency = 1) {
    this.#concurrency = concurrency;
  }

  get pending() {
    return this.#queue.length;
  }

  get running() {
    return this.#running;
  }

  add(task) {
    return new Promise((resolve, reject) => {
      this.#queue.push({ task, resolve, reject });
      this.#next();
    });
  }

  onIdle() {
    if (this.#isIdle()) return Promise.resolve();
    return new Promise((resolve) => this.#idleWaiters.push(resolve));
  }

  #isIdle() {
    return this.#running === 0 && this.#queue.length === 0;
  }

  #next() {
    while (this.#running < this.#concurrency && this.#queue.length > 0) {
      const { task, resolve, reject } = this.#queue.shift();
      this.#running++;
      Promise.resolve()
        .then(task)
        .then(resolve, reject)
        .then(() => {
          this.#running--;
          this.#next();
          if (this.#isIdle()) this.#idleWaiters.splice(0).forEach((wake) => wake());
        });
    }
  }
}
`,
      tests: `
test('returns each task result', async () => {
  const queue = new TaskQueue(2);
  const results = await Promise.all([queue.add(async () => 'a'), queue.add(() => 'b')]);
  expect(results).toEqual(['a', 'b']);
});

test('respects the concurrency limit', async () => {
  const queue = new TaskQueue(2);
  let active = 0;
  let peak = 0;
  const task = async () => {
    active++;
    peak = Math.max(peak, active);
    await sleep(10);
    active--;
  };
  for (let i = 0; i < 6; i++) queue.add(task);
  expect(queue.pending + queue.running).toBe(6);
  await queue.onIdle();
  expect(peak).toBe(2);
  expect(queue.pending).toBe(0);
  expect(queue.running).toBe(0);
});

test('a failing task does not stop the queue', async () => {
  const queue = new TaskQueue(1);
  const failed = queue.add(async () => { throw new Error('bad'); });
  const next = queue.add(async () => 'still runs');
  await expect(failed).rejects.toThrow('bad');
  await expect(next).resolves.toBe('still runs');
});

test('onIdle resolves immediately for an empty queue and keeps state private', async () => {
  const queue = new TaskQueue();
  await queue.onIdle();
  expect(Object.keys(queue)).toEqual([]);
});
`,
      hints: [
        {
          ru: 'Метод `#next()` запускает задачи, пока есть свободные места; по завершении задачи уменьшайте `#running`, вызывайте `#next()` и будите ожидающих `onIdle`.',
          en: 'A `#next()` method starts tasks while slots are free; when a task finishes, decrement `#running`, call `#next()` and wake the `onIdle` waiters.',
        },
      ],
    },
    {
      id: 'pipe-async',
      title: { ru: 'Асинхронный pipe', en: 'An async pipe' },
      description: {
        ru: 'Напишите `pipeAsync(...fns)`, возвращающую асинхронную функцию `(input) => Promise`. Она передаёт значение через функции слева направо и дожидается каждого результата, поэтому функции могут быть как синхронными, так и асинхронными. Без функций результат — исходное значение. При ошибке промис отклоняется, а следующие функции не вызываются.',
        en: 'Write `pipeAsync(...fns)` that returns an async function `(input) => Promise`. It passes the value through the functions left to right and awaits each result, so the functions may be synchronous or asynchronous. With no functions the result is the input. On an error the promise rejects and the remaining functions are not called.',
      },
      difficulty: 1,
      language: 'javascript',
      starter: 'function pipeAsync(...fns) {\n  return (input) => fns.reduce((value, fn) => fn(value), input);\n}\n',
      solution: `function pipeAsync(...fns) {
  return async (input) => {
    let value = input;
    for (const fn of fns) value = await fn(value);
    return value;
  };
}
`,
      tests: `
test('mixes sync and async steps in order', async () => {
  const run = pipeAsync(
    (x) => x + 1,
    async (x) => { await sleep(5); return x * 2; },
    (x) => 'result: ' + x,
  );
  await expect(run(4)).resolves.toBe('result: 10');
});

test('no functions returns the input', async () => {
  await expect(pipeAsync()(7)).resolves.toBe(7);
});

test('a throwing step rejects and stops the pipe', async () => {
  const after = fn();
  const run = pipeAsync(() => { throw new Error('step failed'); }, after);
  await expect(run(1)).rejects.toThrow('step failed');
  expect(after).toHaveBeenCalledTimes(0);
});

test('an async failure rejects the result', async () => {
  const run = pipeAsync(async () => { throw new Error('async fail'); }, (x) => x);
  await expect(run(1)).rejects.toThrow('async fail');
});
`,
    },
  ],
};
