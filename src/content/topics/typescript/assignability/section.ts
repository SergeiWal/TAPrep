import type { SectionDef } from '../../../types';

const H = 'https://www.typescriptlang.org/docs/handbook';
const TT = 'https://www.totaltypescript.com/books/total-typescript-essentials';

export const assignability: SectionDef = {
  id: 'assignability',
  title: { ru: 'Совместимость типов и вариантность', en: 'Assignability and variance' },
  summary: {
    ru: 'Верхний и нижний типы, ковариантность и контравариантность, бивариантность методов, аннотации in/out и номинальные типы через бренды.',
    en: 'Top and bottom types, covariance and contravariance, method bivariance, in/out annotations and nominal types through brands.',
  },
  articles: [
    {
      id: 'any-unknown-never',
      title: { ru: 'any, unknown и never', en: 'any, unknown and never' },
      summary: {
        ru: 'Верхние типы any и unknown, нижний тип never, что чему присваивается и где каждый уместен.',
        en: 'The top types any and unknown, the bottom type never, what is assignable to what and where each fits.',
      },
      sources: [
        {
          title: 'TypeScript Handbook — Type Compatibility: any, unknown, object, void, undefined, null, and never',
          url: `${H}/type-compatibility.html#any-unknown-object-void-undefined-null-and-never-assignability`,
        },
        { title: 'TypeScript 3.0 — New unknown top type', url: `${H}/release-notes/typescript-3-0.html#new-unknown-top-type` },
      ],
      quiz: [
        {
          id: 'unknown-ops',
          kind: 'single',
          prompt: {
            ru: 'Что выдаст компилятор?\n\n```ts\nconst data: unknown = JSON.parse(text);\ndata.name;\n```',
            en: 'What does the compiler report?\n\n```ts\nconst data: unknown = JSON.parse(text);\ndata.name;\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Ошибку: с `unknown` ничего нельзя делать без сужения', en: 'An error: nothing can be done with `unknown` without narrowing' } },
            { id: 'b', text: { ru: 'Ничего: `JSON.parse` возвращает `any`', en: 'Nothing: `JSON.parse` returns `any`' } },
            { id: 'c', text: { ru: 'Ошибку только в рантайме', en: 'An error only at runtime' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`JSON.parse` действительно возвращает `any`, но аннотация `unknown` перекрывает его. Дальше нужно сузить тип через `typeof`, `in` или предикат.',
            en: '`JSON.parse` does return `any`, but the `unknown` annotation overrides it. From there the type must be narrowed with `typeof`, `in` or a predicate.',
          },
          difficulty: 1,
        },
        {
          id: 'assign-matrix',
          kind: 'multiple',
          prompt: { ru: 'Какие присваивания допустимы?', en: 'Which assignments are allowed?' },
          options: [
            { id: 'a', text: '`const a: string = valueOfTypeAny;`' },
            { id: 'b', text: '`const b: string = valueOfTypeUnknown;`' },
            { id: 'c', text: '`const c: unknown = valueOfTypeNever;`' },
            { id: 'd', text: '`const d: never = valueOfTypeAny;`' },
          ],
          correct: ['a', 'c'],
          explanation: {
            ru: '`any` присваивается всему, кроме `never`. `unknown` присваивается только `unknown` и `any`. `never` присваивается всему.',
            en: '`any` is assignable to everything except `never`. `unknown` is assignable only to `unknown` and `any`. `never` is assignable to everything.',
          },
          difficulty: 2,
        },
        {
          id: 'union-intersection-never',
          kind: 'single',
          prompt: {
            ru: 'Чему равны `string | never` и `string & never`?',
            en: 'What are `string | never` and `string & never`?',
          },
          options: [
            { id: 'a', text: '`string` и `never`' },
            { id: 'b', text: '`never` и `string`' },
            { id: 'c', text: '`string` и `string`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`never` — пустое множество: объединение с ним ничего не добавляет, пересечение с ним пусто.',
            en: '`never` is the empty set: a union with it adds nothing, an intersection with it is empty.',
          },
          difficulty: 1,
        },
        {
          id: 'never-return',
          kind: 'single',
          prompt: {
            ru: 'Почему компилируется `const port: number = env.PORT ? Number(env.PORT) : fail("no port")`, где `fail` возвращает `never`?',
            en: 'Why does `const port: number = env.PORT ? Number(env.PORT) : fail("no port")` compile when `fail` returns `never`?',
          },
          options: [
            { id: 'a', text: { ru: '`never` присваивается любому типу, и `number | never` — это `number`', en: '`never` is assignable to every type, and `number | never` is `number`' } },
            { id: 'b', text: { ru: '`never` неявно приводится к `0`', en: '`never` is implicitly converted to `0`' } },
            { id: 'c', text: { ru: 'Компилятор не проверяет тернарный оператор', en: 'The compiler does not check the ternary operator' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Тип выражения — `number | never`, то есть `number`. По смыслу ветка с `fail` не возвращает значения вовсе: функция бросает исключение.',
            en: 'The expression type is `number | never`, i.e. `number`. In practice the `fail` branch never produces a value at all: the function throws.',
          },
          difficulty: 2,
        },
        {
          id: 'catch-unknown',
          kind: 'single',
          prompt: {
            ru: 'Какой тип у `e` в `catch (e)` при включённом `strict`?',
            en: 'What is the type of `e` in `catch (e)` with `strict` on?',
          },
          options: [
            { id: 'a', text: '`unknown`' },
            { id: 'b', text: '`Error`' },
            { id: 'c', text: '`any`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`strict` включает `useUnknownInCatchVariables`: бросить можно что угодно, не только `Error`, поэтому перед `e.message` нужна проверка `e instanceof Error`. Без флага было бы `any`.',
            en: '`strict` enables `useUnknownInCatchVariables`: anything can be thrown, not only an `Error`, so `e.message` needs an `e instanceof Error` check first. Without the flag it would be `any`.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'parse-user',
          title: { ru: 'Разбор JSON без any', en: 'Parsing JSON without any' },
          description: {
            ru: 'Тип `User = { id: number; name: string; tags: string[] }`. Напишите без `any`:\n\n- `isUser(value: unknown): value is User` — `id` конечное число, `name` непустая строка, `tags` массив строк;\n- `parseUser(json: string): User` — разбирает JSON (синтаксическая ошибка пробрасывается как есть) и бросает `TypeError` с сообщением `Invalid user`, если форма неверна.\n\nТип результата `JSON.parse` присвойте переменной `unknown`.',
            en: 'The type is `User = { id: number; name: string; tags: string[] }`. Without `any`, write:\n\n- `isUser(value: unknown): value is User` — `id` is a finite number, `name` a non-empty string, `tags` an array of strings;\n- `parseUser(json: string): User` — parses the JSON (a syntax error propagates as is) and throws a `TypeError` with the message `Invalid user` if the shape is wrong.\n\nAssign the result of `JSON.parse` to an `unknown` variable.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `type User = { id: number; name: string; tags: string[] };

function isUser(value: any): boolean {
  return value && value.id !== undefined;
}

function parseUser(json: string): User {
  return JSON.parse(json) as any;
}
`,
          solution: `type User = { id: number; name: string; tags: string[] };

function isUser(value: unknown): value is User {
  if (typeof value !== 'object' || value === null) return false;
  if (!('id' in value) || !('name' in value) || !('tags' in value)) return false;
  return (
    typeof value.id === 'number' &&
    Number.isFinite(value.id) &&
    typeof value.name === 'string' &&
    value.name.length > 0 &&
    Array.isArray(value.tags) &&
    value.tags.every((tag: unknown) => typeof tag === 'string')
  );
}

function parseUser(json: string): User {
  const data: unknown = JSON.parse(json);
  if (!isUser(data)) throw new TypeError('Invalid user');
  return data;
}
`,
          tests: `
test('accepts a valid user', () => {
  expect(parseUser('{"id":1,"name":"Ann","tags":["admin"]}')).toEqual({ id: 1, name: 'Ann', tags: ['admin'] });
});

test('isUser rejects wrong shapes', () => {
  expect(isUser(null)).toBe(false);
  expect(isUser('user')).toBe(false);
  expect(isUser({ id: '1', name: 'Ann', tags: [] })).toBe(false);
  expect(isUser({ id: 1, name: '', tags: [] })).toBe(false);
  expect(isUser({ id: 1, name: 'Ann', tags: [1] })).toBe(false);
  expect(isUser({ id: Infinity, name: 'Ann', tags: [] })).toBe(false);
  expect(isUser({ id: 1, name: 'Ann' })).toBe(false);
});

test('parseUser throws TypeError on a wrong shape', () => {
  expect(() => parseUser('{"id":1}')).toThrow('Invalid user');
  expect(() => parseUser('[]')).toThrow(TypeError);
});

test('syntax errors propagate', () => {
  expect(() => parseUser('{oops')).toThrow(SyntaxError);
});

test('uses unknown and no any', () => {
  expect(source).toMatch(/value\\s*:\\s*unknown\\s*\\)\\s*:\\s*value\\s+is\\s+User/);
  expect(source).not.toMatch(/:\\s*any\\b|as\\s+any\\b/);
});
`,
          hints: [
            {
              ru: 'После `typeof value === "object" && value !== null` проверка `"id" in value` добавляет свойство `id: unknown`, которое дальше сужается через `typeof`.',
              en: 'After `typeof value === "object" && value !== null`, the check `"id" in value` adds an `id: unknown` property that `typeof` then narrows.',
            },
          ],
        },
      ],
    },
    {
      id: 'variance',
      title: { ru: 'Вариантность', en: 'Variance' },
      summary: {
        ru: 'Ковариантность, контравариантность параметров, бивариантность методов, strictFunctionTypes и аннотации in/out.',
        en: 'Covariance, parameter contravariance, method bivariance, strictFunctionTypes and in/out annotations.',
      },
      sources: [
        { title: 'TypeScript Handbook — Type Compatibility: Comparing two functions', url: `${H}/type-compatibility.html#comparing-two-functions` },
        { title: 'TypeScript 2.6 — Strict function types', url: `${H}/release-notes/typescript-2-6.html#strict-function-types` },
        { title: 'TypeScript 4.7 — Optional Variance Annotations', url: `${H}/release-notes/typescript-4-7.html#optional-variance-annotations-for-type-parameters` },
      ],
      quiz: [
        {
          id: 'param-contravariance',
          kind: 'single',
          prompt: {
            ru: 'При `strictFunctionTypes` какое присваивание — ошибка? (`Dog` расширяет `Animal`)\n\n```ts\ndeclare let fa: (a: Animal) => void;\ndeclare let fd: (d: Dog) => void;\n```',
            en: 'Under `strictFunctionTypes`, which assignment is an error? (`Dog` extends `Animal`)\n\n```ts\ndeclare let fa: (a: Animal) => void;\ndeclare let fd: (d: Dog) => void;\n```',
          },
          options: [
            { id: 'a', text: '`fa = fd`' },
            { id: 'b', text: '`fd = fa`' },
            { id: 'c', text: { ru: 'Обе', en: 'Both' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Параметры контравариантны: функцию для любых животных можно использовать вместо функции для собак (`fd = fa`), но не наоборот — `fd` могут вызвать с кошкой.',
            en: 'Parameters are contravariant: a function for any animal can stand in for a function for dogs (`fd = fa`), but not the reverse — `fd` could be called with a cat.',
          },
          difficulty: 2,
        },
        {
          id: 'method-vs-property',
          kind: 'single',
          prompt: {
            ru: 'Какое присваивание компилируется при `strictFunctionTypes`?\n\n```ts\ninterface M { handle(a: Animal): void }\ninterface P { handle: (a: Animal) => void }\nconst dogOnly = { handle: (d: Dog) => d.bark() };\n```',
            en: 'Which assignment compiles under `strictFunctionTypes`?\n\n```ts\ninterface M { handle(a: Animal): void }\ninterface P { handle: (a: Animal) => void }\nconst dogOnly = { handle: (d: Dog) => d.bark() };\n```',
          },
          options: [
            { id: 'a', text: '`const m: M = dogOnly`' },
            { id: 'b', text: '`const p: P = dogOnly`' },
            { id: 'c', text: { ru: 'Оба', en: 'Both' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Параметры методов проверяются бивариантно даже при строгом режиме, поэтому `M` принимает обработчик только для собак. Свойство-функция проверяется контравариантно, и `P` его отвергает.',
            en: 'Method parameters are checked bivariantly even in strict mode, so `M` accepts a dogs-only handler. A function-typed property is checked contravariantly, and `P` rejects it.',
          },
          difficulty: 3,
        },
        {
          id: 'array-covariance',
          kind: 'single',
          prompt: {
            ru: 'Почему `const animals: Animal[] = dogs` небезопасно, хотя компилируется?',
            en: 'Why is `const animals: Animal[] = dogs` unsound even though it compiles?',
          },
          options: [
            { id: 'a', text: { ru: 'Через `animals.push(new Animal())` в массив собак попадёт не собака', en: 'Through `animals.push(new Animal())` a non-dog ends up in the dogs array' } },
            { id: 'b', text: { ru: 'Массивы копируются при присваивании', en: 'Arrays are copied on assignment' } },
            { id: 'c', text: { ru: 'Это безопасно: массивы инвариантны', en: 'It is safe: arrays are invariant' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Обе переменные ссылаются на один массив. Массивы ковариантны из-за бивариантности методов вроде `push`. Безопасная версия — `readonly Animal[]`, у которой нет изменяющих методов.',
            en: 'Both variables refer to the same array. Arrays are covariant because of the bivariance of methods like `push`. The safe version is `readonly Animal[]`, which has no mutating methods.',
          },
          difficulty: 2,
        },
        {
          id: 'return-covariance',
          kind: 'single',
          prompt: {
            ru: 'Присваивается ли `() => Dog` типу `() => Animal`?',
            en: 'Is `() => Dog` assignable to `() => Animal`?',
          },
          options: [
            { id: 'a', text: { ru: 'Да: результаты ковариантны', en: 'Yes: return types are covariant' } },
            { id: 'b', text: { ru: 'Нет: результаты контравариантны', en: 'No: return types are contravariant' } },
            { id: 'c', text: { ru: 'Только при отключённом `strictFunctionTypes`', en: 'Only with `strictFunctionTypes` off' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Вызывающий ждёт животное и получает собаку — это безопасно. `strictFunctionTypes` касается параметров, а не результатов.',
            en: 'The caller expects an animal and gets a dog, which is safe. `strictFunctionTypes` concerns parameters, not return types.',
          },
          difficulty: 1,
        },
        {
          id: 'variance-annotations',
          kind: 'multiple',
          prompt: {
            ru: 'Что верно про аннотации `in`/`out` у параметров типа?',
            en: 'What is true about `in`/`out` annotations on type parameters?',
          },
          options: [
            { id: 'a', text: { ru: '`out T` объявляет ковариантность, `in T` — контравариантность', en: '`out T` declares covariance, `in T` contravariance' } },
            { id: 'b', text: { ru: 'Если использование `T` противоречит аннотации, компилятор сообщит об ошибке', en: 'If the use of `T` contradicts the annotation, the compiler reports an error' } },
            { id: 'c', text: { ru: 'Они могут ускорить проверку сложных рекурсивных типов', en: 'They can speed up checking of complex recursive types' } },
            { id: 'd', text: { ru: 'Без них TypeScript считает все параметры инвариантными', en: 'Without them TypeScript treats every parameter as invariant' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Без аннотаций компилятор сам вычисляет вариантность по использованию параметра. Аннотация фиксирует ожидание, проверяется и избавляет от вычисления.',
            en: 'Without annotations the compiler computes variance from how the parameter is used. An annotation pins the expectation, is checked and saves the computation.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'branded-types',
      title: { ru: 'Брендированные типы', en: 'Branded types' },
      summary: {
        ru: 'Как получить номинальную типизацию в структурной системе: бренды, конструкторы с проверкой и unique symbol.',
        en: 'Getting nominal typing in a structural system: brands, validating constructors and unique symbol.',
      },
      sources: [
        { title: 'TypeScript Handbook — Type Compatibility', url: `${H}/type-compatibility.html` },
        { title: 'Total TypeScript Essentials — Designing Your Types', url: `${TT}/designing-your-types-in-typescript` },
      ],
      quiz: [
        {
          id: 'brand-direction',
          kind: 'single',
          prompt: {
            ru: 'Есть `type OrderId = string & { readonly __brand: "OrderId" }`. Что верно?',
            en: 'Given `type OrderId = string & { readonly __brand: "OrderId" }`, what is true?',
          },
          options: [
            { id: 'a', text: { ru: '`OrderId` присваивается `string`, а `string` типу `OrderId` — нет', en: '`OrderId` is assignable to `string`, but `string` is not assignable to `OrderId`' } },
            { id: 'b', text: { ru: '`string` присваивается `OrderId`, а обратно — нет', en: '`string` is assignable to `OrderId`, but not the reverse' } },
            { id: 'c', text: { ru: 'Они взаимозаменяемы', en: 'They are interchangeable' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Пересечение уже своих частей: `OrderId` — это строка с дополнительным требованием. У обычной строки нет `__brand`, поэтому она не подходит.',
            en: 'An intersection is narrower than its parts: `OrderId` is a string with an extra requirement. A plain string has no `__brand`, so it does not fit.',
          },
          difficulty: 1,
        },
        {
          id: 'brand-runtime',
          kind: 'single',
          prompt: {
            ru: 'Что остаётся от брендированного значения в JavaScript?',
            en: 'What remains of a branded value in JavaScript?',
          },
          options: [
            { id: 'a', text: { ru: 'Обычное значение базового типа, бренд стирается', en: 'A plain value of the base type; the brand is erased' } },
            { id: 'b', text: { ru: 'Объект-обёртка со свойством `__brand`', en: 'A wrapper object with a `__brand` property' } },
            { id: 'c', text: { ru: 'Строка с префиксом бренда', en: 'A string prefixed with the brand' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Свойство `__brand` существует только в типе; в рантайме его никто не создаёт. Поэтому бренды бесплатны, но и защиты в рантайме не дают — её даёт конструктор с проверкой.',
            en: 'The `__brand` property exists only in the type; nothing creates it at runtime. Brands are therefore free, but they offer no runtime protection — the validating constructor does.',
          },
          difficulty: 1,
        },
        {
          id: 'where-as',
          kind: 'single',
          prompt: {
            ru: 'Где должно стоять утверждение `value as Email`?',
            en: 'Where should the `value as Email` assertion live?',
          },
          options: [
            { id: 'a', text: { ru: 'В одной функции-конструкторе после проверки значения', en: 'In one constructor function, after the value is checked' } },
            { id: 'b', text: { ru: 'В каждом месте, где нужен `Email`', en: 'Wherever an `Email` is needed' } },
            { id: 'c', text: { ru: 'Нигде: компилятор выводит бренд сам', en: 'Nowhere: the compiler infers the brand itself' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Тогда тип `Email` доказывает, что проверка пройдена: получить его можно только через конструктор. Разбросанные `as` превращают бренд в формальность.',
            en: 'Then the `Email` type proves the check passed: the only way to get one is the constructor. Scattered `as` casts turn the brand into a formality.',
          },
          difficulty: 1,
        },
        {
          id: 'brand-arithmetic',
          kind: 'single',
          prompt: {
            ru: 'Какой тип у `s * 1000`, если `s: Seconds`, где `Seconds = number & { readonly __brand: "Seconds" }`?',
            en: 'What is the type of `s * 1000` when `s: Seconds`, where `Seconds = number & { readonly __brand: "Seconds" }`?',
          },
          options: [
            { id: 'a', text: '`number`' },
            { id: 'b', text: '`Seconds`' },
            { id: 'c', text: { ru: 'Ошибка: брендированные числа нельзя умножать', en: 'An error: branded numbers cannot be multiplied' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Арифметика над `number` возвращает `number`, бренд теряется. Это правильно: компилятор не знает, что результат — миллисекунды. Перевод единиц оформляют отдельной функцией.',
            en: 'Arithmetic on `number` returns `number`, and the brand is lost. That is correct: the compiler cannot know the result is milliseconds. Unit conversion goes in a dedicated function.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'branded-constructors',
          title: { ru: 'Конструкторы брендированных типов', en: 'Branded type constructors' },
          description: {
            ru: 'Объявите `type Brand<T, B extends string> = T & { readonly __brand: B }` и типы `Email`, `UserId`, `PositiveInt`. Напишите конструкторы, которые бросают `TypeError` при неверном значении:\n\n- `toEmail(value: string): Email` — обрезает пробелы, приводит к нижнему регистру, требует вид `x@y.z` без пробелов; сообщение `Invalid email: <value>`;\n- `toUserId(value: string): UserId` — формат `u_` и затем 1–32 символа `[a-z0-9]`; сообщение `Invalid user id: <value>`;\n- `toPositiveInt(value: number): PositiveInt` — целое число больше нуля; сообщение `Not a positive integer: <value>`.',
            en: 'Declare `type Brand<T, B extends string> = T & { readonly __brand: B }` and the types `Email`, `UserId`, `PositiveInt`. Write constructors that throw a `TypeError` on an invalid value:\n\n- `toEmail(value: string): Email` — trims, lowercases and requires the form `x@y.z` without spaces; message `Invalid email: <value>`;\n- `toUserId(value: string): UserId` — the format `u_` followed by 1–32 characters `[a-z0-9]`; message `Invalid user id: <value>`;\n- `toPositiveInt(value: number): PositiveInt` — an integer greater than zero; message `Not a positive integer: <value>`.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `type Email = string;
type UserId = string;
type PositiveInt = number;

function toEmail(value: string): Email {
  return value;
}

function toUserId(value: string): UserId {
  return value;
}

function toPositiveInt(value: number): PositiveInt {
  return value;
}
`,
          solution: `type Brand<T, B extends string> = T & { readonly __brand: B };

type Email = Brand<string, 'Email'>;
type UserId = Brand<string, 'UserId'>;
type PositiveInt = Brand<number, 'PositiveInt'>;

function toEmail(value: string): Email {
  const normalized = value.trim().toLowerCase();
  if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(normalized)) {
    throw new TypeError(\`Invalid email: \${value}\`);
  }
  return normalized as Email;
}

function toUserId(value: string): UserId {
  if (!/^u_[a-z0-9]{1,32}$/.test(value)) throw new TypeError(\`Invalid user id: \${value}\`);
  return value as UserId;
}

function toPositiveInt(value: number): PositiveInt {
  if (!Number.isInteger(value) || value <= 0) throw new TypeError(\`Not a positive integer: \${value}\`);
  return value as PositiveInt;
}
`,
          tests: `
test('toEmail normalizes valid emails', () => {
  expect(toEmail('  Ann@Example.COM ')).toBe('ann@example.com');
});

test('toEmail rejects invalid emails', () => {
  expect(() => toEmail('ann@example')).toThrow('Invalid email: ann@example');
  expect(() => toEmail('a nn@example.com')).toThrow(TypeError);
});

test('toUserId checks the format', () => {
  expect(toUserId('u_42abc')).toBe('u_42abc');
  expect(() => toUserId('42')).toThrow('Invalid user id: 42');
  expect(() => toUserId('u_')).toThrow(TypeError);
  expect(() => toUserId('u_ABC')).toThrow(TypeError);
});

test('toPositiveInt accepts only positive integers', () => {
  expect(toPositiveInt(3)).toBe(3);
  expect(() => toPositiveInt(0)).toThrow('Not a positive integer: 0');
  expect(() => toPositiveInt(1.5)).toThrow(TypeError);
  expect(() => toPositiveInt(NaN)).toThrow(TypeError);
});

test('declares brands', () => {
  expect(source).toMatch(/__brand|unique\\s+symbol/);
  expect(source).toMatch(/type\\s+Email\\s*=\\s*Brand</);
});
`,
          hints: [
            {
              ru: 'Утверждение `as Email` ставьте только после проверки, в последней строке конструктора.',
              en: 'Put the `as Email` assertion only after the check, on the constructor’s last line.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'brand-vs-structural',
      kind: 'single',
      prompt: {
        ru: 'Почему брендированный тип работает в структурной системе типов?',
        en: 'Why does a branded type work in a structural type system?',
      },
      options: [
        { id: 'a', text: { ru: 'Бренд добавляет в форму свойство, которого нет у обычных значений', en: 'The brand adds a property to the shape that ordinary values lack' } },
        { id: 'b', text: { ru: 'TypeScript сравнивает пересечения по имени', en: 'TypeScript compares intersections by name' } },
        { id: 'c', text: { ru: 'Бренд создаёт новый класс в рантайме', en: 'The brand creates a new class at runtime' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Совместимость по-прежнему структурная: у строки нет свойства `__brand`, поэтому её форма не подходит. Отличие разных брендов — разные литеральные типы метки.',
        en: 'Compatibility is still structural: a string has no `__brand` property, so its shape does not fit. Different brands differ by the literal type of the tag.',
      },
      difficulty: 2,
    },
    {
      id: 'safe-external',
      kind: 'multiple',
      prompt: {
        ru: 'Какие приёмы делают обработку внешних данных типобезопасной?',
        en: 'Which techniques make handling external data type-safe?',
      },
      options: [
        { id: 'a', text: { ru: 'Принимать данные как `unknown` и сужать предикатом', en: 'Accept data as `unknown` and narrow it with a predicate' } },
        { id: 'b', text: { ru: 'Выдавать бренд только из конструктора с проверкой', en: 'Hand out a brand only from a validating constructor' } },
        { id: 'c', text: { ru: 'Объявить результат `JSON.parse` как `User` через `as`', en: 'Declare the result of `JSON.parse` as `User` with `as`' } },
        { id: 'd', text: { ru: 'Аннотировать данные типом `any`, чтобы не мешали ошибки', en: 'Annotate the data as `any` so errors do not get in the way' } },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: '`unknown` заставляет проверить данные, бренд закрепляет результат проверки в типе. `as` и `any` только выключают проверки, ничего не проверяя.',
        en: '`unknown` forces a check of the data, and a brand records the result of the check in the type. `as` and `any` only switch checking off without verifying anything.',
      },
      difficulty: 1,
    },
    {
      id: 'readonly-covariance',
      kind: 'single',
      prompt: {
        ru: 'Почему `readonly Dog[]` безопасно присваивать `readonly Animal[]`, а `Dog[]` в `Animal[]` — нет?',
        en: 'Why is assigning `readonly Dog[]` to `readonly Animal[]` safe while `Dog[]` to `Animal[]` is not?',
      },
      options: [
        { id: 'a', text: { ru: 'Из readonly-массива можно только читать, а чтение ковариантно', en: 'A readonly array can only be read, and reading is covariant' } },
        { id: 'b', text: { ru: 'readonly-массивы копируются при присваивании', en: 'Readonly arrays are copied on assignment' } },
        { id: 'c', text: { ru: 'readonly-массивы инвариантны', en: 'Readonly arrays are invariant' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Без `push` и присваивания по индексу записать в массив кошку нельзя, и ковариантность становится честной. Изменяемый массив и читают, и пишут, поэтому корректной была бы только инвариантность.',
        en: 'Without `push` and index assignment you cannot write a cat into the array, so covariance becomes sound. A mutable array is both read and written, so only invariance would be sound.',
      },
      difficulty: 2,
    },
  ],
};
