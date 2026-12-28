## Стратегия

Стратегия (Strategy) определяет семейство алгоритмов, выносит каждый в отдельный объект и делает их взаимозаменяемыми. **Контекст** хранит ссылку на стратегию и делегирует ей изменчивую часть работы вместо ветвлений.

```ts
interface ShippingStrategy { cost(weightKg: number): number; }
class Courier implements ShippingStrategy { cost(w: number) { return 5 + w * 2; } }
class Pickup implements ShippingStrategy { cost() { return 0; } }

class Checkout {
  constructor(private shipping: ShippingStrategy) {}
  setShipping(s: ShippingStrategy) { this.shipping = s; }   // замена во время работы
  total(subtotal: number, weight: number) { return subtotal + this.shipping.cost(weight); }
}
```

## Стратегия в JavaScript: функции

В языке с функциями первого класса **стратегия — это функция**. Чаще всего интерфейс и классы не нужны:

```js
const comparators = {
  priceAsc: (a, b) => a.price - b.price,
  priceDesc: (a, b) => b.price - a.price,
  newest: (a, b) => b.createdAt - a.createdAt,
  name: (a, b) => a.name.localeCompare(b.name),
};

function sortProducts(products, strategyName) {
  const compare = comparators[strategyName];
  if (!compare) throw new Error(`Unknown sort: ${strategyName}`);
  return [...products].sort(compare); // не меняем входной массив
}
```

Сам `Array.prototype.sort(compareFn)` — стратегия: алгоритм сортировки фиксирован, сравнение внедряется. Другие стратегии во фронтенде: правила валидации в библиотеках форм, `select` в React Query, политики повторов (`retryDelay: (attempt) => …`), форматтеры для осей графиков, пропсы `renderItem`. Словарь стратегий заменяет `switch` и служит обычным способом соблюсти принцип открытости/закрытости.

## Шаблонный метод

Шаблонный метод (Template Method) задаёт **скелет алгоритма** в базовом классе и позволяет подклассам переопределять отдельные шаги, не меняя структуры. Шаги бывают абстрактными (обязательными), со значением по умолчанию или необязательными **хуками**.

```ts
abstract class DataExporter {
  export(rows: Row[]) {                 // шаблон: фиксированный порядок
    const data = this.filter(rows);
    const text = this.format(data);
    return this.header() + text;
  }
  protected filter(rows: Row[]) { return rows; }   // хук со значением по умолчанию
  protected header() { return ''; }                // хук
  protected abstract format(rows: Row[]): string;  // обязательный шаг
}
class CsvExporter extends DataExporter {
  format(rows: Row[]) { return rows.map((r) => Object.values(r).join(',')).join('\n'); }
  header() { return 'id,name\n'; }
}
```

Жизненный цикл классовых компонентов React был шаблонным методом: алгоритмом владел React (монтирование → рендер → коммит → `componentDidMount`), а вы заполняли шаги.

## Шаблонный метод в JavaScript: функция высшего порядка

Вместо наследования шаги передаются функциями в функцию, которая владеет скелетом:

```js
const createExporter = ({ format, filter = (rows) => rows, header = () => '' }) =>
  (rows) => header() + format(filter(rows));

const exportCsv = createExporter({
  header: () => 'id,name\n',
  format: (rows) => rows.map((r) => `${r.id},${r.name}`).join('\n'),
});
```

Это шаблонный метод, реализованный параметрами в духе стратегии, — прямое применение принципа «композиция вместо наследования».

## Сравнение

| | Стратегия | Шаблонный метод |
|---|---|---|
| Что меняется | алгоритм целиком | отдельные шаги фиксированного алгоритма |
| Механизм (ООП) | композиция: контекст хранит стратегию | наследование: подкласс переопределяет шаги |
| Замена во время работы | да | нет, фиксирована подклассом |
| Идиома JS | передать функцию или словарь функций | функция высшего порядка, принимающая функции-шаги |
| Пример во фронтенде | `sort(compareFn)`, правила валидации | `createExporter({ format })`, хук загрузки данных с `select` и `onError` |

## Что спрашивают на собеседовании

- Как выглядит идиоматичная для JavaScript форма стратегии?
- Как словарь стратегий заменяет `switch` и помогает соблюсти OCP?
- Что такое хук в шаблонном методе и как реализовать паттерн без наследования?
- Стратегия и шаблонный метод: что меняется и как это связывается?
