import type { SectionDef } from '../../../types';

export const thisFunctions: SectionDef = {
  id: 'this-functions',
  title: { ru: 'this и функции', en: 'this and functions' },
  summary: {
    ru: 'Правила привязки this, call/apply/bind, стрелочные функции, функции высшего порядка, каррирование, debounce и throttle.',
    en: 'The this binding rules, call/apply/bind, arrow functions, higher-order functions, currying, debounce and throttle.',
  },
  articles: [
    {
      id: 'this-rules',
      title: { ru: 'Как определяется this', en: 'How this is determined' },
      summary: {
        ru: 'Четыре правила привязки и их приоритет, строгий режим, потеря this у колбэков.',
        en: 'The four binding rules and their priority, strict mode, losing this in callbacks.',
      },
      sources: [
        { title: 'MDN — this', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this' },
        { title: 'javascript.info — Object methods, "this"', url: 'https://javascript.info/object-methods' },
        { title: "You Don't Know JS Yet — Objects & Classes: this", url: 'https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/objects-classes/ch4.md' },
      ],
      quiz: [
        {
          id: 'extracted-method',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код (строгий режим)?\n\n```js\n\'use strict\';\nconst user = {\n  name: \'Ann\',\n  getName() { return this?.name; },\n};\nconst getName = user.getName;\nconsole.log(user.getName(), getName());\n```',
            en: 'What does the code print (strict mode)?\n\n```js\n\'use strict\';\nconst user = {\n  name: \'Ann\',\n  getName() { return this?.name; },\n};\nconst getName = user.getName;\nconsole.log(user.getName(), getName());\n```',
          },
          options: [
            { id: 'a', text: '`Ann Ann`' },
            { id: 'b', text: '`Ann undefined`' },
            { id: 'c', text: '`undefined undefined`' },
            { id: 'd', text: { ru: 'Ошибку `TypeError`', en: 'A `TypeError`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Первый вызов — неявная привязка, `this` равен `user`. Второй — простой вызов: в строгом режиме `this` равен `undefined`, а `this?.name` даёт `undefined` без ошибки.',
            en: 'The first call uses implicit binding, `this` is `user`. The second is a plain call: in strict mode `this` is `undefined`, and `this?.name` gives `undefined` without an error.',
          },
          difficulty: 1,
        },
        {
          id: 'binding-priority',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nfunction Box(v) { this.v = v; }\nconst Bound = Box.bind({ v: \'bound\' });\nconst obj = new Bound(\'new\');\nconsole.log(obj.v);\n```',
            en: 'What does the code print?\n\n```js\nfunction Box(v) { this.v = v; }\nconst Bound = Box.bind({ v: \'bound\' });\nconst obj = new Bound(\'new\');\nconsole.log(obj.v);\n```',
          },
          options: [
            { id: 'a', text: '`new`' },
            { id: 'b', text: '`bound`' },
            { id: 'c', text: '`undefined`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Привязка `new` сильнее `bind`: при вызове через `new` привязанный `this` игнорируется, и `this` — новый объект, которому присваивается `v = \'new\'`.',
            en: '`new` binding beats `bind`: when called with `new`, the bound `this` is ignored and `this` is the new object, which gets `v = \'new\'`.',
          },
          difficulty: 2,
        },
        {
          id: 'comma-call',
          kind: 'multiple',
          prompt: {
            ru: 'Дано `const obj = { f() { return this === obj; } }`. Какие вызовы вернут `true`?',
            en: 'Given `const obj = { f() { return this === obj; } }`, which calls return `true`?',
          },
          options: [
            { id: 'a', text: '`obj.f()`' },
            { id: 'b', text: '`(obj.f)()`' },
            { id: 'c', text: '`(0, obj.f)()`' },
            { id: 'd', text: '`obj.f?.()`' },
            { id: 'e', text: '`[obj.f][0]()`' },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Группирующие скобки и опциональный вызов сохраняют ссылку на свойство, поэтому `this` равен `obj`. Оператор запятой возвращает простое значение функции. В `[obj.f][0]()` метод вызывается на массиве, так что `this` — массив.',
            en: 'Grouping parentheses and the optional call keep the property reference, so `this` is `obj`. The comma operator returns the plain function value. In `[obj.f][0]()` the method is called on the array, so `this` is the array.',
          },
          difficulty: 3,
        },
        {
          id: 'callback-this',
          kind: 'multiple',
          prompt: {
            ru: 'Какие варианты сохранят `this` при передаче `user.save` в `setTimeout`?',
            en: 'Which options keep `this` when passing `user.save` to `setTimeout`?',
          },
          options: [
            { id: 'a', text: '`setTimeout(user.save, 0)`' },
            { id: 'b', text: '`setTimeout(() => user.save(), 0)`' },
            { id: 'c', text: '`setTimeout(user.save.bind(user), 0)`' },
            { id: 'd', text: '`setTimeout(user.save.call(user), 0)`' },
          ],
          correct: ['b', 'c'],
          explanation: {
            ru: 'Стрелка вызывает метод на `user`, а `bind` создаёт функцию с зафиксированным `this`. `user.save` без обёртки вызывается таймером как простая функция. `call` вызывает метод сразу и передаёт в `setTimeout` его результат.',
            en: 'The arrow calls the method on `user`, and `bind` creates a function with a fixed `this`. Plain `user.save` is called by the timer as a plain function. `call` invokes the method right away and passes its result to `setTimeout`.',
          },
          difficulty: 1,
        },
        {
          id: 'module-top-this',
          kind: 'single',
          prompt: {
            ru: 'Чему равен `this` на верхнем уровне ES-модуля?',
            en: 'What is `this` at the top level of an ES module?',
          },
          options: [
            { id: 'a', text: '`globalThis`' },
            { id: 'b', text: '`undefined`' },
            { id: 'c', text: { ru: 'Объект модуля (namespace)', en: 'The module namespace object' } },
            { id: 'd', text: '`module.exports`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Спецификация задаёт `this` верхнего уровня модуля как `undefined`. `globalThis` — это `this` обычного скрипта, а `module.exports` — `this` верхнего уровня модуля CommonJS в Node.js.',
            en: 'The specification sets the top-level `this` of a module to `undefined`. `globalThis` is the `this` of a classic script, and `module.exports` is the top-level `this` of a CommonJS module in Node.js.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'bind-all',
          title: { ru: 'Привязать все методы', en: 'Bind all methods' },
          description: {
            ru: 'Напишите `bindAll(obj)`, которая заменяет каждое собственное свойство-функцию объекта на версию, привязанную к `obj`, и возвращает тот же объект. После этого методы работают, даже если их извлекли из объекта.',
            en: 'Write `bindAll(obj)` that replaces every own function-valued property of the object with a version bound to `obj` and returns the same object. After that the methods work even when extracted from the object.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function bindAll(obj) {\n  return obj;\n}\n',
          solution:
            "function bindAll(obj) {\n  for (const key of Object.keys(obj)) {\n    if (typeof obj[key] === 'function') obj[key] = obj[key].bind(obj);\n  }\n  return obj;\n}\n",
          tests: `
test('returns the same object', () => {
  const obj = { a: 1 };
  expect(bindAll(obj)).toBe(obj);
});

test('detached methods keep this', () => {
  const user = bindAll({ name: 'Ann', greet() { return 'Hi, ' + this.name; } });
  const { greet } = user;
  expect(greet()).toBe('Hi, Ann');
});

test('works as a callback', () => {
  const counter = bindAll({ count: 0, inc() { this.count++; } });
  [1, 2, 3].forEach(counter.inc);
  expect(counter.count).toBe(3);
});

test('leaves other properties alone', () => {
  const obj = bindAll({ n: 5, s: 'x' });
  expect(obj).toEqual({ n: 5, s: 'x' });
});
`,
          hints: [
            {
              ru: 'Переберите `Object.keys(obj)` и перезапишите функции через `obj[key].bind(obj)`.',
              en: 'Iterate `Object.keys(obj)` and overwrite functions with `obj[key].bind(obj)`.',
            },
          ],
        },
      ],
    },
    {
      id: 'call-apply-bind',
      title: { ru: 'call, apply и bind', en: 'call, apply and bind' },
      summary: {
        ru: 'Явная привязка this, частичное применение, привязанные функции и new, заимствование методов.',
        en: 'Explicit this binding, partial application, bound functions and new, method borrowing.',
      },
      sources: [
        { title: 'MDN — Function.prototype.call', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/call' },
        { title: 'MDN — Function.prototype.bind', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind' },
        { title: 'javascript.info — Function binding', url: 'https://javascript.info/bind' },
        { title: 'ECMAScript — Bound Function Exotic Objects', url: 'https://tc39.es/ecma262/#sec-bound-function-exotic-objects' },
      ],
      quiz: [
        {
          id: 'rebind',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nfunction name() { return this.n; }\nconst a = name.bind({ n: \'a\' });\nconst b = a.bind({ n: \'b\' });\nconsole.log(b(), a.call({ n: \'c\' }));\n```',
            en: 'What does the code print?\n\n```js\nfunction name() { return this.n; }\nconst a = name.bind({ n: \'a\' });\nconst b = a.bind({ n: \'b\' });\nconsole.log(b(), a.call({ n: \'c\' }));\n```',
          },
          options: [
            { id: 'a', text: '`a a`' },
            { id: 'b', text: '`b c`' },
            { id: 'c', text: '`b a`' },
            { id: 'd', text: '`a c`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Привязка постоянна: повторный `bind` и `call` у привязанной функции не меняют `this`, он остаётся `{ n: \'a\' }`.',
            en: 'Binding is permanent: a second `bind` and `call` on a bound function do not change `this`; it stays `{ n: \'a\' }`.',
          },
          difficulty: 2,
        },
        {
          id: 'call-vs-apply',
          kind: 'single',
          prompt: {
            ru: 'Чем `fn.call(ctx, 1, 2)` отличается от `fn.apply(ctx, [1, 2])`?',
            en: 'How does `fn.call(ctx, 1, 2)` differ from `fn.apply(ctx, [1, 2])`?',
          },
          options: [
            { id: 'a', text: { ru: 'Только способом передачи аргументов', en: 'Only in how the arguments are passed' } },
            { id: 'b', text: { ru: '`apply` не вызывает функцию, а возвращает новую', en: '`apply` does not call the function but returns a new one' } },
            { id: 'c', text: { ru: '`call` не меняет `this`', en: '`call` does not change `this`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Оба метода сразу вызывают функцию с заданным `this`; `call` принимает аргументы списком, `apply` — массивом. Новую функцию возвращает `bind`.',
            en: 'Both methods call the function at once with the given `this`; `call` takes the arguments as a list, `apply` as an array. `bind` is the one that returns a new function.',
          },
          difficulty: 1,
        },
        {
          id: 'bound-length',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nfunction sum(a, b, c) {}\nconst bound = sum.bind(null, 1);\nconsole.log(bound.name, bound.length);\n```',
            en: 'What does the code print?\n\n```js\nfunction sum(a, b, c) {}\nconst bound = sum.bind(null, 1);\nconsole.log(bound.name, bound.length);\n```',
          },
          options: [
            { id: 'a', text: '`sum 3`' },
            { id: 'b', text: '`bound sum 2`' },
            { id: 'c', text: '`bound sum 3`' },
            { id: 'd', text: '`anonymous 0`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Имя привязанной функции — `"bound " + имя цели`, а `length` уменьшается на число привязанных аргументов: 3 − 1 = 2.',
            en: 'A bound function is named `"bound " + target name`, and `length` drops by the number of bound arguments: 3 − 1 = 2.',
          },
          difficulty: 2,
        },
        {
          id: 'arrow-bind',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код в модуле?\n\n```js\nconst arrow = () => this;\nconsole.log(arrow.call({ x: 1 }));\n```',
            en: 'What does the code print in a module?\n\n```js\nconst arrow = () => this;\nconsole.log(arrow.call({ x: 1 }));\n```',
          },
          options: [
            { id: 'a', text: '`{ x: 1 }`' },
            { id: 'b', text: '`undefined`' },
            { id: 'c', text: '`globalThis`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'У стрелки нет собственного `this`: `call` не может его изменить, и стрелка берёт `this` верхнего уровня модуля — `undefined`.',
            en: 'An arrow has no own `this`: `call` cannot change it, and the arrow takes the top-level `this` of the module, which is `undefined`.',
          },
          difficulty: 2,
        },
        {
          id: 'bind-uses',
          kind: 'multiple',
          prompt: { ru: 'Для чего подходит `bind`?', en: 'What is `bind` good for?' },
          options: [
            { id: 'a', text: { ru: 'Передать метод как колбэк без потери `this`', en: 'Pass a method as a callback without losing `this`' } },
            { id: 'b', text: { ru: 'Частично применить первые аргументы', en: 'Partially apply the first arguments' } },
            { id: 'c', text: { ru: 'Изменить `this` стрелочной функции', en: 'Change `this` of an arrow function' } },
            { id: 'd', text: { ru: 'Сразу вызвать функцию с другим `this`', en: 'Immediately call a function with another `this`' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: '`bind` возвращает новую функцию с фиксированным `this` и, при желании, первыми аргументами. Стрелку он не меняет, а для немедленного вызова нужны `call` или `apply`.',
            en: '`bind` returns a new function with a fixed `this` and, optionally, the first arguments. It does not change an arrow, and an immediate call needs `call` or `apply`.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'my-call',
          title: { ru: 'Свой call', en: 'Your own call' },
          description: {
            ru: 'Напишите `myCall(fn, thisArg, ...args)`, которая вызывает `fn` с `this = thisArg` и аргументами `args` и возвращает результат. Примитивный `thisArg` оборачивайте через `Object(thisArg)`. Нельзя использовать `call`, `apply`, `bind` и `Reflect.apply`. После вызова у `thisArg` не должно остаться новых свойств.',
            en: 'Write `myCall(fn, thisArg, ...args)` that calls `fn` with `this = thisArg` and the arguments `args` and returns the result. Box a primitive `thisArg` with `Object(thisArg)`. Do not use `call`, `apply`, `bind` or `Reflect.apply`. After the call `thisArg` must not keep any new properties.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function myCall(fn, thisArg, ...args) {\n  return fn(...args);\n}\n',
          solution:
            "function myCall(fn, thisArg, ...args) {\n  const target = Object(thisArg);\n  const key = Symbol('fn');\n  target[key] = fn;\n  try {\n    return target[key](...args);\n  } finally {\n    delete target[key];\n  }\n}\n",
          tests: `
test('does not use call, apply, bind or Reflect.apply', () => {
  expect(/\\.(call|apply|bind)\\b|Reflect\\.apply/.test(source)).toBe(false);
});

test('sets this and passes arguments', () => {
  function describe2(greeting, mark) { return greeting + ', ' + this.name + mark; }
  expect(myCall(describe2, { name: 'Ann' }, 'Hi', '!')).toBe('Hi, Ann!');
});

test('leaves no extra keys on thisArg', () => {
  const ctx = { a: 1 };
  myCall(function () { return this.a; }, ctx);
  expect(Reflect.ownKeys(ctx)).toEqual(['a']);
});

test('boxes primitive thisArg', () => {
  expect(myCall(function () { return this.toFixed(1); }, 2)).toBe('2.0');
});

test('works when thisArg already has a same-named property', () => {
  const ctx = { fn: 'keep me' };
  expect(myCall(function () { return this.fn; }, ctx)).toBe('keep me');
  expect(ctx.fn).toBe('keep me');
});
`,
          hints: [
            {
              ru: 'Вызов `obj.method()` задаёт `this = obj`. Временно положите `fn` в `thisArg` под уникальным ключом `Symbol()` и удалите его в `finally`.',
              en: 'Calling `obj.method()` sets `this = obj`. Temporarily put `fn` on `thisArg` under a unique `Symbol()` key and delete it in `finally`.',
            },
          ],
        },
      ],
    },
    {
      id: 'arrow-functions',
      title: { ru: 'Стрелочные функции', en: 'Arrow functions' },
      summary: {
        ru: 'Лексический this и arguments, отсутствие new и prototype, когда стрелка не подходит, стрелки в полях класса.',
        en: 'Lexical this and arguments, no new and no prototype, when not to use an arrow, class field arrows.',
      },
      sources: [
        { title: 'MDN — Arrow function expressions', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions' },
        { title: 'javascript.info — Arrow functions revisited', url: 'https://javascript.info/arrow-functions' },
      ],
      quiz: [
        {
          id: 'arrow-method',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код в модуле?\n\n```js\nconst counter = {\n  count: 10,\n  get: () => this?.count,\n};\nconsole.log(counter.get());\n```',
            en: 'What does the code print in a module?\n\n```js\nconst counter = {\n  count: 10,\n  get: () => this?.count,\n};\nconsole.log(counter.get());\n```',
          },
          options: [
            { id: 'a', text: '`10`' },
            { id: 'b', text: '`undefined`' },
            { id: 'c', text: { ru: 'Ошибку `TypeError`', en: 'A `TypeError`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Стрелка берёт `this` из области вокруг литерала объекта — верхнего уровня модуля, где `this` равен `undefined`. Вызов через `counter.` на стрелку не влияет.',
            en: 'The arrow takes `this` from the scope around the object literal — the module top level, where `this` is `undefined`. Calling it through `counter.` does not affect an arrow.',
          },
          difficulty: 1,
        },
        {
          id: 'arrow-new',
          kind: 'multiple',
          prompt: {
            ru: 'Что верно для стрелочной функции `const f = () => {}`?',
            en: 'What is true for the arrow function `const f = () => {}`?',
          },
          options: [
            { id: 'a', text: { ru: '`new f()` бросает `TypeError`', en: '`new f()` throws a `TypeError`' } },
            { id: 'b', text: { ru: '`f.prototype` равно `undefined`', en: '`f.prototype` is `undefined`' } },
            { id: 'c', text: { ru: 'Внутри неё есть собственный `arguments`', en: 'It has its own `arguments`' } },
            { id: 'd', text: { ru: '`typeof f` равно `"function"`', en: '`typeof f` is `"function"`' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Стрелка — обычный вызываемый объект (`typeof` даёт `"function"`), но без `[[Construct]]` и без `prototype`. Собственного `arguments` у неё нет: используется `arguments` внешней функции.',
            en: 'An arrow is a callable object (`typeof` gives `"function"`) but has no `[[Construct]]` and no `prototype`. It has no own `arguments`: the enclosing function\'s is used.',
          },
          difficulty: 1,
        },
        {
          id: 'arrow-object-literal',
          kind: 'single',
          prompt: {
            ru: 'Что вернёт `(() => { value: 1 })()`?',
            en: 'What does `(() => { value: 1 })()` return?',
          },
          options: [
            { id: 'a', text: '`{ value: 1 }`' },
            { id: 'b', text: '`undefined`' },
            { id: 'c', text: '`1`' },
            { id: 'd', text: { ru: '`SyntaxError`', en: '`SyntaxError`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Фигурные скобки после `=>` читаются как тело функции, а `value:` — как метка инструкции `1`. Возврата нет, поэтому результат `undefined`. Объект нужно обернуть в скобки: `() => ({ value: 1 })`.',
            en: 'The braces after `=>` are read as a function body, and `value:` as a label on the statement `1`. There is no return, so the result is `undefined`. Wrap the object in parentheses: `() => ({ value: 1 })`.',
          },
          difficulty: 2,
        },
        {
          id: 'class-field-arrow',
          kind: 'multiple',
          prompt: {
            ru: 'Что верно для `class A { handle = () => this.x; }`?',
            en: 'What is true for `class A { handle = () => this.x; }`?',
          },
          options: [
            { id: 'a', text: { ru: '`handle` сохраняет `this` после извлечения из экземпляра', en: '`handle` keeps `this` after being extracted from the instance' } },
            { id: 'b', text: { ru: 'Каждый экземпляр получает свою функцию `handle`', en: 'Each instance gets its own `handle` function' } },
            { id: 'c', text: { ru: '`handle` лежит на `A.prototype`', en: '`handle` lives on `A.prototype`' } },
            { id: 'd', text: { ru: 'Подкласс может вызвать `super.handle()`', en: 'A subclass can call `super.handle()`' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Поле инициализируется в каждом экземпляре, и стрелка захватывает этот экземпляр как `this`. Поэтому функция собственная для каждого объекта и не лежит на прототипе, а `super.handle` её не найдёт.',
            en: 'The field is initialized on each instance and the arrow captures that instance as `this`. So the function is per object and not on the prototype, and `super.handle` cannot find it.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'greeter',
          title: { ru: 'Колбэк внутри метода', en: 'A callback inside a method' },
          description: {
            ru: '`createGreeter(name)` возвращает объект с полем `name` и методом `greetAll(list)`, который должен вернуть массив строк `"<name> greets <item>"`. В стартовом коде колбэк `map` теряет `this`. Исправьте метод так, чтобы он читал `this.name` (изменение `name` у объекта должно влиять на результат).',
            en: '`createGreeter(name)` returns an object with a `name` field and a `greetAll(list)` method that must return an array of `"<name> greets <item>"` strings. In the starter the `map` callback loses `this`. Fix the method so that it reads `this.name` (changing the object\'s `name` must affect the result).',
          },
          difficulty: 1,
          language: 'javascript',
          starter:
            "function createGreeter(name) {\n  return {\n    name,\n    greetAll(list) {\n      return list.map(function (item) {\n        return this.name + ' greets ' + item;\n      });\n    },\n  };\n}\n",
          solution:
            "function createGreeter(name) {\n  return {\n    name,\n    greetAll(list) {\n      return list.map((item) => this.name + ' greets ' + item);\n    },\n  };\n}\n",
          tests: `
test('greets everyone', () => {
  expect(createGreeter('Ann').greetAll(['Bob', 'Eve'])).toEqual(['Ann greets Bob', 'Ann greets Eve']);
});

test('reads the current name through this', () => {
  const greeter = createGreeter('Ann');
  greeter.name = 'Kate';
  expect(greeter.greetAll(['Bob'])).toEqual(['Kate greets Bob']);
});
`,
          hints: [
            {
              ru: 'Стрелочный колбэк берёт `this` метода `greetAll`.',
              en: 'An arrow callback takes `this` from the `greetAll` method.',
            },
          ],
        },
      ],
    },
    {
      id: 'higher-order-functions',
      title: { ru: 'Функции высшего порядка', en: 'Higher-order functions' },
      summary: {
        ru: 'Функции как значения, частичное применение, каррирование, композиция, обёртки, debounce и throttle.',
        en: 'Functions as values, partial application, currying, composition, wrappers, debounce and throttle.',
      },
      sources: [
        { title: 'MDN — First-class function', url: 'https://developer.mozilla.org/en-US/docs/Glossary/First-class_Function' },
        { title: 'javascript.info — Currying', url: 'https://javascript.info/currying-partials' },
        { title: 'javascript.info — Decorators and forwarding, call/apply', url: 'https://javascript.info/call-apply-decorators' },
      ],
      quiz: [
        {
          id: 'curry-vs-partial',
          kind: 'single',
          prompt: {
            ru: 'Чем каррирование отличается от частичного применения?',
            en: 'How does currying differ from partial application?',
          },
          options: [
            { id: 'a', text: { ru: 'Каррирование превращает функцию в цепочку вызовов, частичное применение фиксирует часть аргументов один раз', en: 'Currying turns a function into a chain of calls; partial application fixes some arguments once' } },
            { id: 'b', text: { ru: 'Это синонимы', en: 'They are synonyms' } },
            { id: 'c', text: { ru: 'Частичное применение работает только с `bind`', en: 'Partial application works only with `bind`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Каррированная функция принимает аргументы порциями, пока их не станет достаточно. Частичное применение один раз фиксирует часть аргументов и возвращает функцию от остальных; `bind` — лишь один из способов это сделать.',
            en: 'A curried function takes arguments in portions until there are enough. Partial application fixes some arguments once and returns a function of the rest; `bind` is just one way to do it.',
          },
          difficulty: 1,
        },
        {
          id: 'fn-length',
          kind: 'single',
          prompt: {
            ru: 'Что выведет `console.log(((a, b = 2, c) => {}).length)`?',
            en: 'What does `console.log(((a, b = 2, c) => {}).length)` print?',
          },
          options: [
            { id: 'a', text: '`3`' },
            { id: 'b', text: '`2`' },
            { id: 'c', text: '`1`' },
            { id: 'd', text: '`0`' },
          ],
          correct: ['c'],
          explanation: {
            ru: '`length` считает параметры до первого со значением по умолчанию (или rest). Здесь это только `a`. Поэтому каррирование по `fn.length` ломается на необязательных параметрах.',
            en: '`length` counts parameters before the first one with a default (or a rest). Here that is only `a`. That is why currying by `fn.length` breaks with optional parameters.',
          },
          difficulty: 2,
        },
        {
          id: 'compose-order',
          kind: 'single',
          prompt: {
            ru: 'Что вернёт код?\n\n```js\nconst compose = (...fns) => (x) => fns.reduceRight((v, f) => f(v), x);\nconst inc = (x) => x + 1;\nconst double = (x) => x * 2;\nconsole.log(compose(inc, double)(5));\n```',
            en: 'What does the code return?\n\n```js\nconst compose = (...fns) => (x) => fns.reduceRight((v, f) => f(v), x);\nconst inc = (x) => x + 1;\nconst double = (x) => x * 2;\nconsole.log(compose(inc, double)(5));\n```',
          },
          options: [
            { id: 'a', text: '`11`' },
            { id: 'b', text: '`12`' },
            { id: 'c', text: '`10`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`compose` применяет функции справа налево: сначала `double(5) = 10`, затем `inc(10) = 11`. Ответ 12 получился бы у `pipe(inc, double)`.',
            en: '`compose` applies functions right to left: first `double(5) = 10`, then `inc(10) = 11`. The answer 12 would come from `pipe(inc, double)`.',
          },
          difficulty: 1,
        },
        {
          id: 'debounce-vs-throttle',
          kind: 'multiple',
          prompt: {
            ru: 'Где уместен **debounce**, а не throttle?',
            en: 'Where is **debounce** appropriate rather than throttle?',
          },
          options: [
            { id: 'a', text: { ru: 'Запрос подсказок после окончания ввода', en: 'Fetching suggestions after typing stops' } },
            { id: 'b', text: { ru: 'Автосохранение черновика после паузы', en: 'Autosaving a draft after a pause' } },
            { id: 'c', text: { ru: 'Обновление индикатора прокрутки во время скролла', en: 'Updating a scroll indicator while scrolling' } },
            { id: 'd', text: { ru: 'Отправка координат при перетаскивании не чаще раза в 100 мс', en: 'Sending drag coordinates at most every 100 ms' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Debounce ждёт паузы и выполняется один раз после серии событий — это ввод и автосохранение. Индикатор прокрутки и координаты должны обновляться регулярно во время серии, для этого нужен throttle.',
            en: 'Debounce waits for a pause and runs once after a burst — that fits typing and autosave. A scroll indicator and drag coordinates must update regularly during the burst, which is throttle.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'curry-arity',
          title: { ru: 'Каррирование с арностью', en: 'Curry with an arity' },
          description: {
            ru: 'Напишите `curry(fn, arity = fn.length)`. Каррированная функция накапливает аргументы (по одному или несколько за вызов) и вызывает `fn`, когда их набралось не меньше `arity`. Каждая частично применённая функция независима: её можно переиспользовать.',
            en: 'Write `curry(fn, arity = fn.length)`. The curried function accumulates arguments (one or several per call) and calls `fn` once there are at least `arity` of them. Every partially applied function is independent and can be reused.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function curry(fn, arity = fn.length) {\n  return (...args) => fn(...args);\n}\n',
          solution:
            'function curry(fn, arity = fn.length) {\n  return function curried(...args) {\n    if (args.length >= arity) return fn.apply(this, args);\n    return (...more) => curried.apply(this, [...args, ...more]);\n  };\n}\n',
          tests: `
const add3 = (a, b, c) => a + b + c;

test('one argument at a time', () => {
  expect(curry(add3)(1)(2)(3)).toBe(6);
});

test('several arguments per call', () => {
  expect(curry(add3)(1, 2)(3)).toBe(6);
  expect(curry(add3)(1)(2, 3)).toBe(6);
  expect(curry(add3)(1, 2, 3)).toBe(6);
});

test('partial functions are reusable', () => {
  const add1 = curry(add3)(1);
  expect(add1(2)(3)).toBe(6);
  expect(add1(10)(20)).toBe(31);
});

test('explicit arity for default parameters', () => {
  const volume = (a, b = 1, c = 1) => a * b * c;
  expect(curry(volume, 3)(2)(3)(4)).toBe(24);
});
`,
          hints: [
            {
              ru: 'Не мутируйте общий массив аргументов: создавайте новый `[...args, ...more]` на каждом шаге.',
              en: 'Do not mutate a shared argument array: create a new `[...args, ...more]` at every step.',
            },
          ],
        },
        {
          id: 'compose',
          title: { ru: 'Композиция функций', en: 'Function composition' },
          description: {
            ru: 'Напишите `compose(...fns)`: `compose(f, g, h)(...args)` равно `f(g(h(...args)))`. Самая правая функция может принимать несколько аргументов, остальные — один. `compose()` без функций возвращает тождественную функцию (первый аргумент).',
            en: 'Write `compose(...fns)`: `compose(f, g, h)(...args)` equals `f(g(h(...args)))`. The rightmost function may take several arguments, the others take one. `compose()` with no functions returns the identity function (the first argument).',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function compose(...fns) {\n  return (x) => fns.reduce((value, fn) => fn(value), x);\n}\n',
          solution:
            'function compose(...fns) {\n  if (fns.length === 0) return (x) => x;\n  return (...args) => {\n    const last = fns[fns.length - 1];\n    return fns.slice(0, -1).reduceRight((value, fn) => fn(value), last(...args));\n  };\n}\n',
          tests: `
const inc = (x) => x + 1;
const double = (x) => x * 2;

test('applies right to left', () => {
  expect(compose(inc, double)(5)).toBe(11);
  expect(compose(double, inc)(5)).toBe(12);
});

test('the rightmost function takes several arguments', () => {
  const sum = (a, b) => a + b;
  expect(compose(double, sum)(2, 3)).toBe(10);
});

test('no functions is identity', () => {
  expect(compose()(7)).toBe(7);
});
`,
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'timer-this',
      kind: 'single',
      prompt: {
        ru: 'Какой из вариантов `start` увеличит `this.ticks` экземпляра через секунду?\n\n```js\nclass Clock {\n  ticks = 0;\n  start() { /* ? */ }\n}\n```',
        en: 'Which `start` body increments the instance\'s `this.ticks` after a second?\n\n```js\nclass Clock {\n  ticks = 0;\n  start() { /* ? */ }\n}\n```',
      },
      options: [
        { id: 'a', text: '`setTimeout(function () { this.ticks++; }, 1000);`' },
        { id: 'b', text: '`setTimeout(() => { this.ticks++; }, 1000);`' },
        { id: 'c', text: '`setTimeout(this.ticks++, 1000);`' },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Стрелка берёт `this` метода `start`, то есть экземпляр. Обычная функция вызывается таймером без получателя, и в теле класса (строгий режим) `this` будет `undefined`. Третий вариант увеличивает счётчик сразу и передаёт число вместо функции.',
        en: 'The arrow takes `this` from `start`, which is the instance. A regular function is called by the timer without a receiver, and in a class body (strict mode) `this` is `undefined`. The third option increments right away and passes a number instead of a function.',
      },
      difficulty: 1,
    },
    {
      id: 'wrapper-this',
      kind: 'single',
      prompt: {
        ru: 'Почему универсальная обёртка вроде `once` или `debounce` должна возвращать обычную функцию, а не стрелку?',
        en: 'Why must a generic wrapper such as `once` or `debounce` return a regular function rather than an arrow?',
      },
      options: [
        { id: 'a', text: { ru: 'Чтобы получить `this` вызывающего кода и передать его через `fn.apply(this, args)`', en: 'To receive the caller\'s `this` and forward it with `fn.apply(this, args)`' } },
        { id: 'b', text: { ru: 'Стрелки нельзя хранить в замыкании', en: 'Arrows cannot be kept in a closure' } },
        { id: 'c', text: { ru: 'Стрелки не принимают rest-параметры', en: 'Arrows do not accept rest parameters' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Если обёртку вызовут как метод, её `this` должен дойти до исходной функции. У стрелки `this` фиксирован в месте создания обёртки. Хранить стрелки в замыканиях и использовать rest-параметры можно.',
        en: 'If the wrapper is called as a method, its `this` must reach the original function. An arrow\'s `this` is fixed where the wrapper was created. Arrows can be kept in closures and do accept rest parameters.',
      },
      difficulty: 2,
    },
    {
      id: 'bind-partial-this',
      kind: 'single',
      prompt: {
        ru: 'Что выведет код?\n\n```js\nconst calc = {\n  base: 10,\n  add(a, b) { return this.base + a + b; },\n};\nconst add5 = calc.add.bind({ base: 100 }, 5);\nconst other = { base: 1, add5 };\nconsole.log(other.add5(1));\n```',
        en: 'What does the code print?\n\n```js\nconst calc = {\n  base: 10,\n  add(a, b) { return this.base + a + b; },\n};\nconst add5 = calc.add.bind({ base: 100 }, 5);\nconst other = { base: 1, add5 };\nconsole.log(other.add5(1));\n```',
      },
      options: [
        { id: 'a', text: '`106`' },
        { id: 'b', text: '`16`' },
        { id: 'c', text: '`7`' },
        { id: 'd', text: '`NaN`' },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Явная привязка сильнее неявной: вызов как метода `other` не меняет привязанный `this = { base: 100 }`. Аргументы: привязанный `5` и переданный `1`, итого `100 + 5 + 1`.',
        en: 'Explicit binding beats implicit binding: calling it as a method of `other` does not change the bound `this = { base: 100 }`. The arguments are the bound `5` and the passed `1`, giving `100 + 5 + 1`.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'debounce',
      title: { ru: 'Debounce с отменой', en: 'Debounce with cancel' },
      description: {
        ru: 'Напишите `debounce(fn, ms)`. Возвращённая функция откладывает вызов `fn` на `ms` миллисекунд после последнего вызова; `fn` получает аргументы и `this` последнего вызова. У возвращённой функции есть метод `cancel()`, отменяющий отложенный вызов.',
        en: 'Write `debounce(fn, ms)`. The returned function delays calling `fn` until `ms` milliseconds after the last call; `fn` receives the arguments and `this` of the last call. The returned function has a `cancel()` method that drops the pending call.',
      },
      difficulty: 2,
      language: 'javascript',
      starter: 'function debounce(fn, ms) {\n  const debounced = (...args) => fn(...args);\n  debounced.cancel = () => {};\n  return debounced;\n}\n',
      solution: `function debounce(fn, ms) {
  let timer = null;
  function debounced(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      fn.apply(this, args);
    }, ms);
  }
  debounced.cancel = () => {
    clearTimeout(timer);
    timer = null;
  };
  return debounced;
}
`,
      tests: `
test('runs once after the calls stop, with the last arguments', async () => {
  const spy = fn();
  const debounced = debounce(spy, 30);
  debounced(1);
  debounced(2);
  debounced(3);
  await sleep(10);
  expect(spy).toHaveBeenCalledTimes(0);
  await sleep(60);
  expect(spy).toHaveBeenCalledTimes(1);
  expect(spy).toHaveBeenCalledWith(3);
});

test('keeps this of the call', async () => {
  let seen;
  const obj = { name: 'obj', save: debounce(function () { seen = this; }, 10) };
  obj.save();
  await sleep(40);
  expect(seen).toBe(obj);
});

test('cancel drops the pending call', async () => {
  const spy = fn();
  const debounced = debounce(spy, 20);
  debounced();
  debounced.cancel();
  await sleep(50);
  expect(spy).toHaveBeenCalledTimes(0);
});
`,
      hints: [
        {
          ru: 'Храните таймер в замыкании, сбрасывайте его через `clearTimeout` при каждом вызове и используйте стрелку внутри `setTimeout`, чтобы сохранить `this`.',
          en: 'Keep the timer in the closure, reset it with `clearTimeout` on every call and use an arrow inside `setTimeout` to keep `this`.',
        },
      ],
    },
    {
      id: 'throttle',
      title: { ru: 'Throttle с последним вызовом', en: 'Throttle with a trailing call' },
      description: {
        ru: 'Напишите `throttle(fn, ms)`. Первый вызов выполняет `fn` сразу и открывает окно в `ms` миллисекунд. Вызовы внутри окна не выполняются, но последний из них запоминается и выполняется в конце окна (с его аргументами и `this`), открывая новое окно. Если в окне вызовов не было, следующий вызов снова выполняется сразу.',
        en: 'Write `throttle(fn, ms)`. The first call runs `fn` immediately and opens a window of `ms` milliseconds. Calls inside the window do not run, but the last one is remembered and runs at the end of the window (with its arguments and `this`), opening a new window. If there were no calls in a window, the next call runs immediately again.',
      },
      difficulty: 3,
      language: 'javascript',
      starter: 'function throttle(fn, ms) {\n  return fn;\n}\n',
      solution: `function throttle(fn, ms) {
  let timer = null;
  let pending = null;
  const openWindow = () => {
    timer = setTimeout(() => {
      if (pending) {
        const { context, args } = pending;
        pending = null;
        fn.apply(context, args);
        openWindow();
      } else {
        timer = null;
      }
    }, ms);
  };
  return function (...args) {
    if (timer === null) {
      fn.apply(this, args);
      openWindow();
    } else {
      pending = { context: this, args };
    }
  };
}
`,
      tests: `
test('runs the first call immediately', () => {
  const spy = fn();
  throttle(spy, 50)('a');
  expect(spy).toHaveBeenCalledWith('a');
});

test('skips calls inside the window and runs the last one at its end', async () => {
  const spy = fn();
  const throttled = throttle(spy, 50);
  throttled(1);
  throttled(2);
  throttled(3);
  expect(spy).toHaveBeenCalledTimes(1);
  await sleep(80);
  expect(spy).toHaveBeenCalledTimes(2);
  expect(spy.mock.calls[1]).toEqual([3]);
});

test('runs immediately again after a quiet window', async () => {
  const spy = fn();
  const throttled = throttle(spy, 30);
  throttled(1);
  await sleep(60);
  throttled(2);
  expect(spy).toHaveBeenCalledTimes(2);
  expect(spy.mock.calls[1]).toEqual([2]);
});

test('keeps this of the trailing call', async () => {
  let seen;
  const throttled = throttle(function () { seen = this; }, 20);
  const a = { throttled };
  const b = { throttled };
  a.throttled();
  b.throttled();
  await sleep(50);
  expect(seen).toBe(b);
});
`,
      hints: [
        {
          ru: 'Состояния два: окно открыто (`timer` не `null`) и есть отложенный вызов (`pending`). В конце окна выполните отложенный вызов и откройте окно заново.',
          en: 'There are two pieces of state: the window is open (`timer` is not `null`) and there is a pending call (`pending`). At the end of the window run the pending call and open a new window.',
        },
      ],
    },
  ],
};
