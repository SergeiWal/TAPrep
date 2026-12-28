import type { TopicDef } from '../../types';
import { architecture } from './architecture/section';
import { behavioral } from './behavioral/section';
import { creational } from './creational/section';
import { designPrinciples } from './design-principles/section';
import { functional } from './functional/section';
import { reactJsPatterns } from './react-js-patterns/section';
import { solidGrasp } from './solid-grasp/section';
import { structural } from './structural/section';

export const patterns: TopicDef = {
  id: 'patterns',
  title: { ru: 'Паттерны разработки', en: 'Development Patterns' },
  summary: {
    ru: 'SOLID, GRASP, паттерны GoF в ООП и функциональном стиле, функциональное программирование, архитектурные подходы.',
    en: 'SOLID, GRASP, GoF patterns in OOP and functional style, functional programming, architecture approaches.',
  },
  badge: 'Pt',
  hue: 90,
  sections: [solidGrasp, designPrinciples, creational, structural, behavioral, functional, architecture, reactJsPatterns],
  quiz: [
    {
      id: 'redux-anatomy',
      kind: 'multiple',
      prompt: { ru: 'Какие паттерны и принципы из разных разделов темы узнаются в Redux?', en: 'Which patterns and principles from different sections of the topic can be recognised in Redux?' },
      options: [
        { id: 'a', text: { ru: 'Действия — команды в виде данных', en: 'Actions are commands as data' } },
        { id: 'b', text: { ru: 'Редьюсеры — чистые функции, похожие на таблицу переходов автомата', en: 'Reducers are pure functions resembling a state machine transition table' } },
        { id: 'c', text: { ru: 'Middleware — цепочка обязанностей и место для эффектов на краях', en: 'Middleware is Chain of Responsibility and the place for effects at the edges' } },
        { id: 'd', text: { ru: 'Состояние меняется двусторонним связыванием представлений', en: 'State is changed through two-way binding of views' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Redux соединяет команду (действия), функциональное ядро (чистые редьюсеры), цепочку обязанностей (middleware) и наблюдателя (`subscribe`). Двустороннее связывание — противоположность однонаправленного потока Flux.',
        en: 'Redux combines Command (actions), a functional core (pure reducers), Chain of Responsibility (middleware) and Observer (`subscribe`). Two-way binding is the opposite of Flux\'s one-way flow.',
      },
      difficulty: 2,
    },
    {
      id: 'gof-to-js',
      kind: 'multiple',
      prompt: { ru: 'Какие соответствия «паттерн GoF — идиома JavaScript» верны?', en: 'Which "GoF pattern — JavaScript idiom" mappings are correct?' },
      options: [
        { id: 'a', text: { ru: 'Стратегия — передать функцию', en: 'Strategy — pass a function' } },
        { id: 'b', text: { ru: 'Итератор — `Symbol.iterator` и генераторы', en: 'Iterator — `Symbol.iterator` and generators' } },
        { id: 'c', text: { ru: 'Одиночка — значение уровня ES-модуля', en: 'Singleton — an ES module-level value' } },
        { id: 'd', text: { ru: 'Посетитель — встроенный `Proxy`', en: 'Visitor — the built-in `Proxy`' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Функции первого класса, протокол итерации и модули встроили эти паттерны в язык. `Proxy` — это заместитель; посетитель в JS — словарь обработчиков по типу узла.',
        en: 'First-class functions, the iteration protocol and modules built these patterns into the language. `Proxy` is the Proxy pattern; a Visitor in JS is a handler map keyed by node type.',
      },
      difficulty: 1,
    },
    {
      id: 'replace-switch',
      kind: 'single',
      prompt: {
        ru: '`switch (payment.method)` с расчётом комиссии растёт с каждым новым способом оплаты. Какое решение одновременно соответствует OCP, паттерну и функциональной идиоме?',
        en: '`switch (payment.method)` computing a fee grows with every new payment method. Which solution satisfies OCP, a pattern and a functional idiom at once?',
      },
      options: [
        { id: 'a', text: { ru: 'Словарь `method → (amount) => fee` (стратегии) с регистрацией новых способов', en: 'A `method → (amount) => fee` map (strategies) with registration of new methods' } },
        { id: 'b', text: { ru: 'Ещё один `case` и комментарий «не забыть обновить»', en: 'One more `case` and a "remember to update" comment' } },
        { id: 'c', text: { ru: 'Одиночка `FeeCalculator` с `getInstance()`', en: 'A `FeeCalculator` singleton with `getInstance()`' } },
        { id: 'd', text: { ru: 'Глубокая иерархия наследования `Payment → CardPayment → VisaPayment`', en: 'A deep `Payment → CardPayment → VisaPayment` inheritance hierarchy' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Словарь функций — стратегия в JS-форме и полиморфизм из GRASP: новый способ добавляется новым кодом, `calculateFee` не меняется. Глубокая иерархия решает задачу ценой жёсткой таксономии; одиночка к вариативности не относится.',
        en: 'A map of functions is Strategy in JS form and GRASP Polymorphism: a new method is added as new code and `calculateFee` does not change. A deep hierarchy solves it at the cost of a rigid taxonomy; Singleton has nothing to do with variation.',
      },
      difficulty: 2,
    },
    {
      id: 'testable-checkout',
      kind: 'single',
      prompt: {
        ru: 'Функция оформления заказа читает `Date.now()`, вызывает `fetch` и пишет в `localStorage`. Какой набор изменений делает её тестируемой без глобальных моков?',
        en: 'A checkout function reads `Date.now()`, calls `fetch` and writes to `localStorage`. Which set of changes makes it testable without global mocks?',
      },
      options: [
        { id: 'a', text: { ru: 'Вынести правила в чистые функции, а часы, API и хранилище получать через порты (DIP + DI)', en: 'Move rules into pure functions and receive the clock, API and storage through ports (DIP + DI)' } },
        { id: 'b', text: { ru: 'Обернуть всё в `try/catch`', en: 'Wrap everything in `try/catch`' } },
        { id: 'c', text: { ru: 'Сделать функцию методом класса-одиночки', en: 'Make it a method of a singleton class' } },
        { id: 'd', text: { ru: 'Перенести код в `useEffect`', en: 'Move the code into `useEffect`' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Функциональное ядро плюс порты гексагональной архитектуры: тест передаёт фейковые часы и адаптеры в памяти. `try/catch` и одиночка зависимостей не убирают, а `useEffect` лишь переносит эффект в другое место.',
        en: 'A functional core plus hexagonal ports: a test passes a fake clock and in-memory adapters. `try/catch` and a singleton do not remove dependencies, and `useEffect` merely moves the effect elsewhere.',
      },
      difficulty: 2,
    },
    {
      id: 'wrappers-everywhere',
      kind: 'multiple',
      prompt: { ru: 'Что из перечисленного — обёртки, сохраняющие интерфейс обёрнутого (декоратор или заместитель)?', en: 'Which of these are wrappers that keep the wrapped interface (Decorator or Proxy)?' },
      options: [
        { id: 'a', text: '`React.memo(Component)`' },
        { id: 'b', text: '`memoize(fetchUser)`' },
        { id: 'c', text: '`new Proxy(target, { set })`' },
        { id: 'd', text: { ru: '`adaptUser(dto)`, переводящий DTO в модель UI', en: '`adaptUser(dto)`, translating a DTO into a UI model' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: '`memo` и `memoize` — декораторы с тем же интерфейсом, `Proxy` — заместитель. `adaptUser` меняет форму данных — это адаптер.',
        en: '`memo` and `memoize` are decorators with the same interface, `Proxy` is a proxy. `adaptUser` changes the data shape — that is an Adapter.',
      },
      difficulty: 1,
    },
    {
      id: 'cross-slice-import',
      kind: 'single',
      prompt: {
        ru: '`features/checkout` импортирует внутренний файл `features/cart/model/store.ts`. Что здесь нарушено?',
        en: '`features/checkout` imports the internal file `features/cart/model/store.ts`. What is violated here?',
      },
      options: [
        { id: 'a', text: { ru: 'Правила FSD (импорт между слайсами одного слоя и мимо публичного API), а в общих терминах — слабая связанность и закон Деметры', en: 'FSD rules (a cross-slice import on one layer, bypassing the public API), and in general terms low coupling and the Law of Demeter' } },
        { id: 'b', text: { ru: 'Только стиль именования файлов', en: 'Only the file naming style' } },
        { id: 'c', text: { ru: 'Принцип подстановки Лисков', en: 'The Liskov Substitution Principle' } },
        { id: 'd', text: { ru: 'Ничего', en: 'Nothing' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Фича знает внутреннее устройство другой фичи, и любое её изменение ломает импортёра. Решение — скомпоновать обе фичи слоем выше или опустить общее в `entities`, используя публичный API.',
        en: 'One feature knows another\'s internals, so any change there breaks the importer. The fix is to compose both features one layer up or move the shared part down to `entities`, using the public API.',
      },
      difficulty: 2,
    },
    {
      id: 'fp-in-frontend',
      kind: 'multiple',
      prompt: { ru: 'Какие утверждения о функциональных идеях во фронтенд-инструментах верны?', en: 'Which statements about functional ideas in frontend tools are true?' },
      options: [
        { id: 'a', text: { ru: '`mergeMap` в RxJS играет роль `chain`: функция возвращает Observable, и результат разворачивается', en: 'RxJS `mergeMap` plays the role of `chain`: the function returns an Observable and the result is flattened' } },
        { id: 'b', text: { ru: '`Promise.then` ведёт себя и как `map`, и как `chain`', en: '`Promise.then` behaves as both `map` and `chain`' } },
        { id: 'c', text: { ru: 'Обнаружение изменений в React опирается на иммутабельность и сравнение по ссылке', en: 'React change detection relies on immutability and reference comparison' } },
        { id: 'd', text: { ru: 'Редьюсер Redux может вызывать `fetch`, если результат кэшируется', en: 'A Redux reducer may call `fetch` if the result is cached' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Монадный `chain` встречается под разными именами, а React и Redux построены на чистоте и неизменяемости. Редьюсер должен оставаться чистым: эффекты — в middleware.',
        en: 'Monadic `chain` appears under different names, and React and Redux are built on purity and immutability. A reducer must stay pure: effects go to middleware.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'undoable-reducer',
      title: { ru: 'Редьюсер с отменой', en: 'Undoable reducer' },
      description: {
        ru: 'Напишите редьюсер высшего порядка `undoable(reducer)` (декоратор над чистой функцией и снимки-memento в духе Flux). Он возвращает редьюсер над состоянием `{ past: [], present, future: [] }`. `undoable.init(initial)` создаёт такое состояние. Действие `{ type: "UNDO" }` переносит `present` в `future`, а последний элемент `past` делает текущим; `{ type: "REDO" }` — обратно. Любое другое действие передаётся `reducer(present, action)`: если результат `!==` текущему `present`, старое `present` уходит в `past`, а `future` очищается; иначе возвращается **тот же объект** состояния. UNDO/REDO при пустой истории возвращают тот же объект. Состояние не мутируется.',
        en: 'Write a higher-order reducer `undoable(reducer)` (a decorator over a pure function plus memento snapshots in Flux style). It returns a reducer over `{ past: [], present, future: [] }`. `undoable.init(initial)` creates such a state. `{ type: "UNDO" }` moves `present` to `future` and makes the last item of `past` current; `{ type: "REDO" }` does the reverse. Any other action goes to `reducer(present, action)`: if the result is `!==` the current `present`, the old `present` goes to `past` and `future` is cleared; otherwise **the same state object** is returned. UNDO/REDO with empty history return the same object. State is never mutated.',
      },
      difficulty: 3,
      language: 'javascript',
      starter: 'function undoable(reducer) {\n  return (state, action) => {\n    state.present = reducer(state.present, action);\n    return state;\n  };\n}\nundoable.init = (initial) => ({ past: [], present: initial, future: [] });\n',
      solution:
        'function undoable(reducer) {\n  return (state, action) => {\n    const { past, present, future } = state;\n    if (action.type === "UNDO") {\n      if (past.length === 0) return state;\n      return { past: past.slice(0, -1), present: past[past.length - 1], future: [present, ...future] };\n    }\n    if (action.type === "REDO") {\n      if (future.length === 0) return state;\n      return { past: [...past, present], present: future[0], future: future.slice(1) };\n    }\n    const next = reducer(present, action);\n    if (next === present) return state;\n    return { past: [...past, present], present: next, future: [] };\n  };\n}\nundoable.init = (initial) => ({ past: [], present: initial, future: [] });\n',
      tests: `
const counter = (state, action) => (action.type === 'add' ? state + action.by : state);

test('records history and undoes', () => {
  const r = undoable(counter);
  let s = undoable.init(0);
  s = r(s, { type: 'add', by: 1 });
  s = r(s, { type: 'add', by: 2 });
  expect(s.present).toBe(3);
  s = r(s, { type: 'UNDO' });
  expect(s.present).toBe(1);
  s = r(s, { type: 'UNDO' });
  expect(s).toEqual({ past: [], present: 0, future: [1, 3] });
});

test('redo and a new action clears the future', () => {
  const r = undoable(counter);
  let s = r(r(undoable.init(0), { type: 'add', by: 5 }), { type: 'UNDO' });
  s = r(s, { type: 'REDO' });
  expect(s.present).toBe(5);
  s = r(s, { type: 'UNDO' });
  s = r(s, { type: 'add', by: 10 });
  expect(s.future).toEqual([]);
  expect(s.present).toBe(10);
});

test('unchanged results and empty history keep the same object', () => {
  const r = undoable(counter);
  const s = undoable.init(0);
  expect(r(s, { type: 'unknown' })).toBe(s);
  expect(r(s, { type: 'UNDO' })).toBe(s);
  expect(r(s, { type: 'REDO' })).toBe(s);
});

test('does not mutate', () => {
  const r = undoable(counter);
  const s = undoable.init(0);
  const frozen = Object.freeze({ past: Object.freeze([]), present: 0, future: Object.freeze([]) });
  const next = r(frozen, { type: 'add', by: 1 });
  expect(next.present).toBe(1);
  expect(s.present).toBe(0);
});
`,
      hints: [
        { ru: 'Каждая ветка возвращает новый объект `{ past, present, future }`, собранный через spread и `slice`.', en: 'Each branch returns a new `{ past, present, future }` object built with spread and `slice`.' },
      ],
    },
    {
      id: 'rule-validator',
      title: { ru: 'Валидатор на стратегиях', en: 'Strategy-based validator' },
      description: {
        ru: 'Напишите `createValidator(rules)`, где `rules` — словарь стратегий `имя → (value) => string | null` (сообщение об ошибке или `null`). Возвращается каррированная функция `validate(schema)(form)`, где `schema` — объект `поле → [имена правил]`. Для каждого поля правила проверяются по порядку и берётся **первая** ошибка (как в цепочке обязанностей); ошибки разных полей **накапливаются**. Результат: `{ ok: true, value: form }` или `{ ok: false, errors: { поле: сообщение } }`. Неизвестное имя правила бросает `Error`. Функция чистая: `form` не меняется.',
        en: 'Write `createValidator(rules)`, where `rules` is a strategy map `name → (value) => string | null` (an error message or `null`). It returns a curried `validate(schema)(form)`, where `schema` is `field → [rule names]`. For each field rules run in order and the **first** error is taken (like a chain of responsibility); errors of different fields **accumulate**. The result is `{ ok: true, value: form }` or `{ ok: false, errors: { field: message } }`. An unknown rule name throws an `Error`. The function is pure: `form` is not mutated.',
      },
      difficulty: 2,
      language: 'javascript',
      starter: 'function createValidator(rules) {\n  return (schema) => (form) => ({ ok: true, value: form });\n}\n',
      solution:
        'function createValidator(rules) {\n  const rule = (name) => {\n    const check = rules[name];\n    if (!check) throw new Error("Unknown rule: " + name);\n    return check;\n  };\n  return (schema) => (form) => {\n    const errors = {};\n    for (const [field, names] of Object.entries(schema)) {\n      for (const name of names) {\n        const message = rule(name)(form[field]);\n        if (message) {\n          errors[field] = message;\n          break;\n        }\n      }\n    }\n    return Object.keys(errors).length === 0 ? { ok: true, value: form } : { ok: false, errors };\n  };\n}\n',
      tests: `
const rules = {
  required: (v) => (v === undefined || v === '' ? 'required' : null),
  email: (v) => (String(v).includes('@') ? null : 'invalid email'),
  adult: (v) => (v >= 18 ? null : 'too young'),
};
const validate = createValidator(rules);
const signup = validate({ email: ['required', 'email'], age: ['required', 'adult'] });

test('valid form', () => {
  const form = { email: 'a@b.c', age: 30 };
  expect(signup(form)).toEqual({ ok: true, value: form });
});

test('first error per field, errors accumulate across fields', () => {
  expect(signup({ email: '', age: 10 })).toEqual({ ok: false, errors: { email: 'required', age: 'too young' } });
  expect(signup({ email: 'nope', age: 20 })).toEqual({ ok: false, errors: { email: 'invalid email' } });
});

test('later rules are not run after the first failure', () => {
  const spy = fn(() => null);
  const v = createValidator({ required: rules.required, spy })({ name: ['required', 'spy'] });
  v({ name: '' });
  expect(spy).toHaveBeenCalledTimes(0);
});

test('unknown rule throws', () => {
  expect(() => validate({ x: ['nope'] })({ x: 1 })).toThrow();
});
`,
      hints: [
        { ru: 'Внешний цикл по полям схемы, внутренний — по правилам поля с `break` на первой ошибке.', en: 'An outer loop over schema fields and an inner loop over a field\'s rules with `break` on the first error.' },
      ],
    },
  ],
};
