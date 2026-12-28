import type { SectionDef } from '../../../types';

export const objects: SectionDef = {
  id: 'objects',
  title: { ru: 'Объекты', en: 'Objects' },
  summary: {
    ru: 'Дескрипторы свойств, геттеры и сеттеры, Proxy и Reflect, неизменяемость, копирование, деструктуризация и spread.',
    en: 'Property descriptors, getters and setters, Proxy and Reflect, immutability, copying, destructuring and spread.',
  },
  articles: [
    {
      id: 'property-descriptors',
      title: { ru: 'Дескрипторы, геттеры и сеттеры', en: 'Descriptors, getters and setters' },
      summary: {
        ru: 'Флаги writable, enumerable, configurable, значения по умолчанию defineProperty, аксессоры, перечисление и порядок ключей.',
        en: 'The writable, enumerable and configurable flags, defineProperty defaults, accessors, listing keys and key order.',
      },
      sources: [
        { title: 'MDN — Object.defineProperty', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/defineProperty' },
        { title: 'javascript.info — Property flags and descriptors', url: 'https://javascript.info/property-descriptors' },
        { title: 'javascript.info — Property getters and setters', url: 'https://javascript.info/property-accessors' },
        { title: 'ECMAScript — OrdinaryOwnPropertyKeys', url: 'https://tc39.es/ecma262/#sec-ordinaryownpropertykeys' },
      ],
      quiz: [
        {
          id: 'define-defaults',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код (нестрогий режим)?\n\n```js\nconst o = {};\nObject.defineProperty(o, \'x\', { value: 1 });\no.x = 2;\nconsole.log(o.x, Object.keys(o).length);\n```',
            en: 'What does the code print (sloppy mode)?\n\n```js\nconst o = {};\nObject.defineProperty(o, \'x\', { value: 1 });\no.x = 2;\nconsole.log(o.x, Object.keys(o).length);\n```',
          },
          options: [
            { id: 'a', text: '`2 1`' },
            { id: 'b', text: '`1 0`' },
            { id: 'c', text: '`1 1`' },
            { id: 'd', text: '`2 0`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Неуказанные флаги у `defineProperty` равны `false`: свойство незаписываемое (присваивание молча игнорируется) и неперечисляемое (не попадает в `Object.keys`).',
            en: 'Flags not given to `defineProperty` are `false`: the property is non-writable (the assignment is silently ignored) and non-enumerable (it does not show up in `Object.keys`).',
          },
          difficulty: 1,
        },
        {
          id: 'non-configurable',
          kind: 'multiple',
          prompt: {
            ru: 'Свойство создано с `{ value: 1, writable: true, configurable: false }`. Что ещё можно сделать?',
            en: 'A property was created with `{ value: 1, writable: true, configurable: false }`. What can still be done?',
          },
          options: [
            { id: 'a', text: { ru: 'Изменить значение присваиванием', en: 'Change the value by assignment' } },
            { id: 'b', text: { ru: 'Сделать его `writable: false`', en: 'Make it `writable: false`' } },
            { id: 'c', text: { ru: 'Удалить его через `delete`', en: 'Delete it with `delete`' } },
            { id: 'd', text: { ru: 'Превратить его в аксессор с `get`', en: 'Turn it into an accessor with `get`' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Неконфигурируемое свойство нельзя удалить и нельзя превратить в аксессор. Но пока оно записываемое, значение меняется, а `writable` можно перевести из `true` в `false` (обратно — нельзя).',
            en: 'A non-configurable property cannot be deleted or turned into an accessor. While it is writable the value can change, and `writable` can go from `true` to `false` (not back).',
          },
          difficulty: 2,
        },
        {
          id: 'key-order',
          kind: 'single',
          prompt: {
            ru: 'Что выведет `console.log(Object.keys({ b: 1, 10: 1, a: 1, 2: 1 }))`?',
            en: 'What does `console.log(Object.keys({ b: 1, 10: 1, a: 1, 2: 1 }))` print?',
          },
          options: [
            { id: 'a', text: "`['b', '10', 'a', '2']`" },
            { id: 'b', text: "`['2', '10', 'b', 'a']`" },
            { id: 'c', text: "`['10', '2', 'a', 'b']`" },
            { id: 'd', text: "`['a', 'b', '2', '10']`" },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Сначала идут целочисленные ключи по возрастанию числа (`2`, `10`), затем остальные строки в порядке добавления (`b`, `a`). Сортировки строк по алфавиту нет.',
            en: 'Integer-like keys come first in ascending numeric order (`2`, `10`), then the other strings in insertion order (`b`, `a`). Strings are not sorted alphabetically.',
          },
          difficulty: 2,
        },
        {
          id: 'getter-only',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код (строгий режим)?\n\n```js\n\'use strict\';\nconst o = { get x() { return 1; } };\ntry { o.x = 5; } catch (e) { console.log(e.name); }\nconsole.log(o.x);\n```',
            en: 'What does the code print (strict mode)?\n\n```js\n\'use strict\';\nconst o = { get x() { return 1; } };\ntry { o.x = 5; } catch (e) { console.log(e.name); }\nconsole.log(o.x);\n```',
          },
          options: [
            { id: 'a', text: '`5`' },
            { id: 'b', text: '`TypeError` `1`' },
            { id: 'c', text: '`1`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'У аксессора без сеттера запись невозможна; в строгом режиме это `TypeError`. Значение по-прежнему вычисляет геттер — 1. В нестрогом режиме запись была бы молча проигнорирована.',
            en: 'An accessor without a setter cannot be written; in strict mode that is a `TypeError`. The getter still computes 1. In sloppy mode the write would be silently ignored.',
          },
          difficulty: 2,
        },
        {
          id: 'list-keys',
          kind: 'multiple',
          prompt: {
            ru: 'Какие методы вернут **неперечисляемое** собственное свойство?',
            en: 'Which methods return a **non-enumerable** own property?',
          },
          options: [
            { id: 'a', text: '`Object.keys`' },
            { id: 'b', text: '`Object.getOwnPropertyNames`' },
            { id: 'c', text: '`Reflect.ownKeys`' },
            { id: 'd', text: '`for...in`' },
          ],
          correct: ['b', 'c'],
          explanation: {
            ru: '`getOwnPropertyNames` и `Reflect.ownKeys` возвращают все собственные ключи независимо от `enumerable`. `Object.keys` и `for...in` видят только перечисляемые.',
            en: '`getOwnPropertyNames` and `Reflect.ownKeys` return all own keys regardless of `enumerable`. `Object.keys` and `for...in` see only enumerable ones.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'lazy-property',
          title: { ru: 'Ленивое свойство', en: 'A lazy property' },
          description: {
            ru: 'Напишите `defineLazy(obj, key, compute)`. Свойство `key` должно быть перечисляемым; при первом чтении оно вызывает `compute()` и заменяет себя **свойством данных** с этим значением (незаписываемым и перечисляемым). `compute` вызывается не больше одного раза, а до первого чтения — ни разу. Функция возвращает `obj`.',
            en: 'Write `defineLazy(obj, key, compute)`. The `key` property must be enumerable; on the first read it calls `compute()` and replaces itself with a **data property** holding that value (non-writable and enumerable). `compute` runs at most once, and not at all before the first read. The function returns `obj`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function defineLazy(obj, key, compute) {\n  obj[key] = compute();\n  return obj;\n}\n',
          solution: `function defineLazy(obj, key, compute) {
  Object.defineProperty(obj, key, {
    enumerable: true,
    configurable: true,
    get() {
      const value = compute();
      Object.defineProperty(obj, key, { value, writable: false, enumerable: true, configurable: false });
      return value;
    },
  });
  return obj;
}
`,
          tests: `
test('does not compute before the first read', () => {
  const compute = fn(() => 42);
  defineLazy({}, 'answer', compute);
  expect(compute).toHaveBeenCalledTimes(0);
});

test('computes once', () => {
  const compute = fn(() => ({ big: true }));
  const obj = defineLazy({}, 'data', compute);
  const first = obj.data;
  expect(obj.data).toBe(first);
  expect(compute).toHaveBeenCalledTimes(1);
});

test('becomes a non-writable data property', () => {
  const obj = defineLazy({}, 'x', () => 1);
  void obj.x;
  const descriptor = Object.getOwnPropertyDescriptor(obj, 'x');
  expect(descriptor.value).toBe(1);
  expect(descriptor.writable).toBe(false);
  expect(descriptor.get).toBeUndefined();
});

test('is enumerable before and after', () => {
  const obj = defineLazy({ a: 1 }, 'b', () => 2);
  expect(Object.keys(obj)).toEqual(['a', 'b']);
  void obj.b;
  expect(Object.keys(obj)).toEqual(['a', 'b']);
});
`,
          hints: [
            {
              ru: 'Сначала определите аксессор с `configurable: true`, а внутри геттера переопределите свойство через `defineProperty` с `value`.',
              en: 'First define an accessor with `configurable: true`, and inside the getter redefine the property with `defineProperty` and a `value`.',
            },
          ],
        },
      ],
    },
    {
      id: 'proxy-reflect',
      title: { ru: 'Proxy и Reflect', en: 'Proxy and Reflect' },
      summary: {
        ru: 'Ловушки, Reflect и receiver, инварианты, валидация, наблюдаемость, ограничения с приватными полями и внутренними слотами.',
        en: 'Traps, Reflect and the receiver, invariants, validation, observability, limits with private fields and internal slots.',
      },
      sources: [
        { title: 'MDN — Proxy', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy' },
        { title: 'MDN — Reflect', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect' },
        { title: 'javascript.info — Proxy and Reflect', url: 'https://javascript.info/proxy' },
      ],
      quiz: [
        {
          id: 'set-trap-false',
          kind: 'single',
          prompt: {
            ru: 'Что произойдёт в строгом режиме при `proxy.x = 1`, если ловушка `set` вернула `false`?',
            en: 'What happens in strict mode on `proxy.x = 1` when the `set` trap returns `false`?',
          },
          options: [
            { id: 'a', text: { ru: 'Присваивание молча игнорируется', en: 'The assignment is silently ignored' } },
            { id: 'b', text: { ru: 'Бросается `TypeError`', en: 'A `TypeError` is thrown' } },
            { id: 'c', text: { ru: 'Значение записывается в целевой объект', en: 'The value is written to the target' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Ложный результат ловушки `set` означает неудачное присваивание: в строгом режиме это `TypeError`, в нестрогом — молчаливый отказ. В целевой объект ничего не пишется, если ловушка сама этого не сделала.',
            en: 'A falsy result from the `set` trap means a failed assignment: a `TypeError` in strict mode and a silent failure in sloppy mode. Nothing reaches the target unless the trap wrote it itself.',
          },
          difficulty: 2,
        },
        {
          id: 'proxy-map',
          kind: 'single',
          prompt: {
            ru: 'Почему `new Proxy(new Map(), {}).set(\'a\', 1)` бросает `TypeError`?',
            en: 'Why does `new Proxy(new Map(), {}).set(\'a\', 1)` throw a `TypeError`?',
          },
          options: [
            { id: 'a', text: { ru: 'У прокси нет ловушки `set`', en: 'The proxy has no `set` trap' } },
            { id: 'b', text: { ru: 'Метод вызывается с `this` = прокси, у которого нет внутреннего слота `[[MapData]]`', en: 'The method is called with `this` = the proxy, which lacks the `[[MapData]]` internal slot' } },
            { id: 'c', text: { ru: '`Map` нельзя оборачивать в прокси', en: 'A `Map` cannot be wrapped in a proxy' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`Map.prototype.set` читается через прокси и вызывается на нём. Методы `Map` работают с внутренним слотом, а прокси его не пробрасывает. Ловушка `set` тут ни при чём: она перехватывает присваивание свойства, а не вызов метода `set`.',
            en: '`Map.prototype.set` is read through the proxy and called on it. `Map` methods work with an internal slot that the proxy does not forward. The `set` trap is unrelated: it intercepts property assignment, not a call to the `set` method.',
          },
          difficulty: 3,
        },
        {
          id: 'reflect-receiver',
          kind: 'single',
          prompt: {
            ru: 'Зачем передавать `receiver` в `Reflect.get(target, key, receiver)` внутри ловушки `get`?',
            en: 'Why pass `receiver` to `Reflect.get(target, key, receiver)` inside a `get` trap?',
          },
          options: [
            { id: 'a', text: { ru: 'Чтобы геттеры целевого объекта выполнялись с `this`, равным прокси (или наследнику)', en: 'So that the target\'s getters run with `this` set to the proxy (or the inheriting object)' } },
            { id: 'b', text: { ru: 'Без него `Reflect.get` бросает ошибку', en: 'Without it `Reflect.get` throws' } },
            { id: 'c', text: { ru: 'Чтобы ловушка не вызывалась рекурсивно', en: 'To keep the trap from being called recursively' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`receiver` становится `this` для геттера. Если геттер читает другие свойства, они тоже пойдут через прокси, а при наследовании от прокси — через наследника. Аргумент необязательный и рекурсии не предотвращает.',
            en: '`receiver` becomes `this` for a getter. If the getter reads other properties they also go through the proxy, or through the heir when something inherits from the proxy. The argument is optional and does not prevent recursion.',
          },
          difficulty: 2,
        },
        {
          id: 'proxy-cannot-trap',
          kind: 'multiple',
          prompt: { ru: 'Что Proxy **не может** перехватить?', en: 'What can a Proxy **not** intercept?' },
          options: [
            { id: 'a', text: '`proxy === other`' },
            { id: 'b', text: '`typeof proxy`' },
            { id: 'c', text: "`'key' in proxy`" },
            { id: 'd', text: '`delete proxy.key`' },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Строгое равенство и `typeof` не являются операциями над объектом, у них нет ловушек. `in` перехватывает ловушка `has`, `delete` — `deleteProperty`.',
            en: 'Strict equality and `typeof` are not operations on the object and have no traps. `in` is intercepted by `has`, `delete` by `deleteProperty`.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'observe',
          title: { ru: 'Наблюдаемый объект', en: 'An observable object' },
          description: {
            ru: 'Напишите `observe(target, onChange)`, возвращающую прокси. Присваивание через прокси меняет `target` и вызывает `onChange(key, value, oldValue)`, но только если значение действительно изменилось (сравнение через `Object.is`). `delete` существующего свойства вызывает `onChange(key, undefined, oldValue)`. Чтение работает как обычно.',
            en: 'Write `observe(target, onChange)` that returns a proxy. Assigning through the proxy changes `target` and calls `onChange(key, value, oldValue)`, but only when the value really changed (compared with `Object.is`). `delete` of an existing property calls `onChange(key, undefined, oldValue)`. Reads work as usual.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function observe(target, onChange) {\n  return target;\n}\n',
          solution: `function observe(target, onChange) {
  return new Proxy(target, {
    set(obj, key, value, receiver) {
      const oldValue = obj[key];
      const ok = Reflect.set(obj, key, value, receiver);
      if (ok && !Object.is(oldValue, value)) onChange(key, value, oldValue);
      return ok;
    },
    deleteProperty(obj, key) {
      const had = Object.hasOwn(obj, key);
      const oldValue = obj[key];
      const ok = Reflect.deleteProperty(obj, key);
      if (ok && had) onChange(key, undefined, oldValue);
      return ok;
    },
  });
}
`,
          tests: `
test('reports changes', () => {
  const onChange = fn();
  const state = observe({ count: 0 }, onChange);
  state.count = 1;
  expect(onChange).toHaveBeenCalledWith('count', 1, 0);
});

test('writes through to the target', () => {
  const target = { a: 1 };
  const proxy = observe(target, () => {});
  proxy.a = 2;
  proxy.b = 3;
  expect(target).toEqual({ a: 2, b: 3 });
  expect(proxy.a).toBe(2);
});

test('ignores writes that do not change the value', () => {
  const onChange = fn();
  const state = observe({ x: NaN, y: 1 }, onChange);
  state.x = NaN;
  state.y = 1;
  expect(onChange).toHaveBeenCalledTimes(0);
});

test('reports deletes of existing keys only', () => {
  const onChange = fn();
  const state = observe({ a: 1 }, onChange);
  delete state.a;
  delete state.missing;
  expect(onChange.mock.calls).toEqual([['a', undefined, 1]]);
});
`,
          hints: [
            {
              ru: 'Ловушки `set` и `deleteProperty`; запомните старое значение до вызова `Reflect.set` / `Reflect.deleteProperty` и верните их результат.',
              en: 'Use the `set` and `deleteProperty` traps; remember the old value before calling `Reflect.set` / `Reflect.deleteProperty`, and return their result.',
            },
          ],
        },
      ],
    },
    {
      id: 'immutability-copying',
      title: { ru: 'Неизменяемость и копирование', en: 'Immutability and copying' },
      summary: {
        ru: 'Ссылки, preventExtensions/seal/freeze, глубокая заморозка, поверхностные и глубокие копии, structuredClone, неизменяемые обновления.',
        en: 'References, preventExtensions/seal/freeze, deep freeze, shallow and deep copies, structuredClone, immutable updates.',
      },
      sources: [
        { title: 'MDN — Object.freeze', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze' },
        { title: 'MDN — structuredClone', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone' },
        { title: 'MDN — Deep copy', url: 'https://developer.mozilla.org/en-US/docs/Glossary/Deep_copy' },
        { title: 'javascript.info — Object references and copying', url: 'https://javascript.info/object-copy' },
      ],
      quiz: [
        {
          id: 'freeze-shallow',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nconst cfg = Object.freeze({ db: { host: \'a\' }, port: 1 });\ncfg.port = 2;\ncfg.db.host = \'b\';\nconsole.log(cfg.port, cfg.db.host);\n```',
            en: 'What does the code print?\n\n```js\nconst cfg = Object.freeze({ db: { host: \'a\' }, port: 1 });\ncfg.port = 2;\ncfg.db.host = \'b\';\nconsole.log(cfg.port, cfg.db.host);\n```',
          },
          options: [
            { id: 'a', text: '`1 a`' },
            { id: 'b', text: '`1 b`' },
            { id: 'c', text: '`2 b`' },
          ],
          correct: ['b'],
          explanation: {
            ru: '`freeze` поверхностный: `port` защищён (в нестрогом режиме запись молча игнорируется), а вложенный объект `db` не заморожен и меняется.',
            en: '`freeze` is shallow: `port` is protected (the write is silently ignored in sloppy mode), while the nested `db` object is not frozen and changes.',
          },
          difficulty: 1,
        },
        {
          id: 'seal-vs-freeze',
          kind: 'multiple',
          prompt: {
            ru: 'Что можно сделать с объектом после `Object.seal(obj)`?',
            en: 'What can you do with an object after `Object.seal(obj)`?',
          },
          options: [
            { id: 'a', text: { ru: 'Изменить значение существующего свойства', en: 'Change an existing property\'s value' } },
            { id: 'b', text: { ru: 'Добавить новое свойство', en: 'Add a new property' } },
            { id: 'c', text: { ru: 'Удалить свойство', en: 'Delete a property' } },
            { id: 'd', text: { ru: 'Изменить вложенный объект', en: 'Modify a nested object' } },
          ],
          correct: ['a', 'd'],
          explanation: {
            ru: '`seal` запрещает добавлять и удалять свойства и менять дескрипторы, но значения остаются записываемыми. Вложенные объекты не затрагиваются ни `seal`, ни `freeze`.',
            en: '`seal` forbids adding and deleting properties and changing descriptors, but values stay writable. Nested objects are affected by neither `seal` nor `freeze`.',
          },
          difficulty: 1,
        },
        {
          id: 'json-losses',
          kind: 'multiple',
          prompt: {
            ru: 'Что теряется или искажается при `JSON.parse(JSON.stringify(value))`?',
            en: 'What is lost or distorted by `JSON.parse(JSON.stringify(value))`?',
          },
          options: [
            { id: 'a', text: { ru: '`Date` становится строкой', en: '`Date` becomes a string' } },
            { id: 'b', text: { ru: 'Свойство со значением `undefined` пропадает', en: 'A property holding `undefined` disappears' } },
            { id: 'c', text: { ru: 'Вложенные обычные объекты и массивы', en: 'Nested plain objects and arrays' } },
            { id: 'd', text: { ru: '`Map` превращается в `{}`', en: 'A `Map` turns into `{}`' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'JSON не знает `Date`, `Map` и `undefined`: дата сериализуется строкой, `Map` — пустым объектом, а свойство с `undefined` выбрасывается. Вложенные обычные объекты и массивы копируются корректно.',
            en: 'JSON knows nothing of `Date`, `Map` or `undefined`: a date is serialized as a string, a `Map` as an empty object, and a property holding `undefined` is dropped. Nested plain objects and arrays are copied correctly.',
          },
          difficulty: 2,
        },
        {
          id: 'structured-clone-limits',
          kind: 'multiple',
          prompt: {
            ru: 'С чем `structuredClone` **не** справится (бросит ошибку или не сохранит)?',
            en: 'What does `structuredClone` **not** handle (throws or does not preserve)?',
          },
          options: [
            { id: 'a', text: { ru: 'Циклические ссылки', en: 'Cyclic references' } },
            { id: 'b', text: { ru: 'Функции в свойствах', en: 'Functions in properties' } },
            { id: 'c', text: { ru: 'Прототип экземпляра класса', en: 'The prototype of a class instance' } },
            { id: 'd', text: '`Map` и `Set`' },
          ],
          correct: ['b', 'c'],
          explanation: {
            ru: 'Функции вызывают `DataCloneError`, а экземпляры классов становятся обычными объектами без прототипа класса. Циклы, `Map` и `Set` алгоритм структурного клонирования поддерживает.',
            en: 'Functions cause a `DataCloneError`, and class instances become plain objects without the class prototype. The structured clone algorithm supports cycles, `Map` and `Set`.',
          },
          difficulty: 2,
        },
        {
          id: 'assign-vs-spread',
          kind: 'single',
          prompt: {
            ru: 'Чем `Object.assign(target, src)` отличается от `{ ...target, ...src }`?',
            en: 'How does `Object.assign(target, src)` differ from `{ ...target, ...src }`?',
          },
          options: [
            { id: 'a', text: { ru: '`assign` меняет `target` и вызывает его сеттеры, spread создаёт новый объект и определяет свойства', en: '`assign` mutates `target` and runs its setters; spread creates a new object and defines properties' } },
            { id: 'b', text: { ru: '`assign` делает глубокую копию', en: '`assign` makes a deep copy' } },
            { id: 'c', text: { ru: 'Spread копирует неперечисляемые свойства', en: 'Spread copies non-enumerable properties' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`assign` выполняет `[[Set]]` на существующем объекте, поэтому срабатывают его сеттеры. Spread определяет свойства в новом объекте. Оба копируют поверхностно и только перечисляемые собственные свойства.',
            en: '`assign` performs `[[Set]]` on an existing object, so its setters run. Spread defines properties on a new object. Both copy shallowly and only own enumerable properties.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'deep-clone',
          title: { ru: 'Глубокое копирование', en: 'Deep clone' },
          description: {
            ru: 'Напишите `deepClone(value)` без `structuredClone` и JSON. Поддержите примитивы, массивы, обычные объекты, `Date`, `Map`, `Set` и циклические ссылки. В отличие от `structuredClone`, сохраняйте прототип объектов (экземпляр класса остаётся экземпляром) и копируйте собственные перечисляемые строковые ключи. Общие ссылки внутри исходной структуры должны остаться общими в копии.',
            en: 'Write `deepClone(value)` without `structuredClone` or JSON. Support primitives, arrays, plain objects, `Date`, `Map`, `Set` and cyclic references. Unlike `structuredClone`, keep the prototype of objects (a class instance stays an instance) and copy own enumerable string keys. References shared inside the source must stay shared in the copy.',
          },
          difficulty: 3,
          language: 'javascript',
          starter: 'function deepClone(value) {\n  return { ...value };\n}\n',
          solution: `function deepClone(value, seen = new WeakMap()) {
  if (value === null || typeof value !== 'object') return value;
  if (seen.has(value)) return seen.get(value);
  if (value instanceof Date) return new Date(value.getTime());
  if (value instanceof Map) {
    const copy = new Map();
    seen.set(value, copy);
    value.forEach((v, k) => copy.set(deepClone(k, seen), deepClone(v, seen)));
    return copy;
  }
  if (value instanceof Set) {
    const copy = new Set();
    seen.set(value, copy);
    value.forEach((v) => copy.add(deepClone(v, seen)));
    return copy;
  }
  const copy = Array.isArray(value) ? [] : Object.create(Object.getPrototypeOf(value));
  seen.set(value, copy);
  for (const key of Object.keys(value)) copy[key] = deepClone(value[key], seen);
  return copy;
}
`,
          tests: `
test('does not use structuredClone or JSON', () => {
  expect(/structuredClone|JSON\\./.test(source)).toBe(false);
});

test('copies nested structures deeply', () => {
  const original = { a: 1, list: [1, { b: 2 }], nested: { c: { d: 3 } } };
  const copy = deepClone(original);
  expect(copy).toEqual(original);
  expect(copy.list).not.toBe(original.list);
  expect(copy.list[1]).not.toBe(original.list[1]);
  expect(copy.nested.c).not.toBe(original.nested.c);
});

test('copies Date, Map and Set', () => {
  const original = { when: new Date(0), map: new Map([['k', { v: 1 }]]), set: new Set([1, 2]) };
  const copy = deepClone(original);
  expect(copy.when).toBeInstanceOf(Date);
  expect(copy.when.getTime()).toBe(0);
  expect(copy.when).not.toBe(original.when);
  expect(copy.map.get('k')).toEqual({ v: 1 });
  expect(copy.map.get('k')).not.toBe(original.map.get('k'));
  expect([...copy.set]).toEqual([1, 2]);
});

test('handles cycles and shared references', () => {
  const shared = { x: 1 };
  const original = { left: shared, right: shared };
  original.self = original;
  const copy = deepClone(original);
  expect(copy.self).toBe(copy);
  expect(copy.left).toBe(copy.right);
  expect(copy.left).not.toBe(shared);
});

test('keeps prototypes', () => {
  class Point { constructor(x) { this.x = x; } norm() { return Math.abs(this.x); } }
  const copy = deepClone({ p: new Point(-3) });
  expect(copy.p).toBeInstanceOf(Point);
  expect(copy.p.norm()).toBe(3);
});
`,
          hints: [
            {
              ru: 'Заведите `WeakMap` «оригинал → копия» и кладите копию в неё **до** рекурсивного обхода детей — так циклы замкнутся на копию.',
              en: 'Keep a `WeakMap` from original to copy and store the copy in it **before** recursing into children — that is how cycles close onto the copy.',
            },
          ],
        },
      ],
    },
    {
      id: 'destructuring-spread',
      title: { ru: 'Деструктуризация, rest и spread', en: 'Destructuring, rest and spread' },
      summary: {
        ru: 'Шаблоны массивов и объектов, значения по умолчанию, переименование, rest, spread в вызовах, массивах и объектах.',
        en: 'Array and object patterns, defaults, renaming, rest, spread in calls, arrays and objects.',
      },
      sources: [
        { title: 'MDN — Destructuring assignment', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring_assignment' },
        { title: 'MDN — Spread syntax', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax' },
        { title: 'javascript.info — Destructuring assignment', url: 'https://javascript.info/destructuring-assignment' },
      ],
      quiz: [
        {
          id: 'default-null',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nconst { a = 1, b = 2, c = 3 } = { a: null, b: undefined, c: 0 };\nconsole.log(a, b, c);\n```',
            en: 'What does the code print?\n\n```js\nconst { a = 1, b = 2, c = 3 } = { a: null, b: undefined, c: 0 };\nconsole.log(a, b, c);\n```',
          },
          options: [
            { id: 'a', text: '`1 2 3`' },
            { id: 'b', text: '`null 2 0`' },
            { id: 'c', text: '`null undefined 0`' },
            { id: 'd', text: '`1 2 0`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Значение по умолчанию срабатывает только для `undefined`. `null` и `0` — определённые значения, поэтому они сохраняются.',
            en: 'A default applies only to `undefined`. `null` and `0` are defined values, so they are kept.',
          },
          difficulty: 1,
        },
        {
          id: 'spread-order',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nconst defaults = { theme: \'light\', size: \'m\' };\nconst user = { theme: \'dark\' };\nconsole.log({ ...user, ...defaults }.theme, { ...defaults, ...user }.theme);\n```',
            en: 'What does the code print?\n\n```js\nconst defaults = { theme: \'light\', size: \'m\' };\nconst user = { theme: \'dark\' };\nconsole.log({ ...user, ...defaults }.theme, { ...defaults, ...user }.theme);\n```',
          },
          options: [
            { id: 'a', text: '`dark dark`' },
            { id: 'b', text: '`light dark`' },
            { id: 'c', text: '`dark light`' },
            { id: 'd', text: '`light light`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Более позднее свойство перезаписывает раннее. В первом объекте последними идут `defaults`, во втором — `user`.',
            en: 'A later property overrides an earlier one. In the first object `defaults` come last, in the second `user` does.',
          },
          difficulty: 1,
        },
        {
          id: 'spread-errors',
          kind: 'multiple',
          prompt: { ru: 'Какие выражения бросают `TypeError`?', en: 'Which expressions throw a `TypeError`?' },
          options: [
            { id: 'a', text: '`[...{ a: 1 }]`' },
            { id: 'b', text: '`({ ...null })`' },
            { id: 'c', text: '`const { x } = undefined`' },
            { id: 'd', text: "`({ ...'hi' })`" },
            { id: 'e', text: '`Math.max(...[])`' },
          ],
          correct: ['a', 'c'],
          explanation: {
            ru: 'Spread в массив требует итерируемого значения, а обычный объект им не является. Деструктуризация `undefined` бросает ошибку. Объектный spread игнорирует `null` и превращает строку в индексные ключи; `Math.max()` без аргументов возвращает `-Infinity`.',
            en: 'Array spread needs an iterable and a plain object is not one. Destructuring `undefined` throws. Object spread ignores `null` and turns a string into index keys; `Math.max()` with no arguments returns `-Infinity`.',
          },
          difficulty: 2,
        },
        {
          id: 'spread-getter',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nlet calls = 0;\nconst src = { get value() { calls++; return 42; } };\nconst copy = { ...src };\ncopy.value;\ncopy.value;\nconsole.log(calls, typeof Object.getOwnPropertyDescriptor(copy, \'value\').get);\n```',
            en: 'What does the code print?\n\n```js\nlet calls = 0;\nconst src = { get value() { calls++; return 42; } };\nconst copy = { ...src };\ncopy.value;\ncopy.value;\nconsole.log(calls, typeof Object.getOwnPropertyDescriptor(copy, \'value\').get);\n```',
          },
          options: [
            { id: 'a', text: '`1 undefined`' },
            { id: 'b', text: '`3 function`' },
            { id: 'c', text: '`2 function`' },
            { id: 'd', text: '`0 undefined`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Spread вызывает геттер один раз при копировании и записывает в копию обычное свойство данных со значением 42. Последующие чтения геттер не вызывают, а у дескриптора копии нет `get`.',
            en: 'Spread calls the getter once while copying and stores a plain data property holding 42 on the copy. Later reads do not call the getter, and the copy\'s descriptor has no `get`.',
          },
          difficulty: 3,
        },
        {
          id: 'rest-vs-arguments',
          kind: 'multiple',
          prompt: {
            ru: 'Что верно для rest-параметров по сравнению с `arguments`?',
            en: 'What is true of rest parameters compared to `arguments`?',
          },
          options: [
            { id: 'a', text: { ru: 'Rest — настоящий массив с методами `map` и `filter`', en: 'Rest is a real array with `map` and `filter`' } },
            { id: 'b', text: { ru: 'Rest-параметры работают в стрелочных функциях', en: 'Rest parameters work in arrow functions' } },
            { id: 'c', text: { ru: 'Rest может стоять в начале списка параметров', en: 'Rest may come first in the parameter list' } },
            { id: 'd', text: { ru: 'Rest содержит только аргументы, не попавшие в именованные параметры', en: 'Rest holds only the arguments not taken by named parameters' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Rest-параметр — массив из оставшихся аргументов, и он доступен в стрелках, где `arguments` нет. Он обязан быть последним параметром, иначе `SyntaxError`.',
            en: 'A rest parameter is an array of the remaining arguments, and it is available in arrows, which have no `arguments`. It must be the last parameter, otherwise it is a `SyntaxError`.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'request-config',
          title: { ru: 'Конфигурация запроса', en: 'A request config' },
          description: {
            ru: 'Напишите `createRequestConfig(options)`. Из `options` берутся `url` (обязателен, иначе `TypeError(\'url is required\')`), `method` (по умолчанию `\'GET\'` — только если не передан, `null` сохраняется), `headers` (по умолчанию `{}`), остальные ключи попадают в `extra`. Результат: `{ url, method, headers, extra }`, где `headers` — это `{ \'Content-Type\': \'application/json\' }`, дополненный и переопределённый переданными заголовками. Вызов без аргументов должен дать `TypeError(\'url is required\')`, а не ошибку деструктуризации. Не меняйте переданные объекты.',
            en: 'Write `createRequestConfig(options)`. From `options` take `url` (required, otherwise `TypeError(\'url is required\')`), `method` (default `\'GET\'` — only when absent, `null` is kept), `headers` (default `{}`), and the remaining keys go to `extra`. The result is `{ url, method, headers, extra }` where `headers` is `{ \'Content-Type\': \'application/json\' }` extended and overridden by the given headers. Calling with no arguments must give `TypeError(\'url is required\')`, not a destructuring error. Do not mutate the inputs.',
          },
          difficulty: 1,
          language: 'javascript',
          starter:
            "function createRequestConfig(options) {\n  const headers = Object.assign(options.headers || {}, { 'Content-Type': 'application/json' });\n  return { url: options.url, method: options.method || 'GET', headers, extra: {} };\n}\n",
          solution: `function createRequestConfig({ url, method = 'GET', headers = {}, ...extra } = {}) {
  if (url === undefined) throw new TypeError('url is required');
  return {
    url,
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    extra,
  };
}
`,
          tests: `
test('applies defaults', () => {
  expect(createRequestConfig({ url: '/a' })).toEqual({
    url: '/a',
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    extra: {},
  });
});

test('keeps null and collects the rest', () => {
  const config = createRequestConfig({ url: '/a', method: null, timeout: 100, retry: true });
  expect(config.method).toBeNull();
  expect(config.extra).toEqual({ timeout: 100, retry: true });
});

test('user headers override the default and inputs stay untouched', () => {
  const headers = { 'Content-Type': 'text/plain', 'X-Id': '1' };
  const config = createRequestConfig({ url: '/a', headers });
  expect(config.headers).toEqual({ 'Content-Type': 'text/plain', 'X-Id': '1' });
  expect(config.headers).not.toBe(headers);
  expect(headers).toEqual({ 'Content-Type': 'text/plain', 'X-Id': '1' });
});

test('url is required', () => {
  expect(() => createRequestConfig({})).toThrow('url is required');
  expect(() => createRequestConfig()).toThrow('url is required');
});
`,
          hints: [
            {
              ru: 'Деструктурируйте прямо в параметре и задайте значение по умолчанию всему шаблону: `({ url, method = \'GET\', headers = {}, ...extra } = {})`.',
              en: 'Destructure right in the parameter and give the whole pattern a default: `({ url, method = \'GET\', headers = {}, ...extra } = {})`.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'freeze-proxy-invariant',
      kind: 'single',
      prompt: {
        ru: 'Что произойдёт?\n\n```js\nconst frozen = Object.freeze({ x: 1 });\nconst p = new Proxy(frozen, { get: () => 2 });\nconsole.log(p.x);\n```',
        en: 'What happens?\n\n```js\nconst frozen = Object.freeze({ x: 1 });\nconst p = new Proxy(frozen, { get: () => 2 });\nconsole.log(p.x);\n```',
      },
      options: [
        { id: 'a', text: { ru: 'Выведется `2`', en: 'It prints `2`' } },
        { id: 'b', text: { ru: 'Выведется `1`', en: 'It prints `1`' } },
        { id: 'c', text: { ru: '`TypeError`: нарушен инвариант ловушки `get`', en: '`TypeError`: the `get` trap invariant is violated' } },
      ],
      correct: ['c'],
      explanation: {
        ru: 'У замороженного объекта `x` незаписываемое и неконфигурируемое. Инвариант требует, чтобы `get` вернула настоящее значение такого свойства; ответ `2` нарушает его, и движок бросает `TypeError`.',
        en: 'On a frozen object `x` is non-writable and non-configurable. The invariant requires `get` to return the real value of such a property; returning `2` violates it, so the engine throws a `TypeError`.',
      },
      difficulty: 3,
    },
    {
      id: 'spread-copies',
      kind: 'multiple',
      prompt: {
        ru: 'Что **не** переносится в копию при `{ ...obj }`?',
        en: 'What is **not** carried over to the copy by `{ ...obj }`?',
      },
      options: [
        { id: 'a', text: { ru: 'Неперечисляемые свойства', en: 'Non-enumerable properties' } },
        { id: 'b', text: { ru: 'Прототип объекта', en: 'The object\'s prototype' } },
        { id: 'c', text: { ru: 'Собственные перечисляемые символьные ключи', en: 'Own enumerable symbol keys' } },
        { id: 'd', text: { ru: 'Флаг `writable: false`', en: 'The `writable: false` flag' } },
      ],
      correct: ['a', 'b', 'd'],
      explanation: {
        ru: 'Spread копирует только значения собственных перечисляемых свойств (включая символьные) в новые обычные свойства. Неперечисляемые свойства, прототип и флаги дескрипторов теряются.',
        en: 'Spread copies only the values of own enumerable properties (symbols included) into new ordinary properties. Non-enumerable properties, the prototype and descriptor flags are lost.',
      },
      difficulty: 2,
    },
    {
      id: 'immutable-update',
      kind: 'single',
      prompt: {
        ru: 'Какое обновление не меняет исходный `state` и сохраняет ссылку на неизменённую ветку `state.settings`?',
        en: 'Which update leaves the original `state` untouched and keeps the reference to the unchanged `state.settings` branch?',
      },
      options: [
        { id: 'a', text: "`const next = { ...state, user: { ...state.user, name: 'Kate' } }`" },
        { id: 'b', text: "`const next = state; next.user.name = 'Kate'`" },
        { id: 'c', text: "`const next = structuredClone(state); next.user.name = 'Kate'`" },
        { id: 'd', text: "`const next = { ...state }; next.user.name = 'Kate'`" },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Первый вариант копирует только путь до изменения, а `settings` остаётся той же ссылкой. Второй и четвёртый меняют исходный `state.user`. `structuredClone` не меняет оригинал, но копирует и `settings`, теряя общую ссылку.',
        en: 'The first option copies only the path to the change, and `settings` keeps the same reference. The second and fourth mutate the original `state.user`. `structuredClone` does not touch the original but copies `settings` too, losing the shared reference.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'readonly-view',
      title: { ru: 'Глубокое представление только для чтения', en: 'A deep read-only view' },
      description: {
        ru: 'Напишите `readonly(obj)`, возвращающую прокси, через который нельзя изменить ни сам объект, ни вложенные объекты: присваивание, `delete` и `Object.defineProperty` бросают `TypeError`. Вложенные объекты при чтении тоже возвращаются обёрнутыми. Исходный объект остаётся изменяемым, и его изменения видны через прокси. Повторное чтение одного и того же вложенного объекта должно возвращать один и тот же прокси.',
        en: 'Write `readonly(obj)` that returns a proxy through which neither the object nor nested objects can be changed: assignment, `delete` and `Object.defineProperty` throw a `TypeError`. Nested objects are returned wrapped when read. The original stays mutable, and its changes are visible through the proxy. Reading the same nested object twice must return the same proxy.',
      },
      difficulty: 3,
      language: 'javascript',
      starter: 'function readonly(obj) {\n  return Object.freeze({ ...obj });\n}\n',
      solution: `function readonly(obj, cache = new WeakMap()) {
  if (cache.has(obj)) return cache.get(obj);
  const deny = () => {
    throw new TypeError('Object is read-only');
  };
  const proxy = new Proxy(obj, {
    get(target, key, receiver) {
      const value = Reflect.get(target, key, receiver);
      return value !== null && typeof value === 'object' ? readonly(value, cache) : value;
    },
    set: deny,
    deleteProperty: deny,
    defineProperty: deny,
  });
  cache.set(obj, proxy);
  return proxy;
}
`,
      tests: `
test('blocks writes, deletes and defineProperty', () => {
  const view = readonly({ a: 1 });
  expect(() => { view.a = 2; }).toThrow(TypeError);
  expect(() => { delete view.a; }).toThrow(TypeError);
  expect(() => Object.defineProperty(view, 'b', { value: 1 })).toThrow(TypeError);
});

test('protects nested objects', () => {
  const view = readonly({ user: { tags: ['x'] } });
  expect(() => { view.user.name = 'Ann'; }).toThrow(TypeError);
  expect(() => view.user.tags.push('y')).toThrow(TypeError);
});

test('reflects changes of the original', () => {
  const original = { count: 1, nested: { v: 1 } };
  const view = readonly(original);
  original.count = 5;
  original.nested.v = 7;
  expect(view.count).toBe(5);
  expect(view.nested.v).toBe(7);
});

test('returns stable nested proxies', () => {
  const view = readonly({ nested: {} });
  expect(view.nested).toBe(view.nested);
});
`,
      hints: [
        {
          ru: 'В ловушке `get` оборачивайте объекты рекурсивно, а для стабильности храните созданные прокси в `WeakMap`.',
          en: 'Wrap objects recursively in the `get` trap, and keep the created proxies in a `WeakMap` so they stay stable.',
        },
      ],
    },
    {
      id: 'deep-equal',
      title: { ru: 'Глубокое сравнение', en: 'Deep equality' },
      description: {
        ru: 'Напишите `deepEqual(a, b)`. Примитивы сравниваются через `Object.is`. Массивы равны, если у них одинаковая длина и попарно равные элементы; массив не равен объекту. `Date` сравниваются по времени. Обычные объекты равны, если у них одинаковые наборы собственных перечисляемых строковых ключей с глубоко равными значениями (порядок ключей не важен) и одинаковые прототипы.',
        en: 'Write `deepEqual(a, b)`. Primitives are compared with `Object.is`. Arrays are equal when they have the same length and pairwise equal elements; an array never equals an object. `Date`s are compared by time. Plain objects are equal when they have the same set of own enumerable string keys with deeply equal values (key order does not matter) and the same prototype.',
      },
      difficulty: 2,
      language: 'javascript',
      starter: 'function deepEqual(a, b) {\n  return JSON.stringify(a) === JSON.stringify(b);\n}\n',
      solution: `function deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
  if (a instanceof Date) return a.getTime() === b.getTime();
  if (Array.isArray(a)) {
    return a.length === b.length && a.every((item, i) => deepEqual(item, b[i]));
  }
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((key) => Object.hasOwn(b, key) && deepEqual(a[key], b[key]));
}
`,
      tests: `
test('primitives use Object.is', () => {
  expect(deepEqual(NaN, NaN)).toBe(true);
  expect(deepEqual(0, -0)).toBe(false);
  expect(deepEqual('a', 'a')).toBe(true);
  expect(deepEqual(1, '1')).toBe(false);
});

test('key order does not matter', () => {
  expect(deepEqual({ a: 1, b: { c: [1, 2] } }, { b: { c: [1, 2] }, a: 1 })).toBe(true);
});

test('detects differences', () => {
  expect(deepEqual({ a: 1 }, { a: 1, b: undefined })).toBe(false);
  expect(deepEqual([1, 2], [1, 2, 3])).toBe(false);
  expect(deepEqual([], {})).toBe(false);
  expect(deepEqual({ a: { b: 1 } }, { a: { b: 2 } })).toBe(false);
});

test('compares dates by time', () => {
  expect(deepEqual(new Date(5), new Date(5))).toBe(true);
  expect(deepEqual(new Date(5), new Date(6))).toBe(false);
});

test('handles NaN inside structures and null', () => {
  expect(deepEqual({ x: NaN }, { x: NaN })).toBe(true);
  expect(deepEqual(null, {})).toBe(false);
  expect(deepEqual(null, null)).toBe(true);
});
`,
      hints: [
        {
          ru: 'Порядок проверок: `Object.is` → оба объекта и не `null` → одинаковые прототипы → `Date` → массивы → ключи объектов.',
          en: 'Check order: `Object.is` → both are non-null objects → same prototype → `Date` → arrays → object keys.',
        },
      ],
    },
  ],
};
