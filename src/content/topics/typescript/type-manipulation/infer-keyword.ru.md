## Объявить переменную внутри проверки

`infer` вводит новую переменную типа в ветке `extends` условного типа. Компилятор сопоставляет проверяемый тип с шаблоном и, если сопоставление удалось, связывает переменную с найденной частью:

```ts
type ElementOf<T> = T extends (infer E)[] ? E : never;

type A = ElementOf<string[]>;          // string
type B = ElementOf<(number | null)[]>; // number | null
type C = ElementOf<string>;            // never
```

Переменная `E` доступна только в ветке «истина». В ветке «ложь» её нет: сопоставление не состоялось.

## Типичные позиции

`infer` можно поставить в любую часть типа:

```ts
type Return<F> = F extends (...args: any[]) => infer R ? R : never;
type Params<F> = F extends (...args: infer P) => any ? P : never;
type Unpromise<T> = T extends Promise<infer V> ? V : T;
type FirstArg<F> = F extends (first: infer A, ...rest: any[]) => any ? A : never;
type Head<T> = T extends [infer H, ...unknown[]] ? H : never;
type Last<T> = T extends [...unknown[], infer L] ? L : never;
```

Так устроены встроенные `ReturnType`, `Parameters`, `InstanceType`, `ConstructorParameters` — их определения в `lib.es5.d.ts` почти дословно совпадают со строками выше.

## Несколько `infer` и строки

В одном шаблоне может быть несколько переменных. С template literal types `infer` разбирает строки:

```ts
type Split<S> = S extends `${infer Head}.${infer Tail}` ? [Head, Tail] : [S];

type P = Split<'user.name'>;     // ['user', 'name']
type Q = Split<'a.b.c'>;         // ['a', 'b.c'] — первый infer берёт кратчайшее совпадение
```

## Ограничение `infer ... extends`

С TypeScript 4.7 переменной можно сразу задать ограничение. Сопоставление удастся, только если найденная часть ему удовлетворяет:

```ts
type FirstString<T> = T extends [infer S extends string, ...unknown[]] ? S : never;

type A = FirstString<['a', 1]>; // 'a'
type B = FirstString<[1, 'a']>; // never
```

Без ограничения пришлось бы писать вложенный условный тип: `T extends [infer S, ...unknown[]] ? (S extends string ? S : never) : never`. Ограничение полезно и для строк: `` S extends `${infer N extends number}` ? N : never `` превращает `'42'` в число `42`.

## Несколько кандидатов: объединение или пересечение

Если одна переменная встречается в нескольких местах, компилятор собирает кандидатов. В ковариантных позициях (свойства, результат) получается объединение, в контравариантных (параметры функций) — пересечение:

```ts
type Co<T> = T extends { a: infer U; b: infer U } ? U : never;
type X = Co<{ a: string; b: number }>; // string | number

type Contra<T> = T extends { a: (x: infer U) => void; b: (x: infer U) => void } ? U : never;
type Y = Contra<{ a: (x: { id: 1 }) => void; b: (x: { name: 'a' }) => void }>; // { id: 1 } & { name: 'a' }
```

На втором правиле построен известный приём `UnionToIntersection`.

## Перегруженные функции

Для перегруженной функции `infer` смотрит на **последнюю** сигнатуру. `ReturnType<typeof parse>` вернёт результат последней перегрузки, а не объединение всех.

| Что извлечь | Шаблон |
|---|---|
| Элемент массива | `T extends (infer E)[]` или `readonly (infer E)[]` |
| Результат функции | `T extends (...args: any) => infer R` |
| Параметры | `T extends (...args: infer P) => any` |
| Значение промиса | `T extends PromiseLike<infer V>` |
| Часть строки | `` T extends `${infer A}-${infer B}` `` |

## Что спрашивают на собеседовании

- Как реализован `ReturnType` и где в нём `infer`?
- Почему переменная `infer` недоступна в ветке «ложь»?
- Что делает `infer U extends string`?
- Что вернёт `ReturnType` для перегруженной функции?
