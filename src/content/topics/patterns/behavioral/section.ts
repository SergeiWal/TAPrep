import type { SectionDef } from '../../../types';

export const behavioral: SectionDef = {
  id: 'behavioral',
  title: { ru: 'Поведенческие паттерны', en: 'Behavioral patterns' },
  summary: {
    ru: 'Наблюдатель, посредник, стратегия, шаблонный метод, состояние, команда, снимок, цепочка обязанностей, итератор и посетитель — в ООП и через функции, редьюсеры и генераторы.',
    en: 'Observer, Mediator, Strategy, Template Method, State, Command, Memento, Chain of Responsibility, Iterator and Visitor — in OOP and with functions, reducers and generators.',
  },
  articles: [
    {
      id: 'observer-mediator',
      title: { ru: 'Наблюдатель и посредник', en: 'Observer and Mediator' },
      summary: {
        ru: 'Подписка с отпиской, утечки памяти, Pub/Sub и посредник как центр координации.',
        en: 'Subscriptions with unsubscribe, memory leaks, Pub/Sub and the mediator as a coordination hub.',
      },
      sources: [
        { title: 'Refactoring.Guru — Observer', url: 'https://refactoring.guru/design-patterns/observer' },
        { title: 'Refactoring.Guru — Mediator', url: 'https://refactoring.guru/design-patterns/mediator' },
        { title: 'patterns.dev — Observer Pattern', url: 'https://www.patterns.dev/vanilla/observer-pattern' },
      ],
      quiz: [
        {
          id: 'unsubscribe-return',
          kind: 'single',
          prompt: { ru: 'Какую идиому подписки используют Redux `store.subscribe` и `useSyncExternalStore`?', en: 'Which subscription idiom do Redux `store.subscribe` and `useSyncExternalStore` use?' },
          options: [
            { id: 'a', text: { ru: '`subscribe(listener)` возвращает функцию отписки', en: '`subscribe(listener)` returns an unsubscribe function' } },
            { id: 'b', text: { ru: 'Подписчик наследует класс издателя', en: 'The subscriber extends the publisher class' } },
            { id: 'c', text: { ru: 'Отписка невозможна', en: 'Unsubscribing is impossible' } },
            { id: 'd', text: { ru: 'Подписчики хранятся в `localStorage`', en: 'Subscribers are stored in `localStorage`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Возврат функции отписки удобен: её можно сразу вернуть из `useEffect` как очистку. Наследование для подписки не нужно.',
            en: 'Returning an unsubscribe function is convenient: it can be returned straight from `useEffect` as the cleanup. No inheritance is needed to subscribe.',
          },
          difficulty: 1,
        },
        {
          id: 'leak',
          kind: 'single',
          prompt: {
            ru: 'Что не так с кодом?\n\n```js\nuseEffect(() => {\n  store.subscribe(() => setCount(store.getState().count));\n}, []);\n```',
            en: 'What is wrong with this code?\n\n```js\nuseEffect(() => {\n  store.subscribe(() => setCount(store.getState().count));\n}, []);\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Отписка не возвращается из эффекта: после размонтирования слушатель живёт и держит замыкание', en: 'The unsubscribe is not returned from the effect: after unmount the listener lives on and keeps the closure' } },
            { id: 'b', text: { ru: 'В `useEffect` нельзя подписываться', en: 'You cannot subscribe inside `useEffect`' } },
            { id: 'c', text: { ru: 'Пустой массив зависимостей запрещён', en: 'An empty dependency array is forbidden' } },
            { id: 'd', text: { ru: 'Всё в порядке', en: 'Nothing is wrong' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Нужно `useEffect(() => store.subscribe(...), [])` — тогда React вызовет отписку при размонтировании. Иначе получаем утечку и обновления состояния размонтированного компонента.',
            en: 'It should be `useEffect(() => store.subscribe(...), [])` so React calls the unsubscribe on unmount. Otherwise you get a leak and state updates on an unmounted component.',
          },
          difficulty: 1,
        },
        {
          id: 'copy-listeners',
          kind: 'single',
          prompt: { ru: 'Зачем в `emit` обходить копию списка слушателей, а не сам `Set`?', en: 'Why iterate over a copy of the listeners in `emit` instead of the `Set` itself?' },
          options: [
            { id: 'a', text: { ru: 'Слушатель может отписаться во время оповещения и изменить коллекцию посреди обхода', en: 'A listener may unsubscribe during notification and change the collection mid-iteration' } },
            { id: 'b', text: { ru: '`Set` нельзя обходить через `forEach`', en: 'A `Set` cannot be iterated with `forEach`' } },
            { id: 'c', text: { ru: 'Копия ускоряет вызовы', en: 'A copy makes calls faster' } },
            { id: 'd', text: { ru: 'Это нужно только в TypeScript', en: 'It is only needed in TypeScript' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Изменение коллекции во время обхода даёт неочевидное поведение (пропуск или повторный вызов слушателей). Снимок списка фиксирует, кого оповещаем в этот раз.',
            en: 'Mutating a collection during iteration leads to surprising behaviour (skipped or repeated listeners). A snapshot fixes who gets notified this time.',
          },
          difficulty: 2,
        },
        {
          id: 'mediator-examples',
          kind: 'multiple',
          prompt: { ru: 'Что можно считать посредником?', en: 'What can be seen as a mediator?' },
          options: [
            { id: 'a', text: { ru: 'Redux-стор, через который компоненты общаются действиями', en: 'A Redux store through which components communicate with actions' } },
            { id: 'b', text: { ru: 'Контроллер формы, решающий, когда активна кнопка отправки', en: 'A form controller deciding when the submit button is enabled' } },
            { id: 'c', text: { ru: 'Родитель, в который подняли общее состояние детей', en: 'A parent that holds the lifted state of its children' } },
            { id: 'd', text: { ru: 'Чистая функция `sum(a, b)`', en: 'A pure function `sum(a, b)`' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Во всех трёх случаях участники не обращаются друг к другу напрямую, а сообщают центру, который координирует изменения. `sum` никого не координирует.',
            en: 'In all three cases participants do not call each other directly; they report to a hub that coordinates changes. `sum` coordinates nothing.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'event-emitter',
          title: { ru: 'Эмиттер событий с отпиской', en: 'Event emitter with unsubscribe' },
          description: {
            ru: 'Напишите `createEmitter()` с методами: `on(event, cb)` — подписка, возвращает функцию отписки; `off(event, cb)` — отписка; `once(event, cb)` — слушатель срабатывает один раз; `emit(event, payload)` — вызывает слушателей события в порядке подписки. Если слушатель отписывает другого во время `emit`, текущий `emit` всё равно вызывает всех, кто был подписан на момент его начала.',
            en: 'Write `createEmitter()` with: `on(event, cb)` — subscribe, returns an unsubscribe function; `off(event, cb)` — unsubscribe; `once(event, cb)` — the listener fires once; `emit(event, payload)` — calls the event listeners in subscription order. If a listener unsubscribes another during `emit`, the current `emit` still calls everyone subscribed when it started.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function createEmitter() {\n  const listeners = {};\n  return {\n    on(event, cb) {\n      (listeners[event] = listeners[event] || []).push(cb);\n    },\n    off(event, cb) {},\n    once(event, cb) {},\n    emit(event, payload) {\n      (listeners[event] || []).forEach((cb) => cb(payload));\n    },\n  };\n}\n',
          solution:
            'function createEmitter() {\n  const listeners = new Map();\n  const off = (event, cb) => {\n    const set = listeners.get(event);\n    if (set) set.delete(cb);\n  };\n  const on = (event, cb) => {\n    if (!listeners.has(event)) listeners.set(event, new Set());\n    listeners.get(event).add(cb);\n    return () => off(event, cb);\n  };\n  return {\n    on,\n    off,\n    once(event, cb) {\n      const wrapper = (payload) => {\n        off(event, wrapper);\n        cb(payload);\n      };\n      return on(event, wrapper);\n    },\n    emit(event, payload) {\n      [...(listeners.get(event) || [])].forEach((cb) => cb(payload));\n    },\n  };\n}\n',
          tests: `
test('on and emit in order', () => {
  const e = createEmitter();
  const calls = [];
  e.on('save', (p) => calls.push('a' + p));
  e.on('save', (p) => calls.push('b' + p));
  e.emit('save', 1);
  expect(calls).toEqual(['a1', 'b1']);
});

test('unsubscribe via returned function and off', () => {
  const e = createEmitter();
  const a = fn();
  const b = fn();
  const unsubscribe = e.on('x', a);
  e.on('x', b);
  unsubscribe();
  e.off('x', b);
  e.emit('x');
  expect(a).toHaveBeenCalledTimes(0);
  expect(b).toHaveBeenCalledTimes(0);
});

test('once fires a single time', () => {
  const e = createEmitter();
  const cb = fn();
  e.once('x', cb);
  e.emit('x', 1);
  e.emit('x', 2);
  expect(cb).toHaveBeenCalledTimes(1);
  expect(cb).toHaveBeenCalledWith(1);
});

test('unsubscribing during emit does not skip others', () => {
  const e = createEmitter();
  const second = fn();
  let offSecond;
  e.on('x', () => offSecond());
  offSecond = e.on('x', second);
  e.emit('x');
  expect(second).toHaveBeenCalledTimes(1);
  e.emit('x');
  expect(second).toHaveBeenCalledTimes(1);
});
`,
          hints: [
            { ru: 'Храните `Map<event, Set<cb>>`, а в `emit` обходите копию `[...set]`.', en: 'Keep a `Map<event, Set<cb>>`, and in `emit` iterate over a copy `[...set]`.' },
            { ru: '`once` можно сделать обёрткой, которая отписывает себя перед вызовом.', en: '`once` can be a wrapper that unsubscribes itself before calling.' },
          ],
        },
      ],
    },
    {
      id: 'strategy-template-method',
      title: { ru: 'Стратегия и шаблонный метод', en: 'Strategy and Template Method' },
      summary: {
        ru: 'Взаимозаменяемые алгоритмы как функции и фиксированный скелет с переопределяемыми шагами.',
        en: 'Interchangeable algorithms as functions and a fixed skeleton with overridable steps.',
      },
      sources: [
        { title: 'Refactoring.Guru — Strategy', url: 'https://refactoring.guru/design-patterns/strategy' },
        { title: 'Refactoring.Guru — Template Method', url: 'https://refactoring.guru/design-patterns/template-method' },
        { title: 'MDN — Array.prototype.sort()', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort' },
      ],
      quiz: [
        {
          id: 'js-strategy',
          kind: 'single',
          prompt: { ru: 'Какая форма стратегии наиболее идиоматична для JavaScript?', en: 'Which form of Strategy is most idiomatic in JavaScript?' },
          options: [
            { id: 'a', text: { ru: 'Функция, переданная параметром, или словарь функций', en: 'A function passed as a parameter, or a map of functions' } },
            { id: 'b', text: { ru: 'Абстрактный класс и иерархия наследников', en: 'An abstract class and a hierarchy of subclasses' } },
            { id: 'c', text: { ru: 'Глобальная переменная с именем алгоритма и `switch`', en: 'A global variable with the algorithm name and a `switch`' } },
            { id: 'd', text: { ru: 'Отдельный модуль на каждый вызов', en: 'A separate module per call' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Функции первого класса делают стратегию простым значением: `sort(compareFn)`. Классы допустимы, но избыточны; `switch` по имени — то, от чего стратегия избавляет.',
            en: 'First-class functions make a strategy a plain value: `sort(compareFn)`. Classes are allowed but redundant; a `switch` on a name is what Strategy removes.',
          },
          difficulty: 1,
        },
        {
          id: 'sort-strategy',
          kind: 'multiple',
          prompt: { ru: 'Что из перечисленного — примеры стратегии?', en: 'Which of these are examples of Strategy?' },
          options: [
            { id: 'a', text: '`items.sort((a, b) => a.price - b.price)`' },
            { id: 'b', text: { ru: '`retryDelay: (attempt) => 2 ** attempt * 100` в настройках запроса', en: '`retryDelay: (attempt) => 2 ** attempt * 100` in request options' } },
            { id: 'c', text: { ru: 'Проп `renderItem` у списка', en: 'A list\'s `renderItem` prop' } },
            { id: 'd', text: '`const PI = 3.14`' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Во всех трёх случаях фиксированный алгоритм получает изменяемую часть поведения функцией. Константа — данные, а не поведение.',
            en: 'In all three a fixed algorithm receives a varying piece of behaviour as a function. A constant is data, not behaviour.',
          },
          difficulty: 1,
        },
        {
          id: 'hook-meaning',
          kind: 'single',
          prompt: { ru: 'Что такое «хук» в шаблонном методе?', en: 'What is a "hook" in Template Method?' },
          options: [
            { id: 'a', text: { ru: 'Необязательный шаг с пустой или стандартной реализацией, который подкласс может переопределить', en: 'An optional step with an empty or default implementation that a subclass may override' } },
            { id: 'b', text: { ru: 'React-хук `useState`', en: 'The React `useState` hook' } },
            { id: 'c', text: { ru: 'Обязательный абстрактный шаг', en: 'A required abstract step' } },
            { id: 'd', text: { ru: 'Сам метод-шаблон', en: 'The template method itself' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В GoF хук — точка расширения со значением по умолчанию. Обязательный шаг — абстрактный; к хукам React термин отношения не имеет.',
            en: 'In GoF a hook is an extension point with a default. A required step is abstract; the term is unrelated to React hooks.',
          },
          difficulty: 2,
        },
        {
          id: 'binding',
          kind: 'single',
          prompt: { ru: 'Чем принципиально отличаются стратегия и шаблонный метод в классической форме?', en: 'What fundamentally distinguishes Strategy and Template Method in their classic form?' },
          options: [
            { id: 'a', text: { ru: 'Стратегия меняет алгоритм целиком через композицию и во время работы; шаблонный метод меняет шаги через наследование и фиксирован подклассом', en: 'Strategy swaps the whole algorithm via composition at runtime; Template Method varies steps via inheritance, fixed per subclass' } },
            { id: 'b', text: { ru: 'Шаблонный метод нельзя реализовать в JavaScript', en: 'Template Method cannot be implemented in JavaScript' } },
            { id: 'c', text: { ru: 'Стратегия всегда медленнее', en: 'Strategy is always slower' } },
            { id: 'd', text: { ru: 'Ничем', en: 'Nothing' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Это граница «композиция против наследования». В JS шаблонный метод часто пишут функцией высшего порядка, принимающей шаги, — так он становится ближе к стратегии.',
            en: 'This is the composition-versus-inheritance line. In JS Template Method is often written as a higher-order function taking steps, which moves it closer to Strategy.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'strategy-map',
          title: { ru: 'Сортировка через словарь стратегий', en: 'Sorting with a strategy map' },
          description: {
            ru: 'Напишите `sortProducts(products, strategyName)` со стратегиями: `"priceAsc"`, `"priceDesc"`, `"name"` (по `localeCompare`) и `"rating"` (по убыванию `rating`, при равенстве — по возрастанию цены). Входной массив не меняется. Неизвестная стратегия бросает `Error`. Без `switch` и цепочек `if` по имени.',
            en: 'Write `sortProducts(products, strategyName)` with strategies: `"priceAsc"`, `"priceDesc"`, `"name"` (by `localeCompare`) and `"rating"` (descending `rating`, ties by ascending price). The input array is not mutated. An unknown strategy throws an `Error`. No `switch` and no `if` chains on the name.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function sortProducts(products, strategyName) {\n  return products.sort((a, b) => a.price - b.price);\n}\n',
          solution:
            'const comparators = {\n  priceAsc: (a, b) => a.price - b.price,\n  priceDesc: (a, b) => b.price - a.price,\n  name: (a, b) => a.name.localeCompare(b.name),\n  rating: (a, b) => b.rating - a.rating || a.price - b.price,\n};\n\nfunction sortProducts(products, strategyName) {\n  const compare = comparators[strategyName];\n  if (!compare) throw new Error("Unknown sort: " + strategyName);\n  return [...products].sort(compare);\n}\n',
          tests: `
const items = [
  { name: 'Cable', price: 10, rating: 4 },
  { name: 'Adapter', price: 30, rating: 5 },
  { name: 'Battery', price: 20, rating: 4 },
];
const names = (list) => list.map((p) => p.name);

test('each strategy', () => {
  expect(names(sortProducts(items, 'priceAsc'))).toEqual(['Cable', 'Battery', 'Adapter']);
  expect(names(sortProducts(items, 'priceDesc'))).toEqual(['Adapter', 'Battery', 'Cable']);
  expect(names(sortProducts(items, 'name'))).toEqual(['Adapter', 'Battery', 'Cable']);
  expect(names(sortProducts(items, 'rating'))).toEqual(['Adapter', 'Cable', 'Battery']);
});

test('does not mutate the input', () => {
  const copy = [...items];
  sortProducts(items, 'priceDesc');
  expect(items).toEqual(copy);
});

test('unknown strategy throws', () => {
  expect(() => sortProducts(items, 'random')).toThrow();
});

test('no switch', () => {
  expect(source).not.toMatch(/\\bswitch\\b/);
});
`,
          hints: [
            { ru: 'Объект `{ priceAsc: (a, b) => ..., ... }` и копия `[...products]` перед `sort`.', en: 'An object `{ priceAsc: (a, b) => ..., ... }` and a copy `[...products]` before `sort`.' },
          ],
        },
      ],
    },
    {
      id: 'state',
      title: { ru: 'Состояние и конечные автоматы', en: 'State and state machines' },
      summary: {
        ru: 'Объекты-состояния, таблицы переходов, размеченные объединения и statecharts для состояний UI.',
        en: 'State objects, transition tables, discriminated unions and statecharts for UI state.',
      },
      sources: [
        { title: 'Refactoring.Guru — State', url: 'https://refactoring.guru/design-patterns/state' },
        { title: 'XState — Documentation', url: 'https://stately.ai/docs' },
        { title: 'TypeScript Handbook — Discriminated unions', url: 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions' },
      ],
      quiz: [
        {
          id: 'impossible-states',
          kind: 'single',
          prompt: {
            ru: 'Состояние запроса хранится как `{ isLoading, isError, data }`. В чём главная проблема?',
            en: 'Request state is stored as `{ isLoading, isError, data }`. What is the main problem?',
          },
          options: [
            { id: 'a', text: { ru: 'Возможны невозможные комбинации вроде `isLoading && isError`', en: 'Impossible combinations like `isLoading && isError` are representable' } },
            { id: 'b', text: { ru: 'Булевы значения занимают много памяти', en: 'Booleans take a lot of memory' } },
            { id: 'c', text: { ru: 'React не умеет рендерить по булевым флагам', en: 'React cannot render based on booleans' } },
            { id: 'd', text: { ru: 'Проблемы нет', en: 'There is no problem' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Три независимых поля дают восемь комбинаций, из которых осмысленны четыре. Поле `status` с размеченным объединением оставляет только допустимые состояния.',
            en: 'Three independent fields give eight combinations, only four of which make sense. A `status` field in a discriminated union leaves only valid states.',
          },
          difficulty: 1,
        },
        {
          id: 'ignore-event',
          kind: 'single',
          prompt: {
            ru: 'Что вернёт `transition("idle", { type: "RESOLVE" })`?\n\n```js\nconst machine = {\n  idle: { FETCH: "loading" },\n  loading: { RESOLVE: "success", REJECT: "error" },\n};\nconst transition = (s, e) => machine[s]?.[e.type] ?? s;\n```',
            en: 'What does `transition("idle", { type: "RESOLVE" })` return?\n\n```js\nconst machine = {\n  idle: { FETCH: "loading" },\n  loading: { RESOLVE: "success", REJECT: "error" },\n};\nconst transition = (s, e) => machine[s]?.[e.type] ?? s;\n```',
          },
          options: [
            { id: 'a', text: '`"idle"`' },
            { id: 'b', text: '`"success"`' },
            { id: 'c', text: '`undefined`' },
            { id: 'd', text: { ru: 'Ошибку', en: 'An error' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В состоянии `idle` перехода по `RESOLVE` нет, и `??` возвращает текущее состояние. Автомат игнорирует недопустимые события — например, запоздавший ответ.',
            en: 'There is no `RESOLVE` transition from `idle`, so `??` returns the current state. The machine ignores invalid events — such as a late response.',
          },
          difficulty: 1,
        },
        {
          id: 'state-vs-strategy',
          kind: 'single',
          prompt: { ru: 'Чем паттерн Состояние отличается от стратегии?', en: 'How does the State pattern differ from Strategy?' },
          options: [
            { id: 'a', text: { ru: 'Состояния знают друг о друге и сами переключают контекст; стратегии независимы и выбираются снаружи', en: 'States know about each other and switch the context themselves; strategies are independent and chosen from outside' } },
            { id: 'b', text: { ru: 'Состояние не может хранить данные', en: 'A State cannot hold data' } },
            { id: 'c', text: { ru: 'Стратегия всегда реализуется классами', en: 'Strategy is always implemented with classes' } },
            { id: 'd', text: { ru: 'Это одно и то же', en: 'They are the same' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Структура похожа: контекст делегирует объекту. Но объект-состояние инициирует переходы, а стратегию подставляет клиент, и она не знает о других стратегиях.',
            en: 'The structure is similar: a context delegates to an object. But a state object initiates transitions, while a strategy is plugged in by the client and knows nothing of other strategies.',
          },
          difficulty: 2,
        },
        {
          id: 'statecharts',
          kind: 'multiple',
          prompt: { ru: 'Что statecharts (например, в XState) добавляют к обычным конечным автоматам?', en: 'What do statecharts (e.g. in XState) add to plain finite state machines?' },
          options: [
            { id: 'a', text: { ru: 'Вложенные (иерархические) состояния', en: 'Nested (hierarchical) states' } },
            { id: 'b', text: { ru: 'Параллельные области', en: 'Parallel regions' } },
            { id: 'c', text: { ru: 'Отложенные переходы и визуализацию', en: 'Delayed transitions and visualisation' } },
            { id: 'd', text: { ru: 'Отказ от явных переходов', en: 'Getting rid of explicit transitions' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Statecharts Харела расширяют автомат иерархией и параллельностью, XState добавляет задержки и визуализатор. Переходы остаются явными — в этом вся ценность.',
            en: 'Harel statecharts extend machines with hierarchy and parallelism; XState adds delays and a visualiser. Transitions stay explicit — that is the whole point.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'fetch-machine',
          title: { ru: 'Автомат загрузки данных', en: 'Fetch state machine' },
          description: {
            ru: 'Состояние — объект `{ status, data, error }`, где `status` ∈ `idle | loading | success | error`. Напишите чистую `transition(state, event)`: `FETCH` из `idle`, `success`, `error` → `{ status: "loading", data: state.data, error: null }`; `RESOLVE` из `loading` → `{ status: "success", data: event.data, error: null }`; `REJECT` из `loading` → `{ status: "error", data: state.data, error: event.error }`; `CANCEL` из `loading` → `{ status: "idle", data: state.data, error: null }`. Любое другое событие возвращает **тот же объект** `state`. Входной объект не меняется.',
            en: 'State is `{ status, data, error }`, with `status` ∈ `idle | loading | success | error`. Write a pure `transition(state, event)`: `FETCH` from `idle`, `success`, `error` → `{ status: "loading", data: state.data, error: null }`; `RESOLVE` from `loading` → `{ status: "success", data: event.data, error: null }`; `REJECT` from `loading` → `{ status: "error", data: state.data, error: event.error }`; `CANCEL` from `loading` → `{ status: "idle", data: state.data, error: null }`. Any other event returns **the same** `state` object. The input is not mutated.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function transition(state, event) {\n  if (event.type === "FETCH") state.status = "loading";\n  if (event.type === "RESOLVE") state.status = "success";\n  return state;\n}\n',
          solution:
            'const machine = {\n  idle: { FETCH: (s) => ({ status: "loading", data: s.data, error: null }) },\n  loading: {\n    RESOLVE: (s, e) => ({ status: "success", data: e.data, error: null }),\n    REJECT: (s, e) => ({ status: "error", data: s.data, error: e.error }),\n    CANCEL: (s) => ({ status: "idle", data: s.data, error: null }),\n  },\n  success: { FETCH: (s) => ({ status: "loading", data: s.data, error: null }) },\n  error: { FETCH: (s) => ({ status: "loading", data: s.data, error: null }) },\n};\n\nfunction transition(state, event) {\n  const next = machine[state.status] && machine[state.status][event.type];\n  return next ? next(state, event) : state;\n}\n',
          tests: `
const idle = { status: 'idle', data: null, error: null };

test('happy path', () => {
  const loading = transition(idle, { type: 'FETCH' });
  expect(loading).toEqual({ status: 'loading', data: null, error: null });
  const done = transition(loading, { type: 'RESOLVE', data: [1] });
  expect(done).toEqual({ status: 'success', data: [1], error: null });
  expect(transition(done, { type: 'FETCH' })).toEqual({ status: 'loading', data: [1], error: null });
});

test('error and cancel', () => {
  const loading = { status: 'loading', data: [0], error: null };
  expect(transition(loading, { type: 'REJECT', error: 'boom' })).toEqual({ status: 'error', data: [0], error: 'boom' });
  expect(transition(loading, { type: 'CANCEL' })).toEqual({ status: 'idle', data: [0], error: null });
});

test('invalid events return the same object', () => {
  expect(transition(idle, { type: 'RESOLVE', data: 1 })).toBe(idle);
  const loading = { status: 'loading', data: null, error: null };
  expect(transition(loading, { type: 'FETCH' })).toBe(loading);
});

test('does not mutate', () => {
  const state = { status: 'idle', data: null, error: null };
  transition(state, { type: 'FETCH' });
  expect(state.status).toBe('idle');
});
`,
          hints: [
            { ru: 'Таблица `machine[status][eventType]` с функциями, строящими новое состояние.', en: 'A `machine[status][eventType]` table with functions that build the new state.' },
          ],
        },
      ],
    },
    {
      id: 'command-memento',
      title: { ru: 'Команда и снимок', en: 'Command and Memento' },
      summary: {
        ru: 'Запрос как объект, undo/redo, действия Redux как команды и снимки состояния без раскрытия внутренностей.',
        en: 'Requests as objects, undo/redo, Redux actions as commands, and state snapshots without exposing internals.',
      },
      sources: [
        { title: 'Refactoring.Guru — Command', url: 'https://refactoring.guru/design-patterns/command' },
        { title: 'Refactoring.Guru — Memento', url: 'https://refactoring.guru/design-patterns/memento' },
        { title: 'Redux — Implementing Undo History', url: 'https://redux.js.org/usage/implementing-undo-history' },
      ],
      quiz: [
        {
          id: 'command-benefits',
          kind: 'multiple',
          prompt: { ru: 'Что становится возможным, когда запрос представлен объектом-командой?', en: 'What becomes possible when a request is represented as a command object?' },
          options: [
            { id: 'a', text: { ru: 'Очередь и отложенное выполнение', en: 'Queuing and deferred execution' } },
            { id: 'b', text: { ru: 'Логирование и воспроизведение', en: 'Logging and replay' } },
            { id: 'c', text: { ru: 'Отмена операции', en: 'Undoing the operation' } },
            { id: 'd', text: { ru: 'Автоматическое ускорение операции', en: 'Automatic speed-up of the operation' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Запрос-данные можно хранить, передавать и инвертировать. Быстрее сама операция от этого не становится.',
            en: 'A request as data can be stored, transmitted and inverted. The operation itself does not get faster.',
          },
          difficulty: 1,
        },
        {
          id: 'redo-cleared',
          kind: 'single',
          prompt: { ru: 'Почему выполнение новой команды очищает стек redo?', en: 'Why does executing a new command clear the redo stack?' },
          options: [
            { id: 'a', text: { ru: 'Отменённые команды относились к другой ветке истории и могут быть несовместимы с новым состоянием', en: 'Undone commands belonged to another branch of history and may be incompatible with the new state' } },
            { id: 'b', text: { ru: 'Чтобы освободить память — других причин нет', en: 'To free memory — there is no other reason' } },
            { id: 'c', text: { ru: 'Так требует спецификация JavaScript', en: 'The JavaScript spec requires it' } },
            { id: 'd', text: { ru: 'Он не очищается', en: 'It is not cleared' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'После отмены и нового действия история разветвилась: повтор старой команды применил бы её к состоянию, для которого она не создавалась. Линейная история это запрещает.',
            en: 'After an undo and a new action history has branched: redoing the old command would apply it to a state it was not made for. Linear history forbids that.',
          },
          difficulty: 2,
        },
        {
          id: 'caretaker',
          kind: 'single',
          prompt: { ru: 'Какова роль опекуна (caretaker) в паттерне Снимок?', en: 'What is the caretaker\'s role in Memento?' },
          options: [
            { id: 'a', text: { ru: 'Хранит снимки и решает, когда восстановить, но не заглядывает внутрь', en: 'It stores snapshots and decides when to restore, but never looks inside' } },
            { id: 'b', text: { ru: 'Создаёт снимок, читая приватные поля создателя', en: 'It creates the snapshot by reading the originator\'s private fields' } },
            { id: 'c', text: { ru: 'Сериализует снимки в JSON', en: 'It serialises snapshots to JSON' } },
            { id: 'd', text: { ru: 'Выполняет команды', en: 'It executes commands' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Снимок создаёт сам создатель, поэтому инкапсуляция не нарушается; опекун работает со снимками как с непрозрачными значениями.',
            en: 'The originator itself creates the snapshot, so encapsulation holds; the caretaker treats snapshots as opaque values.',
          },
          difficulty: 1,
        },
        {
          id: 'immutable-snapshots',
          kind: 'single',
          prompt: { ru: 'Почему при иммутабельном состоянии Redux отмена через снимки дешёвая?', en: 'Why is snapshot-based undo cheap with immutable Redux state?' },
          options: [
            { id: 'a', text: { ru: 'Каждое состояние уже снимок, а неизменённые ветки разделяются между состояниями', en: 'Each state already is a snapshot, and unchanged branches are shared between states' } },
            { id: 'b', text: { ru: 'Redux сжимает состояние', en: 'Redux compresses state' } },
            { id: 'c', text: { ru: 'Снимки хранятся на сервере', en: 'Snapshots are stored on the server' } },
            { id: 'd', text: { ru: 'Она не дешёвая: каждый снимок — полная глубокая копия', en: 'It is not cheap: every snapshot is a full deep copy' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Иммутабельное обновление копирует только изменённый путь, остальное — общие ссылки (structural sharing). Глубоко копировать ничего не нужно.',
            en: 'An immutable update copies only the changed path; the rest are shared references (structural sharing). Nothing needs a deep copy.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'undo-redo',
          title: { ru: 'История с undo и redo', en: 'History with undo and redo' },
          description: {
            ru: 'Команда — объект `{ execute(value), undo(value) }`, обе функции чистые и возвращают новое значение. Напишите `createHistory(initial)` с методами `execute(command)`, `undo()`, `redo()`, `value()`, `canUndo()`, `canRedo()`. Новая команда очищает стек redo. `undo`/`redo` при пустом стеке ничего не делают.',
            en: 'A command is `{ execute(value), undo(value) }`; both are pure and return a new value. Write `createHistory(initial)` with `execute(command)`, `undo()`, `redo()`, `value()`, `canUndo()`, `canRedo()`. A new command clears the redo stack. `undo`/`redo` on an empty stack do nothing.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function createHistory(initial) {\n  let value = initial;\n  return {\n    execute(command) {\n      value = command.execute(value);\n    },\n    undo() {},\n    redo() {},\n    value: () => value,\n    canUndo: () => false,\n    canRedo: () => false,\n  };\n}\n',
          solution:
            'function createHistory(initial) {\n  let value = initial;\n  const done = [];\n  let undone = [];\n  return {\n    execute(command) {\n      value = command.execute(value);\n      done.push(command);\n      undone = [];\n    },\n    undo() {\n      const command = done.pop();\n      if (!command) return;\n      value = command.undo(value);\n      undone.push(command);\n    },\n    redo() {\n      const command = undone.pop();\n      if (!command) return;\n      value = command.execute(value);\n      done.push(command);\n    },\n    value: () => value,\n    canUndo: () => done.length > 0,\n    canRedo: () => undone.length > 0,\n  };\n}\n',
          tests: `
const add = (n) => ({ execute: (v) => v + n, undo: (v) => v - n });
const double = { execute: (v) => v * 2, undo: (v) => v / 2 };

test('execute, undo, redo', () => {
  const h = createHistory(1);
  h.execute(add(4));
  h.execute(double);
  expect(h.value()).toBe(10);
  h.undo();
  expect(h.value()).toBe(5);
  h.undo();
  expect(h.value()).toBe(1);
  h.redo();
  expect(h.value()).toBe(5);
});

test('a new command clears redo', () => {
  const h = createHistory(0);
  h.execute(add(1));
  h.undo();
  expect(h.canRedo()).toBe(true);
  h.execute(add(10));
  expect(h.canRedo()).toBe(false);
  h.redo();
  expect(h.value()).toBe(10);
});

test('empty stacks are safe', () => {
  const h = createHistory(3);
  h.undo();
  h.redo();
  expect(h.value()).toBe(3);
  expect(h.canUndo()).toBe(false);
});
`,
          hints: [
            { ru: 'Два стека: `done` и `undone`. `undo` переносит команду из первого во второй, `redo` — обратно.', en: 'Two stacks: `done` and `undone`. `undo` moves a command from the first to the second, `redo` back.' },
          ],
        },
        {
          id: 'memento-editor',
          title: { ru: 'Редактор со снимками', en: 'Editor with snapshots' },
          description: {
            ru: 'Напишите `createEditor()` с методами `type(text)` (дописывает текст в конец), `getText()`, `save()` — возвращает снимок, и `restore(snapshot)`. Снимок — замороженный объект; его изменение невозможно, а последующие правки редактора на него не влияют. Наружу не выставлять поле с текстом: у редактора только эти четыре метода.',
            en: 'Write `createEditor()` with `type(text)` (appends text), `getText()`, `save()` — returns a snapshot, and `restore(snapshot)`. A snapshot is a frozen object; it cannot be changed, and later edits do not affect it. Do not expose a text field: the editor has only these four methods.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function createEditor() {\n  const editor = {\n    text: "",\n    type(chunk) {\n      editor.text += chunk;\n    },\n    getText: () => editor.text,\n    save: () => editor,\n    restore(snapshot) {},\n  };\n  return editor;\n}\n',
          solution:
            'function createEditor() {\n  let text = "";\n  return {\n    type(chunk) {\n      text += chunk;\n    },\n    getText: () => text,\n    save: () => Object.freeze({ text }),\n    restore(snapshot) {\n      text = snapshot.text;\n    },\n  };\n}\n',
          tests: `
test('save and restore', () => {
  const editor = createEditor();
  editor.type('Hello');
  const snap = editor.save();
  editor.type(', world');
  expect(editor.getText()).toBe('Hello, world');
  editor.restore(snap);
  expect(editor.getText()).toBe('Hello');
});

test('snapshots are frozen and independent', () => {
  const editor = createEditor();
  editor.type('a');
  const snap = editor.save();
  editor.type('b');
  expect(Object.isFrozen(snap)).toBe(true);
  editor.restore(snap);
  expect(editor.getText()).toBe('a');
});

test('only methods are exposed', () => {
  const editor = createEditor();
  expect(Object.keys(editor).sort()).toEqual(['getText', 'restore', 'save', 'type']);
});
`,
          hints: [
            { ru: 'Храните текст в переменной замыкания, а снимок делайте через `Object.freeze({ text })`.', en: 'Keep the text in a closure variable and make the snapshot with `Object.freeze({ text })`.' },
          ],
        },
      ],
    },
    {
      id: 'chain-of-responsibility',
      title: { ru: 'Цепочка обязанностей', en: 'Chain of Responsibility' },
      summary: {
        ru: 'Обработчики передают запрос по цепочке: всплытие событий DOM, middleware, конвейеры валидации.',
        en: 'Handlers pass a request along a chain: DOM event bubbling, middleware, validation pipelines.',
      },
      sources: [
        { title: 'Refactoring.Guru — Chain of Responsibility', url: 'https://refactoring.guru/design-patterns/chain-of-responsibility' },
        { title: 'MDN — Event bubbling', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Event_bubbling' },
      ],
      quiz: [
        {
          id: 'handler-options',
          kind: 'multiple',
          prompt: { ru: 'Что может сделать обработчик с запросом в цепочке в стиле `(input, next)`?', en: 'What can a handler do with a request in a `(input, next)`-style chain?' },
          options: [
            { id: 'a', text: { ru: 'Остановить цепочку, не вызвав `next`', en: 'Stop the chain by not calling `next`' } },
            { id: 'b', text: { ru: 'Передать дальше, вызвав `next`', en: 'Pass it on by calling `next`' } },
            { id: 'c', text: { ru: 'Сделать работу до и после `next()`', en: 'Do work before and after `next()`' } },
            { id: 'd', text: { ru: 'Вызвать обработчик, стоящий раньше него', en: 'Call a handler that comes before it' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Обработчик знает только о следующем звене: остановить, продолжить или обернуть. Предыдущих звеньев он не видит, и порядок задаёт тот, кто собирает цепочку.',
            en: 'A handler knows only the next link: stop, continue or wrap. It does not see previous links; the order is set by whoever assembles the chain.',
          },
          difficulty: 1,
        },
        {
          id: 'bubbling',
          kind: 'single',
          prompt: { ru: 'Как остановить передачу клика вверх по цепочке предков в DOM?', en: 'How do you stop a click from being passed up the chain of ancestors in the DOM?' },
          options: [
            { id: 'a', text: '`event.stopPropagation()`' },
            { id: 'b', text: '`event.preventDefault()`' },
            { id: 'c', text: '`return false` из `addEventListener`-обработчика' },
            { id: 'd', text: '`element.blur()`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`stopPropagation` прерывает всплытие — то есть цепочку. `preventDefault` отменяет действие браузера по умолчанию, но не всплытие; `return false` в `addEventListener` ничего не делает.',
            en: '`stopPropagation` halts bubbling — the chain. `preventDefault` cancels the browser\'s default action, not bubbling; `return false` in an `addEventListener` handler does nothing.',
          },
          difficulty: 1,
        },
        {
          id: 'order-matters',
          kind: 'single',
          prompt: {
            ru: 'Цепочка `[logger, auth, handler]` против `[auth, logger, handler]`. Что меняется?',
            en: '`[logger, auth, handler]` versus `[auth, logger, handler]`. What changes?',
          },
          options: [
            { id: 'a', text: { ru: 'Во втором случае логгер не увидит запросы, отклонённые авторизацией', en: 'In the second case the logger does not see requests rejected by auth' } },
            { id: 'b', text: { ru: 'Ничего: порядок обработчиков не важен', en: 'Nothing: handler order does not matter' } },
            { id: 'c', text: { ru: 'Во втором случае авторизация не выполнится', en: 'In the second case auth does not run' } },
            { id: 'd', text: { ru: 'Первый вариант не скомпилируется', en: 'The first variant does not compile' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Порядок — это поведение: обработчик, остановивший цепочку, скрывает запрос от всех последующих. Поэтому логирование обычно ставят первым.',
            en: 'Order is behaviour: a handler that stops the chain hides the request from everyone after it. That is why logging usually goes first.',
          },
          difficulty: 2,
        },
        {
          id: 'vs-decorator',
          kind: 'single',
          prompt: { ru: 'Чем цепочка обязанностей отличается от декоратора?', en: 'How does Chain of Responsibility differ from Decorator?' },
          options: [
            { id: 'a', text: { ru: 'Обработчик цепочки может не передать запрос дальше; декоратор всегда делегирует обёрнутому объекту', en: 'A chain handler may not pass the request on; a decorator always delegates to the wrapped object' } },
            { id: 'b', text: { ru: 'Декоратор не может добавлять поведение', en: 'A decorator cannot add behaviour' } },
            { id: 'c', text: { ru: 'В цепочке всегда ровно два обработчика', en: 'A chain always has exactly two handlers' } },
            { id: 'd', text: { ru: 'Ничем', en: 'Nothing' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Структурно они похожи, но смысл декоратора — добавить поведение и делегировать, а смысл цепочки — найти обработчик, который может остановить передачу.',
            en: 'Structurally they are similar, but a decorator adds behaviour and delegates, while a chain finds a handler that may stop the propagation.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'validation-chain',
          title: { ru: 'Цепочка валидации', en: 'Validation chain' },
          description: {
            ru: 'Напишите `createChain(...handlers)`, возвращающую функцию `run(input)`. Каждый обработчик вызывается как `handler(input, next)`; он может вернуть результат (цепочка останавливается, `run` возвращает его) или вернуть `next()`. Если все вызвали `next`, `run` возвращает `null`. Затем соберите `validateEmail = createChain(required, format, blocked)`: пустой `form.email` → `"required"`, нет `@` → `"format"`, домен `@spam.io` → `"blocked"`.',
            en: 'Write `createChain(...handlers)` returning `run(input)`. Each handler is called as `handler(input, next)`; it may return a result (the chain stops and `run` returns it) or return `next()`. If all called `next`, `run` returns `null`. Then assemble `validateEmail = createChain(required, format, blocked)`: empty `form.email` → `"required"`, no `@` → `"format"`, domain `@spam.io` → `"blocked"`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function createChain(...handlers) {\n  return function run(input) {\n    return null;\n  };\n}\n\nconst validateEmail = createChain();\n',
          solution:
            'function createChain(...handlers) {\n  return function run(input) {\n    const step = (i) => (i < handlers.length ? handlers[i](input, () => step(i + 1)) : null);\n    return step(0);\n  };\n}\n\nconst required = (form, next) => (form.email ? next() : "required");\nconst format = (form, next) => (form.email.includes("@") ? next() : "format");\nconst blocked = (form, next) => (form.email.endsWith("@spam.io") ? "blocked" : next());\n\nconst validateEmail = createChain(required, format, blocked);\n',
          tests: `
test('validateEmail returns the first failure', () => {
  expect(validateEmail({ email: '' })).toBe('required');
  expect(validateEmail({ email: 'ann' })).toBe('format');
  expect(validateEmail({ email: 'a@spam.io' })).toBe('blocked');
  expect(validateEmail({ email: 'a@b.c' })).toBeNull();
});

test('stops at the first handler that does not call next', () => {
  const second = fn(() => 'second');
  const run = createChain(() => 'first', second);
  expect(run({})).toBe('first');
  expect(second).toHaveBeenCalledTimes(0);
});

test('handlers can wrap next', () => {
  const log = [];
  const run = createChain(
    (input, next) => { log.push('before'); const r = next(); log.push('after'); return r; },
    (input) => { log.push('handle ' + input); return 'done'; },
  );
  expect(run('x')).toBe('done');
  expect(log).toEqual(['before', 'handle x', 'after']);
});

test('empty chain returns null', () => {
  expect(createChain()(1)).toBeNull();
});
`,
          hints: [
            { ru: 'Рекурсивная функция `step(i)`, где `next` — это `() => step(i + 1)`.', en: 'A recursive `step(i)` where `next` is `() => step(i + 1)`.' },
          ],
        },
      ],
    },
    {
      id: 'iterator-visitor',
      title: { ru: 'Итератор и посетитель', en: 'Iterator and Visitor' },
      summary: {
        ru: 'Протокол итерации, генераторы и ленивые последовательности; операции над AST без изменения узлов.',
        en: 'The iteration protocol, generators and lazy sequences; operations over an AST without changing nodes.',
      },
      sources: [
        { title: 'Refactoring.Guru — Iterator', url: 'https://refactoring.guru/design-patterns/iterator' },
        { title: 'Refactoring.Guru — Visitor', url: 'https://refactoring.guru/design-patterns/visitor' },
        { title: 'MDN — Iteration protocols', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols' },
        { title: 'Babel Plugin Handbook — Visitors', url: 'https://github.com/jamiebuilds/babel-handbook/blob/master/translations/en/plugin-handbook.md#visitors' },
      ],
      quiz: [
        {
          id: 'iterable-requirement',
          kind: 'single',
          prompt: { ru: 'Что нужно объекту, чтобы работать в `for…of`?', en: 'What does an object need to work in `for…of`?' },
          options: [
            { id: 'a', text: { ru: 'Метод `[Symbol.iterator]()`, возвращающий объект с `next()` → `{ value, done }`', en: 'A `[Symbol.iterator]()` method returning an object with `next()` → `{ value, done }`' } },
            { id: 'b', text: { ru: 'Свойство `length`', en: 'A `length` property' } },
            { id: 'c', text: { ru: 'Наследование от `Array`', en: 'Inheriting from `Array`' } },
            { id: 'd', text: { ru: 'Метод `forEach`', en: 'A `forEach` method' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`for…of` использует протокол итерации. `length` и `forEach` есть у массивоподобных объектов, но `for…of` без `Symbol.iterator` на них падает с `TypeError`.',
            en: '`for…of` uses the iteration protocol. Array-likes have `length` and maybe `forEach`, but `for…of` without `Symbol.iterator` throws a `TypeError` on them.',
          },
          difficulty: 1,
        },
        {
          id: 'lazy-take',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nfunction* naturals() { let n = 1; while (true) yield n++; }\nconst it = naturals();\nit.next();\nconsole.log(it.next().value, it.next().value);\n```',
            en: 'What does the code print?\n\n```js\nfunction* naturals() { let n = 1; while (true) yield n++; }\nconst it = naturals();\nit.next();\nconsole.log(it.next().value, it.next().value);\n```',
          },
          options: [
            { id: 'a', text: '`2 3`' },
            { id: 'b', text: '`1 2`' },
            { id: 'c', text: { ru: 'Зависнет: бесконечный цикл', en: 'It hangs: an infinite loop' } },
            { id: 'd', text: '`undefined undefined`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Генератор ленив: каждый `next()` выполняет тело до следующего `yield`. Первый вызов отдал 1, следующие — 2 и 3. Бесконечный цикл не зависает, потому что выполнение приостанавливается.',
            en: 'A generator is lazy: each `next()` runs the body to the next `yield`. The first call gave 1, the next ones 2 and 3. The infinite loop does not hang because execution pauses.',
          },
          difficulty: 1,
        },
        {
          id: 'visitor-tradeoff',
          kind: 'single',
          prompt: { ru: 'Что дорого добавлять, когда используется посетитель?', en: 'What is expensive to add when using Visitor?' },
          options: [
            { id: 'a', text: { ru: 'Новый тип узла: его придётся поддержать в каждом посетителе', en: 'A new node type: every visitor has to support it' } },
            { id: 'b', text: { ru: 'Новую операцию: придётся менять все классы узлов', en: 'A new operation: every node class has to change' } },
            { id: 'c', text: { ru: 'Новый экземпляр узла', en: 'A new node instance' } },
            { id: 'd', text: { ru: 'Ничего', en: 'Nothing' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Посетитель делает дешёвыми новые операции (новый объект-посетитель), но каждый новый тип узла требует обработчика во всех посетителях. Это зеркало компромисса абстрактной фабрики.',
            en: 'Visitor makes new operations cheap (a new visitor object), but each new node type needs a handler in every visitor. It mirrors the Abstract Factory trade-off.',
          },
          difficulty: 2,
        },
        {
          id: 'visitor-tooling',
          kind: 'multiple',
          prompt: { ru: 'Где во фронтенд-инструментах применяется посетитель?', en: 'Where does frontend tooling use Visitor?' },
          options: [
            { id: 'a', text: { ru: 'Плагины Babel: `{ CallExpression(path) {} }`', en: 'Babel plugins: `{ CallExpression(path) {} }`' } },
            { id: 'b', text: { ru: 'Правила ESLint', en: 'ESLint rules' } },
            { id: 'c', text: { ru: 'Плагины PostCSS', en: 'PostCSS plugins' } },
            { id: 'd', text: { ru: 'HTTP-кэш браузера', en: 'The browser HTTP cache' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Все три обходят дерево (JS AST или CSS AST) и вызывают обработчики по типу узла. HTTP-кэш с деревьями и посетителями не связан.',
            en: 'All three traverse a tree (JS AST or CSS AST) and call handlers by node type. The HTTP cache has nothing to do with trees and visitors.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'tree-iterator',
          title: { ru: 'Генераторы обхода и take', en: 'Traversal generators and take' },
          description: {
            ru: 'Напишите генератор `walk(node)`, который обходит дерево `{ name, children? }` в глубину (сначала узел, потом дети по порядку) и отдаёт имена, и генератор `take(iterable, n)`, отдающий не больше `n` первых значений любого итерируемого объекта и не запрашивающий у него лишних значений (подходит для бесконечных генераторов).',
            en: 'Write a generator `walk(node)` that traverses a `{ name, children? }` tree depth-first (node first, then children in order) yielding names, and a generator `take(iterable, n)` yielding at most the first `n` values of any iterable without pulling extra values from it (works with infinite generators).',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function walk(node) {\n  return [node.name];\n}\n\nfunction take(iterable, n) {\n  // must not read the whole iterable: it may be infinite\n  return [];\n}\n',
          solution:
            'function* walk(node) {\n  yield node.name;\n  for (const child of node.children || []) yield* walk(child);\n}\n\nfunction* take(iterable, n) {\n  if (n <= 0) return;\n  for (const value of iterable) {\n    yield value;\n    n -= 1;\n    if (n === 0) return;\n  }\n}\n',
          tests: `
const tree = { name: 'root', children: [{ name: 'a', children: [{ name: 'a1' }, { name: 'a2' }] }, { name: 'b' }] };

test('walk is depth-first', () => {
  expect([...walk(tree)]).toEqual(['root', 'a', 'a1', 'a2', 'b']);
});

test('walk is lazy', () => {
  const it = walk(tree);
  expect(it.next()).toEqual({ value: 'root', done: false });
});

test('take works on infinite generators', () => {
  function* naturals() { let n = 1; while (true) yield n++; }
  expect([...take(naturals(), 3)]).toEqual([1, 2, 3]);
  expect([...take(naturals(), 0)]).toEqual([]);
});

test('take does not pull extra values', () => {
  let pulled = 0;
  function* counting() { while (true) { pulled++; yield pulled; } }
  [...take(counting(), 2)];
  expect(pulled).toBe(2);
});

test('take composes with walk', () => {
  expect([...take(walk(tree), 2)]).toEqual(['root', 'a']);
});
`,
          hints: [
            { ru: 'Используйте `function*` и `yield*` для рекурсии.', en: 'Use `function*` and `yield*` for recursion.' },
            { ru: 'В `take` выходите из цикла сразу после `n`-го значения — до следующего запроса.', en: 'In `take` leave the loop right after the `n`-th value — before the next pull.' },
          ],
        },
        {
          id: 'ast-visitor',
          title: { ru: 'Посетитель для выражений', en: 'Expression visitor' },
          description: {
            ru: 'Узлы: `{ type: "num", value }`, `{ type: "add", left, right }`, `{ type: "mul", left, right }`, `{ type: "neg", arg }`. Напишите `visit(node, visitor)`, который вызывает `visitor[node.type](node, recurse)`, где `recurse(child)` посещает дочерний узел тем же посетителем; неизвестный тип бросает `Error`. Затем посетители `evaluator` (вычисляет число) и `printer` (строка: `num` → `"3"`, `add` → `"(a + b)"`, `mul` → `"a * b"`, `neg` → `"-a"`), и функции `evaluate(node)` и `print(node)`.',
            en: 'Nodes: `{ type: "num", value }`, `{ type: "add", left, right }`, `{ type: "mul", left, right }`, `{ type: "neg", arg }`. Write `visit(node, visitor)` calling `visitor[node.type](node, recurse)`, where `recurse(child)` visits a child with the same visitor; an unknown type throws an `Error`. Then the visitors `evaluator` (computes a number) and `printer` (a string: `num` → `"3"`, `add` → `"(a + b)"`, `mul` → `"a * b"`, `neg` → `"-a"`), and functions `evaluate(node)` and `print(node)`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function visit(node, visitor) {\n  return visitor[node.type](node);\n}\n\nconst evaluator = {};\nconst printer = {};\n\nfunction evaluate(node) {\n  return 0;\n}\n\nfunction print(node) {\n  return "";\n}\n',
          solution:
            'function visit(node, visitor) {\n  const handler = visitor[node.type];\n  if (!handler) throw new Error("Unknown node type: " + node.type);\n  return handler(node, (child) => visit(child, visitor));\n}\n\nconst evaluator = {\n  num: (n) => n.value,\n  add: (n, rec) => rec(n.left) + rec(n.right),\n  mul: (n, rec) => rec(n.left) * rec(n.right),\n  neg: (n, rec) => -rec(n.arg),\n};\n\nconst printer = {\n  num: (n) => String(n.value),\n  add: (n, rec) => "(" + rec(n.left) + " + " + rec(n.right) + ")",\n  mul: (n, rec) => rec(n.left) + " * " + rec(n.right),\n  neg: (n, rec) => "-" + rec(n.arg),\n};\n\nfunction evaluate(node) {\n  return visit(node, evaluator);\n}\n\nfunction print(node) {\n  return visit(node, printer);\n}\n',
          tests: `
const num = (value) => ({ type: 'num', value });
const expr = { type: 'mul', left: { type: 'add', left: num(1), right: num(2) }, right: { type: 'neg', arg: num(4) } };

test('evaluates', () => {
  expect(evaluate(num(7))).toBe(7);
  expect(evaluate(expr)).toBe(-12);
});

test('prints', () => {
  expect(print(expr)).toBe('(1 + 2) * -4');
});

test('a new operation is just a new visitor', () => {
  const counter = { num: () => 1, add: (n, r) => r(n.left) + r(n.right), mul: (n, r) => r(n.left) + r(n.right), neg: (n, r) => r(n.arg) };
  expect(visit(expr, counter)).toBe(3);
});

test('unknown type throws', () => {
  expect(() => evaluate({ type: 'div', left: num(1), right: num(2) })).toThrow();
});
`,
          hints: [
            { ru: '`recurse` — это `(child) => visit(child, visitor)`.', en: '`recurse` is `(child) => visit(child, visitor)`.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'pick-pattern',
      kind: 'single',
      prompt: {
        ru: 'Редактору нужны отмена/повтор, запись макросов и горячие клавиши, которые запускают те же действия, что и кнопки меню. Какой паттерн в основе?',
        en: 'An editor needs undo/redo, macro recording, and keyboard shortcuts that trigger the same actions as menu buttons. Which pattern underlies this?',
      },
      options: [
        { id: 'a', text: { ru: 'Команда', en: 'Command' } },
        { id: 'b', text: { ru: 'Итератор', en: 'Iterator' } },
        { id: 'c', text: { ru: 'Посетитель', en: 'Visitor' } },
        { id: 'd', text: { ru: 'Шаблонный метод', en: 'Template Method' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Действие как объект можно вызвать из разных отправителей, сохранить в макрос и отменить. Итератор и посетитель — про обход структур, шаблонный метод — про скелет алгоритма.',
        en: 'An action as an object can be triggered by different invokers, stored in a macro and undone. Iterator and Visitor are about traversing structures; Template Method is about an algorithm skeleton.',
      },
      difficulty: 1,
    },
    {
      id: 'redux-patterns',
      kind: 'multiple',
      prompt: { ru: 'Какие поведенческие паттерны можно увидеть в Redux?', en: 'Which behavioral patterns can be seen in Redux?' },
      options: [
        { id: 'a', text: { ru: 'Действия — команды в виде данных', en: 'Actions are commands as data' } },
        { id: 'b', text: { ru: '`store.subscribe` — наблюдатель', en: '`store.subscribe` is Observer' } },
        { id: 'c', text: { ru: 'Middleware — цепочка обязанностей', en: 'Middleware is Chain of Responsibility' } },
        { id: 'd', text: { ru: 'Редьюсер — итератор', en: 'A reducer is an Iterator' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Действия описывают запросы, подписка оповещает слушателей, middleware передают действие по цепочке с возможностью остановки. Редьюсер — чистая функция переходов, ближе к конечному автомату, чем к итератору.',
        en: 'Actions describe requests, subscription notifies listeners, and middleware pass the action along a chain that can be stopped. A reducer is a pure transition function, closer to a state machine than to an iterator.',
      },
      difficulty: 2,
    },
    {
      id: 'same-shape',
      kind: 'single',
      prompt: {
        ru: 'У стратегии, состояния и моста почти одинаковая форма: объект хранит другой объект и делегирует ему. Что их различает?',
        en: 'Strategy, State and Bridge share almost the same shape: an object holds another and delegates. What tells them apart?',
      },
      options: [
        { id: 'a', text: { ru: 'Намерение: подмена алгоритма, смена поведения при переходах, независимость двух измерений', en: 'Intent: swapping an algorithm, changing behaviour on transitions, keeping two dimensions independent' } },
        { id: 'b', text: { ru: 'Число классов', en: 'The number of classes' } },
        { id: 'c', text: { ru: 'Использование TypeScript', en: 'Use of TypeScript' } },
        { id: 'd', text: { ru: 'Ничего, это синонимы', en: 'Nothing, they are synonyms' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Паттерны различаются задачей, а не синтаксисом. Поэтому на собеседовании важнее объяснить, какую проблему решает конструкция, чем нарисовать диаграмму.',
        en: 'Patterns differ by the problem they solve, not by syntax. That is why in an interview explaining the problem matters more than drawing the diagram.',
      },
      difficulty: 2,
    },
    {
      id: 'undo-choice',
      kind: 'single',
      prompt: {
        ru: 'Состояние приложения иммутабельное и небольшое, а операции сложно инвертировать точно. Какой способ отмены выбрать?',
        en: 'App state is immutable and small, and operations are hard to invert exactly. Which undo approach should you choose?',
      },
      options: [
        { id: 'a', text: { ru: 'Снимки (Memento): хранить предыдущие состояния', en: 'Snapshots (Memento): keep previous states' } },
        { id: 'b', text: { ru: 'Обратные команды с ручным `undo`', en: 'Inverse commands with hand-written `undo`' } },
        { id: 'c', text: { ru: 'Перезагрузку страницы', en: 'Reloading the page' } },
        { id: 'd', text: { ru: 'Отмена невозможна', en: 'Undo is impossible' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Иммутабельное состояние уже является снимком, а structural sharing делает хранение дешёвым; не нужно писать точные инверсии. Обратные команды выгодны, когда состояние огромное, а операции легко обратимы.',
        en: 'Immutable state already is a snapshot and structural sharing makes storage cheap; no exact inverses are needed. Inverse commands pay off when state is huge and operations are easily reversible.',
      },
      difficulty: 2,
    },
  ],
};
