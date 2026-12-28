import type { SectionDef } from '../../../types';

export const architecture: SectionDef = {
  id: 'architecture',
  title: { ru: 'Архитектура', en: 'Architecture' },
  summary: {
    ru: 'Слоистая, чистая и гексагональная архитектуры, MVC/MVP/MVVM, Flux, внедрение зависимостей, событийная архитектура и Feature-Sliced Design.',
    en: 'Layered, Clean and Hexagonal architecture, MVC/MVP/MVVM, Flux, dependency injection, event-driven architecture and Feature-Sliced Design.',
  },
  articles: [
    {
      id: 'layered-clean-hexagonal',
      title: { ru: 'Слоистая, чистая и гексагональная архитектуры', en: 'Layered, Clean and Hexagonal architecture' },
      summary: {
        ru: 'Слои представления, домена и данных, правило зависимостей и порты с адаптерами во фронтенде.',
        en: 'Presentation, domain and data layers, the Dependency Rule, and ports and adapters on the frontend.',
      },
      sources: [
        { title: 'Martin Fowler — Presentation Domain Data Layering', url: 'https://martinfowler.com/bliki/PresentationDomainDataLayering.html' },
        { title: 'Robert C. Martin — The Clean Architecture', url: 'https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html' },
        { title: 'Alistair Cockburn — Hexagonal Architecture', url: 'https://alistair.cockburn.us/hexagonal-architecture/' },
      ],
      quiz: [
        {
          id: 'dependency-rule',
          kind: 'single',
          prompt: { ru: 'Что требует правило зависимостей в чистой архитектуре?', en: 'What does the Dependency Rule in Clean Architecture require?' },
          options: [
            { id: 'a', text: { ru: 'Зависимости в исходном коде направлены только внутрь, к сущностям и сценариям', en: 'Source code dependencies point only inwards, towards entities and use cases' } },
            { id: 'b', text: { ru: 'Каждый слой зависит от слоя ниже, включая базу данных', en: 'Each layer depends on the layer below, including the database' } },
            { id: 'c', text: { ru: 'Сущности импортируют UI-фреймворк', en: 'Entities import the UI framework' } },
            { id: 'd', text: { ru: 'Все модули зависят друг от друга одинаково', en: 'All modules depend on each other equally' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Внутренние круги не знают имён из внешних, поэтому бизнес-правила не зависят от фреймворков и БД. Слоистая архитектура, наоборот, позволяет домену зависеть от слоя данных.',
            en: 'Inner circles know no names from outer ones, so business rules do not depend on frameworks and databases. Layered architecture, in contrast, lets the domain depend on the data layer.',
          },
          difficulty: 1,
        },
        {
          id: 'adapters',
          kind: 'multiple',
          prompt: { ru: 'Какие из перечисленного — управляемые (driven, вторичные) адаптеры?', en: 'Which of these are driven (secondary) adapters?' },
          options: [
            { id: 'a', text: { ru: 'HTTP-клиент, реализующий `OrdersRepository`', en: 'An HTTP client implementing `OrdersRepository`' } },
            { id: 'b', text: { ru: 'Обёртка над `localStorage`, реализующая порт хранилища', en: 'A `localStorage` wrapper implementing a storage port' } },
            { id: 'c', text: { ru: 'Реализация порта `Clock` через `Date.now()`', en: 'A `Clock` port implementation via `Date.now()`' } },
            { id: 'd', text: { ru: 'React-компонент, вызывающий сценарий по клику', en: 'A React component calling a use case on click' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Управляемые адаптеры вызываются приложением через порты: сеть, хранилище, часы. Компонент, который сам вызывает сценарий, — управляющий (первичный) адаптер.',
            en: 'Driven adapters are called by the application through ports: network, storage, clock. A component that calls the use case is a driving (primary) adapter.',
          },
          difficulty: 2,
        },
        {
          id: 'who-owns-port',
          kind: 'single',
          prompt: { ru: 'Кому принадлежит интерфейс порта в гексагональной архитектуре?', en: 'Who owns a port interface in hexagonal architecture?' },
          options: [
            { id: 'a', text: { ru: 'Ядру приложения', en: 'The application core' } },
            { id: 'b', text: { ru: 'Библиотеке HTTP-клиента', en: 'The HTTP client library' } },
            { id: 'c', text: { ru: 'Базе данных', en: 'The database' } },
            { id: 'd', text: { ru: 'UI-фреймворку', en: 'The UI framework' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Порт описывает, что нужно ядру, а адаптеры подстраиваются под него. Если интерфейс диктует библиотека, ядро зависит от детали — это нарушение DIP.',
            en: 'A port describes what the core needs, and adapters conform to it. If a library dictates the interface, the core depends on a detail — a DIP violation.',
          },
          difficulty: 1,
        },
        {
          id: 'overkill',
          kind: 'single',
          prompt: { ru: 'Когда полная чистая архитектура скорее избыточна для фронтенда?', en: 'When is full Clean Architecture more likely overkill for a frontend?' },
          options: [
            { id: 'a', text: { ru: 'Небольшое приложение с одним бэкендом, где интерфейсы и мапперы на каждый вызов стоят дороже, чем экономят', en: 'A small app with one backend, where interfaces and mappers for every call cost more than they save' } },
            { id: 'b', text: { ru: 'Приложение с SSR и клиентом, где нужны разные реализации', en: 'An app with SSR and a client needing different implementations' } },
            { id: 'c', text: { ru: 'Приложение, которое тестируется с фейковыми адаптерами', en: 'An app tested with fake adapters' } },
            { id: 'd', text: { ru: 'Никогда', en: 'Never' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Слои и порты окупаются, когда реально нужна подмена реализаций. Без этого остаётся только косвенность; полезно сохранить идею чистых бизнес-правил без полного набора колец.',
            en: 'Layers and ports pay off when substitution is really needed. Without it only indirection remains; it is worth keeping the idea of pure business rules without the full set of rings.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'hexagonal-use-case',
          title: { ru: 'Сценарий на портах', en: 'Use case on ports' },
          description: {
            ru: 'Напишите `createPlaceOrder({ orders, payments, clock })`, возвращающую `async placeOrder(items)`. Порты: `orders.save(order)`, `payments.charge(amount)` → `{ ok: boolean }`, `clock.now()`. Сценарий: пустой `items` → бросить `Error("empty order")`; `total` = сумма `price * qty`; если `charge(total)` вернул `ok: false` — бросить `Error("payment declined")` и не сохранять; иначе сохранить и вернуть `{ items, total, status: "paid", createdAt: clock.now() }`. Также напишите адаптер `createMemoryOrders()` с `save(order)` и `all()`. Никаких `fetch` и `Date.now()` в сценарии.',
            en: 'Write `createPlaceOrder({ orders, payments, clock })` returning `async placeOrder(items)`. Ports: `orders.save(order)`, `payments.charge(amount)` → `{ ok: boolean }`, `clock.now()`. The use case: empty `items` → throw `Error("empty order")`; `total` = sum of `price * qty`; if `charge(total)` returns `ok: false`, throw `Error("payment declined")` and do not save; otherwise save and return `{ items, total, status: "paid", createdAt: clock.now() }`. Also write an adapter `createMemoryOrders()` with `save(order)` and `all()`. No `fetch` or `Date.now()` in the use case.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function createPlaceOrder({ orders, payments, clock }) {\n  return async function placeOrder(items) {\n    const order = { items, total: 0, status: "paid", createdAt: Date.now() };\n    await orders.save(order);\n    return order;\n  };\n}\n\nfunction createMemoryOrders() {\n  return { save() {}, all: () => [] };\n}\n',
          solution:
            'function createPlaceOrder({ orders, payments, clock }) {\n  return async function placeOrder(items) {\n    if (items.length === 0) throw new Error("empty order");\n    const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);\n    const result = await payments.charge(total);\n    if (!result.ok) throw new Error("payment declined");\n    const order = { items, total, status: "paid", createdAt: clock.now() };\n    await orders.save(order);\n    return order;\n  };\n}\n\nfunction createMemoryOrders() {\n  const saved = [];\n  return {\n    async save(order) {\n      saved.push(order);\n    },\n    all: () => [...saved],\n  };\n}\n',
          tests: `
const items = [{ price: 10, qty: 2 }, { price: 5, qty: 1 }];
const clock = { now: () => 1000 };

test('places and saves a paid order', async () => {
  const orders = createMemoryOrders();
  const payments = { charge: fn(async () => ({ ok: true })) };
  const order = await createPlaceOrder({ orders, payments, clock })(items);
  expect(order).toEqual({ items, total: 25, status: 'paid', createdAt: 1000 });
  expect(payments.charge).toHaveBeenCalledWith(25);
  expect(orders.all()).toEqual([order]);
});

test('declined payment is not saved', async () => {
  const orders = createMemoryOrders();
  const payments = { charge: async () => ({ ok: false }) };
  await expect(createPlaceOrder({ orders, payments, clock })(items)).rejects.toHaveProperty('message', 'payment declined');
  expect(orders.all()).toEqual([]);
});

test('empty order is rejected before charging', async () => {
  const payments = { charge: fn(async () => ({ ok: true })) };
  await expect(createPlaceOrder({ orders: createMemoryOrders(), payments, clock })([])).rejects.toHaveProperty('message', 'empty order');
  expect(payments.charge).toHaveBeenCalledTimes(0);
});

test('no globals in the use case', () => {
  expect(source).not.toMatch(/Date\\.now|fetch\\(/);
});
`,
          hints: [
            { ru: 'Время берите из `clock.now()`, а сохранение делайте только после успешной оплаты.', en: 'Take time from `clock.now()` and save only after a successful charge.' },
          ],
        },
      ],
    },
    {
      id: 'mvc-mvp-mvvm',
      title: { ru: 'MVC, MVP и MVVM', en: 'MVC, MVP and MVVM' },
      summary: {
        ru: 'Модель, представление и среднее звено: контроллер, презентер, ViewModel со связыванием данных; место React.',
        en: 'Model, view and the middle piece: controller, presenter, ViewModel with data binding; where React fits.',
      },
      sources: [
        { title: 'Martin Fowler — GUI Architectures', url: 'https://martinfowler.com/eaaDev/uiArchs.html' },
        { title: 'Martin Fowler — Passive View', url: 'https://martinfowler.com/eaaDev/PassiveScreen.html' },
        { title: 'Wikipedia — Model–view–viewmodel', url: 'https://en.wikipedia.org/wiki/Model%E2%80%93view%E2%80%93viewmodel' },
      ],
      quiz: [
        {
          id: 'mvp-testability',
          kind: 'single',
          prompt: { ru: 'Почему MVP удобен для тестирования?', en: 'Why is MVP convenient for testing?' },
          options: [
            { id: 'a', text: { ru: 'Презентер работает с интерфейсом пассивного представления, которое можно заменить фейком', en: 'The presenter works with a passive view interface that can be replaced with a fake' } },
            { id: 'b', text: { ru: 'В MVP нет модели', en: 'MVP has no model' } },
            { id: 'c', text: { ru: 'Представление само вызывает API', en: 'The view calls the API itself' } },
            { id: 'd', text: { ru: 'MVP использует двустороннее связывание', en: 'MVP uses two-way binding' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Вся логика представления — в презентере, а представление лишь показывает и пересылает события, поэтому презентер тестируется без UI. Двустороннее связывание — черта MVVM.',
            en: 'All presentation logic is in the presenter, while the view only displays and forwards events, so the presenter is tested without a UI. Two-way binding is an MVVM trait.',
          },
          difficulty: 1,
        },
        {
          id: 'viewmodel-knows',
          kind: 'single',
          prompt: { ru: 'Что ViewModel в MVVM знает о представлении?', en: 'What does a ViewModel in MVVM know about the view?' },
          options: [
            { id: 'a', text: { ru: 'Ничего: представление связывается с ViewModel через data binding', en: 'Nothing: the view binds to the ViewModel through data binding' } },
            { id: 'b', text: { ru: 'Ссылки на DOM-элементы представления', en: 'References to the view\'s DOM elements' } },
            { id: 'c', text: { ru: 'Интерфейс представления с методами `show*`', en: 'A view interface with `show*` methods' } },
            { id: 'd', text: { ru: 'CSS-классы представления', en: 'The view\'s CSS classes' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'ViewModel выставляет состояние и команды, а синхронизацию делает механизм связывания. Интерфейс с методами `show*` — признак презентера из MVP.',
            en: 'The ViewModel exposes state and commands, and the binding mechanism does the synchronisation. A view interface with `show*` methods is the MVP presenter\'s trait.',
          },
          difficulty: 2,
        },
        {
          id: 'react-role',
          kind: 'multiple',
          prompt: { ru: 'Какие утверждения о React в контексте MVC/MVVM верны?', en: 'Which statements about React in the MVC/MVVM context are true?' },
          options: [
            { id: 'a', text: { ru: 'Изначально React позиционировался как «V в MVC»', en: 'React was originally positioned as "the V in MVC"' } },
            { id: 'b', text: { ru: 'Кастомный хук может играть роль ViewModel', en: 'A custom hook can play the role of a ViewModel' } },
            { id: 'c', text: { ru: 'React + Redux ближе к Flux, чем к MVC', en: 'React + Redux is closer to Flux than to MVC' } },
            { id: 'd', text: { ru: 'React навязывает классические контроллеры', en: 'React enforces classic controllers' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'React отвечает за представление и не навязывает остальное. Хук с состоянием и командами похож на ViewModel, а Redux добавляет однонаправленный поток Flux. Контроллеров React не требует.',
            en: 'React handles the view and imposes nothing else. A hook with state and commands resembles a ViewModel, and Redux adds Flux\'s one-way flow. React requires no controllers.',
          },
          difficulty: 1,
        },
        {
          id: 'classic-mvc',
          kind: 'single',
          prompt: { ru: 'Что делает контроллер в классическом MVC (Smalltalk)?', en: 'What does the controller do in classic (Smalltalk) MVC?' },
          options: [
            { id: 'a', text: { ru: 'Принимает ввод пользователя и превращает его в операции над моделью', en: 'It takes user input and turns it into operations on the model' } },
            { id: 'b', text: { ru: 'Рисует данные на экране', en: 'It draws data on screen' } },
            { id: 'c', text: { ru: 'Хранит бизнес-правила', en: 'It stores business rules' } },
            { id: 'd', text: { ru: 'Связывает данные в обе стороны', en: 'It binds data both ways' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Рисует представление, правила хранит модель. Контроллер — обработчик ввода; в серверных фреймворках он ещё и выбирает шаблон ответа.',
            en: 'The view draws and the model holds rules. The controller handles input; in server frameworks it also picks the response template.',
          },
          difficulty: 1,
        },
      ],
    },
    {
      id: 'flux-unidirectional',
      title: { ru: 'Flux и однонаправленный поток данных', en: 'Flux and unidirectional data flow' },
      summary: {
        ru: 'Действие, диспетчер, стор, представление; три принципа Redux и «данные вниз, события вверх».',
        en: 'Action, dispatcher, store, view; the three principles of Redux and "data down, events up".',
      },
      sources: [
        { title: 'Flux — In-Depth Overview', url: 'https://facebookarchive.github.io/flux/docs/in-depth-overview' },
        { title: 'Redux — Three Principles', url: 'https://redux.js.org/understanding/thinking-in-redux/three-principles' },
        { title: 'React — Sharing State Between Components', url: 'https://react.dev/learn/sharing-state-between-components' },
      ],
      quiz: [
        {
          id: 'flux-order',
          kind: 'single',
          prompt: { ru: 'В каком порядке проходят данные в цикле Flux?', en: 'In which order does data travel in the Flux cycle?' },
          options: [
            { id: 'a', text: 'Action → Dispatcher → Store → View' },
            { id: 'b', text: 'View → Store → Action → Dispatcher' },
            { id: 'c', text: 'Store → Action → View → Dispatcher' },
            { id: 'd', text: 'Dispatcher → View → Store → Action' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Действие проходит через диспетчер во все сторы, сторы обновляются и оповещают представления, а представления порождают новые действия. Представления не меняют сторы напрямую.',
            en: 'An action goes through the dispatcher to all stores, stores update and notify views, and views produce new actions. Views never mutate stores directly.',
          },
          difficulty: 1,
        },
        {
          id: 'redux-principles',
          kind: 'multiple',
          prompt: { ru: 'Какие принципы Redux названы в документации?', en: 'Which Redux principles does the documentation state?' },
          options: [
            { id: 'a', text: { ru: 'Единый источник истины', en: 'Single source of truth' } },
            { id: 'b', text: { ru: 'Состояние только для чтения', en: 'State is read-only' } },
            { id: 'c', text: { ru: 'Изменения делаются чистыми функциями', en: 'Changes are made with pure functions' } },
            { id: 'd', text: { ru: 'Каждый компонент владеет своим стором', en: 'Every component owns its store' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Три принципа: один стор, изменения только через действия и чистые редьюсеры. Отдельный стор на компонент противоречит первому принципу.',
            en: 'The three principles: one store, changes only through actions, and pure reducers. A store per component contradicts the first principle.',
          },
          difficulty: 1,
        },
        {
          id: 'debugging',
          kind: 'single',
          prompt: { ru: 'Почему однонаправленный поток проще отлаживать, чем двустороннее связывание?', en: 'Why is one-way flow easier to debug than two-way binding?' },
          options: [
            { id: 'a', text: { ru: 'Каждое изменение проходит через одну точку как действие, которое можно залогировать и воспроизвести', en: 'Every change passes through one point as an action that can be logged and replayed' } },
            { id: 'b', text: { ru: 'В нём меньше компонентов', en: 'It has fewer components' } },
            { id: 'c', text: { ru: 'Он быстрее рендерит', en: 'It renders faster' } },
            { id: 'd', text: { ru: 'Он не использует состояние', en: 'It does not use state' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Журнал действий показывает, что и в каком порядке изменило состояние, а Redux DevTools позволяет перематывать время. При двусторонних связях изменение может прийти из любого представления.',
            en: 'An action log shows what changed state and in which order, and Redux DevTools allows time travel. With two-way bindings a change may come from any view.',
          },
          difficulty: 1,
        },
        {
          id: 'data-down',
          kind: 'single',
          prompt: { ru: 'Как ребёнок в React меняет состояние, которым владеет родитель?', en: 'How does a React child change state owned by its parent?' },
          options: [
            { id: 'a', text: { ru: 'Вызывает колбэк из пропсов, а решение принимает родитель', en: 'It calls a callback from props, and the parent decides' } },
            { id: 'b', text: { ru: 'Мутирует объект из пропсов', en: 'It mutates the props object' } },
            { id: 'c', text: { ru: 'Обращается к родителю через `this.parent`', en: 'It reaches the parent via `this.parent`' } },
            { id: 'd', text: { ru: 'Никак', en: 'It cannot' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '«Данные вниз, события вверх»: пропсы только для чтения, изменение запрашивается колбэком. Мутация пропсов нарушает однонаправленный поток и не вызовет рендер.',
            en: '"Data down, events up": props are read-only and a change is requested through a callback. Mutating props breaks the one-way flow and triggers no render.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'mini-store',
          title: { ru: 'Мини-стор в духе Redux', en: 'Redux-style mini store' },
          description: {
            ru: 'Напишите `createStore(reducer, initialState)` с методами `getState()`, `dispatch(action)` (вычисляет новое состояние редьюсером, оповещает подписчиков, возвращает действие) и `subscribe(listener)` (возвращает функцию отписки). Если редьюсер вернул тот же объект состояния, подписчики не вызываются. Отписка во время оповещения не мешает остальным подписчикам этого `dispatch`.',
            en: 'Write `createStore(reducer, initialState)` with `getState()`, `dispatch(action)` (computes the new state with the reducer, notifies subscribers, returns the action) and `subscribe(listener)` (returns an unsubscribe function). If the reducer returns the same state object, subscribers are not called. Unsubscribing during notification does not affect the other subscribers of that `dispatch`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function createStore(reducer, initialState) {\n  let state = initialState;\n  return {\n    getState: () => state,\n    dispatch(action) {\n      state = reducer(state, action);\n    },\n    subscribe(listener) {},\n  };\n}\n',
          solution:
            'function createStore(reducer, initialState) {\n  let state = initialState;\n  const listeners = new Set();\n  return {\n    getState: () => state,\n    dispatch(action) {\n      const next = reducer(state, action);\n      if (next !== state) {\n        state = next;\n        [...listeners].forEach((listener) => listener());\n      }\n      return action;\n    },\n    subscribe(listener) {\n      listeners.add(listener);\n      return () => listeners.delete(listener);\n    },\n  };\n}\n',
          tests: `
const counter = (state, action) => {
  if (action.type === 'inc') return { count: state.count + 1 };
  return state;
};

test('dispatch updates state and returns the action', () => {
  const store = createStore(counter, { count: 0 });
  const action = { type: 'inc' };
  expect(store.dispatch(action)).toBe(action);
  expect(store.getState()).toEqual({ count: 1 });
});

test('subscribers are notified and can unsubscribe', () => {
  const store = createStore(counter, { count: 0 });
  const listener = fn();
  const unsubscribe = store.subscribe(listener);
  store.dispatch({ type: 'inc' });
  unsubscribe();
  store.dispatch({ type: 'inc' });
  expect(listener).toHaveBeenCalledTimes(1);
});

test('unchanged state does not notify', () => {
  const store = createStore(counter, { count: 0 });
  const listener = fn();
  store.subscribe(listener);
  store.dispatch({ type: 'unknown' });
  expect(listener).toHaveBeenCalledTimes(0);
});

test('unsubscribing during notification is safe', () => {
  const store = createStore(counter, { count: 0 });
  const second = fn();
  let offSecond;
  store.subscribe(() => offSecond());
  offSecond = store.subscribe(second);
  store.dispatch({ type: 'inc' });
  expect(second).toHaveBeenCalledTimes(1);
});
`,
          hints: [
            { ru: 'Сравните `next !== state` перед оповещением и обходите копию `[...listeners]`.', en: 'Compare `next !== state` before notifying and iterate over a copy `[...listeners]`.' },
          ],
        },
      ],
    },
    {
      id: 'dependency-injection',
      title: { ru: 'Внедрение зависимостей и IoC', en: 'Dependency injection and IoC' },
      summary: {
        ru: 'Способы внедрения, корень композиции, локатор служб, контейнеры и времена жизни, контекст React как DI.',
        en: 'Forms of injection, the composition root, service locator, containers and lifetimes, React context as DI.',
      },
      sources: [
        { title: 'Martin Fowler — Inversion of Control Containers and the Dependency Injection pattern', url: 'https://martinfowler.com/articles/injection.html' },
        { title: 'Angular — Dependency injection', url: 'https://angular.dev/guide/di' },
        { title: 'React — Passing Data Deeply with Context', url: 'https://react.dev/learn/passing-data-deeply-with-context' },
      ],
      quiz: [
        {
          id: 'locator-weakness',
          kind: 'single',
          prompt: { ru: 'Главный недостаток локатора служб по сравнению с внедрением через параметры?', en: 'What is the main drawback of a service locator compared to parameter injection?' },
          options: [
            { id: 'a', text: { ru: 'Зависимость скрыта в теле функции и не видна в сигнатуре', en: 'The dependency is hidden in the function body and not visible in the signature' } },
            { id: 'b', text: { ru: 'Локатор нельзя реализовать в JavaScript', en: 'A locator cannot be implemented in JavaScript' } },
            { id: 'c', text: { ru: 'Он всегда медленнее', en: 'It is always slower' } },
            { id: 'd', text: { ru: 'Он запрещает синглтоны', en: 'It forbids singletons' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Код сам спрашивает глобальный реестр, поэтому тесты настраивают глобальное состояние, а забытая регистрация падает во время работы. Внедрение оставляет зависимости явными.',
            en: 'The code asks a global registry itself, so tests configure global state and a missing registration fails at runtime. Injection keeps dependencies explicit.',
          },
          difficulty: 1,
        },
        {
          id: 'lifetimes',
          kind: 'single',
          prompt: {
            ru: 'Нужен один стор на каждый SSR-запрос, общий для всех сервисов этого запроса. Какое время жизни выбрать?',
            en: 'You need one store per SSR request, shared by all services of that request. Which lifetime fits?',
          },
          options: [
            { id: 'a', text: 'scoped' },
            { id: 'b', text: 'singleton' },
            { id: 'c', text: 'transient' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Scoped — один экземпляр на область (запрос). Singleton делил бы стор между пользователями, transient создавал бы новый стор на каждое разрешение.',
            en: 'Scoped means one instance per scope (request). Singleton would share the store between users; transient would create a new store on every resolve.',
          },
          difficulty: 2,
        },
        {
          id: 'captive',
          kind: 'single',
          prompt: { ru: 'Что такое «пленённая зависимость» (captive dependency)?', en: 'What is a "captive dependency"?' },
          options: [
            { id: 'a', text: { ru: 'Singleton, захвативший scoped- или transient-зависимость и удерживающий её дольше положенного', en: 'A singleton that captures a scoped or transient dependency and holds it longer than intended' } },
            { id: 'b', text: { ru: 'Зависимость, которую невозможно импортировать', en: 'A dependency that cannot be imported' } },
            { id: 'c', text: { ru: 'Циклическая зависимость модулей', en: 'A circular module dependency' } },
            { id: 'd', text: { ru: 'Зависимость с приватным конструктором', en: 'A dependency with a private constructor' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Долгоживущий объект сохраняет ссылку на короткоживущий, например стор первого запроса, и все последующие запросы видят чужие данные.',
            en: 'A long-lived object keeps a reference to a short-lived one, e.g. the first request\'s store, and every later request sees someone else\'s data.',
          },
          difficulty: 2,
        },
        {
          id: 'react-di',
          kind: 'multiple',
          prompt: { ru: 'Какие механизмы работают как внедрение зависимостей во фронтенде?', en: 'Which mechanisms act as dependency injection on the frontend?' },
          options: [
            { id: 'a', text: { ru: 'Провайдер контекста React и хук `useContext`', en: 'A React context provider and the `useContext` hook' } },
            { id: 'b', text: { ru: '`dependencies` в redux-observable', en: '`dependencies` in redux-observable' } },
            { id: 'c', text: { ru: '`extraArgument` у redux-thunk', en: 'redux-thunk\'s `extraArgument`' } },
            { id: 'd', text: { ru: 'Прямой `import api from "./api"` внутри компонента', en: 'A direct `import api from "./api"` inside a component' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Во всех трёх случаях реализация передаётся снаружи и подменяется в тестах. Прямой импорт жёстко связывает компонент с конкретным модулем.',
            en: 'In all three the implementation is passed from outside and replaced in tests. A direct import hard-wires the component to a concrete module.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'di-container',
          title: { ru: 'DI-контейнер с временами жизни', en: 'DI container with lifetimes' },
          description: {
            ru: 'Напишите `createContainer()` с методами `register(name, factory, { lifetime = "transient" } = {})`, `resolve(name)` и `createScope()`. Фабрика получает функцию `resolve` для зависимостей. Времена жизни: `"singleton"` — один экземпляр на корневой контейнер (общий для всех областей), `"scoped"` — один на область (корневой контейнер — тоже область), `"transient"` — новый при каждом `resolve`. `createScope()` возвращает объект с `resolve`, видящий те же регистрации. Неизвестное имя бросает `Error`.',
            en: 'Write `createContainer()` with `register(name, factory, { lifetime = "transient" } = {})`, `resolve(name)` and `createScope()`. A factory receives a `resolve` function for its dependencies. Lifetimes: `"singleton"` — one instance per root container (shared by all scopes), `"scoped"` — one per scope (the root container is a scope too), `"transient"` — new on every `resolve`. `createScope()` returns an object with `resolve` that sees the same registrations. An unknown name throws an `Error`.',
          },
          difficulty: 3,
          language: 'javascript',
          starter: 'function createContainer() {\n  const registry = new Map();\n  return {\n    register(name, factory) {\n      registry.set(name, factory);\n    },\n    resolve(name) {\n      return registry.get(name)();\n    },\n    createScope() {\n      return this;\n    },\n  };\n}\n',
          solution:
            'function createContainer() {\n  const registry = new Map();\n  const singletons = new Map();\n\n  function makeScope() {\n    const scoped = new Map();\n    function resolve(name) {\n      const entry = registry.get(name);\n      if (!entry) throw new Error("Unknown dependency: " + name);\n      const cache = entry.lifetime === "singleton" ? singletons : entry.lifetime === "scoped" ? scoped : null;\n      if (!cache) return entry.factory(resolve);\n      if (!cache.has(name)) cache.set(name, entry.factory(resolve));\n      return cache.get(name);\n    }\n    return { resolve };\n  }\n\n  const root = makeScope();\n  return {\n    register(name, factory, { lifetime = "transient" } = {}) {\n      registry.set(name, { factory, lifetime });\n    },\n    resolve: root.resolve,\n    createScope: makeScope,\n  };\n}\n',
          tests: `
test('transient creates a new instance each time', () => {
  const c = createContainer();
  c.register('id', () => ({}));
  expect(c.resolve('id')).not.toBe(c.resolve('id'));
});

test('singleton is shared across scopes', () => {
  const c = createContainer();
  const factory = fn(() => ({ log: [] }));
  c.register('logger', factory, { lifetime: 'singleton' });
  const s1 = c.createScope();
  const s2 = c.createScope();
  expect(s1.resolve('logger')).toBe(s2.resolve('logger'));
  expect(c.resolve('logger')).toBe(s1.resolve('logger'));
  expect(factory).toHaveBeenCalledTimes(1);
});

test('scoped is one per scope', () => {
  const c = createContainer();
  c.register('cart', () => ({ items: [] }), { lifetime: 'scoped' });
  const s1 = c.createScope();
  const s2 = c.createScope();
  expect(s1.resolve('cart')).toBe(s1.resolve('cart'));
  expect(s1.resolve('cart')).not.toBe(s2.resolve('cart'));
});

test('factories resolve dependencies', () => {
  const c = createContainer();
  c.register('config', () => ({ baseUrl: '/api' }), { lifetime: 'singleton' });
  c.register('api', (resolve) => ({ url: resolve('config').baseUrl + '/orders' }));
  expect(c.resolve('api').url).toBe('/api/orders');
});

test('unknown name throws', () => {
  expect(() => createContainer().resolve('nope')).toThrow();
});
`,
          hints: [
            { ru: 'Кэш синглтонов — один на контейнер, кэш scoped — свой у каждой области; функция `resolve` области передаётся фабрикам.', en: 'The singleton cache is one per container, the scoped cache belongs to each scope; the scope\'s `resolve` is passed to factories.' },
          ],
        },
      ],
    },
    {
      id: 'event-driven',
      title: { ru: 'Событийная архитектура', en: 'Event-driven architecture' },
      summary: {
        ru: 'События и команды, четыре паттерна по Фаулеру, шина событий во фронтенде и её ловушки.',
        en: 'Events vs commands, Fowler\'s four patterns, an event bus on the frontend and its pitfalls.',
      },
      sources: [
        { title: 'Martin Fowler — What do you mean by "Event-Driven"?', url: 'https://martinfowler.com/articles/201701-event-driven.html' },
        { title: 'Martin Fowler — Event Sourcing', url: 'https://martinfowler.com/eaaDev/EventSourcing.html' },
        { title: 'Redux Style Guide — Model Actions as Events', url: 'https://redux.js.org/style-guide/#model-actions-as-events-not-setters' },
      ],
      quiz: [
        {
          id: 'event-vs-command',
          kind: 'single',
          prompt: { ru: 'Какое имя лучше подходит для события?', en: 'Which name fits an event better?' },
          options: [
            { id: 'a', text: '`OrderPlaced`' },
            { id: 'b', text: '`PlaceOrder`' },
            { id: 'c', text: '`setOrder`' },
            { id: 'd', text: '`doOrderStuff`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Событие — факт в прошедшем времени, у него может быть сколько угодно слушателей. `PlaceOrder` — команда с одним адресатом, `setOrder` — сеттер, который Redux советует не использовать как имя действия.',
            en: 'An event is a past-tense fact with any number of listeners. `PlaceOrder` is a command with one recipient, and `setOrder` is a setter Redux advises against as an action name.',
          },
          difficulty: 1,
        },
        {
          id: 'fowler-patterns',
          kind: 'multiple',
          prompt: { ru: 'Какие паттерны Фаулер выделяет за термином «event-driven»?', en: 'Which patterns does Fowler identify behind "event-driven"?' },
          options: [
            { id: 'a', text: 'Event Notification' },
            { id: 'b', text: 'Event-Carried State Transfer' },
            { id: 'c', text: 'Event Sourcing' },
            { id: 'd', text: 'Event Bubbling' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Четвёртый паттерн у Фаулера — CQRS. Всплытие событий — механизм DOM, а не архитектурный паттерн из этой статьи.',
            en: 'Fowler\'s fourth pattern is CQRS. Event bubbling is a DOM mechanism, not an architectural pattern from that article.',
          },
          difficulty: 2,
        },
        {
          id: 'redux-es',
          kind: 'single',
          prompt: { ru: 'Почему Redux сравнивают с event sourcing?', en: 'Why is Redux compared to event sourcing?' },
          options: [
            { id: 'a', text: { ru: 'Состояние — свёртка последовательности действий, и её можно воспроизвести', en: 'State is a fold over the sequence of actions, which can be replayed' } },
            { id: 'b', text: { ru: 'Redux хранит события в базе данных', en: 'Redux stores events in a database' } },
            { id: 'c', text: { ru: 'Redux использует DOM-события', en: 'Redux uses DOM events' } },
            { id: 'd', text: { ru: 'Сравнение неверно', en: 'The comparison is wrong' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`state = actions.reduce(reducer, initial)` — та же идея, что в event sourcing: журнал изменений определяет текущее состояние. Хранить журнал в БД Redux не обязан.',
            en: '`state = actions.reduce(reducer, initial)` is the same idea as event sourcing: a log of changes defines current state. Redux does not have to persist the log.',
          },
          difficulty: 2,
        },
        {
          id: 'pitfalls',
          kind: 'multiple',
          prompt: { ru: 'Какие проблемы типичны для шины событий во фронтенде?', en: 'Which problems are typical for a frontend event bus?' },
          options: [
            { id: 'a', text: { ru: 'Неявный поток: трудно понять, кто реагирует на событие', en: 'Implicit flow: hard to tell who reacts to an event' } },
            { id: 'b', text: { ru: 'Утечки из-за забытых отписок', en: 'Leaks from forgotten unsubscriptions' } },
            { id: 'c', text: { ru: 'Устаревшие события, пришедшие не по порядку', en: 'Stale events arriving out of order' } },
            { id: 'd', text: { ru: 'Невозможность иметь больше одного слушателя', en: 'Inability to have more than one listener' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Слабая связанность покупается неявностью, подписками, требующими очистки, и вопросами порядка. Много слушателей — как раз сильная сторона событий.',
            en: 'Low coupling is paid for with implicitness, subscriptions that need cleanup and ordering issues. Many listeners are exactly the strength of events.',
          },
          difficulty: 1,
        },
      ],
    },
    {
      id: 'feature-sliced-design',
      title: { ru: 'Feature-Sliced Design', en: 'Feature-Sliced Design' },
      summary: {
        ru: 'Слои, слайсы и сегменты, правило импорта сверху вниз и публичный API слайса.',
        en: 'Layers, slices and segments, the top-down import rule and a slice\'s public API.',
      },
      sources: [
        { title: 'Feature-Sliced Design — Overview', url: 'https://feature-sliced.design/docs/get-started/overview' },
        { title: 'Feature-Sliced Design — Layers', url: 'https://feature-sliced.design/docs/reference/layers' },
        { title: 'Feature-Sliced Design — Public API', url: 'https://feature-sliced.design/docs/reference/public-api' },
      ],
      quiz: [
        {
          id: 'layer-order',
          kind: 'single',
          prompt: { ru: 'Какой порядок слоёв FSD верен (сверху вниз)?', en: 'Which FSD layer order is correct (top to bottom)?' },
          options: [
            { id: 'a', text: 'app → pages → widgets → features → entities → shared' },
            { id: 'b', text: 'shared → entities → features → widgets → pages → app' },
            { id: 'c', text: 'app → features → pages → widgets → shared → entities' },
            { id: 'd', text: 'pages → app → entities → features → widgets → shared' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'От самого специфичного к самому переиспользуемому: `app` наверху, `shared` внизу. Импортировать можно только из слоёв ниже.',
            en: 'From most specific to most reusable: `app` at the top, `shared` at the bottom. You may import only from layers below.',
          },
          difficulty: 1,
        },
        {
          id: 'allowed-imports',
          kind: 'multiple',
          prompt: { ru: 'Какие импорты разрешены правилами FSD?', en: 'Which imports are allowed by FSD rules?' },
          options: [
            { id: 'a', text: '`features/add-to-cart` → `entities/product`' },
            { id: 'b', text: '`widgets/header` → `shared/ui/button`' },
            { id: 'c', text: '`features/add-to-cart` → `features/wishlist`' },
            { id: 'd', text: '`entities/user` → `features/auth`' },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Импорт вниз по слоям разрешён. Слайсы одного слоя не импортируют друг друга (их соединяет слой выше), а импорт вверх (сущность → фича) запрещён.',
            en: 'Importing down the layers is allowed. Slices of the same layer do not import each other (a higher layer composes them), and importing upwards (entity → feature) is forbidden.',
          },
          difficulty: 1,
        },
        {
          id: 'public-api',
          kind: 'single',
          prompt: { ru: 'Зачем слайсу публичный API (`index.ts`)?', en: 'Why does a slice need a public API (`index.ts`)?' },
          options: [
            { id: 'a', text: { ru: 'Внешние модули зависят только от него, и внутреннюю структуру слайса можно менять свободно', en: 'Outside modules depend only on it, so the slice\'s internal structure can change freely' } },
            { id: 'b', text: { ru: 'Без него бандлер не соберёт проект', en: 'Without it the bundler cannot build the project' } },
            { id: 'c', text: { ru: 'Чтобы ускорить загрузку модулей', en: 'To speed up module loading' } },
            { id: 'd', text: { ru: 'Это требование TypeScript', en: 'TypeScript requires it' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Публичный API работает как фасад: перемещение файлов внутри слайса не ломает импортёров. Бандлер и TypeScript его не требуют.',
            en: 'A public API acts as a facade: moving files inside a slice does not break importers. Neither the bundler nor TypeScript requires it.',
          },
          difficulty: 1,
        },
        {
          id: 'segments',
          kind: 'single',
          prompt: { ru: 'Что такое сегменты в FSD?', en: 'What are segments in FSD?' },
          options: [
            { id: 'a', text: { ru: 'Деление кода внутри слайса по техническому назначению: `ui`, `model`, `api`, `lib`, `config`', en: 'Splitting code inside a slice by technical purpose: `ui`, `model`, `api`, `lib`, `config`' } },
            { id: 'b', text: { ru: 'Деление по бизнес-доменам', en: 'Splitting by business domain' } },
            { id: 'c', text: { ru: 'Синоним слоёв', en: 'A synonym for layers' } },
            { id: 'd', text: { ru: 'Отдельные npm-пакеты', en: 'Separate npm packages' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Слои — уровень ответственности, слайсы — предметная область, сегменты — техническое назначение кода внутри слайса.',
            en: 'Layers are the level of responsibility, slices are the business domain, segments are the technical purpose of code inside a slice.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'fsd-import-rule',
          title: { ru: 'Проверка импортов FSD', en: 'FSD import checker' },
          description: {
            ru: 'Напишите `canImport(fromPath, toPath)` для путей вида `"features/auth/ui/Form"` или `"shared/ui/button"`. Слои по убыванию: `app`, `pages`, `widgets`, `features`, `entities`, `shared`. Правила: импорт из слоя строго ниже — `true`; из слоя выше — `false`; в пределах одного слоя: для `app` и `shared` (без слайсов) — `true`, для остальных — `true` только внутри одного слайса (второй сегмент пути). Неизвестный слой бросает `Error`.',
            en: 'Write `canImport(fromPath, toPath)` for paths like `"features/auth/ui/Form"` or `"shared/ui/button"`. Layers from top to bottom: `app`, `pages`, `widgets`, `features`, `entities`, `shared`. Rules: importing from a strictly lower layer — `true`; from a higher layer — `false`; within one layer: for `app` and `shared` (no slices) — `true`, for the others — `true` only within the same slice (the second path segment). An unknown layer throws an `Error`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function canImport(fromPath, toPath) {\n  return true;\n}\n',
          solution:
            'const LAYERS = ["app", "pages", "widgets", "features", "entities", "shared"];\nconst UNSLICED = new Set(["app", "shared"]);\n\nfunction parse(path) {\n  const [layer, slice] = path.split("/");\n  const rank = LAYERS.indexOf(layer);\n  if (rank === -1) throw new Error("Unknown layer: " + layer);\n  return { layer, slice, rank };\n}\n\nfunction canImport(fromPath, toPath) {\n  const from = parse(fromPath);\n  const to = parse(toPath);\n  if (to.rank > from.rank) return true;\n  if (to.rank < from.rank) return false;\n  if (UNSLICED.has(from.layer)) return true;\n  return from.slice === to.slice;\n}\n',
          tests: `
test('downward imports are allowed', () => {
  expect(canImport('features/add-to-cart/ui/Button', 'entities/product/model/types')).toBe(true);
  expect(canImport('pages/checkout/ui/Page', 'shared/ui/button')).toBe(true);
  expect(canImport('app/providers/index', 'pages/home/ui/Page')).toBe(true);
});

test('upward imports are forbidden', () => {
  expect(canImport('entities/user/model/store', 'features/auth/model/login')).toBe(false);
  expect(canImport('shared/lib/date', 'entities/user/model/types')).toBe(false);
  expect(canImport('pages/home/ui/Page', 'app/router/index')).toBe(false);
});

test('same layer: only within one slice', () => {
  expect(canImport('features/auth/ui/Form', 'features/auth/model/login')).toBe(true);
  expect(canImport('features/add-to-cart/ui/Button', 'features/wishlist/model/store')).toBe(false);
  expect(canImport('widgets/header/ui/Header', 'widgets/footer/ui/Footer')).toBe(false);
});

test('unsliced layers import within themselves', () => {
  expect(canImport('shared/ui/button', 'shared/lib/classnames')).toBe(true);
  expect(canImport('app/providers/index', 'app/styles/global')).toBe(true);
});

test('unknown layer throws', () => {
  expect(() => canImport('utils/x', 'shared/ui/button')).toThrow();
});
`,
          hints: [
            { ru: 'Сравнивайте индексы слоёв в массиве; при равенстве смотрите на слайс.', en: 'Compare layer indexes in the array; when equal, look at the slice.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'hexagon-and-react',
      kind: 'single',
      prompt: {
        ru: 'Как в терминах гексагональной архитектуры описать React-компонент, вызывающий хук `usePlaceOrder`, который сохраняет заказ через внедрённый `OrdersRepository`?',
        en: 'In hexagonal terms, how do you describe a React component calling a `usePlaceOrder` hook that saves an order through an injected `OrdersRepository`?',
      },
      options: [
        { id: 'a', text: { ru: 'Компонент — управляющий адаптер, хук — сценарий, репозиторий — порт с управляемым адаптером', en: 'The component is a driving adapter, the hook is a use case, the repository is a port with a driven adapter' } },
        { id: 'b', text: { ru: 'Компонент — ядро, хук — адаптер', en: 'The component is the core, the hook is an adapter' } },
        { id: 'c', text: { ru: 'Всё это — слой данных', en: 'It is all the data layer' } },
        { id: 'd', text: { ru: 'Это MVC, а не гексагональная архитектура', en: 'It is MVC, not hexagonal architecture' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'UI вызывает приложение (управляющий адаптер), сценарий оркестрирует, а хранилище подключено через порт, которым владеет ядро. Внедрение репозитория — это DIP и DI.',
        en: 'The UI calls the application (a driving adapter), the use case orchestrates, and storage is plugged in through a port the core owns. Injecting the repository is DIP and DI.',
      },
      difficulty: 2,
    },
    {
      id: 'flux-events',
      kind: 'multiple',
      prompt: { ru: 'Что объединяет Flux/Redux и событийную архитектуру?', en: 'What do Flux/Redux and event-driven architecture have in common?' },
      options: [
        { id: 'a', text: { ru: 'Изменения описываются сообщениями (действиями), а не прямыми вызовами между представлениями', en: 'Changes are described by messages (actions) rather than direct calls between views' } },
        { id: 'b', text: { ru: 'Журнал сообщений можно логировать и воспроизводить', en: 'The message log can be logged and replayed' } },
        { id: 'c', text: { ru: 'Отправитель действия не обязан знать, какие части системы на него отреагируют', en: 'The action sender need not know which parts of the system react' } },
        { id: 'd', text: { ru: 'Обязательное двустороннее связывание', en: 'Mandatory two-way binding' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Действия Redux, смоделированные как события, дают ту же развязку и тот же журнал. Двустороннее связывание — противоположность однонаправленного потока.',
        en: 'Redux actions modelled as events give the same decoupling and the same log. Two-way binding is the opposite of one-way flow.',
      },
      difficulty: 2,
    },
    {
      id: 'fsd-principles',
      kind: 'single',
      prompt: {
        ru: 'Какие общие принципы проектирования воплощает правило импортов FSD?',
        en: 'Which general design principles does the FSD import rule embody?',
      },
      options: [
        { id: 'a', text: { ru: 'Слоистые зависимости вниз, высокая связность внутри слайса и слабая связанность между слайсами', en: 'Downward layered dependencies, high cohesion within a slice and low coupling between slices' } },
        { id: 'b', text: { ru: 'Двустороннее связывание и глобальное состояние', en: 'Two-way binding and global state' } },
        { id: 'c', text: { ru: 'Наследование компонентов', en: 'Component inheritance' } },
        { id: 'd', text: { ru: 'Одиночку для каждого слайса', en: 'A singleton per slice' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'FSD — практическое применение слоистой архитектуры, GRASP-принципов связности и связанности и фасада в виде публичного API.',
        en: 'FSD is a practical application of layered architecture, the GRASP cohesion and coupling principles, and a facade in the form of a public API.',
      },
      difficulty: 1,
    },
  ],
};
