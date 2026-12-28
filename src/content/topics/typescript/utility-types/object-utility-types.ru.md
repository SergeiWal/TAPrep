## Шесть утилит для объектов

Все эти типы объявлены в `lib.es5.d.ts` и написаны на обычном TypeScript — mapped types и `keyof`. Их определения стоит знать наизусть: на собеседовании часто просят реализовать их заново.

```ts
type Partial<T> = { [P in keyof T]?: T[P] };
type Required<T> = { [P in keyof T]-?: T[P] };
type Readonly<T> = { readonly [P in keyof T]: T[P] };
type Pick<T, K extends keyof T> = { [P in K]: T[P] };
type Record<K extends keyof any, T> = { [P in K]: T };
type Omit<T, K extends keyof any> = Pick<T, Exclude<keyof T, K>>;
```

| Тип | Что делает | Пример |
|---|---|---|
| `Partial<T>` | все свойства необязательные | патч для обновления |
| `Required<T>` | все свойства обязательные | конфиг после применения значений по умолчанию |
| `Readonly<T>` | все свойства только для чтения | неизменяемое состояние |
| `Pick<T, K>` | оставить ключи `K` | данные для карточки |
| `Omit<T, K>` | убрать ключи `K` | данные для создания без `id` |
| `Record<K, V>` | объект с ключами `K` и значениями `V` | словари и таблицы |

## Только первый уровень

`Partial` и `Readonly` не рекурсивны:

```ts
type State = { user: { name: string } };
const s: Readonly<State> = { user: { name: 'Ann' } };
s.user = { name: 'Bob' }; // Error
s.user.name = 'Bob';      // ок: вложенный объект не readonly
```

Для глубокой версии нужен рекурсивный тип (`DeepReadonly`). И помните, что `Readonly` — проверка компилятора, а не `Object.freeze`.

## `Pick` и `Omit`: в чём разница

У `Pick` ограничение `K extends keyof T`: передать несуществующий ключ нельзя. У `Omit` ограничение слабее — `K extends keyof any`, то есть любая строка, число или символ:

```ts
type User = { id: number; name: string; email: string };

type A = Pick<User, 'id' | 'nmae'>; // Error: 'nmae' нет в keyof User
type B = Omit<User, 'nmae'>;        // ошибки нет, тип просто не изменился
```

Опечатка в `Omit` проходит молча. Если это важно, пишут строгую версию:

```ts
type StrictOmit<T, K extends keyof T> = Omit<T, K>;
```

Вторая особенность `Omit` — он **не дистрибутивен**. Для объединения он вычисляет `keyof` объединения, то есть только общие ключи, и сливает варианты в один объект:

```ts
type Shape = { kind: 'circle'; r: number; id: string } | { kind: 'square'; side: number; id: string };

type NoId = Omit<Shape, 'id'>;
// { kind: 'circle' | 'square' } — r и side пропали, метка больше не различает варианты

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
type NoId2 = DistributiveOmit<Shape, 'id'>;
// { kind: 'circle'; r: number } | { kind: 'square'; side: number }
```

`Pick` для объединений тоже сводится к общим ключам, потому что `K extends keyof T`.

## `Record`

`Record<K, V>` с объединением литералов требует **все** ключи:

```ts
type Status = 'idle' | 'loading' | 'done';
const labels: Record<Status, string> = {
  idle: 'Ожидание',
  loading: 'Загрузка',
  // Error: нет свойства 'done'
};
```

Это удобный способ гарантировать, что таблица покрывает все варианты объединения. С `K = string` получается обычный словарь, и чтение любого ключа даёт `V` без `undefined` — если это опасно, включают `noUncheckedIndexedAccess` или используют `Partial<Record<string, V>>`.

## Модификаторы сохраняются

`Partial`, `Readonly` и `Pick` гомоморфны: `Pick<User, 'id'>` сохранит `readonly` и `?` у `id`. `Record` перебирает произвольное объединение и модификаторов не переносит.

## Что спрашивают на собеседовании

- Реализуйте `Partial`, `Required`, `Readonly`, `Pick` и `Omit`.
- Почему `Omit<User, 'typo'>` не даёт ошибки, а `Pick<User, 'typo'>` даёт?
- Что происходит с размеченным объединением после `Omit` и как это исправить?
- Как с помощью `Record` проверить, что словарь покрывает все варианты объединения?
