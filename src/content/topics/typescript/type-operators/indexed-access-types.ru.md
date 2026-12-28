## `T[K]`: тип свойства

Индексный доступ к типу (indexed access type) работает как чтение свойства, только на уровне типов:

```ts
type User = { id: number; name: string; tags: string[] };

type Id = User['id'];               // number
type IdOrName = User['id' | 'name']; // number | string
type AllValues = User[keyof User];   // number | string | string[]
```

Индекс — это тип, а не значение. Нельзя написать `User[key]`, где `key` — переменная; можно `User[typeof key]`, если `key` объявлен через `const`. Индекс, которого нет в типе, — ошибка: `User['age']` не скомпилируется.

## Элементы массивов и кортежей

У массивов индекс `number` даёт тип элемента:

```ts
type Names = string[];
type Name = Names[number]; // string

type Pair = [id: number, label: string];
type First = Pair[0];       // number
type Any = Pair[number];    // number | string
type Len = Pair['length'];  // 2
```

Особенно полезна связка с массивом констант:

```ts
const ROLES = ['admin', 'editor', 'viewer'] as const;
type Role = (typeof ROLES)[number]; // 'admin' | 'editor' | 'viewer'
```

Без `as const` массив вывелся бы как `string[]`, и `Role` оказался бы просто `string`. Массив остаётся единственным источником: и список для выпадающего меню в рантайме, и тип для проверок компилятора.

## Глубокий доступ

Индексы можно цепочкой вкладывать:

```ts
type Api = {
  user: { profile: { avatar: { url: string; size: number } } };
  orders: { id: string; items: { sku: string; qty: number }[] }[];
};

type Avatar = Api['user']['profile']['avatar']; // { url: string; size: number }
type Item = Api['orders'][number]['items'][number]; // { sku: string; qty: number }
```

Так тип вложенной сущности берут из сгенерированного типа ответа API, не дублируя его описание.

## Индексный доступ в дженериках

В обобщённом коде `T[K]` связывает ключ с типом значения:

```ts
function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {
  return items.map((item) => item[key]);
}

pluck([{ id: 1, name: 'a' }], 'name'); // string[]
```

Обратите внимание на запись `T[K][]`: это массив значений `T[K]`, а не доступ по индексу `[]`.

## Индексный доступ и необязательные свойства

Если свойство необязательное, его тип включает `undefined`:

```ts
type Config = { port?: number };
type Port = Config['port']; // number | undefined
```

Чтобы получить тип без `undefined`, используют `NonNullable<Config['port']>` или `Required<Config>['port']`.

## Сравнение с соседними операторами

| Запись | Что даёт |
|---|---|
| `keyof T` | объединение ключей |
| `T[K]` | тип значения по ключу (или объединению ключей) |
| `T[keyof T]` | объединение типов всех значений |
| `A[number]` | тип элемента массива или кортежа |
| `typeof v` | тип значения `v` |

## Что спрашивают на собеседовании

- Как получить объединение литералов из массива констант?
- Чем `T[keyof T]` отличается от `keyof T`?
- Как достать тип элемента вложенного массива из типа ответа API?
- Почему `User[key]` с переменной `key` — ошибка?
