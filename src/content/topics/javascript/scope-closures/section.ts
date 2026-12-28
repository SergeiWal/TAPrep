import type { SectionDef } from '../../../types';

export const scopeClosures: SectionDef = {
  id: 'scope-closures',
  title: { ru: 'Области видимости и замыкания', en: 'Scope and closures' },
  summary: {
    ru: 'Лексическое окружение, hoisting, TDZ и замыкания: как функция помнит переменные, среди которых её объявили.',
    en: 'Lexical environment, hoisting, TDZ and closures: how a function remembers the variables it was declared among.',
  },
  articles: [
    {
      id: 'closures',
      title: { ru: 'Замыкания', en: 'Closures' },
      summary: {
        ru: 'Что такое замыкание, как оно устроено через лексическое окружение и где применяется.',
        en: 'What a closure is, how it works through the lexical environment and where it is used.',
      },
      sources: [
        { title: 'MDN — Closures', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures' },
        { title: "You Don't Know JS Yet — Scope & Closures", url: 'https://github.com/getify/You-Dont-Know-JS/tree/2nd-ed/scope-closures' },
      ],
      quiz: [
        {
          id: 'loop-var',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nfor (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i));\n}\n```',
            en: 'What does the code print?\n\n```js\nfor (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i));\n}\n```',
          },
          options: [
            { id: 'a', text: '`0 1 2`' },
            { id: 'b', text: '`3 3 3`' },
            { id: 'c', text: '`undefined` ×3' },
            { id: 'd', text: { ru: 'Ошибку `ReferenceError`', en: 'A `ReferenceError`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`var` создаёт одну переменную на всю функцию. Колбэки выполняются после цикла и читают её текущее значение — `3`. С `let` каждая итерация получает свою привязку, и вывод будет `0 1 2`.',
            en: '`var` creates one variable for the whole function. The callbacks run after the loop and read its current value, `3`. With `let` every iteration gets its own binding and the output is `0 1 2`.',
          },
          difficulty: 1,
        },
        {
          id: 'what-is-captured',
          kind: 'single',
          prompt: { ru: 'Что именно захватывает замыкание?', en: 'What exactly does a closure capture?' },
          options: [
            { id: 'a', text: { ru: 'Копию значений переменных на момент создания функции', en: 'A copy of the variable values at the moment the function is created' } },
            { id: 'b', text: { ru: 'Ссылку на лексическое окружение, в котором функция объявлена', en: 'A reference to the lexical environment the function is declared in' } },
            { id: 'c', text: { ru: 'Окружение, из которого функцию вызвали', en: 'The environment the function is called from' } },
            { id: 'd', text: { ru: 'Только глобальные переменные', en: 'Only global variables' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Функция хранит ссылку на окружение объявления (`[[Environment]]`), а не снимок значений, поэтому видит последующие изменения переменных. Окружение вызова роли не играет: область видимости в JS лексическая.',
            en: 'A function keeps a reference to its declaration environment (`[[Environment]]`), not a snapshot of values, so it sees later changes to the variables. The call site does not matter: scope in JS is lexical.',
          },
          difficulty: 2,
        },
        {
          id: 'use-cases',
          kind: 'multiple',
          prompt: { ru: 'Где замыкания применяются по существу?', en: 'Where are closures essential?' },
          options: [
            { id: 'a', text: { ru: 'Приватное состояние модуля или фабрики', en: 'Private state of a module or a factory' } },
            { id: 'b', text: { ru: 'Мемоизация и каррирование', en: 'Memoization and currying' } },
            { id: 'c', text: { ru: 'Обработчики событий, использующие внешние переменные', en: 'Event handlers that use outer variables' } },
            { id: 'd', text: { ru: 'Ускорение доступа к свойствам объекта', en: 'Faster access to object properties' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Приватное состояние, мемоизация, каррирование и колбэки опираются на то, что функция помнит внешние переменные. К скорости доступа к свойствам замыкания отношения не имеют.',
            en: 'Private state, memoization, currying and callbacks rely on a function remembering outer variables. Closures have nothing to do with property access speed.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'counter',
          title: { ru: 'Счётчик на замыкании', en: 'Closure counter' },
          description: {
            ru: 'Напишите `createCounter(start = 0)`, которая возвращает объект с методами `increment()`, `decrement()` и `value()`. Значение счётчика должно быть недоступно снаружи, а два счётчика — не влиять друг на друга.',
            en: 'Write `createCounter(start = 0)` that returns an object with `increment()`, `decrement()` and `value()` methods. The counter value must not be reachable from outside, and two counters must not affect each other.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function createCounter(start = 0) {\n  // your code\n}\n',
          solution:
            'function createCounter(start = 0) {\n  let count = start;\n  return {\n    increment: () => ++count,\n    decrement: () => --count,\n    value: () => count,\n  };\n}\n',
          tests: `
test('starts from the given value', () => {
  expect(createCounter(5).value()).toBe(5);
});

test('increments and decrements', () => {
  const counter = createCounter();
  counter.increment();
  counter.increment();
  counter.decrement();
  expect(counter.value()).toBe(1);
});

test('counters are independent', () => {
  const a = createCounter();
  const b = createCounter(10);
  a.increment();
  expect(a.value()).toBe(1);
  expect(b.value()).toBe(10);
});

test('state is private', () => {
  const counter = createCounter(3);
  expect(Object.values(counter).every((value) => typeof value === 'function')).toBe(true);
});
`,
          hints: [
            {
              ru: 'Объявите переменную внутри `createCounter` и верните функции, которые её читают и меняют.',
              en: 'Declare a variable inside `createCounter` and return functions that read and change it.',
            },
          ],
        },
      ],
    },
    {
      id: 'lexical-scope',
      title: { ru: 'Лексическая область видимости', en: 'Lexical scope' },
      summary: {
        ru: 'Глобальная, модульная, функциональная и блочная области, цепочка областей, затенение, var против let.',
        en: 'Global, module, function and block scope, the scope chain, shadowing, var vs let.',
      },
      sources: [
        { title: 'MDN — Scope', url: 'https://developer.mozilla.org/en-US/docs/Glossary/Scope' },
        { title: 'javascript.info — Variable scope, closure', url: 'https://javascript.info/closure' },
        { title: "You Don't Know JS Yet — Scope & Closures, ch. 2–3", url: 'https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/scope-closures/ch3.md' },
      ],
      quiz: [
        {
          id: 'var-block',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nfunction f() {\n  if (true) {\n    var a = 1;\n    let b = 2;\n  }\n  return typeof a + \' \' + typeof b;\n}\nconsole.log(f());\n```',
            en: 'What does the code print?\n\n```js\nfunction f() {\n  if (true) {\n    var a = 1;\n    let b = 2;\n  }\n  return typeof a + \' \' + typeof b;\n}\nconsole.log(f());\n```',
          },
          options: [
            { id: 'a', text: '`number number`' },
            { id: 'b', text: '`number undefined`' },
            { id: 'c', text: '`undefined undefined`' },
            { id: 'd', text: { ru: 'Ошибку `ReferenceError`', en: 'A `ReferenceError`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`var` виден во всей функции, поэтому `a` — число. `b` ограничена блоком `if`; снаружи такого имени нет, а `typeof` для необъявленного имени возвращает `"undefined"` без ошибки.',
            en: '`var` is visible in the whole function, so `a` is a number. `b` is limited to the `if` block; outside it the name does not exist, and `typeof` of an undeclared name returns `"undefined"` without an error.',
          },
          difficulty: 1,
        },
        {
          id: 'lexical-not-dynamic',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nconst name = \'global\';\nfunction show() { return name; }\nfunction run() {\n  const name = \'run\';\n  return show();\n}\nconsole.log(run());\n```',
            en: 'What does the code print?\n\n```js\nconst name = \'global\';\nfunction show() { return name; }\nfunction run() {\n  const name = \'run\';\n  return show();\n}\nconsole.log(run());\n```',
          },
          options: [
            { id: 'a', text: '`global`' },
            { id: 'b', text: '`run`' },
            { id: 'c', text: '`undefined`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Область видимости лексическая: `show` объявлена на верхнем уровне и ищет `name` там же. Место вызова (`run`) не влияет. Ответ `run` был бы верен при динамической области видимости.',
            en: 'Scope is lexical: `show` is declared at the top level and looks up `name` there. The call site (`run`) does not matter. `run` would be correct under dynamic scope.',
          },
          difficulty: 1,
        },
        {
          id: 'global-properties',
          kind: 'multiple',
          prompt: {
            ru: 'Какие объявления верхнего уровня **обычного скрипта** (не модуля) создают свойство `globalThis`?',
            en: 'Which top-level declarations of a **classic script** (not a module) create a `globalThis` property?',
          },
          options: [
            { id: 'a', text: '`var a = 1`' },
            { id: 'b', text: '`let b = 2`' },
            { id: 'c', text: '`function c() {}`' },
            { id: 'd', text: '`class D {}`' },
            { id: 'e', text: '`const e = 3`' },
          ],
          correct: ['a', 'c'],
          explanation: {
            ru: '`var` и объявления функций верхнего уровня попадают в объектную запись глобального окружения, то есть в `globalThis`. `let`, `const` и `class` хранятся в отдельной декларативной записи и свойствами не становятся.',
            en: 'Top-level `var` and function declarations go into the object record of the global environment, that is `globalThis`. `let`, `const` and `class` live in a separate declarative record and do not become properties.',
          },
          difficulty: 2,
        },
        {
          id: 'implicit-global',
          kind: 'single',
          prompt: {
            ru: 'Что произойдёт при вызове `save()` в модуле?\n\n```js\nfunction save() {\n  total = 10;\n}\n```',
            en: 'What happens when `save()` is called in a module?\n\n```js\nfunction save() {\n  total = 10;\n}\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Создастся глобальная переменная `total`', en: 'A global variable `total` is created' } },
            { id: 'b', text: { ru: '`ReferenceError`: total is not defined', en: '`ReferenceError`: total is not defined' } },
            { id: 'c', text: { ru: 'Создастся локальная переменная функции', en: 'A local variable of the function is created' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Модули всегда выполняются в строгом режиме, а в нём присваивание необъявленному имени бросает `ReferenceError`. Неявная глобальная переменная создаётся только в нестрогом режиме обычного скрипта.',
            en: 'Modules always run in strict mode, where assigning to an undeclared name throws a `ReferenceError`. An implicit global is created only in a sloppy-mode classic script.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'loop-handlers',
          title: { ru: 'Обработчики в цикле', en: 'Handlers in a loop' },
          description: {
            ru: 'Функция `makeHandlers(n)` должна вернуть массив из `n` функций, где `i`-я функция возвращает `i`. Стартовый код возвращает одно и то же число из всех функций. Исправьте его.',
            en: '`makeHandlers(n)` must return an array of `n` functions where the `i`-th function returns `i`. The starter returns the same number from every function. Fix it.',
          },
          difficulty: 1,
          language: 'javascript',
          starter:
            'function makeHandlers(n) {\n  var handlers = [];\n  for (var i = 0; i < n; i++) {\n    handlers.push(function () {\n      return i;\n    });\n  }\n  return handlers;\n}\n',
          solution:
            'function makeHandlers(n) {\n  const handlers = [];\n  for (let i = 0; i < n; i++) {\n    handlers.push(() => i);\n  }\n  return handlers;\n}\n',
          tests: `
test('returns n functions', () => {
  expect(makeHandlers(3)).toHaveLength(3);
});

test('each function returns its own index', () => {
  expect(makeHandlers(4).map((handler) => handler())).toEqual([0, 1, 2, 3]);
});
`,
          hints: [
            {
              ru: '`let` в заголовке `for` создаёт новую привязку на каждой итерации.',
              en: '`let` in the `for` header creates a new binding on every iteration.',
            },
          ],
        },
      ],
    },
    {
      id: 'hoisting-tdz',
      title: { ru: 'Поднятие и временная мёртвая зона', en: 'Hoisting and the temporal dead zone' },
      summary: {
        ru: 'Что поднимается у var, let, const, class и функций, TDZ и параметры по умолчанию.',
        en: 'What is hoisted for var, let, const, class and functions, the TDZ and default parameters.',
      },
      sources: [
        { title: 'MDN — Hoisting', url: 'https://developer.mozilla.org/en-US/docs/Glossary/Hoisting' },
        { title: 'MDN — let: temporal dead zone', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let#temporal_dead_zone_tdz' },
        { title: 'javascript.info — The old "var"', url: 'https://javascript.info/var' },
        { title: "You Don't Know JS Yet — Scope & Closures, ch. 5", url: 'https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/scope-closures/ch5.md' },
      ],
      quiz: [
        {
          id: 'var-hoisting',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nconsole.log(x);\nvar x = 5;\n```',
            en: 'What does the code print?\n\n```js\nconsole.log(x);\nvar x = 5;\n```',
          },
          options: [
            { id: 'a', text: '`5`' },
            { id: 'b', text: '`undefined`' },
            { id: 'c', text: { ru: 'Ошибку `ReferenceError`', en: 'A `ReferenceError`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Привязка `var` создаётся в начале области со значением `undefined`, а присваивание `5` выполняется только на своей строке. `ReferenceError` был бы для `let` или `const`.',
            en: 'The `var` binding is created at the start of the scope with `undefined`, and the assignment of `5` runs only on its line. A `ReferenceError` would happen for `let` or `const`.',
          },
          difficulty: 1,
        },
        {
          id: 'function-expression',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\ntry {\n  greet();\n} catch (e) {\n  console.log(e.constructor.name);\n}\nvar greet = function () {};\n```',
            en: 'What does the code print?\n\n```js\ntry {\n  greet();\n} catch (e) {\n  console.log(e.constructor.name);\n}\nvar greet = function () {};\n```',
          },
          options: [
            { id: 'a', text: '`ReferenceError`' },
            { id: 'b', text: '`TypeError`' },
            { id: 'c', text: '`SyntaxError`' },
            { id: 'd', text: { ru: 'Ничего: функция вызовется', en: 'Nothing: the function is called' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Поднимается только переменная `greet` со значением `undefined`. Вызов `undefined()` — это `TypeError`. Функция поднялась бы целиком только как объявление `function greet() {}`.',
            en: 'Only the `greet` variable is hoisted, with the value `undefined`. Calling `undefined()` is a `TypeError`. The function would be hoisted whole only as a `function greet() {}` declaration.',
          },
          difficulty: 2,
        },
        {
          id: 'tdz-shadow',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nconst x = \'outer\';\n{\n  console.log(x);\n  const x = \'inner\';\n}\n```',
            en: 'What does the code print?\n\n```js\nconst x = \'outer\';\n{\n  console.log(x);\n  const x = \'inner\';\n}\n```',
          },
          options: [
            { id: 'a', text: '`outer`' },
            { id: 'b', text: '`inner`' },
            { id: 'c', text: '`undefined`' },
            { id: 'd', text: { ru: 'Ошибку `ReferenceError`', en: 'A `ReferenceError`' } },
          ],
          correct: ['d'],
          explanation: {
            ru: 'Внутренняя `x` существует с начала блока и уже затеняет внешнюю, но до своей строки находится в TDZ. Поэтому чтение бросает `ReferenceError`, а не возвращает `outer`.',
            en: 'The inner `x` exists from the start of the block and already shadows the outer one, but stays in the TDZ until its line. So the read throws a `ReferenceError` instead of returning `outer`.',
          },
          difficulty: 2,
        },
        {
          id: 'tdz-time',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nfunction read() { return config.mode; }\nconst config = { mode: \'dev\' };\nconsole.log(read());\n```',
            en: 'What does the code print?\n\n```js\nfunction read() { return config.mode; }\nconst config = { mode: \'dev\' };\nconsole.log(read());\n```',
          },
          options: [
            { id: 'a', text: '`dev`' },
            { id: 'b', text: '`undefined`' },
            { id: 'c', text: { ru: 'Ошибку `ReferenceError`', en: 'A `ReferenceError`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'TDZ зависит от времени выполнения, а не от положения в коде. `read` вызывается после инициализации `config`, поэтому обращение корректно.',
            en: 'The TDZ depends on execution time, not position in the code. `read` is called after `config` is initialized, so the access is valid.',
          },
          difficulty: 2,
        },
        {
          id: 'hoisted-kinds',
          kind: 'multiple',
          prompt: {
            ru: 'Какие объявления можно **использовать** (прочитать или вызвать) до их строки без ошибки?',
            en: 'Which declarations can be **used** (read or called) before their line without an error?',
          },
          options: [
            { id: 'a', text: '`function f() {}`' },
            { id: 'b', text: '`var v = 1`' },
            { id: 'c', text: '`let l = 1`' },
            { id: 'd', text: '`class C {}`' },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Объявление функции инициализируется сразу, `var` — значением `undefined`, поэтому оба читаются без ошибки (хотя `v` будет `undefined`). `let` и `class` до своей строки находятся в TDZ.',
            en: 'A function declaration is initialized at once and `var` with `undefined`, so both can be read without an error (although `v` is `undefined`). `let` and `class` are in the TDZ until their line.',
          },
          difficulty: 1,
        },
      ],
    },
    {
      id: 'closure-patterns',
      title: { ru: 'Паттерны на замыканиях', en: 'Closure patterns' },
      summary: {
        ru: 'IIFE, модуль, once, мемоизация, способы хранить приватное состояние, устаревшие замыкания.',
        en: 'IIFE, the module pattern, once, memoization, private-state techniques, stale closures.',
      },
      sources: [
        { title: 'MDN — IIFE', url: 'https://developer.mozilla.org/en-US/docs/Glossary/IIFE' },
        { title: 'MDN — Closures: emulating private methods', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures#emulating_private_methods_with_closures' },
        { title: "You Don't Know JS Yet — Scope & Closures, ch. 8: The Module Pattern", url: 'https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/scope-closures/ch8.md' },
      ],
      quiz: [
        {
          id: 'iife-purpose',
          kind: 'multiple',
          prompt: { ru: 'Для чего применяли IIFE?', en: 'What was an IIFE used for?' },
          options: [
            { id: 'a', text: { ru: 'Скрыть переменные от глобальной области', en: 'Hide variables from the global scope' } },
            { id: 'b', text: { ru: 'Захватить значение `var` на каждой итерации цикла', en: 'Capture the value of a `var` on each loop iteration' } },
            { id: 'c', text: { ru: 'Сделать функцию асинхронной', en: 'Make a function asynchronous' } },
            { id: 'd', text: { ru: 'Создать приватное состояние модуля', en: 'Create private module state' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'IIFE создаёт новую функциональную область: так прятали переменные, фиксировали значение счётчика цикла и строили модули. Асинхронности IIFE не добавляет — она выполняется синхронно сразу.',
            en: 'An IIFE creates a new function scope: it was used to hide variables, freeze the loop counter value and build modules. It adds no asynchrony — it runs synchronously at once.',
          },
          difficulty: 1,
        },
        {
          id: 'memoize-undefined',
          kind: 'single',
          prompt: {
            ru: 'Почему в `memoize` лучше писать `cache.has(key)`, а не `cache.get(key) !== undefined`?',
            en: 'Why should `memoize` use `cache.has(key)` rather than `cache.get(key) !== undefined`?',
          },
          options: [
            { id: 'a', text: { ru: '`has` работает быстрее', en: '`has` is faster' } },
            { id: 'b', text: { ru: 'Функция может вернуть `undefined`, и такой результат иначе будет вычисляться заново', en: 'The function may return `undefined`, and such a result would otherwise be recomputed' } },
            { id: 'c', text: { ru: '`get` бросает ошибку для отсутствующего ключа', en: '`get` throws for a missing key' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`get` возвращает `undefined` и для отсутствующего ключа, и для сохранённого `undefined`. `has` различает эти случаи. `get` не бросает ошибок, а разница в скорости несущественна.',
            en: '`get` returns `undefined` both for a missing key and for a stored `undefined`. `has` tells them apart. `get` never throws, and the speed difference is irrelevant.',
          },
          difficulty: 1,
        },
        {
          id: 'factory-methods',
          kind: 'single',
          prompt: {
            ru: 'Чем фабрика на замыканиях проигрывает классу с полями `#private` при создании 10 000 объектов?',
            en: 'What does a closure-based factory lose to a class with `#private` fields when creating 10,000 objects?',
          },
          options: [
            { id: 'a', text: { ru: 'Приватность у замыканий ненастоящая', en: 'Closure privacy is not real' } },
            { id: 'b', text: { ru: 'Каждый объект получает собственные копии функций-методов', en: 'Every object gets its own copies of the method functions' } },
            { id: 'c', text: { ru: 'Замыкания не работают после возврата из фабрики', en: 'Closures stop working after the factory returns' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Методы, созданные внутри фабрики, — новые функции на каждый вызов. У класса методы лежат на прототипе и общие для всех экземпляров. Приватность у замыкания как раз настоящая.',
            en: 'Methods created inside a factory are new functions on every call. A class keeps its methods on the prototype, shared by all instances. Closure privacy is in fact real.',
          },
          difficulty: 2,
        },
        {
          id: 'stale-closure',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nfunction make() {\n  let n = 1;\n  const get = () => n;\n  n = 2;\n  return get;\n}\nconst get = make();\nconsole.log(get());\n```',
            en: 'What does the code print?\n\n```js\nfunction make() {\n  let n = 1;\n  const get = () => n;\n  n = 2;\n  return get;\n}\nconst get = make();\nconsole.log(get());\n```',
          },
          options: [
            { id: 'a', text: '`1`' },
            { id: 'b', text: '`2`' },
            { id: 'c', text: '`undefined`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Замыкание хранит ссылку на переменную `n`, а не её значение в момент создания `get`. К моменту вызова `n` уже равна 2.',
            en: 'The closure keeps a reference to the variable `n`, not its value when `get` was created. By the time of the call `n` is already 2.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'once',
          title: { ru: 'Функция once', en: 'The once function' },
          description: {
            ru: 'Напишите `once(fn)`: возвращённая функция вызывает `fn` только при первом вызове и затем всегда возвращает первый результат. Аргументы и `this` первого вызова передаются в `fn`.',
            en: 'Write `once(fn)`: the returned function calls `fn` only on the first call and then always returns the first result. The arguments and `this` of the first call are passed to `fn`.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function once(fn) {\n  return fn;\n}\n',
          solution:
            'function once(fn) {\n  let called = false;\n  let result;\n  return function (...args) {\n    if (!called) {\n      called = true;\n      result = fn.apply(this, args);\n    }\n    return result;\n  };\n}\n',
          tests: `
test('calls fn only once', () => {
  const spy = fn(() => 42);
  const init = once(spy);
  init();
  init();
  init();
  expect(spy).toHaveBeenCalledTimes(1);
});

test('returns the first result every time', () => {
  let n = 0;
  const next = once(() => ++n);
  expect(next()).toBe(1);
  expect(next()).toBe(1);
});

test('passes arguments and this', () => {
  const obj = { base: 10, add: once(function (x) { return this.base + x; }) };
  expect(obj.add(5)).toBe(15);
  expect(obj.add(100)).toBe(15);
});

test('remembers undefined results', () => {
  const spy = fn(() => undefined);
  const run = once(spy);
  run();
  run();
  expect(spy).toHaveBeenCalledTimes(1);
});
`,
          hints: [
            {
              ru: 'Храните флаг `called` отдельно от результата: результат может быть `undefined`.',
              en: 'Keep a `called` flag separate from the result: the result may be `undefined`.',
            },
          ],
        },
        {
          id: 'memoize',
          title: { ru: 'Мемоизация с resolver', en: 'Memoize with a resolver' },
          description: {
            ru: 'Напишите `memoize(fn, resolver)`. Ключ кэша — `resolver(...args)`, а если `resolver` не передан — первый аргумент. Повторный вызов с тем же ключом возвращает сохранённый результат без вызова `fn`, даже если результат `undefined`. У возвращённой функции есть свойство `cache` — экземпляр `Map`.',
            en: 'Write `memoize(fn, resolver)`. The cache key is `resolver(...args)`, or the first argument when no `resolver` is given. A repeated call with the same key returns the stored result without calling `fn`, even when the result is `undefined`. The returned function has a `cache` property holding a `Map`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function memoize(fn, resolver) {\n  const memoized = (...args) => fn(...args);\n  memoized.cache = new Map();\n  return memoized;\n}\n',
          solution:
            'function memoize(fn, resolver) {\n  const cache = new Map();\n  function memoized(...args) {\n    const key = resolver ? resolver(...args) : args[0];\n    if (!cache.has(key)) cache.set(key, fn.apply(this, args));\n    return cache.get(key);\n  }\n  memoized.cache = cache;\n  return memoized;\n}\n',
          tests: `
test('caches by the first argument', () => {
  const square = fn((x) => x * x);
  const fast = memoize(square);
  expect(fast(4)).toBe(16);
  expect(fast(4)).toBe(16);
  expect(square).toHaveBeenCalledTimes(1);
  expect(fast.cache.get(4)).toBe(16);
});

test('uses the resolver for the key', () => {
  const add = fn((a, b) => a + b);
  const fast = memoize(add, (a, b) => a + ',' + b);
  expect(fast(1, 2)).toBe(3);
  expect(fast(1, 2)).toBe(3);
  expect(fast(2, 1)).toBe(3);
  expect(add).toHaveBeenCalledTimes(2);
});

test('caches undefined results', () => {
  const nothing = fn(() => undefined);
  const fast = memoize(nothing);
  fast('a');
  fast('a');
  expect(nothing).toHaveBeenCalledTimes(1);
});

test('different keys are computed separately', () => {
  const double = fn((x) => x * 2);
  const fast = memoize(double);
  expect([fast(1), fast(2), fast(1)]).toEqual([2, 4, 2]);
  expect(double).toHaveBeenCalledTimes(2);
});
`,
          hints: [
            {
              ru: 'Создайте `Map` в замыкании, присвойте её в `memoized.cache` и проверяйте `cache.has(key)`.',
              en: 'Create the `Map` in the closure, assign it to `memoized.cache` and check `cache.has(key)`.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'loop-let-var-mix',
      kind: 'single',
      prompt: {
        ru: 'Что выведет код?\n\n```js\nconst fns = [];\nfor (let i = 0; i < 3; i++) {\n  var j = i;\n  fns.push(() => i + j);\n}\nconsole.log(fns.map((f) => f()).join(\' \'));\n```',
        en: 'What does the code print?\n\n```js\nconst fns = [];\nfor (let i = 0; i < 3; i++) {\n  var j = i;\n  fns.push(() => i + j);\n}\nconsole.log(fns.map((f) => f()).join(\' \'));\n```',
      },
      options: [
        { id: 'a', text: '`0 2 4`' },
        { id: 'b', text: '`2 3 4`' },
        { id: 'c', text: '`6 6 6`' },
        { id: 'd', text: '`4 4 4`' },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Каждая итерация получает свою `i` (0, 1, 2), а `j` — одна переменная `var` на всю область, после цикла она равна 2. Сумма: `0+2`, `1+2`, `2+2`.',
        en: 'Each iteration gets its own `i` (0, 1, 2), while `j` is one `var` for the whole scope and equals 2 after the loop. The sums are `0+2`, `1+2`, `2+2`.',
      },
      difficulty: 3,
    },
    {
      id: 'closure-over-tdz',
      kind: 'single',
      prompt: {
        ru: 'Что выведет код?\n\n```js\nconst getValue = () => value;\ntry {\n  console.log(getValue());\n} catch {\n  console.log(\'error\');\n}\nlet value = 1;\nconsole.log(getValue());\n```',
        en: 'What does the code print?\n\n```js\nconst getValue = () => value;\ntry {\n  console.log(getValue());\n} catch {\n  console.log(\'error\');\n}\nlet value = 1;\nconsole.log(getValue());\n```',
      },
      options: [
        { id: 'a', text: '`undefined` `1`' },
        { id: 'b', text: '`error` `1`' },
        { id: 'c', text: '`error` `error`' },
        { id: 'd', text: '`1` `1`' },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Замыкание ссылается на привязку `value`, которая существует с начала области. Первый вызов происходит в TDZ и бросает `ReferenceError`; второй — после инициализации и возвращает 1.',
        en: 'The closure references the `value` binding, which exists from the start of the scope. The first call happens in the TDZ and throws a `ReferenceError`; the second runs after initialization and returns 1.',
      },
      difficulty: 2,
    },
    {
      id: 'shared-environment',
      kind: 'single',
      prompt: {
        ru: 'Что выведет код?\n\n```js\nfunction make() {\n  let count = 0;\n  return [() => ++count, () => count];\n}\nconst [inc, get] = make();\nconst [inc2] = make();\ninc(); inc(); inc2();\nconsole.log(get());\n```',
        en: 'What does the code print?\n\n```js\nfunction make() {\n  let count = 0;\n  return [() => ++count, () => count];\n}\nconst [inc, get] = make();\nconst [inc2] = make();\ninc(); inc(); inc2();\nconsole.log(get());\n```',
      },
      options: [
        { id: 'a', text: '`1`' },
        { id: 'b', text: '`2`' },
        { id: 'c', text: '`3`' },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Функции из одного вызова `make` делят одно окружение, поэтому `get` видит два инкремента `inc`. Второй вызов `make` создал отдельное окружение, и `inc2` его не затрагивает.',
        en: 'Functions from the same `make` call share one environment, so `get` sees the two `inc` increments. The second `make` call created a separate environment, and `inc2` does not affect it.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'create-store',
      title: { ru: 'Хранилище на замыкании', en: 'A closure-based store' },
      description: {
        ru: 'Напишите `createStore(reducer, initialState)`, возвращающую `{ getState, dispatch, subscribe }`. `dispatch(action)` вычисляет новое состояние через `reducer(state, action)` и вызывает всех подписчиков. `subscribe(listener)` возвращает функцию отписки. Состояние не должно быть доступно иначе, чем через `getState()`.',
        en: 'Write `createStore(reducer, initialState)` that returns `{ getState, dispatch, subscribe }`. `dispatch(action)` computes the new state with `reducer(state, action)` and calls every subscriber. `subscribe(listener)` returns an unsubscribe function. The state must be reachable only through `getState()`.',
      },
      difficulty: 2,
      language: 'javascript',
      starter:
        'function createStore(reducer, initialState) {\n  return {\n    state: initialState,\n    getState() { return this.state; },\n    dispatch(action) { this.state = reducer(this.state, action); },\n    subscribe() { return () => {}; },\n  };\n}\n',
      solution: `function createStore(reducer, initialState) {
  let state = initialState;
  const listeners = new Set();
  return {
    getState: () => state,
    dispatch(action) {
      state = reducer(state, action);
      listeners.forEach((listener) => listener());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
`,
      tests: `
const counter = (state, action) => (action.type === 'inc' ? state + 1 : state);

test('dispatch updates the state', () => {
  const store = createStore(counter, 0);
  store.dispatch({ type: 'inc' });
  store.dispatch({ type: 'inc' });
  expect(store.getState()).toBe(2);
});

test('subscribers are called and can unsubscribe', () => {
  const store = createStore(counter, 0);
  const listener = fn();
  const unsubscribe = store.subscribe(listener);
  store.dispatch({ type: 'inc' });
  unsubscribe();
  store.dispatch({ type: 'inc' });
  expect(listener).toHaveBeenCalledTimes(1);
});

test('state is private', () => {
  const store = createStore(counter, 5);
  expect(Object.keys(store).sort()).toEqual(['dispatch', 'getState', 'subscribe']);
});

test('methods work when detached', () => {
  const { dispatch, getState } = createStore(counter, 0);
  dispatch({ type: 'inc' });
  expect(getState()).toBe(1);
});
`,
      hints: [
        {
          ru: 'Держите `state` и набор подписчиков в переменных внутри `createStore`, а методы делайте стрелочными функциями без `this`.',
          en: 'Keep `state` and the subscriber set in variables inside `createStore`, and make the methods arrow functions without `this`.',
        },
      ],
    },
  ],
};
