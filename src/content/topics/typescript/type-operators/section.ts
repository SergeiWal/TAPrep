import type { SectionDef } from '../../../types';

const H = 'https://www.typescriptlang.org/docs/handbook';
const TT = 'https://www.totaltypescript.com/books/total-typescript-essentials';

export const typeOperators: SectionDef = {
  id: 'type-operators',
  title: { ru: 'keyof, typeof, индексный доступ, satisfies', en: 'keyof, typeof, indexed access, satisfies' },
  summary: {
    ru: 'Операторы, которые строят типы из значений и других типов, и способы зафиксировать литералы: as const и satisfies.',
    en: 'Operators that build types from values and other types, and the ways to keep literals: as const and satisfies.',
  },
  articles: [
    {
      id: 'keyof-and-typeof',
      title: { ru: 'keyof и typeof', en: 'keyof and typeof' },
      summary: {
        ru: 'Объединение ключей типа и тип значения: как получить типы из существующего кода.',
        en: 'The union of a type’s keys and the type of a value: deriving types from existing code.',
      },
      sources: [
        { title: 'TypeScript Handbook — Keyof Type Operator', url: `${H}/2/keyof-types.html` },
        { title: 'TypeScript Handbook — Typeof Type Operator', url: `${H}/2/typeof-types.html` },
      ],
      quiz: [
        {
          id: 'keyof-string-index',
          kind: 'single',
          prompt: {
            ru: 'Чему равен `keyof { [key: string]: boolean }`?',
            en: 'What is `keyof { [key: string]: boolean }`?',
          },
          options: [
            { id: 'a', text: '`string`' },
            { id: 'b', text: '`string | number`' },
            { id: 'c', text: '`string | number | symbol`' },
            { id: 'd', text: '`never`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'В JavaScript числовые ключи приводятся к строкам, поэтому строковая индексная сигнатура принимает и числа. `symbol` строковая сигнатура не покрывает.',
            en: 'In JavaScript numeric keys are converted to strings, so a string index signature accepts numbers too. A string signature does not cover `symbol`.',
          },
          difficulty: 2,
        },
        {
          id: 'keyof-union',
          kind: 'single',
          prompt: {
            ru: 'Чему равен `keyof (A | B)` для `A = { id: string; a: 1 }` и `B = { id: string; b: 2 }`?',
            en: 'What is `keyof (A | B)` for `A = { id: string; a: 1 }` and `B = { id: string; b: 2 }`?',
          },
          options: [
            { id: 'a', text: '`"id"`' },
            { id: 'b', text: '`"id" | "a" | "b"`' },
            { id: 'c', text: '`never`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'У значения типа `A | B` гарантированно есть только общие ключи. `"id" | "a" | "b"` — это `keyof (A & B)`.',
            en: 'A value of type `A | B` is guaranteed to have only the shared keys. `"id" | "a" | "b"` is `keyof (A & B)`.',
          },
          difficulty: 2,
        },
        {
          id: 'typeof-type-position',
          kind: 'single',
          prompt: {
            ru: 'Какой тип у `Settings`?\n\n```ts\nconst defaults = { theme: "dark", size: 14 };\ntype Settings = typeof defaults;\n```',
            en: 'What is `Settings`?\n\n```ts\nconst defaults = { theme: "dark", size: 14 };\ntype Settings = typeof defaults;\n```',
          },
          options: [
            { id: 'a', text: '`{ theme: string; size: number }`' },
            { id: 'b', text: '`{ theme: "dark"; size: 14 }`' },
            { id: 'c', text: '`"object"`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В позиции типа `typeof` возвращает выведенный тип переменной, а свойства объекта расширены. Строка `"object"` — результат `typeof` в выражении, во время выполнения.',
            en: 'In a type position `typeof` returns the inferred type of the variable, and object properties are widened. The string `"object"` is what `typeof` returns in an expression at runtime.',
          },
          difficulty: 1,
        },
        {
          id: 'typeof-call',
          kind: 'single',
          prompt: {
            ru: 'Как получить тип результата `createUser` без её вызова?',
            en: 'How do you get the return type of `createUser` without calling it?',
          },
          options: [
            { id: 'a', text: '`ReturnType<typeof createUser>`' },
            { id: 'b', text: '`typeof createUser()`' },
            { id: 'c', text: '`ReturnType<createUser>`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`typeof` в позиции типа принимает только идентификатор или цепочку свойств, вызов там — синтаксическая ошибка. `ReturnType` ждёт тип функции, а `createUser` — значение, поэтому нужен `typeof`.',
            en: 'A type-position `typeof` takes only an identifier or a property chain; a call there is a syntax error. `ReturnType` expects a function type, and `createUser` is a value, hence `typeof`.',
          },
          difficulty: 1,
        },
        {
          id: 'class-typeof',
          kind: 'multiple',
          prompt: {
            ru: 'Что верно для `class Point { x = 0 }`?',
            en: 'What is true for `class Point { x = 0 }`?',
          },
          options: [
            { id: 'a', text: { ru: '`Point` в позиции типа — тип экземпляра', en: '`Point` in a type position is the instance type' } },
            { id: 'b', text: { ru: '`typeof Point` — тип конструктора', en: '`typeof Point` is the constructor type' } },
            { id: 'c', text: { ru: '`InstanceType<typeof Point>` равен `Point`', en: '`InstanceType<typeof Point>` equals `Point`' } },
            { id: 'd', text: { ru: '`keyof Point` равен `"x" | "constructor"`', en: '`keyof Point` is `"x" | "constructor"`' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Имя класса означает и значение (конструктор), и тип экземпляра. `typeof` берёт тип значения, `InstanceType` возвращает из него экземпляр. `keyof Point` — только `"x"`: `constructor` не входит в тип экземпляра.',
            en: 'A class name means both a value (the constructor) and the instance type. `typeof` takes the value’s type, and `InstanceType` gets the instance back from it. `keyof Point` is only `"x"`: `constructor` is not part of the instance type.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'is-key-of',
          title: { ru: 'Type guard isKeyOf', en: 'The isKeyOf type guard' },
          description: {
            ru: 'Напишите `isKeyOf<T extends object>(obj: T, key: PropertyKey): key is keyof T`. Функция возвращает `true`, только если `key` — **собственное** свойство объекта (унаследованные `toString` и `constructor` не считаются). Числовой ключ `1` для объекта `{ 1: "a" }` считается найденным, символьные ключи тоже поддерживаются.\n\nЗатем напишите `readSetting(settings: { theme: string; lang: string }, key: string): string | undefined`, которая через `isKeyOf` возвращает значение или `undefined`.',
            en: 'Write `isKeyOf<T extends object>(obj: T, key: PropertyKey): key is keyof T`. It returns `true` only when `key` is an **own** property of the object (inherited `toString` and `constructor` do not count). The numeric key `1` is found in `{ 1: "a" }`, and symbol keys are supported.\n\nThen write `readSetting(settings: { theme: string; lang: string }, key: string): string | undefined` that uses `isKeyOf` to return the value or `undefined`.',
          },
          difficulty: 1,
          language: 'typescript',
          starter: `function isKeyOf<T extends object>(obj: T, key: PropertyKey): boolean {
  return key in obj;
}

function readSetting(settings: { theme: string; lang: string }, key: string): string | undefined {
  return (settings as any)[key];
}
`,
          solution: `function isKeyOf<T extends object>(obj: T, key: PropertyKey): key is keyof T {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function readSetting(settings: { theme: string; lang: string }, key: string): string | undefined {
  return isKeyOf(settings, key) ? settings[key] : undefined;
}
`,
          tests: `
test('finds own string, number and symbol keys', () => {
  const tag = Symbol('tag');
  expect(isKeyOf({ a: 1 }, 'a')).toBe(true);
  expect(isKeyOf({ 1: 'x' }, 1)).toBe(true);
  expect(isKeyOf({ [tag]: true }, tag)).toBe(true);
});

test('ignores missing and inherited keys', () => {
  expect(isKeyOf({ a: 1 }, 'b')).toBe(false);
  expect(isKeyOf({ a: 1 }, 'toString')).toBe(false);
  expect(isKeyOf({ a: 1 }, 'constructor')).toBe(false);
});

test('readSetting reads only known keys', () => {
  const settings = { theme: 'dark', lang: 'en' };
  expect(readSetting(settings, 'theme')).toBe('dark');
  expect(readSetting(settings, 'valueOf')).toBeUndefined();
  expect(readSetting(settings, 'font')).toBeUndefined();
});

test('declares a keyof predicate', () => {
  expect(source).toMatch(/key\\s+is\\s+keyof\\s+T/);
});
`,
          hints: [
            {
              ru: 'Оператор `in` видит и прототип. Для собственных свойств подойдёт `Object.prototype.hasOwnProperty.call(obj, key)`.',
              en: 'The `in` operator sees the prototype too. For own properties use `Object.prototype.hasOwnProperty.call(obj, key)`.',
            },
          ],
        },
      ],
    },
    {
      id: 'indexed-access-types',
      title: { ru: 'Индексный доступ к типам', en: 'Indexed access types' },
      summary: {
        ru: 'T[K], T[keyof T], элементы массивов через T[number] и производные типы.',
        en: 'T[K], T[keyof T], array elements through T[number] and derived types.',
      },
      sources: [
        { title: 'TypeScript Handbook — Indexed Access Types', url: `${H}/2/indexed-access-types.html` },
        { title: 'Total TypeScript Essentials — Deriving Types', url: `${TT}/deriving-types` },
      ],
      quiz: [
        {
          id: 'roles-union',
          kind: 'single',
          prompt: {
            ru: 'Какой тип у `Role`?\n\n```ts\nconst ROLES = ["admin", "viewer"];\ntype Role = (typeof ROLES)[number];\n```',
            en: 'What is `Role`?\n\n```ts\nconst ROLES = ["admin", "viewer"];\ntype Role = (typeof ROLES)[number];\n```',
          },
          options: [
            { id: 'a', text: '`string`' },
            { id: 'b', text: '`"admin" | "viewer"`' },
            { id: 'c', text: '`readonly ["admin", "viewer"]`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Без `as const` массив выводится как `string[]`, и элемент — `string`. С `as const` получилось бы объединение литералов `"admin" | "viewer"`.',
            en: 'Without `as const` the array is inferred as `string[]`, and its element is `string`. With `as const` you would get the literal union `"admin" | "viewer"`.',
          },
          difficulty: 1,
        },
        {
          id: 'values-union',
          kind: 'single',
          prompt: {
            ru: 'Чему равен `T[keyof T]` для `T = { a: number; b: string; c: boolean }`?',
            en: 'What is `T[keyof T]` for `T = { a: number; b: string; c: boolean }`?',
          },
          options: [
            { id: 'a', text: '`"a" | "b" | "c"`' },
            { id: 'b', text: '`number | string | boolean`' },
            { id: 'c', text: '`never`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Индекс-объединение даёт объединение типов значений. Объединение ключей — это `keyof T` без индексного доступа.',
            en: 'A union index gives a union of value types. The union of keys is `keyof T` without the indexed access.',
          },
          difficulty: 1,
        },
        {
          id: 'tuple-index',
          kind: 'multiple',
          prompt: {
            ru: 'Что верно для `type P = [id: number, label: string]`?',
            en: 'What is true for `type P = [id: number, label: string]`?',
          },
          options: [
            { id: 'a', text: '`P[0]` — `number`' },
            { id: 'b', text: '`P[number]` — `number | string`' },
            { id: 'c', text: '`P["length"]` — `2`' },
            { id: 'd', text: '`P["id"]` — `number`' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'У кортежа индексы — числа, `number` даёт объединение элементов, `length` — литерал длины. Метки `id` и `label` служат только документацией, обращаться по ним нельзя.',
            en: 'Tuple indexes are numbers, `number` gives the union of elements, and `length` is the literal length. The labels `id` and `label` are documentation only and cannot be used as indexes.',
          },
          difficulty: 2,
        },
        {
          id: 'optional-index',
          kind: 'single',
          prompt: {
            ru: 'Какой тип у `Config["port"]` при `type Config = { port?: number }` (без `exactOptionalPropertyTypes`)?',
            en: 'What is `Config["port"]` for `type Config = { port?: number }` (without `exactOptionalPropertyTypes`)?',
          },
          options: [
            { id: 'a', text: '`number`' },
            { id: 'b', text: '`number | undefined`' },
            { id: 'c', text: '`number | null`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Необязательное свойство может отсутствовать, поэтому его тип включает `undefined`. Убрать его можно через `NonNullable<Config["port"]>` или `Required<Config>["port"]`.',
            en: 'An optional property may be absent, so its type includes `undefined`. Remove it with `NonNullable<Config["port"]>` or `Required<Config>["port"]`.',
          },
          difficulty: 1,
        },
        {
          id: 'variable-index',
          kind: 'single',
          prompt: {
            ru: 'Почему `type T = User[key]` не компилируется, если `const key = "id"`?',
            en: 'Why does `type T = User[key]` not compile when `const key = "id"`?',
          },
          options: [
            { id: 'a', text: { ru: 'В индексе нужен тип, а `key` — значение; правильно `User[typeof key]`', en: 'The index must be a type, and `key` is a value; use `User[typeof key]`' } },
            { id: 'b', text: { ru: 'Индексный доступ работает только с литералами в кавычках', en: 'Indexed access works only with quoted literals' } },
            { id: 'c', text: { ru: '`const` нужно заменить на `let`', en: '`const` must be replaced with `let`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Значения и типы живут в разных пространствах. `typeof key` переводит константу в литеральный тип `"id"`, и индекс работает. С `let` тип был бы `string`, и `User[string]` уже ошибка.',
            en: 'Values and types live in separate spaces. `typeof key` turns the constant into the literal type `"id"`, and the index works. With `let` the type would be `string`, and `User[string]` is an error.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'pluck',
          title: { ru: 'pluck с T[K]', en: 'pluck with T[K]' },
          description: {
            ru: 'Напишите `pluck<T, K extends keyof T>(items: readonly T[], key: K): T[K][]` — массив значений свойства `key` в исходном порядке, и `uniquePluck` с той же сигнатурой, которая убирает повторы (сравнение через `Set`, порядок первого появления).',
            en: 'Write `pluck<T, K extends keyof T>(items: readonly T[], key: K): T[K][]` — the values of property `key` in the original order — and `uniquePluck` with the same signature, which removes duplicates (compared via `Set`, in order of first appearance).',
          },
          difficulty: 1,
          language: 'typescript',
          starter: `function pluck(items: any[], key: string): any[] {
  return items;
}

function uniquePluck(items: any[], key: string): any[] {
  return pluck(items, key);
}
`,
          solution: `function pluck<T, K extends keyof T>(items: readonly T[], key: K): T[K][] {
  return items.map((item) => item[key]);
}

function uniquePluck<T, K extends keyof T>(items: readonly T[], key: K): T[K][] {
  return [...new Set(pluck(items, key))];
}
`,
          tests: `
const orders = [
  { id: 1, status: 'new' },
  { id: 2, status: 'paid' },
  { id: 3, status: 'new' },
];

test('pluck keeps order and duplicates', () => {
  expect(pluck(orders, 'status')).toEqual(['new', 'paid', 'new']);
  expect(pluck(orders, 'id')).toEqual([1, 2, 3]);
});

test('uniquePluck removes duplicates', () => {
  expect(uniquePluck(orders, 'status')).toEqual(['new', 'paid']);
});

test('works on an empty list', () => {
  expect(pluck([], 'id')).toEqual([]);
});

test('uses an indexed access return type', () => {
  expect(source).toMatch(/K\\s+extends\\s+keyof\\s+T/);
  expect(source).toMatch(/T\\[K\\]\\[\\]/);
});
`,
        },
      ],
    },
    {
      id: 'satisfies-and-as-const',
      title: { ru: 'satisfies и as const', en: 'satisfies and as const' },
      summary: {
        ru: 'Аннотация, утверждение типа, as const и satisfies: что каждый из них делает с выведенным типом.',
        en: 'Annotation, type assertion, as const and satisfies: what each does to the inferred type.',
      },
      sources: [
        { title: 'TypeScript 4.9 — The satisfies Operator', url: `${H}/release-notes/typescript-4-9.html#the-satisfies-operator` },
        { title: 'TypeScript 3.4 — const assertions', url: `${H}/release-notes/typescript-3-4.html#const-assertions` },
        { title: 'Total TypeScript Essentials — Annotations and Assertions', url: `${TT}/annotations-and-assertions` },
      ],
      quiz: [
        {
          id: 'annotation-vs-satisfies',
          kind: 'single',
          prompt: {
            ru: 'Что выдаст компилятор?\n\n```ts\nconst a: Record<string, string | number> = { port: 80 };\nconst b = { port: 80 } satisfies Record<string, string | number>;\na.port.toFixed();\nb.port.toFixed();\n```',
            en: 'What does the compiler report?\n\n```ts\nconst a: Record<string, string | number> = { port: 80 };\nconst b = { port: 80 } satisfies Record<string, string | number>;\na.port.toFixed();\nb.port.toFixed();\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Ошибку только для `a.port.toFixed()`', en: 'An error only for `a.port.toFixed()`' } },
            { id: 'b', text: { ru: 'Ошибку только для `b.port.toFixed()`', en: 'An error only for `b.port.toFixed()`' } },
            { id: 'c', text: { ru: 'Ошибок нет', en: 'No errors' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Аннотация заменяет тип на `Record<string, string | number>`, и `a.port` — `string | number` без `toFixed`. `satisfies` проверяет объект, но оставляет выведенный тип: `b.port` — `number`.',
            en: 'The annotation replaces the type with `Record<string, string | number>`, so `a.port` is `string | number` with no `toFixed`. `satisfies` checks the object but keeps the inferred type: `b.port` is `number`.',
          },
          difficulty: 2,
        },
        {
          id: 'as-unsafe',
          kind: 'single',
          prompt: {
            ru: 'Что произойдёт с `const user = {} as { id: number; name: string };`?',
            en: 'What happens with `const user = {} as { id: number; name: string };`?',
          },
          options: [
            { id: 'a', text: { ru: 'Скомпилируется; `user.name.length` упадёт в рантайме', en: 'It compiles; `user.name.length` crashes at runtime' } },
            { id: 'b', text: { ru: 'Ошибка: не хватает свойств', en: 'Error: properties are missing' } },
            { id: 'c', text: { ru: 'TypeScript добавит недостающие свойства', en: 'TypeScript adds the missing properties' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Утверждение проверяет лишь, что типы пересекаются, а `{}` совместим с объектным типом в эту сторону. С `satisfies` или аннотацией отсутствие `id` и `name` было бы ошибкой.',
            en: 'An assertion only checks that the types overlap, and `{}` is comparable to the object type. With `satisfies` or an annotation the missing `id` and `name` would be errors.',
          },
          difficulty: 1,
        },
        {
          id: 'satisfies-excess',
          kind: 'single',
          prompt: {
            ru: 'Есть ли ошибка?\n\n```ts\ntype Opts = { color?: string };\nconst o = { colour: "red" } satisfies Opts;\n```',
            en: 'Is there an error?\n\n```ts\ntype Opts = { color?: string };\nconst o = { colour: "red" } satisfies Opts;\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Да: проверка лишних свойств работает и для `satisfies`', en: 'Yes: excess property checks apply to `satisfies` too' } },
            { id: 'b', text: { ru: 'Нет: `satisfies` проверяет только обязательные свойства', en: 'No: `satisfies` checks only required properties' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Операнд `satisfies` — свежий объектный литерал, поэтому лишнее `colour` ловится так же, как при аннотации.',
            en: 'The operand of `satisfies` is a fresh object literal, so the extra `colour` is caught exactly as with an annotation.',
          },
          difficulty: 2,
        },
        {
          id: 'as-const-satisfies',
          kind: 'multiple',
          prompt: {
            ru: 'Что даёт `const R = { home: "/" , me: "/me" } as const satisfies Record<string, string>`?',
            en: 'What does `const R = { home: "/", me: "/me" } as const satisfies Record<string, string>` give?',
          },
          options: [
            { id: 'a', text: { ru: '`keyof typeof R` — `"home" | "me"`', en: '`keyof typeof R` is `"home" | "me"`' } },
            { id: 'b', text: { ru: '`R.me` имеет тип `"/me"`', en: '`R.me` has type `"/me"`' } },
            { id: 'c', text: { ru: 'Значение-число в объекте было бы ошибкой', en: 'A number value in the object would be an error' } },
            { id: 'd', text: { ru: '`R.other` имеет тип `string`', en: '`R.other` has type `string`' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: '`as const` сохраняет литералы и точный набор ключей, `satisfies` проверяет значения. Обращение к `R.other` — ошибка: тип переменной не `Record`, а выведенный объект.',
            en: '`as const` keeps the literals and the exact key set, and `satisfies` checks the values. Accessing `R.other` is an error: the variable’s type is the inferred object, not a `Record`.',
          },
          difficulty: 2,
        },
        {
          id: 'let-satisfies',
          kind: 'single',
          prompt: {
            ru: 'Какой тип у `mode`?\n\n```ts\ntype Mode = "dark" | "light";\nlet mode = "dark" satisfies Mode;\n```',
            en: 'What is the type of `mode`?\n\n```ts\ntype Mode = "dark" | "light";\nlet mode = "dark" satisfies Mode;\n```',
          },
          options: [
            { id: 'a', text: '`string`' },
            { id: 'b', text: '`Mode`' },
            { id: 'c', text: '`"dark"`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`satisfies` не меняет тип переменной, а `let` расширяет литерал до `string`. Последующее `mode = "blue"` не будет ошибкой. Для изменяемой переменной нужна аннотация `let mode: Mode`.',
            en: '`satisfies` does not change the variable’s type, and `let` widens the literal to `string`. A later `mode = "blue"` is not an error. A mutable variable needs the annotation `let mode: Mode`.',
          },
          difficulty: 3,
        },
      ],
      tasks: [
        {
          id: 'route-config',
          title: { ru: 'Конфиг маршрутов с as const satisfies', en: 'A route config with as const satisfies' },
          description: {
            ru: 'Объявите `ROUTES` — объект `as const satisfies Record<string, { path: string; auth: boolean }>` с маршрутами:\n\n- `home`: `/`, без авторизации;\n- `user`: `/users/:id`, с авторизацией;\n- `post`: `/users/:userId/posts/:postId`, с авторизацией.\n\nНапишите `buildPath(name: keyof typeof ROUTES, params: Record<string, string | number> = {}): string`: каждый `:param` заменяется на `encodeURIComponent(String(value))`; если параметра нет, бросается `Error` с сообщением `Missing param: <имя>`. Лишние параметры игнорируются.\n\nИ `isProtected(name: keyof typeof ROUTES): boolean`.',
            en: 'Declare `ROUTES` — an object `as const satisfies Record<string, { path: string; auth: boolean }>` with the routes:\n\n- `home`: `/`, no auth;\n- `user`: `/users/:id`, auth required;\n- `post`: `/users/:userId/posts/:postId`, auth required.\n\nWrite `buildPath(name: keyof typeof ROUTES, params: Record<string, string | number> = {}): string`: every `:param` is replaced with `encodeURIComponent(String(value))`; if a param is missing, throw an `Error` with the message `Missing param: <name>`. Extra params are ignored.\n\nAnd `isProtected(name: keyof typeof ROUTES): boolean`.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `const ROUTES: Record<string, { path: string; auth: boolean }> = {
  home: { path: '/', auth: false },
  user: { path: '/users/:id', auth: true },
};

function buildPath(name: string, params: Record<string, string | number> = {}): string {
  return ROUTES[name].path;
}

function isProtected(name: string): boolean {
  return ROUTES[name].auth;
}
`,
          solution: `type RouteDef = { path: string; auth: boolean };

const ROUTES = {
  home: { path: '/', auth: false },
  user: { path: '/users/:id', auth: true },
  post: { path: '/users/:userId/posts/:postId', auth: true },
} as const satisfies Record<string, RouteDef>;

function buildPath(name: keyof typeof ROUTES, params: Record<string, string | number> = {}): string {
  return ROUTES[name].path.replace(/:(\\w+)/g, (_, param: string) => {
    if (!(param in params)) throw new Error(\`Missing param: \${param}\`);
    return encodeURIComponent(String(params[param]));
  });
}

function isProtected(name: keyof typeof ROUTES): boolean {
  return ROUTES[name].auth;
}
`,
          tests: `
test('builds paths with params', () => {
  expect(buildPath('home')).toBe('/');
  expect(buildPath('user', { id: 42 })).toBe('/users/42');
  expect(buildPath('post', { userId: 'ann', postId: 7, extra: 1 })).toBe('/users/ann/posts/7');
});

test('encodes param values', () => {
  expect(buildPath('user', { id: 'a b/c' })).toBe('/users/a%20b%2Fc');
});

test('throws on a missing param', () => {
  expect(() => buildPath('post', { userId: 'ann' })).toThrow('Missing param: postId');
});

test('reports protected routes', () => {
  expect(isProtected('home')).toBe(false);
  expect(isProtected('post')).toBe(true);
});

test('config uses as const satisfies', () => {
  expect(source).toMatch(/as\\s+const\\s+satisfies\\s+Record</);
  expect(source).toMatch(/keyof\\s+typeof\\s+ROUTES/);
});
`,
          hints: [
            {
              ru: '`path.replace(/:(\\w+)/g, (_, name) => ...)` вызывает колбэк для каждого параметра.',
              en: '`path.replace(/:(\\w+)/g, (_, name) => ...)` calls the callback for each param.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'single-source',
      kind: 'single',
      prompt: {
        ru: 'Какой вариант делает массив единственным источником и списка в рантайме, и типа?',
        en: 'Which option makes an array the single source of both the runtime list and the type?',
      },
      options: [
        { id: 'a', text: '`const SIZES = ["s", "m", "l"] as const; type Size = (typeof SIZES)[number];`' },
        { id: 'b', text: '`type Size = "s" | "m" | "l"; const SIZES: Size[] = ["s", "m", "l"];`' },
        { id: 'c', text: '`const SIZES = ["s", "m", "l"]; type Size = keyof typeof SIZES;`' },
      ],
      correct: ['a'],
      explanation: {
        ru: 'В a тип выводится из массива. В b список и тип описаны дважды: добавить размер в тип и забыть в массив — не ошибка. В c `keyof` массива даёт индексы и методы, а не значения.',
        en: 'In a the type is derived from the array. In b the list and the type are written twice: adding a size to the type and forgetting the array is not an error. In c `keyof` of an array gives indexes and methods, not values.',
      },
      difficulty: 2,
    },
    {
      id: 'derive-from-config',
      kind: 'multiple',
      prompt: {
        ru: 'Для `const CONFIG = { api: { url: "/v1", retries: 3 } } as const` какие типы верны?',
        en: 'For `const CONFIG = { api: { url: "/v1", retries: 3 } } as const`, which types are correct?',
      },
      options: [
        { id: 'a', text: '`(typeof CONFIG)["api"]["url"]` — `"/v1"`' },
        { id: 'b', text: '`keyof (typeof CONFIG)["api"]` — `"url" | "retries"`' },
        { id: 'c', text: '`(typeof CONFIG)["api"][keyof (typeof CONFIG)["api"]]` — `"/v1" | 3`' },
        { id: 'd', text: '`typeof CONFIG.api.retries` — `number`' },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'С `as const` все значения литеральные, поэтому `retries` имеет тип `3`, а не `number`. Остальные выражения — комбинации `typeof`, `keyof` и индексного доступа.',
        en: 'With `as const` all values are literal, so `retries` has type `3`, not `number`. The other expressions combine `typeof`, `keyof` and indexed access.',
      },
      difficulty: 2,
    },
    {
      id: 'satisfies-keys',
      kind: 'single',
      prompt: {
        ru: 'Почему для словаря обработчиков `satisfies Record<string, Handler>` лучше аннотации `: Record<string, Handler>`?',
        en: 'Why is `satisfies Record<string, Handler>` better than the annotation `: Record<string, Handler>` for a handler map?',
      },
      options: [
        { id: 'a', text: { ru: 'С `satisfies` `keyof typeof handlers` остаётся объединением реальных ключей', en: 'With `satisfies`, `keyof typeof handlers` stays the union of the actual keys' } },
        { id: 'b', text: { ru: '`satisfies` проверяет обработчики в рантайме', en: '`satisfies` checks handlers at runtime' } },
        { id: 'c', text: { ru: 'Аннотация не проверяет типы значений', en: 'An annotation does not check value types' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'После аннотации тип переменной — `Record<string, Handler>`, и `keyof` даёт `string`. Значения проверяют оба способа, и оба стираются при компиляции.',
        en: 'After an annotation the variable’s type is `Record<string, Handler>`, and `keyof` gives `string`. Both forms check the values, and both are erased at compile time.',
      },
      difficulty: 2,
    },
  ],
};
