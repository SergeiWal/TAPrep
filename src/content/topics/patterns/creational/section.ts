import type { SectionDef } from '../../../types';

export const creational: SectionDef = {
  id: 'creational',
  title: { ru: 'Порождающие паттерны', en: 'Creational patterns' },
  summary: {
    ru: 'Фабричный метод, абстрактная фабрика, строитель, прототип и одиночка: классическая форма из ООП и её замена функциями и модулями JavaScript.',
    en: 'Factory Method, Abstract Factory, Builder, Prototype and Singleton: the classic OOP shape and its replacement with JavaScript functions and modules.',
  },
  articles: [
    {
      id: 'factory-method-abstract-factory',
      title: { ru: 'Фабричный метод и абстрактная фабрика', en: 'Factory Method and Abstract Factory' },
      summary: {
        ru: 'Решение «какой тип создать» в одном месте: подклассы-создатели, фабричные функции и семейства продуктов.',
        en: 'Deciding "which type to create" in one place: creator subclasses, factory functions and product families.',
      },
      sources: [
        { title: 'Refactoring.Guru — Factory Method', url: 'https://refactoring.guru/design-patterns/factory-method' },
        { title: 'Refactoring.Guru — Abstract Factory', url: 'https://refactoring.guru/design-patterns/abstract-factory' },
        { title: 'patterns.dev — Factory Pattern', url: 'https://www.patterns.dev/vanilla/factory-pattern' },
      ],
      quiz: [
        {
          id: 'subclass-decides',
          kind: 'single',
          prompt: { ru: 'Что в классическом фабричном методе решают подклассы?', en: 'In the classic Factory Method, what do subclasses decide?' },
          options: [
            { id: 'a', text: { ru: 'Какой конкретный класс продукта создать', en: 'Which concrete product class to instantiate' } },
            { id: 'b', text: { ru: 'Как продукт будет использован в бизнес-логике', en: 'How the product is used in business logic' } },
            { id: 'c', text: { ru: 'Сколько экземпляров создателя может существовать', en: 'How many creator instances may exist' } },
            { id: 'd', text: { ru: 'В каком порядке вызываются шаги построения', en: 'In which order construction steps run' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Логика использования живёт в базовом создателе, а подклассы переопределяют только шаг создания. Количество экземпляров — тема одиночки, порядок шагов — строителя.',
            en: 'The usage logic lives in the base creator; subclasses override only the creation step. Instance count is Singleton\'s topic, step order is Builder\'s.',
          },
          difficulty: 1,
        },
        {
          id: 'js-factories',
          kind: 'multiple',
          prompt: { ru: 'Что из перечисленного — фабрики в смысле этого паттерна?', en: 'Which of these are factories in the sense of this pattern?' },
          options: [
            { id: 'a', text: '`document.createElement("div")`' },
            { id: 'b', text: '`React.createElement(type, props)`' },
            { id: 'c', text: { ru: 'Словарь `{ toast: (t) => ..., banner: (t) => ... }` с функцией выбора', en: 'A map `{ toast: (t) => ..., banner: (t) => ... }` with a lookup function' } },
            { id: 'd', text: '`Array.prototype.forEach`' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Все три скрывают выбор конкретного создаваемого объекта за параметром. `forEach` ничего не создаёт — это обход коллекции.',
            en: 'All three hide the choice of the concrete object behind a parameter. `forEach` creates nothing — it iterates a collection.',
          },
          difficulty: 1,
        },
        {
          id: 'family-consistency',
          kind: 'single',
          prompt: { ru: 'Какую главную проблему решает абстрактная фабрика?', en: 'What is the main problem Abstract Factory solves?' },
          options: [
            { id: 'a', text: { ru: 'Согласованность: продукты одного семейства (например, одной темы) не смешиваются с другими', en: 'Consistency: products of one family (e.g. one theme) are never mixed with another\'s' } },
            { id: 'b', text: { ru: 'Ускорение создания объектов', en: 'Faster object creation' } },
            { id: 'c', text: { ru: 'Пошаговую сборку одного сложного объекта', en: 'Step-by-step assembly of one complex object' } },
            { id: 'd', text: { ru: 'Глобальный доступ к единственному экземпляру', en: 'Global access to a single instance' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Семейство выбирают один раз, и все продукты берутся из него, поэтому светлая кнопка не окажется рядом с тёмным полем ввода. Пошаговая сборка — строитель, единственный экземпляр — одиночка.',
            en: 'The family is chosen once and every product comes from it, so a light button never ends up next to a dark input. Step-by-step assembly is Builder; a single instance is Singleton.',
          },
          difficulty: 1,
        },
        {
          id: 'new-product-kind',
          kind: 'single',
          prompt: {
            ru: 'В абстрактной фабрике есть семейства `light`, `dark`, `contrast` с продуктами `button` и `input`. Что дороже добавить?',
            en: 'An Abstract Factory has `light`, `dark`, `contrast` families with `button` and `input` products. What is more expensive to add?',
          },
          options: [
            { id: 'a', text: { ru: 'Новое семейство `sepia`', en: 'A new `sepia` family' } },
            { id: 'b', text: { ru: 'Новый вид продукта `checkbox`', en: 'A new `checkbox` product kind' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Новый вид продукта нужно реализовать в каждом из трёх семейств и добавить в интерфейс фабрики. Новое семейство — это одна новая реализация существующего интерфейса.',
            en: 'A new product kind must be implemented in each of the three families and added to the factory interface. A new family is one new implementation of the existing interface.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'notification-factory',
          title: { ru: 'Фабрика уведомлений', en: 'Notification factory' },
          description: {
            ru: 'Напишите `createNotification(type, text)`. Типы: `"toast"` → `{ kind: "toast", text, timeout: 3000 }`, `"banner"` → `{ kind: "banner", text, dismissible: true }`, `"modal"` → `{ kind: "modal", text, actions: ["ok"] }`. Неизвестный тип бросает `Error` с текстом `Unknown notification type: <type>`. Каждый вызов возвращает новый объект.',
            en: 'Write `createNotification(type, text)`. Types: `"toast"` → `{ kind: "toast", text, timeout: 3000 }`, `"banner"` → `{ kind: "banner", text, dismissible: true }`, `"modal"` → `{ kind: "modal", text, actions: ["ok"] }`. An unknown type throws an `Error` with the message `Unknown notification type: <type>`. Every call returns a new object.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function createNotification(type, text) {\n  // your code\n}\n',
          solution:
            'const notificationFactories = {\n  toast: (text) => ({ kind: "toast", text, timeout: 3000 }),\n  banner: (text) => ({ kind: "banner", text, dismissible: true }),\n  modal: (text) => ({ kind: "modal", text, actions: ["ok"] }),\n};\n\nfunction createNotification(type, text) {\n  const factory = notificationFactories[type];\n  if (!factory) throw new Error("Unknown notification type: " + type);\n  return factory(text);\n}\n',
          tests: `
test('creates each type', () => {
  expect(createNotification('toast', 'Hi')).toEqual({ kind: 'toast', text: 'Hi', timeout: 3000 });
  expect(createNotification('banner', 'B')).toEqual({ kind: 'banner', text: 'B', dismissible: true });
  expect(createNotification('modal', 'M')).toEqual({ kind: 'modal', text: 'M', actions: ['ok'] });
});

test('unknown type throws', () => {
  expect(() => createNotification('sms', 'x')).toThrow('Unknown notification type: sms');
});

test('returns fresh objects', () => {
  const a = createNotification('modal', 'x');
  const b = createNotification('modal', 'x');
  a.actions.push('cancel');
  expect(b.actions).toEqual(['ok']);
});
`,
          hints: [
            { ru: 'Словарь `тип → функция` проще и расширяемее, чем `switch`.', en: 'A `type → function` map is simpler and more extensible than a `switch`.' },
          ],
        },
        {
          id: 'ui-kit-factory',
          title: { ru: 'Абстрактная фабрика UI-кита', en: 'UI kit abstract factory' },
          description: {
            ru: 'Напишите `getUiKit(theme)` для тем `"light"` и `"dark"`. Кит — объект с фабриками `button(label)` → `{ type: "button", label, theme }` и `input(placeholder)` → `{ type: "input", placeholder, theme }`. Неизвестная тема бросает `Error`. Затем `renderLogin(kit)` возвращает `[kit.input("Email"), kit.button("Sign in")]` — функция не знает о темах.',
            en: 'Write `getUiKit(theme)` for themes `"light"` and `"dark"`. A kit is an object with factories `button(label)` → `{ type: "button", label, theme }` and `input(placeholder)` → `{ type: "input", placeholder, theme }`. An unknown theme throws an `Error`. Then `renderLogin(kit)` returns `[kit.input("Email"), kit.button("Sign in")]` — the function knows nothing about themes.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function getUiKit(theme) {\n  // your code\n}\n\nfunction renderLogin(kit) {\n  return [];\n}\n',
          solution:
            'function makeKit(theme) {\n  return {\n    button: (label) => ({ type: "button", label, theme }),\n    input: (placeholder) => ({ type: "input", placeholder, theme }),\n  };\n}\n\nconst kits = { light: makeKit("light"), dark: makeKit("dark") };\n\nfunction getUiKit(theme) {\n  const kit = kits[theme];\n  if (!kit) throw new Error("Unknown theme: " + theme);\n  return kit;\n}\n\nfunction renderLogin(kit) {\n  return [kit.input("Email"), kit.button("Sign in")];\n}\n',
          tests: `
test('dark kit produces dark products', () => {
  const kit = getUiKit('dark');
  expect(kit.button('Go')).toEqual({ type: 'button', label: 'Go', theme: 'dark' });
  expect(kit.input('Name')).toEqual({ type: 'input', placeholder: 'Name', theme: 'dark' });
});

test('renderLogin keeps the family consistent', () => {
  const ui = renderLogin(getUiKit('light'));
  expect(ui).toHaveLength(2);
  expect(ui.every((el) => el.theme === 'light')).toBe(true);
  expect(ui[1].label).toBe('Sign in');
});

test('renderLogin works with any kit', () => {
  const fake = { button: (l) => 'B:' + l, input: (p) => 'I:' + p };
  expect(renderLogin(fake)).toEqual(['I:Email', 'B:Sign in']);
});

test('unknown theme throws', () => {
  expect(() => getUiKit('sepia')).toThrow();
});
`,
          hints: [
            { ru: 'Одна функция `makeKit(theme)` может построить оба семейства.', en: 'One `makeKit(theme)` function can build both families.' },
          ],
        },
      ],
    },
    {
      id: 'builder',
      title: { ru: 'Строитель', en: 'Builder' },
      summary: {
        ru: 'Пошаговая сборка сложного объекта, директор, fluent API, неизменяемые строители и объект параметров как альтернатива.',
        en: 'Step-by-step assembly of a complex object, the Director, fluent APIs, immutable builders and the options object alternative.',
      },
      sources: [
        { title: 'Refactoring.Guru — Builder', url: 'https://refactoring.guru/design-patterns/builder' },
        { title: 'Zod — Documentation', url: 'https://zod.dev/' },
      ],
      quiz: [
        {
          id: 'director-role',
          kind: 'single',
          prompt: { ru: 'Какова роль Директора в паттерне Строитель?', en: 'What is the role of the Director in the Builder pattern?' },
          options: [
            { id: 'a', text: { ru: 'Знает порядок шагов для типовых конфигураций', en: 'It knows the order of steps for common configurations' } },
            { id: 'b', text: { ru: 'Хранит единственный экземпляр продукта', en: 'It stores the single product instance' } },
            { id: 'c', text: { ru: 'Клонирует готовые продукты', en: 'It clones finished products' } },
            { id: 'd', text: { ru: 'Обязательно создаёт строителя через `new`', en: 'It must create the builder with `new`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Директор — необязательный участник, именованный рецепт: «POST-запрос с JSON» как последовательность шагов строителя. Клонирование — прототип, единственный экземпляр — одиночка.',
            en: 'The Director is an optional participant, a named recipe: "a POST request with JSON" as a sequence of builder steps. Cloning is Prototype; a single instance is Singleton.',
          },
          difficulty: 1,
        },
        {
          id: 'mutable-trap',
          kind: 'single',
          prompt: {
            ru: 'Что вернёт `b.method`, если строитель изменяемый и каждый шаг возвращает `this`?\n\n```js\nconst base = new RequestBuilder("/api");\nconst a = base.setMethod("POST").build();\nconst b = base.build();\n```',
            en: 'What is `b.method` if the builder is mutable and every step returns `this`?\n\n```js\nconst base = new RequestBuilder("/api");\nconst a = base.setMethod("POST").build();\nconst b = base.build();\n```',
          },
          options: [
            { id: 'a', text: '`"GET"`' },
            { id: 'b', text: '`"POST"`' },
            { id: 'c', text: '`undefined`' },
          ],
          correct: ['b'],
          explanation: {
            ru: '`setMethod` изменил общее состояние `base`, поэтому и `b` получил POST. Неизменяемый строитель возвращал бы из каждого шага новый объект, и `base` остался бы GET.',
            en: '`setMethod` mutated the shared state of `base`, so `b` got POST too. An immutable builder would return a new object from each step and `base` would stay GET.',
          },
          difficulty: 2,
        },
        {
          id: 'builder-examples',
          kind: 'multiple',
          prompt: { ru: 'Где во фронтенде встречается паттерн Строитель?', en: 'Where does the Builder pattern appear on the frontend?' },
          options: [
            { id: 'a', text: '`z.string().min(3).email()`' },
            { id: 'b', text: { ru: '`builder.addCase(...)` в `extraReducers` RTK', en: '`builder.addCase(...)` in RTK `extraReducers`' } },
            { id: 'c', text: { ru: 'Строители тестовых данных `aUser().withRole("admin").build()`', en: 'Test data builders `aUser().withRole("admin").build()`' } },
            { id: 'd', text: '`JSON.parse(text)`' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Схемы zod, построитель редьюсеров RTK и строители тестовых данных собирают объект пошагово через fluent-цепочку. `JSON.parse` создаёт объект за один вызов.',
            en: 'Zod schemas, the RTK reducer builder and test data builders assemble an object step by step through a fluent chain. `JSON.parse` creates an object in one call.',
          },
          difficulty: 1,
        },
        {
          id: 'options-object',
          kind: 'single',
          prompt: { ru: 'Когда объект параметров со значениями по умолчанию лучше строителя?', en: 'When is an options object with defaults better than a builder?' },
          options: [
            { id: 'a', text: { ru: 'Когда это просто много необязательных полей без порядка и проверок между шагами', en: 'When it is just many optional fields with no order or cross-step validation' } },
            { id: 'b', text: { ru: 'Когда нужно переиспользовать частичные конфигурации как шаблоны', en: 'When partial configurations must be reused as templates' } },
            { id: 'c', text: { ru: 'Когда шаги нужно выполнять в строгом порядке', en: 'When steps must run in a strict order' } },
            { id: 'd', text: { ru: 'Никогда', en: 'Never' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Именованные поля уже решают проблему длинного списка параметров. Строитель окупается, когда есть порядок, проверка всего объекта или ветвление от частичных конфигураций.',
            en: 'Named fields already solve the long parameter list. A builder pays off when there is an order, whole-object validation or branching from partial configurations.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'url-builder',
          title: { ru: 'Неизменяемый строитель URL', en: 'Immutable URL builder' },
          description: {
            ru: 'Напишите `urlBuilder(base)` с fluent API: `path(segment)` добавляет сегмент пути, `query(key, value)` добавляет параметр, `build()` возвращает строку. Сегменты и параметры кодируются `encodeURIComponent`, параметры идут в порядке добавления. Каждый шаг возвращает **новый** строитель: от общего префикса можно ответвиться. Пример: `urlBuilder("https://x.dev").path("api").path("users").query("page", 2).build()` → `"https://x.dev/api/users?page=2"`.',
            en: 'Write `urlBuilder(base)` with a fluent API: `path(segment)` appends a path segment, `query(key, value)` appends a parameter, `build()` returns the string. Segments and parameters are encoded with `encodeURIComponent`, parameters keep insertion order. Every step returns a **new** builder, so a shared prefix can branch. Example: `urlBuilder("https://x.dev").path("api").path("users").query("page", 2).build()` → `"https://x.dev/api/users?page=2"`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function urlBuilder(base) {\n  const parts = [];\n  return {\n    path(segment) {\n      parts.push(segment);\n      return this;\n    },\n    query(key, value) {\n      return this;\n    },\n    build() {\n      return base + "/" + parts.join("/");\n    },\n  };\n}\n',
          solution:
            'function urlBuilder(base, parts = [], params = []) {\n  return {\n    path: (segment) => urlBuilder(base, [...parts, segment], params),\n    query: (key, value) => urlBuilder(base, parts, [...params, [key, value]]),\n    build() {\n      const path = parts.map((p) => encodeURIComponent(p)).join("/");\n      const qs = params.map(([k, v]) => encodeURIComponent(k) + "=" + encodeURIComponent(v)).join("&");\n      return base + (path ? "/" + path : "") + (qs ? "?" + qs : "");\n    },\n  };\n}\n',
          tests: `
test('builds path and query', () => {
  const url = urlBuilder('https://x.dev').path('api').path('users').query('page', 2).query('q', 'a b').build();
  expect(url).toBe('https://x.dev/api/users?page=2&q=a%20b');
});

test('base alone', () => {
  expect(urlBuilder('https://x.dev').build()).toBe('https://x.dev');
});

test('encodes path segments', () => {
  expect(urlBuilder('h').path('a/b').build()).toBe('h/a%2Fb');
});

test('steps do not mutate the prefix', () => {
  const api = urlBuilder('https://x.dev').path('api');
  const users = api.path('users').query('page', 1).build();
  const posts = api.path('posts').build();
  expect(users).toBe('https://x.dev/api/users?page=1');
  expect(posts).toBe('https://x.dev/api/posts');
  expect(api.build()).toBe('https://x.dev/api');
});
`,
          hints: [
            { ru: 'Передавайте накопленные `parts` и `params` новыми массивами в рекурсивный вызов `urlBuilder`.', en: 'Pass the accumulated `parts` and `params` as new arrays into a recursive `urlBuilder` call.' },
          ],
        },
      ],
    },
    {
      id: 'prototype',
      title: { ru: 'Прототип', en: 'Prototype' },
      summary: {
        ru: 'Клонирование вместо создания с нуля, поверхностная и глубокая копия, отличие от прототипного наследования.',
        en: 'Cloning instead of building from scratch, shallow vs deep copy, and how it differs from prototypal inheritance.',
      },
      sources: [
        { title: 'Refactoring.Guru — Prototype', url: 'https://refactoring.guru/design-patterns/prototype' },
        { title: 'MDN — structuredClone()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone' },
        { title: 'MDN — Inheritance and the prototype chain', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Inheritance_and_the_prototype_chain' },
      ],
      quiz: [
        {
          id: 'shallow-bug',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nconst widget = { title: "A", options: { color: "green" } };\nconst copy = { ...widget };\ncopy.options.color = "red";\nconsole.log(widget.options.color);\n```',
            en: 'What does the code print?\n\n```js\nconst widget = { title: "A", options: { color: "green" } };\nconst copy = { ...widget };\ncopy.options.color = "red";\nconsole.log(widget.options.color);\n```',
          },
          options: [
            { id: 'a', text: '`green`' },
            { id: 'b', text: '`red`' },
            { id: 'c', text: '`undefined`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Spread делает поверхностную копию: `copy.options` и `widget.options` — один и тот же объект. Для независимой копии вложенных данных нужен глубокий клон.',
            en: 'Spread makes a shallow copy: `copy.options` and `widget.options` are the same object. An independent copy of nested data needs a deep clone.',
          },
          difficulty: 1,
        },
        {
          id: 'object-create',
          kind: 'single',
          prompt: { ru: 'Что делает `Object.create(proto)`?', en: 'What does `Object.create(proto)` do?' },
          options: [
            { id: 'a', text: { ru: 'Создаёт пустой объект, чей `[[Prototype]]` указывает на `proto`; свойства не копируются', en: 'Creates an empty object whose `[[Prototype]]` points to `proto`; no properties are copied' } },
            { id: 'b', text: { ru: 'Делает глубокую копию `proto`', en: 'Makes a deep copy of `proto`' } },
            { id: 'c', text: { ru: 'Делает поверхностную копию `proto`', en: 'Makes a shallow copy of `proto`' } },
            { id: 'd', text: { ru: 'Замораживает `proto`', en: 'Freezes `proto`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Новый объект делегирует к `proto` по цепочке прототипов, поэтому изменения `proto` видны через него. Это противоположность клонированию, где копия независима.',
            en: 'The new object delegates to `proto` through the prototype chain, so changes to `proto` are visible through it. That is the opposite of cloning, where the copy is independent.',
          },
          difficulty: 2,
        },
        {
          id: 'structured-clone-limits',
          kind: 'multiple',
          prompt: { ru: 'Что не переносится через `structuredClone` так, как в оригинале?', en: 'What does `structuredClone` not carry over as in the original?' },
          options: [
            { id: 'a', text: { ru: 'Функции (вызывают ошибку)', en: 'Functions (they throw)' } },
            { id: 'b', text: { ru: 'Прототип экземпляра класса (получится обычный объект)', en: 'A class instance\'s prototype (you get a plain object)' } },
            { id: 'c', text: { ru: 'Объекты `Date`', en: '`Date` objects' } },
            { id: 'd', text: { ru: 'Циклические ссылки', en: 'Circular references' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Алгоритм структурного клонирования поддерживает `Date`, `Map`, `Set` и циклы, но бросает `DataCloneError` на функциях и не сохраняет прототипы классов. Как раз `JSON.parse(JSON.stringify())` ломается на `Date` и циклах.',
            en: 'The structured clone algorithm supports `Date`, `Map`, `Set` and cycles, but throws `DataCloneError` on functions and drops class prototypes. It is `JSON.parse(JSON.stringify())` that breaks on `Date` and cycles.',
          },
          difficulty: 2,
        },
        {
          id: 'pattern-vs-language',
          kind: 'single',
          prompt: { ru: 'Чем паттерн Прототип отличается от прототипного наследования JS?', en: 'How does the Prototype pattern differ from JS prototypal inheritance?' },
          options: [
            { id: 'a', text: { ru: 'Паттерн — про клонирование независимой копии, наследование — про делегирование поиска свойств', en: 'The pattern is about cloning an independent copy; inheritance is about delegating property lookup' } },
            { id: 'b', text: { ru: 'Это одно и то же', en: 'They are the same' } },
            { id: 'c', text: { ru: 'Паттерн работает только с классами ES2015', en: 'The pattern only works with ES2015 classes' } },
            { id: 'd', text: { ru: 'Наследование создаёт глубокие копии', en: 'Inheritance creates deep copies' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Клон живёт сам по себе, а объект, связанный через `[[Prototype]]`, продолжает зависеть от прототипа. Паттерн можно реализовать и без классов — методом `clone` или функцией копирования.',
            en: 'A clone lives on its own, while an object linked through `[[Prototype]]` keeps depending on its prototype. The pattern can be implemented without classes — with a `clone` method or a copy function.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'clone-widget',
          title: { ru: 'Дублирование виджета', en: 'Duplicate a widget' },
          description: {
            ru: 'Напишите `deepClone(value)` для простых данных (объекты, массивы, примитивы) и `duplicateWidget(widget, overrides)`, которая возвращает глубокую копию виджета с применёнными поверх полями `overrides` (поверхностно, на верхнем уровне). Оригинал не должен меняться при изменении копии на любой глубине.',
            en: 'Write `deepClone(value)` for plain data (objects, arrays, primitives) and `duplicateWidget(widget, overrides)`, which returns a deep copy of the widget with the `overrides` fields applied on top (shallowly, at the top level). The original must not change when the copy is changed at any depth.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function deepClone(value) {\n  return value;\n}\n\nfunction duplicateWidget(widget, overrides) {\n  return { ...widget, ...overrides };\n}\n',
          solution:
            'function deepClone(value) {\n  if (Array.isArray(value)) return value.map(deepClone);\n  if (value !== null && typeof value === "object") {\n    const copy = {};\n    for (const key of Object.keys(value)) copy[key] = deepClone(value[key]);\n    return copy;\n  }\n  return value;\n}\n\nfunction duplicateWidget(widget, overrides) {\n  return { ...deepClone(widget), ...overrides };\n}\n',
          tests: `
const make = () => ({ id: 1, title: 'Revenue', series: [1, 2, [3]], options: { color: 'green', axis: { min: 0 } } });

test('deepClone copies nested data', () => {
  const original = make();
  const copy = deepClone(original);
  expect(copy).toEqual(original);
  expect(copy).not.toBe(original);
  copy.options.axis.min = 10;
  copy.series[2].push(4);
  expect(original.options.axis.min).toBe(0);
  expect(original.series[2]).toEqual([3]);
});

test('duplicateWidget applies overrides', () => {
  const dup = duplicateWidget(make(), { id: 2, title: 'Revenue (copy)' });
  expect(dup.id).toBe(2);
  expect(dup.title).toBe('Revenue (copy)');
  expect(dup.options.color).toBe('green');
});

test('duplicate is independent', () => {
  const original = make();
  const dup = duplicateWidget(original, { id: 2 });
  dup.options.color = 'red';
  expect(original.options.color).toBe('green');
});

test('keeps primitives and null', () => {
  expect(deepClone(null)).toBeNull();
  expect(deepClone({ a: null, b: 'x' })).toEqual({ a: null, b: 'x' });
});
`,
          hints: [
            { ru: 'Проверьте `null` отдельно: `typeof null === "object"`.', en: 'Handle `null` separately: `typeof null === "object"`.' },
          ],
        },
      ],
    },
    {
      id: 'singleton',
      title: { ru: 'Одиночка и почему его заменяют модули', en: 'Singleton and why modules replace it' },
      summary: {
        ru: 'Единственный экземпляр с глобальным доступом, его недостатки, ES-модули как одиночки, ленивые экземпляры и DI.',
        en: 'A single instance with global access, its downsides, ES modules as singletons, lazy instances and DI.',
      },
      sources: [
        { title: 'Refactoring.Guru — Singleton', url: 'https://refactoring.guru/design-patterns/singleton' },
        { title: 'patterns.dev — Singleton Pattern', url: 'https://www.patterns.dev/vanilla/singleton-pattern' },
        { title: 'MDN — JavaScript modules', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules' },
      ],
      quiz: [
        {
          id: 'two-problems',
          kind: 'single',
          prompt: { ru: 'Почему refactoring.guru говорит, что одиночка нарушает SRP?', en: 'Why does refactoring.guru say Singleton violates SRP?' },
          options: [
            { id: 'a', text: { ru: 'Он одновременно гарантирует единственность экземпляра и даёт глобальный доступ', en: 'It both guarantees a single instance and provides global access' } },
            { id: 'b', text: { ru: 'У него приватный конструктор', en: 'It has a private constructor' } },
            { id: 'c', text: { ru: 'Он медленный', en: 'It is slow' } },
            { id: 'd', text: { ru: 'Он не может иметь методов', en: 'It cannot have methods' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Одиночка решает две разные задачи сразу, плюс сам класс управляет своим временем жизни. Приватный конструктор — лишь средство реализации.',
            en: 'Singleton solves two different problems at once, and the class also manages its own lifetime. The private constructor is just an implementation device.',
          },
          difficulty: 1,
        },
        {
          id: 'module-singleton',
          kind: 'single',
          prompt: { ru: 'Почему значение, экспортированное из ES-модуля, ведёт себя как одиночка?', en: 'Why does a value exported from an ES module behave like a singleton?' },
          options: [
            { id: 'a', text: { ru: 'Модуль вычисляется один раз, и все импорты получают привязки из кэша модулей', en: 'The module is evaluated once and every import gets bindings from the module cache' } },
            { id: 'b', text: { ru: 'Экспорт автоматически замораживается', en: 'Exports are frozen automatically' } },
            { id: 'c', text: { ru: 'Бандлер копирует значение в каждый импорт', en: 'The bundler copies the value into every import' } },
            { id: 'd', text: { ru: 'Так работает только `export default`', en: 'Only `export default` works this way' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Модульная система кэширует вычисленный модуль, поэтому все импортёры видят один объект. Экспорт не замораживается и не копируется; именованные экспорты ведут себя так же.',
            en: 'The module system caches the evaluated module, so all importers see the same object. Exports are neither frozen nor copied; named exports behave the same way.',
          },
          difficulty: 1,
        },
        {
          id: 'ssr-leak',
          kind: 'single',
          prompt: {
            ru: 'Redux-стор создан на уровне модуля и используется при серверном рендеринге. В чём риск?',
            en: 'A Redux store is created at module level and used during server-side rendering. What is the risk?',
          },
          options: [
            { id: 'a', text: { ru: 'Стор общий для всех запросов, и данные одного пользователя попадают в ответ другому', en: 'The store is shared by all requests, so one user\'s data leaks into another\'s response' } },
            { id: 'b', text: { ru: 'Стор пересоздаётся на каждый импорт', en: 'The store is recreated on every import' } },
            { id: 'c', text: { ru: 'Сервер не умеет выполнять Redux', en: 'The server cannot run Redux' } },
            { id: 'd', text: { ru: 'Рисков нет', en: 'There is no risk' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Процесс Node живёт долго и обслуживает много запросов, а модуль вычислен один раз. Поэтому стор создают на каждый запрос.',
            en: 'A Node process is long-lived and serves many requests, while the module is evaluated once. That is why a store is created per request.',
          },
          difficulty: 2,
        },
        {
          id: 'twice',
          kind: 'multiple',
          prompt: { ru: 'Когда «одиночка» на модуле может оказаться в двух экземплярах?', en: 'When can a module-based "singleton" end up with two instances?' },
          options: [
            { id: 'a', text: { ru: 'В `node_modules` две разные версии пакета', en: 'Two different versions of the package in `node_modules`' } },
            { id: 'b', text: { ru: 'Микрофронтенды или module federation загрузили модуль дважды', en: 'Micro-frontends or module federation loaded the module twice' } },
            { id: 'c', text: { ru: 'В тестах после `jest.resetModules()`', en: 'In tests after `jest.resetModules()`' } },
            { id: 'd', text: { ru: 'Модуль импортирован из двух файлов одного бандла', en: 'The module is imported from two files of the same bundle' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Каждая копия модуля в разных версиях, бандлах или после сброса кэша вычисляется заново. Два импорта одного модуля внутри одного бандла получают один экземпляр.',
            en: 'Each copy of the module in different versions, bundles or after a cache reset is evaluated anew. Two imports of the same module within one bundle get one instance.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'lazy-once',
          title: { ru: 'Ленивый единственный экземпляр', en: 'Lazy single instance' },
          description: {
            ru: 'Напишите `once(factory)`, возвращающую функцию-геттер. Первый вызов геттера вызывает `factory()` и запоминает результат; последующие возвращают тот же результат, не вызывая `factory`. До первого вызова геттера `factory` не вызывается. Результат может быть ложным (`0`, `null`) — его тоже нужно запомнить. Аргументы геттера игнорируются.',
            en: 'Write `once(factory)` returning a getter function. The first getter call invokes `factory()` and remembers the result; later calls return the same result without calling `factory`. `factory` is not called before the first getter call. The result may be falsy (`0`, `null`) and must still be remembered. Getter arguments are ignored.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function once(factory) {\n  let value;\n  return () => {\n    if (!value) value = factory();\n    return value;\n  };\n}\n',
          solution:
            'function once(factory) {\n  let created = false;\n  let value;\n  return () => {\n    if (!created) {\n      value = factory();\n      created = true;\n    }\n    return value;\n  };\n}\n',
          tests: `
test('creates lazily and once', () => {
  const factory = fn(() => ({ socket: true }));
  const get = once(factory);
  expect(factory).toHaveBeenCalledTimes(0);
  const a = get();
  const b = get();
  expect(a).toBe(b);
  expect(factory).toHaveBeenCalledTimes(1);
});

test('remembers falsy results', () => {
  const factory = fn(() => 0);
  const get = once(factory);
  get();
  get();
  expect(get()).toBe(0);
  expect(factory).toHaveBeenCalledTimes(1);
});

test('separate once wrappers are independent', () => {
  const a = once(() => ({}));
  const b = once(() => ({}));
  expect(a()).not.toBe(b());
});
`,
          hints: [
            { ru: 'Храните отдельный флаг `created`, а не проверяйте значение на истинность.', en: 'Keep a separate `created` flag instead of checking the value for truthiness.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'which-pattern',
      kind: 'single',
      prompt: {
        ru: 'Пользователь настроил виджет дашборда и нажал «Дублировать». Код не знает конкретный тип виджета. Какой паттерн подходит лучше всего?',
        en: 'A user customised a dashboard widget and clicked "Duplicate". The code does not know the widget\'s concrete type. Which pattern fits best?',
      },
      options: [
        { id: 'a', text: { ru: 'Прототип', en: 'Prototype' } },
        { id: 'b', text: { ru: 'Одиночка', en: 'Singleton' } },
        { id: 'c', text: { ru: 'Строитель', en: 'Builder' } },
        { id: 'd', text: { ru: 'Абстрактная фабрика', en: 'Abstract Factory' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Нужно скопировать объект, настроенный во время работы, не завися от его класса, — ровно задача прототипа. Фабрика и строитель создают объекты с нуля по известному рецепту.',
        en: 'You need to copy an object configured at runtime without depending on its class — exactly Prototype\'s job. Factory and Builder create objects from scratch by a known recipe.',
      },
      difficulty: 1,
    },
    {
      id: 'fp-equivalents',
      kind: 'multiple',
      prompt: { ru: 'Какие соответствия «паттерн — идиома JavaScript» верны?', en: 'Which "pattern — JavaScript idiom" mappings are correct?' },
      options: [
        { id: 'a', text: { ru: 'Фабричный метод — функция или словарь `тип → фабрика`', en: 'Factory Method — a function or a `type → factory` map' } },
        { id: 'b', text: { ru: 'Одиночка — значение уровня модуля', en: 'Singleton — a module-level value' } },
        { id: 'c', text: { ru: 'Строитель — объект параметров со значениями по умолчанию (в простых случаях)', en: 'Builder — an options object with defaults (in simple cases)' } },
        { id: 'd', text: { ru: 'Абстрактная фабрика — `Object.freeze`', en: 'Abstract Factory — `Object.freeze`' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Абстрактная фабрика в JS — это объект фабричных функций, выбранный один раз; `Object.freeze` к созданию семейств отношения не имеет.',
        en: 'An Abstract Factory in JS is an object of factory functions chosen once; `Object.freeze` has nothing to do with creating families.',
      },
      difficulty: 1,
    },
    {
      id: 'lifetime-owner',
      kind: 'single',
      prompt: {
        ru: 'Нужен один API-клиент на приложение, но тесты должны подставлять фейк. Какое решение лучше?',
        en: 'You need one API client per app, but tests must substitute a fake. Which solution is better?',
      },
      options: [
        { id: 'a', text: { ru: 'Создать клиент в корне приложения и передать через параметры или контекст', en: 'Create the client at the app root and pass it via parameters or context' } },
        { id: 'b', text: { ru: 'Классический одиночка с `getInstance()` внутри каждой функции', en: 'A classic singleton with `getInstance()` inside every function' } },
        { id: 'c', text: { ru: 'Создавать новый клиент в каждом компоненте', en: 'Create a new client in every component' } },
        { id: 'd', text: { ru: 'Хранить клиент в `window`', en: 'Store the client on `window`' } },
      ],
      correct: ['a'],
      explanation: {
        ru: '«Один экземпляр» — решение о времени жизни, его принимает корень композиции; зависимость остаётся явной и подменяемой. `getInstance()` и `window` прячут зависимость, а новый клиент в каждом компоненте теряет общее состояние.',
        en: '"One instance" is a lifetime decision made by the composition root; the dependency stays explicit and replaceable. `getInstance()` and `window` hide the dependency, and a new client per component loses shared state.',
      },
      difficulty: 2,
    },
  ],
};
