## Проблема

У некоторых объектов много необязательных частей: HTTP-запрос (метод, заголовки, query, тело, таймаут, повторы), URL, SQL-запрос, схема формы. Конструктор с десятью параметрами («телескопический конструктор») нечитаем, а создание объекта множеством мелких изменяемых шагов оставляет его наполовину инициализированным между шагами. Строитель (Builder) собирает сложный объект **пошагово** и отдаёт результат только тогда, когда тот готов.

## Классическая форма в ООП

Refactoring.guru перечисляет участников: интерфейс **Строителя** с шагами построения, **Конкретные строители**, которые их реализуют (возможно, создавая разные представления), **Продукт** и необязательный **Директор**, знающий порядок шагов для типовых конфигураций.

```ts
class RequestBuilder {
  private method = 'GET';
  private headers: Record<string, string> = {};
  private body?: string;
  constructor(private url: string) {}

  setMethod(m: string) { this.method = m; return this; }
  header(k: string, v: string) { this.headers[k] = v; return this; }
  json(data: unknown) { this.body = JSON.stringify(data); return this.header('Content-Type', 'application/json'); }
  build() { return { url: this.url, method: this.method, headers: { ...this.headers }, body: this.body }; }
}

// Директор: именованный рецепт
const createUserRequest = (user: unknown) =>
  new RequestBuilder('/api/users').setMethod('POST').json(user).build();
```

Возврат `this` из каждого шага даёт **fluent API** («текучий интерфейс»). `build()` может проверить объект целиком («у GET-запроса не бывает тела»).

## Знакомые строители во фронтенде

| Библиотека | Строитель |
|---|---|
| yup / zod | `z.string().min(3).email().optional()` |
| Knex, Kysely | `db.select('*').from('users').where('id', 1)` |
| `URL` / `URLSearchParams` | `url.searchParams.append('q', 'x')` |
| Тесты | строители тестовых данных: `aUser().withRole('admin').build()` |
| RTK | `builder.addCase(...).addMatcher(...)` в `extraReducers` |

## Изменяемый и неизменяемый строитель

У изменяемого строителя выше есть ловушка: шаги меняют общее состояние, поэтому частично настроенный строитель нельзя переиспользовать как шаблон.

```js
const base = new RequestBuilder('/api').header('Auth', token);
const a = base.setMethod('POST').build();
const b = base.build();  // тоже POST — base изменился
```

**Неизменяемый строитель** возвращает из каждого шага новый строитель, поэтому от любого префикса можно безопасно ответвиться. Так устроены схемы zod: `z.string().min(3)` не меняет `z.string()`.

```js
function urlBuilder(base, parts = [], query = []) {
  return {
    path: (segment) => urlBuilder(base, [...parts, segment], query),
    query: (key, value) => urlBuilder(base, parts, [...query, [key, value]]),
    build() {
      const path = parts.map(encodeURIComponent).join('/');
      const qs = query.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&');
      return base + (path ? '/' + path : '') + (qs ? '?' + qs : '');
    },
  };
}

const api = urlBuilder('https://x.dev').path('api');
api.path('users').query('page', 2).build(); // https://x.dev/api/users?page=2
api.path('posts').build();                  // https://x.dev/api/posts — api не тронут
```

## Функциональная альтернатива

В JavaScript строитель часто целиком заменяется **объектом параметров со значениями по умолчанию**:

```js
function createRequest({ url, method = 'GET', headers = {}, body, timeout = 5000 }) {
  return { url, method, headers, body, timeout };
}
```

Именованные поля решают проблему читаемости длинного списка параметров. Строитель стоит выбирать, когда у построения есть **порядок, проверка между шагами или переиспользуемые частичные конфигурации**; объект параметров — когда это просто «много необязательных полей». Конвейер преобразований (`pipe(withAuth, withJson(data))(baseRequest)`) — функциональная версия директора.

## Что спрашивают на собеседовании

- Какую проблему решает строитель по сравнению с конструктором на много параметров?
- Какова роль директора?
- Почему изменяемый fluent-строитель опасно переиспользовать и как это исправляет неизменяемый?
- Когда объект параметров со значениями по умолчанию лучше строителя?
