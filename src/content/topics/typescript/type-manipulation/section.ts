import type { SectionDef } from '../../../types';

const H = 'https://www.typescriptlang.org/docs/handbook';

export const typeManipulation: SectionDef = {
  id: 'type-manipulation',
  title: { ru: 'Условные, mapped и template literal типы', en: 'Conditional, mapped and template literal types' },
  summary: {
    ru: 'Программирование на уровне типов: условные типы и их дистрибутивность, infer, mapped types с модификаторами и переименованием ключей, шаблонные строки и рекурсия.',
    en: 'Type-level programming: conditional types and distributivity, infer, mapped types with modifiers and key remapping, template literal types and recursion.',
  },
  articles: [
    {
      id: 'conditional-types',
      title: { ru: 'Условные типы и дистрибутивность', en: 'Conditional types and distributivity' },
      summary: {
        ru: 'T extends U ? X : Y, распределение по объединению и как его отключить.',
        en: 'T extends U ? X : Y, distribution over unions and how to turn it off.',
      },
      sources: [
        { title: 'TypeScript Handbook — Conditional Types', url: `${H}/2/conditional-types.html` },
        { title: 'TypeScript Handbook — Distributive Conditional Types', url: `${H}/2/conditional-types.html#distributive-conditional-types` },
      ],
      quiz: [
        {
          id: 'distributive-result',
          kind: 'single',
          prompt: {
            ru: 'Чему равен `R`?\n\n```ts\ntype Box<T> = T extends unknown ? { value: T } : never;\ntype R = Box<string | number>;\n```',
            en: 'What is `R`?\n\n```ts\ntype Box<T> = T extends unknown ? { value: T } : never;\ntype R = Box<string | number>;\n```',
          },
          options: [
            { id: 'a', text: '`{ value: string } | { value: number }`' },
            { id: 'b', text: '`{ value: string | number }`' },
            { id: 'c', text: '`never`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`T` — голый параметр, поэтому тип распределяется по членам объединения. `{ value: string | number }` получилось бы с `[T] extends [unknown]`.',
            en: '`T` is a naked parameter, so the type distributes over the union members. `{ value: string | number }` would come from `[T] extends [unknown]`.',
          },
          difficulty: 2,
        },
        {
          id: 'is-never',
          kind: 'single',
          prompt: {
            ru: 'Чему равен `X`?\n\n```ts\ntype IsNever<T> = T extends never ? true : false;\ntype X = IsNever<never>;\n```',
            en: 'What is `X`?\n\n```ts\ntype IsNever<T> = T extends never ? true : false;\ntype X = IsNever<never>;\n```',
          },
          options: [
            { id: 'a', text: '`true`' },
            { id: 'b', text: '`false`' },
            { id: 'c', text: '`never`' },
          ],
          correct: ['c'],
          explanation: {
            ru: '`never` — пустое объединение: распределять не по чему, и результат пустой — `never`. Правильная проверка — `[T] extends [never]`.',
            en: '`never` is an empty union: there is nothing to distribute over, and the result is empty — `never`. The correct check is `[T] extends [never]`.',
          },
          difficulty: 3,
        },
        {
          id: 'exclude-impl',
          kind: 'single',
          prompt: { ru: 'Как реализован встроенный `Exclude<T, U>`?', en: 'How is the built-in `Exclude<T, U>` implemented?' },
          options: [
            { id: 'a', text: '`T extends U ? never : T`' },
            { id: 'b', text: '`U extends T ? never : U`' },
            { id: 'c', text: '`[T] extends [U] ? never : T`' },
            { id: 'd', text: '`T & Omit<T, U>`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Дистрибутивность проверяет каждый член `T`: совпавшие с `U` превращаются в `never` и исчезают из объединения. Вариант с кортежами отключил бы распределение и проверял бы всё объединение целиком.',
            en: 'Distribution checks each member of `T`: those matching `U` become `never` and vanish from the union. The tuple version would turn distribution off and check the union as a whole.',
          },
          difficulty: 1,
        },
        {
          id: 'inline-union',
          kind: 'single',
          prompt: {
            ru: 'Чему равен `(string | number) extends string ? 1 : 2`?',
            en: 'What is `(string | number) extends string ? 1 : 2`?',
          },
          options: [
            { id: 'a', text: '`2`' },
            { id: 'b', text: '`1 | 2`' },
            { id: 'c', text: '`1`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Распределение работает только для параметра типа. Здесь объединение записано на месте, проверяется целиком, а `number` не присваивается `string`.',
            en: 'Distribution works only for a type parameter. Here the union is written in place, is checked as a whole, and `number` is not assignable to `string`.',
          },
          difficulty: 2,
        },
        {
          id: 'distribution-places',
          kind: 'multiple',
          prompt: {
            ru: 'В каких определениях условный тип распределяется по объединению `T`?',
            en: 'In which definitions does the conditional type distribute over a union `T`?',
          },
          options: [
            { id: 'a', text: '`type A<T> = T extends string ? 1 : 2`' },
            { id: 'b', text: '`type B<T> = [T] extends [string] ? 1 : 2`' },
            { id: 'c', text: '`type C<T> = T[] extends string[] ? 1 : 2`' },
            { id: 'd', text: '`type D<T> = T extends unknown ? T[] : never`' },
          ],
          correct: ['a', 'd'],
          explanation: {
            ru: 'Распределяется только голый параметр слева от `extends`. В b и c параметр обёрнут в кортеж или массив, и объединение проверяется целиком.',
            en: 'Only a naked parameter on the left of `extends` distributes. In b and c the parameter is wrapped in a tuple or an array, and the union is checked as a whole.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'to-array',
          title: { ru: 'toArray с условным типом результата', en: 'toArray with a conditional return type' },
          description: {
            ru: 'Объявите тип `ToArray<T> = T extends readonly unknown[] ? T : T[]` и функцию `toArray<T>(value: T): ToArray<T>`: массив возвращается как есть (та же ссылка), любое другое значение оборачивается в массив из одного элемента. `null` и `undefined` тоже оборачиваются.',
            en: 'Declare the type `ToArray<T> = T extends readonly unknown[] ? T : T[]` and the function `toArray<T>(value: T): ToArray<T>`: an array is returned as is (the same reference), any other value is wrapped in a one-element array. `null` and `undefined` are wrapped too.',
          },
          difficulty: 1,
          language: 'typescript',
          starter: `function toArray(value: unknown): unknown[] {
  return [value];
}
`,
          solution: `type ToArray<T> = T extends readonly unknown[] ? T : T[];

function toArray<T>(value: T): ToArray<T> {
  return (Array.isArray(value) ? value : [value]) as ToArray<T>;
}
`,
          tests: `
test('wraps a single value', () => {
  expect(toArray(1)).toEqual([1]);
  expect(toArray('a')).toEqual(['a']);
  expect(toArray(null)).toEqual([null]);
});

test('returns an array as is', () => {
  const list = [1, 2];
  expect(toArray(list)).toBe(list);
});

test('declares a conditional return type', () => {
  expect(source).toMatch(/type\\s+ToArray<T>\\s*=\\s*T\\s+extends\\s+readonly\\s+unknown\\[\\]\\s*\\?\\s*T\\s*:\\s*T\\[\\]/);
  expect(source).toMatch(/\\)\\s*:\\s*ToArray<T>/);
});
`,
          hints: [
            {
              ru: 'Внутри функции условный тип не вычисляется, пока `T` неизвестен, поэтому результат придётся привести через `as ToArray<T>`.',
              en: 'Inside the function the conditional type stays deferred while `T` is unknown, so the result needs an `as ToArray<T>` cast.',
            },
          ],
        },
      ],
    },
    {
      id: 'infer-keyword',
      title: { ru: 'infer', en: 'infer' },
      summary: {
        ru: 'Извлечение частей типа внутри условного типа: элементы, аргументы, результаты и ограничения infer.',
        en: 'Extracting parts of a type inside a conditional type: elements, arguments, results and infer constraints.',
      },
      sources: [
        { title: 'TypeScript Handbook — Inferring Within Conditional Types', url: `${H}/2/conditional-types.html#inferring-within-conditional-types` },
        { title: 'TypeScript 4.7 — extends Constraints on infer', url: `${H}/release-notes/typescript-4-7.html#extends-constraints-on-infer-type-variables` },
      ],
      quiz: [
        {
          id: 'element-of',
          kind: 'single',
          prompt: {
            ru: 'Чему равен `E`?\n\n```ts\ntype ElementOf<T> = T extends (infer U)[] ? U : never;\ntype E = ElementOf<(string | null)[]>;\n```',
            en: 'What is `E`?\n\n```ts\ntype ElementOf<T> = T extends (infer U)[] ? U : never;\ntype E = ElementOf<(string | null)[]>;\n```',
          },
          options: [
            { id: 'a', text: '`string | null`' },
            { id: 'b', text: '`string`' },
            { id: 'c', text: '`never`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`infer U` захватывает тип элемента целиком, вместе с `null`. Распределения здесь нет: `T` — один тип массива, а не объединение.',
            en: '`infer U` captures the whole element type, `null` included. There is no distribution here: `T` is a single array type, not a union.',
          },
          difficulty: 1,
        },
        {
          id: 'false-branch',
          kind: 'single',
          prompt: {
            ru: 'Почему не компилируется `type F<T> = T extends Promise<infer V> ? T : V;`?',
            en: 'Why does `type F<T> = T extends Promise<infer V> ? T : V;` not compile?',
          },
          options: [
            { id: 'a', text: { ru: '`V` существует только в ветке «истина»', en: '`V` exists only in the true branch' } },
            { id: 'b', text: { ru: '`infer` нельзя использовать внутри `Promise`', en: '`infer` cannot be used inside `Promise`' } },
            { id: 'c', text: { ru: 'Ветки нужно поменять местами ради производительности', en: 'The branches must be swapped for performance' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В ветке «ложь» сопоставление не удалось, и связывать `V` не с чем, поэтому имя там не объявлено. `infer` внутри `Promise<...>` — обычное использование.',
            en: 'In the false branch the match failed and there is nothing to bind `V` to, so the name is not declared there. `infer` inside `Promise<...>` is ordinary usage.',
          },
          difficulty: 1,
        },
        {
          id: 'infer-extends',
          kind: 'single',
          prompt: {
            ru: 'Чему равен `N`?\n\n```ts\ntype ToNum<S> = S extends `${infer X extends number}` ? X : never;\ntype N = ToNum<"42">;\n```',
            en: 'What is `N`?\n\n```ts\ntype ToNum<S> = S extends `${infer X extends number}` ? X : never;\ntype N = ToNum<"42">;\n```',
          },
          options: [
            { id: 'a', text: '`42`' },
            { id: 'b', text: '`"42"`' },
            { id: 'c', text: '`number`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Ограничение `extends number` у `infer` в шаблонной строке заставляет компилятор разобрать подстроку как числовой литерал. Без ограничения получилось бы `"42"`.',
            en: 'An `extends number` constraint on `infer` inside a template makes the compiler parse the substring as a numeric literal. Without the constraint you would get `"42"`.',
          },
          difficulty: 3,
        },
        {
          id: 'overload-return',
          kind: 'single',
          prompt: {
            ru: 'Что вернёт `ReturnType<typeof f>`?\n\n```ts\nfunction f(x: string): number;\nfunction f(x: number): string;\nfunction f(x: any) { return x; }\n```',
            en: 'What does `ReturnType<typeof f>` give?\n\n```ts\nfunction f(x: string): number;\nfunction f(x: number): string;\nfunction f(x: any) { return x; }\n```',
          },
          options: [
            { id: 'a', text: '`string`' },
            { id: 'b', text: '`number`' },
            { id: 'c', text: '`string | number`' },
            { id: 'd', text: '`any`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`infer` по перегруженной функции берёт последнюю сигнатуру перегрузки — `(x: number): string`. Сигнатура реализации (`any`) снаружи не видна.',
            en: '`infer` on an overloaded function uses the last overload signature — `(x: number): string`. The implementation signature (`any`) is not visible from outside.',
          },
          difficulty: 3,
        },
        {
          id: 'infer-candidates',
          kind: 'multiple',
          prompt: {
            ru: 'Что верно, если одна переменная `infer U` встречается в шаблоне несколько раз?',
            en: 'What is true when one `infer U` variable appears several times in a pattern?',
          },
          options: [
            { id: 'a', text: { ru: 'В ковариантных позициях кандидаты объединяются через `|`', en: 'In covariant positions candidates are combined with `|`' } },
            { id: 'b', text: { ru: 'В позициях параметров функций кандидаты объединяются через `&`', en: 'In function parameter positions candidates are combined with `&`' } },
            { id: 'c', text: { ru: 'Это всегда ошибка компиляции', en: 'It is always a compile error' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Значение должно подходить ко всем параметрам сразу, поэтому для контравариантных позиций берётся пересечение; для свойств и результатов — объединение. На этом построен `UnionToIntersection`.',
            en: 'A value must fit all parameters at once, so contravariant positions give an intersection; properties and results give a union. `UnionToIntersection` is built on this.',
          },
          difficulty: 3,
        },
      ],
      tasks: [
        {
          id: 'resolve-props',
          title: { ru: 'resolveProps с infer', en: 'resolveProps with infer' },
          description: {
            ru: 'Объявите `type UnwrapPromise<T> = T extends Promise<infer V> ? V : T` и функцию\n\n`resolveProps<T extends object>(obj: T): Promise<{ [K in keyof T]: UnwrapPromise<T[K]> }>`.\n\nОна ждёт все свойства-промисы **параллельно** и возвращает объект с теми же ключами и разрешёнными значениями; не-промисы переносятся как есть. Если любой промис отклонён, результат отклоняется с той же ошибкой.',
            en: 'Declare `type UnwrapPromise<T> = T extends Promise<infer V> ? V : T` and the function\n\n`resolveProps<T extends object>(obj: T): Promise<{ [K in keyof T]: UnwrapPromise<T[K]> }>`.\n\nIt awaits all promise properties **in parallel** and returns an object with the same keys and resolved values; non-promise values are copied as is. If any promise rejects, the result rejects with the same error.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `async function resolveProps(obj: Record<string, unknown>): Promise<Record<string, unknown>> {
  const result: Record<string, unknown> = {};
  for (const key of Object.keys(obj)) {
    result[key] = await obj[key];
  }
  return result;
}
`,
          solution: `type UnwrapPromise<T> = T extends Promise<infer V> ? V : T;

async function resolveProps<T extends object>(obj: T): Promise<{ [K in keyof T]: UnwrapPromise<T[K]> }> {
  const entries = Object.entries(obj);
  const values = await Promise.all(entries.map(([, value]) => value));
  return Object.fromEntries(entries.map(([key], index) => [key, values[index]])) as {
    [K in keyof T]: UnwrapPromise<T[K]>;
  };
}
`,
          tests: `
test('resolves promises and keeps plain values', async () => {
  const result = await resolveProps({ a: Promise.resolve(1), b: 'x', c: Promise.resolve([2]) });
  expect(result).toEqual({ a: 1, b: 'x', c: [2] });
});

test('awaits in parallel', async () => {
  const started = Date.now();
  await resolveProps({ a: sleep(60).then(() => 1), b: sleep(60).then(() => 2) });
  expect(Date.now() - started).toBeLessThan(110);
});

test('rejects with the same error', async () => {
  const error = await resolveProps({ a: Promise.reject(new Error('boom')), b: 1 }).then(
    () => null,
    (reason) => reason,
  );
  expect(error).toBeInstanceOf(Error);
  expect(error.message).toBe('boom');
});

test('declares UnwrapPromise with infer', () => {
  expect(source).toMatch(/UnwrapPromise<T>\\s*=\\s*T\\s+extends\\s+Promise<\\s*infer\\s+\\w+\\s*>/);
  expect(source).toMatch(/\\[K\\s+in\\s+keyof\\s+T\\]\\s*:\\s*UnwrapPromise<T\\[K\\]>/);
});
`,
          hints: [
            {
              ru: '`Promise.all` над значениями `Object.entries(obj)` ждёт всё сразу; `Object.fromEntries` собирает объект обратно.',
              en: '`Promise.all` over the values of `Object.entries(obj)` awaits everything at once; `Object.fromEntries` puts the object back together.',
            },
          ],
        },
      ],
    },
    {
      id: 'mapped-types',
      title: { ru: 'Mapped types', en: 'Mapped types' },
      summary: {
        ru: 'Перебор ключей через in keyof, модификаторы readonly и ?, их снятие и переименование ключей через as.',
        en: 'Iterating keys with in keyof, the readonly and ? modifiers, removing them and key remapping with as.',
      },
      sources: [
        { title: 'TypeScript Handbook — Mapped Types', url: `${H}/2/mapped-types.html` },
        { title: 'TypeScript 4.1 — Key Remapping in Mapped Types', url: `${H}/release-notes/typescript-4-1.html#key-remapping-in-mapped-types` },
      ],
      quiz: [
        {
          id: 'remove-optional',
          kind: 'single',
          prompt: {
            ru: 'Что делает `{ [K in keyof T]-?: T[K] }`?',
            en: 'What does `{ [K in keyof T]-?: T[K] }` do?',
          },
          options: [
            { id: 'a', text: { ru: 'Делает все свойства обязательными, как `Required<T>`', en: 'Makes every property required, like `Required<T>`' } },
            { id: 'b', text: { ru: 'Делает все свойства необязательными', en: 'Makes every property optional' } },
            { id: 'c', text: { ru: 'Удаляет необязательные свойства из типа', en: 'Removes optional properties from the type' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`-?` снимает модификатор необязательности и вместе с ним добавленный им `undefined`. Свойства остаются в типе, просто становятся обязательными.',
            en: '`-?` removes the optional modifier along with the `undefined` it added. The properties stay in the type, they just become required.',
          },
          difficulty: 1,
        },
        {
          id: 'homomorphic',
          kind: 'single',
          prompt: {
            ru: 'Какой тип у `C`?\n\n```ts\ntype Copy<T> = { [K in keyof T]: T[K] };\ntype C = Copy<{ readonly id: number; name?: string }>;\n```',
            en: 'What is `C`?\n\n```ts\ntype Copy<T> = { [K in keyof T]: T[K] };\ntype C = Copy<{ readonly id: number; name?: string }>;\n```',
          },
          options: [
            { id: 'a', text: '`{ readonly id: number; name?: string }`' },
            { id: 'b', text: '`{ id: number; name: string | undefined }`' },
            { id: 'c', text: '`{ id: number; name?: string }`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Mapped type над `keyof T` гомоморфный и переносит модификаторы исходных свойств. Вариант b получился бы при переборе готового объединения `[K in "id" | "name"]`.',
            en: 'A mapped type over `keyof T` is homomorphic and carries over the source modifiers. Option b would come from iterating a ready-made union `[K in "id" | "name"]`.',
          },
          difficulty: 2,
        },
        {
          id: 'remap-never',
          kind: 'single',
          prompt: {
            ru: 'Что останется в `R`?\n\n```ts\ntype OnlyStrings<T> = { [K in keyof T as T[K] extends string ? K : never]: T[K] };\ntype R = OnlyStrings<{ a: string; b: number; c: "x" }>;\n```',
            en: 'What remains in `R`?\n\n```ts\ntype OnlyStrings<T> = { [K in keyof T as T[K] extends string ? K : never]: T[K] };\ntype R = OnlyStrings<{ a: string; b: number; c: "x" }>;\n```',
          },
          options: [
            { id: 'a', text: '`{ a: string; c: "x" }`' },
            { id: 'b', text: '`{ a: string }`' },
            { id: 'c', text: '`{ a: string; b: never; c: "x" }`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Ключ, для которого `as` дал `never`, исключается полностью. Литерал `"x"` присваивается `string`, поэтому `c` остаётся. Вариант c — результат фильтрации через тип значения, а не через `as`.',
            en: 'A key for which `as` yields `never` is dropped entirely. The literal `"x"` is assignable to `string`, so `c` stays. Option c is what filtering by the value type, not `as`, would give.',
          },
          difficulty: 2,
        },
        {
          id: 'string-and-k',
          kind: 'single',
          prompt: {
            ru: 'Зачем в `` [K in keyof T as `get${Capitalize<string & K>}`] `` нужен `string & K`?',
            en: 'Why does `` [K in keyof T as `get${Capitalize<string & K>}`] `` need `string & K`?',
          },
          options: [
            { id: 'a', text: { ru: '`keyof T` может включать `number` и `symbol`, а `Capitalize` принимает только строки', en: '`keyof T` may include `number` and `symbol`, and `Capitalize` accepts only strings' } },
            { id: 'b', text: { ru: 'Чтобы ключ стал `readonly`', en: 'To make the key `readonly`' } },
            { id: 'c', text: { ru: 'Это ускоряет проверку типов', en: 'It speeds up type checking' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Пересечение со `string` отбрасывает числовые и символьные ключи (`number & string` — `never`), и `Capitalize` получает только строки.',
            en: 'Intersecting with `string` drops numeric and symbol keys (`number & string` is `never`), so `Capitalize` receives only strings.',
          },
          difficulty: 2,
        },
        {
          id: 'mapped-tuple',
          kind: 'single',
          prompt: {
            ru: 'Чему равен `Readonly<[number, string]>`?',
            en: 'What is `Readonly<[number, string]>`?',
          },
          options: [
            { id: 'a', text: '`readonly [number, string]`' },
            { id: 'b', text: '`{ readonly 0: number; readonly 1: string; readonly length: 2 }`' },
            { id: 'c', text: '`readonly (number | string)[]`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Гомоморфный mapped type над кортежем или массивом возвращает кортеж или массив, а не объект с числовыми ключами.',
            en: 'A homomorphic mapped type over a tuple or an array returns a tuple or an array, not an object with numeric keys.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'create-getters',
          title: { ru: 'Геттеры через переименование ключей', en: 'Getters through key remapping' },
          description: {
            ru: 'Объявите тип\n\n```ts\ntype Getters<T> = { [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K] };\n```\n\nи функцию `createGetters<T extends object>(obj: T): Getters<T>`. Для каждого собственного строкового ключа создаётся метод `get<Key>` с заглавной первой буквой, который возвращает **текущее** значение свойства (после изменения объекта геттер видит новое значение).',
            en: 'Declare the type\n\n```ts\ntype Getters<T> = { [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K] };\n```\n\nand the function `createGetters<T extends object>(obj: T): Getters<T>`. For every own string key it creates a `get<Key>` method with a capitalised first letter that returns the **current** value of the property (after the object changes, the getter sees the new value).',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `function createGetters(obj: Record<string, unknown>): Record<string, () => unknown> {
  const getters: Record<string, () => unknown> = {};
  for (const key of Object.keys(obj)) {
    const value = obj[key];
    getters['get' + key] = () => value;
  }
  return getters;
}
`,
          solution: `type Getters<T> = {
  [K in keyof T as \`get\${Capitalize<string & K>}\`]: () => T[K];
};

function createGetters<T extends object>(obj: T): Getters<T> {
  const getters: Record<string, () => unknown> = {};
  for (const key of Object.keys(obj) as (keyof T & string)[]) {
    getters[\`get\${key.charAt(0).toUpperCase()}\${key.slice(1)}\`] = () => obj[key];
  }
  return getters as Getters<T>;
}
`,
          tests: `
test('creates capitalised getters', () => {
  const getters = createGetters({ name: 'Ann', age: 30 });
  expect(Object.keys(getters).sort()).toEqual(['getAge', 'getName']);
  expect(getters.getName()).toBe('Ann');
  expect(getters.getAge()).toBe(30);
});

test('getters read the current value', () => {
  const user = { name: 'Ann' };
  const getters = createGetters(user);
  user.name = 'Bob';
  expect(getters.getName()).toBe('Bob');
});

test('declares the remapped type', () => {
  expect(source).toMatch(/\\[\\s*K\\s+in\\s+keyof\\s+T\\s+as\\s+\`get\\$\\{Capitalize<string\\s*&\\s*K>\\}\`\\s*\\]/);
  expect(source).toMatch(/\\)\\s*:\\s*Getters<T>/);
});
`,
          hints: [
            {
              ru: 'Чтобы геттер видел изменения, читайте `obj[key]` внутри стрелочной функции, а не сохраняйте значение заранее.',
              en: 'For the getter to see changes, read `obj[key]` inside the arrow function instead of storing the value up front.',
            },
          ],
        },
      ],
    },
    {
      id: 'template-literal-types',
      title: { ru: 'Template literal types', en: 'Template literal types' },
      summary: {
        ru: 'Строковые типы из шаблонов, перемножение объединений, Uppercase/Capitalize и разбор строк через infer.',
        en: 'String types built from templates, union cross products, Uppercase/Capitalize and parsing strings with infer.',
      },
      sources: [{ title: 'TypeScript Handbook — Template Literal Types', url: `${H}/2/template-literal-types.html` }],
      quiz: [
        {
          id: 'cross-product',
          kind: 'single',
          prompt: {
            ru: 'Сколько членов в `` type T = `${"a" | "b" | "c"}-${1 | 2}` ``?',
            en: 'How many members does `` type T = `${"a" | "b" | "c"}-${1 | 2}` `` have?',
          },
          options: [
            { id: 'a', text: '6' },
            { id: 'b', text: '5' },
            { id: 'c', text: '2' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Объединения в шаблоне перемножаются: 3 × 2 = 6 вариантов, от `"a-1"` до `"c-2"`.',
            en: 'Unions in a template are multiplied: 3 × 2 = 6 members, from `"a-1"` to `"c-2"`.',
          },
          difficulty: 1,
        },
        {
          id: 'intrinsic',
          kind: 'single',
          prompt: { ru: 'Как реализован `Capitalize<S>`?', en: 'How is `Capitalize<S>` implemented?' },
          options: [
            { id: 'a', text: { ru: 'Внутри компилятора (`intrinsic`), его нельзя написать на TypeScript', en: 'Inside the compiler (`intrinsic`); it cannot be written in TypeScript' } },
            { id: 'b', text: { ru: 'Через таблицу из 26 условных типов', en: 'Through a table of 26 conditional types' } },
            { id: 'c', text: { ru: 'Через mapped type по символам строки', en: 'Through a mapped type over the characters of the string' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В `lib.es5.d.ts` он объявлен как `type Capitalize<S extends string> = intrinsic`. Смена регистра Unicode-строк на уровне типов недоступна пользовательским типам.',
            en: 'In `lib.es5.d.ts` it is declared as `type Capitalize<S extends string> = intrinsic`. Unicode case changes at the type level are not available to user types.',
          },
          difficulty: 2,
        },
        {
          id: 'infer-split',
          kind: 'single',
          prompt: {
            ru: 'Чему равен `R`?\n\n```ts\ntype Head<S> = S extends `${infer H}/${string}` ? H : S;\ntype R = Head<"api/v1/users">;\n```',
            en: 'What is `R`?\n\n```ts\ntype Head<S> = S extends `${infer H}/${string}` ? H : S;\ntype R = Head<"api/v1/users">;\n```',
          },
          options: [
            { id: 'a', text: '`"api"`' },
            { id: 'b', text: '`"api/v1"`' },
            { id: 'c', text: '`"api/v1/users"`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`infer` перед литералом `/` берёт кратчайшую подстроку до первого `/`. Остаток поглощает `${string}`.',
            en: 'An `infer` before the literal `/` takes the shortest substring up to the first `/`. The rest is absorbed by `${string}`.',
          },
          difficulty: 2,
        },
        {
          id: 'number-template',
          kind: 'multiple',
          prompt: {
            ru: 'Какие значения присваиваются типу `` `${number}px` ``?',
            en: 'Which values are assignable to `` `${number}px` ``?',
          },
          options: [
            { id: 'a', text: '`"12px"`' },
            { id: 'b', text: '`"-1.5px"`' },
            { id: 'c', text: '`"px"`' },
            { id: 'd', text: '`"12 px"`' },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: '`${number}` принимает строковую запись числа, включая отрицательные и дробные. Пустая строка и пробел числом не являются.',
            en: '`${number}` accepts the string form of a number, negatives and fractions included. An empty string and a space are not numbers.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'handler-names',
          title: { ru: 'Имена обработчиков', en: 'Handler names' },
          description: {
            ru: 'Напишите:\n\n- `` toHandlerName<E extends string>(event: E): `on${Capitalize<E>}` `` — `"click"` → `"onClick"`;\n- `fromHandlerName(name: string): string | null` — обратное преобразование: `"onDoubleClick"` → `"doubleClick"`; если строка не начинается с `on` и заглавной латинской буквы, вернуть `null`.\n\nТип результата `toHandlerName` должен быть template literal type с `Capitalize`.',
            en: 'Write:\n\n- `` toHandlerName<E extends string>(event: E): `on${Capitalize<E>}` `` — `"click"` → `"onClick"`;\n- `fromHandlerName(name: string): string | null` — the reverse: `"onDoubleClick"` → `"doubleClick"`; if the string does not start with `on` followed by an uppercase Latin letter, return `null`.\n\nThe return type of `toHandlerName` must be a template literal type with `Capitalize`.',
          },
          difficulty: 1,
          language: 'typescript',
          starter: `function toHandlerName(event: string): string {
  return 'on' + event;
}

function fromHandlerName(name: string): string | null {
  return name.slice(2);
}
`,
          solution: `function toHandlerName<E extends string>(event: E): \`on\${Capitalize<E>}\` {
  return \`on\${event.charAt(0).toUpperCase()}\${event.slice(1)}\` as \`on\${Capitalize<E>}\`;
}

function fromHandlerName(name: string): string | null {
  if (!/^on[A-Z]/.test(name)) return null;
  return name.charAt(2).toLowerCase() + name.slice(3);
}
`,
          tests: `
test('builds handler names', () => {
  expect(toHandlerName('click')).toBe('onClick');
  expect(toHandlerName('doubleClick')).toBe('onDoubleClick');
});

test('parses handler names back', () => {
  expect(fromHandlerName('onClick')).toBe('click');
  expect(fromHandlerName('onDoubleClick')).toBe('doubleClick');
});

test('rejects names that are not handlers', () => {
  expect(fromHandlerName('click')).toBeNull();
  expect(fromHandlerName('once')).toBeNull();
  expect(fromHandlerName('on')).toBeNull();
});

test('return type is a template literal with Capitalize', () => {
  expect(source).toMatch(/\\)\\s*:\\s*\`on\\$\\{Capitalize<E>\\}\`/);
});
`,
          hints: [
            {
              ru: 'В рантайме `Capitalize` — это `s.charAt(0).toUpperCase() + s.slice(1)`; тип результата задайте через `as`.',
              en: 'At runtime `Capitalize` is `s.charAt(0).toUpperCase() + s.slice(1)`; set the result type with `as`.',
            },
          ],
        },
      ],
    },
    {
      id: 'recursive-types',
      title: { ru: 'Рекурсия на уровне типов', en: 'Type-level recursion' },
      summary: {
        ru: 'Рекурсивные псевдонимы, DeepReadonly и DeepPartial, пути к свойствам, хвостовая рекурсия и лимиты глубины.',
        en: 'Recursive aliases, DeepReadonly and DeepPartial, property paths, tail recursion and depth limits.',
      },
      sources: [
        { title: 'TypeScript 4.1 — Recursive Conditional Types', url: `${H}/release-notes/typescript-4-1.html#recursive-conditional-types` },
        { title: 'TypeScript 4.5 — Tail-Recursion Elimination on Conditional Types', url: `${H}/release-notes/typescript-4-5.html#tail-recursion-elimination-on-conditional-types` },
      ],
      quiz: [
        {
          id: 'json-date',
          kind: 'single',
          prompt: {
            ru: 'Присваивается ли `{ at: new Date() }` типу `Json`?\n\n```ts\ntype Json = string | number | boolean | null | Json[] | { [k: string]: Json };\n```',
            en: 'Is `{ at: new Date() }` assignable to `Json`?\n\n```ts\ntype Json = string | number | boolean | null | Json[] | { [k: string]: Json };\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Нет: у `Date` нет строковой индексной сигнатуры, и он не входит в `Json`', en: 'No: `Date` has no string index signature and is not part of `Json`' } },
            { id: 'b', text: { ru: 'Да: `Date` — объект', en: 'Yes: `Date` is an object' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Рекурсивная проверка доходит до свойства `at`: `Date` не примитив, не массив и не объект с индексной сигнатурой `Json`. Это и нужно: `JSON.stringify` превратит дату в строку, и тип не совпадёт.',
            en: 'The recursive check reaches the `at` property: `Date` is not a primitive, an array or an object with a `Json` index signature. That is intended: `JSON.stringify` turns a date into a string, so the type would not match.',
          },
          difficulty: 2,
        },
        {
          id: 'deep-readonly-functions',
          kind: 'single',
          prompt: {
            ru: 'Зачем в `DeepReadonly<T>` отдельная ветка `T extends (...args: any[]) => any ? T`?',
            en: 'Why does `DeepReadonly<T>` have a separate `T extends (...args: any[]) => any ? T` branch?',
          },
          options: [
            { id: 'a', text: { ru: 'Иначе функция попадёт в ветку `object` и превратится в объект без сигнатуры вызова', en: 'Otherwise a function hits the `object` branch and becomes an object without a call signature' } },
            { id: 'b', text: { ru: 'Функции нельзя сделать `readonly`', en: 'Functions cannot be made `readonly`' } },
            { id: 'c', text: { ru: 'Для ускорения проверки', en: 'To speed up checking' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Функции — объекты, и mapped type над ними перебирает только их свойства, теряя возможность вызова. Ветка для функций оставляет их как есть.',
            en: 'Functions are objects, and a mapped type over them iterates only their properties, losing the ability to call them. The function branch leaves them as is.',
          },
          difficulty: 2,
        },
        {
          id: 'tail-recursion',
          kind: 'single',
          prompt: {
            ru: 'Какой вариант — хвостовая рекурсия в условном типе?',
            en: 'Which variant is tail recursion in a conditional type?',
          },
          options: [
            { id: 'a', text: '`type L<T extends unknown[], N extends unknown[] = []> = T extends [unknown, ...infer R] ? L<R, [...N, 1]> : N["length"]`' },
            { id: 'b', text: '`type L<T extends unknown[]> = T extends [unknown, ...infer R] ? [1, ...L<R>] : []`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В a рекурсивный вызов — сразу результат ветки, а промежуточное значение копится в аккумуляторе `N`. В b результат вызова ещё оборачивается в кортеж, поэтому оптимизация не применяется.',
            en: 'In a the recursive call is the branch result itself, with the intermediate value accumulated in `N`. In b the call result is still wrapped in a tuple, so the optimization does not apply.',
          },
          difficulty: 3,
        },
        {
          id: 'paths-collect',
          kind: 'single',
          prompt: {
            ru: 'Что делает индексный доступ `[keyof T & string]` в конце типа `Paths<T>`?',
            en: 'What does the indexed access `[keyof T & string]` at the end of `Paths<T>` do?',
          },
          options: [
            { id: 'a', text: { ru: 'Собирает значения построенного mapped type в объединение', en: 'Collects the values of the built mapped type into a union' } },
            { id: 'b', text: { ru: 'Удаляет символьные ключи из исходного объекта в рантайме', en: 'Removes symbol keys from the source object at runtime' } },
            { id: 'c', text: { ru: 'Делает пути необязательными', en: 'Makes the paths optional' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Mapped type строит объект «ключ → пути внутри ключа», а индексный доступ по всем ключам даёт объединение его значений. Это стандартный приём «mapped type + `[keyof T]`».',
            en: 'The mapped type builds an object "key → paths inside it", and indexing by all keys gives the union of its values. This is the standard "mapped type + `[keyof T]`" technique.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'deep-freeze',
          title: { ru: 'deepFreeze и DeepReadonly', en: 'deepFreeze and DeepReadonly' },
          description: {
            ru: 'Объявите рекурсивный тип `DeepReadonly<T>` (функции остаются как есть, объекты — `{ readonly [K in keyof T]: DeepReadonly<T[K]> }`, примитивы как есть) и функцию `deepFreeze<T>(value: T): DeepReadonly<T>`. Она рекурсивно применяет `Object.freeze` ко всем вложенным объектам и массивам и возвращает тот же объект. Уже замороженные объекты повторно не обходятся, поэтому циклические ссылки не приводят к бесконечной рекурсии. Примитивы возвращаются как есть.',
            en: 'Declare a recursive type `DeepReadonly<T>` (functions stay as is, objects become `{ readonly [K in keyof T]: DeepReadonly<T[K]> }`, primitives stay as is) and the function `deepFreeze<T>(value: T): DeepReadonly<T>`. It recursively applies `Object.freeze` to every nested object and array and returns the same object. Already frozen objects are not walked again, so circular references do not cause infinite recursion. Primitives are returned as is.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `function deepFreeze<T>(value: T): T {
  return Object.freeze(value);
}
`,
          solution: `type DeepReadonly<T> = T extends (...args: any[]) => any
  ? T
  : T extends object
    ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
    : T;

function deepFreeze<T>(value: T): DeepReadonly<T> {
  if (typeof value === 'object' && value !== null && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const key of Reflect.ownKeys(value)) {
      deepFreeze((value as Record<PropertyKey, unknown>)[key]);
    }
  }
  return value as DeepReadonly<T>;
}
`,
          tests: `
test('freezes nested objects and arrays', () => {
  const config = deepFreeze({ db: { host: 'x', ports: [1, 2] } });
  expect(Object.isFrozen(config)).toBe(true);
  expect(Object.isFrozen(config.db)).toBe(true);
  expect(Object.isFrozen(config.db.ports)).toBe(true);
});

test('returns the same object', () => {
  const input = { a: { b: 1 } };
  expect(deepFreeze(input)).toBe(input);
});

test('mutation of nested data throws in strict mode', () => {
  const config = deepFreeze({ db: { host: 'x' } });
  expect(() => {
    config.db.host = 'y';
  }).toThrow(TypeError);
});

test('handles primitives and cycles', () => {
  expect(deepFreeze(5)).toBe(5);
  const node = { name: 'a' };
  node.self = node;
  expect(() => deepFreeze(node)).not.toThrow();
  expect(Object.isFrozen(node)).toBe(true);
});

test('declares a recursive readonly mapped type', () => {
  expect(source).toMatch(/readonly\\s*\\[\\s*K\\s+in\\s+keyof\\s+T\\s*\\]\\s*:\\s*DeepReadonly<T\\[K\\]>/);
  expect(source).toMatch(/\\)\\s*:\\s*DeepReadonly<T>/);
});
`,
          hints: [
            {
              ru: 'Сначала заморозьте объект, затем обойдите ключи: проверка `Object.isFrozen` в начале остановит цикл.',
              en: 'Freeze the object first, then walk the keys: the `Object.isFrozen` check at the start stops a cycle.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'partial-impl',
      kind: 'single',
      prompt: { ru: 'Какое определение соответствует встроенному `Partial<T>`?', en: 'Which definition matches the built-in `Partial<T>`?' },
      options: [
        { id: 'a', text: '`{ [P in keyof T]?: T[P] }`' },
        { id: 'b', text: '`T extends object ? { [P in keyof T]?: T[P] } : T`' },
        { id: 'c', text: '`{ [P in keyof T]: T[P] | undefined }`' },
      ],
      correct: ['a'],
      explanation: {
        ru: '`Partial` — простой гомоморфный mapped type с модификатором `?`. Условный тип ему не нужен, а вариант c оставляет свойства обязательными, лишь разрешая `undefined`.',
        en: '`Partial` is a plain homomorphic mapped type with the `?` modifier. It needs no conditional type, and option c keeps the properties required, merely allowing `undefined`.',
      },
      difficulty: 1,
    },
    {
      id: 'event-handlers-type',
      kind: 'single',
      prompt: {
        ru: 'Какой тип даёт `{ onClick: (e: MouseEvent) => void }` из `type Events = { click: MouseEvent }`?',
        en: 'Which type produces `{ onClick: (e: MouseEvent) => void }` from `type Events = { click: MouseEvent }`?',
      },
      options: [
        { id: 'a', text: '`` { [K in keyof Events as `on${Capitalize<K>}`]: (e: Events[K]) => void } ``' },
        { id: 'b', text: '`` { [K in `on${keyof Events}`]: (e: Events[K]) => void } ``' },
        { id: 'c', text: '`` Record<`on${keyof Events}`, (e: MouseEvent) => void> ``' },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Переименование через `as` сохраняет доступ к исходному ключу `K`, поэтому `Events[K]` работает. В b перебираются уже новые ключи `"onclick"`, и `Events[K]` — ошибка; к тому же нет `Capitalize`. В c ключ тоже без заглавной буквы.',
        en: 'Remapping with `as` keeps access to the original key `K`, so `Events[K]` works. In b the new keys `"onclick"` are iterated, so `Events[K]` is an error, and `Capitalize` is missing. In c the key also lacks the capital letter.',
      },
      difficulty: 2,
    },
    {
      id: 'infer-vs-indexed',
      kind: 'multiple',
      prompt: {
        ru: 'Какими способами можно получить тип элемента `E` из `type List = E[]`?',
        en: 'Which ways get the element type `E` out of `type List = E[]`?',
      },
      options: [
        { id: 'a', text: '`List[number]`' },
        { id: 'b', text: '`List extends (infer U)[] ? U : never`' },
        { id: 'c', text: '`keyof List`' },
        { id: 'd', text: '`List["length"]`' },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: 'Индексный доступ по `number` и `infer` в шаблоне массива дают тип элемента. `keyof List` — индексы и методы массива, `List["length"]` — `number`.',
        en: 'Indexed access by `number` and `infer` in an array pattern both give the element type. `keyof List` is the array’s indexes and methods, and `List["length"]` is `number`.',
      },
      difficulty: 2,
    },
    {
      id: 'distribution-in-mapped',
      kind: 'single',
      prompt: {
        ru: 'Чему равен `Getters<{ a: 1 } | { b: 2 }>`, если `Getters` — гомоморфный mapped type над `keyof T`?',
        en: 'What is `Getters<{ a: 1 } | { b: 2 }>` when `Getters` is a homomorphic mapped type over `keyof T`?',
      },
      options: [
        { id: 'a', text: { ru: 'Объединение результатов для каждого члена: `Getters<{ a: 1 }> | Getters<{ b: 2 }>`', en: 'A union of per-member results: `Getters<{ a: 1 }> | Getters<{ b: 2 }>`' } },
        { id: 'b', text: { ru: '`{}`, потому что общих ключей нет', en: '`{}`, because there are no shared keys' } },
        { id: 'c', text: { ru: 'Ошибка компиляции', en: 'A compile error' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Гомоморфные mapped types тоже распределяются по объединению, если `T` — параметр типа. Вариант b был бы верен, если бы сначала вычислялся `keyof` объединения.',
        en: 'Homomorphic mapped types also distribute over a union when `T` is a type parameter. Option b would hold if `keyof` of the union were computed first.',
      },
      difficulty: 3,
    },
  ],
  tasks: [
    {
      id: 'get-by-path',
      title: { ru: 'getByPath с типом путей', en: 'getByPath with a path type' },
      description: {
        ru: 'Объявите рекурсивный тип `Paths<T>` — объединение всех путей объекта в точечной записи (как в статье), и функцию\n\n`getByPath<T extends object>(obj: T, path: Paths<T>): unknown`.\n\nОна разбивает путь по `.` и спускается по свойствам; если на пути встретился `null`/`undefined` или свойства нет, возвращает `undefined`. Индексы массивов в пути пишутся как числа: `"items.0.name"`.',
        en: 'Declare a recursive type `Paths<T>` — the union of all dot-notation paths of an object (as in the article), and the function\n\n`getByPath<T extends object>(obj: T, path: Paths<T>): unknown`.\n\nIt splits the path on `.` and walks down the properties; if it meets `null`/`undefined` or a missing property, it returns `undefined`. Array indexes in a path are written as numbers: `"items.0.name"`.',
      },
      difficulty: 2,
      language: 'typescript',
      starter: `function getByPath(obj: any, path: string): unknown {
  return obj[path];
}
`,
      solution: `type Paths<T> = T extends object
  ? {
      [K in keyof T & string]: T[K] extends object ? K | \`\${K}.\${Paths<T[K]>}\` : K;
    }[keyof T & string]
  : never;

function getByPath<T extends object>(obj: T, path: Paths<T>): unknown {
  let current: unknown = obj;
  for (const segment of (path as string).split('.')) {
    if (current === null || current === undefined) return undefined;
    current = (current as Record<string, unknown>)[segment];
  }
  return current;
}
`,
      tests: `
const user = {
  name: 'Ann',
  address: { city: 'Riga', geo: { lat: 56.9 } },
  items: [{ name: 'book' }],
  manager: null,
};

test('reads top-level and nested values', () => {
  expect(getByPath(user, 'name')).toBe('Ann');
  expect(getByPath(user, 'address.city')).toBe('Riga');
  expect(getByPath(user, 'address.geo.lat')).toBe(56.9);
});

test('reads array items by index', () => {
  expect(getByPath(user, 'items.0.name')).toBe('book');
});

test('returns undefined for missing or null segments', () => {
  expect(getByPath(user, 'address.zip')).toBeUndefined();
  expect(getByPath(user, 'manager.name')).toBeUndefined();
});

test('declares a recursive Paths type', () => {
  expect(source).toMatch(/type\\s+Paths<T>/);
  expect(source).toMatch(/\\$\\{Paths<T\\[K\\]>\\}/);
  expect(source).toMatch(/path\\s*:\\s*Paths<T>/);
});
`,
      hints: [
        {
          ru: 'Тип `Paths` — mapped type «ключ → `` K | `${K}.${Paths<T[K]>}` ``» с индексным доступом `[keyof T & string]` в конце.',
          en: '`Paths` is a mapped type "key → `` K | `${K}.${Paths<T[K]>}` ``" with the indexed access `[keyof T & string]` at the end.',
        },
      ],
    },
  ],
};
