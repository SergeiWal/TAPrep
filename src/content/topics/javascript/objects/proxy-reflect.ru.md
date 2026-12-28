## Proxy: перехват базовых операций

`Proxy` оборачивает **целевой объект** (target) и позволяет **обработчику** (handler) перехватывать базовые операции над ним: чтение, запись, удаление, проверку `in`, получение списка ключей, вызов, создание через `new`. Каждый перехватчик называется **ловушкой** (trap).

```js
const target = { name: 'Ann' };
const proxy = new Proxy(target, {
  get(target, key, receiver) {
    console.log(`read ${String(key)}`);
    return Reflect.get(target, key, receiver);
  },
});
proxy.name; // выводит "read name", возвращает "Ann"
```

Операции без ловушки идут прямо в целевой объект. Прокси — отдельный объект: `proxy !== target`.

## Основные ловушки

| Ловушка | Что перехватывает |
|---|---|
| `get(target, key, receiver)` | `proxy.key`, `proxy[key]`, унаследованное чтение через прокси |
| `set(target, key, value, receiver)` | присваивание; для успеха должна вернуть `true` |
| `has(target, key)` | `key in proxy` |
| `deleteProperty(target, key)` | `delete proxy.key` |
| `ownKeys(target)` | `Object.keys`, `Reflect.ownKeys`, `for...in` |
| `getOwnPropertyDescriptor`, `defineProperty` | операции с дескрипторами |
| `apply(target, thisArg, args)` | вызов прокси-функции |
| `construct(target, args, newTarget)` | `new proxy()` |

Если ловушка `set` вернула ложное значение, присваивание не срабатывает: молча в нестрогом режиме и с `TypeError` в строгом.

## Reflect: поведение по умолчанию в виде функций

У `Reflect` есть по одному статическому методу на каждую ловушку с той же сигнатурой: `Reflect.get`, `Reflect.set`, `Reflect.has`, `Reflect.ownKeys`, `Reflect.apply`, `Reflect.construct` и другие. Вызов соответствующего метода `Reflect` внутри ловушки выполняет исходную операцию. Почему он лучше, чем `target[key]`:

- он передаёт **receiver**, поэтому геттеры и сеттеры целевого объекта или его прототипа выполняются с `this`, равным прокси (это важно, когда прокси служит прототипом или геттер читает другие свойства через прокси);
- `Reflect.set` и `Reflect.defineProperty` возвращают булево значение, а не бросают исключение, — ровно то, что должна вернуть ловушка;
- `Reflect.ownKeys` одним вызовом возвращает и строковые, и символьные ключи.

## Инварианты

Ловушки не могут «врать» о некоторых фактах целевого объекта. Например, `get` обязана вернуть настоящее значение незаписываемого неконфигурируемого свойства данных, а `ownKeys` обязана включить все неконфигурируемые собственные ключи. Нарушение бросает `TypeError`. Благодаря инвариантам замороженным объектам можно доверять и за прокси.

## Применения

**Валидация:**

```js
const withValidation = (obj) => new Proxy(obj, {
  set(target, key, value, receiver) {
    if (key === 'age' && !Number.isInteger(value)) throw new TypeError('age must be an integer');
    return Reflect.set(target, key, value, receiver);
  },
});
```

**Значения по умолчанию и отрицательные индексы:**

```js
const arr = new Proxy([1, 2, 3], {
  get(target, key, receiver) {
    const index = Number(key);
    if (Number.isInteger(index) && index < 0) key = String(target.length + index);
    return Reflect.get(target, key, receiver);
  },
});
arr[-1]; // 3
```

**Наблюдаемость** (основа реактивности во Vue 3 и MobX): ловушка `set` уведомляет подписчиков после изменения.

**Отзываемый доступ:** `Proxy.revocable(target, handler)` возвращает `{ proxy, revoke }`; после `revoke()` любая операция с прокси бросает ошибку.

## Ограничения

- **Приватные поля** (`#x`) и внутренние слоты не пробрасываются. Методы `Map`, `Set` или `Date`, вызванные на прокси, падают с `TypeError`: `this` — это прокси, у которого нет слота. Решение — в ловушке `get` привязывать такие методы к целевому объекту.
- **Идентичность**: `proxy !== target`, поэтому прокси в `Set` — другой элемент, чем его цель.
- **Производительность**: каждая перехваченная операция — вызов функции; прокси на горячих участках кода заметно медленнее.
- Строгое равенство и `typeof` перехватить нельзя.

## Что спрашивают на собеседовании

- Что такое ловушка? Назовите ловушки для чтения, записи и `in`.
- Зачем внутри ловушки писать `Reflect.get(target, key, receiver)`, а не `target[key]`?
- Что произойдёт, если ловушка `set` вернёт `false`?
- Почему `new Proxy(new Map(), {}).get('a')` бросает ошибку?
- Как реализовать наблюдаемый объект на Proxy?
