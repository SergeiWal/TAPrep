import type { SectionDef } from '../../../types';

const H = 'https://www.typescriptlang.org/docs/handbook';

export const utilityTypes: SectionDef = {
  id: 'utility-types',
  title: { ru: 'Utility types и их реализация', en: 'Utility types and how they work' },
  summary: {
    ru: 'Встроенные utility types: что делает каждый, как он реализован в lib.es5.d.ts и где у него подвохи.',
    en: 'The built-in utility types: what each does, how it is implemented in lib.es5.d.ts and where its pitfalls are.',
  },
  articles: [
    {
      id: 'object-utility-types',
      title: { ru: 'Partial, Required, Readonly, Pick, Omit, Record', en: 'Partial, Required, Readonly, Pick, Omit, Record' },
      summary: {
        ru: 'Utility types для объектов, их определения через mapped types и разница между Pick и Omit.',
        en: 'Object utility types, their definitions as mapped types and the difference between Pick and Omit.',
      },
      sources: [{ title: 'TypeScript Handbook — Utility Types', url: `${H}/utility-types.html` }],
      quiz: [
        {
          id: 'omit-typo',
          kind: 'single',
          prompt: {
            ru: 'Что выдаст компилятор для `type A = Omit<User, "nmae">`, если в `User` есть `name`, но нет `nmae`?',
            en: 'What does the compiler do with `type A = Omit<User, "nmae">` when `User` has `name` but no `nmae`?',
          },
          options: [
            { id: 'a', text: { ru: 'Ничего: `A` совпадёт с `User`', en: 'Nothing: `A` equals `User`' } },
            { id: 'b', text: { ru: 'Ошибку: ключа нет в `keyof User`', en: 'An error: the key is not in `keyof User`' } },
            { id: 'c', text: { ru: 'Удалит `name` как ближайшее совпадение', en: 'Removes `name` as the closest match' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'У `Omit` ограничение `K extends keyof any`, то есть любой ключ. Ошибку дал бы `Pick` или самописный `StrictOmit<T, K extends keyof T>`.',
            en: '`Omit` is constrained by `K extends keyof any`, i.e. any key. `Pick` or a hand-written `StrictOmit<T, K extends keyof T>` would report an error.',
          },
          difficulty: 2,
        },
        {
          id: 'omit-union',
          kind: 'single',
          prompt: {
            ru: 'Чему равен `Omit<A | B, "id">` для `A = { id: string; kind: "a"; x: number }` и `B = { id: string; kind: "b"; y: string }`?',
            en: 'What is `Omit<A | B, "id">` for `A = { id: string; kind: "a"; x: number }` and `B = { id: string; kind: "b"; y: string }`?',
          },
          options: [
            { id: 'a', text: '`{ kind: "a" | "b" }`' },
            { id: 'b', text: '`{ kind: "a"; x: number } | { kind: "b"; y: string }`' },
            { id: 'c', text: '`never`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`Omit` не дистрибутивен: он берёт `keyof (A | B)` — только общие ключи `id | kind` — и строит один объект. Вариант b даёт `T extends unknown ? Omit<T, K> : never`.',
            en: '`Omit` is not distributive: it takes `keyof (A | B)` — only the shared keys `id | kind` — and builds one object. Option b comes from `T extends unknown ? Omit<T, K> : never`.',
          },
          difficulty: 3,
        },
        {
          id: 'readonly-shallow',
          kind: 'single',
          prompt: {
            ru: 'Какая строка — ошибка?\n\n```ts\nconst s: Readonly<{ user: { name: string } }> = { user: { name: "a" } };\ns.user = { name: "b" };   // 1\ns.user.name = "b";        // 2\n```',
            en: 'Which line is an error?\n\n```ts\nconst s: Readonly<{ user: { name: string } }> = { user: { name: "a" } };\ns.user = { name: "b" };   // 1\ns.user.name = "b";        // 2\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Только 1', en: 'Only 1' } },
            { id: 'b', text: { ru: 'Только 2', en: 'Only 2' } },
            { id: 'c', text: { ru: 'Обе', en: 'Both' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`Readonly` действует только на первый уровень: `user` нельзя переприсвоить, но вложенный объект остаётся изменяемым. Для вложенных уровней нужен `DeepReadonly`.',
            en: '`Readonly` applies to the first level only: `user` cannot be reassigned, but the nested object stays mutable. Nested levels need `DeepReadonly`.',
          },
          difficulty: 1,
        },
        {
          id: 'record-exhaustive',
          kind: 'single',
          prompt: {
            ru: 'Зачем писать `const labels: Record<Status, string> = {...}`, где `Status = "idle" | "done"`?',
            en: 'Why write `const labels: Record<Status, string> = {...}` where `Status = "idle" | "done"`?',
          },
          options: [
            { id: 'a', text: { ru: 'Компилятор потребует ключи для всех вариантов `Status`', en: 'The compiler requires keys for every member of `Status`' } },
            { id: 'b', text: { ru: 'Объект будет заморожен', en: 'The object will be frozen' } },
            { id: 'c', text: { ru: 'Ключи станут необязательными', en: 'The keys become optional' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`Record<K, V>` с объединением литералов — mapped type по каждому члену, все свойства обязательны. Добавили статус в объединение — компилятор укажет на таблицу без перевода.',
            en: '`Record<K, V>` with a literal union is a mapped type over every member, and all properties are required. Add a status to the union and the compiler points at the table missing a label.',
          },
          difficulty: 1,
        },
        {
          id: 'implementations',
          kind: 'multiple',
          prompt: { ru: 'Какие определения верны?', en: 'Which definitions are correct?' },
          options: [
            { id: 'a', text: '`type Partial<T> = { [P in keyof T]?: T[P] }`' },
            { id: 'b', text: '`type Pick<T, K extends keyof T> = { [P in K]: T[P] }`' },
            { id: 'c', text: '`type Omit<T, K extends keyof any> = Pick<T, Exclude<keyof T, K>>`' },
            { id: 'd', text: '`type Required<T> = { [P in keyof T]+?: T[P] }`' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Определения a, b, c совпадают с `lib.es5.d.ts`. В d знак `+?` добавляет необязательность, а `Required` её снимает через `-?`.',
            en: 'Definitions a, b and c match `lib.es5.d.ts`. In d `+?` adds optionality, while `Required` removes it with `-?`.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'omit-runtime',
          title: { ru: 'omit с типом Omit', en: 'omit typed with Omit' },
          description: {
            ru: 'Напишите `omit<T extends object, K extends keyof T>(obj: T, keys: readonly K[]): Omit<T, K>`. Результат — новый объект со всеми собственными свойствами `obj`, кроме перечисленных. Исходный объект не меняется. Ограничение `K extends keyof T` должно запрещать опечатки в ключах.',
            en: 'Write `omit<T extends object, K extends keyof T>(obj: T, keys: readonly K[]): Omit<T, K>`. The result is a new object with every own property of `obj` except the listed ones. The input object is not changed. The `K extends keyof T` constraint must reject misspelled keys.',
          },
          difficulty: 1,
          language: 'typescript',
          starter: `function omit(obj: any, keys: string[]): any {
  for (const key of keys) delete obj[key];
  return obj;
}
`,
          solution: `function omit<T extends object, K extends keyof T>(obj: T, keys: readonly K[]): Omit<T, K> {
  const result = { ...obj };
  for (const key of keys) delete result[key];
  return result;
}
`,
          tests: `
const user = { id: 1, name: 'Ann', password: 'secret' };

test('drops the listed keys', () => {
  expect(omit(user, ['password'])).toStrictEqual({ id: 1, name: 'Ann' });
  expect(omit(user, ['id', 'password'])).toStrictEqual({ name: 'Ann' });
});

test('does not mutate the input', () => {
  omit(user, ['password']);
  expect(user.password).toBe('secret');
});

test('returns a copy even with no keys', () => {
  const copy = omit(user, []);
  expect(copy).toEqual(user);
  expect(copy).not.toBe(user);
});

test('uses a strict key constraint and Omit', () => {
  expect(source).toMatch(/K\\s+extends\\s+keyof\\s+T/);
  expect(source).toMatch(/:\\s*Omit<\\s*T\\s*,\\s*K\\s*>/);
});
`,
          hints: [
            {
              ru: 'Скопируйте объект через spread и удаляйте ключи из копии.',
              en: 'Copy the object with spread and delete the keys from the copy.',
            },
          ],
        },
      ],
    },
    {
      id: 'union-utility-types',
      title: { ru: 'Exclude, Extract, NonNullable', en: 'Exclude, Extract, NonNullable' },
      summary: {
        ru: 'Фильтрация объединений дистрибутивными условными типами.',
        en: 'Filtering unions with distributive conditional types.',
      },
      sources: [
        { title: 'TypeScript Handbook — Utility Types: Exclude', url: `${H}/utility-types.html#excludeuniontype-excludedmembers` },
        { title: 'TypeScript Handbook — Utility Types: NonNullable', url: `${H}/utility-types.html#nonnullabletype` },
      ],
      quiz: [
        {
          id: 'extract-tag',
          kind: 'single',
          prompt: {
            ru: 'Чему равен `R`?\n\n```ts\ntype Action = { type: "add"; text: string } | { type: "remove"; id: number } | { type: "clear" };\ntype R = Extract<Action, { type: "remove" }>;\n```',
            en: 'What is `R`?\n\n```ts\ntype Action = { type: "add"; text: string } | { type: "remove"; id: number } | { type: "clear" };\ntype R = Extract<Action, { type: "remove" }>;\n```',
          },
          options: [
            { id: 'a', text: '`{ type: "remove"; id: number }`' },
            { id: 'b', text: '`{ type: "remove" }`' },
            { id: 'c', text: '`never`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`Extract` оставляет члены объединения, присваиваемые шаблону. Вариант `remove` присваивается `{ type: "remove" }` — лишнее `id` не мешает, — и возвращается целиком.',
            en: '`Extract` keeps the union members assignable to the pattern. The `remove` member is assignable to `{ type: "remove" }` — the extra `id` does not matter — and is returned whole.',
          },
          difficulty: 1,
        },
        {
          id: 'exclude-vs-omit',
          kind: 'single',
          prompt: {
            ru: 'Что получится из `Exclude<{ id: number; password: string }, "password">`?',
            en: 'What does `Exclude<{ id: number; password: string }, "password">` give?',
          },
          options: [
            { id: 'a', text: '`{ id: number; password: string }`' },
            { id: 'b', text: '`{ id: number }`' },
            { id: 'c', text: '`never`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`Exclude` фильтрует члены объединения. Объект не присваивается строке `"password"`, поэтому остаётся как есть. Чтобы убрать свойство, нужен `Omit`.',
            en: '`Exclude` filters union members. The object is not assignable to the string `"password"`, so it stays as is. Removing a property needs `Omit`.',
          },
          difficulty: 2,
        },
        {
          id: 'nonnullable-def',
          kind: 'single',
          prompt: {
            ru: 'Почему `T & {}` убирает `null` и `undefined` из `T`?',
            en: 'Why does `T & {}` remove `null` and `undefined` from `T`?',
          },
          options: [
            { id: 'a', text: { ru: '`{}` принимает любое значение, кроме `null` и `undefined`, а пересечение с ними даёт `never`', en: '`{}` accepts any value except `null` and `undefined`, and intersecting them with it gives `never`' } },
            { id: 'b', text: { ru: '`{}` — это пустой объект, поэтому остаются только объекты', en: '`{}` is an empty object, so only objects remain' } },
            { id: 'c', text: { ru: 'Это особый случай, прописанный в компиляторе для `NonNullable`', en: 'It is a special case hard-coded in the compiler for `NonNullable`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Тип `{}` означает «любое значение, у которого можно читать свойства»: ему присваиваются и строки, и числа. `string & {}` упрощается до `string`, а `null & {}` — до `never`, и он исчезает из объединения.',
            en: 'The type `{}` means "any value whose properties can be read": strings and numbers are assignable to it. `string & {}` simplifies to `string`, while `null & {}` becomes `never` and vanishes from the union.',
          },
          difficulty: 3,
        },
        {
          id: 'template-extract',
          kind: 'multiple',
          prompt: {
            ru: 'Для `type E = "click" | "keydown" | "keyup" | "focus"` какие равенства верны?',
            en: 'For `type E = "click" | "keydown" | "keyup" | "focus"`, which equalities hold?',
          },
          options: [
            { id: 'a', text: '`` Extract<E, `key${string}`> = "keydown" | "keyup" ``' },
            { id: 'b', text: '`Exclude<E, "click" | "focus"> = "keydown" | "keyup"`' },
            { id: 'c', text: '`Exclude<E, string> = E`' },
            { id: 'd', text: '`Extract<E, "scroll"> = never`' },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Шаблонная строка тоже работает как фильтр. `Exclude<E, string>` даёт `never`, потому что все члены — строки. `Extract` без совпадений даёт `never`.',
            en: 'A template string works as a filter too. `Exclude<E, string>` gives `never`, because every member is a string. `Extract` with no matches gives `never`.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'compact',
          title: { ru: 'compact с NonNullable', en: 'compact with NonNullable' },
          description: {
            ru: 'Напишите `compact<T>(items: readonly T[]): NonNullable<T>[]` — новый массив без `null` и `undefined`. Значения `0`, `""`, `false` и `NaN` остаются. Фильтр должен быть type predicate `(item): item is NonNullable<T>`.',
            en: 'Write `compact<T>(items: readonly T[]): NonNullable<T>[]` — a new array without `null` and `undefined`. The values `0`, `""`, `false` and `NaN` stay. The filter must be a type predicate `(item): item is NonNullable<T>`.',
          },
          difficulty: 1,
          language: 'typescript',
          starter: `function compact<T>(items: readonly T[]): T[] {
  return items.filter(Boolean);
}
`,
          solution: `function compact<T>(items: readonly T[]): NonNullable<T>[] {
  return items.filter((item): item is NonNullable<T> => item !== null && item !== undefined);
}
`,
          tests: `
test('drops null and undefined', () => {
  expect(compact([1, null, 2, undefined, 3])).toEqual([1, 2, 3]);
});

test('keeps falsy values that are defined', () => {
  const result = compact([0, '', false, null, NaN]);
  expect(result).toHaveLength(4);
  expect(result[0]).toBe(0);
  expect(result[1]).toBe('');
  expect(result[2]).toBe(false);
  expect(result[3]).toBeNaN();
});

test('returns a new array', () => {
  const input = [1, 2];
  expect(compact(input)).not.toBe(input);
});

test('uses a NonNullable predicate', () => {
  expect(source).toMatch(/item\\s+is\\s+NonNullable<T>/);
  expect(source).toMatch(/\\)\\s*:\\s*NonNullable<T>\\[\\]/);
});
`,
          hints: [
            {
              ru: '`filter(Boolean)` отбрасывает и `0`, и `""`. Сравните с `null` и `undefined` явно.',
              en: '`filter(Boolean)` drops `0` and `""` too. Compare with `null` and `undefined` explicitly.',
            },
          ],
        },
      ],
    },
    {
      id: 'function-utility-types',
      title: { ru: 'ReturnType, Parameters, Awaited и другие', en: 'ReturnType, Parameters, Awaited and others' },
      summary: {
        ru: 'Utility types для функций, классов и промисов: Parameters, ReturnType, ConstructorParameters, InstanceType, Awaited, ThisParameterType, NoInfer.',
        en: 'Utility types for functions, classes and promises: Parameters, ReturnType, ConstructorParameters, InstanceType, Awaited, ThisParameterType, NoInfer.',
      },
      sources: [
        { title: 'TypeScript Handbook — Utility Types: ReturnType', url: `${H}/utility-types.html#returntypetype` },
        { title: 'TypeScript Handbook — Utility Types: Awaited', url: `${H}/utility-types.html#awaitedtype` },
      ],
      quiz: [
        {
          id: 'typeof-needed',
          kind: 'single',
          prompt: {
            ru: 'Почему `ReturnType<createUser>` не компилируется, если `createUser` — функция?',
            en: 'Why does `ReturnType<createUser>` not compile when `createUser` is a function?',
          },
          options: [
            { id: 'a', text: { ru: '`createUser` — значение, а `ReturnType` ждёт тип; нужен `typeof createUser`', en: '`createUser` is a value and `ReturnType` expects a type; use `typeof createUser`' } },
            { id: 'b', text: { ru: '`ReturnType` работает только с асинхронными функциями', en: '`ReturnType` works only with async functions' } },
            { id: 'c', text: { ru: 'Функцию нужно сначала вызвать', en: 'The function must be called first' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Аргументы дженериков — типы. `typeof` в позиции типа переводит значение в его тип.',
            en: 'Generic arguments are types. A type-position `typeof` turns the value into its type.',
          },
          difficulty: 1,
        },
        {
          id: 'awaited-async',
          kind: 'single',
          prompt: {
            ru: 'Как получить `{ name: string }` из `async function load() { return { name: "a" }; }`?',
            en: 'How do you get `{ name: string }` from `async function load() { return { name: "a" }; }`?',
          },
          options: [
            { id: 'a', text: '`Awaited<ReturnType<typeof load>>`' },
            { id: 'b', text: '`ReturnType<typeof load>`' },
            { id: 'c', text: '`ReturnType<Awaited<typeof load>>`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`ReturnType` даёт `Promise<{ name: string }>`, а `Awaited` разворачивает промис. В варианте c `Awaited` применяется к функции, которая не промис, и ничего не меняет.',
            en: '`ReturnType` gives `Promise<{ name: string }>`, and `Awaited` unwraps the promise. In option c `Awaited` is applied to the function, which is not a promise, and changes nothing.',
          },
          difficulty: 1,
        },
        {
          id: 'awaited-nested',
          kind: 'single',
          prompt: {
            ru: 'Чем `Awaited<Promise<Promise<number>>>` отличается от `Unwrap<Promise<Promise<number>>>`, где `type Unwrap<T> = T extends Promise<infer V> ? V : T`?',
            en: 'How does `Awaited<Promise<Promise<number>>>` differ from `Unwrap<Promise<Promise<number>>>` with `type Unwrap<T> = T extends Promise<infer V> ? V : T`?',
          },
          options: [
            { id: 'a', text: { ru: '`Awaited` даёт `number`, `Unwrap` — `Promise<number>`', en: '`Awaited` gives `number`, `Unwrap` gives `Promise<number>`' } },
            { id: 'b', text: { ru: 'Оба дают `number`', en: 'Both give `number`' } },
            { id: 'c', text: { ru: 'Оба дают `Promise<number>`', en: 'Both give `Promise<number>`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`Awaited` рекурсивен и повторяет поведение `await`, который разворачивает вложенные промисы и thenable. Самописный тип снимает только один уровень.',
            en: '`Awaited` is recursive and mirrors `await`, which unwraps nested promises and thenables. The hand-written type removes one level only.',
          },
          difficulty: 2,
        },
        {
          id: 'generic-return',
          kind: 'single',
          prompt: {
            ru: 'Чему равен `ReturnType<typeof identity>` для `function identity<T>(x: T): T`?',
            en: 'What is `ReturnType<typeof identity>` for `function identity<T>(x: T): T`?',
          },
          options: [
            { id: 'a', text: '`unknown`' },
            { id: 'b', text: '`T`' },
            { id: 'c', text: '`any`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'При сопоставлении с `infer` параметры типа обобщённой функции заменяются их ограничениями; у `T` ограничения нет, поэтому получается `unknown`. Имя `T` вне функции не существует.',
            en: 'When matching with `infer`, a generic function’s type parameters are replaced by their constraints; `T` has none, so the result is `unknown`. The name `T` does not exist outside the function.',
          },
          difficulty: 3,
        },
        {
          id: 'class-utils',
          kind: 'multiple',
          prompt: {
            ru: 'Что верно для `class Client { constructor(url: string, timeout?: number) {} }`?',
            en: 'What is true for `class Client { constructor(url: string, timeout?: number) {} }`?',
          },
          options: [
            { id: 'a', text: '`ConstructorParameters<typeof Client>` = `[url: string, timeout?: number]`' },
            { id: 'b', text: '`InstanceType<typeof Client>` = `Client`' },
            { id: 'c', text: '`Parameters<typeof Client>` = `[url: string, timeout?: number]`' },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Для конструкторов есть отдельные `ConstructorParameters` и `InstanceType`. `Parameters` ждёт сигнатуру вызова, а у класса есть только сигнатура `new`, поэтому вариант c не компилируется.',
            en: 'Constructors have their own `ConstructorParameters` and `InstanceType`. `Parameters` expects a call signature, and a class has only a `new` signature, so option c does not compile.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'once',
          title: { ru: 'once с Parameters и ReturnType', en: 'once with Parameters and ReturnType' },
          description: {
            ru: 'Напишите `once<F extends (...args: any[]) => any>(fn: F): (...args: Parameters<F>) => ReturnType<F>`. Обёртка вызывает `fn` только при первом вызове, передаёт ему аргументы и запоминает результат; последующие вызовы возвращают сохранённый результат, не вызывая `fn`. Если первый вызов бросил исключение, следующий вызов пробует снова.',
            en: 'Write `once<F extends (...args: any[]) => any>(fn: F): (...args: Parameters<F>) => ReturnType<F>`. The wrapper calls `fn` only on the first call, passes the arguments and remembers the result; later calls return the stored result without calling `fn`. If the first call throws, the next call tries again.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `function once(fn: (...args: any[]) => any) {
  return (...args: any[]) => fn(...args);
}
`,
          solution: `function once<F extends (...args: any[]) => any>(fn: F): (...args: Parameters<F>) => ReturnType<F> {
  let called = false;
  let result: ReturnType<F>;
  return (...args: Parameters<F>): ReturnType<F> => {
    if (!called) {
      result = fn(...args);
      called = true;
    }
    return result;
  };
}
`,
          tests: `
test('calls the function once and caches the result', () => {
  const init = fn((a, b) => a + b);
  const initOnce = once(init);
  expect(initOnce(1, 2)).toBe(3);
  expect(initOnce(5, 5)).toBe(3);
  expect(init).toHaveBeenCalledTimes(1);
  expect(init).toHaveBeenCalledWith(1, 2);
});

test('caches undefined results too', () => {
  const effect = fn(() => undefined);
  const run = once(effect);
  run();
  run();
  expect(effect).toHaveBeenCalledTimes(1);
});

test('retries after a throw', () => {
  let attempts = 0;
  const flaky = once(() => {
    attempts += 1;
    if (attempts === 1) throw new Error('fail');
    return 'ok';
  });
  expect(() => flaky()).toThrow('fail');
  expect(flaky()).toBe('ok');
  expect(flaky()).toBe('ok');
  expect(attempts).toBe(2);
});

test('preserves the signature with Parameters and ReturnType', () => {
  expect(source).toMatch(/Parameters<F>/);
  expect(source).toMatch(/ReturnType<F>/);
});
`,
          hints: [
            {
              ru: 'Храните флаг `called` отдельно от результата: результат может быть `undefined`. Ставьте флаг только после успешного вызова.',
              en: 'Keep a `called` flag separate from the result: the result may be `undefined`. Set the flag only after a successful call.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'strict-omit',
      kind: 'single',
      prompt: {
        ru: 'Как сделать вариант `Omit`, который отвергает опечатки в ключах?',
        en: 'How do you make a variant of `Omit` that rejects misspelled keys?',
      },
      options: [
        { id: 'a', text: '`type StrictOmit<T, K extends keyof T> = Omit<T, K>`' },
        { id: 'b', text: '`type StrictOmit<T, K> = Exclude<T, K>`' },
        { id: 'c', text: '`type StrictOmit<T, K extends string> = Pick<T, K>`' },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Достаточно ужесточить ограничение до `keyof T`, тело можно оставить встроенным. `Exclude` работает с объединениями, а не со свойствами; `Pick` оставляет ключи вместо удаления.',
        en: 'Tightening the constraint to `keyof T` is enough; the body can reuse the built-in. `Exclude` works on unions, not properties; `Pick` keeps keys instead of removing them.',
      },
      difficulty: 2,
    },
    {
      id: 'which-built-on',
      kind: 'multiple',
      prompt: {
        ru: 'Какие utility types построены на дистрибутивных условных типах?',
        en: 'Which utility types are built on distributive conditional types?',
      },
      options: [
        { id: 'a', text: '`Exclude`' },
        { id: 'b', text: '`Extract`' },
        { id: 'c', text: '`Partial`' },
        { id: 'd', text: '`Record`' },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: '`Exclude` и `Extract` — условные типы над голым параметром. `Partial` и `Record` — mapped types без условий.',
        en: '`Exclude` and `Extract` are conditional types over a naked parameter. `Partial` and `Record` are mapped types with no conditions.',
      },
      difficulty: 1,
    },
    {
      id: 'create-dto',
      kind: 'single',
      prompt: {
        ru: 'Нужен тип данных для создания пользователя: всё из `User`, кроме `id` и `createdAt`, причём `avatar` необязателен. Какое выражение верно?',
        en: 'You need a type for creating a user: everything from `User` except `id` and `createdAt`, with `avatar` optional. Which expression is correct?',
      },
      options: [
        { id: 'a', text: '`Omit<User, "id" | "createdAt" | "avatar"> & Partial<Pick<User, "avatar">>`' },
        { id: 'b', text: '`Partial<Omit<User, "id" | "createdAt">>`' },
        { id: 'c', text: '`Exclude<User, "id" | "createdAt">`' },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Сначала убираем лишние поля и `avatar`, затем добавляем `avatar` обратно необязательным. Вариант b делает необязательными все поля, а c ничего не удаляет: `Exclude` работает с объединениями.',
        en: 'First remove the extra fields and `avatar`, then add `avatar` back as optional. Option b makes every field optional, and c removes nothing: `Exclude` works on unions.',
      },
      difficulty: 2,
    },
    {
      id: 'wrapper-signature',
      kind: 'single',
      prompt: {
        ru: 'Обёртка `withRetry(fn)` над асинхронной `fn` должна вернуть функцию с теми же аргументами и `Promise` того же значения. Какой тип результата правильный?',
        en: 'A `withRetry(fn)` wrapper around an async `fn` must return a function with the same arguments and a `Promise` of the same value. Which return type is right?',
      },
      options: [
        { id: 'a', text: '`(...args: Parameters<F>) => Promise<Awaited<ReturnType<F>>>`' },
        { id: 'b', text: '`(...args: any[]) => ReturnType<F>`' },
        { id: 'c', text: '`(...args: Parameters<F>) => Promise<ReturnType<F>>`' },
      ],
      correct: ['a'],
      explanation: {
        ru: '`ReturnType<F>` для асинхронной функции уже промис, поэтому в c получится `Promise<Promise<T>>`. `Awaited` снимает промис, и результат оборачивается ровно один раз. В b теряются типы аргументов.',
        en: '`ReturnType<F>` of an async function is already a promise, so c gives `Promise<Promise<T>>`. `Awaited` removes the promise, and the result is wrapped exactly once. Option b loses the argument types.',
      },
      difficulty: 2,
    },
  ],
};
