import type { SectionDef } from '../../../types';

export const solidGrasp: SectionDef = {
  id: 'solid-grasp',
  title: { ru: 'SOLID и GRASP', en: 'SOLID and GRASP' },
  summary: {
    ru: 'Пять принципов SOLID с примерами нарушений во фронтенде и девять принципов GRASP о распределении ответственности.',
    en: 'The five SOLID principles with frontend violations and the nine GRASP principles of responsibility assignment.',
  },
  articles: [
    {
      id: 'single-responsibility',
      title: { ru: 'Принцип единственной ответственности (SRP)', en: 'Single Responsibility Principle (SRP)' },
      summary: {
        ru: 'Модуль отвечает перед одним актором: как найти причины изменения и разделить компонент.',
        en: 'A module answers to one actor: how to find reasons to change and split a component.',
      },
      sources: [
        { title: 'Robert C. Martin — The Single Responsibility Principle', url: 'https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html' },
        { title: 'Wikipedia — Single-responsibility principle', url: 'https://en.wikipedia.org/wiki/Single-responsibility_principle' },
      ],
      quiz: [
        {
          id: 'actor-definition',
          kind: 'single',
          prompt: { ru: 'Как Роберт Мартин формулирует SRP в итоговой версии?', en: "What is Robert Martin's final wording of SRP?" },
          options: [
            { id: 'a', text: { ru: 'Функция должна делать одну вещь', en: 'A function should do one thing' } },
            { id: 'b', text: { ru: 'Модуль должен отвечать перед одним и только одним актором', en: 'A module should be responsible to one, and only one, actor' } },
            { id: 'c', text: { ru: 'В классе должен быть один публичный метод', en: 'A class should have one public method' } },
            { id: 'd', text: { ru: 'Файл не должен превышать 200 строк', en: 'A file should not exceed 200 lines' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'SRP говорит о том, кто вызывает изменения: актор — группа людей с общими запросами. «Делать одну вещь» — правило о размере функции, оно про связность в малом и с SRP не совпадает.',
            en: 'SRP is about who causes change: an actor is a group of people with shared requests. "Do one thing" is a rule about function size, about cohesion at a small scale, and is not SRP.',
          },
          difficulty: 1,
        },
        {
          id: 'violation-signs',
          kind: 'multiple',
          prompt: { ru: 'Какие признаки указывают на нарушение SRP в React-компоненте?', en: 'Which signs point to an SRP violation in a React component?' },
          options: [
            { id: 'a', text: { ru: 'Он одновременно загружает данные, проверяет права доступа и рисует разметку', en: 'It fetches data, checks permissions and renders markup at once' } },
            { id: 'b', text: { ru: 'Несвязанные фичи постоянно правят один и тот же файл', en: 'Unrelated features keep editing the same file' } },
            { id: 'c', text: { ru: 'Он длиннее 100 строк, но целиком про разметку таблицы', en: 'It is over 100 lines but entirely about table markup' } },
            { id: 'd', text: { ru: 'Каждый его тест мокает сеть, стор и даты', en: 'Every test of it mocks the network, the store and dates' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Смешение загрузки, правил и разметки, изменения от разных фич и тесты, требующие моков всего подряд, — признаки нескольких причин для изменения. Длина сама по себе нарушением не является, если код про одно.',
            en: 'Mixing fetch, rules and markup, changes coming from different features and tests that mock everything are signs of several reasons to change. Length alone is not a violation when the code is about one thing.',
          },
          difficulty: 1,
        },
        {
          id: 'pure-rules',
          kind: 'single',
          prompt: {
            ru: 'Почему при разделении компонента правило `canEditUser(user, viewerId)` выносят в отдельную чистую функцию?',
            en: 'Why is the rule `canEditUser(user, viewerId)` moved into a separate pure function when splitting a component?',
          },
          options: [
            { id: 'a', text: { ru: 'Так быстрее рендер', en: 'It makes rendering faster' } },
            { id: 'b', text: { ru: 'У правил доступа свой владелец, и их можно тестировать без рендера и сети', en: 'Permission rules have their own owner and can be tested without rendering or the network' } },
            { id: 'c', text: { ru: 'Хуки не могут содержать условий', en: 'Hooks cannot contain conditions' } },
            { id: 'd', text: { ru: 'Этого требует React', en: 'React requires it' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Правила доступа меняются по запросу владельца продукта, а не дизайнеров, поэтому живут отдельно; чистая функция тестируется простым вызовом. К скорости рендера и требованиям React это отношения не имеет.',
            en: "Permission rules change at the product owner's request, not the designers', so they live apart; a pure function is tested with a plain call. It has nothing to do with render speed or React requirements.",
          },
          difficulty: 2,
        },
        {
          id: 'overapplied',
          kind: 'single',
          prompt: { ru: 'Что обычно происходит, если применять SRP заранее и слишком агрессивно?', en: 'What usually happens when SRP is applied in advance and too aggressively?' },
          options: [
            { id: 'a', text: { ru: 'Код становится быстрее', en: 'The code becomes faster' } },
            { id: 'b', text: { ru: 'Появляются десятки крошечных файлов и косвенность без пользы', en: 'Dozens of tiny files and useless indirection appear' } },
            { id: 'c', text: { ru: 'Исчезает необходимость в тестах', en: 'Tests become unnecessary' } },
            { id: 'd', text: { ru: 'Связность модулей падает до нуля', en: 'Module cohesion drops to zero' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Деление без реальных разных акторов даёт навигацию по множеству однострочных модулей и не снижает стоимость изменений. Делить стоит, когда два источника изменений действительно тянут код в разные стороны.',
            en: 'Splitting without real distinct actors produces navigation across many one-line modules and does not lower the cost of change. Split when two sources of change actually pull the code apart.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'open-closed',
      title: { ru: 'Принцип открытости/закрытости (OCP)', en: 'Open/Closed Principle (OCP)' },
      summary: {
        ru: 'Расширять поведение новым кодом, не правя работающий: реестры, функции-параметры, слоты.',
        en: 'Extend behaviour with new code instead of editing working code: registries, function parameters, slots.',
      },
      sources: [
        { title: 'Robert C. Martin — The Open Closed Principle', url: 'https://blog.cleancoder.com/uncle-bob/2014/05/12/TheOpenClosedPrinciple.html' },
        { title: 'Wikipedia — Open–closed principle', url: 'https://en.wikipedia.org/wiki/Open%E2%80%93closed_principle' },
      ],
      quiz: [
        {
          id: 'meaning',
          kind: 'single',
          prompt: { ru: 'Что значит «закрыт для изменения» в OCP?', en: 'What does "closed for modification" mean in OCP?' },
          options: [
            { id: 'a', text: { ru: 'Файл запрещено редактировать навсегда', en: 'The file may never be edited again' } },
            { id: 'b', text: { ru: 'Новое поведение добавляется без правки уже работающего кода', en: 'New behaviour is added without editing code that already works' } },
            { id: 'c', text: { ru: 'Все поля класса приватные', en: 'All class fields are private' } },
            { id: 'd', text: { ru: 'Модуль нельзя импортировать из других модулей', en: 'The module cannot be imported by other modules' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Смысл в точке расширения: новый вариант добавляется новым кодом, а существующий остаётся нетронутым. Исправлять баги в «закрытом» коде можно, а приватность полей — это инкапсуляция, а не OCP.',
            en: 'The point is an extension point: a new variant is added as new code while existing code stays untouched. Bugs in "closed" code can still be fixed, and private fields are encapsulation, not OCP.',
          },
          difficulty: 1,
        },
        {
          id: 'extension-points',
          kind: 'multiple',
          prompt: { ru: 'Какие механизмы служат точками расширения во фронтенде?', en: 'Which mechanisms serve as extension points on the frontend?' },
          options: [
            { id: 'a', text: { ru: 'Пропсы `children` и `renderItem`', en: 'The `children` and `renderItem` props' } },
            { id: 'b', text: { ru: 'Middleware Redux и interceptors axios', en: 'Redux middleware and axios interceptors' } },
            { id: 'c', text: { ru: 'Реестр, где тип поля сопоставлен с функцией рендера', en: 'A registry mapping a field type to a render function' } },
            { id: 'd', text: { ru: 'Новый `case` в общем `switch`', en: 'A new `case` in a shared `switch`' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Слоты, middleware и реестры позволяют добавить вариант, не трогая код, который их вызывает. Новый `case` — это как раз правка общей функции, то есть противоположность OCP.',
            en: 'Slots, middleware and registries let you add a variant without touching the code that calls them. A new `case` is exactly an edit of the shared function, the opposite of OCP.',
          },
          difficulty: 1,
        },
        {
          id: 'registry-code',
          kind: 'single',
          prompt: {
            ru: 'Что нужно изменить, чтобы добавить поле `phone`?\n\n```js\nconst renderers = new Map();\nconst registerField = (type, render) => renderers.set(type, render);\nfunction renderField(field) {\n  const render = renderers.get(field.type);\n  if (!render) throw new Error("Unknown " + field.type);\n  return render(field.props);\n}\n```',
            en: 'What has to change to add a `phone` field?\n\n```js\nconst renderers = new Map();\nconst registerField = (type, render) => renderers.set(type, render);\nfunction renderField(field) {\n  const render = renderers.get(field.type);\n  if (!render) throw new Error("Unknown " + field.type);\n  return render(field.props);\n}\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Добавить ветку в `renderField`', en: 'Add a branch to `renderField`' } },
            { id: 'b', text: { ru: 'Вызвать `registerField("phone", ...)` в новом модуле', en: 'Call `registerField("phone", ...)` in a new module' } },
            { id: 'c', text: { ru: 'Унаследоваться от `Map`', en: 'Subclass `Map`' } },
            { id: 'd', text: { ru: 'Ничего: `phone` отрисуется автоматически', en: 'Nothing: `phone` renders automatically' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`renderField` закрыта: новый тип регистрируется вызовом `registerField` из кода фичи. Без регистрации `renderField` бросит ошибку, так что автоматически ничего не появится.',
            en: '`renderField` is closed: a new type is registered by calling `registerField` from the feature code. Without registration `renderField` throws, so nothing appears automatically.',
          },
          difficulty: 1,
        },
        {
          id: 'premature',
          kind: 'single',
          prompt: { ru: 'Когда введение точки расширения скорее вредно?', en: 'When is introducing an extension point more likely harmful?' },
          options: [
            { id: 'a', text: { ru: 'Когда однотипные изменения приходят уже в третий раз', en: 'When the same kind of change arrives for the third time' } },
            { id: 'b', text: { ru: 'Когда вариант меняется раз в год и других пока не предвидится', en: 'When the variant changes once a year and no others are expected' } },
            { id: 'c', text: { ru: 'Когда две команды конфликтуют в одном `switch`', en: 'When two teams conflict in the same `switch`' } },
            { id: 'd', text: { ru: 'Когда тот же `switch` повторяется в трёх местах', en: 'When the same `switch` repeats in three places' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'OCP — ставка на ось изменений. Если изменений по ней нет, точка расширения добавляет косвенность без отдачи (YAGNI). Повторяющиеся запросы, конфликты и дублирующиеся `switch` — как раз сигналы, что точка расширения окупится.',
            en: 'OCP is a bet on an axis of change. If nothing changes along it, the extension point adds indirection with no payoff (YAGNI). Repeated requests, conflicts and duplicated `switch`es are the signals that it will pay off.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'discount-rules',
          title: { ru: 'Правила скидок без switch', en: 'Discount rules without a switch' },
          description: {
            ru: 'Напишите `createPricing(rules = [])`. Правило — функция `(cart) => number`, возвращающая скидку в деньгах. Объект имеет методы `register(rule)` (добавляет правило, ничего не меняя в `createPricing`) и `price(cart)`, где `cart = { items: [{ price, qty }] }`. `price` возвращает сумму `price * qty` минус сумму всех скидок, но не меньше `0`. Разные экземпляры не делят правила.',
            en: 'Write `createPricing(rules = [])`. A rule is a function `(cart) => number` returning a money discount. The object has `register(rule)` (adds a rule without editing `createPricing`) and `price(cart)`, where `cart = { items: [{ price, qty }] }`. `price` returns the sum of `price * qty` minus the sum of all discounts, but never below `0`. Instances do not share rules.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function createPricing(rules = []) {\n  return {\n    register(rule) {},\n    price(cart) {\n      return 0;\n    },\n  };\n}\n',
          solution:
            'function createPricing(rules = []) {\n  const all = [...rules];\n  return {\n    register(rule) {\n      all.push(rule);\n    },\n    price(cart) {\n      const subtotal = cart.items.reduce((sum, item) => sum + item.price * item.qty, 0);\n      const discount = all.reduce((sum, rule) => sum + rule(cart), 0);\n      return Math.max(0, subtotal - discount);\n    },\n  };\n}\n',
          tests: `
const cart = { items: [{ price: 100, qty: 2 }, { price: 50, qty: 1 }] };

test('no rules: plain subtotal', () => {
  expect(createPricing().price(cart)).toBe(250);
});

test('initial rules apply', () => {
  expect(createPricing([() => 10]).price(cart)).toBe(240);
});

test('registered rules extend pricing', () => {
  const pricing = createPricing();
  pricing.register((c) => (c.items.length >= 2 ? 50 : 0));
  pricing.register(() => 5);
  expect(pricing.price(cart)).toBe(195);
});

test('never below zero', () => {
  expect(createPricing([() => 1000]).price(cart)).toBe(0);
});

test('pricing instances do not share rules', () => {
  const initial = [];
  const a = createPricing(initial);
  const b = createPricing(initial);
  a.register(() => 100);
  expect(b.price(cart)).toBe(250);
});
`,
          hints: [
            { ru: 'Храните копию массива правил в замыкании и суммируйте результаты через `reduce`.', en: 'Keep a copy of the rules array in a closure and sum the results with `reduce`.' },
          ],
        },
      ],
    },
    {
      id: 'liskov-substitution',
      title: { ru: 'Принцип подстановки Лисков (LSP)', en: 'Liskov Substitution Principle (LSP)' },
      summary: {
        ru: 'Подтип обязан соблюдать поведенческий контракт базового типа: предусловия, постусловия, инварианты.',
        en: 'A subtype must honour the behavioural contract of its base type: preconditions, postconditions, invariants.',
      },
      sources: [
        { title: 'Wikipedia — Liskov substitution principle', url: 'https://en.wikipedia.org/wiki/Liskov_substitution_principle' },
        { title: 'Refactoring.Guru — Refused Bequest', url: 'https://refactoring.guru/smells/refused-bequest' },
      ],
      quiz: [
        {
          id: 'contract-rules',
          kind: 'multiple',
          prompt: { ru: 'Какие правила подтип должен соблюдать по LSP?', en: 'Which rules must a subtype follow under LSP?' },
          options: [
            { id: 'a', text: { ru: 'Не усиливать предусловия', en: 'Not strengthen preconditions' } },
            { id: 'b', text: { ru: 'Не ослаблять постусловия', en: 'Not weaken postconditions' } },
            { id: 'c', text: { ru: 'Сохранять инварианты базового типа', en: 'Preserve the invariants of the base type' } },
            { id: 'd', text: { ru: 'Не добавлять новых публичных методов', en: 'Not add new public methods' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'LSP формулируется через контракт: требовать не больше, давать не меньше, хранить инварианты. Новые методы подтипу добавлять можно — вызывающий код, работающий с базовым типом, их просто не видит.',
            en: 'LSP is stated through the contract: require no more, deliver no less, keep invariants. A subtype may add new methods — code working with the base type simply does not see them.',
          },
          difficulty: 2,
        },
        {
          id: 'square-area',
          kind: 'single',
          prompt: {
            ru: 'Что вернёт `stretch(new Square(1, 1))`, если `Square` синхронизирует ширину и высоту в обоих сеттерах?\n\n```ts\nfunction stretch(r: Rectangle) {\n  r.setWidth(5);\n  r.setHeight(4);\n  return r.area();\n}\n```',
            en: 'What does `stretch(new Square(1, 1))` return if `Square` keeps width and height in sync in both setters?\n\n```ts\nfunction stretch(r: Rectangle) {\n  r.setWidth(5);\n  r.setHeight(4);\n  return r.area();\n}\n```',
          },
          options: [
            { id: 'a', text: '20' },
            { id: 'b', text: '16' },
            { id: 'c', text: '25' },
            { id: 'd', text: { ru: 'Ошибку компиляции', en: 'A compile error' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Последний вызов `setHeight(4)` выставляет обе стороны в 4, площадь 16, хотя код, написанный под `Rectangle`, ждёт 20. TypeScript подстановку принимает — нарушение поведенческое, а не типовое.',
            en: 'The last call `setHeight(4)` sets both sides to 4, area 16, while code written for `Rectangle` expects 20. TypeScript accepts the substitution — the violation is behavioural, not a type error.',
          },
          difficulty: 1,
        },
        {
          id: 'readonly-storage',
          kind: 'single',
          prompt: {
            ru: 'Класс `ReadonlyStorage implements KeyValueStorage` бросает исключение в `setItem`. Как исправить нарушение LSP?',
            en: 'A `ReadonlyStorage implements KeyValueStorage` class throws in `setItem`. How do you fix the LSP violation?',
          },
          options: [
            { id: 'a', text: { ru: 'Ловить исключение во всех местах вызова', en: 'Catch the exception at every call site' } },
            { id: 'b', text: { ru: 'Сделать `setItem` пустым методом', en: 'Make `setItem` a no-op' } },
            { id: 'c', text: { ru: 'Выделить узкий интерфейс `ReadableStorage` и реализовать только его', en: 'Extract a narrow `ReadableStorage` interface and implement only that' } },
            { id: 'd', text: { ru: 'Добавить в клиентов проверку `instanceof ReadonlyStorage`', en: 'Add an `instanceof ReadonlyStorage` check to clients' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Тип должен говорить правду: хранилище только для чтения не является `KeyValueStorage`. Пустой `setItem` тоже нарушает постусловие (значение не сохранилось), а `try/catch` и `instanceof` у клиентов означают, что абстракции уже не доверяют.',
            en: 'The type must tell the truth: a read-only storage is not a `KeyValueStorage`. A no-op `setItem` also breaks the postcondition (the value was not stored), and `try/catch` or `instanceof` in clients means the abstraction is no longer trusted.',
          },
          difficulty: 2,
        },
        {
          id: 'instanceof-smell',
          kind: 'single',
          prompt: { ru: 'О чём чаще всего говорит `if (x instanceof Square)` в клиентском коде?', en: 'What does `if (x instanceof Square)` in client code usually indicate?' },
          options: [
            { id: 'a', text: { ru: 'О хорошем использовании полиморфизма', en: 'Good use of polymorphism' } },
            { id: 'b', text: { ru: 'О том, что подтип не заменяет базовый тип и клиент компенсирует это сам', en: 'That the subtype does not substitute for the base type and the client compensates' } },
            { id: 'c', text: { ru: 'О необходимости сделать класс абстрактным', en: 'That the class should be made abstract' } },
            { id: 'd', text: { ru: 'Об оптимизации производительности', en: 'A performance optimisation' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Если клиенту приходится различать подтипы, подстановка не работает: поведение подтипа отличается от обещанного. Полиморфизм как раз избавляет клиента от таких проверок.',
            en: 'If the client has to tell subtypes apart, substitution is broken: the subtype behaves differently from what was promised. Polymorphism is exactly what frees the client from such checks.',
          },
          difficulty: 1,
        },
      ],
    },
    {
      id: 'interface-segregation',
      title: { ru: 'Принцип разделения интерфейса (ISP)', en: 'Interface Segregation Principle (ISP)' },
      summary: {
        ru: 'Клиент зависит только от того, чем пользуется: узкие пропсы, ролевые интерфейсы, `Pick`.',
        en: 'A client depends only on what it uses: narrow props, role interfaces, `Pick`.',
      },
      sources: [
        { title: 'Wikipedia — Interface segregation principle', url: 'https://en.wikipedia.org/wiki/Interface_segregation_principle' },
        { title: 'TypeScript Handbook — Utility Types (Pick)', url: 'https://www.typescriptlang.org/docs/handbook/utility-types.html#picktype-keys' },
      ],
      quiz: [
        {
          id: 'statement',
          kind: 'single',
          prompt: { ru: 'Что утверждает ISP?', en: 'What does ISP state?' },
          options: [
            { id: 'a', text: { ru: 'Клиенты не должны зависеть от методов, которыми не пользуются', en: 'Clients should not depend on methods they do not use' } },
            { id: 'b', text: { ru: 'У каждого класса должен быть интерфейс', en: 'Every class should have an interface' } },
            { id: 'c', text: { ru: 'Интерфейсы должны содержать ровно один метод', en: 'Interfaces should contain exactly one method' } },
            { id: 'd', text: { ru: 'Реализация и интерфейс должны лежать в разных пакетах', en: 'Implementation and interface should live in different packages' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'ISP — про зависимость клиента от лишнего. Он не требует интерфейса для каждого класса и не ограничивает число методов: ролевой интерфейс может содержать несколько методов, если все они нужны клиенту.',
            en: 'ISP is about a client depending on more than it needs. It does not require an interface per class nor limit the method count: a role interface may have several methods if the client needs all of them.',
          },
          difficulty: 1,
        },
        {
          id: 'whole-user',
          kind: 'multiple',
          prompt: {
            ru: 'Компонент `Avatar({ user }: { user: User })` использует только `user.avatarUrl` и `user.name`. Какие проблемы это создаёт?',
            en: 'The `Avatar({ user }: { user: User })` component uses only `user.avatarUrl` and `user.name`. What problems does this cause?',
          },
          options: [
            { id: 'a', text: { ru: 'Для теста и Storybook нужен полный фейковый `User`', en: 'Tests and Storybook need a full fake `User`' } },
            { id: 'b', text: { ru: 'Его нельзя переиспользовать для данных другой формы', en: 'It cannot be reused for data of another shape' } },
            { id: 'c', text: { ru: 'С `React.memo` он перерисовывается при смене ссылки на пользователя, даже если нужные поля те же', en: 'With `React.memo` it re-renders when the user reference changes even if the needed fields are the same' } },
            { id: 'd', text: { ru: 'React запрещает объекты в пропсах', en: 'React forbids objects in props' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Зависимость от всего `User` раздувает фейки, привязывает к одной форме данных и ломает поверхностное сравнение пропсов. Объекты в пропсах React, разумеется, разрешает.',
            en: 'Depending on the whole `User` bloats fakes, ties the component to one data shape and defeats shallow prop comparison. React certainly allows objects in props.',
          },
          difficulty: 2,
        },
        {
          id: 'role-interfaces',
          kind: 'single',
          prompt: {
            ru: 'Есть `CartService` с методами `items`, `total`, `add`, `remove`, `checkout`. Что предлагает ISP для компонента, который только показывает сумму?',
            en: 'There is a `CartService` with `items`, `total`, `add`, `remove`, `checkout`. What does ISP suggest for a component that only shows the total?',
          },
          options: [
            { id: 'a', text: { ru: 'Разбить `CartService` на пять классов', en: 'Split `CartService` into five classes' } },
            { id: 'b', text: { ru: 'Зависеть от ролевого интерфейса `CartReader`, который `CartService` реализует', en: 'Depend on a `CartReader` role interface that `CartService` implements' } },
            { id: 'c', text: { ru: 'Передать `CartService` целиком и не вызывать лишнее', en: 'Pass the whole `CartService` and just avoid calling extra methods' } },
            { id: 'd', text: { ru: 'Скопировать логику суммы в компонент', en: 'Copy the total logic into the component' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'ISP делит контракт по клиентам, а не реализацию: один класс может реализовать несколько ролевых интерфейсов. Передача целого сервиса оставляет зависимость, а копирование логики — дублирование.',
            en: 'ISP splits the contract by client, not the implementation: one class may implement several role interfaces. Passing the whole service keeps the dependency, and copying logic is duplication.',
          },
          difficulty: 2,
        },
        {
          id: 'isp-vs-srp',
          kind: 'single',
          prompt: { ru: 'Чем ISP отличается от SRP?', en: 'How does ISP differ from SRP?' },
          options: [
            { id: 'a', text: { ru: 'Ничем, это синонимы', en: 'They are synonyms' } },
            { id: 'b', text: { ru: 'SRP делит реализацию по причинам изменения, ISP делит контракт по тем, кто им пользуется', en: 'SRP splits the implementation by reason to change, ISP splits the contract by who uses it' } },
            { id: 'c', text: { ru: 'ISP относится только к классам, SRP — только к функциям', en: 'ISP is only about classes, SRP only about functions' } },
            { id: 'd', text: { ru: 'SRP — про тесты, ISP — про производительность', en: 'SRP is about tests, ISP about performance' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Это два взгляда на одну проблему: SRP — со стороны реализации и её акторов, ISP — со стороны клиентов контракта. Оба применимы к модулям, функциям и компонентам.',
            en: 'They are two views of one problem: SRP from the implementation and its actors, ISP from the clients of the contract. Both apply to modules, functions and components.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'dependency-inversion',
      title: { ru: 'Принцип инверсии зависимостей (DIP)', en: 'Dependency Inversion Principle (DIP)' },
      summary: {
        ru: 'Политика владеет абстракциями, детали их реализуют; чем DIP отличается от DI и IoC.',
        en: 'Policy owns the abstractions and details implement them; how DIP differs from DI and IoC.',
      },
      sources: [
        { title: 'Wikipedia — Dependency inversion principle', url: 'https://en.wikipedia.org/wiki/Dependency_inversion_principle' },
        { title: 'Martin Fowler — DIP in the Wild', url: 'https://martinfowler.com/articles/dipInTheWild.html' },
      ],
      quiz: [
        {
          id: 'what-inverts',
          kind: 'single',
          prompt: { ru: 'Что именно «инвертируется» в DIP?', en: 'What exactly is "inverted" in DIP?' },
          options: [
            { id: 'a', text: { ru: 'Порядок вызова функций', en: 'The order of function calls' } },
            { id: 'b', text: { ru: 'Направление зависимости в исходном коде: деталь зависит от абстракции, которой владеет политика', en: 'The direction of the source-code dependency: the detail depends on an abstraction owned by the policy' } },
            { id: 'c', text: { ru: 'Иерархия наследования', en: 'The inheritance hierarchy' } },
            { id: 'd', text: { ru: 'Порядок импорта модулей', en: 'The order of module imports' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Без DIP политика импортирует механизм. С DIP политика объявляет интерфейс, а механизм его реализует, поэтому стрелка зависимости разворачивается. Порядок вызовов при этом не меняется: политика по-прежнему вызывает механизм.',
            en: 'Without DIP the policy imports the mechanism. With DIP the policy declares an interface and the mechanism implements it, so the dependency arrow flips. The call order stays the same: the policy still calls the mechanism.',
          },
          difficulty: 2,
        },
        {
          id: 'terms',
          kind: 'multiple',
          prompt: { ru: 'Какие утверждения о DIP, DI и IoC верны?', en: 'Which statements about DIP, DI and IoC are true?' },
          options: [
            { id: 'a', text: { ru: 'DI — техника передачи зависимостей снаружи', en: 'DI is a technique of passing dependencies from outside' } },
            { id: 'b', text: { ru: 'Следовать DIP можно без DI-контейнера', en: 'You can follow DIP without a DI container' } },
            { id: 'c', text: { ru: 'Если зависимость внедрена, DIP соблюдён автоматически', en: 'If a dependency is injected, DIP is automatically satisfied' } },
            { id: 'd', text: { ru: 'IoC — более общая идея: фреймворк вызывает ваш код', en: 'IoC is a broader idea: the framework calls your code' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Внедрить можно и конкретный тип библиотеки — тогда политика всё равно зависит от детали, и DIP нарушен. Обычные параметры функций — достаточный способ внедрения, контейнер не обязателен.',
            en: 'You can inject a concrete library type — then the policy still depends on a detail and DIP is violated. Plain function parameters are enough for injection; a container is optional.',
          },
          difficulty: 2,
        },
        {
          id: 'testability',
          kind: 'single',
          prompt: {
            ru: 'Как протестировать `createPlaceOrder({ ordersApi, cartStorage, analytics })` без моков глобальных `fetch` и `localStorage`?',
            en: 'How do you test `createPlaceOrder({ ordersApi, cartStorage, analytics })` without mocking global `fetch` and `localStorage`?',
          },
          options: [
            { id: 'a', text: { ru: 'Передать простые объекты с мок-функциями', en: 'Pass plain objects with mock functions' } },
            { id: 'b', text: { ru: 'Запустить настоящий бэкенд', en: 'Start the real backend' } },
            { id: 'c', text: { ru: 'Переопределить `window.fetch` в тесте', en: 'Override `window.fetch` in the test' } },
            { id: 'd', text: { ru: 'Тестировать только через e2e', en: 'Test only via e2e' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Зависимости приходят параметрами, поэтому тест передаёт свои реализации и проверяет вызовы. Подмена глобального `fetch` — то, от чего DIP как раз избавляет.',
            en: 'Dependencies arrive as parameters, so the test passes its own implementations and checks calls. Overriding global `fetch` is exactly what DIP frees you from.',
          },
          difficulty: 1,
        },
        {
          id: 'what-not-abstract',
          kind: 'single',
          prompt: { ru: 'От какой зависимости обычно не стоит абстрагироваться?', en: 'Which dependency is usually not worth abstracting?' },
          options: [
            { id: 'a', text: { ru: 'SDK аналитики, который могут сменить', en: 'An analytics SDK that may be replaced' } },
            { id: 'b', text: { ru: 'HTTP-клиент, который подменяют в тестах', en: 'An HTTP client replaced in tests' } },
            { id: 'c', text: { ru: '`Array.prototype.map` и `Math`', en: '`Array.prototype.map` and `Math`' } },
            { id: 'd', text: { ru: 'Платёжный провайдер', en: 'A payment provider' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Стабильные и повсеместные части языка не меняются и не мешают тестам, обёртка над ними — чистая косвенность. Аналитика, HTTP и платёжный провайдер изменчивы и подменяются, их инвертировать полезно.',
            en: 'Stable, ubiquitous language parts do not change and do not hinder tests; wrapping them is pure indirection. Analytics, HTTP and payment providers are volatile and get replaced, so inverting them pays off.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'checkout-injection',
          title: { ru: 'Оформление заказа с внедрёнными зависимостями', en: 'Checkout with injected dependencies' },
          description: {
            ru: 'Напишите `createCheckout({ payments, notify })`, возвращающую `async checkout(order)`. Она вызывает `await payments.charge(order.total)`, получает `{ id }`, вызывает `notify("paid", id)` и возвращает `{ status: "paid", paymentId: id }`. Если `charge` отклонился с ошибкой, вызывает `notify("failed", error.message)` и возвращает `{ status: "failed" }`. Никаких глобальных `fetch`, `localStorage` или `console`.',
            en: 'Write `createCheckout({ payments, notify })` returning `async checkout(order)`. It calls `await payments.charge(order.total)`, gets `{ id }`, calls `notify("paid", id)` and returns `{ status: "paid", paymentId: id }`. If `charge` rejects, it calls `notify("failed", error.message)` and returns `{ status: "failed" }`. No global `fetch`, `localStorage` or `console`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function createCheckout({ payments, notify }) {\n  return async function checkout(order) {\n    // your code\n  };\n}\n',
          solution:
            'function createCheckout({ payments, notify }) {\n  return async function checkout(order) {\n    try {\n      const { id } = await payments.charge(order.total);\n      notify("paid", id);\n      return { status: "paid", paymentId: id };\n    } catch (error) {\n      notify("failed", error.message);\n      return { status: "failed" };\n    }\n  };\n}\n',
          tests: `
test('charges the total and notifies on success', async () => {
  const payments = { charge: fn(async () => ({ id: 'p1' })) };
  const notify = fn();
  const result = await createCheckout({ payments, notify })({ total: 42 });
  expect(payments.charge).toHaveBeenCalledWith(42);
  expect(notify).toHaveBeenCalledWith('paid', 'p1');
  expect(result).toEqual({ status: 'paid', paymentId: 'p1' });
});

test('reports a failed charge', async () => {
  const payments = { charge: fn(async () => { throw new Error('declined'); }) };
  const notify = fn();
  const result = await createCheckout({ payments, notify })({ total: 10 });
  expect(notify).toHaveBeenCalledWith('failed', 'declined');
  expect(result).toEqual({ status: 'failed' });
});

test('does not touch globals', () => {
  expect(source).not.toMatch(/fetch\\(|localStorage|console\\./);
});
`,
          hints: [
            { ru: 'Оберните `await payments.charge(...)` в `try/catch`.', en: 'Wrap `await payments.charge(...)` in `try/catch`.' },
          ],
        },
      ],
    },
    {
      id: 'grasp',
      title: { ru: 'GRASP', en: 'GRASP' },
      summary: {
        ru: 'Девять принципов Лармана о том, какому модулю отдать ответственность, и их связь с SOLID.',
        en: "Larman's nine principles for deciding which module owns a responsibility, and how they relate to SOLID.",
      },
      sources: [
        { title: 'Wikipedia — GRASP (object-oriented design)', url: 'https://en.wikipedia.org/wiki/GRASP_(object-oriented_design)' },
        { title: 'Craig Larman — Applying UML and Patterns', url: 'https://www.craiglarman.com/wiki/index.php?title=Book_Applying_UML_and_Patterns' },
      ],
      quiz: [
        {
          id: 'expert',
          kind: 'single',
          prompt: { ru: 'По принципу Information Expert кто должен считать итоговую сумму корзины?', en: 'Under Information Expert, who should compute the cart total?' },
          options: [
            { id: 'a', text: { ru: 'Компонент шапки, где сумма показывается', en: 'The header component where the total is shown' } },
            { id: 'b', text: { ru: 'Модуль корзины, у которого есть позиции и цены', en: 'The cart module, which has the items and prices' } },
            { id: 'c', text: { ru: 'Глобальный `utils.js`', en: 'A global `utils.js`' } },
            { id: 'd', text: { ru: 'Бэкенд, всегда', en: 'Always the backend' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Ответственность отдают тому, у кого есть данные. Если сумму считает шапка, правило дублируется в каждом месте показа; `utils` — пример низкой связности.',
            en: 'The responsibility goes to whoever has the data. If the header computes it, the rule is duplicated wherever the total is shown; `utils` is an example of low cohesion.',
          },
          difficulty: 1,
        },
        {
          id: 'pure-fabrication',
          kind: 'multiple',
          prompt: { ru: 'Что из перечисленного — примеры Pure Fabrication?', en: 'Which of these are examples of Pure Fabrication?' },
          options: [
            { id: 'a', text: { ru: 'Репозиторий заказов', en: 'An orders repository' } },
            { id: 'b', text: { ru: 'API-клиент', en: 'An API client' } },
            { id: 'c', text: { ru: 'Логгер', en: 'A logger' } },
            { id: 'd', text: { ru: 'Сущность «Заказ» из предметной области', en: 'The "Order" domain entity' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Pure Fabrication — технический объект, которого нет в предметной области; его вводят ради связности и слабой связанности. Заказ — доменная сущность, а не выдумка.',
            en: 'A Pure Fabrication is a technical object absent from the domain, introduced for cohesion and low coupling. An order is a domain entity, not a fabrication.',
          },
          difficulty: 2,
        },
        {
          id: 'controller',
          kind: 'single',
          prompt: { ru: 'Кто по принципу Controller должен обрабатывать нажатие кнопки «Оплатить»?', en: 'Under the Controller principle, who should handle a "Pay" button click?' },
          options: [
            { id: 'a', text: { ru: 'Сама кнопка: вызывает API, обновляет стор и показывает тост', en: 'The button itself: it calls the API, updates the store and shows a toast' } },
            { id: 'b', text: { ru: 'Не-UI объект сценария: хук `useCheckout` или эпик, а кнопка только сообщает о событии', en: 'A non-UI use-case object: a `useCheckout` hook or an epic, while the button only reports the event' } },
            { id: 'c', text: { ru: 'Корневой компонент `App`', en: 'The root `App` component' } },
            { id: 'd', text: { ru: 'Глобальный обработчик `window.onclick`', en: 'A global `window.onclick` handler' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Controller — первый не-UI объект, который принимает системное событие и координирует сценарий. Кнопка, делающая всё сама, смешивает представление и логику; `App` превращается в божественный объект.',
            en: 'A Controller is the first non-UI object that receives a system event and coordinates the use case. A button doing everything mixes view and logic; `App` turns into a god object.',
          },
          difficulty: 1,
        },
        {
          id: 'mapping',
          kind: 'single',
          prompt: { ru: 'Какой принцип GRASP по сути совпадает с OCP?', en: 'Which GRASP principle is essentially the same idea as OCP?' },
          options: [
            { id: 'a', text: 'Creator' },
            { id: 'b', text: 'Protected Variations' },
            { id: 'c', text: 'Information Expert' },
            { id: 'd', text: 'Controller' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Protected Variations оборачивает точку изменчивости в стабильный интерфейс, чтобы изменения не расходились по коду, — это и есть OCP, как отмечает сам Ларман. Creator и Expert отвечают на вопрос «кто», а не «как защититься от изменений».',
            en: 'Protected Variations wraps a point of variation in a stable interface so changes do not ripple, which is OCP, as Larman himself notes. Creator and Expert answer "who", not "how to shield from change".',
          },
          difficulty: 2,
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'map-violation',
      kind: 'single',
      prompt: {
        ru: 'Компонент `<LinkButton>` принимает `ButtonProps`, но молча игнорирует `onClick`. Какой принцип нарушен в первую очередь?',
        en: 'A `<LinkButton>` accepts `ButtonProps` but silently ignores `onClick`. Which principle is violated first of all?',
      },
      options: [
        { id: 'a', text: 'SRP' },
        { id: 'b', text: 'LSP' },
        { id: 'c', text: 'DIP' },
        { id: 'd', text: 'Information Expert' },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Компонент заявляет контракт кнопки, но ослабляет постусловие: обработчик клика не вызывается. Это нарушение подстановки. SRP и DIP здесь не затронуты: ответственность одна, зависимостей нет.',
        en: 'The component claims the button contract but weakens a postcondition: the click handler is not called. That is a substitution failure. SRP and DIP are not involved: one responsibility, no dependencies.',
      },
      difficulty: 2,
    },
    {
      id: 'principle-pairs',
      kind: 'multiple',
      prompt: { ru: 'Какие пары «принцип SOLID — принцип GRASP» близки по смыслу?', en: 'Which "SOLID principle — GRASP principle" pairs are close in meaning?' },
      options: [
        { id: 'a', text: 'SRP — High Cohesion' },
        { id: 'b', text: 'OCP — Protected Variations' },
        { id: 'c', text: 'DIP — Indirection / Pure Fabrication' },
        { id: 'd', text: 'LSP — Creator' },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Связность — это SRP в терминах GRASP, Protected Variations — OCP, а абстракция-посредник, которую вводит DIP, обычно и есть Indirection или Pure Fabrication. Creator решает, кто создаёт объект, и к подстановке отношения не имеет.',
        en: 'Cohesion is SRP in GRASP terms, Protected Variations is OCP, and the intermediary abstraction DIP introduces is usually an Indirection or a Pure Fabrication. Creator decides who creates an object and has nothing to do with substitution.',
      },
      difficulty: 2,
    },
    {
      id: 'narrow-port',
      kind: 'single',
      prompt: {
        ru: 'Хук `useOrders(api)` принимает весь API-клиент приложения (60 методов), а вызывает один `api.listOrders()`. Какое изменение лучше всего отвечает ISP и DIP одновременно?',
        en: 'A `useOrders(api)` hook takes the whole app API client (60 methods) but calls only `api.listOrders()`. Which change serves ISP and DIP at the same time best?',
      },
      options: [
        { id: 'a', text: { ru: 'Импортировать API-клиент внутри хука напрямую', en: 'Import the API client inside the hook directly' } },
        { id: 'b', text: { ru: 'Объявить рядом с хуком порт `{ listOrders(): Promise<Order[]> }` и принимать его', en: 'Declare an `{ listOrders(): Promise<Order[]> }` port next to the hook and accept that' } },
        { id: 'c', text: { ru: 'Унаследовать хук от API-клиента', en: 'Make the hook inherit from the API client' } },
        { id: 'd', text: { ru: 'Оставить как есть: лишние методы не вызываются', en: 'Leave it: the extra methods are not called' } },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Узкий порт, объявленный на стороне потребителя, — это и ISP (зависимость только от нужного), и DIP (абстракцией владеет политика). Прямой импорт ухудшает тестируемость и разворачивает зависимость обратно к детали.',
        en: 'A narrow port declared on the consumer side is both ISP (depending only on what is needed) and DIP (the policy owns the abstraction). A direct import hurts testability and points the dependency back at the detail.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'cancel-order-rule',
      title: { ru: 'Правило отмены: эксперт и внедрённые часы', en: 'Cancel rule: expert and injected clock' },
      description: {
        ru: 'Напишите две функции. `canCancel(order, now)` — чистое правило (Information Expert): заказ можно отменить, если `order.status === "new"` и с `order.createdAt` прошло меньше часа (`3600000` мс). `createCancelOrder({ api, clock })` возвращает `async cancel(order)`: если правило разрешает (время берётся из `clock.now()`), вызывает `await api.cancel(order.id)` и возвращает `true`, иначе возвращает `false`, не вызывая API.',
        en: 'Write two functions. `canCancel(order, now)` is a pure rule (Information Expert): an order can be cancelled if `order.status === "new"` and less than an hour (`3600000` ms) has passed since `order.createdAt`. `createCancelOrder({ api, clock })` returns `async cancel(order)`: if the rule allows it (time comes from `clock.now()`), it calls `await api.cancel(order.id)` and returns `true`; otherwise it returns `false` without calling the API.',
      },
      difficulty: 2,
      language: 'javascript',
      starter: 'function canCancel(order, now) {\n  return true;\n}\n\nfunction createCancelOrder({ api, clock }) {\n  return async function cancel(order) {\n    return false;\n  };\n}\n',
      solution:
        'const HOUR = 60 * 60 * 1000;\n\nfunction canCancel(order, now) {\n  return order.status === "new" && now - order.createdAt < HOUR;\n}\n\nfunction createCancelOrder({ api, clock }) {\n  return async function cancel(order) {\n    if (!canCancel(order, clock.now())) return false;\n    await api.cancel(order.id);\n    return true;\n  };\n}\n',
      tests: `
test('rule: new and fresh order', () => {
  expect(canCancel({ status: 'new', createdAt: 0 }, 1000)).toBe(true);
});

test('rule: too old or wrong status', () => {
  expect(canCancel({ status: 'new', createdAt: 0 }, 3600000)).toBe(false);
  expect(canCancel({ status: 'shipped', createdAt: 0 }, 10)).toBe(false);
});

test('use case cancels through the api', async () => {
  const api = { cancel: fn(async () => {}) };
  const cancel = createCancelOrder({ api, clock: { now: () => 500 } });
  expect(await cancel({ id: 'o1', status: 'new', createdAt: 0 })).toBe(true);
  expect(api.cancel).toHaveBeenCalledWith('o1');
});

test('use case refuses without calling the api', async () => {
  const api = { cancel: fn(async () => {}) };
  const cancel = createCancelOrder({ api, clock: { now: () => 7200000 } });
  expect(await cancel({ id: 'o2', status: 'new', createdAt: 0 })).toBe(false);
  expect(api.cancel).toHaveBeenCalledTimes(0);
});
`,
      hints: [
        { ru: 'Сценарий не должен читать `Date.now()` сам — время приходит из `clock`.', en: 'The use case must not read `Date.now()` itself — time comes from `clock`.' },
      ],
    },
  ],
};
