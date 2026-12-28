import type { SectionDef } from '../../../types';

export const functional: SectionDef = {
  id: 'functional',
  title: { ru: 'Функциональное программирование', en: 'Functional programming' },
  summary: {
    ru: 'По мотивам Mostly Adequate Guide: чистые функции, иммутабельность, композиция, каррирование, функторы, Maybe и Either, монады и эффекты на краях приложения.',
    en: 'Following the Mostly Adequate Guide: pure functions, immutability, composition, currying, functors, Maybe and Either, monads and effects at the edges of an app.',
  },
  articles: [
    {
      id: 'pure-functions-immutability',
      title: { ru: 'Чистые функции и иммутабельность', en: 'Pure functions and immutability' },
      summary: {
        ru: 'Детерминированность без побочных эффектов, ссылочная прозрачность, structural sharing и почему React сравнивает по ссылке.',
        en: 'Determinism without side effects, referential transparency, structural sharing and why React compares by reference.',
      },
      sources: [
        { title: 'Mostly Adequate Guide — Ch. 3: Pure Happiness with Pure Functions', url: 'https://mostly-adequate.gitbook.io/mostly-adequate-guide/ch03' },
        { title: 'React — Keeping Components Pure', url: 'https://react.dev/learn/keeping-components-pure' },
        { title: 'Immer — Introduction', url: 'https://immerjs.github.io/immer/' },
      ],
      quiz: [
        {
          id: 'which-pure',
          kind: 'multiple',
          prompt: { ru: 'Какие функции чистые?', en: 'Which functions are pure?' },
          options: [
            { id: 'a', text: '`const add = (a, b) => a + b`' },
            { id: 'b', text: '`const withItem = (cart, item) => ({ ...cart, items: [...cart.items, item] })`' },
            { id: 'c', text: '`const stamp = (obj) => ({ ...obj, at: Date.now() })`' },
            { id: 'd', text: '`const push = (list, x) => { list.push(x); return list; }`' },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: '`add` и `withItem` зависят только от аргументов и ничего не меняют. `stamp` читает часы — результат меняется от вызова к вызову; `push` мутирует аргумент.',
            en: '`add` and `withItem` depend only on their arguments and change nothing. `stamp` reads the clock, so results differ between calls; `push` mutates its argument.',
          },
          difficulty: 1,
        },
        {
          id: 'mutation-render',
          kind: 'single',
          prompt: {
            ru: 'Почему компонент не перерисуется?\n\n```js\nconst [items, setItems] = useState([]);\nconst add = (x) => { items.push(x); setItems(items); };\n```',
            en: 'Why does the component not re-render?\n\n```js\nconst [items, setItems] = useState([]);\nconst add = (x) => { items.push(x); setItems(items); };\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Ссылка на массив не изменилась, и `Object.is` считает состояние прежним', en: 'The array reference did not change, so `Object.is` sees the same state' } },
            { id: 'b', text: { ru: '`push` запрещён в React', en: '`push` is forbidden in React' } },
            { id: 'c', text: { ru: '`setItems` асинхронный и никогда не срабатывает', en: '`setItems` is async and never fires' } },
            { id: 'd', text: { ru: 'Массивы нельзя хранить в состоянии', en: 'Arrays cannot be stored in state' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'React пропускает обновление, если новое состояние `Object.is`-равно старому. Нужен новый массив: `setItems([...items, x])`. `push` не запрещён, просто мутирует то же значение.',
            en: 'React bails out when the new state is `Object.is`-equal to the old one. A new array is needed: `setItems([...items, x])`. `push` is not forbidden; it just mutates the same value.',
          },
          difficulty: 1,
        },
        {
          id: 'freeze-shallow',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код (не в strict mode)?\n\n```js\nconst s = Object.freeze({ user: { name: "Ann" } });\ns.user.name = "Bob";\nconsole.log(s.user.name);\n```',
            en: 'What does the code print (not in strict mode)?\n\n```js\nconst s = Object.freeze({ user: { name: "Ann" } });\ns.user.name = "Bob";\nconsole.log(s.user.name);\n```',
          },
          options: [
            { id: 'a', text: '`Bob`' },
            { id: 'b', text: '`Ann`' },
            { id: 'c', text: '`TypeError`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`Object.freeze` поверхностный: заморожен внешний объект, а `s.user` остаётся изменяемым. Для глубокой защиты нужен рекурсивный freeze или иммутабельные инструменты.',
            en: '`Object.freeze` is shallow: the outer object is frozen but `s.user` stays mutable. Deep protection needs a recursive freeze or immutable tooling.',
          },
          difficulty: 2,
        },
        {
          id: 'structural-sharing',
          kind: 'single',
          prompt: {
            ru: 'После `const moved = { ...user, address: { ...user.address, city: "Oslo" } }` что верно?',
            en: 'After `const moved = { ...user, address: { ...user.address, city: "Oslo" } }`, what is true?',
          },
          options: [
            { id: 'a', text: { ru: '`moved.address !== user.address`, а остальные вложенные объекты общие', en: '`moved.address !== user.address`, while other nested objects are shared' } },
            { id: 'b', text: { ru: 'Все вложенные объекты скопированы глубоко', en: 'All nested objects are deep-copied' } },
            { id: 'c', text: { ru: '`user.address.city` стал `"Oslo"`', en: '`user.address.city` became `"Oslo"`' } },
            { id: 'd', text: { ru: '`moved === user`', en: '`moved === user`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Копируется только изменённый путь (сам объект и `address`), остальное разделяется — это structural sharing. Оригинал не меняется.',
            en: 'Only the changed path is copied (the object itself and `address`); everything else is shared — that is structural sharing. The original is unchanged.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'immutable-set-in',
          title: { ru: 'Иммутабельный setIn', en: 'Immutable setIn' },
          description: {
            ru: 'Напишите `setIn(obj, path, value)`, где `path` — массив ключей. Возвращает новый объект со значением по пути; исходный объект не меняется; ветки вне пути сохраняют ссылки (structural sharing); отсутствующие промежуточные объекты создаются как `{}`. Пустой путь возвращает `value`.',
            en: 'Write `setIn(obj, path, value)`, where `path` is an array of keys. It returns a new object with the value at the path; the original is not mutated; branches off the path keep their references (structural sharing); missing intermediate objects are created as `{}`. An empty path returns `value`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function setIn(obj, path, value) {\n  let node = obj;\n  for (let i = 0; i < path.length - 1; i++) node = node[path[i]];\n  node[path[path.length - 1]] = value;\n  return obj;\n}\n',
          solution:
            'function setIn(obj, path, value) {\n  if (path.length === 0) return value;\n  const [key, ...rest] = path;\n  const source = obj !== null && typeof obj === "object" ? obj : {};\n  return { ...source, [key]: setIn(source[key], rest, value) };\n}\n',
          tests: `
const state = { user: { name: 'Ann', address: { city: 'Riga' } }, cart: { items: [1] } };

test('sets a nested value', () => {
  const next = setIn(state, ['user', 'address', 'city'], 'Oslo');
  expect(next.user.address.city).toBe('Oslo');
  expect(next.user.name).toBe('Ann');
});

test('does not mutate the original', () => {
  setIn(state, ['user', 'name'], 'Bob');
  expect(state.user.name).toBe('Ann');
});

test('shares untouched branches', () => {
  const next = setIn(state, ['user', 'name'], 'Bob');
  expect(next).not.toBe(state);
  expect(next.user).not.toBe(state.user);
  expect(next.cart).toBe(state.cart);
  expect(next.user.address).toBe(state.user.address);
});

test('creates missing objects and handles empty path', () => {
  expect(setIn({}, ['a', 'b'], 1)).toEqual({ a: { b: 1 } });
  expect(setIn(state, [], 5)).toBe(5);
});
`,
          hints: [
            { ru: 'Рекурсия: `{ ...obj, [key]: setIn(obj[key], rest, value) }`.', en: 'Recursion: `{ ...obj, [key]: setIn(obj[key], rest, value) }`.' },
          ],
        },
      ],
    },
    {
      id: 'composition-currying',
      title: { ru: 'Композиция, каррирование и бесточечный стиль', en: 'Composition, currying and point-free style' },
      summary: {
        ru: '`compose` и `pipe`, каррирование и частичное применение, порядок «данные последними» и границы бесточечного стиля.',
        en: '`compose` and `pipe`, currying and partial application, data-last order and the limits of point-free style.',
      },
      sources: [
        { title: 'Mostly Adequate Guide — Ch. 4: Currying', url: 'https://mostly-adequate.gitbook.io/mostly-adequate-guide/ch04' },
        { title: 'Mostly Adequate Guide — Ch. 5: Coding by Composing', url: 'https://mostly-adequate.gitbook.io/mostly-adequate-guide/ch05' },
        { title: 'MDN — Function.prototype.length', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/length' },
      ],
      quiz: [
        {
          id: 'compose-order',
          kind: 'single',
          prompt: {
            ru: 'Что вернёт `compose(inc, double)(5)`, если `inc = x => x + 1`, `double = x => x * 2`, а `compose` применяет функции справа налево?',
            en: 'What does `compose(inc, double)(5)` return if `inc = x => x + 1`, `double = x => x * 2`, and `compose` applies functions right to left?',
          },
          options: [
            { id: 'a', text: '11' },
            { id: 'b', text: '12' },
            { id: 'c', text: '7' },
            { id: 'd', text: '10' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Справа налево: сначала `double(5) = 10`, затем `inc(10) = 11`. `pipe(inc, double)(5)` дал бы 12.',
            en: 'Right to left: first `double(5) = 10`, then `inc(10) = 11`. `pipe(inc, double)(5)` would give 12.',
          },
          difficulty: 1,
        },
        {
          id: 'curry-vs-partial',
          kind: 'single',
          prompt: { ru: 'Чем каррирование отличается от частичного применения?', en: 'How does currying differ from partial application?' },
          options: [
            { id: 'a', text: { ru: 'Каррирование превращает функцию в цепочку унарных функций; частичное применение фиксирует часть аргументов за один шаг', en: 'Currying turns a function into a chain of unary functions; partial application fixes some arguments in one step' } },
            { id: 'b', text: { ru: 'Это синонимы', en: 'They are synonyms' } },
            { id: 'c', text: { ru: 'Частичное применение возможно только через `bind`', en: 'Partial application is only possible via `bind`' } },
            { id: 'd', text: { ru: 'Каррирование вызывает функцию сразу', en: 'Currying calls the function immediately' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Каррированная функция позволяет делать частичное применение на любом шаге, но само частичное применение можно сделать и без каррирования — обёрткой или `bind`.',
            en: 'A curried function lets you partially apply at any step, but partial application itself can be done without currying — with a wrapper or `bind`.',
          },
          difficulty: 1,
        },
        {
          id: 'parseint-map',
          kind: 'single',
          prompt: { ru: 'Что вернёт `["1", "2", "3"].map(parseInt)`?', en: 'What does `["1", "2", "3"].map(parseInt)` return?' },
          options: [
            { id: 'a', text: '`[1, NaN, NaN]`' },
            { id: 'b', text: '`[1, 2, 3]`' },
            { id: 'c', text: '`["1", "2", "3"]`' },
            { id: 'd', text: '`[NaN, NaN, NaN]`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`map` передаёт `(value, index)`, и индекс становится основанием: `parseInt("1", 0)` = 1, `parseInt("2", 1)` = NaN, `parseInt("3", 2)` = NaN. Это ловушка бесточечной передачи функций с необязательными параметрами.',
            en: '`map` passes `(value, index)`, and the index becomes the radix: `parseInt("1", 0)` = 1, `parseInt("2", 1)` = NaN, `parseInt("3", 2)` = NaN. A trap of passing functions with optional parameters point-free.',
          },
          difficulty: 2,
        },
        {
          id: 'data-last',
          kind: 'single',
          prompt: { ru: 'Зачем каррированные помощники принимают данные последним аргументом?', en: 'Why do curried helpers take the data as the last argument?' },
          options: [
            { id: 'a', text: { ru: 'Частично применённая функция сразу становится шагом конвейера `pipe`', en: 'A partially applied function immediately becomes a `pipe` step' } },
            { id: 'b', text: { ru: 'Так быстрее работает движок', en: 'The engine runs faster' } },
            { id: 'c', text: { ru: 'Этого требует спецификация ECMAScript', en: 'The ECMAScript spec requires it' } },
            { id: 'd', text: { ru: 'Чтобы данные не попали в замыкание', en: 'So that data does not end up in a closure' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`map(fn)` с настройкой впереди возвращает функцию `list => ...`, готовую к композиции. При порядке «данные первыми» пришлось бы писать обёртки.',
            en: '`map(fn)` with configuration first returns a `list => ...` function ready for composition. With data first you would need wrappers.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'pipe-compose',
          title: { ru: 'pipe и compose', en: 'pipe and compose' },
          description: {
            ru: 'Напишите `pipe(...fns)` (слева направо) и `compose(...fns)` (справа налево). Обе возвращают функцию одного аргумента. Без функций возвращается тождественная функция.',
            en: 'Write `pipe(...fns)` (left to right) and `compose(...fns)` (right to left). Both return a function of one argument. With no functions they return the identity function.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function pipe(...fns) {\n  return (x) => x;\n}\n\nfunction compose(...fns) {\n  return (x) => x;\n}\n',
          solution:
            'function pipe(...fns) {\n  return (x) => fns.reduce((acc, fn) => fn(acc), x);\n}\n\nfunction compose(...fns) {\n  return (x) => fns.reduceRight((acc, fn) => fn(acc), x);\n}\n',
          tests: `
const inc = (x) => x + 1;
const double = (x) => x * 2;

test('pipe goes left to right', () => {
  expect(pipe(inc, double)(5)).toBe(12);
});

test('compose goes right to left', () => {
  expect(compose(inc, double)(5)).toBe(11);
});

test('no functions is identity', () => {
  expect(pipe()(7)).toBe(7);
  expect(compose()('x')).toBe('x');
});

test('composition is associative', () => {
  const s = (x) => x - 3;
  expect(pipe(inc, pipe(double, s))(4)).toBe(pipe(pipe(inc, double), s)(4));
});
`,
          hints: [
            { ru: '`reduce` и `reduceRight` с начальным значением `x`.', en: '`reduce` and `reduceRight` with the initial value `x`.' },
          ],
        },
        {
          id: 'curry',
          title: { ru: 'Универсальный curry', en: 'Generic curry' },
          description: {
            ru: 'Напишите `curry(fn)`. Каррированная функция накапливает аргументы, пока их не станет не меньше `fn.length`, и затем вызывает `fn`. Аргументы можно передавать любыми группами: `f(1)(2)(3)`, `f(1, 2)(3)`, `f(1)(2, 3)`, `f(1, 2, 3)`. Частично применённые функции переиспользуемы независимо.',
            en: 'Write `curry(fn)`. The curried function accumulates arguments until there are at least `fn.length`, then calls `fn`. Arguments may come in any grouping: `f(1)(2)(3)`, `f(1, 2)(3)`, `f(1)(2, 3)`, `f(1, 2, 3)`. Partially applied functions are independently reusable.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function curry(fn) {\n  return (a) => (b) => (c) => fn(a, b, c);\n}\n',
          solution:
            'function curry(fn) {\n  const curried = (...args) =>\n    args.length >= fn.length ? fn(...args) : (...more) => curried(...args, ...more);\n  return curried;\n}\n',
          tests: `
const add3 = curry((a, b, c) => a + b + c);

test('any grouping works', () => {
  expect(add3(1)(2)(3)).toBe(6);
  expect(add3(1, 2)(3)).toBe(6);
  expect(add3(1)(2, 3)).toBe(6);
  expect(add3(1, 2, 3)).toBe(6);
});

test('partials are reusable', () => {
  const add10 = add3(10);
  expect(add10(1)(1)).toBe(12);
  expect(add10(5, 5)).toBe(20);
});

test('respects arity', () => {
  const pair = curry((a, b) => [a, b]);
  expect(pair('x')('y')).toEqual(['x', 'y']);
  const replace = curry((pattern, repl, str) => str.replace(pattern, repl));
  expect(replace(/o/g)('0')('foo')).toBe('f00');
});
`,
          hints: [
            { ru: 'Сравнивайте число накопленных аргументов с `fn.length`.', en: 'Compare the number of accumulated arguments with `fn.length`.' },
          ],
        },
      ],
    },
    {
      id: 'functors',
      title: { ru: 'Функторы', en: 'Functors' },
      summary: {
        ru: 'Контейнер с законным `map`: законы тождества и композиции, Array, Box и почему `Promise.then` не функтор.',
        en: 'A container with a lawful `map`: identity and composition laws, Array, Box and why `Promise.then` is not a functor.',
      },
      sources: [
        { title: 'Mostly Adequate Guide — Ch. 8: Tupperware', url: 'https://mostly-adequate.gitbook.io/mostly-adequate-guide/ch08' },
        { title: 'Fantasy Land Specification — Functor', url: 'https://github.com/fantasyland/fantasy-land#functor' },
      ],
      quiz: [
        {
          id: 'laws',
          kind: 'multiple',
          prompt: { ru: 'Какие равенства — законы функтора?', en: 'Which equalities are functor laws?' },
          options: [
            { id: 'a', text: '`F.map(x => x) ≡ F`' },
            { id: 'b', text: '`F.map(f).map(g) ≡ F.map(x => g(f(x)))`' },
            { id: 'c', text: '`F.map(f) ≡ f(F)`' },
            { id: 'd', text: '`F.map(f).map(g) ≡ F.map(g).map(f)`' },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Законы тождества и композиции. Перестановка функций в общем случае меняет результат, а `f(F)` применяет функцию к контейнеру, а не к значению внутри.',
            en: 'The identity and composition laws. Swapping functions generally changes the result, and `f(F)` applies the function to the container, not the value inside.',
          },
          difficulty: 2,
        },
        {
          id: 'then-not-functor',
          kind: 'single',
          prompt: { ru: 'Почему `Promise.prototype.then` не считают законным `map`?', en: 'Why is `Promise.prototype.then` not considered a lawful `map`?' },
          options: [
            { id: 'a', text: { ru: 'Он автоматически разворачивает промисы и thenable, возвращённые колбэком', en: 'It automatically flattens promises and thenables returned by the callback' } },
            { id: 'b', text: { ru: 'Он мутирует исходный промис', en: 'It mutates the original promise' } },
            { id: 'c', text: { ru: 'Он синхронный', en: 'It is synchronous' } },
            { id: 'd', text: { ru: 'Он не возвращает новый промис', en: 'It does not return a new promise' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Из-за автоматического разворачивания `then` ведёт себя и как `map`, и как `chain`, в зависимости от результата колбэка. Он возвращает новый промис и не мутирует исходный.',
            en: 'Because of auto-flattening `then` acts as both `map` and `chain`, depending on what the callback returns. It returns a new promise and does not mutate the original.',
          },
          difficulty: 2,
        },
        {
          id: 'shape',
          kind: 'single',
          prompt: { ru: 'Что значит «`map` сохраняет форму контейнера» для массива?', en: 'What does "`map` preserves the container\'s shape" mean for an array?' },
          options: [
            { id: 'a', text: { ru: 'Длина и порядок элементов не меняются, меняются только значения', en: 'Length and order stay the same; only values change' } },
            { id: 'b', text: { ru: 'Значения не меняются', en: 'Values do not change' } },
            { id: 'c', text: { ru: 'Массив сортируется', en: 'The array gets sorted' } },
            { id: 'd', text: { ru: 'Из массива удаляются `undefined`', en: '`undefined` items are removed' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`map` не может добавить, удалить или переставить элементы — это делают `filter`, `flatMap`, `sort`. Он меняет только содержимое.',
            en: '`map` cannot add, remove or reorder items — `filter`, `flatMap` and `sort` do that. It changes only the contents.',
          },
          difficulty: 1,
        },
        {
          id: 'nested',
          kind: 'single',
          prompt: {
            ru: 'Что получится в `Maybe.of(id).map(findUser)`, если `findUser` возвращает `Maybe`?',
            en: 'What do you get from `Maybe.of(id).map(findUser)` if `findUser` returns a `Maybe`?',
          },
          options: [
            { id: 'a', text: { ru: 'Вложенный `Maybe(Maybe(user))` — нужен `chain`', en: 'A nested `Maybe(Maybe(user))` — you need `chain`' } },
            { id: 'b', text: { ru: 'Просто `Maybe(user)`', en: 'Just `Maybe(user)`' } },
            { id: 'c', text: { ru: 'Ошибку типа', en: 'A type error' } },
            { id: 'd', text: '`user`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Функтор применяет функцию внутри и снова оборачивает результат, поэтому контейнер оказывается в контейнере. `chain` отображает и разворачивает один уровень.',
            en: 'A functor applies the function inside and wraps the result again, so you get a container in a container. `chain` maps and flattens one level.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'maybe-either',
      title: { ru: 'Maybe и Either', en: 'Maybe and Either' },
      summary: {
        ru: 'Отсутствующие значения и ошибки как данные: `map`, `chain`, `getOrElse`, `fold` и сравнение с исключениями.',
        en: 'Missing values and errors as data: `map`, `chain`, `getOrElse`, `fold` and a comparison with exceptions.',
      },
      sources: [
        { title: 'Mostly Adequate Guide — Ch. 8: Tupperware (Maybe, Either)', url: 'https://mostly-adequate.gitbook.io/mostly-adequate-guide/ch08' },
        { title: 'MDN — Optional chaining (?.)', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining' },
        { title: 'neverthrow — Result type for TypeScript', url: 'https://github.com/supermacro/neverthrow' },
      ],
      quiz: [
        {
          id: 'nothing-map',
          kind: 'single',
          prompt: {
            ru: 'Что вернёт выражение?\n\n```js\nMaybe.of({ name: "Ann" })\n  .map((u) => u.address)\n  .map((a) => a.city)\n  .getOrElse("Unknown");\n```',
            en: 'What does the expression return?\n\n```js\nMaybe.of({ name: "Ann" })\n  .map((u) => u.address)\n  .map((a) => a.city)\n  .getOrElse("Unknown");\n```',
          },
          options: [
            { id: 'a', text: '`"Unknown"`' },
            { id: 'b', text: '`undefined`' },
            { id: 'c', text: '`TypeError`' },
            { id: 'd', text: '`"Ann"`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Первый `map` вернул `undefined`, и `Maybe.of` превратил его в `Nothing`; следующий `map` пропущен, `getOrElse` отдаёт значение по умолчанию. Без Maybe `a.city` бросил бы `TypeError`.',
            en: 'The first `map` returned `undefined`, which `Maybe.of` turned into `Nothing`; the next `map` is skipped and `getOrElse` returns the default. Without Maybe, `a.city` would throw a `TypeError`.',
          },
          difficulty: 1,
        },
        {
          id: 'either-first-error',
          kind: 'single',
          prompt: {
            ru: 'Валидация собрана как `parse(x).chain(checkRange).chain(checkUnique)`. Входные данные нарушают все три правила. Что вернётся?',
            en: 'Validation is built as `parse(x).chain(checkRange).chain(checkUnique)`. The input breaks all three rules. What is returned?',
          },
          options: [
            { id: 'a', text: { ru: '`Left` с ошибкой только первого правила', en: 'A `Left` with only the first rule\'s error' } },
            { id: 'b', text: { ru: '`Left` со всеми тремя ошибками', en: 'A `Left` with all three errors' } },
            { id: 'c', text: { ru: '`Right` с исходными данными', en: 'A `Right` with the original input' } },
            { id: 'd', text: { ru: 'Исключение', en: 'An exception' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'После первого `Left` все `chain` пропускаются, поэтому доходит только первая ошибка. Для накопления всех ошибок нужна аппликативная валидация или независимые проверки.',
            en: 'After the first `Left` every `chain` is skipped, so only the first error arrives. Accumulating all errors needs applicative validation or independent checks.',
          },
          difficulty: 2,
        },
        {
          id: 'optional-chaining-enough',
          kind: 'single',
          prompt: { ru: 'Когда опциональной цепочки `?.` достаточно и Maybe не нужен?', en: 'When is optional chaining `?.` enough so that Maybe is unnecessary?' },
          options: [
            { id: 'a', text: { ru: 'Для простого доступа к вложенным свойствам с значением по умолчанию через `??`', en: 'For plain nested property access with a default via `??`' } },
            { id: 'b', text: { ru: 'Когда шаги — функции, которые сами могут вернуть «нет значения», и их нужно компоновать', en: 'When steps are functions that may return "no value" and must be composed' } },
            { id: 'c', text: { ru: 'Когда «возможно, значение» нужно передавать между модулями как сущность', en: 'When "maybe a value" must be passed between modules as an entity' } },
            { id: 'd', text: { ru: 'Никогда', en: 'Never' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`user?.address?.city ?? "—"` закрывает доступ к свойствам. Maybe выигрывает, когда шаги — функции с возможным отсутствием результата и их нужно соединять через `chain`.',
            en: '`user?.address?.city ?? "—"` covers property access. Maybe wins when the steps are functions that may produce nothing and must be connected with `chain`.',
          },
          difficulty: 1,
        },
        {
          id: 'either-vs-throw',
          kind: 'multiple',
          prompt: { ru: 'Какие утверждения об Either по сравнению с исключениями верны?', en: 'Which statements about Either compared to exceptions are true?' },
          options: [
            { id: 'a', text: { ru: 'Возможная ошибка видна в типе результата', en: 'A possible error is visible in the result type' } },
            { id: 'b', text: { ru: 'Ошибка — обычное возвращаемое значение, а не нелокальный переход', en: 'An error is an ordinary return value, not a non-local jump' } },
            { id: 'c', text: { ru: 'Either подходит для ожидаемых ошибок вроде валидации', en: 'Either fits expected failures such as validation' } },
            { id: 'd', text: { ru: 'Either полностью заменяет исключения, включая баги и нехватку памяти', en: 'Either fully replaces exceptions, including bugs and out-of-memory' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Either делает ожидаемые ошибки явными и компонуемыми. Для действительно исключительных ситуаций исключения остаются уместны.',
            en: 'Either makes expected failures explicit and composable. For truly exceptional situations exceptions remain appropriate.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'maybe',
          title: { ru: 'Реализуйте Maybe', en: 'Implement Maybe' },
          description: {
            ru: 'Реализуйте `Maybe.of(x)`: для `null`/`undefined` — `Nothing`, иначе `Just(x)`. У обоих есть `map(f)` (у `Just` результат снова проходит через `Maybe.of`; у `Nothing` — ничего не делает), `chain(f)` (у `Just` возвращает `f(x)` без обёртки), `getOrElse(defaultValue)` и свойство `isNothing`. Значения `0`, `""` и `false` — это `Just`.',
            en: 'Implement `Maybe.of(x)`: `Nothing` for `null`/`undefined`, otherwise `Just(x)`. Both have `map(f)` (on `Just` the result goes through `Maybe.of` again; on `Nothing` it does nothing), `chain(f)` (on `Just` returns `f(x)` unwrapped), `getOrElse(defaultValue)` and an `isNothing` property. The values `0`, `""` and `false` are `Just`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'const Maybe = {\n  of(x) {\n    return {\n      map: (f) => Maybe.of(f(x)),\n      chain: (f) => f(x),\n      getOrElse: (d) => x || d,\n      isNothing: !x,\n    };\n  },\n};\n',
          solution:
            'const Nothing = () => ({\n  map: () => Nothing(),\n  chain: () => Nothing(),\n  getOrElse: (d) => d,\n  isNothing: true,\n});\n\nconst Just = (x) => ({\n  map: (f) => Maybe.of(f(x)),\n  chain: (f) => f(x),\n  getOrElse: () => x,\n  isNothing: false,\n});\n\nconst Maybe = {\n  of: (x) => (x === null || x === undefined ? Nothing() : Just(x)),\n};\n',
          tests: `
test('maps present values', () => {
  expect(Maybe.of(2).map((x) => x + 1).getOrElse(0)).toBe(3);
});

test('short-circuits on missing values', () => {
  const f = fn((x) => x.city);
  expect(Maybe.of({}).map((u) => u.address).map(f).getOrElse('Unknown')).toBe('Unknown');
  expect(f).toHaveBeenCalledTimes(0);
  expect(Maybe.of(null).isNothing).toBe(true);
});

test('falsy values are present', () => {
  expect(Maybe.of(0).getOrElse(5)).toBe(0);
  expect(Maybe.of('').isNothing).toBe(false);
  expect(Maybe.of(false).map((x) => !x).getOrElse(false)).toBe(true);
});

test('chain flattens', () => {
  const users = { 1: { managerId: 2, name: 'A' }, 2: { name: 'B' } };
  const find = (id) => Maybe.of(users[id]);
  expect(find(1).chain((u) => find(u.managerId)).map((m) => m.name).getOrElse('-')).toBe('B');
  expect(find(2).chain((u) => find(u.managerId)).map((m) => m.name).getOrElse('-')).toBe('-');
});
`,
          hints: [
            { ru: 'Сделайте две фабрики, `Just` и `Nothing`, и выбирайте между ними строгой проверкой на `null`/`undefined`.', en: 'Make two factories, `Just` and `Nothing`, and choose between them with a strict `null`/`undefined` check.' },
          ],
        },
        {
          id: 'either-validation',
          title: { ru: 'Валидация на Either', en: 'Validation with Either' },
          description: {
            ru: 'Реализуйте `Right(x)` и `Left(e)` с методами `map`, `chain`, `fold(onLeft, onRight)` и свойством `isLeft`. Затем `validateUser(input)` для `{ name, age }`: имя после `trim` не пустое (иначе `Left("name is required")`), `age` — целое число (иначе `Left("age must be an integer")`), `age >= 18` (иначе `Left("must be an adult")`). Успех — `Right({ name: trimmedName, age })`. Проверки идут в этом порядке, возвращается первая ошибка. Без `throw`.',
            en: 'Implement `Right(x)` and `Left(e)` with `map`, `chain`, `fold(onLeft, onRight)` and an `isLeft` property. Then `validateUser(input)` for `{ name, age }`: the trimmed name is not empty (else `Left("name is required")`), `age` is an integer (else `Left("age must be an integer")`), `age >= 18` (else `Left("must be an adult")`). Success is `Right({ name: trimmedName, age })`. Checks run in this order and the first error is returned. No `throw`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'const Right = (x) => ({ map: (f) => Right(f(x)), chain: (f) => f(x), fold: (l, r) => r(x), isLeft: false });\nconst Left = (e) => ({ map: (f) => Left(f(e)), chain: (f) => f(e), fold: (l, r) => l(e), isLeft: true });\n\nfunction validateUser(input) {\n  return Right(input);\n}\n',
          solution:
            'const Right = (x) => ({ map: (f) => Right(f(x)), chain: (f) => f(x), fold: (l, r) => r(x), isLeft: false });\nconst Left = (e) => ({ map: () => Left(e), chain: () => Left(e), fold: (l) => l(e), isLeft: true });\n\nconst requireName = (input) => {\n  const name = String(input.name || "").trim();\n  return name ? Right({ ...input, name }) : Left("name is required");\n};\nconst requireIntegerAge = (user) => (Number.isInteger(user.age) ? Right(user) : Left("age must be an integer"));\nconst requireAdult = (user) => (user.age >= 18 ? Right(user) : Left("must be an adult"));\n\nfunction validateUser(input) {\n  return requireName(input)\n    .chain(requireIntegerAge)\n    .chain(requireAdult)\n    .map((user) => ({ name: user.name, age: user.age }));\n}\n',
          tests: `
const show = (either) => either.fold((e) => 'error: ' + e, (v) => v);

test('valid user', () => {
  expect(show(validateUser({ name: '  Ann ', age: 30 }))).toEqual({ name: 'Ann', age: 30 });
  expect(validateUser({ name: 'Bo', age: 18 }).isLeft).toBe(false);
});

test('first failing rule wins', () => {
  expect(show(validateUser({ name: ' ', age: 'x' }))).toBe('error: name is required');
  expect(show(validateUser({ name: 'Ann', age: 20.5 }))).toBe('error: age must be an integer');
  expect(show(validateUser({ name: 'Ann', age: 12 }))).toBe('error: must be an adult');
});

test('Left skips map and chain', () => {
  const f = fn();
  const left = Left('boom').map(f).chain(f);
  expect(f).toHaveBeenCalledTimes(0);
  expect(left.isLeft).toBe(true);
  expect(left.fold((e) => e, () => 'ok')).toBe('boom');
});

test('no exceptions', () => {
  expect(source).not.toMatch(/\\bthrow\\b/);
});
`,
          hints: [
            { ru: 'У `Left` методы `map` и `chain` возвращают тот же `Left`, ничего не вызывая.', en: 'On `Left`, `map` and `chain` return the same `Left` without calling anything.' },
          ],
        },
      ],
    },
    {
      id: 'monads-effects',
      title: { ru: 'Монады и эффекты на краях', en: 'Monads and effects at the edges' },
      summary: {
        ru: '`of`, `map`, `chain` простыми словами, IO и Task как отложенные эффекты и «функциональное ядро, императивная оболочка».',
        en: '`of`, `map`, `chain` in plain words, IO and Task as deferred effects, and "functional core, imperative shell".',
      },
      sources: [
        { title: 'Mostly Adequate Guide — Ch. 9: Monadic Onions', url: 'https://mostly-adequate.gitbook.io/mostly-adequate-guide/ch09' },
        { title: 'Mostly Adequate Guide — Ch. 10: Applicative Functors', url: 'https://mostly-adequate.gitbook.io/mostly-adequate-guide/ch10' },
        { title: 'Gary Bernhardt — Functional Core, Imperative Shell', url: 'https://www.destroyallsoftware.com/screencasts/catalog/functional-core-imperative-shell' },
        { title: 'redux-saga — Declarative Effects', url: 'https://redux-saga.js.org/docs/basics/DeclarativeEffects' },
      ],
      quiz: [
        {
          id: 'flatmap',
          kind: 'single',
          prompt: { ru: 'Что вернёт `[1, 2].flatMap((n) => [n, n * 10])`?', en: 'What does `[1, 2].flatMap((n) => [n, n * 10])` return?' },
          options: [
            { id: 'a', text: '`[1, 10, 2, 20]`' },
            { id: 'b', text: '`[[1, 10], [2, 20]]`' },
            { id: 'c', text: '`[10, 20]`' },
            { id: 'd', text: '`[1, 2, 10, 20]`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`flatMap` — это `map` и разворачивание одного уровня, то есть монадный `chain` для массива. Вложенный результат дал бы обычный `map`.',
            en: '`flatMap` is `map` plus flattening one level — the monadic `chain` for arrays. The nested result is what plain `map` would give.',
          },
          difficulty: 1,
        },
        {
          id: 'io-laziness',
          kind: 'single',
          prompt: {
            ru: 'Сколько раз сработает `effect` в этом коде?\n\n```js\nconst effect = fn(() => 1);\nconst program = IO(effect).map((x) => x + 1).map((x) => x * 2);\n```',
            en: 'How many times does `effect` run in this code?\n\n```js\nconst effect = fn(() => 1);\nconst program = IO(effect).map((x) => x + 1).map((x) => x * 2);\n```',
          },
          options: [
            { id: 'a', text: '0' },
            { id: 'b', text: '1' },
            { id: 'c', text: '2' },
            { id: 'd', text: '3' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'IO только строит описание вычисления; эффект выполнится при вызове `program.run()`. В этом и смысл: построение программы остаётся чистым.',
            en: 'IO only builds a description of the computation; the effect runs when `program.run()` is called. That is the point: building the program stays pure.',
          },
          difficulty: 2,
        },
        {
          id: 'promise-vs-task',
          kind: 'single',
          prompt: { ru: 'Чем Task (ленивая `() => Promise`) отличается от промиса?', en: 'How does a Task (a lazy `() => Promise`) differ from a Promise?' },
          options: [
            { id: 'a', text: { ru: 'Промис запускает работу сразу при создании, Task — только по требованию, поэтому его можно повторить или скомпоновать до запуска', en: 'A Promise starts work as soon as it is created; a Task starts only on demand, so it can be retried or composed before running' } },
            { id: 'b', text: { ru: 'Task синхронный', en: 'A Task is synchronous' } },
            { id: 'c', text: { ru: 'Промис нельзя отклонить', en: 'A Promise cannot reject' } },
            { id: 'd', text: { ru: 'Ничем', en: 'Nothing' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Создание промиса уже запускает эффект (например, `fetch`). Ленивая обёртка откладывает эффект до явного запуска — это идея IO для асинхронного кода.',
            en: 'Creating a promise already starts the effect (e.g. `fetch`). A lazy wrapper defers the effect until it is explicitly run — the IO idea for async code.',
          },
          difficulty: 2,
        },
        {
          id: 'edges',
          kind: 'multiple',
          prompt: { ru: 'Где в React/Redux-приложении живут побочные эффекты при подходе «эффекты на краях»?', en: 'Where do side effects live in a React/Redux app under "effects at the edges"?' },
          options: [
            { id: 'a', text: { ru: 'Middleware: thunk, саги, эпики', en: 'Middleware: thunks, sagas, epics' } },
            { id: 'b', text: { ru: '`useEffect` и обработчики событий', en: '`useEffect` and event handlers' } },
            { id: 'c', text: { ru: 'Редьюсеры', en: 'Reducers' } },
            { id: 'd', text: { ru: 'Рендер компонентов', en: 'Component render' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Редьюсеры и рендер должны оставаться чистыми — это функциональное ядро. Эффекты выполняют middleware, эффекты React и обработчики — императивная оболочка.',
            en: 'Reducers and render must stay pure — that is the functional core. Effects are performed by middleware, React effects and handlers — the imperative shell.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'io-effect',
          title: { ru: 'Ленивый IO', en: 'Lazy IO' },
          description: {
            ru: 'Реализуйте `IO(effect)`, где `effect` — функция без аргументов. Методы: `map(f)` возвращает новый IO, применяющий `f` к результату; `chain(f)` — новый IO, где `f` возвращает IO и он тоже выполняется; `run()` выполняет эффект и возвращает результат. До `run` ничего не выполняется, а каждый `run` выполняет эффект заново.',
            en: 'Implement `IO(effect)`, where `effect` is a function with no arguments. Methods: `map(f)` returns a new IO applying `f` to the result; `chain(f)` returns a new IO where `f` returns an IO that also runs; `run()` performs the effect and returns the result. Nothing runs before `run`, and each `run` performs the effect again.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function IO(effect) {\n  const value = effect();\n  return {\n    map: (f) => IO(() => f(value)),\n    chain: (f) => f(value),\n    run: () => value,\n  };\n}\n',
          solution:
            'function IO(effect) {\n  return {\n    map: (f) => IO(() => f(effect())),\n    chain: (f) => IO(() => f(effect()).run()),\n    run: () => effect(),\n  };\n}\n',
          tests: `
test('nothing runs before run', () => {
  const effect = fn(() => 2);
  const program = IO(effect).map((x) => x + 1).map((x) => x * 10);
  expect(effect).toHaveBeenCalledTimes(0);
  expect(program.run()).toBe(30);
  expect(effect).toHaveBeenCalledTimes(1);
});

test('each run repeats the effect', () => {
  let n = 0;
  const tick = IO(() => ++n);
  tick.run();
  tick.run();
  expect(n).toBe(2);
});

test('chain sequences IOs lazily', () => {
  const log = [];
  const read = IO(() => { log.push('read'); return 'theme'; });
  const write = (key) => IO(() => { log.push('write ' + key); return key.length; });
  const program = read.chain(write);
  expect(log).toEqual([]);
  expect(program.run()).toBe(5);
  expect(log).toEqual(['read', 'write theme']);
});
`,
          hints: [
            { ru: 'Не вызывайте `effect` в теле `IO` — только внутри новых функций-эффектов.', en: 'Do not call `effect` in the body of `IO` — only inside new effect functions.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'map-vs-chain',
      kind: 'single',
      prompt: {
        ru: 'Функция `getUser(id)` возвращает `Promise<User>`, `getOrders(user)` — `Promise<Order[]>`. Каким методом их правильно соединить в терминах функторов и монад?',
        en: '`getUser(id)` returns `Promise<User>`, `getOrders(user)` returns `Promise<Order[]>`. Which method connects them correctly in functor/monad terms?',
      },
      options: [
        { id: 'a', text: { ru: '`chain` (у промиса его роль играет `then`, разворачивающий вложенный промис)', en: '`chain` (for promises `then` plays this role, flattening the nested promise)' } },
        { id: 'b', text: { ru: 'Только `map` — разворачивание не нужно', en: 'Only `map` — no flattening is needed' } },
        { id: 'c', text: '`Object.freeze`' },
        { id: 'd', text: '`curry`' },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Шаг возвращает контейнер, поэтому нужен `chain`, иначе получится промис промиса. `then` делает это автоматически — поэтому он одновременно и `map`, и `chain`.',
        en: 'The step returns a container, so `chain` is needed, otherwise you get a promise of a promise. `then` does that automatically — which is why it is both `map` and `chain`.',
      },
      difficulty: 2,
    },
    {
      id: 'pure-core',
      kind: 'multiple',
      prompt: { ru: 'Что помогает держать ядро приложения чистым?', en: 'What helps keep an application core pure?' },
      options: [
        { id: 'a', text: { ru: 'Передавать время и случайные значения аргументами, а не читать `Date.now()` внутри', en: 'Passing time and random values as arguments instead of reading `Date.now()` inside' } },
        { id: 'b', text: { ru: 'Возвращать ошибки как `Either`, а не бросать их из бизнес-логики', en: 'Returning errors as `Either` instead of throwing from business logic' } },
        { id: 'c', text: { ru: 'Иммутабельные обновления вместо мутаций', en: 'Immutable updates instead of mutation' } },
        { id: 'd', text: { ru: 'Вызывать `fetch` прямо в редьюсере', en: 'Calling `fetch` right inside a reducer' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Явные входы, ошибки как значения и отсутствие мутаций делают функции детерминированными. `fetch` в редьюсере — побочный эффект в ядре.',
        en: 'Explicit inputs, errors as values and no mutation make functions deterministic. `fetch` in a reducer is a side effect in the core.',
      },
      difficulty: 1,
    },
    {
      id: 'pipeline-shape',
      kind: 'single',
      prompt: {
        ru: 'Почему каррирование с порядком «данные последними» хорошо сочетается с `pipe`?',
        en: 'Why does data-last currying combine well with `pipe`?',
      },
      options: [
        { id: 'a', text: { ru: '`pipe` ждёт функции одного аргумента, а частичное применение настроек даёт именно их', en: '`pipe` expects unary functions, and partially applying the configuration produces exactly those' } },
        { id: 'b', text: { ru: '`pipe` сам каррирует функции', en: '`pipe` curries functions by itself' } },
        { id: 'c', text: { ru: 'Каррирование ускоряет `reduce`', en: 'Currying speeds up `reduce`' } },
        { id: 'd', text: { ru: 'Никак не сочетается', en: 'It does not combine at all' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Каждый шаг конвейера получает одно значение. `map(toRow)` или `filter(isActive)` — уже унарные функции над данными, поэтому их можно сразу вставлять в `pipe`.',
        en: 'Each pipeline step receives one value. `map(toRow)` or `filter(isActive)` are already unary functions over data, so they slot straight into `pipe`.',
      },
      difficulty: 2,
    },
  ],
};
