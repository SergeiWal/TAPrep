## Ограничение `extends`

Без ограничения о параметре типа ничего не известно, и обращаться к его свойствам нельзя:

```ts
function longest<T>(a: T, b: T) {
  return a.length >= b.length ? a : b; // Error: у 'T' нет свойства 'length'
}
```

Ограничение `T extends { length: number }` говорит: подставить можно любой тип, у которого есть `length`. Внутри функции такие свойства становятся доступными, а снаружи компилятор проверяет аргументы:

```ts
function longest<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}

longest('abc', 'de');      // string
longest([1, 2], [3]);      // number[]
longest(10, 20);           // Error: у number нет length
```

Важно: результат имеет тип `T`, а не `{ length: number }`. Ограничение сужает допустимые типы, но не стирает конкретный тип аргумента.

## `K extends keyof T`

Самое частое ограничение связывает два параметра: ключ должен принадлежать объекту.

```ts
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const user = { id: 1, name: 'Ann' };
getProperty(user, 'name'); // string
getProperty(user, 'age');  // Error: '"age"' не присваивается '"id" | "name"'
```

Тип результата `T[K]` — индексный доступ: для `'name'` это `string`, для `'id'` — `number`. Если передать объединение ключей, получится объединение типов значений.

## Типичная ошибка: возвращать «то же самое»

```ts
function minimum<T extends { length: number }>(obj: T, min: number): T {
  if (obj.length >= min) return obj;
  return { length: min }; // Error
}
```

Сообщение звучит так: `{ length: number }` присваивается ограничению `T`, но `T` может быть инстанцирован другим подтипом. Функция обещает вернуть именно `T` — например, массив, — а возвращает голый объект. Ограничение — нижняя граница, а не сам тип.

## Значения по умолчанию

Параметру типа можно задать значение по умолчанию, как параметру функции. Оно используется, когда аргумент не указан и не выведен:

```ts
interface ApiResponse<TData = unknown, TError = Error> {
  data?: TData;
  error?: TError;
}

const r1: ApiResponse = {};               // TData = unknown
const r2: ApiResponse<string[]> = {};     // TError = Error
```

Правила: параметры со значением по умолчанию идут после обязательных; значение должно удовлетворять ограничению (`<T extends string = 'a'>`). В функциях значение по умолчанию срабатывает, только если из аргументов вывести ничего нельзя.

## Ограничения, которые часто пишут неправильно

| Задача | Неудачно | Лучше |
|---|---|---|
| Любой объект | `T extends Object` | `T extends object` или `Record<string, unknown>` |
| Любая функция | `T extends Function` | `T extends (...args: any[]) => any` |
| Ключ для `Record`/`Map` | `K extends string` | `K extends PropertyKey` (`string \| number \| symbol`) |
| Элемент массива | `T extends any[]` и `T[number]` | `T` и параметр `T[]` |

`Object` с большой буквы допускает и примитивы (у них есть методы `Object.prototype`), а `Function` не даёт вызвать значение с типизированными аргументами.

## Ограничение через другой параметр

Параметр может ссылаться на предыдущий: `<T, U extends T>`. Так пишут, например, функцию `assign<T extends object, U extends Partial<T>>(target: T, patch: U)`, где патч не может добавить свойства, которых нет в цели.

## Что спрашивают на собеседовании

- Почему без ограничения нельзя обратиться к `value.length`?
- Что означает `K extends keyof T` и какой тип у `T[K]`?
- Почему нельзя вернуть `{ length: min }` из функции с результатом `T extends { length: number }`?
- Чем `T extends object` отличается от `T extends Object`?
