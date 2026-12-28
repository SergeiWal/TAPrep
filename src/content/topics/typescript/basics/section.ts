import type { SectionDef } from '../../../types';

const H = 'https://www.typescriptlang.org/docs/handbook';
const TT = 'https://www.totaltypescript.com/books/total-typescript-essentials';

export const basics: SectionDef = {
  id: 'basics',
  title: { ru: 'Основы и структурная типизация', en: 'Basics and structural typing' },
  summary: {
    ru: 'Как TypeScript сравнивает типы по форме, выводит типы и литералы, чем interface отличается от type, как типизировать функции и когда enum хуже union.',
    en: 'How TypeScript compares types by shape, infers types and literals, how interface differs from type, how to type functions and when an enum loses to a union.',
  },
  articles: [
    {
      id: 'structural-typing',
      title: { ru: 'Структурная типизация', en: 'Structural typing' },
      summary: {
        ru: 'Совместимость по форме, а не по имени; проверка лишних свойств у объектных литералов.',
        en: 'Compatibility by shape, not by name; excess property checks on object literals.',
      },
      sources: [
        { title: 'TypeScript Handbook — Type Compatibility', url: `${H}/type-compatibility.html` },
        { title: 'TypeScript Handbook — Object Types', url: `${H}/2/objects.html` },
      ],
      quiz: [
        {
          id: 'class-without-implements',
          kind: 'single',
          prompt: {
            ru: 'Скомпилируется ли вызов?\n\n```ts\ninterface Named { name: string }\nclass Dog { name = "Rex"; bark() {} }\nfunction greet(x: Named) {}\ngreet(new Dog());\n```',
            en: 'Does the call compile?\n\n```ts\ninterface Named { name: string }\nclass Dog { name = "Rex"; bark() {} }\nfunction greet(x: Named) {}\ngreet(new Dog());\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Да: у `Dog` есть `name: string`', en: 'Yes: `Dog` has `name: string`' } },
            { id: 'b', text: { ru: 'Нет: `Dog` не объявляет `implements Named`', en: 'No: `Dog` does not declare `implements Named`' } },
            { id: 'c', text: { ru: 'Нет: лишний метод `bark`', en: 'No: the extra `bark` method' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Совместимость структурная: достаточно иметь нужные свойства. `implements` лишь просит компилятор проверить класс заранее. Проверка лишних свойств касается только свежих объектных литералов, а не экземпляров классов.',
            en: 'Compatibility is structural: having the required properties is enough. `implements` only asks the compiler to check the class up front. Excess property checks apply to fresh object literals, not class instances.',
          },
          difficulty: 1,
        },
        {
          id: 'excess-literal',
          kind: 'multiple',
          prompt: {
            ru: 'Какие строки дают ошибку компиляции?\n\n```ts\ntype Opts = { color: string };\nfunction paint(o: Opts) {}\nconst a = { color: "red", size: 2 };\npaint(a);                          // 1\npaint({ color: "red", size: 2 });  // 2\nconst b: Opts = { colour: "red" }; // 3\nconst c: Opts = a;                 // 4\n```',
            en: 'Which lines fail to compile?\n\n```ts\ntype Opts = { color: string };\nfunction paint(o: Opts) {}\nconst a = { color: "red", size: 2 };\npaint(a);                          // 1\npaint({ color: "red", size: 2 });  // 2\nconst b: Opts = { colour: "red" }; // 3\nconst c: Opts = a;                 // 4\n```',
          },
          options: [
            { id: '1', text: '1' },
            { id: '2', text: '2' },
            { id: '3', text: '3' },
            { id: '4', text: '4' },
          ],
          correct: ['2', '3'],
          explanation: {
            ru: 'Строки 2 и 3 присваивают свежие литералы, поэтому срабатывает проверка лишних свойств (`size`, `colour`); в строке 3 к тому же нет `color`. В строках 1 и 4 передаётся переменная: лишнее свойство `size` допустимо.',
            en: 'Lines 2 and 3 assign fresh literals, so excess property checking applies (`size`, `colour`); line 3 also lacks `color`. Lines 1 and 4 pass a variable, where the extra `size` is allowed.',
          },
          difficulty: 2,
        },
        {
          id: 'private-nominal',
          kind: 'single',
          prompt: {
            ru: 'Почему здесь ошибка?\n\n```ts\nclass A { private id = 1 }\nclass B { private id = 1 }\nconst x: A = new B();\n```',
            en: 'Why is this an error?\n\n```ts\nclass A { private id = 1 }\nclass B { private id = 1 }\nconst x: A = new B();\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Приватные члены сравниваются по объявлению, а не по форме', en: 'Private members are compared by declaration, not by shape' } },
            { id: 'b', text: { ru: 'Классы всегда сравниваются по имени', en: 'Classes are always compared by name' } },
            { id: 'c', text: { ru: 'Приватные свойства недоступны, поэтому у `B` нет `id`', en: 'Private properties are inaccessible, so `B` has no `id`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Для `private` и `protected` TypeScript требует, чтобы член происходил из одного объявления. Без приватных членов классы сравнивались бы по форме, так что «всегда по имени» неверно.',
            en: 'For `private` and `protected` TypeScript requires the member to come from the same declaration. Without private members the classes would be compared by shape, so "always by name" is wrong.',
          },
          difficulty: 2,
        },
        {
          id: 'alias-not-distinct',
          kind: 'single',
          prompt: {
            ru: 'Что даст `type UserId = string; type OrderId = string;` при передаче `UserId` в функцию, ждущую `OrderId`?',
            en: 'Given `type UserId = string; type OrderId = string;`, what happens when a `UserId` is passed to a function expecting an `OrderId`?',
          },
          options: [
            { id: 'a', text: { ru: 'Ошибку: псевдонимы различаются по имени', en: 'An error: aliases differ by name' } },
            { id: 'b', text: { ru: 'Ошибки нет: псевдоним — лишь другое имя для `string`', en: 'No error: an alias is just another name for `string`' } },
            { id: 'c', text: { ru: 'Ошибку только при `strict`', en: 'An error only under `strict`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`type` не создаёт новый тип, а называет существующий. Чтобы различать идентификаторы, нужен бренд: `string & { __brand: "UserId" }`.',
            en: '`type` does not create a new type, it names an existing one. To tell identifiers apart you need a brand: `string & { __brand: "UserId" }`.',
          },
          difficulty: 1,
        },
        {
          id: 'fewer-params',
          kind: 'single',
          prompt: {
            ru: 'Присваивается ли `(x: number) => void` типу `(x: number, index: number) => void`?',
            en: 'Is `(x: number) => void` assignable to `(x: number, index: number) => void`?',
          },
          options: [
            { id: 'a', text: { ru: 'Да: функция может игнорировать лишние аргументы', en: 'Yes: a function may ignore extra arguments' } },
            { id: 'b', text: { ru: 'Нет: число параметров должно совпадать', en: 'No: the parameter count must match' } },
            { id: 'c', text: { ru: 'Только если второй параметр необязательный', en: 'Only if the second parameter is optional' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Функция с меньшим числом параметров безопасна: лишние аргументы она просто не читает. Поэтому `forEach` принимает колбэк с одним параметром.',
            en: 'A function with fewer parameters is safe: it simply does not read the extra arguments. That is why `forEach` accepts a one-parameter callback.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'inference-and-literals',
      title: { ru: 'Вывод типов и литеральные типы', en: 'Type inference and literal types' },
      summary: {
        ru: 'Где TypeScript выводит тип сам, как работает расширение литералов (widening), кортежи и readonly-массивы.',
        en: 'Where TypeScript infers a type by itself, how literal widening works, tuples and readonly arrays.',
      },
      sources: [
        { title: 'TypeScript Handbook — Everyday Types', url: `${H}/2/everyday-types.html` },
        { title: 'TypeScript Handbook — Type Inference', url: `${H}/type-inference.html` },
      ],
      quiz: [
        {
          id: 'widening',
          kind: 'single',
          prompt: {
            ru: 'Какой тип у `req.method`?\n\n```ts\nconst req = { method: "GET" };\n```',
            en: 'What is the type of `req.method`?\n\n```ts\nconst req = { method: "GET" };\n```',
          },
          options: [
            { id: 'a', text: '`"GET"`' },
            { id: 'b', text: '`string`' },
            { id: 'c', text: '`readonly "GET"`' },
          ],
          correct: ['b'],
          explanation: {
            ru: '`const` защищает только саму переменную; свойство объекта можно перезаписать, поэтому литерал расширяется до `string`. Чтобы сохранить `"GET"`, нужен `as const` или аннотация.',
            en: '`const` protects only the variable itself; the object property can be overwritten, so the literal widens to `string`. To keep `"GET"`, use `as const` or an annotation.',
          },
          difficulty: 1,
        },
        {
          id: 'as-const-effects',
          kind: 'multiple',
          prompt: {
            ru: 'Что делает `as const` с `{ sizes: [12, 16] }`?',
            en: 'What does `as const` do to `{ sizes: [12, 16] }`?',
          },
          options: [
            { id: 'a', text: { ru: 'Делает свойства `readonly`', en: 'Makes properties `readonly`' } },
            { id: 'b', text: { ru: 'Превращает массив в `readonly`-кортеж `readonly [12, 16]`', en: 'Turns the array into the `readonly` tuple `readonly [12, 16]`' } },
            { id: 'c', text: { ru: 'Замораживает объект в рантайме, как `Object.freeze`', en: 'Freezes the object at runtime like `Object.freeze`' } },
            { id: 'd', text: { ru: 'Запрещает расширение литералов', en: 'Prevents literal widening' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: '`as const` влияет только на выведенный тип: литералы, `readonly` и кортежи. В JavaScript от него ничего не остаётся, объект по-прежнему можно изменить.',
            en: '`as const` affects only the inferred type: literals, `readonly` and tuples. Nothing of it remains in JavaScript; the object can still be mutated.',
          },
          difficulty: 1,
        },
        {
          id: 'tuple-inference',
          kind: 'single',
          prompt: {
            ru: 'Какой тип у `pair`?\n\n```ts\nconst pair = [1, "a"];\n```',
            en: 'What is the type of `pair`?\n\n```ts\nconst pair = [1, "a"];\n```',
          },
          options: [
            { id: 'a', text: '`[number, string]`' },
            { id: 'b', text: '`(string | number)[]`' },
            { id: 'c', text: '`readonly [1, "a"]`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Литерал массива выводится как массив с объединением типов элементов. Кортеж получается с аннотацией `[number, string]` или с `as const` (тогда `readonly [1, "a"]`).',
            en: 'An array literal is inferred as an array of the union of its element types. A tuple needs the annotation `[number, string]` or `as const` (which gives `readonly [1, "a"]`).',
          },
          difficulty: 1,
        },
        {
          id: 'readonly-assign',
          kind: 'single',
          prompt: {
            ru: 'Какое присваивание запрещено?\n\n```ts\nlet m: string[] = [];\nlet r: readonly string[] = [];\n```',
            en: 'Which assignment is forbidden?\n\n```ts\nlet m: string[] = [];\nlet r: readonly string[] = [];\n```',
          },
          options: [
            { id: 'a', text: '`r = m`' },
            { id: 'b', text: '`m = r`' },
            { id: 'c', text: { ru: 'Оба разрешены', en: 'Both are allowed' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'У `readonly string[]` нет `push` и других изменяющих методов, поэтому он не может считаться изменяемым массивом. Изменяемый массив безопасно рассматривать как readonly.',
            en: '`readonly string[]` lacks `push` and the other mutating methods, so it cannot pass as a mutable array. A mutable array is safely viewed as readonly.',
          },
          difficulty: 2,
        },
        {
          id: 'contextual',
          kind: 'single',
          prompt: {
            ru: 'Откуда TypeScript берёт тип `n` в `["a", "b"].map((n) => n.length)`?',
            en: 'Where does TypeScript get the type of `n` in `["a", "b"].map((n) => n.length)`?',
          },
          options: [
            { id: 'a', text: { ru: 'Из контекста: сигнатуры `map` у `string[]`', en: 'From context: the signature of `map` on `string[]`' } },
            { id: 'b', text: { ru: 'Это `any`, так как нет аннотации', en: 'It is `any` because there is no annotation' } },
            { id: 'c', text: { ru: 'Из использования `n.length` внутри тела', en: 'From the use of `n.length` in the body' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Это контекстная типизация: ожидаемый тип колбэка задаёт тип параметра. TypeScript не выводит типы параметров из того, как они используются в теле.',
            en: 'This is contextual typing: the expected callback type sets the parameter type. TypeScript does not infer parameter types from how they are used in the body.',
          },
          difficulty: 1,
        },
      ],
    },
    {
      id: 'interfaces-vs-type-aliases',
      title: { ru: 'interface и type', en: 'Interfaces and type aliases' },
      summary: {
        ru: 'Объединения и пересечения, extends против &, слияние объявлений и правило выбора.',
        en: 'Unions and intersections, extends versus &, declaration merging and how to choose.',
      },
      sources: [
        { title: 'TypeScript Handbook — Everyday Types', url: `${H}/2/everyday-types.html#differences-between-type-aliases-and-interfaces` },
        { title: 'Total TypeScript — Type vs Interface', url: 'https://www.totaltypescript.com/type-vs-interface-which-should-you-use' },
      ],
      quiz: [
        {
          id: 'type-only',
          kind: 'multiple',
          prompt: { ru: 'Что можно выразить через `type`, но нельзя через `interface`?', en: 'What can a `type` express that an `interface` cannot?' },
          options: [
            { id: 'a', text: { ru: 'Объединение `"a" | "b"`', en: 'A union `"a" | "b"`' } },
            { id: 'b', text: { ru: 'Кортеж `[number, string]`', en: 'A tuple `[number, string]`' } },
            { id: 'c', text: { ru: 'Форму объекта с методами', en: 'An object shape with methods' } },
            { id: 'd', text: { ru: 'Mapped type `{ [K in Keys]: boolean }`', en: 'A mapped type `{ [K in Keys]: boolean }`' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Interface описывает только объектные формы (включая методы и сигнатуры вызова). Объединения, кортежи и mapped types доступны лишь псевдонимам.',
            en: 'An interface describes only object shapes (methods and call signatures included). Unions, tuples and mapped types are available only to aliases.',
          },
          difficulty: 1,
        },
        {
          id: 'intersection-conflict',
          kind: 'single',
          prompt: {
            ru: 'Какой тип у `C["id"]`?\n\n```ts\ntype A = { id: string };\ntype C = A & { id: number };\n```',
            en: 'What is `C["id"]`?\n\n```ts\ntype A = { id: string };\ntype C = A & { id: number };\n```',
          },
          options: [
            { id: 'a', text: '`string | number`' },
            { id: 'b', text: '`never`' },
            { id: 'c', text: '`number`' },
            { id: 'd', text: { ru: 'Ошибка компиляции в объявлении `C`', en: 'A compile error at the declaration of `C`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Пересечение объединяет требования: `id` должен быть и `string`, и `number` одновременно, а таких значений нет — `never`. Ошибки в объявлении нет; с `interface ... extends` она была бы.',
            en: 'An intersection combines requirements: `id` must be both `string` and `number`, and no such value exists — `never`. There is no error at the declaration; with `interface ... extends` there would be.',
          },
          difficulty: 2,
        },
        {
          id: 'merging',
          kind: 'single',
          prompt: {
            ru: 'Что произойдёт?\n\n```ts\ninterface Box { width: number }\ninterface Box { height: number }\nconst b: Box = { width: 1 };\n```',
            en: 'What happens?\n\n```ts\ninterface Box { width: number }\ninterface Box { height: number }\nconst b: Box = { width: 1 };\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Ошибка: повторное объявление `Box`', en: 'Error: duplicate declaration of `Box`' } },
            { id: 'b', text: { ru: 'Ошибка: нет свойства `height`', en: 'Error: property `height` is missing' } },
            { id: 'c', text: { ru: 'Компилируется: второе объявление заменило первое', en: 'Compiles: the second declaration replaced the first' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Интерфейсы с одним именем сливаются в `{ width: number; height: number }`, поэтому литералу не хватает `height`. Повторный `type Box` действительно дал бы ошибку дубликата.',
            en: 'Interfaces with the same name merge into `{ width: number; height: number }`, so the literal lacks `height`. A second `type Box` would indeed be a duplicate error.',
          },
          difficulty: 1,
        },
        {
          id: 'union-access',
          kind: 'single',
          prompt: {
            ru: 'Почему ошибка?\n\n```ts\ntype S = { kind: "a"; x: number } | { kind: "b"; y: string };\nfunction f(s: S) { return s.x; }\n```',
            en: 'Why is this an error?\n\n```ts\ntype S = { kind: "a"; x: number } | { kind: "b"; y: string };\nfunction f(s: S) { return s.x; }\n```',
          },
          options: [
            { id: 'a', text: { ru: 'У объединения доступны только общие свойства, пока тип не сужен', en: 'Only shared properties are accessible on a union until it is narrowed' } },
            { id: 'b', text: { ru: 'Объединения объектов запрещены', en: 'Unions of objects are not allowed' } },
            { id: 'c', text: { ru: '`x` нужно объявить необязательным в обоих вариантах', en: '`x` must be declared optional in both members' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Значение может оказаться вариантом `b`, где `x` нет. После проверки `if (s.kind === "a")` обращение к `s.x` станет допустимым.',
            en: 'The value may be the `b` member, which has no `x`. After `if (s.kind === "a")` accessing `s.x` becomes valid.',
          },
          difficulty: 1,
        },
      ],
    },
    {
      id: 'functions-and-overloads',
      title: { ru: 'Функции и перегрузки', en: 'Functions and overloads' },
      summary: {
        ru: 'Типы функций, необязательные и rest-параметры, параметр this, void и перегрузки сигнатур.',
        en: 'Function types, optional and rest parameters, the this parameter, void and overload signatures.',
      },
      sources: [{ title: 'TypeScript Handbook — More on Functions', url: `${H}/2/functions.html` }],
      quiz: [
        {
          id: 'implementation-hidden',
          kind: 'single',
          prompt: {
            ru: 'Скомпилируется ли последняя строка?\n\n```ts\nfunction len(s: string): number;\nfunction len(a: unknown[]): number;\nfunction len(x: string | unknown[]) { return x.length; }\ndeclare const v: string | number[];\nlen(v);\n```',
            en: 'Does the last line compile?\n\n```ts\nfunction len(s: string): number;\nfunction len(a: unknown[]): number;\nfunction len(x: string | unknown[]) { return x.length; }\ndeclare const v: string | number[];\nlen(v);\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Да: реализация принимает `string | unknown[]`', en: 'Yes: the implementation accepts `string | unknown[]`' } },
            { id: 'b', text: { ru: 'Нет: сигнатура реализации снаружи не видна, ни одна перегрузка не подходит', en: 'No: the implementation signature is not visible, and no overload matches' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Вызывающий код видит только перегрузки. Ни `string`, ни `unknown[]` не принимает объединение целиком. Здесь лучше одна сигнатура `len(x: string | unknown[])` без перегрузок.',
            en: 'Callers see only the overloads. Neither `string` nor `unknown[]` accepts the whole union. A single signature `len(x: string | unknown[])` without overloads is better here.',
          },
          difficulty: 2,
        },
        {
          id: 'void-callback',
          kind: 'single',
          prompt: {
            ru: 'Почему компилируется `const f: () => void = () => 42;`?',
            en: 'Why does `const f: () => void = () => 42;` compile?',
          },
          options: [
            { id: 'a', text: { ru: 'Тип `() => void` означает «результат игнорируется», а не «ничего не возвращает»', en: 'The type `() => void` means "the result is ignored", not "returns nothing"' } },
            { id: 'b', text: { ru: '`42` неявно приводится к `undefined`', en: '`42` is implicitly converted to `undefined`' } },
            { id: 'c', text: { ru: 'Это ошибка, просто не в строгом режиме', en: 'It is an error, just not in strict mode' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Контекстный тип `void` разрешает возвращать что угодно, иначе нельзя было бы передать `x => arr.push(x)` в `forEach`. А функция-объявление с аннотацией `: void` вернуть `42` уже не может.',
            en: 'A contextual `void` return allows returning anything; otherwise you could not pass `x => arr.push(x)` to `forEach`. A function declaration annotated `: void`, however, cannot return `42`.',
          },
          difficulty: 2,
        },
        {
          id: 'overload-order',
          kind: 'single',
          prompt: {
            ru: 'Какой тип у `r`?\n\n```ts\nfunction f(x: unknown): string;\nfunction f(x: number): number;\nfunction f(x: unknown) { return x; }\nconst r = f(1);\n```',
            en: 'What is the type of `r`?\n\n```ts\nfunction f(x: unknown): string;\nfunction f(x: number): number;\nfunction f(x: unknown) { return x; }\nconst r = f(1);\n```',
          },
          options: [
            { id: 'a', text: '`number`' },
            { id: 'b', text: '`string`' },
            { id: 'c', text: '`string | number`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Перегрузки проверяются сверху вниз, побеждает первая подходящая. `unknown` принимает `1`, поэтому выбирается `string`, а вторая перегрузка недостижима. Конкретные перегрузки ставят выше общих.',
            en: 'Overloads are tried top to bottom and the first match wins. `unknown` accepts `1`, so `string` is picked and the second overload is unreachable. Specific overloads go above general ones.',
          },
          difficulty: 2,
        },
        {
          id: 'this-param',
          kind: 'multiple',
          prompt: {
            ru: 'Что верно про `function handler(this: HTMLElement, e: Event) {}`?',
            en: 'What is true about `function handler(this: HTMLElement, e: Event) {}`?',
          },
          options: [
            { id: 'a', text: { ru: 'После компиляции у функции один параметр `e`', en: 'After compilation the function has one parameter, `e`' } },
            { id: 'b', text: { ru: 'Вызов `handler(event)` без контекста — ошибка компиляции', en: 'Calling `handler(event)` without a context is a compile error' } },
            { id: 'c', text: { ru: 'Так же можно написать стрелочную функцию', en: 'An arrow function can be written the same way' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Параметр `this` только описывает контекст и стирается. Вызов без подходящего `this` даёт ошибку, так как контекст будет `undefined`. У стрелочных функций параметра `this` быть не может: они берут его лексически.',
            en: 'The `this` parameter only describes the context and is erased. A call without a matching `this` is an error because the context would be `undefined`. Arrow functions cannot declare `this`: they take it lexically.',
          },
          difficulty: 2,
        },
        {
          id: 'when-overloads',
          kind: 'single',
          prompt: { ru: 'Когда перегрузки действительно нужны?', en: 'When are overloads actually needed?' },
          options: [
            { id: 'a', text: { ru: 'Когда тип результата зависит от аргумента нерегулярно и это не выразить дженериком', en: 'When the result type depends on the argument irregularly and a generic cannot express it' } },
            { id: 'b', text: { ru: 'Всегда, когда параметр принимает несколько типов', en: 'Whenever a parameter accepts several types' } },
            { id: 'c', text: { ru: 'Чтобы в рантайме было несколько реализаций', en: 'To have several implementations at runtime' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Если результат от типа аргумента не зависит, хватает объединения; если повторяет его — дженерика. Реализация в рантайме всегда одна.',
            en: 'If the result does not depend on the argument type, a union is enough; if it mirrors it, a generic. There is always one runtime implementation.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'parse-input-overloads',
          title: { ru: 'Перегрузки parseInput', en: 'parseInput overloads' },
          description: {
            ru: 'Напишите `parseInput` с тремя перегрузками:\n\n- `parseInput(value: string): number`\n- `parseInput(value: string[]): number[]`\n- `parseInput(value: null): null`\n\nи одной реализацией. Строка превращается в число через `Number`; если результат `NaN`, бросьте `TypeError` с сообщением `Not a number: <value>`. Массив обрабатывается поэлементно, `null` возвращается как есть.',
            en: 'Write `parseInput` with three overloads:\n\n- `parseInput(value: string): number`\n- `parseInput(value: string[]): number[]`\n- `parseInput(value: null): null`\n\nand one implementation. A string becomes a number via `Number`; if the result is `NaN`, throw a `TypeError` with the message `Not a number: <value>`. An array is converted element by element, `null` is returned as is.',
          },
          difficulty: 1,
          language: 'typescript',
          starter: 'function parseInput(value: string | string[] | null): any {\n  // your code\n}\n',
          solution: `function parseInput(value: string): number;
function parseInput(value: string[]): number[];
function parseInput(value: null): null;
function parseInput(value: string | string[] | null): number | number[] | null {
  if (value === null) return null;
  if (Array.isArray(value)) return value.map((item) => parseInput(item));
  const parsed = Number(value);
  if (Number.isNaN(parsed)) throw new TypeError(\`Not a number: \${value}\`);
  return parsed;
}
`,
          tests: `
test('parses a string', () => {
  expect(parseInput('42')).toBe(42);
});

test('parses an array', () => {
  expect(parseInput(['1', '2.5'])).toEqual([1, 2.5]);
});

test('keeps null', () => {
  expect(parseInput(null)).toBeNull();
});

test('throws on invalid input', () => {
  expect(() => parseInput('abc')).toThrow('Not a number: abc');
  expect(() => parseInput(['1', 'x'])).toThrow(TypeError);
});

test('declares the three overload signatures', () => {
  expect(source).toMatch(/function\\s+parseInput\\s*\\(\\s*value\\s*:\\s*string\\s*\\)\\s*:\\s*number\\s*;/);
  expect(source).toMatch(/function\\s+parseInput\\s*\\(\\s*value\\s*:\\s*string\\[\\]\\s*\\)\\s*:\\s*number\\[\\]\\s*;/);
  expect(source).toMatch(/function\\s+parseInput\\s*\\(\\s*value\\s*:\\s*null\\s*\\)\\s*:\\s*null\\s*;/);
});
`,
          hints: [
            {
              ru: 'Сигнатуры перегрузок заканчиваются `;` и идут прямо перед реализацией с объединением в параметре.',
              en: 'Overload signatures end with `;` and come right before the implementation, whose parameter is a union.',
            },
          ],
        },
      ],
    },
    {
      id: 'enums-vs-unions',
      title: { ru: 'enum и объединения литералов', en: 'Enums versus literal unions' },
      summary: {
        ru: 'Что enum порождает в рантайме, const enum, объекты as const и почему чаще выбирают union.',
        en: 'What an enum emits at runtime, const enums, as const objects and why a union is usually preferred.',
      },
      sources: [
        { title: 'TypeScript Handbook — Enums', url: `${H}/enums.html` },
        { title: 'Total TypeScript Essentials — TypeScript-only Features', url: `${TT}/typescript-only-features` },
      ],
      quiz: [
        {
          id: 'reverse-mapping',
          kind: 'single',
          prompt: {
            ru: 'Что вернёт `Direction[1]`?\n\n```ts\nenum Direction { Up, Down }\n```',
            en: 'What does `Direction[1]` return?\n\n```ts\nenum Direction { Up, Down }\n```',
          },
          options: [
            { id: 'a', text: '`"Down"`' },
            { id: 'b', text: '`1`' },
            { id: 'c', text: '`undefined`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Числовой enum компилируется в объект с обратным отображением: `Direction[Direction["Down"] = 1] = "Down"`. У строковых enum обратного отображения нет.',
            en: 'A numeric enum compiles to an object with a reverse mapping: `Direction[Direction["Down"] = 1] = "Down"`. String enums have no reverse mapping.',
          },
          difficulty: 1,
        },
        {
          id: 'string-enum-literal',
          kind: 'single',
          prompt: {
            ru: 'Скомпилируется ли `setStatus("active")`?\n\n```ts\nenum Status { Active = "active" }\nfunction setStatus(s: Status) {}\n```',
            en: 'Does `setStatus("active")` compile?\n\n```ts\nenum Status { Active = "active" }\nfunction setStatus(s: Status) {}\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Да: значение совпадает', en: 'Yes: the value matches' } },
            { id: 'b', text: { ru: 'Нет: строковый enum принимает только свои члены', en: 'No: a string enum accepts only its own members' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Строковые enum ведут себя номинально: нужен `Status.Active`. Объединение `"active" | ...` или объект `as const` приняли бы строку напрямую.',
            en: 'String enums behave nominally: you need `Status.Active`. A union `"active" | ...` or an `as const` object would accept the string directly.',
          },
          difficulty: 1,
        },
        {
          id: 'erasable',
          kind: 'multiple',
          prompt: {
            ru: 'Что из этого не стирается простым удалением типов и требует генерации кода?',
            en: 'Which of these cannot be removed by simply stripping types and requires generated code?',
          },
          options: [
            { id: 'a', text: '`enum Color { Red }`' },
            { id: 'b', text: '`type Color = "red" | "blue"`' },
            { id: 'c', text: '`const Color = { Red: "red" } as const`' },
            { id: 'd', text: '`class P { constructor(private x: number) {} }`' },
          ],
          correct: ['a', 'd'],
          explanation: {
            ru: 'Enum порождает объект, а parameter property — присваивание `this.x = x`. Псевдоним типа и `as const` просто удаляются. Именно такие конструкции запрещает флаг `erasableSyntaxOnly`.',
            en: 'An enum emits an object and a parameter property emits `this.x = x`. A type alias and `as const` are simply deleted. These are the constructs the `erasableSyntaxOnly` flag forbids.',
          },
          difficulty: 2,
        },
        {
          id: 'derive-union',
          kind: 'single',
          prompt: {
            ru: 'Какой тип даёт `(typeof Role)[keyof typeof Role]`?\n\n```ts\nconst Role = { Admin: "admin", User: "user" } as const;\n```',
            en: 'What type does `(typeof Role)[keyof typeof Role]` give?\n\n```ts\nconst Role = { Admin: "admin", User: "user" } as const;\n```',
          },
          options: [
            { id: 'a', text: '`"Admin" | "User"`' },
            { id: 'b', text: '`"admin" | "user"`' },
            { id: 'c', text: '`string`' },
          ],
          correct: ['b'],
          explanation: {
            ru: '`keyof typeof Role` — ключи `"Admin" | "User"`, индексный доступ по ним даёт значения. Без `as const` значения расширились бы до `string`.',
            en: '`keyof typeof Role` gives the keys `"Admin" | "User"`, and indexing by them gives the values. Without `as const` the values would widen to `string`.',
          },
          difficulty: 2,
        },
        {
          id: 'const-enum',
          kind: 'single',
          prompt: { ru: 'Чем рискован `const enum`?', en: 'What is risky about `const enum`?' },
          options: [
            { id: 'a', text: { ru: 'Его значения подставляются при компиляции, что ломается при пофайловой компиляции (`isolatedModules`) и в публичных `.d.ts`', en: 'Its values are inlined at compile time, which breaks under per-file compilation (`isolatedModules`) and in published `.d.ts` files' } },
            { id: 'b', text: { ru: 'Он медленнее обычного enum в рантайме', en: 'It is slower than a regular enum at runtime' } },
            { id: 'c', text: { ru: 'Он не поддерживает строковые значения', en: 'It does not support string values' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Чтобы подставить значение, компилятору нужно видеть объявление enum в другом файле. Инструменты, компилирующие файлы по одному (Babel, esbuild, SWC), этого не могут. Строковые значения `const enum` поддерживает.',
            en: 'To inline a value the compiler must see the enum declaration in another file. Tools that compile one file at a time (Babel, esbuild, SWC) cannot. `const enum` does support string values.',
          },
          difficulty: 3,
        },
      ],
      tasks: [
        {
          id: 'enum-to-const-object',
          title: { ru: 'enum → объект as const', en: 'enum → as const object' },
          description: {
            ru: 'Перепишите код без `enum`:\n\n- `Role` — объект `as const` с ключами `Admin`, `Editor`, `Viewer` и значениями `"admin"`, `"editor"`, `"viewer"`;\n- тип `Role` — объединение значений, выведенное из объекта;\n- `ROLES` — массив всех значений в порядке объявления;\n- `isRole(value: unknown): value is Role`;\n- `canEdit(role: Role): boolean` — `true` для `admin` и `editor`.\n\nСлово `enum` в коде встречаться не должно.',
            en: 'Rewrite the code without `enum`:\n\n- `Role` — an `as const` object with keys `Admin`, `Editor`, `Viewer` and values `"admin"`, `"editor"`, `"viewer"`;\n- the type `Role` — the union of values derived from the object;\n- `ROLES` — an array of all values in declaration order;\n- `isRole(value: unknown): value is Role`;\n- `canEdit(role: Role): boolean` — `true` for `admin` and `editor`.\n\nThe word `enum` must not appear in the code.',
          },
          difficulty: 1,
          language: 'typescript',
          starter: `enum Role {
  Admin = 'admin',
  Editor = 'editor',
  Viewer = 'viewer',
}

function isRole(value: unknown): value is Role {
  return Object.values(Role).includes(value as Role);
}

function canEdit(role: Role): boolean {
  return role === Role.Admin || role === Role.Editor;
}
`,
          solution: `const Role = {
  Admin: 'admin',
  Editor: 'editor',
  Viewer: 'viewer',
} as const;

type Role = (typeof Role)[keyof typeof Role];

const ROLES = Object.values(Role);

function isRole(value: unknown): value is Role {
  return typeof value === 'string' && (ROLES as readonly string[]).includes(value);
}

function canEdit(role: Role): boolean {
  return role === Role.Admin || role === Role.Editor;
}
`,
          tests: `
test('Role keeps the same values', () => {
  expect(Role.Admin).toBe('admin');
  expect(Role.Viewer).toBe('viewer');
});

test('ROLES lists every value in order', () => {
  expect(ROLES).toEqual(['admin', 'editor', 'viewer']);
});

test('isRole narrows unknown input', () => {
  expect(isRole('editor')).toBe(true);
  expect(isRole('root')).toBe(false);
  expect(isRole(42)).toBe(false);
  expect(isRole(null)).toBe(false);
});

test('canEdit accepts plain string literals', () => {
  expect(canEdit('admin')).toBe(true);
  expect(canEdit(Role.Editor)).toBe(true);
  expect(canEdit('viewer')).toBe(false);
});

test('uses as const and no enum', () => {
  expect(source).toMatch(/as\\s+const/);
  expect(source).not.toMatch(/\\benum\\b/);
  expect(source).toMatch(/keyof\\s+typeof\\s+Role/);
});
`,
          hints: [
            {
              ru: 'Тип выводится как `(typeof Role)[keyof typeof Role]`; константа и тип могут называться одинаково.',
              en: 'Derive the type as `(typeof Role)[keyof typeof Role]`; the constant and the type may share a name.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'union-vs-overloads-call',
      kind: 'single',
      prompt: {
        ru: 'Есть `declare const input: string | string[]`. Какая форма функции позволит вызвать `f(input)`?',
        en: 'Given `declare const input: string | string[]`, which function form allows calling `f(input)`?',
      },
      options: [
        { id: 'a', text: '`function f(x: string): void; function f(x: string[]): void;`' },
        { id: 'b', text: '`function f(x: string | string[]): void`' },
        { id: 'c', text: { ru: 'Обе', en: 'Both' } },
      ],
      correct: ['b'],
      explanation: {
        ru: 'С перегрузками аргумент должен подойти хотя бы под одну сигнатуру целиком, а объединение не подходит ни под одну. Параметр-объединение принимает его напрямую.',
        en: 'With overloads the argument must fit at least one signature entirely, and the union fits none. A union parameter accepts it directly.',
      },
      difficulty: 2,
    },
    {
      id: 'literal-to-union-param',
      kind: 'multiple',
      prompt: {
        ru: 'Функция принимает `method: "GET" | "POST"`. Какие объявления `req` позволят вызвать `send(req.method)` без ошибки?',
        en: 'A function takes `method: "GET" | "POST"`. Which declarations of `req` allow `send(req.method)` without an error?',
      },
      options: [
        { id: 'a', text: '`const req = { method: "GET" };`' },
        { id: 'b', text: '`const req = { method: "GET" } as const;`' },
        { id: 'c', text: '`const req: { method: "GET" | "POST" } = { method: "GET" };`' },
        { id: 'd', text: '`let req = { method: "GET" as const };`' },
      ],
      correct: ['b', 'c', 'd'],
      explanation: {
        ru: 'В варианте a свойство расширяется до `string`. `as const` на объекте или на значении сохраняет литерал, аннотация задаёт нужный тип явно. `let` у переменной не мешает: литерал зафиксирован на уровне свойства.',
        en: 'In option a the property widens to `string`. `as const` on the object or on the value keeps the literal, and the annotation sets the type explicitly. `let` on the variable does not matter: the literal is fixed at the property level.',
      },
      difficulty: 2,
    },
    {
      id: 'shape-and-enum',
      kind: 'single',
      prompt: {
        ru: 'Почему строковый enum выбивается из структурной типизации TypeScript?',
        en: 'Why does a string enum stand out from TypeScript’s structural typing?',
      },
      options: [
        { id: 'a', text: { ru: 'Его члены совместимы только сами с собой, даже если строка совпадает', en: 'Its members are compatible only with themselves, even when the string matches' } },
        { id: 'b', text: { ru: 'Он полностью стирается при компиляции', en: 'It is fully erased at compile time' } },
        { id: 'c', text: { ru: 'Он совместим с любым `string`', en: 'It is compatible with any `string`' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Обычно совпадение значения означает совместимость, но `"active"` не присваивается `Status.Active`. Enum при этом не стирается: от него остаётся объект.',
        en: 'Normally a matching value means compatibility, but `"active"` is not assignable to `Status.Active`. And an enum is not erased: an object remains.',
      },
      difficulty: 2,
    },
    {
      id: 'interface-callable',
      kind: 'multiple',
      prompt: {
        ru: 'Какие объявления описывают функцию `(n: number) => string`, у которой есть свойство `cache: Map<number, string>`?',
        en: 'Which declarations describe a function `(n: number) => string` that also has a `cache: Map<number, string>` property?',
      },
      options: [
        { id: 'a', text: '`interface F { (n: number): string; cache: Map<number, string> }`' },
        { id: 'b', text: '`type F = { (n: number): string; cache: Map<number, string> }`' },
        { id: 'c', text: '`type F = ((n: number) => string) & { cache: Map<number, string> }`' },
        { id: 'd', text: '`type F = (n: number) => string | { cache: Map<number, string> }`' },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Сигнатура вызова работает и в interface, и в объектном type; пересечение функции с объектом даёт то же самое. Вариант d — функция, возвращающая `string | { cache }`: `|` относится к типу результата.',
        en: 'A call signature works in both an interface and an object type; intersecting a function with an object gives the same thing. Option d is a function returning `string | { cache }`: the `|` binds to the return type.',
      },
      difficulty: 3,
    },
  ],
};
