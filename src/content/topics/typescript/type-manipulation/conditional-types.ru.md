## Синтаксис

Условный тип выбирает одну из двух ветвей в зависимости от совместимости типов:

```ts
type IsString<T> = T extends string ? true : false;

type A = IsString<'hi'>;   // true
type B = IsString<42>;     // false
```

`T extends U` здесь означает «`T` присваивается `U`», а не наследование классов. Проверка выполняется во время компиляции, в рантайме от условного типа ничего не остаётся.

Условные типы полезны в связке с дженериками, когда тип результата зависит от аргумента:

```ts
type Id = number;
type Name = string;

type Lookup<T extends Id | Name> = T extends Id ? { id: T } : { name: T };

declare function find<T extends Id | Name>(key: T): Lookup<T>;
find(1);      // { id: 1 }
find('ann');  // { name: 'ann' }
```

Это альтернатива перегрузкам: одна сигнатура вместо нескольких.

## Дистрибутивность

Если проверяемый тип — «голый» параметр типа (не обёрнутый ни во что), а при подстановке в него попадает объединение, условный тип применяется к каждому члену отдельно, а результаты объединяются:

```ts
type ToArray<T> = T extends unknown ? T[] : never;

type R = ToArray<string | number>;
// = ToArray<string> | ToArray<number>
// = string[] | number[]
```

Именно на этом построены `Exclude` и `Extract`:

```ts
type Exclude<T, U> = T extends U ? never : T;

type R2 = Exclude<'a' | 'b' | 'c', 'a'>; // 'b' | 'c'
```

Для `'a'` результат — `never`, для остальных — сам член. `never` в объединении исчезает: `'b' | never | 'c'` — это `'b' | 'c'`.

## Как отключить дистрибутивность

Распределение происходит только для голого параметра. Обернув обе стороны в кортеж, его отключают:

```ts
type ToArrayNonDist<T> = [T] extends [unknown] ? T[] : never;

type R3 = ToArrayNonDist<string | number>; // (string | number)[]
```

| Запись | Для `string \| number` |
|---|---|
| `T extends unknown ? T[] : never` | `string[] \| number[]` |
| `[T] extends [unknown] ? T[] : never` | `(string \| number)[]` |

## `never` — пустое объединение

С точки зрения дистрибутивности `never` — объединение без членов. Распределять нечего, и результат — снова `never`, какая бы ни была ветвь:

```ts
type IsNever<T> = T extends never ? true : false;
type X = IsNever<never>; // never, а не true!

type IsNeverFixed<T> = [T] extends [never] ? true : false;
type Y = IsNeverFixed<never>; // true
```

Это частый вопрос на собеседованиях: проверку на `never` всегда пишут с кортежами.

## Где дистрибутивность происходит, а где нет

- Распределяется: `T extends ...`, где `T` — параметр типа самого условного типа.
- Не распределяется: `T[] extends ...`, `[T] extends ...`, `keyof T extends ...`, а также когда на месте `T` сразу записано объединение, а не параметр: `(string | number) extends string ? 1 : 2` даёт `2`.
- Отложенное вычисление: внутри обобщённой функции `T extends string ? A : B` остаётся нерешённым, пока `T` неизвестен. Поэтому компилятор не позволит вернуть значение типа `A` из функции с результатом `T extends string ? A : B`, даже после проверки `typeof x === 'string'`.

## Что спрашивают на собеседовании

- Что такое дистрибутивный условный тип и когда он срабатывает?
- Как реализован `Exclude` и почему в нём используется `never`?
- Почему `IsNever<never>` даёт `never` и как это исправить?
- Чем условный тип в сигнатуре лучше или хуже перегрузок?
