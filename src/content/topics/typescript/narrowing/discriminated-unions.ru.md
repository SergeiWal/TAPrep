## Объединение с меткой

Размеченное объединение (discriminated union) — объединение объектных типов, у каждого из которых есть общее свойство с литеральным типом. Это свойство называют дискриминантом или меткой.

```ts
type Shape =
  | { kind: 'circle'; radius: number }
  | { kind: 'square'; side: number }
  | { kind: 'rect'; width: number; height: number };
```

Проверка метки сужает всё объединение до одного варианта:

```ts
function area(shape: Shape): number {
  switch (shape.kind) {
    case 'circle':
      return Math.PI * shape.radius ** 2; // { kind: 'circle'; radius: number }
    case 'square':
      return shape.side ** 2;
    case 'rect':
      return shape.width * shape.height;
  }
}
```

Сравните с вариантом без метки, где `radius?` и `side?` объявлены необязательными в одном типе: тогда в каждой ветке приходится писать `shape.radius!`, а компилятор не знает, какие поля на самом деле есть.

## Требования к метке

- Метка — свойство с **литеральным типом** (строка, число, `true`/`false`) или `null`/`undefined`.
- Она есть **в каждом** варианте объединения.
- Сужение работает через `===`, `!==`, `switch`, а также через деструктуризацию: `const { kind } = shape; if (kind === 'circle') ...` сужает `shape` с TypeScript 4.6.

## Проверка полноты через `never`

`never` — тип без значений. Когда все варианты разобраны, в ветке `default` остаётся `never`. Если присвоить значение переменной типа `never`, компилятор проверит, что вариантов действительно не осталось:

```ts
function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${JSON.stringify(value)}`);
}

function area(shape: Shape): number {
  switch (shape.kind) {
    case 'circle': return Math.PI * shape.radius ** 2;
    case 'square': return shape.side ** 2;
    case 'rect':   return shape.width * shape.height;
    default:       return assertNever(shape);
  }
}
```

Если добавить в `Shape` вариант `{ kind: 'triangle'; ... }` и забыть ветку, в `default` останется треугольник, и вызов `assertNever(shape)` не скомпилируется. Ошибка укажет точное место, которое нужно дополнить.

`assertNever` полезна и в рантайме: данные из сети могут прийти с меткой, которой нет в типе, и функция бросит понятное исключение вместо молчаливого `undefined`.

Есть и другие способы добиться проверки полноты:

| Способ | Как ловит пропуск | Минус |
|---|---|---|
| `assertNever(x)` в `default` | ошибка компиляции на вызове | нужна вспомогательная функция |
| `const _: never = x` | ошибка присваивания | нет проверки в рантайме |
| явный тип результата без `default` | «Function lacks ending return statement» | работает только когда функция что-то возвращает |
| `satisfies never` | ошибка `satisfies` | то же, без рантайма |

## Где это применяется

- состояния загрузки: `{ status: 'idle' } | { status: 'loading' } | { status: 'success'; data: T } | { status: 'error'; error: Error }`;
- экшены Redux: `type` выступает меткой, и редьюсер получает точный тип `payload` в каждой ветке;
- результаты операций: `{ ok: true; value: T } | { ok: false; error: E }`;
- сообщения между потоками, события WebSocket.

Такие типы делают недопустимые состояния невыразимыми: нельзя одновременно иметь `data` и `error`, если они живут в разных вариантах.

## Что спрашивают на собеседовании

- Что такое дискриминант и какие у него требования?
- Как с помощью `never` заставить компилятор найти забытую ветку `switch`?
- Зачем `assertNever` бросает исключение, если компилятор и так всё проверил?
- Почему размеченное объединение лучше одного типа с необязательными полями?
