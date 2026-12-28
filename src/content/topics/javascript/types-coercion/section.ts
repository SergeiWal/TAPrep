import type { SectionDef } from '../../../types';

export const typesCoercion: SectionDef = {
  id: 'types-coercion',
  title: { ru: 'Типы и преобразования', en: 'Types and coercion' },
  summary: {
    ru: 'Примитивы и объекты, typeof, правила преобразования, == и ===, числа, NaN, BigInt, Symbol, ?? и ?.',
    en: 'Primitives and objects, typeof, conversion rules, == and ===, numbers, NaN, BigInt, Symbol, ?? and ?.',
  },
  articles: [
    {
      id: 'primitive-types',
      title: { ru: 'Примитивы, объекты и typeof', en: 'Primitives, objects and typeof' },
      summary: {
        ru: 'Восемь типов языка, особенности typeof, объекты-обёртки, undefined и null, Symbol.',
        en: 'The eight language types, typeof quirks, wrapper objects, undefined vs null, Symbol.',
      },
      sources: [
        { title: 'MDN — JavaScript data types and data structures', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures' },
        { title: 'MDN — typeof', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof' },
        { title: 'javascript.info — Methods of primitives', url: 'https://javascript.info/primitives-methods' },
        { title: 'ECMAScript — ECMAScript Data Types and Values', url: 'https://tc39.es/ecma262/#sec-ecmascript-data-types-and-values' },
      ],
      quiz: [
        {
          id: 'typeof-table',
          kind: 'multiple',
          prompt: {
            ru: 'Какие выражения возвращают `"object"`?',
            en: 'Which expressions return `"object"`?',
          },
          options: [
            { id: 'a', text: '`typeof null`' },
            { id: 'b', text: '`typeof []`' },
            { id: 'c', text: '`typeof function () {}`' },
            { id: 'd', text: '`typeof new Number(1)`' },
            { id: 'e', text: '`typeof Symbol()`' },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: '`typeof null` — историческая ошибка, массив и обёртка `new Number(1)` — объекты. Функция даёт `"function"`, потому что у неё есть `[[Call]]`, а символ — `"symbol"`.',
            en: '`typeof null` is a historical bug; an array and the `new Number(1)` wrapper are objects. A function gives `"function"` because it has `[[Call]]`, and a symbol gives `"symbol"`.',
          },
          difficulty: 1,
        },
        {
          id: 'primitive-property',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код (нестрогий режим)?\n\n```js\nconst s = \'hello\';\ns.extra = 42;\nconsole.log(s.extra, s.length);\n```',
            en: 'What does the code print (sloppy mode)?\n\n```js\nconst s = \'hello\';\ns.extra = 42;\nconsole.log(s.extra, s.length);\n```',
          },
          options: [
            { id: 'a', text: '`42 5`' },
            { id: 'b', text: '`undefined 5`' },
            { id: 'c', text: '`undefined undefined`' },
            { id: 'd', text: { ru: 'Ошибку `TypeError`', en: 'A `TypeError`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Присваивание идёт во временную обёртку `String`, которая сразу выбрасывается, поэтому `s.extra` — `undefined`. `length` читается из новой обёртки и равен 5. `TypeError` был бы только в строгом режиме.',
            en: 'The assignment goes to a temporary `String` wrapper that is thrown away at once, so `s.extra` is `undefined`. `length` is read from a new wrapper and equals 5. A `TypeError` would happen only in strict mode.',
          },
          difficulty: 2,
        },
        {
          id: 'array-check',
          kind: 'single',
          prompt: {
            ru: 'Какая проверка надёжно определяет массив, в том числе созданный в другом iframe?',
            en: 'Which check reliably detects an array, including one created in another iframe?',
          },
          options: [
            { id: 'a', text: '`typeof value === "array"`' },
            { id: 'b', text: '`value instanceof Array`' },
            { id: 'c', text: '`Array.isArray(value)`' },
            { id: 'd', text: '`value.constructor === Array`' },
          ],
          correct: ['c'],
          explanation: {
            ru: '`Array.isArray` проверяет внутренний вид объекта и не зависит от realm. `instanceof` и `constructor` сравнивают с `Array` текущего окна, а у iframe свой `Array`. `typeof` для массива возвращает `"object"`.',
            en: '`Array.isArray` checks the internal kind of the object and does not depend on the realm. `instanceof` and `constructor` compare with the current window\'s `Array`, while an iframe has its own. `typeof` returns `"object"` for an array.',
          },
          difficulty: 1,
        },
        {
          id: 'wrapper-truthy',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nif (new Boolean(false)) console.log(\'A\');\nelse console.log(\'B\');\n```',
            en: 'What does the code print?\n\n```js\nif (new Boolean(false)) console.log(\'A\');\nelse console.log(\'B\');\n```',
          },
          options: [
            { id: 'a', text: '`A`' },
            { id: 'b', text: '`B`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`new Boolean(false)` — объект, а любой объект истинен. Значение внутри обёртки на ToBoolean не влияет. `Boolean(false)` без `new` вернул бы примитив `false`.',
            en: '`new Boolean(false)` is an object, and every object is truthy. The wrapped value does not affect ToBoolean. `Boolean(false)` without `new` would return the primitive `false`.',
          },
          difficulty: 1,
        },
        {
          id: 'symbol-keys',
          kind: 'multiple',
          prompt: {
            ru: 'Дано `const obj = { a: 1, [Symbol(\'b\')]: 2 }`. Какие выражения **увидят** символьный ключ?',
            en: 'Given `const obj = { a: 1, [Symbol(\'b\')]: 2 }`, which expressions **see** the symbol key?',
          },
          options: [
            { id: 'a', text: '`Object.keys(obj)`' },
            { id: 'b', text: '`Object.getOwnPropertySymbols(obj)`' },
            { id: 'c', text: '`Reflect.ownKeys(obj)`' },
            { id: 'd', text: '`JSON.stringify(obj)`' },
            { id: 'e', text: '`{ ...obj }`' },
          ],
          correct: ['b', 'c', 'e'],
          explanation: {
            ru: '`Object.keys`, `for...in` и `JSON.stringify` пропускают символьные ключи. `getOwnPropertySymbols` и `Reflect.ownKeys` их возвращают, а spread копирует все собственные перечисляемые свойства, включая символьные.',
            en: '`Object.keys`, `for...in` and `JSON.stringify` skip symbol keys. `getOwnPropertySymbols` and `Reflect.ownKeys` return them, and spread copies all own enumerable properties, symbols included.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'type-of',
          title: { ru: 'Точное определение типа', en: 'Precise type detection' },
          description: {
            ru: 'Напишите `typeOf(value)`, которая возвращает строку в нижнем регистре: для примитивов — их тип (`\'null\'` для `null`, а не `\'object\'`), для функций — `\'function\'`, для объектов — встроенный вид: `\'array\'`, `\'date\'`, `\'regexp\'`, `\'map\'`, `\'set\'`, а для обычных объектов и экземпляров классов — `\'object\'`.',
            en: 'Write `typeOf(value)` that returns a lowercase string: for primitives their type (`\'null\'` for `null`, not `\'object\'`), `\'function\'` for functions, and for objects the built-in kind: `\'array\'`, `\'date\'`, `\'regexp\'`, `\'map\'`, `\'set\'`, while plain objects and class instances give `\'object\'`.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function typeOf(value) {\n  return typeof value;\n}\n',
          solution:
            "function typeOf(value) {\n  if (value === null) return 'null';\n  const type = typeof value;\n  if (type !== 'object') return type;\n  return Object.prototype.toString.call(value).slice(8, -1).toLowerCase();\n}\n",
          tests: `
test('primitives', () => {
  expect(typeOf(undefined)).toBe('undefined');
  expect(typeOf(1)).toBe('number');
  expect(typeOf(NaN)).toBe('number');
  expect(typeOf('s')).toBe('string');
  expect(typeOf(true)).toBe('boolean');
  expect(typeOf(1n)).toBe('bigint');
  expect(typeOf(Symbol())).toBe('symbol');
});

test('null is not an object', () => {
  expect(typeOf(null)).toBe('null');
});

test('functions and classes', () => {
  expect(typeOf(() => {})).toBe('function');
  expect(typeOf(class {})).toBe('function');
});

test('built-in object kinds', () => {
  expect(typeOf([])).toBe('array');
  expect(typeOf(new Date())).toBe('date');
  expect(typeOf(/x/)).toBe('regexp');
  expect(typeOf(new Map())).toBe('map');
  expect(typeOf(new Set())).toBe('set');
});

test('plain objects and instances', () => {
  class User {}
  expect(typeOf({})).toBe('object');
  expect(typeOf(new User())).toBe('object');
  expect(typeOf(Object.create(null))).toBe('object');
});
`,
          hints: [
            {
              ru: '`Object.prototype.toString.call(value)` возвращает строку вида `"[object Array]"`.',
              en: '`Object.prototype.toString.call(value)` returns a string like `"[object Array]"`.',
            },
          ],
        },
      ],
    },
    {
      id: 'coercion-equality',
      title: { ru: 'Преобразование типов и равенство', en: 'Type coercion and equality' },
      summary: {
        ru: 'ToPrimitive, ToNumber, ToString, ToBoolean, оператор +, алгоритмы ==, === и Object.is.',
        en: 'ToPrimitive, ToNumber, ToString, ToBoolean, the + operator, the ==, === and Object.is algorithms.',
      },
      sources: [
        { title: 'MDN — Equality comparisons and sameness', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness' },
        { title: 'MDN — Type coercion', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Data_structures#type_coercion' },
        { title: 'javascript.info — Object to primitive conversion', url: 'https://javascript.info/object-toprimitive' },
        { title: 'ECMAScript — IsLooselyEqual', url: 'https://tc39.es/ecma262/#sec-islooselyequal' },
      ],
      quiz: [
        {
          id: 'falsy-values',
          kind: 'multiple',
          prompt: { ru: 'Какие значения ложные (falsy)?', en: 'Which values are falsy?' },
          options: [
            { id: 'a', text: "`'0'`" },
            { id: 'b', text: '`0n`' },
            { id: 'c', text: '`[]`' },
            { id: 'd', text: '`NaN`' },
            { id: 'e', text: "`''`" },
          ],
          correct: ['b', 'd', 'e'],
          explanation: {
            ru: 'Ложных значений восемь: `false`, `0`, `-0`, `0n`, `\'\'`, `null`, `undefined`, `NaN`. Строка `\'0\'` непустая, а пустой массив — объект, поэтому оба истинны.',
            en: 'There are eight falsy values: `false`, `0`, `-0`, `0n`, `\'\'`, `null`, `undefined`, `NaN`. The string `\'0\'` is not empty and an empty array is an object, so both are truthy.',
          },
          difficulty: 1,
        },
        {
          id: 'plus-results',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nconsole.log(1 + \'2\' - 1);\n```',
            en: 'What does the code print?\n\n```js\nconsole.log(1 + \'2\' - 1);\n```',
          },
          options: [
            { id: 'a', text: '`2`' },
            { id: 'b', text: '`11`' },
            { id: 'c', text: "`'121'`" },
            { id: 'd', text: '`NaN`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Слева направо: `1 + \'2\'` — конкатенация, получается `\'12\'`. Затем `\'12\' - 1`: минус всегда приводит к числам, получается `11`.',
            en: 'Left to right: `1 + \'2\'` concatenates into `\'12\'`. Then `\'12\' - 1`: minus always converts to numbers, giving `11`.',
          },
          difficulty: 1,
        },
        {
          id: 'loose-equality',
          kind: 'multiple',
          prompt: { ru: 'Какие сравнения дают `true`?', en: 'Which comparisons are `true`?' },
          options: [
            { id: 'a', text: '`null == 0`' },
            { id: 'b', text: '`null == undefined`' },
            { id: 'c', text: "`'0' == false`" },
            { id: 'd', text: '`[] == ![]`' },
            { id: 'e', text: '`NaN == NaN`' },
          ],
          correct: ['b', 'c', 'd'],
          explanation: {
            ru: '`null` при `==` равен только `undefined` и не преобразуется в число, поэтому `null == 0` ложно. `\'0\' == false`: булево → `0`, строка → `0`. `[] == ![]`: `![]` это `false` → `0`, `[]` → `\'\'` → `0`. `NaN` не равен ничему.',
            en: 'With `==`, `null` equals only `undefined` and is not converted to a number, so `null == 0` is false. `\'0\' == false`: boolean → `0`, string → `0`. `[] == ![]`: `![]` is `false` → `0`, `[]` → `\'\'` → `0`. `NaN` equals nothing.',
          },
          difficulty: 2,
        },
        {
          id: 'to-primitive-hint',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nconst obj = {\n  valueOf() { return 10; },\n  toString() { return \'obj\'; },\n};\nconsole.log(`${obj}`, obj + 1);\n```',
            en: 'What does the code print?\n\n```js\nconst obj = {\n  valueOf() { return 10; },\n  toString() { return \'obj\'; },\n};\nconsole.log(`${obj}`, obj + 1);\n```',
          },
          options: [
            { id: 'a', text: '`obj 11`' },
            { id: 'b', text: '`10 11`' },
            { id: 'c', text: '`obj obj1`' },
            { id: 'd', text: '`10 101`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Шаблонная строка использует подсказку `"string"` — сначала `toString()`. Бинарный `+` использует `"default"` — сначала `valueOf()`, получается `10 + 1 = 11`.',
            en: 'A template literal uses the `"string"` hint, so `toString()` goes first. Binary `+` uses `"default"`, so `valueOf()` goes first and gives `10 + 1 = 11`.',
          },
          difficulty: 2,
        },
        {
          id: 'same-value',
          kind: 'single',
          prompt: {
            ru: 'Какой вариант вернёт `true` для `NaN` и `NaN`, но `false` для `0` и `-0`?',
            en: 'Which option returns `true` for `NaN` vs `NaN` but `false` for `0` vs `-0`?',
          },
          options: [
            { id: 'a', text: '`a === b`' },
            { id: 'b', text: '`[a].includes(b)`' },
            { id: 'c', text: '`Object.is(a, b)`' },
            { id: 'd', text: '`a == b`' },
          ],
          correct: ['c'],
          explanation: {
            ru: '`Object.is` реализует SameValue: `NaN` равен себе, а `+0` и `-0` различаются. `includes` использует SameValueZero, где `NaN` равен себе, но и нули равны. `===` и `==` считают `NaN` неравным себе.',
            en: '`Object.is` implements SameValue: `NaN` equals itself and `+0` differs from `-0`. `includes` uses SameValueZero, where `NaN` equals itself but the zeros are equal too. `===` and `==` treat `NaN` as unequal to itself.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'loose-equals',
          title: { ru: 'Свой алгоритм ==', en: 'Your own == algorithm' },
          description: {
            ru: 'Напишите `looseEquals(a, b)`, повторяющую алгоритм `==` для значений типов `undefined`, `null`, `boolean`, `number`, `string` и объектов (BigInt и Symbol не проверяются). Объект приводится к примитиву с подсказкой `"default"`: сначала `valueOf()`, затем `toString()`. Не используйте операторы `==` и `!=`: тесты проверяют исходный код.',
            en: 'Write `looseEquals(a, b)` that reproduces the `==` algorithm for `undefined`, `null`, `boolean`, `number`, `string` and objects (BigInt and Symbol are not tested). An object is converted to a primitive with the `"default"` hint: `valueOf()` first, then `toString()`. Do not use the `==` or `!=` operators: the tests inspect the source.',
          },
          difficulty: 3,
          language: 'javascript',
          starter: 'function looseEquals(a, b) {\n  return a === b;\n}\n',
          solution: `function looseEquals(a, b) {
  const isObject = (v) => (typeof v === 'object' && v !== null) || typeof v === 'function';
  const toPrimitive = (obj) => {
    for (const method of ['valueOf', 'toString']) {
      if (typeof obj[method] === 'function') {
        const result = obj[method]();
        if (!isObject(result)) return result;
      }
    }
    throw new TypeError('Cannot convert object to primitive value');
  };
  const aNullish = a === null || a === undefined;
  const bNullish = b === null || b === undefined;
  if (aNullish || bNullish) return aNullish && bNullish;
  if (typeof a === typeof b) return a === b;
  if (typeof a === 'boolean') return looseEquals(Number(a), b);
  if (typeof b === 'boolean') return looseEquals(a, Number(b));
  if (typeof a === 'number' && typeof b === 'string') return a === Number(b);
  if (typeof a === 'string' && typeof b === 'number') return Number(a) === b;
  if (isObject(a) && !isObject(b)) return looseEquals(toPrimitive(a), b);
  if (!isObject(a) && isObject(b)) return looseEquals(a, toPrimitive(b));
  return false;
}
`,
          tests: `
const values = [undefined, null, true, false, 0, 1, -0, NaN, '', '0', '1', ' 1 ', 'a', [], [0], [1], ['a'], {}, { valueOf: () => 1 }, { toString: () => 'a' }];

test('does not use == or !=', () => {
  expect(/[^=!]==[^=]|!=[^=]/.test(source)).toBe(false);
});

test('null and undefined', () => {
  expect(looseEquals(null, undefined)).toBe(true);
  expect(looseEquals(null, 0)).toBe(false);
  expect(looseEquals(undefined, '')).toBe(false);
});

test('numbers, strings and booleans', () => {
  expect(looseEquals('1', 1)).toBe(true);
  expect(looseEquals('0', false)).toBe(true);
  expect(looseEquals('', 0)).toBe(true);
  expect(looseEquals(NaN, NaN)).toBe(false);
});

test('objects convert to primitives', () => {
  expect(looseEquals([], false)).toBe(true);
  expect(looseEquals([1], 1)).toBe(true);
  expect(looseEquals({ valueOf: () => 1 }, true)).toBe(true);
  const obj = {};
  expect(looseEquals(obj, obj)).toBe(true);
  expect(looseEquals({}, {})).toBe(false);
});

test('matches == on every pair', () => {
  const mismatches = [];
  for (const a of values) {
    for (const b of values) {
      if (looseEquals(a, b) !== (a == b)) mismatches.push([a, b]);
    }
  }
  expect(mismatches).toEqual([]);
});
`,
          hints: [
            {
              ru: 'Порядок шагов: `null`/`undefined`; одинаковый тип → `===`; булево → число; число и строка → число; объект → примитив и повторить сравнение.',
              en: 'Step order: `null`/`undefined`; same type → `===`; boolean → number; number and string → number; object → primitive and compare again.',
            },
          ],
        },
      ],
    },
    {
      id: 'numbers-bigint',
      title: { ru: 'Числа, NaN и BigInt', en: 'Numbers, NaN and BigInt' },
      summary: {
        ru: 'IEEE-754, точность и безопасные целые, NaN и -0, разбор строк, правила BigInt.',
        en: 'IEEE-754, precision and safe integers, NaN and -0, parsing strings, BigInt rules.',
      },
      sources: [
        { title: 'MDN — Number', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number' },
        { title: 'MDN — BigInt', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt' },
        { title: 'javascript.info — Numbers', url: 'https://javascript.info/number' },
        { title: 'ECMAScript — The Number Type', url: 'https://tc39.es/ecma262/#sec-ecmascript-language-types-number-type' },
      ],
      quiz: [
        {
          id: 'isnan-diff',
          kind: 'single',
          prompt: {
            ru: 'Что вернут `isNaN(\'abc\')` и `Number.isNaN(\'abc\')`?',
            en: 'What do `isNaN(\'abc\')` and `Number.isNaN(\'abc\')` return?',
          },
          options: [
            { id: 'a', text: '`true`, `true`' },
            { id: 'b', text: '`true`, `false`' },
            { id: 'c', text: '`false`, `false`' },
            { id: 'd', text: '`false`, `true`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Глобальная `isNaN` сначала вызывает `Number(\'abc\')`, получает `NaN` и возвращает `true`. `Number.isNaN` ничего не преобразует: строка — не `NaN`.',
            en: 'The global `isNaN` first calls `Number(\'abc\')`, gets `NaN` and returns `true`. `Number.isNaN` converts nothing: a string is not `NaN`.',
          },
          difficulty: 1,
        },
        {
          id: 'safe-integer',
          kind: 'single',
          prompt: {
            ru: 'Что выведет `console.log(2 ** 53 === 2 ** 53 + 1)`?',
            en: 'What does `console.log(2 ** 53 === 2 ** 53 + 1)` print?',
          },
          options: [
            { id: 'a', text: '`true`' },
            { id: 'b', text: '`false`' },
            { id: 'c', text: { ru: 'Ошибку `RangeError`', en: 'A `RangeError`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Мантисса double хранит 52 бита, поэтому выше 2^53 представимы только чётные целые, и `2 ** 53 + 1` округляется до `2 ** 53`. Ошибки переполнения у `number` нет.',
            en: 'A double stores 52 fraction bits, so above 2^53 only even integers are representable and `2 ** 53 + 1` rounds to `2 ** 53`. `number` has no overflow error.',
          },
          difficulty: 2,
        },
        {
          id: 'bigint-rules',
          kind: 'multiple',
          prompt: { ru: 'Какие выражения бросают `TypeError`?', en: 'Which expressions throw a `TypeError`?' },
          options: [
            { id: 'a', text: '`1n + 1`' },
            { id: 'b', text: '`1n < 2`' },
            { id: 'c', text: '`+1n`' },
            { id: 'd', text: '`1n == 1`' },
            { id: 'e', text: '`Math.max(1n, 2n)`' },
          ],
          correct: ['a', 'c', 'e'],
          explanation: {
            ru: 'Арифметика не смешивает BigInt и number, унарный плюс для BigInt запрещён, а `Math.max` приводит аргументы к number, что для BigInt бросает ошибку. Сравнения `<` и `==` между типами разрешены и сравнивают математические значения.',
            en: 'Arithmetic does not mix BigInt and number, unary plus is forbidden for BigInt, and `Math.max` converts its arguments to number, which throws for BigInt. The `<` and `==` comparisons across types are allowed and compare mathematical values.',
          },
          difficulty: 2,
        },
        {
          id: 'parse-int',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nconsole.log([\'1\', \'2\', \'3\'].map(parseInt));\n```',
            en: 'What does the code print?\n\n```js\nconsole.log([\'1\', \'2\', \'3\'].map(parseInt));\n```',
          },
          options: [
            { id: 'a', text: '`[1, 2, 3]`' },
            { id: 'b', text: '`[1, NaN, NaN]`' },
            { id: 'c', text: '`[NaN, NaN, NaN]`' },
            { id: 'd', text: '`[1, 2, NaN]`' },
          ],
          correct: ['b'],
          explanation: {
            ru: '`map` передаёт `(element, index)`, и индекс становится основанием: `parseInt(\'1\', 0)` — основание 0 означает «по умолчанию», получается 1; `parseInt(\'2\', 1)` — основание 1 недопустимо, `NaN`; `parseInt(\'3\', 2)` — цифры 3 в двоичной системе нет, `NaN`.',
            en: '`map` passes `(element, index)` and the index becomes the radix: `parseInt(\'1\', 0)` — radix 0 means "default", giving 1; `parseInt(\'2\', 1)` — radix 1 is invalid, `NaN`; `parseInt(\'3\', 2)` — there is no digit 3 in binary, `NaN`.',
          },
          difficulty: 2,
        },
        {
          id: 'negative-zero',
          kind: 'multiple',
          prompt: { ru: 'Какие выражения истинны?', en: 'Which expressions are true?' },
          options: [
            { id: 'a', text: '`-0 === 0`' },
            { id: 'b', text: '`Object.is(-0, 0)`' },
            { id: 'c', text: '`1 / -0 === -Infinity`' },
            { id: 'd', text: '`0.1 + 0.2 === 0.3`' },
          ],
          correct: ['a', 'c'],
          explanation: {
            ru: '`===` считает нули равными, а `Object.is` их различает. Деление на `-0` даёт `-Infinity`. `0.1 + 0.2` равно `0.30000000000000004` из-за двоичного представления.',
            en: '`===` treats the zeros as equal while `Object.is` tells them apart. Dividing by `-0` gives `-Infinity`. `0.1 + 0.2` is `0.30000000000000004` because of the binary representation.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'big-factorial',
          title: { ru: 'Точный факториал', en: 'Exact factorial' },
          description: {
            ru: 'Напишите `factorial(n)`, которая принимает целое `n >= 0` типа `number` и возвращает `n!` типа `bigint` без потери точности. Для отрицательных и дробных `n` бросайте `RangeError`.',
            en: 'Write `factorial(n)` that takes an integer `n >= 0` of type `number` and returns `n!` as a `bigint` without losing precision. Throw a `RangeError` for negative or fractional `n`.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function factorial(n) {\n  let result = 1;\n  for (let i = 2; i <= n; i++) result *= i;\n  return result;\n}\n',
          solution:
            "function factorial(n) {\n  if (!Number.isInteger(n) || n < 0) throw new RangeError('n must be a non-negative integer');\n  let result = 1n;\n  for (let i = 2n; i <= BigInt(n); i++) result *= i;\n  return result;\n}\n",
          tests: `
test('returns a bigint', () => {
  expect(typeof factorial(5)).toBe('bigint');
  expect(factorial(5)).toBe(120n);
});

test('0! is 1', () => {
  expect(factorial(0)).toBe(1n);
});

test('stays exact above MAX_SAFE_INTEGER', () => {
  expect(factorial(25)).toBe(15511210043330985984000000n);
});

test('rejects invalid input', () => {
  expect(() => factorial(-1)).toThrow(RangeError);
  expect(() => factorial(2.5)).toThrow(RangeError);
});
`,
          hints: [
            {
              ru: 'Начните с `1n` и умножайте на `BigInt(i)`: смешивать BigInt и number в арифметике нельзя.',
              en: 'Start from `1n` and multiply by `BigInt(i)`: BigInt and number cannot be mixed in arithmetic.',
            },
          ],
        },
      ],
    },
    {
      id: 'nullish-optional-chaining',
      title: { ru: 'Операторы ?? и ?.', en: 'The ?? and ?. operators' },
      summary: {
        ru: 'Нулевое слияние против ||, опциональная цепочка и её короткое замыкание, ??=, ||=, &&=.',
        en: 'Nullish coalescing vs ||, optional chaining and its short-circuiting, ??=, ||=, &&=.',
      },
      sources: [
        { title: 'MDN — Nullish coalescing operator (??)', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing' },
        { title: 'MDN — Optional chaining (?.)', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining' },
        { title: 'javascript.info — Optional chaining', url: 'https://javascript.info/optional-chaining' },
      ],
      quiz: [
        {
          id: 'or-vs-nullish',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nconst a = 0;\nconsole.log(a || 5, a ?? 5);\n```',
            en: 'What does the code print?\n\n```js\nconst a = 0;\nconsole.log(a || 5, a ?? 5);\n```',
          },
          options: [
            { id: 'a', text: '`5 5`' },
            { id: 'b', text: '`5 0`' },
            { id: 'c', text: '`0 5`' },
            { id: 'd', text: '`0 0`' },
          ],
          correct: ['b'],
          explanation: {
            ru: '`||` заменяет любое ложное значение, включая `0`. `??` заменяет только `null` и `undefined`, поэтому оставляет `0`.',
            en: '`||` replaces any falsy value, `0` included. `??` replaces only `null` and `undefined`, so it keeps `0`.',
          },
          difficulty: 1,
        },
        {
          id: 'chain-short-circuit',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nlet calls = 0;\nconst user = null;\nconst r = user?.profile.getName(calls++);\nconsole.log(r, calls);\n```',
            en: 'What does the code print?\n\n```js\nlet calls = 0;\nconst user = null;\nconst r = user?.profile.getName(calls++);\nconsole.log(r, calls);\n```',
          },
          options: [
            { id: 'a', text: '`undefined 0`' },
            { id: 'b', text: '`undefined 1`' },
            { id: 'c', text: { ru: 'Ошибку `TypeError`', en: 'A `TypeError`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Когда `user` равен `null`, `?.` пропускает весь остаток цепочки: `.profile`, вызов и вычисление аргумента `calls++`. Ошибки нет, хотя у `.profile` нет своего `?.`.',
            en: 'When `user` is `null`, `?.` skips the entire rest of the chain: `.profile`, the call and evaluating the `calls++` argument. There is no error even though `.profile` has no `?.` of its own.',
          },
          difficulty: 2,
        },
        {
          id: 'syntax-errors',
          kind: 'multiple',
          prompt: { ru: 'Какие строки — синтаксические ошибки?', en: 'Which lines are syntax errors?' },
          options: [
            { id: 'a', text: '`a || b ?? c`' },
            { id: 'b', text: '`(a || b) ?? c`' },
            { id: 'c', text: '`obj?.x = 1`' },
            { id: 'd', text: '`obj?.[key]?.()`' },
          ],
          correct: ['a', 'c'],
          explanation: {
            ru: 'Смешивать `??` с `||`/`&&` без скобок запрещено, а опциональная цепочка не может стоять слева от присваивания. Вариант со скобками и `obj?.[key]?.()` корректны.',
            en: 'Mixing `??` with `||`/`&&` without parentheses is forbidden, and an optional chain cannot be the target of an assignment. The parenthesised version and `obj?.[key]?.()` are valid.',
          },
          difficulty: 2,
        },
        {
          id: 'call-non-function',
          kind: 'single',
          prompt: {
            ru: 'Что произойдёт?\n\n```js\nconst api = { send: \'not a function\' };\napi.send?.();\n```',
            en: 'What happens?\n\n```js\nconst api = { send: \'not a function\' };\napi.send?.();\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Вернётся `undefined`', en: 'It returns `undefined`' } },
            { id: 'b', text: { ru: 'Будет `TypeError`: `api.send` не функция', en: 'A `TypeError`: `api.send` is not a function' } },
            { id: 'c', text: { ru: 'Вернётся строка', en: 'It returns the string' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`?.()` проверяет только `null` и `undefined`. Строка не nullish, поэтому вызов выполняется и падает с `TypeError`. Проверки «это функция?» оператор не делает.',
            en: '`?.()` checks only for `null` and `undefined`. A string is not nullish, so the call happens and fails with a `TypeError`. The operator does not check "is it a function".',
          },
          difficulty: 2,
        },
        {
          id: 'logical-assignment',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nconst o = { a: 0, b: null, c: \'x\' };\no.a ||= 1;\no.b ??= 2;\no.c &&= 3;\nconsole.log(o.a, o.b, o.c);\n```',
            en: 'What does the code print?\n\n```js\nconst o = { a: 0, b: null, c: \'x\' };\no.a ||= 1;\no.b ??= 2;\no.c &&= 3;\nconsole.log(o.a, o.b, o.c);\n```',
          },
          options: [
            { id: 'a', text: '`1 2 3`' },
            { id: 'b', text: "`0 2 'x'`" },
            { id: 'c', text: '`1 null 3`' },
            { id: 'd', text: "`1 2 'x'`" },
          ],
          correct: ['a'],
          explanation: {
            ru: '`0` ложно, поэтому `||=` присваивает 1; `null` — nullish, `??=` присваивает 2; `\'x\'` истинно, `&&=` присваивает 3.',
            en: '`0` is falsy so `||=` assigns 1; `null` is nullish so `??=` assigns 2; `\'x\'` is truthy so `&&=` assigns 3.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'get-path',
          title: { ru: 'Безопасное чтение по пути', en: 'Safe path access' },
          description: {
            ru: 'Напишите `getPath(obj, path, fallback)`. `path` — строка с ключами через точку (`\'user.tags.0\'`). Функция не бросает ошибку, если промежуточное значение `null` или `undefined`, и возвращает `fallback`, только если итоговое значение `null` или `undefined`. Значения `0`, `\'\'` и `false` возвращаются как есть.',
            en: 'Write `getPath(obj, path, fallback)`. `path` is a dot-separated key string (`\'user.tags.0\'`). The function does not throw when an intermediate value is `null` or `undefined`, and returns `fallback` only when the final value is `null` or `undefined`. The values `0`, `\'\'` and `false` are returned as is.',
          },
          difficulty: 1,
          language: 'javascript',
          starter:
            "function getPath(obj, path, fallback) {\n  let current = obj;\n  for (const key of path.split('.')) current = current && current[key];\n  return current || fallback;\n}\n",
          solution:
            "function getPath(obj, path, fallback) {\n  let current = obj;\n  for (const key of path.split('.')) current = current?.[key];\n  return current ?? fallback;\n}\n",
          tests: `
const data = { user: { name: 'Ann', age: 0, active: false, nick: '', tags: ['a', 'b'], boss: null } };

test('reads nested values and array indices', () => {
  expect(getPath(data, 'user.name', 'x')).toBe('Ann');
  expect(getPath(data, 'user.tags.1', 'x')).toBe('b');
});

test('keeps falsy but defined values', () => {
  expect(getPath(data, 'user.age', 42)).toBe(0);
  expect(getPath(data, 'user.active', true)).toBe(false);
  expect(getPath(data, 'user.nick', 'anon')).toBe('');
});

test('falls back for missing paths without throwing', () => {
  expect(getPath(data, 'user.boss.name', 'none')).toBe('none');
  expect(getPath(data, 'company.address.city', 'none')).toBe('none');
  expect(getPath(null, 'a', 'none')).toBe('none');
});
`,
          hints: [
            {
              ru: '`current?.[key]` и `current ?? fallback` решают обе части задачи.',
              en: '`current?.[key]` and `current ?? fallback` solve both parts.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'typeof-nan',
      kind: 'single',
      prompt: {
        ru: 'Что выведет `console.log(typeof NaN, NaN === NaN, [NaN].includes(NaN))`?',
        en: 'What does `console.log(typeof NaN, NaN === NaN, [NaN].includes(NaN))` print?',
      },
      options: [
        { id: 'a', text: '`number false true`' },
        { id: 'b', text: '`NaN false false`' },
        { id: 'c', text: '`number false false`' },
        { id: 'd', text: '`undefined true true`' },
      ],
      correct: ['a'],
      explanation: {
        ru: '`NaN` — значение типа `number`. `===` считает его неравным себе, а `includes` использует SameValueZero, где `NaN` равен `NaN`.',
        en: '`NaN` is a value of type `number`. `===` treats it as unequal to itself, while `includes` uses SameValueZero, where `NaN` equals `NaN`.',
      },
      difficulty: 1,
    },
    {
      id: 'nullish-vs-loose-null',
      kind: 'multiple',
      prompt: {
        ru: 'Какие проверки истинны **только** для `null` и `undefined`?',
        en: 'Which checks are true for `null` and `undefined` **only**?',
      },
      options: [
        { id: 'a', text: '`x == null`' },
        { id: 'b', text: '`!x`' },
        { id: 'c', text: '`x === null || x === undefined`' },
        { id: 'd', text: '`typeof x === "undefined"`' },
      ],
      correct: ['a', 'c'],
      explanation: {
        ru: 'По правилам `==` значение `null` равно только `null` и `undefined`, поэтому `x == null` эквивалентно явной проверке из третьего варианта. `!x` истинно и для `0`, `\'\'`, `NaN`, а `typeof` не видит `null`.',
        en: 'By the `==` rules `null` equals only `null` and `undefined`, so `x == null` is equivalent to the explicit check in the third option. `!x` is also true for `0`, `\'\'` and `NaN`, and `typeof` misses `null`.',
      },
      difficulty: 2,
    },
    {
      id: 'bigint-equality',
      kind: 'single',
      prompt: {
        ru: 'Что выведет `console.log(1n == 1, 1n === 1, typeof (1n * 2n))`?',
        en: 'What does `console.log(1n == 1, 1n === 1, typeof (1n * 2n))` print?',
      },
      options: [
        { id: 'a', text: '`true false bigint`' },
        { id: 'b', text: '`false false bigint`' },
        { id: 'c', text: '`true true number`' },
        { id: 'd', text: { ru: 'Ошибку `TypeError`', en: 'A `TypeError`' } },
      ],
      correct: ['a'],
      explanation: {
        ru: '`==` сравнивает BigInt и number по математическому значению, `===` требует одинакового типа. Произведение двух BigInt — BigInt. Ошибку дала бы только смешанная арифметика вроде `1n * 2`.',
        en: '`==` compares BigInt and number by mathematical value, `===` requires the same type. The product of two BigInts is a BigInt. Only mixed arithmetic such as `1n * 2` would throw.',
      },
      difficulty: 2,
    },
    {
      id: 'symbol-coercion',
      kind: 'multiple',
      prompt: {
        ru: 'Дано `const s = Symbol(\'id\')`. Какие выражения бросают `TypeError`?',
        en: 'Given `const s = Symbol(\'id\')`, which expressions throw a `TypeError`?',
      },
      options: [
        { id: 'a', text: "`'key: ' + s`" },
        { id: 'b', text: '`String(s)`' },
        { id: 'c', text: '`s.description`' },
        { id: 'd', text: '`+s`' },
        { id: 'e', text: '`!s`' },
      ],
      correct: ['a', 'd'],
      explanation: {
        ru: 'Неявное приведение символа к строке или числу запрещено, поэтому конкатенация и унарный плюс бросают ошибку. `String(s)` — явное преобразование, оно возвращает `"Symbol(id)"`. `description` — обычное свойство, а ToBoolean для символа всегда `true`.',
        en: 'Implicit conversion of a symbol to a string or number is forbidden, so concatenation and unary plus throw. `String(s)` is an explicit conversion and returns `"Symbol(id)"`. `description` is a plain property, and ToBoolean of a symbol is always `true`.',
      },
      difficulty: 3,
    },
  ],
  tasks: [
    {
      id: 'to-primitive',
      title: { ru: 'Реализация ToPrimitive', en: 'Implement ToPrimitive' },
      description: {
        ru: 'Напишите `toPrimitive(value, hint = \'default\')`, повторяющую абстрактную операцию ToPrimitive. Примитивы (включая `null`) возвращаются как есть. Если у объекта есть метод `Symbol.toPrimitive`, вызовите его с подсказкой; если он вернул объект — бросьте `TypeError`. Иначе для `\'string\'` пробуйте `toString`, затем `valueOf`, а для `\'number\'` и `\'default\'` — в обратном порядке; первый результат-примитив возвращается. Если ни один метод не дал примитив, бросьте `TypeError`.',
        en: 'Write `toPrimitive(value, hint = \'default\')` that reproduces the ToPrimitive abstract operation. Primitives (including `null`) are returned as is. If the object has a `Symbol.toPrimitive` method, call it with the hint; if it returns an object, throw a `TypeError`. Otherwise try `toString` then `valueOf` for `\'string\'`, and the reverse order for `\'number\'` and `\'default\'`; return the first primitive result. If no method gives a primitive, throw a `TypeError`.',
      },
      difficulty: 2,
      language: 'javascript',
      starter: "function toPrimitive(value, hint = 'default') {\n  return value.valueOf();\n}\n",
      solution: `function toPrimitive(value, hint = 'default') {
  const isObject = (v) => (typeof v === 'object' && v !== null) || typeof v === 'function';
  if (!isObject(value)) return value;
  const exotic = value[Symbol.toPrimitive];
  if (exotic !== undefined && exotic !== null) {
    const result = exotic.call(value, hint);
    if (isObject(result)) throw new TypeError('Symbol.toPrimitive must return a primitive');
    return result;
  }
  const order = hint === 'string' ? ['toString', 'valueOf'] : ['valueOf', 'toString'];
  for (const name of order) {
    const method = value[name];
    if (typeof method === 'function') {
      const result = method.call(value);
      if (!isObject(result)) return result;
    }
  }
  throw new TypeError('Cannot convert object to primitive value');
}
`,
      tests: `
const money = { valueOf: () => 42, toString: () => '$42' };

test('primitives pass through', () => {
  expect(toPrimitive(5)).toBe(5);
  expect(toPrimitive(null)).toBe(null);
  expect(toPrimitive('s', 'number')).toBe('s');
});

test('hint decides the order', () => {
  expect(toPrimitive(money)).toBe(42);
  expect(toPrimitive(money, 'number')).toBe(42);
  expect(toPrimitive(money, 'string')).toBe('$42');
});

test('falls through to the next method when one returns an object', () => {
  expect(toPrimitive({})).toBe('[object Object]');
  expect(toPrimitive([1, 2], 'number')).toBe('1,2');
});

test('Symbol.toPrimitive receives the hint', () => {
  const obj = { [Symbol.toPrimitive]: (hint) => 'hint:' + hint };
  expect(toPrimitive(obj)).toBe('hint:default');
  expect(toPrimitive(obj, 'string')).toBe('hint:string');
});

test('throws when nothing returns a primitive', () => {
  const bad = { valueOf: () => ({}), toString: () => ({}) };
  expect(() => toPrimitive(bad)).toThrow(TypeError);
  expect(() => toPrimitive({ [Symbol.toPrimitive]: () => ({}) })).toThrow(TypeError);
});
`,
      hints: [
        {
          ru: 'Сначала отделите примитивы, затем проверьте `value[Symbol.toPrimitive]`, и только потом перебирайте методы в порядке, заданном подсказкой.',
          en: 'Separate primitives first, then check `value[Symbol.toPrimitive]`, and only then try the methods in the order the hint sets.',
        },
      ],
    },
  ],
};
