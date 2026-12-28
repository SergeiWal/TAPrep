## Приватные элементы

Имена, начинающиеся с `#`, объявляют **приватные** поля, методы и аксессоры. Это часть языка, а не соглашение об именах: код вне тела класса не может их прочитать, записать и даже обнаружить через рефлексию.

```js
class Account {
  #balance = 0;
  static #count = 0;

  constructor(owner) {
    this.owner = owner;
    Account.#count++;
  }
  deposit(amount) {
    this.#validate(amount);
    this.#balance += amount;
  }
  get balance() { return this.#balance; }
  #validate(amount) {
    if (amount <= 0) throw new RangeError('Amount must be positive');
  }
  static get count() { return Account.#count; }
}

const acc = new Account('Ann');
acc.deposit(100);
acc.balance;            // 100
acc.#balance;           // SyntaxError: вне тела класса
Object.keys(acc);       // ["owner"]
JSON.stringify(acc);    // {"owner":"Ann"}
```

Свойства приватных имён:

- Это не свойства объекта: `Object.keys`, `Reflect.ownKeys`, `for...in`, spread и `JSON.stringify` их не видят, а `Proxy` не перехватывает.
- Обращение к приватному имени у объекта, у которого его нет, бросает `TypeError` (а не возвращает `undefined`). Сюда относится вызов метода, использующего `this.#x`, с чужим `this` и обёртка экземпляра в `Proxy`: прокси — другой объект, без приватного слота.
- Приватность действует **на уровне класса, а не экземпляра**: метод может прочитать `other.#balance` другого экземпляра того же класса. Это позволяет писать методы вроде `equals(other)`.
- Подклассы не получают доступа к приватным именам родителя: потомок не может прочитать `this.#balance`, объявленное в родителе, но может пользоваться публичными методами родителя, которые это делают.

## Проверка «бренда» через `#x in obj`

`#field in obj` возвращает `true`, если у `obj` есть это приватное поле, и не бросает ошибку. Это надёжный способ проверить, что объект создан этим классом, в отличие от `instanceof`, который можно обмануть подменой прототипа:

```js
class Point {
  #x;
  constructor(x) { this.#x = x; }
  static isPoint(value) { return #x in value; }
}
Point.isPoint(new Point(1));                   // true
Point.isPoint(Object.create(Point.prototype)); // false, хотя instanceof даст true
```

## Статические члены

Статические (`static`) члены принадлежат самому классу, а не экземплярам: служебные функции, фабрики, константы, кэши.

```js
class Color {
  static WHITE = new Color(255, 255, 255);
  static fromHex(hex) { /* ... */ }
  constructor(r, g, b) { Object.assign(this, { r, g, b }); }
}
Color.WHITE;                // работает
new Color(0, 0, 0).fromHex; // undefined: у экземпляров его нет
```

Внутри статического метода `this` — класс, на котором метод вызвали, поэтому `static create() { return new this(); }` при вызове `SubClass.create()` создаст экземпляр подкласса. Статические члены наследуются, потому что `class B extends A` делает `Object.getPrototypeOf(B) === A`.

**Статические блоки инициализации** выполняются один раз при вычислении класса и имеют доступ к приватным именам — это удобно для сложной настройки:

```js
class Config {
  static #defaults;
  static {
    Config.#defaults = Object.freeze({ retries: 3 });
  }
}
```

## Способы скрыть состояние

| Способ | Настоящая приватность | Общие методы | Видно через рефлексию | Работает с `Proxy` |
|---|---|---|---|---|
| Поле `#private` | да | да | нет | нет (у прокси нет слота) |
| Замыкание в конструкторе или фабрике | да | нет, на каждый экземпляр | нет | да |
| `WeakMap` с экземпляром в роли ключа | да (если сама `WeakMap` скрыта) | да | нет | только через исходный объект |
| Ключ-`Symbol` | нет: `Object.getOwnPropertySymbols` его найдёт | да | да | да |
| Соглашение `_underscore` | нет | да | да | да |

## Что спрашивают на собеседовании

- Чем поля `#private` отличаются от свойств с ключом-`Symbol` или префиксом `_`?
- Может ли метод обратиться к `#field` другого экземпляра того же класса?
- Что делает `#x in obj` и почему это бывает лучше `instanceof`?
- Чему равен `this` в статическом методе и как наследуются статические члены?
- Почему приватные поля ломаются, если обернуть экземпляр в `Proxy`?
