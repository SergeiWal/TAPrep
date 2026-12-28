import type { SectionDef } from '../../../types';

const H = 'https://www.typescriptlang.org/docs/handbook';

export const narrowing: SectionDef = {
  id: 'narrowing',
  title: { ru: 'Сужение типов', en: 'Narrowing' },
  summary: {
    ru: 'Анализ потока управления, пользовательские type guards и assertion-функции, размеченные объединения и проверка полноты через never.',
    en: 'Control flow analysis, user-defined type guards and assertion functions, discriminated unions and exhaustiveness checks with never.',
  },
  articles: [
    {
      id: 'narrowing-basics',
      title: { ru: 'Как TypeScript сужает типы', en: 'How TypeScript narrows types' },
      summary: {
        ru: 'typeof, проверка на истинность, равенство, in, instanceof и анализ потока управления.',
        en: 'typeof, truthiness, equality, in, instanceof and control flow analysis.',
      },
      sources: [{ title: 'TypeScript Handbook — Narrowing', url: `${H}/2/narrowing.html` }],
      quiz: [
        {
          id: 'typeof-null',
          kind: 'single',
          prompt: {
            ru: 'Какой тип у `x` внутри `if`?\n\n```ts\nfunction f(x: string[] | null) {\n  if (typeof x === "object") {\n    x;\n  }\n}\n```',
            en: 'What is the type of `x` inside the `if`?\n\n```ts\nfunction f(x: string[] | null) {\n  if (typeof x === "object") {\n    x;\n  }\n}\n```',
          },
          options: [
            { id: 'a', text: '`string[]`' },
            { id: 'b', text: '`string[] | null`' },
            { id: 'c', text: '`object`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'В JavaScript `typeof null === "object"`, и TypeScript это учитывает: `null` остаётся в типе. Нужна дополнительная проверка `x !== null` или просто `if (x)`.',
            en: 'In JavaScript `typeof null === "object"`, and TypeScript models it: `null` stays in the type. You need an extra `x !== null` check or simply `if (x)`.',
          },
          difficulty: 2,
        },
        {
          id: 'truthiness-zero',
          kind: 'single',
          prompt: {
            ru: 'Что не так с этим кодом?\n\n```ts\nfunction label(count?: number) {\n  if (count) return `${count} items`;\n  return "no data";\n}\n```',
            en: 'What is wrong with this code?\n\n```ts\nfunction label(count?: number) {\n  if (count) return `${count} items`;\n  return "no data";\n}\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Для `count = 0` вернётся `"no data"`', en: 'For `count = 0` it returns `"no data"`' } },
            { id: 'b', text: { ru: 'Ошибка компиляции: `count` может быть `undefined`', en: 'A compile error: `count` may be `undefined`' } },
            { id: 'c', text: { ru: 'Ничего, код корректен', en: 'Nothing, the code is correct' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Проверка на истинность отбрасывает и `undefined`, и `0`. Компилятор ошибки не покажет: сужение корректно с точки зрения типов. Нужно `count !== undefined`.',
            en: 'A truthiness check drops both `undefined` and `0`. The compiler shows no error: the narrowing is type-correct. Use `count !== undefined`.',
          },
          difficulty: 1,
        },
        {
          id: 'loose-null',
          kind: 'single',
          prompt: {
            ru: 'Что останется от `string | null | undefined` после `if (x != null)`?',
            en: 'What remains of `string | null | undefined` after `if (x != null)`?',
          },
          options: [
            { id: 'a', text: '`string`' },
            { id: 'b', text: '`string | undefined`' },
            { id: 'c', text: '`string | null`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Нестрогое сравнение `!= null` истинно и для `null`, и для `undefined`, поэтому оба убираются. Строгое `!== null` убрало бы только `null`.',
            en: 'Loose `!= null` matches both `null` and `undefined`, so both are removed. Strict `!== null` would remove only `null`.',
          },
          difficulty: 1,
        },
        {
          id: 'callback-loses',
          kind: 'single',
          prompt: {
            ru: 'Почему здесь ошибка?\n\n```ts\nlet user: { name: string } | undefined = load();\nif (user) {\n  setTimeout(() => console.log(user.name));\n  user = undefined;\n}\n```',
            en: 'Why is this an error?\n\n```ts\nlet user: { name: string } | undefined = load();\nif (user) {\n  setTimeout(() => console.log(user.name));\n  user = undefined;\n}\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Колбэк выполнится позже, а после его создания переменной присваивают новое значение', en: 'The callback runs later, and the variable is reassigned after the callback is created' } },
            { id: 'b', text: { ru: '`setTimeout` не поддерживает стрелочные функции', en: '`setTimeout` does not support arrow functions' } },
            { id: 'c', text: { ru: 'Сужение никогда не работает внутри функций', en: 'Narrowing never works inside functions' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Для `let` сужение не переносится в замыкание, если переменной присваивают значение после его создания. С `const` или без последующих присваиваний (TypeScript 5.4+) сужение сохранилось бы, так что «никогда» неверно.',
            en: 'For `let`, narrowing does not carry into a closure when the variable is assigned after the closure is created. With `const` or with no later assignments (TypeScript 5.4+) it would be kept, so "never" is wrong.',
          },
          difficulty: 2,
        },
        {
          id: 'in-optional',
          kind: 'single',
          prompt: {
            ru: 'Какой тип у `a` в ветке `if`?\n\n```ts\ntype A = { swim?: () => void; name: string };\ntype B = { fly: () => void };\nfunction f(a: A | B) {\n  if ("swim" in a) { a; }\n}\n```',
            en: 'What is the type of `a` in the `if` branch?\n\n```ts\ntype A = { swim?: () => void; name: string };\ntype B = { fly: () => void };\nfunction f(a: A | B) {\n  if ("swim" in a) { a; }\n}\n```',
          },
          options: [
            { id: 'a', text: '`A`' },
            { id: 'b', text: '`A | B`' },
            { id: 'c', text: '`B`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`swim` объявлен только в `A`, поэтому в ветке `true` остаётся `A`. Необязательность свойства влияет на ветку `else`: там останется `A | B`, ведь у `A` свойства может и не быть.',
            en: '`swim` is declared only in `A`, so the `true` branch keeps `A`. Optionality affects the `else` branch: it keeps `A | B`, since an `A` may lack the property.',
          },
          difficulty: 3,
        },
      ],
      tasks: [
        {
          id: 'format-input',
          title: { ru: 'Форматирование через сужение', en: 'Formatting through narrowing' },
          description: {
            ru: 'Напишите `formatInput(value: string | number | Date | null | undefined): string`:\n\n- `null` и `undefined` → `""`;\n- число → `value.toFixed(2)` (включая `0` → `"0.00"`);\n- `Date` → `value.toISOString().slice(0, 10)`;\n- строка → строка без пробелов по краям (пустая строка остаётся пустой).\n\nНе используйте проверку на истинность для `value`: она теряет `0`.',
            en: 'Write `formatInput(value: string | number | Date | null | undefined): string`:\n\n- `null` and `undefined` → `""`;\n- a number → `value.toFixed(2)` (including `0` → `"0.00"`);\n- a `Date` → `value.toISOString().slice(0, 10)`;\n- a string → the string trimmed (an empty string stays empty).\n\nDo not use a truthiness check on `value`: it loses `0`.',
          },
          difficulty: 1,
          language: 'typescript',
          starter: `function formatInput(value: string | number | Date | null | undefined): string {
  if (!value) return '';
  if (typeof value === 'number') return value.toFixed(2);
  return String(value).trim();
}
`,
          solution: `function formatInput(value: string | number | Date | null | undefined): string {
  if (value == null) return '';
  if (typeof value === 'number') return value.toFixed(2);
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return value.trim();
}
`,
          tests: `
test('null and undefined give an empty string', () => {
  expect(formatInput(null)).toBe('');
  expect(formatInput(undefined)).toBe('');
});

test('numbers, zero included', () => {
  expect(formatInput(3.14159)).toBe('3.14');
  expect(formatInput(0)).toBe('0.00');
});

test('dates', () => {
  expect(formatInput(new Date(Date.UTC(2024, 1, 29)))).toBe('2024-02-29');
});

test('strings are trimmed', () => {
  expect(formatInput('  hi  ')).toBe('hi');
  expect(formatInput('')).toBe('');
});
`,
          hints: [
            {
              ru: '`value == null` убирает и `null`, и `undefined`; для `Date` подойдёт `instanceof`.',
              en: '`value == null` removes both `null` and `undefined`; use `instanceof` for `Date`.',
            },
          ],
        },
      ],
    },
    {
      id: 'type-predicates-and-assertions',
      title: { ru: 'Type predicates и assertion-функции', en: 'Type predicates and assertion functions' },
      summary: {
        ru: 'Функции вида x is T и asserts x is T: когда они нужны и чем опасны.',
        en: 'Functions of the form x is T and asserts x is T: when they are needed and what can go wrong.',
      },
      sources: [
        { title: 'TypeScript Handbook — Using type predicates', url: `${H}/2/narrowing.html#using-type-predicates` },
        { title: 'TypeScript 3.7 — Assertion Functions', url: `${H}/release-notes/typescript-3-7.html#assertion-functions` },
        { title: 'TypeScript 5.5 — Inferred Type Predicates', url: `${H}/release-notes/typescript-5-5.html#inferred-type-predicates` },
      ],
      quiz: [
        {
          id: 'boolean-no-narrow',
          kind: 'single',
          prompt: {
            ru: 'Почему `pet.meow()` не компилируется?\n\n```ts\nfunction isCat(pet: Cat | Dog): boolean { return "meow" in pet; }\nif (isCat(pet)) pet.meow();\n```',
            en: 'Why does `pet.meow()` not compile?\n\n```ts\nfunction isCat(pet: Cat | Dog): boolean { return "meow" in pet; }\nif (isCat(pet)) pet.meow();\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Тип результата `boolean` ничего не говорит о параметре; нужен `pet is Cat`', en: 'A `boolean` return type says nothing about the parameter; it needs `pet is Cat`' } },
            { id: 'b', text: { ru: 'Оператор `in` не работает внутри функций', en: 'The `in` operator does not work inside functions' } },
            { id: 'c', text: { ru: 'Нужно вызвать `isCat` через `!!`', en: '`isCat` must be called with `!!`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Сужение по `in` действует только внутри `isCat`. Чтобы передать его вызывающему коду, тип результата должен быть предикатом `pet is Cat`.',
            en: 'The `in` narrowing applies only inside `isCat`. To pass it to the caller, the return type must be the predicate `pet is Cat`.',
          },
          difficulty: 1,
        },
        {
          id: 'predicate-unchecked',
          kind: 'single',
          prompt: {
            ru: 'Что сделает компилятор с `function isString(x: unknown): x is string { return true; }`?',
            en: 'What does the compiler do with `function isString(x: unknown): x is string { return true; }`?',
          },
          options: [
            { id: 'a', text: { ru: 'Примет: тело предиката не сверяется с типом', en: 'Accepts it: the predicate body is not checked against the type' } },
            { id: 'b', text: { ru: 'Выдаст ошибку: тело не доказывает `x is string`', en: 'Reports an error: the body does not prove `x is string`' } },
            { id: 'c', text: { ru: 'Выведет тип результата `true`', en: 'Infers the return type `true`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Предикат — обещание автора. Компилятор проверяет только то, что функция возвращает `boolean`. Неверный предикат ломает типобезопасность так же, как `as`.',
            en: 'A predicate is the author’s promise. The compiler only checks that the function returns `boolean`. A wrong predicate breaks type safety just like `as`.',
          },
          difficulty: 2,
        },
        {
          id: 'asserts-scope',
          kind: 'single',
          prompt: {
            ru: 'Какой тип у `input` в последней строке?\n\n```ts\ndeclare function assertIsString(v: unknown): asserts v is string;\nfunction f(input: unknown) {\n  assertIsString(input);\n  return input;\n}\n```',
            en: 'What is the type of `input` on the last line?\n\n```ts\ndeclare function assertIsString(v: unknown): asserts v is string;\nfunction f(input: unknown) {\n  assertIsString(input);\n  return input;\n}\n```',
          },
          options: [
            { id: 'a', text: '`string`' },
            { id: 'b', text: '`unknown`' },
            { id: 'c', text: '`void`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'После вызова assertion-функции сужение действует до конца области видимости: если функция не бросила исключение, значит `input` — строка. `void` — тип результата самой функции, а не аргумента.',
            en: 'After an assertion function call the narrowing lasts until the end of the scope: if the function did not throw, `input` is a string. `void` is the function’s own result type, not the argument’s.',
          },
          difficulty: 1,
        },
        {
          id: 'inferred-predicate',
          kind: 'multiple',
          prompt: {
            ru: 'Для `const xs: (number | undefined)[]` какие вызовы дают `number[]` в TypeScript 5.5+?',
            en: 'For `const xs: (number | undefined)[]`, which calls give `number[]` in TypeScript 5.5+?',
          },
          options: [
            { id: 'a', text: '`xs.filter((x) => x !== undefined)`' },
            { id: 'b', text: '`xs.filter((x) => !!x)`' },
            { id: 'c', text: '`xs.filter((x): x is number => x !== undefined)`' },
            { id: 'd', text: '`xs.filter((x): boolean => x !== undefined)`' },
          ],
          correct: ['a', 'c'],
          explanation: {
            ru: 'В варианте a предикат выводится, в c он объявлен явно. `!!x` возвращает `false` и для `0`, поэтому предикат не выводится. Явный тип `boolean` отключает вывод предиката.',
            en: 'In a the predicate is inferred, in c it is declared. `!!x` returns `false` for `0` too, so no predicate is inferred. An explicit `boolean` return type disables predicate inference.',
          },
          difficulty: 3,
        },
        {
          id: 'asserts-vs-is',
          kind: 'single',
          prompt: { ru: 'Когда assertion-функция удобнее предиката?', en: 'When is an assertion function more convenient than a predicate?' },
          options: [
            { id: 'a', text: { ru: 'Когда невалидное значение — ошибка и дальше работать нельзя', en: 'When an invalid value is an error and work cannot continue' } },
            { id: 'b', text: { ru: 'Когда нужно отфильтровать массив', en: 'When you need to filter an array' } },
            { id: 'c', text: { ru: 'Когда нужны обе ветки: и для T, и для остальных типов', en: 'When you need both branches: one for T and one for the rest' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Assertion-функция бросает исключение и сужает тип без `if`. Для `filter` и для разбора обеих веток нужен предикат, возвращающий `boolean`.',
            en: 'An assertion function throws and narrows without an `if`. For `filter` and for handling both branches you need a predicate that returns `boolean`.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'admin-guard',
          title: { ru: 'Type guard через in', en: 'A type guard with in' },
          description: {
            ru: 'Даны типы `User = { name: string }` и `Admin = { name: string; permissions: string[] }`. Напишите:\n\n- `isAdmin(account: User | Admin): account is Admin` — проверка через оператор `in` по свойству `permissions`;\n- `adminNames(accounts: (User | Admin)[]): string[]` — имена администраторов, у которых есть право `"write"`, через `filter(isAdmin)`.',
            en: 'Given `User = { name: string }` and `Admin = { name: string; permissions: string[] }`, write:\n\n- `isAdmin(account: User | Admin): account is Admin` — a check with the `in` operator on `permissions`;\n- `adminNames(accounts: (User | Admin)[]): string[]` — names of admins who have the `"write"` permission, using `filter(isAdmin)`.',
          },
          difficulty: 1,
          language: 'typescript',
          starter: `type User = { name: string };
type Admin = { name: string; permissions: string[] };

function isAdmin(account: User | Admin): boolean {
  return false;
}

function adminNames(accounts: (User | Admin)[]): string[] {
  return [];
}
`,
          solution: `type User = { name: string };
type Admin = { name: string; permissions: string[] };

function isAdmin(account: User | Admin): account is Admin {
  return 'permissions' in account;
}

function adminNames(accounts: (User | Admin)[]): string[] {
  return accounts
    .filter(isAdmin)
    .filter((admin) => admin.permissions.includes('write'))
    .map((admin) => admin.name);
}
`,
          tests: `
const accounts = [
  { name: 'ann' },
  { name: 'bob', permissions: ['read'] },
  { name: 'eve', permissions: ['read', 'write'] },
  { name: 'kim', permissions: [] },
];

test('isAdmin detects the permissions property', () => {
  expect(isAdmin({ name: 'ann' })).toBe(false);
  expect(isAdmin({ name: 'kim', permissions: [] })).toBe(true);
});

test('adminNames keeps admins with write access', () => {
  expect(adminNames(accounts)).toEqual(['eve']);
});

test('declares a type predicate and uses in', () => {
  expect(source).toMatch(/\\)\\s*:\\s*account\\s+is\\s+Admin/);
  expect(source).toMatch(/['"]permissions['"]\\s+in\\s+account/);
});
`,
          hints: [
            {
              ru: 'Тип результата — `account is Admin`; тогда `filter(isAdmin)` вернёт `Admin[]`.',
              en: 'The return type is `account is Admin`; then `filter(isAdmin)` returns `Admin[]`.',
            },
          ],
        },
        {
          id: 'assert-defined',
          title: { ru: 'Assertion-функция assertIsDefined', en: 'The assertIsDefined assertion function' },
          description: {
            ru: 'Напишите `assertIsDefined<T>(value: T, name: string): asserts value is NonNullable<T>`. Для `null` и `undefined` она бросает `Error` с сообщением `<name> is required`; `0`, `""` и `false` считаются допустимыми значениями.\n\nЗатем напишите `getPort(config: { port?: number | null }): number`, которая вызывает `assertIsDefined(config.port, "port")` и возвращает порт.',
            en: 'Write `assertIsDefined<T>(value: T, name: string): asserts value is NonNullable<T>`. For `null` and `undefined` it throws an `Error` with the message `<name> is required`; `0`, `""` and `false` are valid values.\n\nThen write `getPort(config: { port?: number | null }): number` that calls `assertIsDefined(config.port, "port")` and returns the port.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `function assertIsDefined<T>(value: T, name: string) {
  if (!value) throw new Error(name + ' is required');
}

function getPort(config: { port?: number | null }): number {
  return config.port as number;
}
`,
          solution: `function assertIsDefined<T>(value: T, name: string): asserts value is NonNullable<T> {
  if (value === null || value === undefined) {
    throw new Error(\`\${name} is required\`);
  }
}

function getPort(config: { port?: number | null }): number {
  assertIsDefined(config.port, 'port');
  return config.port;
}
`,
          tests: `
test('throws for null and undefined', () => {
  expect(() => assertIsDefined(null, 'token')).toThrow('token is required');
  expect(() => assertIsDefined(undefined, 'id')).toThrow('id is required');
});

test('accepts falsy but defined values', () => {
  expect(() => assertIsDefined(0, 'n')).not.toThrow();
  expect(() => assertIsDefined('', 's')).not.toThrow();
  expect(() => assertIsDefined(false, 'b')).not.toThrow();
});

test('getPort returns the port or throws', () => {
  expect(getPort({ port: 8080 })).toBe(8080);
  expect(getPort({ port: 0 })).toBe(0);
  expect(() => getPort({})).toThrow('port is required');
  expect(() => getPort({ port: null })).toThrow('port is required');
});

test('declares an assertion signature', () => {
  expect(source).toMatch(/asserts\\s+value\\s+is\\s+NonNullable<T>/);
});
`,
          hints: [
            {
              ru: 'Сравнивайте с `null` и `undefined` явно: `!value` отвергнет `0`.',
              en: 'Compare with `null` and `undefined` explicitly: `!value` rejects `0`.',
            },
          ],
        },
      ],
    },
    {
      id: 'discriminated-unions',
      title: { ru: 'Размеченные объединения и never', en: 'Discriminated unions and never' },
      summary: {
        ru: 'Объединения с общим полем-меткой, switch по метке и проверка полноты через never.',
        en: 'Unions with a shared tag field, switching on the tag and exhaustiveness checks with never.',
      },
      sources: [
        { title: 'TypeScript Handbook — Discriminated unions', url: `${H}/2/narrowing.html#discriminated-unions` },
        { title: 'TypeScript Handbook — Exhaustiveness checking', url: `${H}/2/narrowing.html#exhaustiveness-checking` },
      ],
      quiz: [
        {
          id: 'tag-requirements',
          kind: 'multiple',
          prompt: {
            ru: 'Что нужно, чтобы свойство `kind` работало как дискриминант?',
            en: 'What does a `kind` property need to work as a discriminant?',
          },
          options: [
            { id: 'a', text: { ru: 'Литеральный тип в каждом варианте', en: 'A literal type in every member' } },
            { id: 'b', text: { ru: 'Присутствие во всех вариантах объединения', en: 'Presence in every member of the union' } },
            { id: 'c', text: { ru: 'Тип `string` во всех вариантах', en: 'The type `string` in every member' } },
            { id: 'd', text: { ru: 'Объявление через `enum`', en: 'Declaration through an `enum`' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Сужение возможно, только если по значению метки однозначно определяется вариант, а для этого нужны литеральные типы во всех вариантах. Тип `string` ничего не различает; enum допустим, но не обязателен.',
            en: 'Narrowing is possible only when the tag value determines the member, which requires literal types in all members. Plain `string` distinguishes nothing; an enum is allowed but not required.',
          },
          difficulty: 1,
        },
        {
          id: 'never-default',
          kind: 'single',
          prompt: {
            ru: 'Какой тип у `s` в `default`, если все варианты `Shape` разобраны в `case`?',
            en: 'What is the type of `s` in `default` when every member of `Shape` is handled in a `case`?',
          },
          options: [
            { id: 'a', text: '`never`' },
            { id: 'b', text: '`Shape`' },
            { id: 'c', text: '`unknown`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Каждый `case` исключает вариант; когда исключены все, остаётся пустое объединение — `never`. На этом и строится проверка полноты.',
            en: 'Each `case` removes a member; when all are removed, an empty union remains — `never`. Exhaustiveness checks are built on that.',
          },
          difficulty: 1,
        },
        {
          id: 'new-variant',
          kind: 'single',
          prompt: {
            ru: 'В `Shape` добавили вариант `triangle`, но ветку не написали. Где появится ошибка при наличии `default: return assertNever(shape)`?',
            en: 'A `triangle` member was added to `Shape` without a new branch. Where does the error appear when there is `default: return assertNever(shape)`?',
          },
          options: [
            { id: 'a', text: { ru: 'На вызове `assertNever(shape)`: треугольник не присваивается `never`', en: 'At the `assertNever(shape)` call: a triangle is not assignable to `never`' } },
            { id: 'b', text: { ru: 'В объявлении `Shape`', en: 'At the declaration of `Shape`' } },
            { id: 'c', text: { ru: 'Только в рантайме', en: 'Only at runtime' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В `default` теперь попадает `{ kind: "triangle" }`, а параметр `assertNever` принимает только `never`. Ошибка компиляции указывает на функцию, которую нужно дополнить.',
            en: '`{ kind: "triangle" }` now reaches `default`, and `assertNever` accepts only `never`. The compile error points at the function to update.',
          },
          difficulty: 2,
        },
        {
          id: 'assert-never-runtime',
          kind: 'single',
          prompt: {
            ru: 'Зачем `assertNever` бросает исключение, если компилятор уже проверил полноту?',
            en: 'Why does `assertNever` throw if the compiler has already checked exhaustiveness?',
          },
          options: [
            { id: 'a', text: { ru: 'Данные извне (API, localStorage) могут не соответствовать типу', en: 'External data (API, localStorage) may not match the type' } },
            { id: 'b', text: { ru: 'Без `throw` функция не скомпилируется', en: 'Without `throw` the function does not compile' } },
            { id: 'c', text: { ru: 'Так требует `switch`', en: '`switch` requires it' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Типы стираются, и в рантайме может прийти метка, которой нет в объединении. Исключение даёт понятную ошибку вместо `undefined`. Функция с результатом `never` компилируется и с бесконечным циклом, так что `throw` не обязателен формально.',
            en: 'Types are erased, and a tag missing from the union may arrive at runtime. The exception gives a clear error instead of `undefined`. A `never`-returning function also compiles with an infinite loop, so `throw` is not formally required.',
          },
          difficulty: 2,
        },
        {
          id: 'destructure-narrow',
          kind: 'single',
          prompt: {
            ru: 'Работает ли сужение здесь (TypeScript 4.6+)?\n\n```ts\nfunction f(action: { type: "add"; n: number } | { type: "reset" }) {\n  const { type } = action;\n  if (type === "add") return action.n;\n}\n```',
            en: 'Does narrowing work here (TypeScript 4.6+)?\n\n```ts\nfunction f(action: { type: "add"; n: number } | { type: "reset" }) {\n  const { type } = action;\n  if (type === "add") return action.n;\n}\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Да: проверка деструктурированной метки сужает исходный объект', en: 'Yes: checking a destructured tag narrows the original object' } },
            { id: 'b', text: { ru: 'Нет: сужение работает только через `action.type`', en: 'No: narrowing works only through `action.type`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'С TypeScript 4.6 компилятор связывает `const`-переменную, полученную деструктуризацией, с исходным объединением. Если бы `type` был `let` или параметр переприсваивался, связь бы потерялась.',
            en: 'Since TypeScript 4.6 the compiler links a destructured `const` to the original union. If `type` were `let` or the parameter were reassigned, the link would be lost.',
          },
          difficulty: 3,
        },
      ],
      tasks: [
        {
          id: 'exhaustive-area',
          title: { ru: 'Полный switch с assertNever', en: 'An exhaustive switch with assertNever' },
          description: {
            ru: 'Тип `Shape = { kind: "circle"; radius: number } | { kind: "square"; side: number } | { kind: "rect"; width: number; height: number }`.\n\nНапишите `assertNever(value: never): never`, которая бросает `Error` с сообщением `Unexpected value: <JSON значения>`, и `area(shape: Shape): number` со `switch` по `kind` и `default: return assertNever(shape)`. Площадь круга — `Math.PI * r ** 2`.',
            en: 'The type is `Shape = { kind: "circle"; radius: number } | { kind: "square"; side: number } | { kind: "rect"; width: number; height: number }`.\n\nWrite `assertNever(value: never): never` that throws an `Error` with the message `Unexpected value: <JSON of the value>`, and `area(shape: Shape): number` with a `switch` on `kind` and `default: return assertNever(shape)`. A circle’s area is `Math.PI * r ** 2`.',
          },
          difficulty: 1,
          language: 'typescript',
          starter: `type Shape =
  | { kind: 'circle'; radius: number }
  | { kind: 'square'; side: number }
  | { kind: 'rect'; width: number; height: number };

function area(shape: Shape): number {
  if (shape.kind === 'circle') return Math.PI * shape.radius ** 2;
  return 0;
}
`,
          solution: `type Shape =
  | { kind: 'circle'; radius: number }
  | { kind: 'square'; side: number }
  | { kind: 'rect'; width: number; height: number };

function assertNever(value: never): never {
  throw new Error(\`Unexpected value: \${JSON.stringify(value)}\`);
}

function area(shape: Shape): number {
  switch (shape.kind) {
    case 'circle':
      return Math.PI * shape.radius ** 2;
    case 'square':
      return shape.side ** 2;
    case 'rect':
      return shape.width * shape.height;
    default:
      return assertNever(shape);
  }
}
`,
          tests: `
test('computes every shape', () => {
  expect(area({ kind: 'circle', radius: 1 })).toBeCloseTo(Math.PI);
  expect(area({ kind: 'square', side: 3 })).toBe(9);
  expect(area({ kind: 'rect', width: 2, height: 5 })).toBe(10);
});

test('throws on an unknown shape from untyped data', () => {
  expect(() => area({ kind: 'triangle', base: 1 })).toThrow('Unexpected value: {"kind":"triangle","base":1}');
});

test('assertNever throws by itself', () => {
  expect(() => assertNever('x')).toThrow('Unexpected value: "x"');
});

test('uses never for the exhaustiveness check', () => {
  expect(source).toMatch(/value\\s*:\\s*never\\s*\\)\\s*:\\s*never/);
  expect(source).toMatch(/assertNever\\(\\s*shape\\s*\\)/);
});
`,
          hints: [
            {
              ru: 'В `default` у `shape` тип `never`, поэтому его можно передать в `assertNever`.',
              en: 'In `default`, `shape` has type `never`, so it can be passed to `assertNever`.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'guard-vs-tag',
      kind: 'single',
      prompt: {
        ru: 'Есть объединение `{ type: "a"; x: number } | { type: "b"; y: string }`. Что лучше для различения вариантов?',
        en: 'Given the union `{ type: "a"; x: number } | { type: "b"; y: string }`, what is the best way to tell members apart?',
      },
      options: [
        { id: 'a', text: { ru: 'Сравнение `value.type === "a"`', en: 'Comparing `value.type === "a"`' } },
        { id: 'b', text: { ru: 'Пользовательский предикат с `"x" in value`', en: 'A user-defined predicate with `"x" in value`' } },
        { id: 'c', text: { ru: 'Утверждение `value as { type: "a"; x: number }`', en: 'The assertion `value as { type: "a"; x: number }`' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Когда есть метка, её проверка сужает тип без кода, который компилятор не проверяет. Предикат с `in` тоже работает, но его тело — обещание автора. `as` ничего не проверяет вовсе.',
        en: 'When there is a tag, checking it narrows without code the compiler cannot verify. A predicate with `in` works too, but its body is the author’s promise. `as` checks nothing at all.',
      },
      difficulty: 1,
    },
    {
      id: 'unsound-tools',
      kind: 'multiple',
      prompt: {
        ru: 'Какие из этих средств компилятор принимает на веру, не проверяя рантайм-логику?',
        en: 'Which of these does the compiler take on trust without checking the runtime logic?',
      },
      options: [
        { id: 'a', text: { ru: 'Тело функции с результатом `x is T`', en: 'The body of a function returning `x is T`' } },
        { id: 'b', text: { ru: 'Тело функции с результатом `asserts x is T`', en: 'The body of a function returning `asserts x is T`' } },
        { id: 'c', text: { ru: 'Проверка `typeof x === "string"` в условии', en: 'A `typeof x === "string"` check in a condition' } },
        { id: 'd', text: { ru: 'Сравнение метки в `switch`', en: 'A tag comparison in a `switch`' } },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: 'Предикаты и assertion-функции — пользовательские утверждения: компилятор не сверяет тело с объявленным типом. `typeof` и сравнение метки он понимает сам и сужает корректно.',
        en: 'Predicates and assertion functions are user assertions: the compiler does not check the body against the declared type. It understands `typeof` and tag comparisons itself and narrows soundly.',
      },
      difficulty: 2,
    },
    {
      id: 'never-assign',
      kind: 'single',
      prompt: {
        ru: 'Почему `const _exhaustive: never = value` в `default` ловит пропущенный вариант?',
        en: 'Why does `const _exhaustive: never = value` in `default` catch a missing member?',
      },
      options: [
        { id: 'a', text: { ru: 'Типу `never` нельзя присвоить ничего, кроме `never`', en: 'Nothing except `never` is assignable to `never`' } },
        { id: 'b', text: { ru: '`never` присваивается любому типу', en: '`never` is assignable to any type' } },
        { id: 'c', text: { ru: 'Переменные с префиксом `_` проверяются строже', en: 'Variables prefixed with `_` are checked more strictly' } },
      ],
      correct: ['a'],
      explanation: {
        ru: '`never` — нижний тип: он присваивается всему, но ему не присваивается ничего. Оставшийся вариант не присвоится, и появится ошибка. Вариант b верен сам по себе, но объясняет обратное направление.',
        en: '`never` is the bottom type: it is assignable to everything, but nothing is assignable to it. A remaining member fails the assignment and produces an error. Option b is true but describes the opposite direction.',
      },
      difficulty: 2,
    },
    {
      id: 'filter-guard-union',
      kind: 'single',
      prompt: {
        ru: 'Какой тип у `done`?\n\n```ts\ntype Task = { status: "todo" } | { status: "done"; at: Date };\ndeclare const tasks: Task[];\nconst done = tasks.filter((t) => t.status === "done");\n```',
        en: 'What is the type of `done`?\n\n```ts\ntype Task = { status: "todo" } | { status: "done"; at: Date };\ndeclare const tasks: Task[];\nconst done = tasks.filter((t) => t.status === "done");\n```',
      },
      options: [
        { id: 'a', text: '`{ status: "done"; at: Date }[]` (TypeScript 5.5+)' },
        { id: 'b', text: '`Task[]` (TypeScript 5.5+)' },
        { id: 'c', text: '`never[]`' },
      ],
      correct: ['a'],
      explanation: {
        ru: 'С TypeScript 5.5 стрелка `t => t.status === "done"` получает выведенный предикат `t is { status: "done"; at: Date }`, и `filter` выбирает перегрузку с предикатом. До 5.5 результатом был бы `Task[]`.',
        en: 'Since TypeScript 5.5 the arrow `t => t.status === "done"` gets the inferred predicate `t is { status: "done"; at: Date }`, and `filter` picks its predicate overload. Before 5.5 the result was `Task[]`.',
      },
      difficulty: 3,
    },
  ],
  tasks: [
    {
      id: 'todo-reducer',
      title: { ru: 'Редьюсер на размеченном объединении', en: 'A reducer over a discriminated union' },
      description: {
        ru: 'Типы:\n\n```ts\ntype Todo = { id: number; text: string; done: boolean };\ntype Action =\n  | { type: "add"; id: number; text: string }\n  | { type: "toggle"; id: number }\n  | { type: "remove"; id: number };\n```\n\nНапишите `todosReducer(state: Todo[], action: Action): Todo[]`. Состояние не мутируется: каждый раз возвращается новый массив, изменённая задача — новый объект. Действие с неизвестным `type` (пришедшее из нетипизированного кода) возвращает исходный `state` без изменений.',
        en: 'Types:\n\n```ts\ntype Todo = { id: number; text: string; done: boolean };\ntype Action =\n  | { type: "add"; id: number; text: string }\n  | { type: "toggle"; id: number }\n  | { type: "remove"; id: number };\n```\n\nWrite `todosReducer(state: Todo[], action: Action): Todo[]`. The state is not mutated: a new array is returned each time and a changed todo is a new object. An action with an unknown `type` (coming from untyped code) returns the original `state` unchanged.',
      },
      difficulty: 2,
      language: 'typescript',
      starter: `type Todo = { id: number; text: string; done: boolean };
type Action =
  | { type: 'add'; id: number; text: string }
  | { type: 'toggle'; id: number }
  | { type: 'remove'; id: number };

function todosReducer(state: Todo[], action: Action): Todo[] {
  if (action.type === 'add') {
    state.push({ id: action.id, text: action.text, done: false });
  }
  return state;
}
`,
      solution: `type Todo = { id: number; text: string; done: boolean };
type Action =
  | { type: 'add'; id: number; text: string }
  | { type: 'toggle'; id: number }
  | { type: 'remove'; id: number };

function todosReducer(state: Todo[], action: Action): Todo[] {
  switch (action.type) {
    case 'add':
      return [...state, { id: action.id, text: action.text, done: false }];
    case 'toggle':
      return state.map((todo) => (todo.id === action.id ? { ...todo, done: !todo.done } : todo));
    case 'remove':
      return state.filter((todo) => todo.id !== action.id);
    default:
      return state;
  }
}
`,
      tests: `
test('add appends without mutating', () => {
  const state = [];
  const next = todosReducer(state, { type: 'add', id: 1, text: 'write' });
  expect(next).toEqual([{ id: 1, text: 'write', done: false }]);
  expect(state).toEqual([]);
});

test('toggle flips one todo and copies it', () => {
  const state = [{ id: 1, text: 'a', done: false }, { id: 2, text: 'b', done: false }];
  const next = todosReducer(state, { type: 'toggle', id: 2 });
  expect(next[1].done).toBe(true);
  expect(state[1].done).toBe(false);
  expect(next[0]).toBe(state[0]);
});

test('remove drops the todo', () => {
  const state = [{ id: 1, text: 'a', done: false }, { id: 2, text: 'b', done: true }];
  expect(todosReducer(state, { type: 'remove', id: 1 })).toEqual([{ id: 2, text: 'b', done: true }]);
});

test('unknown action returns the same state', () => {
  const state = [{ id: 1, text: 'a', done: false }];
  expect(todosReducer(state, { type: 'unknown' })).toBe(state);
});
`,
      hints: [
        {
          ru: '`switch (action.type)` сужает `action`: в ветке `add` доступен `text`, в остальных — только `id`.',
          en: '`switch (action.type)` narrows `action`: the `add` branch has `text`, the others only `id`.',
        },
      ],
    },
  ],
};
