import type { SectionDef } from '../../../types';

const H = 'https://www.typescriptlang.org/docs/handbook';

export const generics: SectionDef = {
  id: 'generics',
  title: { ru: 'Дженерики', en: 'Generics' },
  summary: {
    ru: 'Параметры типов в функциях, интерфейсах и классах: вывод аргументов, ограничения extends, значения по умолчанию, const и NoInfer.',
    en: 'Type parameters in functions, interfaces and classes: argument inference, extends constraints, defaults, const and NoInfer.',
  },
  articles: [
    {
      id: 'generic-functions',
      title: { ru: 'Обобщённые функции', en: 'Generic functions' },
      summary: {
        ru: 'Параметры типов, вывод аргументов типа, явная передача, const-параметры и NoInfer.',
        en: 'Type parameters, type argument inference, explicit arguments, const type parameters and NoInfer.',
      },
      sources: [
        { title: 'TypeScript Handbook — Generics', url: `${H}/2/generics.html` },
        { title: 'TypeScript Handbook — Generic functions', url: `${H}/2/functions.html#generic-functions` },
        { title: 'TypeScript 5.0 — const Type Parameters', url: `${H}/release-notes/typescript-5-0.html#const-type-parameters` },
        { title: 'TypeScript 5.4 — NoInfer', url: `${H}/release-notes/typescript-5-4.html#the-noinfer-utility-type` },
      ],
      quiz: [
        {
          id: 'generic-vs-any',
          kind: 'single',
          prompt: {
            ru: 'Чем `function id<T>(x: T): T` лучше `function id(x: any): any`?',
            en: 'How is `function id<T>(x: T): T` better than `function id(x: any): any`?',
          },
          options: [
            { id: 'a', text: { ru: 'Тип результата связан с типом аргумента и не теряется', en: 'The result type is linked to the argument type and is not lost' } },
            { id: 'b', text: { ru: 'Дженерик проверяет тип в рантайме', en: 'The generic checks the type at runtime' } },
            { id: 'c', text: { ru: 'Дженерик быстрее выполняется', en: 'The generic runs faster' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'С `any` результат — `any`, и дальше проверки отключены. `T` переносит конкретный тип на выход. В рантайме оба варианта одинаковы: типы стираются.',
            en: 'With `any` the result is `any` and checks are off from there. `T` carries the concrete type to the output. At runtime both are identical: types are erased.',
          },
          difficulty: 1,
        },
        {
          id: 'literal-return',
          kind: 'single',
          prompt: {
            ru: 'Какой тип у `a` и `b`?\n\n```ts\nfunction id<T>(x: T): T { return x; }\nfunction wrap<T>(x: T): T[] { return [x]; }\nconst a = id("hi");\nconst b = wrap("hi");\n```',
            en: 'What are the types of `a` and `b`?\n\n```ts\nfunction id<T>(x: T): T { return x; }\nfunction wrap<T>(x: T): T[] { return [x]; }\nconst a = id("hi");\nconst b = wrap("hi");\n```',
          },
          options: [
            { id: 'a', text: '`a: "hi"`, `b: string[]`' },
            { id: 'b', text: '`a: string`, `b: string[]`' },
            { id: 'c', text: '`a: "hi"`, `b: "hi"[]`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Когда `T` стоит в результате на верхнем уровне, литерал сохраняется, и `const` его не расширяет. Внутри `T[]` литерал расширяется до `string`. `"hi"[]` получилось бы с ограничением `T extends string` или с `const T`.',
            en: 'When `T` sits at the top level of the return type, the literal is kept and `const` does not widen it. Inside `T[]` the literal widens to `string`. `"hi"[]` would need a `T extends string` constraint or `const T`.',
          },
          difficulty: 3,
        },
        {
          id: 'const-type-param',
          kind: 'single',
          prompt: {
            ru: 'Какой тип у `r`?\n\n```ts\nfunction tuple<const T extends readonly unknown[]>(xs: T): T { return xs; }\nconst r = tuple([1, "a"]);\n```',
            en: 'What is the type of `r`?\n\n```ts\nfunction tuple<const T extends readonly unknown[]>(xs: T): T { return xs; }\nconst r = tuple([1, "a"]);\n```',
          },
          options: [
            { id: 'a', text: '`readonly [1, "a"]`' },
            { id: 'b', text: '`(string | number)[]`' },
            { id: 'c', text: '`[number, string]`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Модификатор `const` у параметра типа выводит аргумент так, будто к литералу применили `as const`: кортеж с литеральными элементами. Без него был бы массив `(string | number)[]`.',
            en: 'The `const` modifier on a type parameter infers the argument as if `as const` were applied to the literal: a tuple of literal elements. Without it you would get `(string | number)[]`.',
          },
          difficulty: 2,
        },
        {
          id: 'noinfer',
          kind: 'single',
          prompt: {
            ru: 'Что изменит `NoInfer` в сигнатуре `function fsm<S extends string>(states: S[], initial: NoInfer<S>)`?',
            en: 'What does `NoInfer` change in the signature `function fsm<S extends string>(states: S[], initial: NoInfer<S>)`?',
          },
          options: [
            { id: 'a', text: { ru: '`S` выводится только из `states`, и неизвестное `initial` даёт ошибку', en: '`S` is inferred only from `states`, and an unknown `initial` is an error' } },
            { id: 'b', text: { ru: '`initial` получает тип `any`', en: '`initial` gets type `any`' } },
            { id: 'c', text: { ru: 'Отключает проверку `initial` вовсе', en: 'Turns off checking of `initial` entirely' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Без `NoInfer` значение `initial` тоже стало бы кандидатом, `S` расширился бы до объединения с ним, и ошибки не было бы. `NoInfer` убирает позицию из вывода, но проверка по выведенному `S` остаётся.',
            en: 'Without `NoInfer`, `initial` would also be a candidate, `S` would widen to include it, and there would be no error. `NoInfer` removes the position from inference, but checking against the inferred `S` remains.',
          },
          difficulty: 2,
        },
        {
          id: 'bad-generic',
          kind: 'multiple',
          prompt: {
            ru: 'Какие сигнатуры нарушают рекомендации документации по дженерикам?',
            en: 'Which signatures break the handbook’s guidelines for generics?',
          },
          options: [
            { id: 'a', text: '`function greet<S extends string>(s: S): void`' },
            { id: 'b', text: '`function first<T extends any[]>(arr: T): T[0]`' },
            { id: 'c', text: '`function first<T>(arr: T[]): T | undefined`' },
            { id: 'd', text: '`function filter<T, F extends (x: T) => boolean>(arr: T[], f: F): T[]`' },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'a — параметр встречается один раз и ничего не связывает; b — вместо самого типа элемента используется ограничение; d — лишний параметр `F`. Вариант c — образцовый.',
            en: 'a — the parameter appears once and links nothing; b — the constraint is used instead of the element type itself; d — the extra parameter `F`. Option c is the model version.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'group-by',
          title: { ru: 'Обобщённый groupBy', en: 'A generic groupBy' },
          description: {
            ru: 'Напишите `groupBy<T, K extends PropertyKey>(items: T[], getKey: (item: T) => K): Record<K, T[]>`. Элементы попадают в группы в исходном порядке, порядок групп — порядок первого появления ключа. Исходный массив не меняется.',
            en: 'Write `groupBy<T, K extends PropertyKey>(items: T[], getKey: (item: T) => K): Record<K, T[]>`. Items land in groups in their original order, and groups follow the order in which keys first appear. The input array is not changed.',
          },
          difficulty: 1,
          language: 'typescript',
          starter: `function groupBy(items: any[], getKey: (item: any) => any): any {
  return {};
}
`,
          solution: `function groupBy<T, K extends PropertyKey>(items: T[], getKey: (item: T) => K): Record<K, T[]> {
  const groups = {} as Record<K, T[]>;
  for (const item of items) {
    const key = getKey(item);
    (groups[key] ??= []).push(item);
  }
  return groups;
}
`,
          tests: `
const people = [
  { name: 'ann', team: 'red' },
  { name: 'bob', team: 'blue' },
  { name: 'eve', team: 'red' },
];

test('groups by a string key', () => {
  expect(groupBy(people, (p) => p.team)).toEqual({
    red: [people[0], people[2]],
    blue: [people[1]],
  });
});

test('keeps the order of first appearance', () => {
  expect(Object.keys(groupBy(people, (p) => p.team))).toEqual(['red', 'blue']);
});

test('supports number keys', () => {
  expect(groupBy(['a', 'bb', 'cc', 'd'], (s) => s.length)).toEqual({ 1: ['a', 'd'], 2: ['bb', 'cc'] });
});

test('empty input gives an empty object', () => {
  expect(groupBy([], (x) => x)).toEqual({});
});

test('declares generic parameters', () => {
  expect(source).toMatch(/groupBy\\s*<\\s*T\\s*,\\s*K\\s+extends\\s+PropertyKey\\s*>/);
});
`,
          hints: [
            {
              ru: 'Начните с `{} as Record<K, T[]>` и добавляйте элементы через `??=`.',
              en: 'Start with `{} as Record<K, T[]>` and add items with `??=`.',
            },
          ],
        },
      ],
    },
    {
      id: 'generic-constraints',
      title: { ru: 'Ограничения и значения по умолчанию', en: 'Constraints and defaults' },
      summary: {
        ru: 'extends в параметре типа, K extends keyof T, параметры по умолчанию и типичные ошибки с ограничениями.',
        en: 'extends on a type parameter, K extends keyof T, defaults and common constraint mistakes.',
      },
      sources: [
        { title: 'TypeScript Handbook — Generic Constraints', url: `${H}/2/generics.html#generic-constraints` },
        { title: 'TypeScript Handbook — Guidelines for writing good generic functions', url: `${H}/2/functions.html#guidelines-for-writing-good-generic-functions` },
      ],
      quiz: [
        {
          id: 'constraint-access',
          kind: 'single',
          prompt: {
            ru: 'Почему `function len<T>(x: T) { return x.length; }` не компилируется?',
            en: 'Why does `function len<T>(x: T) { return x.length; }` not compile?',
          },
          options: [
            { id: 'a', text: { ru: 'О `T` ничего не известно, пока нет ограничения', en: 'Nothing is known about `T` without a constraint' } },
            { id: 'b', text: { ru: 'Обобщённые функции не могут обращаться к свойствам', en: 'Generic functions cannot access properties' } },
            { id: 'c', text: { ru: 'Нужно явно передать `len<string>`', en: 'You must explicitly call `len<string>`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`T` может оказаться `number`, у которого нет `length`. Ограничение `T extends { length: number }` делает свойство доступным. Явный аргумент при вызове не влияет на проверку тела.',
            en: '`T` might be `number`, which has no `length`. The constraint `T extends { length: number }` makes the property available. An explicit argument at a call site does not affect checking the body.',
          },
          difficulty: 1,
        },
        {
          id: 'keyof-result',
          kind: 'single',
          prompt: {
            ru: 'Какой тип у `v`?\n\n```ts\nfunction get<T, K extends keyof T>(o: T, k: K): T[K] { return o[k]; }\nconst v = get({ id: 1, name: "a" }, "id");\n```',
            en: 'What is the type of `v`?\n\n```ts\nfunction get<T, K extends keyof T>(o: T, k: K): T[K] { return o[k]; }\nconst v = get({ id: 1, name: "a" }, "id");\n```',
          },
          options: [
            { id: 'a', text: '`number`' },
            { id: 'b', text: '`string | number`' },
            { id: 'c', text: '`1`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`K` выводится как `"id"`, `T[K]` — тип свойства `id`, то есть `number` (свойство объектного литерала расширено). `string | number` было бы при `k: keyof T` без отдельного параметра.',
            en: '`K` is inferred as `"id"`, and `T[K]` is the type of `id`, i.e. `number` (the object literal property is widened). `string | number` would come from `k: keyof T` without a separate parameter.',
          },
          difficulty: 2,
        },
        {
          id: 'subtype-return',
          kind: 'single',
          prompt: {
            ru: 'Почему ошибка?\n\n```ts\nfunction fill<T extends { length: number }>(x: T): T {\n  return { length: 0 };\n}\n```',
            en: 'Why is this an error?\n\n```ts\nfunction fill<T extends { length: number }>(x: T): T {\n  return { length: 0 };\n}\n```',
          },
          options: [
            { id: 'a', text: { ru: '`T` может быть другим подтипом, например `string[]`, а вернётся голый объект', en: '`T` may be a different subtype, such as `string[]`, while a bare object is returned' } },
            { id: 'b', text: { ru: 'Литерал не соответствует ограничению', en: 'The literal does not match the constraint' } },
            { id: 'c', text: { ru: 'Параметр `x` не используется', en: 'The parameter `x` is unused' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Литерал удовлетворяет ограничению, но функция обещает вернуть именно `T`. Вызвавший с `string[]` ждёт массив, а получит `{ length: 0 }`.',
            en: 'The literal satisfies the constraint, but the function promises to return exactly `T`. A caller passing `string[]` expects an array and would get `{ length: 0 }`.',
          },
          difficulty: 2,
        },
        {
          id: 'object-vs-capital-object',
          kind: 'multiple',
          prompt: {
            ru: 'Какие значения присваиваются типу `object` (с маленькой буквы)?',
            en: 'Which values are assignable to `object` (lowercase)?',
          },
          options: [
            { id: 'a', text: '`{ a: 1 }`' },
            { id: 'b', text: '`[1, 2]`' },
            { id: 'c', text: '`() => 1`' },
            { id: 'd', text: '`"text"`' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: '`object` — любое непримитивное значение: объекты, массивы, функции. Строка — примитив. А вот `Object` с большой буквы принял бы и строку, поэтому для ограничений берут `object`.',
            en: '`object` is any non-primitive value: objects, arrays, functions. A string is a primitive. Capital `Object` would accept the string too, which is why constraints use `object`.',
          },
          difficulty: 2,
        },
        {
          id: 'default-param',
          kind: 'single',
          prompt: {
            ru: 'Что верно про `interface Resp<T = unknown, E = Error>`?',
            en: 'What is true about `interface Resp<T = unknown, E = Error>`?',
          },
          options: [
            { id: 'a', text: { ru: '`Resp<string>` означает `Resp<string, Error>`', en: '`Resp<string>` means `Resp<string, Error>`' } },
            { id: 'b', text: { ru: 'Писать `Resp` без аргументов запрещено', en: 'Writing `Resp` without arguments is an error' } },
            { id: 'c', text: { ru: 'Параметр без значения по умолчанию можно поставить после `E`', en: 'A parameter without a default may follow `E`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Пропущенные аргументы берутся из значений по умолчанию, поэтому `Resp` без аргументов тоже допустим. Обязательные параметры должны идти перед параметрами со значениями по умолчанию.',
            en: 'Missing arguments come from the defaults, so `Resp` without arguments is valid too. Required parameters must come before parameters with defaults.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'pick-keys',
          title: { ru: 'pick с K extends keyof T', en: 'pick with K extends keyof T' },
          description: {
            ru: 'Напишите `pick<T extends object, K extends keyof T>(obj: T, keys: readonly K[]): Pick<T, K>`. Результат — новый объект только с перечисленными ключами; ключ, которого в объекте нет (необязательное свойство), в результат не попадает. Исходный объект не меняется.',
            en: 'Write `pick<T extends object, K extends keyof T>(obj: T, keys: readonly K[]): Pick<T, K>`. The result is a new object with only the listed keys; a key missing from the object (an optional property) is not added. The input object is not changed.',
          },
          difficulty: 1,
          language: 'typescript',
          starter: `function pick(obj: any, keys: string[]): any {
  return obj;
}
`,
          solution: `function pick<T extends object, K extends keyof T>(obj: T, keys: readonly K[]): Pick<T, K> {
  const result = {} as Pick<T, K>;
  for (const key of keys) {
    if (key in obj) result[key] = obj[key];
  }
  return result;
}
`,
          tests: `
const user = { id: 1, name: 'Ann', email: 'ann@example.com' };

test('keeps only the listed keys', () => {
  expect(pick(user, ['id', 'name'])).toStrictEqual({ id: 1, name: 'Ann' });
});

test('returns a new object and leaves the input alone', () => {
  const picked = pick(user, ['email']);
  expect(picked).not.toBe(user);
  expect(user).toEqual({ id: 1, name: 'Ann', email: 'ann@example.com' });
});

test('skips keys that are absent', () => {
  const partial = { a: 1 };
  expect(Object.keys(pick(partial, ['a', 'b']))).toEqual(['a']);
});

test('constrains keys to keyof T', () => {
  expect(source).toMatch(/K\\s+extends\\s+keyof\\s+T/);
  expect(source).toMatch(/Pick<\\s*T\\s*,\\s*K\\s*>/);
});
`,
          hints: [
            {
              ru: 'Создайте `{} as Pick<T, K>` и копируйте `obj[key]` для каждого ключа, который есть в объекте (`key in obj`).',
              en: 'Create `{} as Pick<T, K>` and copy `obj[key]` for every key present in the object (`key in obj`).',
            },
          ],
        },
      ],
    },
    {
      id: 'generic-classes-and-interfaces',
      title: { ru: 'Обобщённые интерфейсы и классы', en: 'Generic interfaces and classes' },
      summary: {
        ru: 'Обобщённые интерфейсы, классы и контейнеры; типизированный event emitter на карте событий.',
        en: 'Generic interfaces, classes and containers; a typed event emitter built on an event map.',
      },
      sources: [
        { title: 'TypeScript Handbook — Generic Classes', url: `${H}/2/generics.html#generic-classes` },
        { title: 'TypeScript Handbook — Generic Object Types', url: `${H}/2/objects.html#generic-object-types` },
      ],
      quiz: [
        {
          id: 'static-member',
          kind: 'single',
          prompt: {
            ru: 'Почему `class Store<T> { static initial: T; }` не компилируется?',
            en: 'Why does `class Store<T> { static initial: T; }` not compile?',
          },
          options: [
            { id: 'a', text: { ru: 'Статический член один на класс, а `T` свой у каждого экземпляра', en: 'A static member exists once per class, while every instance has its own `T`' } },
            { id: 'b', text: { ru: 'Статические поля нельзя типизировать', en: 'Static fields cannot be typed' } },
            { id: 'c', text: { ru: 'Нужно добавить `readonly`', en: '`readonly` is required' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Компилятор сообщает «Static members cannot reference class type parameters». `Store<string>` и `Store<number>` разделяют одно статическое поле, и у него не может быть типа `T`.',
            en: 'The compiler reports "Static members cannot reference class type parameters". `Store<string>` and `Store<number>` share one static field, which cannot have type `T`.',
          },
          difficulty: 2,
        },
        {
          id: 'infer-class-arg',
          kind: 'single',
          prompt: {
            ru: 'Какой тип у `b`?\n\n```ts\nclass Box<T> { value?: T }\nconst b = new Box();\n```',
            en: 'What is the type of `b`?\n\n```ts\nclass Box<T> { value?: T }\nconst b = new Box();\n```',
          },
          options: [
            { id: 'a', text: '`Box<unknown>`' },
            { id: 'b', text: '`Box<any>`' },
            { id: 'c', text: '`Box<never>`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Конструктор не принимает `T`, вывести его не из чего, и параметр без значения по умолчанию становится `unknown`. Поэтому для пустых контейнеров пишут `new Box<string>()`.',
            en: 'The constructor does not take `T`, there is nothing to infer from, and a parameter without a default becomes `unknown`. That is why empty containers are written `new Box<string>()`.',
          },
          difficulty: 2,
        },
        {
          id: 'method-k',
          kind: 'single',
          prompt: {
            ru: 'Что потеряется, если объявить `on(event: keyof E, handler: (payload: E[keyof E]) => void)` вместо `on<K extends keyof E>(event: K, handler: (payload: E[K]) => void)`?',
            en: 'What is lost if `on(event: keyof E, handler: (payload: E[keyof E]) => void)` is declared instead of `on<K extends keyof E>(event: K, handler: (payload: E[K]) => void)`?',
          },
          options: [
            { id: 'a', text: { ru: 'Связь имени события с типом данных: обработчик получит объединение всех типов', en: 'The link between event name and payload: the handler gets a union of all payloads' } },
            { id: 'b', text: { ru: 'Проверка имени события', en: 'Checking of the event name' } },
            { id: 'c', text: { ru: 'Ничего, сигнатуры эквивалентны', en: 'Nothing, the signatures are equivalent' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Имя по-прежнему проверяется по `keyof E`, но тип данных больше не зависит от конкретного имени. Отдельный параметр `K` фиксирует выбранный ключ в каждом вызове.',
            en: 'The name is still checked against `keyof E`, but the payload type no longer depends on the specific name. A separate `K` parameter fixes the chosen key in each call.',
          },
          difficulty: 2,
        },
        {
          id: 'array-shorthand',
          kind: 'multiple',
          prompt: { ru: 'Какие записи обозначают один и тот же тип?', en: 'Which notations denote the same type?' },
          options: [
            { id: 'a', text: '`string[]`' },
            { id: 'b', text: '`Array<string>`' },
            { id: 'c', text: '`ReadonlyArray<string>`' },
            { id: 'd', text: '`[string]`' },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: '`string[]` — сокращение для `Array<string>`. `ReadonlyArray<string>` равен `readonly string[]` и лишён изменяющих методов, а `[string]` — кортеж из одного элемента.',
            en: '`string[]` is shorthand for `Array<string>`. `ReadonlyArray<string>` equals `readonly string[]` and lacks mutating methods, and `[string]` is a one-element tuple.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'typed-emitter',
          title: { ru: 'Типизированный event emitter', en: 'A typed event emitter' },
          description: {
            ru: 'Напишите класс `Emitter<TEvents extends Record<string, unknown>>` с методами:\n\n- `on<K extends keyof TEvents>(event: K, handler: (payload: TEvents[K]) => void): () => void` — подписка, возвращает функцию отписки;\n- `off<K extends keyof TEvents>(event: K, handler): void`;\n- `emit<K extends keyof TEvents>(event: K, payload: TEvents[K]): void` — вызывает обработчики в порядке подписки;\n- `listenerCount(event: keyof TEvents): number`.\n\nОтписка во время `emit` не должна ломать текущий обход: обработчики, подписанные на момент вызова `emit`, получают событие.',
            en: 'Write a class `Emitter<TEvents extends Record<string, unknown>>` with methods:\n\n- `on<K extends keyof TEvents>(event: K, handler: (payload: TEvents[K]) => void): () => void` — subscribes and returns an unsubscribe function;\n- `off<K extends keyof TEvents>(event: K, handler): void`;\n- `emit<K extends keyof TEvents>(event: K, payload: TEvents[K]): void` — calls handlers in subscription order;\n- `listenerCount(event: keyof TEvents): number`.\n\nUnsubscribing during `emit` must not break the current pass: handlers subscribed when `emit` was called receive the event.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `class Emitter<TEvents extends Record<string, unknown>> {
  on(event: string, handler: (payload: any) => void) {
    return () => {};
  }

  off(event: string, handler: (payload: any) => void) {}

  emit(event: string, payload: any) {}

  listenerCount(event: string) {
    return 0;
  }
}
`,
          solution: `class Emitter<TEvents extends Record<string, unknown>> {
  private handlers: { [K in keyof TEvents]?: Array<(payload: TEvents[K]) => void> } = {};

  on<K extends keyof TEvents>(event: K, handler: (payload: TEvents[K]) => void): () => void {
    (this.handlers[event] ??= []).push(handler);
    return () => this.off(event, handler);
  }

  off<K extends keyof TEvents>(event: K, handler: (payload: TEvents[K]) => void): void {
    this.handlers[event] = this.handlers[event]?.filter((current) => current !== handler);
  }

  emit<K extends keyof TEvents>(event: K, payload: TEvents[K]): void {
    for (const handler of [...(this.handlers[event] ?? [])]) handler(payload);
  }

  listenerCount(event: keyof TEvents): number {
    return this.handlers[event]?.length ?? 0;
  }
}
`,
          tests: `
test('delivers payloads to handlers of that event only', () => {
  const bus = new Emitter();
  const onLogin = fn();
  const onLogout = fn();
  bus.on('login', onLogin);
  bus.on('logout', onLogout);
  bus.emit('login', { userId: 'u1' });
  expect(onLogin).toHaveBeenCalledWith({ userId: 'u1' });
  expect(onLogout).not.toHaveBeenCalled();
});

test('calls handlers in subscription order', () => {
  const bus = new Emitter();
  const order = [];
  bus.on('tick', () => order.push('a'));
  bus.on('tick', () => order.push('b'));
  bus.emit('tick', 1);
  expect(order).toEqual(['a', 'b']);
});

test('on returns an unsubscribe function, off removes a handler', () => {
  const bus = new Emitter();
  const a = fn();
  const b = fn();
  const stop = bus.on('tick', a);
  bus.on('tick', b);
  expect(bus.listenerCount('tick')).toBe(2);
  stop();
  bus.off('tick', b);
  bus.emit('tick', 1);
  expect(a).not.toHaveBeenCalled();
  expect(b).not.toHaveBeenCalled();
  expect(bus.listenerCount('tick')).toBe(0);
});

test('unsubscribing during emit does not skip other handlers', () => {
  const bus = new Emitter();
  const second = fn();
  let stop = () => {};
  stop = bus.on('tick', () => stop());
  bus.on('tick', second);
  bus.emit('tick', 1);
  expect(second).toHaveBeenCalledTimes(1);
});

test('methods are keyed by K extends keyof TEvents', () => {
  expect(source).toMatch(/emit\\s*<\\s*K\\s+extends\\s+keyof\\s+TEvents\\s*>/);
  expect(source).toMatch(/TEvents\\[K\\]/);
});
`,
          hints: [
            {
              ru: 'Храните обработчики в объекте `{ [K in keyof TEvents]?: Array<(payload: TEvents[K]) => void> }`, а в `emit` обходите копию массива.',
              en: 'Store handlers in `{ [K in keyof TEvents]?: Array<(payload: TEvents[K]) => void> }` and iterate over a copy of the array in `emit`.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'constraint-vs-param',
      kind: 'single',
      prompt: {
        ru: 'Какая сигнатура сохраняет точный тип аргумента в результате?',
        en: 'Which signature keeps the exact argument type in the result?',
      },
      options: [
        { id: 'a', text: '`function f<T extends { id: string }>(x: T): T`' },
        { id: 'b', text: '`function f(x: { id: string }): { id: string }`' },
        { id: 'c', text: '`function f<T>(x: { id: string }): T`' },
      ],
      correct: ['a'],
      explanation: {
        ru: 'В a ограничение проверяет наличие `id`, а `T` переносит полный тип на выход. В b результат сужен до `{ id: string }`. В c `T` не связан с аргументом и выводится как `unknown` — параметр встречается один раз.',
        en: 'In a the constraint checks for `id` while `T` carries the full type out. In b the result is cut down to `{ id: string }`. In c `T` is not linked to the argument and is inferred as `unknown` — the parameter appears once.',
      },
      difficulty: 2,
    },
    {
      id: 'keyof-map',
      kind: 'multiple',
      prompt: {
        ru: 'Где пригодится связка `K extends keyof T` + `T[K]`?',
        en: 'Where does the `K extends keyof T` + `T[K]` pair help?',
      },
      options: [
        { id: 'a', text: { ru: 'Геттер свойства `get(obj, key)`', en: 'A property getter `get(obj, key)`' } },
        { id: 'b', text: { ru: 'Event emitter с картой событий', en: 'An event emitter with an event map' } },
        { id: 'c', text: { ru: 'Функция `pick(obj, keys)`', en: 'A `pick(obj, keys)` function' } },
        { id: 'd', text: { ru: 'Проверка, что строка — валидный email', en: 'Checking that a string is a valid email' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Во всех трёх случаях ключ выбирает тип связанного значения. Валидация email — проверка значения в рантайме, ключи объекта тут ни при чём.',
        en: 'In all three cases the key selects the type of the related value. Email validation is a runtime check of a value; object keys play no role.',
      },
      difficulty: 1,
    },
    {
      id: 'explicit-args',
      kind: 'single',
      prompt: {
        ru: 'Когда стоит явно передавать аргумент типа, например `useState<User | null>(null)`?',
        en: 'When should you pass a type argument explicitly, as in `useState<User | null>(null)`?',
      },
      options: [
        { id: 'a', text: { ru: 'Когда из аргументов выводится слишком узкий или бесполезный тип', en: 'When inference from the arguments gives a type that is too narrow or useless' } },
        { id: 'b', text: { ru: 'Всегда: вывод типов ненадёжен', en: 'Always: inference is unreliable' } },
        { id: 'c', text: { ru: 'Никогда: это отключает проверку', en: 'Never: it disables checking' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Из `null` выводится тип `null`, и состояние нельзя будет обновить пользователем. Явный аргумент задаёт нужный тип, а проверка аргументов по нему сохраняется.',
        en: 'From `null` the type `null` is inferred, and the state could never hold a user. An explicit argument sets the intended type, and the arguments are still checked against it.',
      },
      difficulty: 1,
    },
    {
      id: 'class-generic-default',
      kind: 'single',
      prompt: {
        ru: 'Какой тип у `e`?\n\n```ts\nclass Emitter<E extends Record<string, unknown> = Record<string, unknown>> {}\nconst e = new Emitter();\n```',
        en: 'What is the type of `e`?\n\n```ts\nclass Emitter<E extends Record<string, unknown> = Record<string, unknown>> {}\nconst e = new Emitter();\n```',
      },
      options: [
        { id: 'a', text: '`Emitter<Record<string, unknown>>`' },
        { id: 'b', text: '`Emitter<unknown>`' },
        { id: 'c', text: '`Emitter<{}>`' },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Вывести `E` не из чего, поэтому берётся значение по умолчанию. Без него получилось бы ограничение `Record<string, unknown>`: при неудачном выводе компилятор берёт ограничение, если оно есть, и `unknown`, если нет.',
        en: 'There is nothing to infer `E` from, so the default is used. Without it you would get the constraint `Record<string, unknown>`: when inference fails, the compiler falls back to the constraint if there is one and to `unknown` otherwise.',
      },
      difficulty: 3,
    },
  ],
};
