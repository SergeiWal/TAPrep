## Обобщённые интерфейсы и псевдонимы

Параметры типа есть не только у функций. Обобщённый интерфейс описывает целое семейство типов:

```ts
interface Box<T> {
  value: T;
  map<U>(fn: (value: T) => U): Box<U>;
}

type Result<T, E = Error> =
  | { ok: true; value: T }
  | { ok: false; error: E };
```

`Array<T>`, `Promise<T>`, `Map<K, V>`, `Set<T>` — стандартные обобщённые интерфейсы. Запись `string[]` — сокращение для `Array<string>`.

## Обобщённые классы

У класса параметр типа объявляется после имени и доступен во всех членах экземпляра:

```ts
class Stack<T> {
  private items: T[] = [];

  push(item: T): void {
    this.items.push(item);
  }

  pop(): T | undefined {
    return this.items.pop();
  }

  get size(): number {
    return this.items.length;
  }
}

const numbers = new Stack<number>();
numbers.push(1);
numbers.push('2'); // Error
```

Аргумент типа выводится из конструктора, если тот принимает `T`: `new Box(42)` даст `Box<number>`. Если вывести не из чего, получится `unknown`, поэтому для пустых контейнеров аргумент пишут явно.

**Статические члены не видят параметр типа класса.** `static defaultValue: T` — ошибка: статическое поле одно на класс, а `T` у каждого экземпляра свой.

## Карта событий

Распространённый приём — описать набор событий объектом «имя → тип данных» и строить API от этой карты:

```ts
type Events = {
  login: { userId: string };
  logout: undefined;
  error: Error;
};

class Emitter<TEvents extends Record<string, unknown>> {
  private handlers: { [K in keyof TEvents]?: Array<(payload: TEvents[K]) => void> } = {};

  on<K extends keyof TEvents>(event: K, handler: (payload: TEvents[K]) => void): () => void {
    (this.handlers[event] ??= []).push(handler);
    return () => this.off(event, handler);
  }

  off<K extends keyof TEvents>(event: K, handler: (payload: TEvents[K]) => void): void {
    this.handlers[event] = this.handlers[event]?.filter((h) => h !== handler);
  }

  emit<K extends keyof TEvents>(event: K, payload: TEvents[K]): void {
    this.handlers[event]?.forEach((h) => h(payload));
  }
}

const bus = new Emitter<Events>();
bus.on('login', ({ userId }) => console.log(userId)); // payload выведен
bus.emit('login', { userId: 'u1' });
bus.emit('login', { id: 'u1' });   // Error
bus.emit('unknown', null);         // Error
```

Ключевое здесь — параметр метода `K extends keyof TEvents`: он связывает имя события с типом данных в каждом вызове. Если бы `on` принимал `event: keyof TEvents`, тип обработчика стал бы объединением всех типов данных.

## Ограничения на параметры класса

К параметрам класса применимы те же ограничения и значения по умолчанию, что и к функциям: `class Repository<T extends { id: string }>` гарантирует, что у каждой сущности есть `id`, и метод `findById(id: string): T | undefined` может на это полагаться.

## Интерфейс, класс или функция-фабрика

| Подход | Когда удобен |
|---|---|
| Обобщённый интерфейс | описать контракт, который реализуют разные объекты |
| Обобщённый класс | состояние плюс методы, `instanceof`, наследование |
| Фабрика `createX<T>()` с замыканием | приватность без `#`, нет проблем с `this` |

## Что спрашивают на собеседовании

- Почему статический член класса не может использовать параметр типа класса?
- Как вывести аргумент типа для `new Stack()` и что будет, если вывести не из чего?
- Как типизировать event emitter так, чтобы тип данных зависел от имени события?
- Зачем методу `on` собственный параметр `K`, если у класса уже есть `TEvents`?
