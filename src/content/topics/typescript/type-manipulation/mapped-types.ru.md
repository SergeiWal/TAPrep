## Перебор ключей

Mapped type строит объектный тип, перебирая объединение ключей:

```ts
type Flags<T> = {
  [K in keyof T]: boolean;
};

type Features = { darkMode: () => void; beta: () => void };
type FeatureFlags = Flags<Features>; // { darkMode: boolean; beta: boolean }
```

`K in keyof T` — это цикл на уровне типов: для каждого ключа `K` создаётся свойство, тип которого задан справа и может ссылаться на `K` и `T[K]`. Перебирать можно любое объединение, не только `keyof`: `{ [K in 'a' | 'b']: number }` — то же, что `Record<'a' | 'b', number>`.

## Модификаторы

К каждому свойству можно добавить или снять `readonly` и `?`:

```ts
type Mutable<T> = { -readonly [K in keyof T]: T[K] };
type Concrete<T> = { [K in keyof T]-?: T[K] };
type Frozen<T> = { +readonly [K in keyof T]: T[K] }; // + можно не писать
```

Знак `-` снимает модификатор, `+` (или отсутствие знака) — добавляет. Снятие `?` через `-?` убирает и `undefined`, добавленный необязательностью: так работает `Required<T>`.

## Гомоморфные mapped types

Если mapped type перебирает именно `keyof T` (а `T` — параметр типа), он называется гомоморфным и **сохраняет модификаторы** исходного типа:

```ts
type User = { readonly id: number; name?: string };
type Copy<T> = { [K in keyof T]: T[K] };

type U2 = Copy<User>; // { readonly id: number; name?: string }
```

Поэтому `Partial`, `Readonly` и `Pick` не теряют `readonly` и `?` у исходных свойств. Если же перебрать готовое объединение (`[K in 'id' | 'name']`), модификаторы не переносятся.

Ещё одно свойство гомоморфных типов: для массивов и кортежей они возвращают массивы и кортежи, а не объекты с ключом `length`. `Readonly<[number, string]>` — это `readonly [number, string]`.

## Переименование ключей через `as`

С TypeScript 4.1 после `in` можно указать `as` и вычислить новый ключ:

```ts
type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};

type G = Getters<{ name: string; age: number }>;
// { getName: () => string; getAge: () => number }
```

`string & K` нужен потому, что ключ может быть `number` или `symbol`, а `Capitalize` принимает только строки.

## Фильтрация ключей

Если в `as` получился `never`, ключ исключается. Так фильтруют свойства по типу значения:

```ts
type PickByValue<T, V> = {
  [K in keyof T as T[K] extends V ? K : never]: T[K];
};

type Model = { id: number; name: string; save(): void; load(): void };
type Methods = PickByValue<Model, (...args: any[]) => any>; // { save(): void; load(): void }
```

Это удобнее старого способа через два шага (`Pick<T, { [K in keyof T]: ... }[keyof T]>`), хотя и он встречается в коде.

## Сравнение приёмов

| Приём | Запись | Пример результата |
|---|---|---|
| Тот же набор ключей | `[K in keyof T]: X` | `Record<keyof T, X>` с модификаторами `T` |
| Снять `readonly` | `-readonly [K in keyof T]` | изменяемая копия |
| Снять `?` | `[K in keyof T]-?` | `Required<T>` |
| Переименовать | `[K in keyof T as NewKey]` | геттеры, обработчики `onX` |
| Отфильтровать | `as Cond ? K : never` | только методы, только строки |

## Что спрашивают на собеседовании

- Как реализовать `Readonly`, `Partial` и `Required` через mapped types?
- Что такое гомоморфный mapped type и почему он сохраняет `?` и `readonly`?
- Как переименовать ключи и зачем там `string & K`?
- Как оставить в типе только свойства-функции?
