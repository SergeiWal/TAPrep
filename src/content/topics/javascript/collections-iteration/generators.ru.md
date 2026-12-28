## Функция, которая умеет вставать на паузу

**Функция-генератор** (`function*`) при вызове не выполняется. Она возвращает **объект генератора**, который одновременно итератор и итерируемый объект. Каждый вызов `next()` выполняет тело до ближайшего `yield`, возвращает `{ value, done: false }` и останавливается там, сохраняя все локальные переменные. Когда тело завершается, `next()` возвращает `{ value: <возвращённое значение>, done: true }`.

```js
function* countdown(n) {
  while (n > 0) yield n--;
  return 'liftoff';
}
const gen = countdown(2);
gen.next(); // { value: 2, done: false }
gen.next(); // { value: 1, done: false }
gen.next(); // { value: 'liftoff', done: true }
gen.next(); // { value: undefined, done: true }
[...countdown(3)]; // [3, 2, 1] — возвращённое значение не входит
```

`for...of` и spread игнорируют значение, пришедшее вместе с `done: true`.

## Генераторы как фабрики итераторов

Чтобы написать `[Symbol.iterator]` вручную, нужен объект с `next` и ручное хранение состояния. Метод-генератор делает то же в несколько строк:

```js
class Range {
  constructor(from, to) { this.from = from; this.to = to; }
  *[Symbol.iterator]() {
    for (let i = this.from; i <= this.to; i++) yield i;
  }
}
[...new Range(1, 3)]; // [1, 2, 3]
```

Каждый вызов `[Symbol.iterator]()` создаёт новый генератор, поэтому диапазон можно обходить многократно. Сам объект генератора потребляется только один раз.

## Ленивые и бесконечные последовательности

Значения вычисляются по запросу, поэтому генераторы естественно описывают бесконечные последовательности и ленивые конвейеры:

```js
function* naturals() { let n = 1; while (true) yield n++; }
function* map(iterable, fn) { for (const x of iterable) yield fn(x); }
function* take(iterable, count) {
  if (count <= 0) return;
  for (const x of iterable) {
    yield x;
    if (--count === 0) return;
  }
}
[...take(map(naturals(), (n) => n * n), 3)]; // [1, 4, 9]
```

Вычисляются только три квадрата. Когда `take` завершается, внутренний `for...of` выходит из цикла и вызывает `return()` у генераторов выше по цепочке, закрывая их.

## Двусторонний обмен

`next(value)` возобновляет генератор, и выражение `yield`, на котором он стоял, принимает значение `value`. Аргумент первого `next()` игнорируется: ни один `yield` ещё не ждёт.

```js
function* dialog() {
  const name = yield 'What is your name?';
  const age = yield `Hi, ${name}. Your age?`;
  return `${name} is ${age}`;
}
const d = dialog();
d.next().value;        // "What is your name?"
d.next('Ann').value;   // "Hi, Ann. Your age?"
d.next(30).value;      // "Ann is 30"
```

`gen.throw(error)` возобновляет генератор, бросая исключение в месте остановки, и генератор может перехватить его через `try/catch`. `gen.return(value)` возобновляет его так, будто на месте `yield` стоит `return`: выполняются блоки `finally`, и генератор завершается. На этом механизме паузы и возобновления библиотеки вроде co и redux-saga строили асинхронный код до появления `async/await`, который по сути — генератор, управляемый промисами.

## Делегирование через `yield*`

`yield* iterable` выдаёт все значения другого итерируемого объекта (или генератора) и само принимает значение, которое тот генератор вернул:

```js
function* inner() { yield 1; yield 2; return 'inner done'; }
function* outer() {
  const result = yield* inner();
  yield result;
}
[...outer()]; // [1, 2, 'inner done']
```

Это удобно для рекурсивных структур, например обхода дерева:

```js
function* walk(node) {
  yield node.value;
  for (const child of node.children ?? []) yield* walk(child);
}
```

## Асинхронные генераторы

`async function*` объединяет обе идеи: внутри можно и `await`, и `yield`, а потребляется такой генератор через `for await...of`. Каждый `next()` возвращает промис. Типичные применения — постраничные API и потоки данных:

```js
async function* pages(url) {
  while (url) {
    const res = await fetch(url).then((r) => r.json());
    yield res.items;
    url = res.next;
  }
}
```

| | Генератор | Асинхронный генератор |
|---|---|---|
| Объявление | `function*` | `async function*` |
| `next()` возвращает | `{ value, done }` | `Promise<{ value, done }>` |
| Чем потребляется | `for...of`, spread | `for await...of` |
| Символ протокола | `Symbol.iterator` | `Symbol.asyncIterator` |

## Что спрашивают на собеседовании

- Что возвращает вызов функции-генератора? Когда начинает выполняться тело?
- Как передать значение внутрь генератора и почему аргумент первого `next()` игнорируется?
- Что делают методы `return()` и `throw()` у объекта генератора?
- Что делает `yield*` и какое значение принимает?
- Напишите ленивый `take` над бесконечным генератором. Как генераторы связаны с `async/await`?
