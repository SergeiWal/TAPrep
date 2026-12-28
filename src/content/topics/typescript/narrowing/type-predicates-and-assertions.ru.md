## Когда встроенных проверок мало

Компилятор понимает `typeof`, `in`, `instanceof` и сравнения, написанные прямо в условии. Но если проверку вынести в функцию, возвращающую `boolean`, сужение пропадёт: для компилятора это просто `boolean`. Чтобы функция сужала тип, ей нужен особый тип результата.

## Type predicate: `x is T`

```ts
type Cat = { meow(): void };
type Dog = { bark(): void };

function isCat(pet: Cat | Dog): pet is Cat {
  return 'meow' in pet;
}

function speak(pet: Cat | Dog) {
  if (isCat(pet)) pet.meow(); // Cat
  else pet.bark();            // Dog
}
```

`pet is Cat` говорит: если функция вернула `true`, аргумент имеет тип `Cat`; если `false` — тип без `Cat`. Предикаты особенно полезны в `filter`:

```ts
const pets: (Cat | Dog)[] = [];
const cats = pets.filter(isCat); // Cat[]
```

**Компилятор не проверяет тело предиката.** Можно написать `return true`, и TypeScript поверит. Предикат — это обещание автора, поэтому он должен быть простым и покрыт тестами.

## Выведенные предикаты

С TypeScript 5.5 компилятор сам выводит предикат у простых функций, если результат однозначно сужает параметр:

```ts
const values = [1, undefined, 2];
const numbers = values.filter((v) => v !== undefined); // number[]
```

Раньше здесь получалось `(number | undefined)[]`. Вывод срабатывает, когда функция не имеет явного типа результата, состоит из одного `return` и `false` действительно означает «не T». Проверка на истинность (`x => !!x`) предикат не даёт: `false` вернётся и для `0`, а значит `false` не доказывает, что значение не `number`.

## Assertion-функции: `asserts x is T`

Assertion-функция ничего не возвращает: она либо завершается нормально, либо бросает исключение. После вызова тип сужается до конца области видимости.

```ts
function assertIsString(value: unknown, name = 'value'): asserts value is string {
  if (typeof value !== 'string') {
    throw new TypeError(`${name} must be a string`);
  }
}

function greet(input: unknown) {
  assertIsString(input, 'input');
  return input.toUpperCase(); // input: string
}
```

Есть и короткая форма `asserts condition` — сужение по любому условию, как у `assert` из Node.js:

```ts
function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function first(items: string[] | undefined) {
  assert(items, 'items are required');
  return items[0]; // items: string[]
}
```

Ограничение: assertion-функцию нужно вызывать через имя с явной аннотацией типа. Стрелочную функцию в `const` без аннотации компилятор не примет как assertion и выдаст ошибку о том, что каждое имя в цели вызова должно быть объявлено с явной аннотацией.

## Сравнение

| Форма | Результат | Сужение | Типичное место |
|---|---|---|---|
| `(x): boolean` | `boolean` | нет | — |
| `(x): x is T` | `boolean` | в ветке `if`, в `filter` | проверка вариантов объединения |
| `(x): asserts x is T` | `void` или исключение | до конца блока | валидация входных данных |
| `(c): asserts c` | `void` или исключение | по условию | инварианты, `assert` |

## Что спрашивают на собеседовании

- Чем `x is T` отличается от возврата `boolean`?
- Проверяет ли компилятор, что предикат возвращает правду?
- Когда выбирать assertion-функцию вместо предиката?
- Почему `filter(Boolean)` и `filter(x => !!x)` не всегда сужают тип?
