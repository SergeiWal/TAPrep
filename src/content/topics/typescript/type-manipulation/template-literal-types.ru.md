## Строки на уровне типов

Template literal type записывается как шаблонная строка JavaScript, но вместо значений подставляет типы:

```ts
type Greeting = `hello ${string}`;

const a: Greeting = 'hello world'; // ок
const b: Greeting = 'hi world';    // Error
```

Подставлять можно `string`, `number`, `bigint`, `boolean`, `null`, `undefined` и их литералы, а также объединения из них.

## Перемножение объединений

Если в шаблоне несколько объединений, результат — все комбинации:

```ts
type Size = 'sm' | 'md' | 'lg';
type Color = 'primary' | 'danger';

type ButtonClass = `btn-${Size}-${Color}`;
// 'btn-sm-primary' | 'btn-sm-danger' | 'btn-md-primary' | ... — 6 вариантов
```

Количество вариантов — произведение размеров объединений. Компилятор ограничивает объединения сотней тысяч членов, поэтому перемножать большие наборы опасно.

## Встроенные строковые типы

Четыре встроенных типа меняют регистр. Они реализованы внутри компилятора (intrinsic), их нельзя написать самостоятельно:

| Тип | Пример |
|---|---|
| `Uppercase<'ab'>` | `'AB'` |
| `Lowercase<'AB'>` | `'ab'` |
| `Capitalize<'click'>` | `'Click'` |
| `Uncapitalize<'Click'>` | `'click'` |

Вместе с mapped types они дают типизированные имена обработчиков:

```ts
type Events = { click: MouseEvent; focus: FocusEvent };

type Handlers = {
  [E in keyof Events as `on${Capitalize<E & string>}`]: (event: Events[E]) => void;
};
// { onClick: (event: MouseEvent) => void; onFocus: (event: FocusEvent) => void }
```

## Разбор строк через `infer`

В условном типе шаблон работает как сопоставление с образцом:

```ts
type Route = '/users/:id/posts/:postId';

type Params<S> = S extends `${string}:${infer P}/${infer Rest}`
  ? P | Params<`/${Rest}`>
  : S extends `${string}:${infer P}`
    ? P
    : never;

type R = Params<Route>; // 'id' | 'postId'
```

Правила сопоставления: `infer` перед литералом берёт кратчайшую подстроку до первого вхождения этого литерала; последний `infer` в шаблоне забирает остаток строки.

С таким типом функция маршрутизации может требовать ровно те параметры, которые есть в пути:

```ts
declare function buildPath<S extends string>(path: S, params: Record<Params<S>, string>): string;

buildPath('/users/:id', { id: '1' });  // ок
buildPath('/users/:id', {});           // Error: нет свойства 'id'
```

## Строки с числами

`${number}` принимает строковую запись любого числа: `'42'`, `'-1.5'`, `'1e3'`. Это удобно для CSS-значений:

```ts
type Px = `${number}px`;
const w: Px = '120px';  // ок
const h: Px = '120';    // Error
```

## Ограничения

- Типы проверяют только литералы и значения, тип которых известен компилятору. Строка, пришедшая из сети, имеет тип `string`, и её нужно проверить в рантайме, прежде чем сузить до шаблона.
- Сложные рекурсивные разборы быстро упираются в лимиты глубины и замедляют проверку.

## Что спрашивают на собеседовании

- Сколько членов будет в `` `${A}-${B}` `` для объединений из 3 и 4 элементов?
- Как получить тип `'onClick' | 'onFocus'` из `'click' | 'focus'`?
- Как с помощью `infer` извлечь параметры из строки маршрута?
- Можно ли реализовать `Capitalize` самостоятельно?
