## Три фильтра для объединений

```ts
type Exclude<T, U> = T extends U ? never : T;
type Extract<T, U> = T extends U ? T : never;
type NonNullable<T> = T & {};
```

`Exclude` и `Extract` — дистрибутивные условные типы: они проверяют каждый член объединения `T` отдельно. Совпавшие с `U` члены `Exclude` выбрасывает, а `Extract` оставляет. Результат `never` исчезает из объединения.

```ts
type Events = 'click' | 'dblclick' | 'keydown' | 'keyup';

type MouseOnly = Extract<Events, 'click' | 'dblclick'>; // 'click' | 'dblclick'
type KeysOnly = Exclude<Events, 'click' | 'dblclick'>;  // 'keydown' | 'keyup'
type KeyEvents = Extract<Events, `key${string}`>;       // 'keydown' | 'keyup'
```

Второй аргумент не обязан быть частью первого: это шаблон, с которым сравнивается каждый член, — литерал, шаблонная строка или объектный тип.

## Фильтрация размеченных объединений

Самое полезное применение — выбор вариантов по метке:

```ts
type Action =
  | { type: 'add'; text: string }
  | { type: 'remove'; id: number }
  | { type: 'clear' };

type RemoveAction = Extract<Action, { type: 'remove' }>; // { type: 'remove'; id: number }
type WithPayload = Exclude<Action, { type: 'clear' }>;

type ActionOf<T extends Action['type']> = Extract<Action, { type: T }>;
```

`Extract<Action, { type: 'remove' }>` проверяет, какие варианты присваиваются `{ type: 'remove' }`. Подходит только вариант с этой меткой — лишние свойства не мешают из-за структурной типизации.

## `NonNullable`

`NonNullable<T>` убирает `null` и `undefined`. Сейчас он определён как `T & {}`: пересечение с `{}` отбрасывает `null` и `undefined` (они не присваиваются `{}`), а остальные типы не меняет. Раньше определение было условным: `T extends null | undefined ? never : T`, — результат тот же, но пересечение лучше работает с параметрами типа.

```ts
type MaybeUser = User | null | undefined;
type DefinitelyUser = NonNullable<MaybeUser>; // User

function compact<T>(items: T[]): NonNullable<T>[] {
  return items.filter((item): item is NonNullable<T> => item != null);
}
```

## Типичные ошибки

| Ошибка | Почему | Как правильно |
|---|---|---|
| `Exclude<User, 'password'>` | `Exclude` работает с объединениями, а не с ключами объекта | `Omit<User, 'password'>` |
| `Exclude<string, 'a'>` | из `string` нельзя вычесть литерал: `string` не объединение | брендированный тип или проверка в рантайме |
| `Extract<A \| B, C>` без общей метки | ничего не совпадает, результат `never` | проверить, что `C` действительно описывает вариант |

Первая ошибка самая частая: `Exclude` и `Omit` звучат похоже, но работают на разных уровнях. `Exclude` фильтрует члены объединения, `Omit` удаляет свойства объекта. Сам `Omit` построен на `Exclude`: `Pick<T, Exclude<keyof T, K>>` — сначала из объединения ключей вычитаются ненужные, затем оставшиеся выбираются.

## Почему `never` исчезает

Объединение — множество значений, а `never` — пустое множество. Объединение с пустым множеством ничего не добавляет: `A | never` — это `A`. Именно поэтому условный тип может «удалить» член объединения, вернув для него `never`.

## Что спрашивают на собеседовании

- Как реализованы `Exclude` и `Extract`, и почему они работают с каждым членом отдельно?
- Чем `Exclude` отличается от `Omit`?
- Как выбрать вариант размеченного объединения по значению метки?
- Как устроен `NonNullable` и почему `T & {}` убирает `null`?
