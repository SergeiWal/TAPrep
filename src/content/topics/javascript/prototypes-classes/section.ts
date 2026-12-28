import type { SectionDef } from '../../../types';

export const prototypesClasses: SectionDef = {
  id: 'prototypes-classes',
  title: { ru: 'Прототипы и классы', en: 'Prototypes and classes' },
  summary: {
    ru: 'Цепочка прототипов, функции-конструкторы и new, instanceof, классы, наследование, приватные и статические члены.',
    en: 'The prototype chain, constructor functions and new, instanceof, classes, inheritance, private and static members.',
  },
  articles: [
    {
      id: 'prototype-chain',
      title: { ru: 'Цепочка прототипов', en: 'The prototype chain' },
      summary: {
        ru: '[[Prototype]], __proto__ и prototype, поиск и запись свойств, собственные и унаследованные свойства, Object.create(null).',
        en: '[[Prototype]], __proto__ vs prototype, property lookup and writes, own vs inherited properties, Object.create(null).',
      },
      sources: [
        { title: 'MDN — Inheritance and the prototype chain', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Inheritance_and_the_prototype_chain' },
        { title: 'javascript.info — Prototypal inheritance', url: 'https://javascript.info/prototype-inheritance' },
        { title: 'javascript.info — Prototype methods, objects without __proto__', url: 'https://javascript.info/prototype-methods' },
      ],
      quiz: [
        {
          id: 'shadow-on-write',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nconst base = { count: 1 };\nconst child = Object.create(base);\nchild.count += 1;\nconsole.log(base.count, child.count);\n```',
            en: 'What does the code print?\n\n```js\nconst base = { count: 1 };\nconst child = Object.create(base);\nchild.count += 1;\nconsole.log(base.count, child.count);\n```',
          },
          options: [
            { id: 'a', text: '`1 2`' },
            { id: 'b', text: '`2 2`' },
            { id: 'c', text: '`1 1`' },
            { id: 'd', text: '`2 1`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Чтение `child.count` находит 1 в прототипе, а запись создаёт собственное свойство `child.count = 2`. Присваивание по цепочке не поднимается, поэтому `base.count` остаётся 1.',
            en: 'Reading `child.count` finds 1 on the prototype, and the write creates an own property `child.count = 2`. Assignment does not travel up the chain, so `base.count` stays 1.',
          },
          difficulty: 1,
        },
        {
          id: 'shared-array',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nconst proto = { items: [] };\nconst a = Object.create(proto);\nconst b = Object.create(proto);\na.items.push(1);\nconsole.log(b.items.length);\n```',
            en: 'What does the code print?\n\n```js\nconst proto = { items: [] };\nconst a = Object.create(proto);\nconst b = Object.create(proto);\na.items.push(1);\nconsole.log(b.items.length);\n```',
          },
          options: [
            { id: 'a', text: '`0`' },
            { id: 'b', text: '`1`' },
            { id: 'c', text: { ru: 'Ошибку `TypeError`', en: 'A `TypeError`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`a.items.push` ничего не присваивает: он читает массив из прототипа и изменяет его. Массив один на всех наследников, поэтому `b` видит элемент.',
            en: '`a.items.push` assigns nothing: it reads the array from the prototype and mutates it. There is one array for all heirs, so `b` sees the element.',
          },
          difficulty: 2,
        },
        {
          id: 'proto-vs-prototype',
          kind: 'multiple',
          prompt: {
            ru: 'Дано `function F() {}` и `const f = new F()`. Какие выражения истинны?',
            en: 'Given `function F() {}` and `const f = new F()`, which expressions are true?',
          },
          options: [
            { id: 'a', text: '`Object.getPrototypeOf(f) === F.prototype`' },
            { id: 'b', text: '`f.prototype === F.prototype`' },
            { id: 'c', text: '`Object.getPrototypeOf(F) === Function.prototype`' },
            { id: 'd', text: '`f.__proto__ === F`' },
          ],
          correct: ['a', 'c'],
          explanation: {
            ru: 'Прототип экземпляра — `F.prototype`, а прототип самой функции — `Function.prototype`. У экземпляра нет свойства `prototype` (это `undefined`), а `__proto__` указывает на `F.prototype`, а не на `F`.',
            en: 'The instance\'s prototype is `F.prototype`, and the function\'s own prototype is `Function.prototype`. The instance has no `prototype` property (it is `undefined`), and `__proto__` points to `F.prototype`, not to `F`.',
          },
          difficulty: 2,
        },
        {
          id: 'in-vs-hasown',
          kind: 'multiple',
          prompt: {
            ru: 'Дано `const o = Object.create({ inherited: 1 }); o.own = 2;`. Какие выражения истинны?',
            en: 'Given `const o = Object.create({ inherited: 1 }); o.own = 2;`, which expressions are true?',
          },
          options: [
            { id: 'a', text: "`'inherited' in o`" },
            { id: 'b', text: "`Object.hasOwn(o, 'inherited')`" },
            { id: 'c', text: "`Object.keys(o).includes('inherited')`" },
            { id: 'd', text: "`Object.hasOwn(o, 'own')`" },
          ],
          correct: ['a', 'd'],
          explanation: {
            ru: '`in` проверяет всю цепочку, а `Object.hasOwn` и `Object.keys` — только собственные свойства. Поэтому `inherited` виден только через `in`.',
            en: '`in` checks the whole chain, while `Object.hasOwn` and `Object.keys` look only at own properties. So `inherited` is visible only through `in`.',
          },
          difficulty: 1,
        },
        {
          id: 'null-proto',
          kind: 'single',
          prompt: {
            ru: 'Что вернёт `Object.create(null).toString`?',
            en: 'What does `Object.create(null).toString` return?',
          },
          options: [
            { id: 'a', text: '`undefined`' },
            { id: 'b', text: { ru: 'Функцию `Object.prototype.toString`', en: 'The `Object.prototype.toString` function' } },
            { id: 'c', text: { ru: 'Ошибку `TypeError`', en: 'A `TypeError`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'У объекта без прототипа цепочка сразу заканчивается на `null`, поэтому `toString` не найден и чтение даёт `undefined`. Ошибка была бы только при попытке его вызвать.',
            en: 'An object without a prototype has a chain that ends at `null` right away, so `toString` is not found and reading gives `undefined`. Only calling it would throw.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'find-owner',
          title: { ru: 'Где лежит свойство', en: 'Where a property lives' },
          description: {
            ru: 'Напишите `findOwner(obj, key)`, которая возвращает объект из цепочки прототипов `obj` (включая сам `obj`), у которого `key` — собственное свойство, или `null`, если такого нет. Объекты без прототипа тоже должны работать.',
            en: 'Write `findOwner(obj, key)` that returns the object in `obj`\'s prototype chain (including `obj` itself) that has `key` as an own property, or `null` if there is none. Objects without a prototype must work too.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function findOwner(obj, key) {\n  return key in obj ? obj : null;\n}\n',
          solution:
            'function findOwner(obj, key) {\n  let current = obj;\n  while (current !== null) {\n    if (Object.hasOwn(current, key)) return current;\n    current = Object.getPrototypeOf(current);\n  }\n  return null;\n}\n',
          tests: `
const grand = { a: 1 };
const parent = Object.create(grand);
parent.b = 2;
const child = Object.create(parent);
child.c = 3;

test('finds own properties', () => {
  expect(findOwner(child, 'c')).toBe(child);
});

test('finds inherited properties on the right link', () => {
  expect(findOwner(child, 'b')).toBe(parent);
  expect(findOwner(child, 'a')).toBe(grand);
  expect(findOwner(child, 'toString')).toBe(Object.prototype);
});

test('returns null when missing', () => {
  expect(findOwner(child, 'missing')).toBeNull();
});

test('works with null-prototype objects', () => {
  const dict = Object.create(null);
  dict.x = 1;
  expect(findOwner(dict, 'x')).toBe(dict);
  expect(findOwner(dict, 'toString')).toBeNull();
});
`,
          hints: [
            {
              ru: 'Идите по цепочке через `Object.getPrototypeOf` и проверяйте `Object.hasOwn` на каждом шаге.',
              en: 'Walk the chain with `Object.getPrototypeOf` and check `Object.hasOwn` at every step.',
            },
          ],
        },
      ],
    },
    {
      id: 'constructors-new',
      title: { ru: 'Конструкторы, new и instanceof', en: 'Constructors, new and instanceof' },
      summary: {
        ru: 'Шаги оператора new, возврат объекта из конструктора, new.target, constructor, алгоритм instanceof, наследование без классов.',
        en: 'The steps of new, returning an object from a constructor, new.target, constructor, the instanceof algorithm, inheritance without classes.',
      },
      sources: [
        { title: 'MDN — new operator', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new' },
        { title: 'MDN — instanceof', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/instanceof' },
        { title: 'javascript.info — F.prototype', url: 'https://javascript.info/function-prototype' },
      ],
      quiz: [
        {
          id: 'constructor-return',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nfunction A() {\n  this.x = 1;\n  return { x: 2 };\n}\nfunction B() {\n  this.x = 1;\n  return 3;\n}\nconsole.log(new A().x, new B().x);\n```',
            en: 'What does the code print?\n\n```js\nfunction A() {\n  this.x = 1;\n  return { x: 2 };\n}\nfunction B() {\n  this.x = 1;\n  return 3;\n}\nconsole.log(new A().x, new B().x);\n```',
          },
          options: [
            { id: 'a', text: '`1 1`' },
            { id: 'b', text: '`2 1`' },
            { id: 'c', text: '`2 3`' },
            { id: 'd', text: '`1 3`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Если конструктор возвращает объект, `new` отдаёт этот объект, поэтому `new A().x` равно 2. Возвращённый примитив игнорируется, и `new B()` возвращает созданный объект с `x = 1`.',
            en: 'If a constructor returns an object, `new` returns that object, so `new A().x` is 2. A returned primitive is ignored, and `new B()` returns the created object with `x = 1`.',
          },
          difficulty: 2,
        },
        {
          id: 'instanceof-prototype-swap',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nfunction F() {}\nconst f = new F();\nF.prototype = {};\nconsole.log(f instanceof F);\n```',
            en: 'What does the code print?\n\n```js\nfunction F() {}\nconst f = new F();\nF.prototype = {};\nconsole.log(f instanceof F);\n```',
          },
          options: [
            { id: 'a', text: '`true`' },
            { id: 'b', text: '`false`' },
          ],
          correct: ['b'],
          explanation: {
            ru: '`instanceof` ищет текущий `F.prototype` в цепочке `f`. Прототип `f` — старый объект, а `F.prototype` теперь новый, поэтому совпадения нет. На `f.constructor` оператор не смотрит.',
            en: '`instanceof` looks for the current `F.prototype` in `f`\'s chain. `f`\'s prototype is the old object, while `F.prototype` is now a new one, so there is no match. The operator does not look at `f.constructor`.',
          },
          difficulty: 2,
        },
        {
          id: 'not-constructible',
          kind: 'multiple',
          prompt: {
            ru: 'Вызов каких функций через `new` бросит `TypeError`?',
            en: 'Calling which functions with `new` throws a `TypeError`?',
          },
          options: [
            { id: 'a', text: '`const f = () => {}`' },
            { id: 'b', text: '`function f() {}`' },
            { id: 'c', text: '`const o = { f() {} }; o.f`' },
            { id: 'd', text: '`async function f() {}`' },
            { id: 'e', text: '`const f = function () {}`' },
          ],
          correct: ['a', 'c', 'd'],
          explanation: {
            ru: 'У стрелок, методов в сокращённой записи и асинхронных функций нет `[[Construct]]`. Объявления и выражения `function` — конструкторы.',
            en: 'Arrows, shorthand methods and async functions have no `[[Construct]]`. `function` declarations and expressions are constructors.',
          },
          difficulty: 2,
        },
        {
          id: 'primitive-instanceof',
          kind: 'single',
          prompt: {
            ru: 'Что выведет `console.log(\'abc\' instanceof String, new String(\'abc\') instanceof String)`?',
            en: 'What does `console.log(\'abc\' instanceof String, new String(\'abc\') instanceof String)` print?',
          },
          options: [
            { id: 'a', text: '`true true`' },
            { id: 'b', text: '`false true`' },
            { id: 'c', text: '`false false`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Для примитивов `instanceof` сразу возвращает `false`: у примитива нет цепочки прототипов, и временная обёртка при этой проверке не создаётся. Объект-обёртка `new String` — настоящий экземпляр.',
            en: 'For primitives `instanceof` returns `false` right away: a primitive has no prototype chain and no temporary wrapper is created for this check. A `new String` wrapper object is a real instance.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'my-new',
          title: { ru: 'Свой оператор new', en: 'Your own new operator' },
          description: {
            ru: 'Напишите `myNew(Constructor, ...args)`, повторяющую `new Constructor(...args)` для функций-конструкторов: прототип нового объекта — `Constructor.prototype` (или `Object.prototype`, если это не объект), конструктор вызывается с `this` = новый объект, а если он вернул объект или функцию — результатом будет он. Оператор `new` использовать нельзя.',
            en: 'Write `myNew(Constructor, ...args)` that reproduces `new Constructor(...args)` for constructor functions: the new object\'s prototype is `Constructor.prototype` (or `Object.prototype` if that is not an object), the constructor is called with `this` = the new object, and if it returns an object or a function, that is the result. Do not use the `new` operator.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function myNew(Constructor, ...args) {\n  return Object.create(Constructor.prototype);\n}\n',
          solution: `function myNew(Constructor, ...args) {
  const proto = Constructor.prototype;
  const isObject = (v) => (typeof v === 'object' && v !== null) || typeof v === 'function';
  const instance = Object.create(isObject(proto) ? proto : Object.prototype);
  const result = Constructor.apply(instance, args);
  return isObject(result) ? result : instance;
}
`,
          tests: `
function User(name) { this.name = name; }
User.prototype.greet = function () { return 'Hi, ' + this.name; };

test('does not use the new operator', () => {
  expect(/\\bnew\\b/.test(source)).toBe(false);
});

test('creates an instance with the right prototype and state', () => {
  const user = myNew(User, 'Ann');
  expect(user.name).toBe('Ann');
  expect(user.greet()).toBe('Hi, Ann');
  expect(user instanceof User).toBe(true);
});

test('returns an object returned by the constructor', () => {
  function Factory() { this.ignored = true; return { made: true }; }
  expect(myNew(Factory)).toEqual({ made: true });
});

test('ignores a returned primitive', () => {
  function Num() { this.x = 1; return 42; }
  expect(myNew(Num)).toEqual({ x: 1 });
});

test('falls back to Object.prototype when prototype is not an object', () => {
  function Weird() { this.ok = true; }
  Weird.prototype = null;
  const obj = myNew(Weird);
  expect(Object.getPrototypeOf(obj)).toBe(Object.prototype);
  expect(obj.ok).toBe(true);
});
`,
          hints: [
            {
              ru: '`Object.create(proto)` создаёт объект с нужным прототипом, а `Constructor.apply(instance, args)` вызывает конструктор с этим `this`.',
              en: '`Object.create(proto)` creates an object with the right prototype, and `Constructor.apply(instance, args)` calls the constructor with that `this`.',
            },
          ],
        },
      ],
    },
    {
      id: 'classes',
      title: { ru: 'Классы и наследование', en: 'Classes and inheritance' },
      summary: {
        ru: 'Чем класс отличается от функции-конструктора, поля и порядок их инициализации, аксессоры, extends и super, наследование от встроенных классов.',
        en: 'How a class differs from a constructor function, fields and their initialization order, accessors, extends and super, extending built-ins.',
      },
      sources: [
        { title: 'MDN — Classes', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes' },
        { title: 'MDN — super', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/super' },
        { title: 'javascript.info — Class inheritance', url: 'https://javascript.info/class-inheritance' },
      ],
      quiz: [
        {
          id: 'class-call-without-new',
          kind: 'single',
          prompt: {
            ru: 'Что произойдёт при `class A {}` и вызове `A()`?',
            en: 'What happens with `class A {}` and the call `A()`?',
          },
          options: [
            { id: 'a', text: { ru: 'Вернётся `undefined`', en: 'It returns `undefined`' } },
            { id: 'b', text: { ru: 'Будет `TypeError`: класс нельзя вызвать без `new`', en: 'A `TypeError`: a class cannot be called without `new`' } },
            { id: 'c', text: { ru: 'Создастся экземпляр, как с `new`', en: 'An instance is created, as with `new`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Конструктор класса проверяет, что его вызвали через `new`, и иначе бросает `TypeError`. Обычная функция-конструктор при таком вызове просто выполнилась бы.',
            en: 'A class constructor checks that it was called with `new` and throws a `TypeError` otherwise. A plain constructor function would simply run in that case.',
          },
          difficulty: 1,
        },
        {
          id: 'super-before-this',
          kind: 'single',
          prompt: {
            ru: 'Что произойдёт при `new B()`?\n\n```js\nclass A {}\nclass B extends A {\n  constructor() {\n    this.x = 1;\n    super();\n  }\n}\n```',
            en: 'What happens on `new B()`?\n\n```js\nclass A {}\nclass B extends A {\n  constructor() {\n    this.x = 1;\n    super();\n  }\n}\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Создастся объект с `x = 1`', en: 'An object with `x = 1` is created' } },
            { id: 'b', text: { ru: '`ReferenceError`: обращение к `this` до `super()`', en: '`ReferenceError`: `this` accessed before `super()`' } },
            { id: 'c', text: { ru: '`SyntaxError` при разборе класса', en: '`SyntaxError` when parsing the class' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'В производном классе объект создаёт базовый конструктор при вызове `super()`. До этого `this` не инициализирован, и обращение бросает `ReferenceError` во время выполнения, а не при разборе.',
            en: 'In a derived class the object is created by the base constructor when `super()` runs. Before that `this` is uninitialized, and accessing it throws a `ReferenceError` at runtime, not at parse time.',
          },
          difficulty: 2,
        },
        {
          id: 'field-init-order',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nclass Base {\n  constructor() { console.log(this.describe()); }\n  describe() { return \'base\'; }\n}\nclass Child extends Base {\n  label = \'child\';\n  describe() { return this.label; }\n}\nnew Child();\n```',
            en: 'What does the code print?\n\n```js\nclass Base {\n  constructor() { console.log(this.describe()); }\n  describe() { return \'base\'; }\n}\nclass Child extends Base {\n  label = \'child\';\n  describe() { return this.label; }\n}\nnew Child();\n```',
          },
          options: [
            { id: 'a', text: '`base`' },
            { id: 'b', text: '`child`' },
            { id: 'c', text: '`undefined`' },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Метод переопределён, поэтому вызывается `Child.prototype.describe`. Но поля производного класса инициализируются только после возврата из `super()`, а базовый конструктор вызывает метод раньше — `label` ещё не задан.',
            en: 'The method is overridden, so `Child.prototype.describe` is called. But derived-class fields are initialized only after `super()` returns, and the base constructor calls the method earlier — `label` is not set yet.',
          },
          difficulty: 3,
        },
        {
          id: 'class-methods-enumerable',
          kind: 'multiple',
          prompt: {
            ru: 'Что верно для `class User { greet() {} }`?',
            en: 'What is true for `class User { greet() {} }`?',
          },
          options: [
            { id: 'a', text: { ru: '`greet` лежит на `User.prototype`', en: '`greet` lives on `User.prototype`' } },
            { id: 'b', text: { ru: '`greet` перечисляемый и попадёт в `for...in` по экземпляру', en: '`greet` is enumerable and shows up in `for...in` over an instance' } },
            { id: 'c', text: { ru: 'Тело класса выполняется в строгом режиме', en: 'The class body runs in strict mode' } },
            { id: 'd', text: { ru: '`typeof User` равно `"class"`', en: '`typeof User` is `"class"`' } },
          ],
          correct: ['a', 'c'],
          explanation: {
            ru: 'Методы класса определяются на прототипе как неперечисляемые, поэтому `for...in` их не видит. Тело класса всегда строгое. `typeof` класса — `"function"`.',
            en: 'Class methods are defined on the prototype as non-enumerable, so `for...in` does not see them. A class body is always strict. `typeof` of a class is `"function"`.',
          },
          difficulty: 1,
        },
        {
          id: 'super-method-this',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nclass A {\n  name() { return \'A:\' + this.tag; }\n}\nclass B extends A {\n  tag = \'b\';\n  name() { return super.name() + \'!\'; }\n}\nconsole.log(new B().name());\n```',
            en: 'What does the code print?\n\n```js\nclass A {\n  name() { return \'A:\' + this.tag; }\n}\nclass B extends A {\n  tag = \'b\';\n  name() { return super.name() + \'!\'; }\n}\nconsole.log(new B().name());\n```',
          },
          options: [
            { id: 'a', text: '`A:b!`' },
            { id: 'b', text: '`A:undefined!`' },
            { id: 'c', text: '`b!`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`super.name()` берёт метод из `A.prototype`, но вызывает его с текущим `this` — экземпляром `B`, у которого `tag = \'b\'`. К моменту вызова поле уже инициализировано.',
            en: '`super.name()` takes the method from `A.prototype` but calls it with the current `this` — the `B` instance, whose `tag` is `\'b\'`. By the time of the call the field is initialized.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'shapes',
          title: { ru: 'Иерархия фигур', en: 'A shape hierarchy' },
          description: {
            ru: 'Класс `Shape` уже дан. Допишите `Rectangle extends Shape` с конструктором `(width, height)`, именем `\'rectangle\'` и методом `area()`, и `Square extends Rectangle` с конструктором `(side)` и именем `\'square\'`. `Square` не должен объявлять свой `area`: он наследует его от `Rectangle`.',
            en: 'The `Shape` class is given. Complete `Rectangle extends Shape` with a `(width, height)` constructor, the name `\'rectangle\'` and an `area()` method, and `Square extends Rectangle` with a `(side)` constructor and the name `\'square\'`. `Square` must not declare its own `area`: it inherits it from `Rectangle`.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: `class Shape {
  constructor(name) {
    this.name = name;
  }
  area() {
    throw new Error('Not implemented');
  }
  describe() {
    return this.name + ' with area ' + this.area();
  }
  static compare(a, b) {
    return a.area() - b.area();
  }
}

class Rectangle extends Shape {
  // your code
}

class Square {
  // your code
}
`,
          solution: `class Shape {
  constructor(name) {
    this.name = name;
  }
  area() {
    throw new Error('Not implemented');
  }
  describe() {
    return this.name + ' with area ' + this.area();
  }
  static compare(a, b) {
    return a.area() - b.area();
  }
}

class Rectangle extends Shape {
  constructor(width, height) {
    super('rectangle');
    this.width = width;
    this.height = height;
  }
  area() {
    return this.width * this.height;
  }
}

class Square extends Rectangle {
  constructor(side) {
    super(side, side);
    this.name = 'square';
  }
}
`,
          tests: `
test('rectangle', () => {
  const r = new Rectangle(2, 5);
  expect(r.area()).toBe(10);
  expect(r.describe()).toBe('rectangle with area 10');
});

test('square inherits area from rectangle', () => {
  const s = new Square(3);
  expect(s.describe()).toBe('square with area 9');
  expect(Object.hasOwn(Square.prototype, 'area')).toBe(false);
});

test('instanceof chain', () => {
  const s = new Square(1);
  expect(s instanceof Square).toBe(true);
  expect(s instanceof Rectangle).toBe(true);
  expect(s instanceof Shape).toBe(true);
});

test('static methods are inherited', () => {
  expect(Square.compare(new Square(3), new Rectangle(2, 4))).toBe(1);
});

test('base area still throws', () => {
  expect(() => new Shape('x').area()).toThrow('Not implemented');
});
`,
          hints: [
            {
              ru: 'В конструкторе `Square` вызовите `super(side, side)` и только после этого меняйте `this.name`.',
              en: 'In the `Square` constructor call `super(side, side)` and only then change `this.name`.',
            },
          ],
        },
      ],
    },
    {
      id: 'private-static',
      title: { ru: 'Приватные и статические члены', en: 'Private and static members' },
      summary: {
        ru: 'Поля и методы #private, проверка #x in obj, статические члены и блоки, сравнение способов скрыть состояние.',
        en: '#private fields and methods, the #x in obj check, static members and blocks, comparing ways to hide state.',
      },
      sources: [
        { title: 'MDN — Private properties', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_properties' },
        { title: 'MDN — static', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/static' },
        { title: 'javascript.info — Private and protected properties and methods', url: 'https://javascript.info/private-protected-properties-methods' },
      ],
      quiz: [
        {
          id: 'private-reflection',
          kind: 'multiple',
          prompt: {
            ru: 'Дано `class A { #secret = 1; visible = 2; }` и `const a = new A()`. Что увидит поле `#secret`?',
            en: 'Given `class A { #secret = 1; visible = 2; }` and `const a = new A()`, what sees the `#secret` field?',
          },
          options: [
            { id: 'a', text: '`Object.keys(a)`' },
            { id: 'b', text: '`Reflect.ownKeys(a)`' },
            { id: 'c', text: '`JSON.stringify(a)`' },
            { id: 'd', text: { ru: 'Метод внутри тела класса `A`', en: 'A method inside the body of class `A`' } },
          ],
          correct: ['d'],
          explanation: {
            ru: 'Приватные имена — не свойства: их не возвращает ни одна функция рефлексии и не сериализует JSON. Доступ есть только у кода внутри тела класса.',
            en: 'Private names are not properties: no reflection function returns them and JSON does not serialize them. Only code inside the class body has access.',
          },
          difficulty: 1,
        },
        {
          id: 'private-per-class',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nclass Money {\n  #cents;\n  constructor(c) { this.#cents = c; }\n  equals(other) { return this.#cents === other.#cents; }\n}\nconsole.log(new Money(5).equals(new Money(5)));\n```',
            en: 'What does the code print?\n\n```js\nclass Money {\n  #cents;\n  constructor(c) { this.#cents = c; }\n  equals(other) { return this.#cents === other.#cents; }\n}\nconsole.log(new Money(5).equals(new Money(5)));\n```',
          },
          options: [
            { id: 'a', text: '`true`' },
            { id: 'b', text: '`false`' },
            { id: 'c', text: { ru: 'Ошибку `TypeError`', en: 'A `TypeError`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Приватность действует на уровне класса: код класса `Money` может читать `#cents` любого экземпляра `Money`. Оба значения равны 5.',
            en: 'Privacy is per class: the code of `Money` can read `#cents` of any `Money` instance. Both values are 5.',
          },
          difficulty: 2,
        },
        {
          id: 'private-missing',
          kind: 'single',
          prompt: {
            ru: 'Что произойдёт при `Money.prototype.equals.call({}, new Money(1))` для класса из предыдущего вопроса?',
            en: 'What happens on `Money.prototype.equals.call({}, new Money(1))` for the class from the previous question?',
          },
          options: [
            { id: 'a', text: { ru: 'Вернётся `false`', en: 'It returns `false`' } },
            { id: 'b', text: { ru: '`TypeError`: у объекта нет приватного поля', en: '`TypeError`: the object has no private field' } },
            { id: 'c', text: { ru: 'Вернётся `undefined`', en: 'It returns `undefined`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Чтение `this.#cents` у объекта без этого приватного поля бросает `TypeError`, а не возвращает `undefined`, как обычное отсутствующее свойство.',
            en: 'Reading `this.#cents` on an object without that private field throws a `TypeError` instead of returning `undefined` like a missing ordinary property.',
          },
          difficulty: 2,
        },
        {
          id: 'static-this',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nclass Model {\n  static create() { return new this(); }\n}\nclass User extends Model {}\nconsole.log(User.create() instanceof User);\n```',
            en: 'What does the code print?\n\n```js\nclass Model {\n  static create() { return new this(); }\n}\nclass User extends Model {}\nconsole.log(User.create() instanceof User);\n```',
          },
          options: [
            { id: 'a', text: '`true`' },
            { id: 'b', text: '`false`' },
            { id: 'c', text: { ru: 'Ошибку: статические методы не наследуются', en: 'An error: static methods are not inherited' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Статические методы наследуются, потому что `Object.getPrototypeOf(User) === Model`. В вызове `User.create()` значение `this` — `User`, поэтому создаётся экземпляр `User`.',
            en: 'Static methods are inherited because `Object.getPrototypeOf(User) === Model`. In the call `User.create()`, `this` is `User`, so a `User` instance is created.',
          },
          difficulty: 2,
        },
        {
          id: 'brand-check',
          kind: 'single',
          prompt: {
            ru: 'Чем `#x in obj` надёжнее, чем `obj instanceof Point`, для проверки, что объект создан классом `Point`?',
            en: 'Why is `#x in obj` more reliable than `obj instanceof Point` for checking that `Point` created the object?',
          },
          options: [
            { id: 'a', text: { ru: '`instanceof` смотрит на цепочку прототипов, которую можно подделать через `Object.create(Point.prototype)`', en: '`instanceof` checks the prototype chain, which `Object.create(Point.prototype)` can fake' } },
            { id: 'b', text: { ru: '`#x in obj` работает быстрее', en: '`#x in obj` is faster' } },
            { id: 'c', text: { ru: '`instanceof` не работает с классами', en: '`instanceof` does not work with classes' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Приватное поле появляется только у объектов, прошедших через конструктор класса, а прототип можно назначить любому объекту. `instanceof` с классами работает, но проверяет именно прототип.',
            en: 'A private field appears only on objects that went through the class constructor, while any object can be given the prototype. `instanceof` works with classes, but it checks the prototype.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'event-emitter',
          title: { ru: 'EventEmitter с приватным состоянием', en: 'EventEmitter with private state' },
          description: {
            ru: 'Напишите класс `EventEmitter` с методами `on(event, listener)` (возвращает функцию отписки), `off(event, listener)`, `once(event, listener)` и `emit(event, ...args)` (вызывает обработчики в порядке подписки и возвращает `true`, если они были). Обработчики храните в приватном поле: у экземпляра не должно быть собственных ключей. Отписка во время `emit` не должна мешать уже начатой рассылке.',
            en: 'Write an `EventEmitter` class with `on(event, listener)` (returns an unsubscribe function), `off(event, listener)`, `once(event, listener)` and `emit(event, ...args)` (calls listeners in subscription order and returns `true` if there were any). Keep listeners in a private field: the instance must have no own keys. Unsubscribing during `emit` must not disturb the emission already in progress.',
          },
          difficulty: 2,
          language: 'javascript',
          starter:
            'class EventEmitter {\n  constructor() {\n    this.listeners = {};\n  }\n  on(event, listener) {\n    (this.listeners[event] ||= []).push(listener);\n  }\n  off(event, listener) {}\n  once(event, listener) {}\n  emit(event, ...args) {\n    (this.listeners[event] || []).forEach((l) => l(...args));\n  }\n}\n',
          solution: `class EventEmitter {
  #listeners = new Map();

  on(event, listener) {
    if (!this.#listeners.has(event)) this.#listeners.set(event, []);
    this.#listeners.get(event).push(listener);
    return () => this.off(event, listener);
  }

  off(event, listener) {
    const list = this.#listeners.get(event);
    if (!list) return;
    const index = list.indexOf(listener);
    if (index !== -1) list.splice(index, 1);
  }

  once(event, listener) {
    const wrapper = (...args) => {
      this.off(event, wrapper);
      listener(...args);
    };
    return this.on(event, wrapper);
  }

  emit(event, ...args) {
    const list = this.#listeners.get(event);
    if (!list || list.length === 0) return false;
    for (const listener of [...list]) listener(...args);
    return true;
  }
}
`,
          tests: `
test('calls listeners with arguments in order', () => {
  const emitter = new EventEmitter();
  const calls = [];
  emitter.on('data', (x) => calls.push('a' + x));
  emitter.on('data', (x) => calls.push('b' + x));
  expect(emitter.emit('data', 1)).toBe(true);
  expect(calls).toEqual(['a1', 'b1']);
});

test('emit returns false without listeners', () => {
  expect(new EventEmitter().emit('nothing')).toBe(false);
});

test('off and the returned unsubscribe remove listeners', () => {
  const emitter = new EventEmitter();
  const a = fn();
  const b = fn();
  emitter.on('x', a);
  const unsubscribe = emitter.on('x', b);
  emitter.off('x', a);
  unsubscribe();
  emitter.emit('x');
  expect(a).toHaveBeenCalledTimes(0);
  expect(b).toHaveBeenCalledTimes(0);
});

test('once fires a single time', () => {
  const emitter = new EventEmitter();
  const spy = fn();
  emitter.once('ready', spy);
  emitter.emit('ready', 1);
  emitter.emit('ready', 2);
  expect(spy).toHaveBeenCalledTimes(1);
  expect(spy).toHaveBeenCalledWith(1);
});

test('unsubscribing during emit does not skip other listeners', () => {
  const emitter = new EventEmitter();
  const second = fn();
  let off;
  off = emitter.on('e', () => off());
  emitter.on('e', second);
  emitter.emit('e');
  expect(second).toHaveBeenCalledTimes(1);
});

test('state is private', () => {
  const emitter = new EventEmitter();
  emitter.on('x', () => {});
  expect(Reflect.ownKeys(emitter)).toEqual([]);
});
`,
          hints: [
            {
              ru: 'Используйте `#listeners = new Map()` и в `emit` перебирайте копию массива `[...list]`.',
              en: 'Use `#listeners = new Map()` and iterate over a copy `[...list]` in `emit`.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'class-vs-function-proto',
      kind: 'multiple',
      prompt: {
        ru: 'Дано `class B extends A {}`. Какие выражения истинны?',
        en: 'Given `class B extends A {}`, which expressions are true?',
      },
      options: [
        { id: 'a', text: '`Object.getPrototypeOf(B.prototype) === A.prototype`' },
        { id: 'b', text: '`Object.getPrototypeOf(B) === A`' },
        { id: 'c', text: '`B.prototype === A.prototype`' },
        { id: 'd', text: '`new B() instanceof A`' },
      ],
      correct: ['a', 'b', 'd'],
      explanation: {
        ru: '`extends` связывает и прототипы экземпляров (`B.prototype` → `A.prototype`), и сами конструкторы (`B` → `A`, ради статических членов). Объекты `prototype` разные — иначе методы `B` попадали бы в `A`.',
        en: '`extends` links both the instance prototypes (`B.prototype` → `A.prototype`) and the constructors themselves (`B` → `A`, for static members). The `prototype` objects are different — otherwise `B`\'s methods would leak into `A`.',
      },
      difficulty: 2,
    },
    {
      id: 'method-lookup-order',
      kind: 'single',
      prompt: {
        ru: 'Что выведет код?\n\n```js\nclass A { who() { return \'A\'; } }\nconst a = new A();\na.who = () => \'own\';\nA.prototype.who = () => \'patched\';\nconsole.log(a.who(), new A().who());\n```',
        en: 'What does the code print?\n\n```js\nclass A { who() { return \'A\'; } }\nconst a = new A();\na.who = () => \'own\';\nA.prototype.who = () => \'patched\';\nconsole.log(a.who(), new A().who());\n```',
      },
      options: [
        { id: 'a', text: '`own patched`' },
        { id: 'b', text: '`own A`' },
        { id: 'c', text: '`patched patched`' },
        { id: 'd', text: '`A A`' },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Собственное свойство `a.who` затеняет метод прототипа. Метод на `A.prototype` можно перезаписать присваиванием, и новый экземпляр найдёт уже изменённую версию.',
        en: 'The own property `a.who` shadows the prototype method. The method on `A.prototype` can be overwritten by assignment, and a new instance finds the patched version.',
      },
      difficulty: 2,
    },
    {
      id: 'private-proxy',
      kind: 'single',
      prompt: {
        ru: 'Что произойдёт?\n\n```js\nclass Counter {\n  #n = 0;\n  inc() { return ++this.#n; }\n}\nconst p = new Proxy(new Counter(), {});\np.inc();\n```',
        en: 'What happens?\n\n```js\nclass Counter {\n  #n = 0;\n  inc() { return ++this.#n; }\n}\nconst p = new Proxy(new Counter(), {});\np.inc();\n```',
      },
      options: [
        { id: 'a', text: { ru: 'Вернётся `1`', en: 'It returns `1`' } },
        { id: 'b', text: { ru: '`TypeError`: у прокси нет приватного поля', en: '`TypeError`: the proxy has no private field' } },
        { id: 'c', text: { ru: 'Вернётся `NaN`', en: 'It returns `NaN`' } },
      ],
      correct: ['b'],
      explanation: {
        ru: '`p.inc` находит метод через прототип цели, но вызывает его с `this = p`. У прокси нет слота `#n`, а приватные имена не проходят через ловушки, поэтому `this.#n` бросает `TypeError`.',
        en: '`p.inc` finds the method through the target\'s prototype but calls it with `this = p`. The proxy has no `#n` slot and private names do not go through traps, so `this.#n` throws a `TypeError`.',
      },
      difficulty: 3,
    },
  ],
  tasks: [
    {
      id: 'mixins',
      title: { ru: 'Примеси-фабрики классов', en: 'Class factory mixins' },
      description: {
        ru: 'Напишите две примеси — функции, принимающие базовый класс и возвращающие производный. `Timestamped(Base)` добавляет в конструктор поле `createdAt` (число, `Date.now()`), передавая все аргументы базовому конструктору. `Tagged(Base)` хранит теги в приватном поле и добавляет методы `addTag(tag)` (возвращает `this`), `hasTag(tag)` и геттер `tags` (отсортированный массив). Примеси должны комбинироваться: `class Doc extends Tagged(Timestamped(Base)) {}`.',
        en: 'Write two mixins — functions that take a base class and return a derived one. `Timestamped(Base)` adds a `createdAt` field (a number, `Date.now()`) in the constructor and passes every argument to the base constructor. `Tagged(Base)` keeps tags in a private field and adds `addTag(tag)` (returns `this`), `hasTag(tag)` and a `tags` getter (a sorted array). The mixins must compose: `class Doc extends Tagged(Timestamped(Base)) {}`.',
      },
      difficulty: 2,
      language: 'javascript',
      starter: 'const Timestamped = (Base) => Base;\nconst Tagged = (Base) => Base;\n',
      solution: `const Timestamped = (Base) =>
  class extends Base {
    constructor(...args) {
      super(...args);
      this.createdAt = Date.now();
    }
  };

const Tagged = (Base) =>
  class extends Base {
    #tags = new Set();
    addTag(tag) {
      this.#tags.add(tag);
      return this;
    }
    hasTag(tag) {
      return this.#tags.has(tag);
    }
    get tags() {
      return [...this.#tags].sort();
    }
  };
`,
      tests: `
class Note {
  constructor(title) { this.title = title; }
  describe() { return 'Note ' + this.title; }
}
class Doc extends Tagged(Timestamped(Note)) {}

test('passes constructor arguments and keeps base methods', () => {
  const doc = new Doc('plan');
  expect(doc.title).toBe('plan');
  expect(doc.describe()).toBe('Note plan');
  expect(doc instanceof Note).toBe(true);
});

test('adds a timestamp', () => {
  expect(typeof new Doc('a').createdAt).toBe('number');
});

test('tags are chainable and sorted', () => {
  const doc = new Doc('a').addTag('work').addTag('urgent');
  expect(doc.hasTag('work')).toBe(true);
  expect(doc.hasTag('home')).toBe(false);
  expect(doc.tags).toEqual(['urgent', 'work']);
});

test('tags are private and per instance', () => {
  const a = new Doc('a').addTag('x');
  const b = new Doc('b');
  expect(b.tags).toEqual([]);
  expect(Object.keys(a).sort()).toEqual(['createdAt', 'title']);
});
`,
      hints: [
        {
          ru: 'Каждая примесь возвращает `class extends Base { ... }`. Конструктор `Timestamped` принимает `...args` и вызывает `super(...args)`.',
          en: 'Each mixin returns `class extends Base { ... }`. The `Timestamped` constructor takes `...args` and calls `super(...args)`.',
        },
      ],
    },
  ],
};
