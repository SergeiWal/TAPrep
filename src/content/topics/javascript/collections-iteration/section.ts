import type { SectionDef } from '../../../types';

export const collectionsIteration: SectionDef = {
  id: 'collections-iteration',
  title: { ru: 'Коллекции и итерация', en: 'Collections and iteration' },
  summary: {
    ru: 'Методы массивов и функциональный стиль, Map и Set, протоколы итерации, генераторы и ленивые последовательности.',
    en: 'Array methods and the functional style, Map and Set, the iteration protocols, generators and lazy sequences.',
  },
  articles: [
    {
      id: 'array-methods',
      title: { ru: 'Методы массивов', en: 'Array methods' },
      summary: {
        ru: 'Изменяющие и копирующие методы, ловушки sort, поиск, map/filter/reduce, создание и группировка массивов.',
        en: 'Mutating and copying methods, sort pitfalls, searching, map/filter/reduce, creating and grouping arrays.',
      },
      sources: [
        { title: 'MDN — Array', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array' },
        { title: 'MDN — Array.prototype.sort', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort' },
        { title: 'javascript.info — Array methods', url: 'https://javascript.info/array-methods' },
      ],
      quiz: [
        {
          id: 'default-sort',
          kind: 'single',
          prompt: {
            ru: 'Что выведет `console.log([5, 25, 100, 1].sort())`?',
            en: 'What does `console.log([5, 25, 100, 1].sort())` print?',
          },
          options: [
            { id: 'a', text: '`[1, 5, 25, 100]`' },
            { id: 'b', text: '`[1, 100, 25, 5]`' },
            { id: 'c', text: '`[100, 25, 5, 1]`' },
            { id: 'd', text: '`[5, 25, 100, 1]`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Без функции сравнения элементы сравниваются как строки: `"1" < "100" < "25" < "5"`. Для чисел нужна функция `(a, b) => a - b`.',
            en: 'Without a comparator elements are compared as strings: `"1" < "100" < "25" < "5"`. Numbers need `(a, b) => a - b`.',
          },
          difficulty: 1,
        },
        {
          id: 'mutating-methods',
          kind: 'multiple',
          prompt: { ru: 'Какие методы изменяют исходный массив?', en: 'Which methods mutate the original array?' },
          options: [
            { id: 'a', text: '`sort`' },
            { id: 'b', text: '`toSorted`' },
            { id: 'c', text: '`splice`' },
            { id: 'd', text: '`slice`' },
            { id: 'e', text: '`reverse`' },
          ],
          correct: ['a', 'c', 'e'],
          explanation: {
            ru: '`sort`, `splice` и `reverse` работают на месте. `toSorted` и `slice` возвращают новый массив и не трогают исходный.',
            en: '`sort`, `splice` and `reverse` work in place. `toSorted` and `slice` return a new array and leave the original alone.',
          },
          difficulty: 1,
        },
        {
          id: 'reduce-empty',
          kind: 'single',
          prompt: {
            ru: 'Что произойдёт при `[].reduce((a, b) => a + b)`?',
            en: 'What happens on `[].reduce((a, b) => a + b)`?',
          },
          options: [
            { id: 'a', text: { ru: 'Вернётся `undefined`', en: 'It returns `undefined`' } },
            { id: 'b', text: { ru: 'Вернётся `0`', en: 'It returns `0`' } },
            { id: 'c', text: { ru: '`TypeError`: пустой массив без начального значения', en: '`TypeError`: empty array with no initial value' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Без начального значения `reduce` берёт первый элемент в роли аккумулятора, а в пустом массиве его нет — спецификация требует `TypeError`. С начальным значением результат был бы равен ему.',
            en: 'Without an initial value `reduce` takes the first element as the accumulator, and an empty array has none — the specification requires a `TypeError`. With an initial value the result would be that value.',
          },
          difficulty: 2,
        },
        {
          id: 'indexof-nan',
          kind: 'single',
          prompt: {
            ru: 'Что выведет `console.log([NaN].indexOf(NaN), [NaN].includes(NaN))`?',
            en: 'What does `console.log([NaN].indexOf(NaN), [NaN].includes(NaN))` print?',
          },
          options: [
            { id: 'a', text: '`0 true`' },
            { id: 'b', text: '`-1 true`' },
            { id: 'c', text: '`-1 false`' },
            { id: 'd', text: '`0 false`' },
          ],
          correct: ['b'],
          explanation: {
            ru: '`indexOf` сравнивает через `===`, а `NaN !== NaN`, поэтому `-1`. `includes` использует SameValueZero, где `NaN` равен себе.',
            en: '`indexOf` compares with `===` and `NaN !== NaN`, hence `-1`. `includes` uses SameValueZero, where `NaN` equals itself.',
          },
          difficulty: 1,
        },
        {
          id: 'foreach-break',
          kind: 'multiple',
          prompt: {
            ru: 'Как остановить обход массива на первом подходящем элементе?',
            en: 'How can you stop iterating an array at the first matching element?',
          },
          options: [
            { id: 'a', text: { ru: '`break` внутри колбэка `forEach`', en: '`break` inside a `forEach` callback' } },
            { id: 'b', text: { ru: '`for...of` с `break`', en: '`for...of` with `break`' } },
            { id: 'c', text: { ru: '`some` с колбэком, возвращающим `true`', en: '`some` with a callback that returns `true`' } },
            { id: 'd', text: { ru: '`return` внутри колбэка `forEach`', en: '`return` inside a `forEach` callback' } },
          ],
          correct: ['b', 'c'],
          explanation: {
            ru: '`for...of` поддерживает `break`, а `some` прекращает обход, как только колбэк вернул `true`. В `forEach` `break` — синтаксическая ошибка, а `return` завершает только текущий вызов колбэка.',
            en: '`for...of` supports `break`, and `some` stops as soon as the callback returns `true`. In `forEach`, `break` is a syntax error and `return` only ends the current callback call.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'flatten',
          title: { ru: 'Свой flat', en: 'Your own flat' },
          description: {
            ru: 'Напишите `flatten(array, depth = Infinity)`, которая разворачивает вложенные массивы до глубины `depth` и возвращает новый массив, не изменяя исходный. Нельзя использовать `Array.prototype.flat` и `flatMap`.',
            en: 'Write `flatten(array, depth = Infinity)` that flattens nested arrays down to `depth` levels and returns a new array without changing the original. Do not use `Array.prototype.flat` or `flatMap`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function flatten(array, depth = Infinity) {\n  return [].concat(...array);\n}\n',
          solution: `function flatten(array, depth = Infinity) {
  const result = [];
  for (const item of array) {
    if (Array.isArray(item) && depth > 0) result.push(...flatten(item, depth - 1));
    else result.push(item);
  }
  return result;
}
`,
          tests: `
test('does not use flat or flatMap', () => {
  expect(/\\.flat(Map)?\\(/.test(source)).toBe(false);
});

test('flattens completely by default', () => {
  expect(flatten([1, [2, [3, [4, [5]]]]])).toEqual([1, 2, 3, 4, 5]);
});

test('respects depth', () => {
  expect(flatten([1, [2, [3, [4]]]], 1)).toEqual([1, 2, [3, [4]]]);
  expect(flatten([1, [2, [3, [4]]]], 2)).toEqual([1, 2, 3, [4]]);
  expect(flatten([[1]], 0)).toEqual([[1]]);
});

test('does not change the input', () => {
  const input = [1, [2, [3]]];
  flatten(input);
  expect(input).toEqual([1, [2, [3]]]);
});
`,
          hints: [
            {
              ru: 'Рекурсия с уменьшением `depth`: если элемент — массив и `depth > 0`, разверните его вызовом `flatten(item, depth - 1)`.',
              en: 'Recurse with a decreasing `depth`: if the item is an array and `depth > 0`, spread `flatten(item, depth - 1)`.',
            },
          ],
        },
      ],
    },
    {
      id: 'map-set',
      title: { ru: 'Map и Set', en: 'Map and Set' },
      summary: {
        ru: 'Map против объекта, сравнение ключей SameValueZero, порядок, Set и операции над множествами, слабые версии.',
        en: 'Map vs object, SameValueZero key equality, ordering, Set and set operations, the weak versions.',
      },
      sources: [
        { title: 'MDN — Map', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map' },
        { title: 'MDN — Set', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set' },
        { title: 'javascript.info — Map and Set', url: 'https://javascript.info/map-set' },
      ],
      quiz: [
        {
          id: 'object-keys-map',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nconst m = new Map();\nm.set({ id: 1 }, \'a\');\nconst key = { id: 2 };\nm.set(key, \'b\');\nconsole.log(m.get({ id: 1 }), m.get(key));\n```',
            en: 'What does the code print?\n\n```js\nconst m = new Map();\nm.set({ id: 1 }, \'a\');\nconst key = { id: 2 };\nm.set(key, \'b\');\nconsole.log(m.get({ id: 1 }), m.get(key));\n```',
          },
          options: [
            { id: 'a', text: '`a b`' },
            { id: 'b', text: '`undefined b`' },
            { id: 'c', text: '`undefined undefined`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Объекты-ключи сравниваются по ссылке. Новый литерал `{ id: 1 }` — другой объект, поэтому ключ не найден. `key` — та же ссылка, что при записи.',
            en: 'Object keys are compared by reference. A new `{ id: 1 }` literal is a different object, so the key is not found. `key` is the same reference used for writing.',
          },
          difficulty: 1,
        },
        {
          id: 'object-number-keys',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nconst obj = {};\nobj[1] = \'a\';\nobj[\'1\'] = \'b\';\nconst map = new Map([[1, \'a\'], [\'1\', \'b\']]);\nconsole.log(Object.keys(obj).length, map.size);\n```',
            en: 'What does the code print?\n\n```js\nconst obj = {};\nobj[1] = \'a\';\nobj[\'1\'] = \'b\';\nconst map = new Map([[1, \'a\'], [\'1\', \'b\']]);\nconsole.log(Object.keys(obj).length, map.size);\n```',
          },
          options: [
            { id: 'a', text: '`2 2`' },
            { id: 'b', text: '`1 2`' },
            { id: 'c', text: '`1 1`' },
            { id: 'd', text: '`2 1`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Ключи объекта — строки, поэтому `1` превращается в `"1"`, и второе присваивание перезаписывает первое. `Map` хранит число `1` и строку `"1"` как разные ключи.',
            en: 'Object keys are strings, so `1` becomes `"1"` and the second assignment overwrites the first. A `Map` keeps the number `1` and the string `"1"` as different keys.',
          },
          difficulty: 1,
        },
        {
          id: 'set-equality',
          kind: 'single',
          prompt: {
            ru: 'Что выведет `console.log(new Set([NaN, NaN, 0, -0, \'0\']).size)`?',
            en: 'What does `console.log(new Set([NaN, NaN, 0, -0, \'0\']).size)` print?',
          },
          options: [
            { id: 'a', text: '`5`' },
            { id: 'b', text: '`4`' },
            { id: 'c', text: '`3`' },
            { id: 'd', text: '`2`' },
          ],
          correct: ['c'],
          explanation: {
            ru: 'SameValueZero считает `NaN` равным `NaN`, а `0` равным `-0`. Остаются `NaN`, `0` и строка `\'0\'` — три элемента.',
            en: 'SameValueZero treats `NaN` as equal to `NaN` and `0` as equal to `-0`. What remains is `NaN`, `0` and the string `\'0\'` — three elements.',
          },
          difficulty: 2,
        },
        {
          id: 'when-map',
          kind: 'multiple',
          prompt: {
            ru: 'В каких случаях `Map` лучше обычного объекта?',
            en: 'In which cases is a `Map` better than a plain object?',
          },
          options: [
            { id: 'a', text: { ru: 'Ключи — DOM-узлы или другие объекты', en: 'Keys are DOM nodes or other objects' } },
            { id: 'b', text: { ru: 'Ключи приходят из пользовательского ввода', en: 'Keys come from user input' } },
            { id: 'c', text: { ru: 'Нужно сериализовать данные в JSON без преобразований', en: 'Data must be serialized to JSON without conversion' } },
            { id: 'd', text: { ru: 'Частые добавления и удаления ключей', en: 'Frequent addition and removal of keys' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: '`Map` принимает любые ключи, не имеет унаследованных ключей вроде `__proto__` и оптимизирован для частых изменений. А вот `JSON.stringify` для `Map` даёт `{}`, так что для сериализации объект удобнее.',
            en: 'A `Map` accepts any keys, has no inherited keys such as `__proto__` and is optimised for frequent changes. But `JSON.stringify` of a `Map` gives `{}`, so an object is handier for serialization.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'group-by',
          title: { ru: 'Группировка в Map', en: 'Group into a Map' },
          description: {
            ru: 'Напишите `groupBy(items, keyFn)`, которая возвращает `Map`, где ключ — результат `keyFn(item, index)`, а значение — массив элементов с этим ключом в исходном порядке. Ключами могут быть любые значения, включая объекты. Порядок ключей — порядок их первого появления.',
            en: 'Write `groupBy(items, keyFn)` that returns a `Map` whose key is the result of `keyFn(item, index)` and whose value is the array of items with that key, in the original order. Keys can be any values, objects included. Keys are ordered by first appearance.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function groupBy(items, keyFn) {\n  const groups = {};\n  items.forEach((item) => {\n    (groups[keyFn(item)] ||= []).push(item);\n  });\n  return groups;\n}\n',
          solution: `function groupBy(items, keyFn) {
  const groups = new Map();
  items.forEach((item, index) => {
    const key = keyFn(item, index);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  });
  return groups;
}
`,
          tests: `
test('groups by a string key in first-seen order', () => {
  const result = groupBy(['apple', 'avocado', 'banana', 'blueberry', 'cherry'], (s) => s[0]);
  expect(result).toBeInstanceOf(Map);
  expect([...result.keys()]).toEqual(['a', 'b', 'c']);
  expect(result.get('b')).toEqual(['banana', 'blueberry']);
});

test('keeps number keys distinct from strings', () => {
  const result = groupBy([1, '1', 2], (x) => x);
  expect(result.size).toBe(3);
});

test('supports object keys', () => {
  const admin = { role: 'admin' };
  const user = { role: 'user' };
  const people = [{ n: 'A', r: admin }, { n: 'B', r: user }, { n: 'C', r: admin }];
  const result = groupBy(people, (p) => p.r);
  expect(result.get(admin).map((p) => p.n)).toEqual(['A', 'C']);
});

test('passes the index', () => {
  const result = groupBy(['a', 'b', 'c', 'd'], (_, i) => (i % 2 === 0 ? 'even' : 'odd'));
  expect(result.get('odd')).toEqual(['b', 'd']);
});
`,
        },
      ],
    },
    {
      id: 'iteration-protocols',
      title: { ru: 'Протоколы итерации', en: 'The iteration protocols' },
      summary: {
        ru: 'Итератор и итерируемый объект, Symbol.iterator, кто потребляет итерируемые объекты, for...of и for...in, return() при досрочном выходе.',
        en: 'Iterators and iterables, Symbol.iterator, what consumes iterables, for...of vs for...in, return() on early exit.',
      },
      sources: [
        { title: 'MDN — Iteration protocols', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols' },
        { title: 'javascript.info — Iterables', url: 'https://javascript.info/iterable' },
        { title: 'ECMAScript — Iteration', url: 'https://tc39.es/ecma262/#sec-iteration' },
      ],
      quiz: [
        {
          id: 'iterable-vs-iterator',
          kind: 'single',
          prompt: { ru: 'Что делает объект итерируемым?', en: 'What makes an object iterable?' },
          options: [
            { id: 'a', text: { ru: 'Метод `next()`', en: 'A `next()` method' } },
            { id: 'b', text: { ru: 'Метод `[Symbol.iterator]()`, возвращающий итератор', en: 'A `[Symbol.iterator]()` method that returns an iterator' } },
            { id: 'c', text: { ru: 'Свойство `length`', en: 'A `length` property' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Итерируемый объект определяется методом `[Symbol.iterator]`. Метод `next()` — это признак итератора. `length` делает объект псевдомассивом, но не итерируемым.',
            en: 'An iterable is defined by its `[Symbol.iterator]` method. `next()` is what makes an iterator. `length` makes an array-like, not an iterable.',
          },
          difficulty: 1,
        },
        {
          id: 'for-in-array',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nconst arr = [\'a\', \'b\'];\narr.extra = \'x\';\nconst inKeys = [];\nfor (const k in arr) inKeys.push(k);\nconsole.log(inKeys.join(), [...arr].join());\n```',
            en: 'What does the code print?\n\n```js\nconst arr = [\'a\', \'b\'];\narr.extra = \'x\';\nconst inKeys = [];\nfor (const k in arr) inKeys.push(k);\nconsole.log(inKeys.join(), [...arr].join());\n```',
          },
          options: [
            { id: 'a', text: '`0,1,extra a,b`' },
            { id: 'b', text: '`0,1 a,b`' },
            { id: 'c', text: '`a,b,x a,b,x`' },
            { id: 'd', text: '`0,1,extra a,b,x`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`for...in` перебирает перечисляемые строковые ключи, включая добавленное свойство `extra`. Spread использует итератор массива, который выдаёт только элементы по индексам.',
            en: '`for...in` walks enumerable string keys, including the added `extra` property. Spread uses the array iterator, which yields only indexed elements.',
          },
          difficulty: 2,
        },
        {
          id: 'consumers',
          kind: 'multiple',
          prompt: {
            ru: 'Что из этого использует протокол итерации?',
            en: 'Which of these use the iteration protocol?',
          },
          options: [
            { id: 'a', text: '`const [a, b] = value`' },
            { id: 'b', text: '`const { a, b } = value`' },
            { id: 'c', text: '`new Set(value)`' },
            { id: 'd', text: '`{ ...value }`' },
            { id: 'e', text: '`Promise.all(value)`' },
          ],
          correct: ['a', 'c', 'e'],
          explanation: {
            ru: 'Деструктуризация массива, конструкторы коллекций и `Promise.all` обходят значение через `Symbol.iterator`. Деструктуризация объекта и объектный spread читают свойства.',
            en: 'Array destructuring, collection constructors and `Promise.all` traverse the value through `Symbol.iterator`. Object destructuring and object spread read properties.',
          },
          difficulty: 2,
        },
        {
          id: 'return-called',
          kind: 'multiple',
          prompt: {
            ru: 'Когда вызывается метод `return()` итератора?',
            en: 'When is an iterator\'s `return()` method called?',
          },
          options: [
            { id: 'a', text: { ru: '`break` внутри `for...of`', en: '`break` inside `for...of`' } },
            { id: 'b', text: { ru: 'Исключение внутри тела `for...of`', en: 'An exception inside a `for...of` body' } },
            { id: 'c', text: { ru: 'Обычное завершение, когда `next()` вернул `done: true`', en: 'Normal completion when `next()` returned `done: true`' } },
            { id: 'd', text: { ru: '`const [first] = iterable`, когда элементов больше одного', en: '`const [first] = iterable` when there are more elements' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: '`return()` сообщает итератору о досрочной остановке: `break`, исключение, деструктуризация, взявшая не все элементы. При естественном завершении итератор уже закончил работу, и `return()` не вызывается.',
            en: '`return()` tells the iterator about an early stop: `break`, an exception, destructuring that did not take every element. On natural completion the iterator has already finished, and `return()` is not called.',
          },
          difficulty: 3,
        },
      ],
      tasks: [
        {
          id: 'range',
          title: { ru: 'Итерируемый диапазон', en: 'An iterable range' },
          description: {
            ru: 'Напишите `range(start, end, step = 1)`, возвращающую итерируемый объект (не массив) с числами от `start` включительно до `end` не включительно с шагом `step`. Объект можно обходить многократно, в том числе во вложенных циклах, а `end` может быть `Infinity` (значения вычисляются лениво). При `step <= 0` бросайте `RangeError`.',
            en: 'Write `range(start, end, step = 1)` that returns an iterable object (not an array) of numbers from `start` inclusive to `end` exclusive with step `step`. The object can be iterated many times, including in nested loops, and `end` may be `Infinity` (values are produced lazily). Throw a `RangeError` when `step <= 0`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function range(start, end, step = 1) {\n  return { start, end, step };\n}\n',
          solution: `function range(start, end, step = 1) {
  if (step <= 0) throw new RangeError('step must be positive');
  return {
    [Symbol.iterator]() {
      let current = start;
      return {
        next() {
          if (current >= end) return { value: undefined, done: true };
          const value = current;
          current += step;
          return { value, done: false };
        },
      };
    },
  };
}
`,
          tests: `
test('produces the numbers', () => {
  expect([...range(0, 5)]).toEqual([0, 1, 2, 3, 4]);
  expect([...range(1, 10, 3)]).toEqual([1, 4, 7]);
  expect([...range(5, 5)]).toEqual([]);
});

test('is not an array and can be iterated again', () => {
  const r = range(0, 3);
  expect(Array.isArray(r)).toBe(false);
  expect([...r]).toEqual([0, 1, 2]);
  expect([...r]).toEqual([0, 1, 2]);
});

test('supports nested loops', () => {
  const r = range(0, 2);
  const pairs = [];
  for (const a of r) for (const b of r) pairs.push(a + '' + b);
  expect(pairs).toEqual(['00', '01', '10', '11']);
});

test('is lazy', () => {
  const taken = [];
  for (const n of range(10, Infinity, 10)) {
    taken.push(n);
    if (taken.length === 3) break;
  }
  expect(taken).toEqual([10, 20, 30]);
});

test('rejects non-positive steps', () => {
  expect(() => range(0, 5, 0)).toThrow(RangeError);
});
`,
          hints: [
            {
              ru: 'Состояние (`current`) храните внутри `[Symbol.iterator]()`, а не в самом объекте — тогда каждый обход начинается заново.',
              en: 'Keep the state (`current`) inside `[Symbol.iterator]()`, not on the object itself — then every traversal starts over.',
            },
          ],
        },
      ],
    },
    {
      id: 'generators',
      title: { ru: 'Генераторы', en: 'Generators' },
      summary: {
        ru: 'function* и yield, генератор как итератор, ленивые и бесконечные последовательности, next(value), return/throw, yield*, асинхронные генераторы.',
        en: 'function* and yield, a generator as an iterator, lazy and infinite sequences, next(value), return/throw, yield*, async generators.',
      },
      sources: [
        { title: 'MDN — function*', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/function*' },
        { title: 'javascript.info — Generators', url: 'https://javascript.info/generators' },
        { title: 'javascript.info — Async iteration and generators', url: 'https://javascript.info/async-iterators-generators' },
      ],
      quiz: [
        {
          id: 'generator-lazy-start',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nfunction* gen() {\n  console.log(\'start\');\n  yield 1;\n}\nconst g = gen();\nconsole.log(\'created\');\ng.next();\n```',
            en: 'What does the code print?\n\n```js\nfunction* gen() {\n  console.log(\'start\');\n  yield 1;\n}\nconst g = gen();\nconsole.log(\'created\');\ng.next();\n```',
          },
          options: [
            { id: 'a', text: '`start` `created`' },
            { id: 'b', text: '`created` `start`' },
            { id: 'c', text: '`created`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Вызов функции-генератора только создаёт объект генератора; тело начинает выполняться при первом `next()`.',
            en: 'Calling a generator function only creates the generator object; the body starts running on the first `next()`.',
          },
          difficulty: 1,
        },
        {
          id: 'next-value',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nfunction* calc() {\n  const a = yield \'first\';\n  const b = yield a * 2;\n  return a + b;\n}\nconst g = calc();\nconsole.log(g.next(10).value, g.next(3).value, g.next(4).value);\n```',
            en: 'What does the code print?\n\n```js\nfunction* calc() {\n  const a = yield \'first\';\n  const b = yield a * 2;\n  return a + b;\n}\nconst g = calc();\nconsole.log(g.next(10).value, g.next(3).value, g.next(4).value);\n```',
          },
          options: [
            { id: 'a', text: '`first 6 7`' },
            { id: 'b', text: '`first 20 14`' },
            { id: 'c', text: '`10 6 7`' },
            { id: 'd', text: '`first 6 undefined`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Аргумент первого `next(10)` игнорируется: генератор доходит до `yield \'first\'`. `next(3)` делает `a = 3` и выдаёт `6`. `next(4)` делает `b = 4` и возвращает `3 + 4 = 7`.',
            en: 'The argument of the first `next(10)` is ignored: the generator runs to `yield \'first\'`. `next(3)` sets `a = 3` and yields `6`. `next(4)` sets `b = 4` and returns `3 + 4 = 7`.',
          },
          difficulty: 3,
        },
        {
          id: 'spread-return-value',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nfunction* g() {\n  yield 1;\n  yield 2;\n  return 3;\n}\nconsole.log([...g()]);\n```',
            en: 'What does the code print?\n\n```js\nfunction* g() {\n  yield 1;\n  yield 2;\n  return 3;\n}\nconsole.log([...g()]);\n```',
          },
          options: [
            { id: 'a', text: '`[1, 2, 3]`' },
            { id: 'b', text: '`[1, 2]`' },
            { id: 'c', text: '`[3]`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Значение из `return` приходит вместе с `done: true`, а spread и `for...of` такие значения отбрасывают. Получить его можно через `next()` или `yield*`.',
            en: 'The `return` value arrives together with `done: true`, and spread and `for...of` drop such values. You can get it through `next()` or `yield*`.',
          },
          difficulty: 2,
        },
        {
          id: 'generator-return-finally',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nfunction* g() {\n  try {\n    yield 1;\n    yield 2;\n  } finally {\n    console.log(\'cleanup\');\n  }\n}\nconst it = g();\nit.next();\nconsole.log(it.return(9));\n```',
            en: 'What does the code print?\n\n```js\nfunction* g() {\n  try {\n    yield 1;\n    yield 2;\n  } finally {\n    console.log(\'cleanup\');\n  }\n}\nconst it = g();\nit.next();\nconsole.log(it.return(9));\n```',
          },
          options: [
            { id: 'a', text: '`cleanup` `{ value: 9, done: true }`' },
            { id: 'b', text: '`{ value: 2, done: false }`' },
            { id: 'c', text: '`{ value: 9, done: true }`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`return(9)` возобновляет генератор так, будто на месте `yield 1` стоит `return 9`: выполняется `finally`, затем генератор завершается с `{ value: 9, done: true }`.',
            en: '`return(9)` resumes the generator as if `return 9` stood in place of `yield 1`: the `finally` block runs, then the generator finishes with `{ value: 9, done: true }`.',
          },
          difficulty: 2,
        },
        {
          id: 'yield-star',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nfunction* inner() { yield \'a\'; return \'r\'; }\nfunction* outer() {\n  const x = yield* inner();\n  yield x;\n  yield* [\'b\', \'c\'];\n}\nconsole.log([...outer()].join(\'\'));\n```',
            en: 'What does the code print?\n\n```js\nfunction* inner() { yield \'a\'; return \'r\'; }\nfunction* outer() {\n  const x = yield* inner();\n  yield x;\n  yield* [\'b\', \'c\'];\n}\nconsole.log([...outer()].join(\'\'));\n```',
          },
          options: [
            { id: 'a', text: '`arbc`' },
            { id: 'b', text: '`abc`' },
            { id: 'c', text: '`a,r,b,c`' },
            { id: 'd', text: '`aundefinedbc`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`yield* inner()` выдаёт `\'a\'` и принимает значение возврата `\'r\'`, которое затем выдаётся явно. `yield*` с массивом выдаёт его элементы.',
            en: '`yield* inner()` yields `\'a\'` and evaluates to the return value `\'r\'`, which is then yielded explicitly. `yield*` over an array yields its elements.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'lazy-pipeline',
          title: { ru: 'Ленивый конвейер', en: 'A lazy pipeline' },
          description: {
            ru: 'Напишите три генератора: `naturals()` — бесконечно 1, 2, 3, …; `filter(iterable, predicate)` — только подходящие значения; `take(iterable, count)` — не больше `count` значений. Всё должно работать лениво: `predicate` вызывается только для реально нужных элементов, `take(…, 0)` не трогает источник, а после выхода из `take` источник закрывается (его `finally` выполняется).',
            en: 'Write three generators: `naturals()` — infinitely 1, 2, 3, …; `filter(iterable, predicate)` — only matching values; `take(iterable, count)` — at most `count` values. Everything must be lazy: `predicate` is called only for elements actually needed, `take(…, 0)` does not touch the source, and after `take` finishes the source is closed (its `finally` runs).',
          },
          difficulty: 2,
          language: 'javascript',
          starter: `function naturals() {
  return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
}
function filter(iterable, predicate) {
  return [...iterable].filter(predicate);
}
function take(iterable, count) {
  return [...iterable].slice(0, count);
}
`,
          solution: `function* naturals() {
  let n = 1;
  while (true) yield n++;
}
function* filter(iterable, predicate) {
  for (const value of iterable) if (predicate(value)) yield value;
}
function* take(iterable, count) {
  if (count <= 0) return;
  for (const value of iterable) {
    yield value;
    if (--count === 0) return;
  }
}
`,
          tests: `
test('works on an infinite source', () => {
  expect([...take(filter(naturals(), (n) => n % 3 === 0), 4)]).toEqual([3, 6, 9, 12]);
});

test('calls the predicate only as needed', () => {
  const isEven = fn((n) => n % 2 === 0);
  [...take(filter(naturals(), isEven), 2)];
  expect(isEven).toHaveBeenCalledTimes(4);
});

test('take(…, 0) does not pull from the source', () => {
  let pulled = false;
  function* tracked() { pulled = true; yield 1; }
  expect([...take(tracked(), 0)]).toEqual([]);
  expect(pulled).toBe(false);
});

test('closes the source when done', () => {
  let closed = false;
  function* source() {
    try {
      yield 1;
      yield 2;
      yield 3;
    } finally {
      closed = true;
    }
  }
  expect([...take(source(), 2)]).toEqual([1, 2]);
  expect(closed).toBe(true);
});
`,
          hints: [
            {
              ru: 'В `take` выходите через `return` сразу после последнего нужного `yield`: выход из `for...of` вызовет `return()` у источника.',
              en: 'In `take`, `return` right after the last needed `yield`: leaving the `for...of` calls `return()` on the source.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'map-iteration-order',
      kind: 'single',
      prompt: {
        ru: 'Что выведет код?\n\n```js\nconst m = new Map([[\'a\', 1], [\'b\', 2], [\'c\', 3]]);\nm.set(\'a\', 10);\nm.delete(\'b\');\nm.set(\'b\', 20);\nconsole.log([...m.keys()].join(\'\'));\n```',
        en: 'What does the code print?\n\n```js\nconst m = new Map([[\'a\', 1], [\'b\', 2], [\'c\', 3]]);\nm.set(\'a\', 10);\nm.delete(\'b\');\nm.set(\'b\', 20);\nconsole.log([...m.keys()].join(\'\'));\n```',
      },
      options: [
        { id: 'a', text: '`abc`' },
        { id: 'b', text: '`acb`' },
        { id: 'c', text: '`cab`' },
        { id: 'd', text: '`bca`' },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Обновление существующего ключа `a` не меняет его позицию, а удалённый и снова добавленный `b` уходит в конец. Итератор `Map` выдаёт ключи в порядке вставки.',
        en: 'Updating the existing key `a` keeps its position, while `b`, deleted and re-added, goes to the end. A `Map` iterator yields keys in insertion order.',
      },
      difficulty: 2,
    },
    {
      id: 'generator-single-pass',
      kind: 'single',
      prompt: {
        ru: 'Что выведет код?\n\n```js\nfunction* nums() { yield 1; yield 2; }\nconst g = nums();\nconsole.log([...g].length, [...g].length, new Set(nums()).size);\n```',
        en: 'What does the code print?\n\n```js\nfunction* nums() { yield 1; yield 2; }\nconst g = nums();\nconsole.log([...g].length, [...g].length, new Set(nums()).size);\n```',
      },
      options: [
        { id: 'a', text: '`2 2 2`' },
        { id: 'b', text: '`2 0 2`' },
        { id: 'c', text: '`2 0 0`' },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Объект генератора — одноразовый итератор: его `[Symbol.iterator]()` возвращает его самого, и после первого обхода он исчерпан. `nums()` во втором случае создаёт новый генератор.',
        en: 'A generator object is a single-use iterator: its `[Symbol.iterator]()` returns itself, and after the first traversal it is exhausted. `nums()` in the last case creates a new generator.',
      },
      difficulty: 2,
    },
    {
      id: 'unique-complexity',
      kind: 'multiple',
      prompt: {
        ru: 'Какие способы убрать повторы из массива чисел работают за O(n) в среднем?',
        en: 'Which ways to deduplicate an array of numbers run in O(n) on average?',
      },
      options: [
        { id: 'a', text: '`[...new Set(arr)]`' },
        { id: 'b', text: '`arr.filter((x, i) => arr.indexOf(x) === i)`' },
        { id: 'c', text: '`Array.from(new Map(arr.map((x) => [x, x])).values())`' },
        { id: 'd', text: '`arr.reduce((acc, x) => (acc.includes(x) ? acc : [...acc, x]), [])`' },
      ],
      correct: ['a', 'c'],
      explanation: {
        ru: '`Set` и `Map` проверяют наличие за O(1) в среднем, поэтому весь проход линейный. `indexOf` и `includes` внутри обхода дают O(n²), а копирование аккумулятора в `reduce` ухудшает ситуацию ещё сильнее.',
        en: '`Set` and `Map` check membership in O(1) on average, so the whole pass is linear. `indexOf` and `includes` inside a loop give O(n²), and copying the accumulator in `reduce` makes it even worse.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'zip',
      title: { ru: 'Ленивый zip', en: 'A lazy zip' },
      description: {
        ru: 'Напишите генератор `zip(...iterables)`, который выдаёт массивы `[a, b, …]` из очередных элементов каждого итерируемого объекта и останавливается, как только закончился самый короткий. Аргументы могут быть бесконечными генераторами, строками, `Set` и массивами. `zip()` без аргументов ничего не выдаёт.',
        en: 'Write a generator `zip(...iterables)` that yields arrays `[a, b, …]` made of the next element of each iterable and stops as soon as the shortest one ends. Arguments may be infinite generators, strings, `Set`s and arrays. `zip()` with no arguments yields nothing.',
      },
      difficulty: 2,
      language: 'javascript',
      starter:
        'function zip(...arrays) {\n  const length = Math.min(...arrays.map((a) => a.length));\n  return Array.from({ length }, (_, i) => arrays.map((a) => a[i]));\n}\n',
      solution: `function* zip(...iterables) {
  if (iterables.length === 0) return;
  const iterators = iterables.map((iterable) => iterable[Symbol.iterator]());
  while (true) {
    const results = iterators.map((iterator) => iterator.next());
    if (results.some((result) => result.done)) return;
    yield results.map((result) => result.value);
  }
}
`,
      tests: `
function* naturals() { let n = 1; while (true) yield n++; }

test('zips arrays and stops at the shortest', () => {
  expect([...zip([1, 2, 3], ['a', 'b'])]).toEqual([[1, 'a'], [2, 'b']]);
});

test('works with any iterables, including infinite ones', () => {
  expect([...zip(naturals(), 'xyz', new Set([true, false, null]))]).toEqual([
    [1, 'x', true],
    [2, 'y', false],
    [3, 'z', null],
  ]);
});

test('is lazy', () => {
  const pairs = zip(naturals(), naturals());
  expect(pairs.next().value).toEqual([1, 1]);
  expect(pairs.next().value).toEqual([2, 2]);
});

test('no arguments yields nothing', () => {
  expect([...zip()]).toEqual([]);
});
`,
      hints: [
        {
          ru: 'Получите итератор каждого аргумента через `[Symbol.iterator]()` и на каждом шаге вызывайте `next()` у всех.',
          en: 'Get each argument\'s iterator with `[Symbol.iterator]()` and call `next()` on all of them at every step.',
        },
      ],
    },
  ],
};
