## Рекурсивные псевдонимы

Псевдоним типа может ссылаться сам на себя, если ссылка стоит внутри объекта, массива, кортежа или условного типа. Классический пример — JSON:

```ts
type Json =
  | string
  | number
  | boolean
  | null
  | Json[]
  | { [key: string]: Json };

const data: Json = { users: [{ name: 'Ann', tags: ['admin'] }] }; // ок
const bad: Json = { date: new Date() };                           // Error
```

Деревья, связанные списки, вложенные меню описываются так же.

## Глубокие версии utility types

Встроенные `Partial` и `Readonly` действуют только на первый уровень. Глубокие версии получаются рекурсией в mapped type:

```ts
type DeepReadonly<T> = T extends (...args: any[]) => any
  ? T
  : T extends object
    ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
    : T;

type DeepPartial<T> = T extends object
  ? { [K in keyof T]?: DeepPartial<T[K]> }
  : T;

type Config = { db: { host: string; ports: number[] } };
type RO = DeepReadonly<Config>;
// { readonly db: { readonly host: string; readonly ports: readonly number[] } }
```

Обратите внимание на ветку для функций: без неё функция превратилась бы в объект с её свойствами. Массивы обрабатываются правильно сами: гомоморфный mapped type над массивом даёт `readonly`-массив.

## Рекурсия по кортежам

Кортежи разбирают по одному элементу через `infer` и rest-элементы:

```ts
type Reverse<T extends unknown[]> = T extends [infer Head, ...infer Tail]
  ? [...Reverse<Tail>, Head]
  : [];

type R = Reverse<[1, 2, 3]>; // [3, 2, 1]

type Length<T extends unknown[]> = T['length'];
type Push<T extends unknown[], V> = [...T, V];
```

На этом строится «арифметика на кортежах»: число представляют длиной кортежа и наращивают его, пока не достигнут нужного значения.

## Пути к свойствам

Частая задача — тип всех путей объекта в точечной записи:

```ts
type Paths<T> = T extends object
  ? {
      [K in keyof T & string]: T[K] extends object ? K | `${K}.${Paths<T[K]>}` : K;
    }[keyof T & string]
  : never;

type User = { name: string; address: { city: string; geo: { lat: number } } };
type P = Paths<User>;
// 'name' | 'address' | 'address.city' | 'address.geo' | 'address.geo.lat'
```

Здесь два приёма вместе: mapped type строит объект «ключ → пути внутри него», а индексный доступ `[keyof T & string]` собирает значения в объединение. Парный тип `PathValue<T, P>` разбирает строку через `infer` и спускается по ключам.

## Лимиты и хвостовая рекурсия

Компилятор ограничивает глубину инстанцирования. При превышении появляется ошибка «Type instantiation is excessively deep and possibly infinite». С TypeScript 4.5 условные типы с **хвостовой рекурсией** — когда рекурсивный вызов стоит прямо в ветке, а не внутри другого типа — вычисляются без наращивания стека, и допустимая глубина растёт до 1000 итераций.

```ts
type TrimLeft<S extends string> = S extends ` ${infer R}` ? TrimLeft<R> : S; // хвостовая

type ToUnion<T extends unknown[], Acc = never> = T extends [infer H, ...infer R]
  ? ToUnion<R, Acc | H>   // хвостовая: аккумулятор вместо обёртки
  : Acc;
```

Приём с аккумулятором — тот же, что в функциональном программировании: промежуточный результат передаётся параметром.

| Риск | Что делать |
|---|---|
| Бесконечная рекурсия на `any` | проверять `any` отдельно или ограничивать глубину счётчиком-кортежем |
| Медленная проверка | упрощать типы, кэшировать промежуточные псевдонимы |
| Ошибка глубины | переписать в хвостовую форму с аккумулятором |

## Когда рекурсия уместна

Рекурсивные типы хороши в библиотеках (формы, роутеры, ORM), где их пишут один раз, а используют тысячи раз. В прикладном коде лучше простые явные типы: их легче читать, и они не тормозят редактор.

## Что спрашивают на собеседовании

- Как описать тип JSON-значения?
- Как реализовать `DeepReadonly` и зачем в нём отдельная ветка для функций?
- Как получить объединение всех путей объекта в точечной записи?
- Что такое хвостовая рекурсия в условных типах и зачем аккумулятор?
