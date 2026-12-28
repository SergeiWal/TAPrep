## `keyof`: ключи типа как объединение

`keyof T` возвращает объединение литеральных типов ключей `T`:

```ts
type Point = { x: number; y: number };
type P = keyof Point; // 'x' | 'y'
```

Для типов с индексной сигнатурой результат шире:

```ts
type Dict = { [key: string]: boolean };
type K1 = keyof Dict;  // string | number

type List = { [index: number]: string };
type K2 = keyof List;  // number
```

Почему `string | number`: в JavaScript ключи объектов приводятся к строкам, `obj[1]` и `obj['1']` — одно и то же, поэтому строковая сигнатура принимает и числа. Обратного нет: числовая сигнатура строк не принимает.

Другие полезные случаи:

| Выражение | Результат |
|---|---|
| `keyof { a: 1; b?: 2 }` | `'a' \| 'b'` (необязательные тоже) |
| `keyof string[]` | `number \| 'length' \| 'push' \| ...` |
| `keyof any` | `string \| number \| symbol` |
| `keyof unknown`, `keyof null` | `never` |
| `keyof (A \| B)` | только общие ключи |
| `keyof (A & B)` | ключи обоих |

Последние две строки часто путают. У значения типа `A | B` гарантированно есть только общие свойства, поэтому `keyof` объединения — пересечение множеств ключей. У `A & B` есть всё, и `keyof` пересечения — объединение ключей.

`keyof` чаще всего встречается в ограничениях (`K extends keyof T`) и в mapped types (`[K in keyof T]`).

## `typeof` в позиции типа

В JavaScript `typeof` — оператор времени выполнения, возвращающий строку. В TypeScript у него есть второе значение: в позиции типа `typeof x` даёт тип переменной или свойства `x`.

```ts
const defaults = { theme: 'dark', fontSize: 14 };
type Settings = typeof defaults; // { theme: string; fontSize: number }

function createUser(name: string) {
  return { name, createdAt: new Date() };
}
type User = ReturnType<typeof createUser>; // { name: string; createdAt: Date }
```

Это главный способ сделать значение единственным источником правды: тип выводится из объекта конфигурации, из функции или из массива констант и не расходится с ними.

Ограничения: операнд `typeof` в позиции типа — только идентификатор или цепочка свойств (`typeof config.db.host`). Вызов функции написать нельзя: `typeof createUser()` — синтаксическая ошибка, для этого есть `ReturnType<typeof createUser>`.

## Связка `keyof typeof`

Чтобы получить ключи объекта-значения, операторы комбинируют:

```ts
const handlers = {
  click: (e: MouseEvent) => {},
  keydown: (e: KeyboardEvent) => {},
};

type HandlerName = keyof typeof handlers; // 'click' | 'keydown'

function run(name: HandlerName) {}
run('click');
run('scroll'); // Error
```

Добавили обработчик в объект — тип обновился сам.

## Значения и типы живут раздельно

Имя может одновременно означать значение и тип: класс `Date` — и конструктор, и тип экземпляра; константа и псевдоним типа могут называться одинаково. `typeof` переводит из мира значений в мир типов. Обратного перехода нет: из типа значение не получить, потому что типы стираются при компиляции.

```ts
class Point { x = 0 }
type Instance = Point;          // тип экземпляра
type Ctor = typeof Point;       // тип самого класса: new () => Point
```

## Что спрашивают на собеседовании

- Почему `keyof { [k: string]: X }` даёт `string | number`?
- Чем `keyof (A | B)` отличается от `keyof (A & B)`?
- Чем `typeof` в выражении отличается от `typeof` в позиции типа?
- Как получить тип результата функции, не вызывая её?
