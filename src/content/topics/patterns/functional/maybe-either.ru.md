## Maybe: значения, которых может не быть

Данные во фронтенде полны дыр: необязательное поле из API, незалогиненный пользователь, элемент, не найденный через `find`. Обычный ответ — защитный `if (x != null)` на каждом шаге. **Maybe** переносит «значения может не быть» в контейнер, поэтому каждый шаг пишется так, будто значение есть.

```js
const Just = (x) => ({ map: (f) => Maybe.of(f(x)), chain: (f) => f(x), getOrElse: () => x, isNothing: false });
const Nothing = () => ({ map: () => Nothing(), chain: () => Nothing(), getOrElse: (d) => d, isNothing: true });
const Maybe = { of: (x) => (x === null || x === undefined ? Nothing() : Just(x)) };

const city = (user) =>
  Maybe.of(user)
    .map((u) => u.address)
    .map((a) => a.city)
    .map((c) => c.toUpperCase())
    .getOrElse('Unknown');

city({ address: { city: 'Riga' } }); // 'RIGA'
city({});                            // 'Unknown' — без TypeError
city(null);                          // 'Unknown'
```

`map` у `Nothing` ничего не делает, поэтому цепочка обрывается на первом отсутствующем значении. В терминах Mostly Adequate Guide `Maybe` — функтор, чья форма — «есть / нет».

**Опциональная цепочка** (`user?.address?.city ?? 'Unknown'`) закрывает простейший случай средствами языка, и для обычного доступа к свойствам ею и стоит пользоваться. Maybe оправдан, когда шаги — **функции** (разбор, поиск), которые могут не дать результата, когда «возможно, значение» нужно передавать как полноценную сущность или компоновать шаги через `chain`.

## `chain` (flatMap)

Если шаг сам возвращает Maybe — например, `findUser(id)` → Maybe, — то `map` дал бы `Maybe(Maybe(user))`. `chain` отображает и разворачивает один уровень:

```js
const findUser = (id) => Maybe.of(users.find((u) => u.id === id));
const managerName = (id) =>
  findUser(id)
    .chain((u) => findUser(u.managerId))   // Maybe, а не Maybe(Maybe)
    .map((m) => m.name)
    .getOrElse('—');
```

## Either: ошибки с причиной

Maybe сообщает, *что* значения нет, но не *почему*. У **Either** два случая: `Right(value)` для успеха и `Left(error)` для ошибки. `map` и `chain` работают с `Right` и пропускают `Left`, который доносит первую ошибку до конца. `fold(onLeft, onRight)` обрабатывает оба случая на краю.

```js
const Right = (x) => ({ map: (f) => Right(f(x)), chain: (f) => f(x), fold: (l, r) => r(x), isLeft: false });
const Left = (e) => ({ map: () => Left(e), chain: () => Left(e), fold: (l) => l(e), isLeft: true });

const parseAge = (s) => (/^\d+$/.test(s) ? Right(Number(s)) : Left('Возраст должен быть числом'));
const checkAdult = (n) => (n >= 18 ? Right(n) : Left('Нужно быть старше 18'));

const validateAge = (input) => parseAge(input).chain(checkAdult);

validateAge('42').fold((e) => `Ошибка: ${e}`, (n) => `OK ${n}`);  // 'OK 42'
validateAge('x').fold((e) => `Ошибка: ${e}`, (n) => `OK ${n}`);   // 'Ошибка: Возраст должен быть числом'
validateAge('12').fold((e) => `Ошибка: ${e}`, (n) => `OK ${n}`);  // 'Ошибка: Нужно быть старше 18'
```

## Either против исключений

| | `throw` / `try…catch` | Either |
|---|---|---|
| Видно в сигнатуре | нет | да (`Either<Error, T>`) |
| Поток управления | нелокальный переход | обычное возвращаемое значение |
| Композиция | блоки try вокруг шагов | `chain` |
| Если забыли обработать | непойманная ошибка во время работы | значение обёрнуто, без `fold` его не достать |
| Асинхронность | отклонённые промисы | `TaskEither` / `Result` в библиотеках |

Исключения по-прежнему уместны для действительно исключительных ситуаций (баги, нехватка памяти). Either подходит для **ожидаемых** ошибок: валидации, разбора, «не найдено», нарушения бизнес-правил. В экосистеме TypeScript это `Result<T, E>` (neverthrow), `Either` в fp-ts и Effect; облегчённая версия — размеченные объединения вида `{ ok: true, value } | { ok: false, error }`.

Важно: `chain` останавливается на **первой** ошибке. Для форм, где нужны **все** ошибки сразу, используют аппликативную «Validation», накапливающую `Left`, или просто запускают независимые валидаторы и собирают сообщения.

## Что спрашивают на собеседовании

- Какую проблему решает Maybe и когда достаточно опциональной цепочки?
- Чем отличаются `map` и `chain` у Maybe?
- Как Either проносит ошибку через конвейер и что делает `fold`?
- Когда Either предпочтительнее исключений и почему `chain` сообщает только первую ошибку?
