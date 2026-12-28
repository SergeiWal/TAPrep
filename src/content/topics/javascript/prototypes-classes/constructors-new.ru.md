## Функции-конструкторы

До появления классов объекты одного «типа» создавали **функциями-конструкторами**, которые вызывают через `new`. По соглашению их имена начинаются с заглавной буквы:

```js
function User(name) {
  this.name = name;
}
User.prototype.greet = function () {
  return `Hi, ${this.name}`;
};
const ann = new User('Ann');
ann.greet(); // "Hi, Ann"
```

Методы кладут в `User.prototype`, чтобы все экземпляры делили одну функцию, а не получали каждый свою копию.

## Что делает `new`

`new Fn(...args)` выполняет такие шаги:

1. Создаёт новый пустой объект.
2. Устанавливает его `[[Prototype]]` равным `Fn.prototype` (или `Object.prototype`, если `Fn.prototype` не объект).
3. Вызывает `Fn` с `this`, привязанным к новому объекту, и переданными аргументами.
4. Если `Fn` вернула **объект** (в том числе функцию или массив), результатом `new` будет он; иначе (нет `return` или возвращён примитив) результатом будет новый объект.

Правило 4 часто удивляет:

```js
function A() { this.x = 1; return { y: 2 }; }
function B() { this.x = 1; return 42; }
new A(); // { y: 2 } — явно возвращённый объект побеждает
new B(); // { x: 1 } — примитив игнорируется
```

Не каждую функцию можно вызвать через `new`: у стрелочных функций, методов в сокращённой записи, асинхронных функций и генераторов нет `[[Construct]]`, и вызов бросает `TypeError`.

## `new.target`

Внутри функции `new.target` — это конструктор, к которому применили `new`, или `undefined` при обычном вызове. Так функция может заметить забытый `new`:

```js
function Point(x, y) {
  if (!new.target) return new Point(x, y);
  this.x = x;
  this.y = y;
}
```

## Свойство `constructor`

У объекта `prototype`, который функция получает по умолчанию, есть неперечисляемое свойство `constructor`, указывающее обратно на функцию: `User.prototype.constructor === User`. Экземпляры его наследуют, поэтому `ann.constructor === User`. Если целиком заменить `User.prototype = { ... }`, связь потеряется, пока её не восстановят. Это одна из причин, почему `constructor` — ненадёжная проверка типа.

## Как работает `instanceof`

`obj instanceof Fn` не смотрит на `constructor`. Он проходит по цепочке прототипов `obj` и проверяет, встречается ли там `Fn.prototype`:

```js
function myInstanceOf(obj, Fn) {
  if (obj === null || (typeof obj !== 'object' && typeof obj !== 'function')) return false;
  let proto = Object.getPrototypeOf(obj);
  while (proto !== null) {
    if (proto === Fn.prototype) return true;
    proto = Object.getPrototypeOf(proto);
  }
  return false;
}
```

Следствия: примитивы никогда не бывают экземплярами (`5 instanceof Number` ложно); замена `Fn.prototype` после создания объектов ломает для них `instanceof`; объекты из другого realm проверку не проходят. Класс может переопределить поведение оператора статическим методом `Symbol.hasInstance`. `Fn.prototype.isPrototypeOf(obj)` — та же проверка, записанная наоборот.

## Наследование без классов

Чтобы `Admin` наследовал от `User`, нужны две связи: одна для экземпляров и одна для вызова конструктора:

```js
function Admin(name, level) {
  User.call(this, name);         // запустить родительский конструктор на this
  this.level = level;
}
Admin.prototype = Object.create(User.prototype); // экземпляры наследуют методы User
Admin.prototype.constructor = Admin;             // восстановить связь
Admin.prototype.promote = function () { this.level++; };
```

| Шаг | Что будет без него |
|---|---|
| `User.call(this, name)` | у экземпляров не будет `name` |
| `Object.create(User.prototype)` | у экземпляров не будет `greet`; а `Admin.prototype = User.prototype` заставит оба конструктора делить один объект |
| восстановить `constructor` | `admin.constructor` будет указывать на `User` |

`class Admin extends User` делает всё это и вдобавок связывает собственный `[[Prototype]]` функции `Admin` с `User`, чтобы наследовались и статические методы.

## Что спрашивают на собеседовании

- Опишите по шагам, что делает `new`.
- Что произойдёт, если конструктор вернёт объект? А примитив?
- Как работает `instanceof`? Реализуйте его.
- Почему `obj.constructor` — ненадёжная проверка типа?
- Реализуйте наследование двух функций-конструкторов без `class`.
