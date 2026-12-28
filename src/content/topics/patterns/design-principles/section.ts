import type { SectionDef } from '../../../types';

export const designPrinciples: SectionDef = {
  id: 'design-principles',
  title: { ru: 'Принципы, запахи кода и рефакторинг', en: 'Principles, code smells and refactoring' },
  summary: {
    ru: 'KISS, DRY, YAGNI, композиция вместо наследования, закон Деметры, каталог запахов кода с рефакторингами и антипаттерны фронтенда.',
    en: 'KISS, DRY, YAGNI, composition over inheritance, the Law of Demeter, the code smell catalogue with refactorings and frontend anti-patterns.',
  },
  articles: [
    {
      id: 'kiss-dry-yagni',
      title: { ru: 'KISS, DRY, YAGNI', en: 'KISS, DRY, YAGNI' },
      summary: {
        ru: 'Три эвристики против лишней работы и то, как каждая вредит при слепом применении.',
        en: 'Three heuristics against waste and how each one hurts when applied blindly.',
      },
      sources: [
        { title: 'Martin Fowler — Yagni', url: 'https://martinfowler.com/bliki/Yagni.html' },
        { title: 'Sandi Metz — The Wrong Abstraction', url: 'https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction' },
        { title: "Wikipedia — Don't repeat yourself", url: 'https://en.wikipedia.org/wiki/Don%27t_repeat_yourself' },
      ],
      quiz: [
        {
          id: 'dry-knowledge',
          kind: 'single',
          prompt: { ru: 'Что, по определению Ханта и Томаса, не должно повторяться согласно DRY?', en: 'According to Hunt and Thomas, what must not be repeated under DRY?' },
          options: [
            { id: 'a', text: { ru: 'Любые одинаковые строки кода', en: 'Any identical lines of code' } },
            { id: 'b', text: { ru: 'Знание: у каждого факта должно быть одно авторитетное представление', en: 'Knowledge: every fact must have one authoritative representation' } },
            { id: 'c', text: { ru: 'Имена переменных', en: 'Variable names' } },
            { id: 'd', text: { ru: 'Импорты', en: 'Imports' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'DRY — про знание. Одинаковые строки, кодирующие разные правила, — не дублирование, и их слияние создаёт ложную связь. А два непохожих места, которые оба кодируют «НДС 20%», — дублирование.',
            en: 'DRY is about knowledge. Identical lines encoding different rules are not duplication, and merging them creates false coupling. Two different-looking places both encoding "VAT is 20%" are duplication.',
          },
          difficulty: 1,
        },
        {
          id: 'wrong-abstraction',
          kind: 'single',
          prompt: {
            ru: 'Два похожих компонента слили в один, а через полгода он полон веток `if (variant === "admin")`. Как называется эта проблема?',
            en: 'Two similar components were merged into one, and half a year later it is full of `if (variant === "admin")` branches. What is this problem called?',
          },
          options: [
            { id: 'a', text: { ru: 'Неверная абстракция', en: 'The wrong abstraction' } },
            { id: 'b', text: { ru: 'Нарушение KISS из-за слишком простого кода', en: 'A KISS violation caused by code that is too simple' } },
            { id: 'c', text: { ru: 'Закон Деметры', en: 'The Law of Demeter' } },
            { id: 'd', text: { ru: 'Prop drilling', en: 'Prop drilling' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Сэнди Метц называет это неверной абстракцией: общее вынесли до того, как стало ясно, что меняется, и требования разошлись. Её совет — вернуть дублирование и дождаться реальной формы общего.',
            en: 'Sandi Metz calls this the wrong abstraction: the shared part was extracted before it was clear what varies, and requirements diverged. Her advice is to reintroduce duplication and wait for the real shape.',
          },
          difficulty: 2,
        },
        {
          id: 'yagni-costs',
          kind: 'multiple',
          prompt: { ru: 'Какие стоимости «предполагаемой» фичи называет Фаулер в статье о YAGNI?', en: 'Which costs of a presumptive feature does Fowler list in his YAGNI article?' },
          options: [
            { id: 'a', text: { ru: 'Стоимость разработки', en: 'Cost of building' } },
            { id: 'b', text: { ru: 'Стоимость задержки нужных фич', en: 'Cost of delay to needed features' } },
            { id: 'c', text: { ru: 'Стоимость сопровождения добавленной сложности', en: 'Cost of carrying the added complexity' } },
            { id: 'd', text: { ru: 'Стоимость лицензии на IDE', en: 'Cost of an IDE licence' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Фаулер перечисляет стоимость разработки, задержки, сопровождения и исправления неверной догадки. Лицензии инструментов к YAGNI отношения не имеют.',
            en: 'Fowler lists the cost of build, delay, carry and repair when the guess was wrong. Tool licences have nothing to do with YAGNI.',
          },
          difficulty: 2,
        },
        {
          id: 'kiss-meaning',
          kind: 'single',
          prompt: { ru: 'Какой вариант лучше отвечает KISS?', en: 'Which option fits KISS better?' },
          options: [
            { id: 'a', text: '`const unique = (xs) => xs.filter((x, i, a) => a.indexOf(x) === i)`' },
            { id: 'b', text: '`const unique = (xs) => [...new Set(xs)]`' },
          ],
          correct: ['b'],
          explanation: {
            ru: '`Set` прямо выражает намерение «уникальные значения» и не требует разбирать трюк с `indexOf`; к тому же он линеен, а не квадратичен. Простота — это мало понятий для понимания, а не мало символов.',
            en: '`Set` states the intent "unique values" directly and needs no decoding of the `indexOf` trick; it is also linear rather than quadratic. Simple means few concepts to understand, not few characters.',
          },
          difficulty: 1,
        },
      ],
    },
    {
      id: 'composition-over-inheritance',
      title: { ru: 'Композиция вместо наследования', en: 'Composition over inheritance' },
      summary: {
        ru: 'Почему GoF и React советуют композицию, чем вредно наследование и когда оно уместно.',
        en: 'Why GoF and React recommend composition, how inheritance hurts and when it still fits.',
      },
      sources: [
        { title: 'React (legacy docs) — Composition vs Inheritance', url: 'https://legacy.reactjs.org/docs/composition-vs-inheritance.html' },
        { title: 'Wikipedia — Composition over inheritance', url: 'https://en.wikipedia.org/wiki/Composition_over_inheritance' },
      ],
      quiz: [
        {
          id: 'white-box',
          kind: 'single',
          prompt: { ru: 'Почему наследование называют повторным использованием по принципу «белого ящика»?', en: 'Why is inheritance called "white-box" reuse?' },
          options: [
            { id: 'a', text: { ru: 'Подкласс видит внутренности родителя и зависит от них', en: 'The subclass sees and depends on the parent\'s internals' } },
            { id: 'b', text: { ru: 'Код наследования проще читать', en: 'Inheritance code is easier to read' } },
            { id: 'c', text: { ru: 'Родитель не знает о подклассах', en: 'The parent does not know about subclasses' } },
            { id: 'd', text: { ru: 'Наследование работает быстрее композиции', en: 'Inheritance is faster than composition' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Подкласс опирается на детали реализации родителя, поэтому изменения внутри родителя ломают подклассы (хрупкий базовый класс). Композиция использует только публичный интерфейс — «чёрный ящик».',
            en: 'A subclass relies on the parent\'s implementation details, so internal changes in the parent break subclasses (fragile base class). Composition uses only the public interface — a "black box".',
          },
          difficulty: 1,
        },
        {
          id: 'react-tools',
          kind: 'multiple',
          prompt: { ru: 'Какие средства React рекомендует вместо иерархий наследования компонентов?', en: 'Which tools does React recommend instead of component inheritance hierarchies?' },
          options: [
            { id: 'a', text: '`children`' },
            { id: 'b', text: { ru: 'Пропсы с элементами для нескольких слотов', en: 'Props holding elements for several slots' } },
            { id: 'c', text: { ru: 'Кастомные хуки для общей логики', en: 'Custom hooks for shared logic' } },
            { id: 'd', text: '`class Modal extends Dialog`' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'React строит переиспользование на `children`, слотах-пропсах, специализации через рендер общего компонента и хуках. Наследование компонентов документация не рекомендует.',
            en: 'React builds reuse on `children`, slot props, specialisation by rendering a generic component, and hooks. The docs do not recommend component inheritance.',
          },
          difficulty: 1,
        },
        {
          id: 'gorilla',
          kind: 'single',
          prompt: { ru: 'О чём метафора «горилла и банан»?', en: 'What is the "gorilla and banana" metaphor about?' },
          options: [
            { id: 'a', text: { ru: 'Унаследовав один метод, получаешь всё состояние и поведение цепочки родителей', en: 'Inheriting one method drags in all the state and behaviour of the parent chain' } },
            { id: 'b', text: { ru: 'Большие бандлы грузятся медленно', en: 'Big bundles load slowly' } },
            { id: 'c', text: { ru: 'Композиция требует больше памяти', en: 'Composition needs more memory' } },
            { id: 'd', text: { ru: 'Глобальные переменные опасны', en: 'Global variables are dangerous' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Джо Армстронг: хотели банан, а получили гориллу с бананом и все джунгли. Это про неявный груз наследования, а не про размер бандла или память.',
            en: 'Joe Armstrong: you wanted a banana but got a gorilla holding it and the whole jungle. It is about inheritance\'s implicit baggage, not bundle size or memory.',
          },
          difficulty: 1,
        },
        {
          id: 'inheritance-ok',
          kind: 'multiple',
          prompt: { ru: 'Где наследование в JavaScript остаётся разумным выбором?', en: 'Where is inheritance in JavaScript still a reasonable choice?' },
          options: [
            { id: 'a', text: '`class ValidationError extends Error`' },
            { id: 'b', text: { ru: 'Веб-компонент `class MyEl extends HTMLElement`', en: 'A Web Component `class MyEl extends HTMLElement`' } },
            { id: 'c', text: { ru: 'Цепочка `Modal → FormModal → WizardFormModal` для переиспользования разметки', en: 'A `Modal → FormModal → WizardFormModal` chain to reuse markup' } },
            { id: 'd', text: { ru: 'Пингвин, наследующий `FlyingBird` и отключающий `fly()`', en: 'A penguin extending `FlyingBird` and disabling `fly()`' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Подклассы `Error` и `HTMLElement` — стабильное отношение «является», которого к тому же требует платформа. Глубокая цепочка модалок — жёсткая таксономия, а пингвин с отключённым `fly()` — отказ от наследства и нарушение LSP.',
            en: '`Error` and `HTMLElement` subclasses are a stable "is a" relationship the platform also requires. A deep modal chain is a rigid taxonomy, and a penguin disabling `fly()` is refused bequest and an LSP violation.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'compose-abilities',
          title: { ru: 'Утка из способностей', en: 'A duck made of abilities' },
          description: {
            ru: 'Без `class` и `extends` напишите фабрики поведения `canFly(state)`, `canSwim(state)`, `canQuack(state)`, каждая возвращает объект с одним методом: `fly()` → `"<name> flies"`, `swim()` → `"<name> swims"`, `quack()` → `"Quack!"`. Затем `createDuck(name)` (все три способности) и `createPenguin(name)` (только `swim`). Методы читают актуальное `state.name`.',
            en: 'Without `class` or `extends`, write behaviour factories `canFly(state)`, `canSwim(state)`, `canQuack(state)`, each returning an object with one method: `fly()` → `"<name> flies"`, `swim()` → `"<name> swims"`, `quack()` → `"Quack!"`. Then `createDuck(name)` (all three abilities) and `createPenguin(name)` (only `swim`). Methods read the current `state.name`.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function canFly(state) {}\nfunction canSwim(state) {}\nfunction canQuack(state) {}\n\nfunction createDuck(name) {}\nfunction createPenguin(name) {}\n',
          solution:
            'function canFly(state) {\n  return { fly: () => state.name + " flies" };\n}\nfunction canSwim(state) {\n  return { swim: () => state.name + " swims" };\n}\nfunction canQuack() {\n  return { quack: () => "Quack!" };\n}\n\nfunction createDuck(name) {\n  const state = { name };\n  return { ...canFly(state), ...canSwim(state), ...canQuack(state) };\n}\nfunction createPenguin(name) {\n  const state = { name };\n  return { ...canSwim(state) };\n}\n',
          tests: `
test('duck has all abilities', () => {
  const duck = createDuck('Donald');
  expect(duck.fly()).toBe('Donald flies');
  expect(duck.swim()).toBe('Donald swims');
  expect(duck.quack()).toBe('Quack!');
});

test('penguin swims but cannot fly', () => {
  const penguin = createPenguin('Pingu');
  expect(penguin.swim()).toBe('Pingu swims');
  expect(penguin.fly).toBeUndefined();
});

test('abilities share the passed state', () => {
  const state = { name: 'A' };
  const swimmer = canSwim(state);
  state.name = 'B';
  expect(swimmer.swim()).toBe('B swims');
});

test('no classes or inheritance', () => {
  expect(source).not.toMatch(/\\bclass\\b|\\bextends\\b/);
});
`,
          hints: [
            { ru: 'Соберите объект через spread: `{ ...canFly(state), ...canSwim(state) }`.', en: 'Assemble the object with spread: `{ ...canFly(state), ...canSwim(state) }`.' },
          ],
        },
      ],
    },
    {
      id: 'law-of-demeter',
      title: { ru: 'Закон Деметры', en: 'Law of Demeter' },
      summary: {
        ru: 'Принцип минимального знания: цепочки сообщений, селекторы и «говори, а не спрашивай».',
        en: 'The principle of least knowledge: message chains, selectors and "tell, don\'t ask".',
      },
      sources: [
        { title: 'Wikipedia — Law of Demeter', url: 'https://en.wikipedia.org/wiki/Law_of_Demeter' },
        { title: 'Refactoring.Guru — Message Chains', url: 'https://refactoring.guru/smells/message-chains' },
        { title: 'Martin Fowler — TellDontAsk', url: 'https://martinfowler.com/bliki/TellDontAsk.html' },
      ],
      quiz: [
        {
          id: 'allowed-calls',
          kind: 'multiple',
          prompt: { ru: 'Методы каких объектов может вызывать метод `m` объекта `o` по закону Деметры?', en: 'Under the Law of Demeter, methods of which objects may method `m` of object `o` call?' },
          options: [
            { id: 'a', text: { ru: 'Самого `o`', en: '`o` itself' } },
            { id: 'b', text: { ru: 'Параметров `m`', en: '`m`\'s parameters' } },
            { id: 'c', text: { ru: 'Объектов, созданных внутри `m`', en: 'Objects created inside `m`' } },
            { id: 'd', text: { ru: 'Объектов, возвращённых методами параметров', en: 'Objects returned by the parameters\' methods' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Разрешены сам объект, параметры, созданные объекты и прямые поля. Объект, полученный от параметра, — это «друг друга», обращение к нему и образует цепочку сообщений.',
            en: 'The object itself, parameters, created objects and direct fields are allowed. An object obtained from a parameter is a "friend\'s friend", and calling it forms a message chain.',
          },
          difficulty: 2,
        },
        {
          id: 'selector-fix',
          kind: 'single',
          prompt: {
            ru: 'Десять компонентов читают `state.user.account.settings.appearance.theme`. Что лучше всего снижает связанность с формой стора?',
            en: 'Ten components read `state.user.account.settings.appearance.theme`. What best reduces coupling to the store shape?',
          },
          options: [
            { id: 'a', text: { ru: 'Селектор `selectTheme(state)` в одном месте', en: 'A `selectTheme(state)` selector in one place' } },
            { id: 'b', text: { ru: 'Опциональная цепочка `?.` в каждом компоненте', en: 'Optional chaining `?.` in every component' } },
            { id: 'c', text: { ru: 'Передать весь `state` пропсом', en: 'Pass the whole `state` as a prop' } },
            { id: 'd', text: { ru: 'Скопировать тему в каждый компонент через `useState`', en: 'Copy the theme into each component via `useState`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Селектор — единственное место, знающее путь; при реструктуризации стора меняется только он. `?.` защищает от `undefined`, но знание о графе остаётся в каждом компоненте.',
            en: 'The selector is the only place that knows the path; restructuring the store changes only it. `?.` guards against `undefined`, but knowledge of the graph stays in every component.',
          },
          difficulty: 1,
        },
        {
          id: 'fluent-ok',
          kind: 'single',
          prompt: { ru: 'Почему `items.filter(isActive).map(toRow).slice(0, 10)` не нарушает закон Деметры?', en: 'Why does `items.filter(isActive).map(toRow).slice(0, 10)` not violate the Law of Demeter?' },
          options: [
            { id: 'a', text: { ru: 'Каждый шаг возвращает массив — объект того же рода, а не внутреннюю структуру чужого объекта', en: 'Each step returns an array — the same kind of object, not another object\'s internal structure' } },
            { id: 'b', text: { ru: 'Закон не распространяется на встроенные объекты', en: 'The law does not apply to built-in objects' } },
            { id: 'c', text: { ru: 'Потому что точек меньше пяти', en: 'Because there are fewer than five dots' } },
            { id: 'd', text: { ru: 'Нарушает, такие цепочки надо разбивать', en: 'It does violate it; such chains must be split' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Закон против навигации по графу объектов. В fluent API и конвейерах массивов каждый вызов возвращает того же «друга», поэтому вызывающий не узнаёт о чужом устройстве. Счёт точек — лишь грубое приближение.',
            en: 'The law targets navigating an object graph. In fluent APIs and array pipelines each call returns the same kind of "friend", so the caller learns nothing about others\' structure. Counting dots is only a rough approximation.',
          },
          difficulty: 2,
        },
        {
          id: 'middle-man',
          kind: 'single',
          prompt: { ru: 'Какой запах появляется при слишком ревностном соблюдении закона Деметры?', en: 'Which smell appears when the Law of Demeter is applied too zealously?' },
          options: [
            { id: 'a', text: { ru: 'Посредник (Middle Man) — десятки пробрасывающих методов', en: 'Middle Man — dozens of forwarding methods' } },
            { id: 'b', text: { ru: 'Цепочки сообщений', en: 'Message Chains' } },
            { id: 'c', text: { ru: 'Временное поле', en: 'Temporary Field' } },
            { id: 'd', text: { ru: 'Мёртвый код', en: 'Dead Code' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Если скрывать каждый переход, класс обрастает методами вроде `getCustomerCityName()`, которые только пробрасывают вызовы. Цепочки сообщений — противоположная крайность, которую закон и лечит.',
            en: 'Hiding every hop fills a class with methods like `getCustomerCityName()` that only forward calls. Message Chains are the opposite extreme, which the law cures.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'code-smells-refactoring',
      title: { ru: 'Запахи кода и рефакторинг', en: 'Code smells and refactoring' },
      summary: {
        ru: 'Пять семейств запахов по refactoring.guru, техники рефакторинга и безопасный порядок работы.',
        en: 'The five smell families from refactoring.guru, refactoring techniques and a safe workflow.',
      },
      sources: [
        { title: 'Refactoring.Guru — Code Smells', url: 'https://refactoring.guru/refactoring/smells' },
        { title: 'Refactoring.Guru — Refactoring Techniques', url: 'https://refactoring.guru/refactoring/techniques' },
        { title: 'Martin Fowler — Refactoring catalog', url: 'https://refactoring.com/catalog/' },
      ],
      quiz: [
        {
          id: 'shotgun-vs-divergent',
          kind: 'single',
          prompt: {
            ru: 'Чтобы добавить новую валюту, приходится править 14 файлов. Какой это запах?',
            en: 'Adding a new currency requires editing 14 files. Which smell is it?',
          },
          options: [
            { id: 'a', text: { ru: 'Стрельба дробью (Shotgun Surgery)', en: 'Shotgun Surgery' } },
            { id: 'b', text: { ru: 'Расходящиеся модификации (Divergent Change)', en: 'Divergent Change' } },
            { id: 'c', text: { ru: 'Ленивый класс', en: 'Lazy Class' } },
            { id: 'd', text: { ru: 'Временное поле', en: 'Temporary Field' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Одна причина изменения задевает много модулей — это стрельба дробью: знание о валютах размазано. Расходящиеся модификации — зеркальный случай: один модуль меняется по многим причинам.',
            en: 'One reason to change touches many modules — Shotgun Surgery: currency knowledge is scattered. Divergent Change is the mirror case: one module changes for many reasons.',
          },
          difficulty: 2,
        },
        {
          id: 'smell-to-refactoring',
          kind: 'multiple',
          prompt: { ru: 'Какие пары «запах — рефакторинг» верны?', en: 'Which "smell — refactoring" pairs are correct?' },
          options: [
            { id: 'a', text: { ru: 'Длинный список параметров — введение объекта-параметра', en: 'Long Parameter List — Introduce Parameter Object' } },
            { id: 'b', text: { ru: 'Повторяющийся switch по типу — замена условного оператора полиморфизмом', en: 'Repeated switch on type — Replace Conditional with Polymorphism' } },
            { id: 'c', text: { ru: 'Глубокая вложенность if — граничные операторы', en: 'Deep if nesting — guard clauses' } },
            { id: 'd', text: { ru: 'Мёртвый код — извлечение метода', en: 'Dead Code — Extract Method' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Мёртвый код удаляют, а не извлекают. Остальные пары — классические рецепты из каталога refactoring.guru.',
            en: 'Dead code is removed, not extracted. The other pairs are classic recipes from the refactoring.guru catalogue.',
          },
          difficulty: 1,
        },
        {
          id: 'smell-not-bug',
          kind: 'single',
          prompt: { ru: 'Чем запах кода отличается от бага?', en: 'How does a code smell differ from a bug?' },
          options: [
            { id: 'a', text: { ru: 'Код с запахом работает, но следующее изменение будет дороже', en: 'Smelly code works, but the next change will cost more' } },
            { id: 'b', text: { ru: 'Запах всегда приводит к падению в проде', en: 'A smell always causes a production crash' } },
            { id: 'c', text: { ru: 'Запах находит только компилятор', en: 'Only the compiler finds smells' } },
            { id: 'd', text: { ru: 'Ничем', en: 'There is no difference' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Запах — симптом проблемы дизайна при работающем поведении. Компилятор его не находит, а к падениям он ведёт лишь косвенно, через усложнение изменений.',
            en: 'A smell is a symptom of a design problem while behaviour is correct. The compiler does not detect it, and it leads to crashes only indirectly, by making changes harder.',
          },
          difficulty: 1,
        },
        {
          id: 'safe-refactoring',
          kind: 'multiple',
          prompt: { ru: 'Что делает рефакторинг безопасным?', en: 'What makes refactoring safe?' },
          options: [
            { id: 'a', text: { ru: 'Тесты, фиксирующие текущее поведение', en: 'Tests that pin the current behaviour' } },
            { id: 'b', text: { ru: 'Маленькие шаги с прогоном тестов после каждого', en: 'Small steps with tests run after each' } },
            { id: 'c', text: { ru: 'Отдельные коммиты для рефакторинга и изменений поведения', en: 'Separate commits for refactoring and behaviour changes' } },
            { id: 'd', text: { ru: 'Переписать модуль целиком за один коммит вместе с новой фичей', en: 'Rewriting the whole module in one commit together with a new feature' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Рефакторинг по определению сохраняет поведение, и это проверяют тесты после каждого маленького шага. Переписывание вместе с фичей смешивает изменения, и ревьюер уже не может проверить, что поведение прежнее.',
            en: 'Refactoring by definition preserves behaviour, which tests verify after each small step. A rewrite bundled with a feature mixes changes, so a reviewer can no longer verify behaviour is unchanged.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'guard-clauses',
          title: { ru: 'Граничные операторы вместо вложенности', en: 'Guard clauses instead of nesting' },
          description: {
            ru: 'Перепишите `shippingCost(order)` без вложенных `if`, сохранив поведение: пустой заказ (`items.length === 0`) → `null`; самовывоз (`isPickup`) → `0`; `total >= 100` → `0`; иначе `10`. Вынесите `100` и `10` в константы `FREE_SHIPPING_THRESHOLD` и `STANDARD_SHIPPING`.',
            en: 'Rewrite `shippingCost(order)` without nested `if`s, keeping the behaviour: an empty order (`items.length === 0`) → `null`; pickup (`isPickup`) → `0`; `total >= 100` → `0`; otherwise `10`. Extract `100` and `10` into constants `FREE_SHIPPING_THRESHOLD` and `STANDARD_SHIPPING`.',
          },
          difficulty: 1,
          language: 'javascript',
          starter:
            'function shippingCost(order) {\n  let cost;\n  if (order.items.length > 0) {\n    if (!order.isPickup) {\n      if (order.total >= 100) cost = 0;\n      else cost = 10;\n    } else cost = 0;\n  } else cost = null;\n  return cost;\n}\n',
          solution:
            'const FREE_SHIPPING_THRESHOLD = 100;\nconst STANDARD_SHIPPING = 10;\n\nfunction shippingCost(order) {\n  if (order.items.length === 0) return null;\n  if (order.isPickup) return 0;\n  if (order.total >= FREE_SHIPPING_THRESHOLD) return 0;\n  return STANDARD_SHIPPING;\n}\n',
          tests: `
const one = [{ id: 1 }];

test('behaviour is preserved', () => {
  expect(shippingCost({ items: [], total: 0 })).toBeNull();
  expect(shippingCost({ items: one, isPickup: true, total: 5 })).toBe(0);
  expect(shippingCost({ items: one, total: 100 })).toBe(0);
  expect(shippingCost({ items: one, total: 99 })).toBe(10);
});

test('constants are named', () => {
  expect(FREE_SHIPPING_THRESHOLD).toBe(100);
  expect(STANDARD_SHIPPING).toBe(10);
});

test('no else branches or nested ifs', () => {
  expect(source).not.toMatch(/\\belse\\b/);
});
`,
          hints: [
            { ru: 'Каждый крайний случай — отдельный `if` с ранним `return`.', en: 'Each edge case is a separate `if` with an early `return`.' },
          ],
        },
      ],
    },
    {
      id: 'anti-patterns',
      title: { ru: 'Антипаттерны', en: 'Anti-patterns' },
      summary: {
        ru: 'Божественный объект, золотой молоток, карго-культ, prop drilling, булевы флаги и другие решения, которые вредят.',
        en: 'God object, golden hammer, cargo cult, prop drilling, boolean flags and other solutions that backfire.',
      },
      sources: [
        { title: 'Wikipedia — Anti-pattern', url: 'https://en.wikipedia.org/wiki/Anti-pattern' },
        { title: 'Martin Fowler — FlagArgument', url: 'https://martinfowler.com/bliki/FlagArgument.html' },
        { title: 'React — You Might Not Need an Effect', url: 'https://react.dev/learn/you-might-not-need-an-effect' },
      ],
      quiz: [
        {
          id: 'smell-vs-antipattern',
          kind: 'single',
          prompt: { ru: 'Чем антипаттерн отличается от запаха кода?', en: 'How does an anti-pattern differ from a code smell?' },
          options: [
            { id: 'a', text: { ru: 'Антипаттерн — целая форма решения, часто выбранная сознательно; запах — симптом', en: 'An anti-pattern is a whole solution shape, often chosen deliberately; a smell is a symptom' } },
            { id: 'b', text: { ru: 'Антипаттерн бывает только в бэкенде', en: 'Anti-patterns exist only in backends' } },
            { id: 'c', text: { ru: 'Запах всегда хуже антипаттерна', en: 'A smell is always worse than an anti-pattern' } },
            { id: 'd', text: { ru: 'Это синонимы', en: 'They are synonyms' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Запах — поверхностный признак проблемы, антипаттерн — распространённое решение, которое выглядит разумно, но вредит. Часто антипаттерн проявляется через несколько запахов.',
            en: 'A smell is a surface sign of a problem; an anti-pattern is a common solution that looks reasonable but hurts. An anti-pattern often shows up as several smells.',
          },
          difficulty: 1,
        },
        {
          id: 'prop-drilling-fixes',
          kind: 'multiple',
          prompt: { ru: 'Какие способы уменьшают prop drilling?', en: 'Which approaches reduce prop drilling?' },
          options: [
            { id: 'a', text: { ru: 'Передавать готовый дочерний элемент через композицию (`children`, слоты)', en: 'Pass a ready child element via composition (`children`, slots)' } },
            { id: 'b', text: { ru: 'Контекст для действительно глобальных значений', en: 'Context for truly global values' } },
            { id: 'c', text: { ru: 'Стор с селекторами', en: 'A store with selectors' } },
            { id: 'd', text: { ru: 'Добавить ещё один промежуточный компонент-обёртку', en: 'Add one more intermediate wrapper component' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Композиция убирает промежуточных посредников, контекст и стор дают прямой доступ тем, кому значение нужно. Ещё одна обёртка лишь удлиняет цепочку передачи.',
            en: 'Composition removes intermediaries, while context and a store give direct access to whoever needs the value. One more wrapper only lengthens the chain.',
          },
          difficulty: 1,
        },
        {
          id: 'boolean-flags',
          kind: 'single',
          prompt: {
            ru: 'Что не так с вызовом `fetchUsers(true, false, true)`?',
            en: 'What is wrong with the call `fetchUsers(true, false, true)`?',
          },
          options: [
            { id: 'a', text: { ru: 'Место вызова нечитаемо, а каждый флаг удваивает число состояний, часть из которых недопустима', en: 'The call site is unreadable, and each flag doubles the number of states, some of them invalid' } },
            { id: 'b', text: { ru: 'Булевы значения медленнее объектов', en: 'Booleans are slower than objects' } },
            { id: 'c', text: { ru: 'JavaScript не поддерживает больше двух аргументов', en: 'JavaScript does not support more than two arguments' } },
            { id: 'd', text: { ru: 'Ничего, это идиоматичный код', en: 'Nothing; it is idiomatic code' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Без заглядывания в сигнатуру неясно, что значит каждый `true`, а комбинации флагов порождают недопустимые состояния. Лучше объект параметров, отдельные функции или один union-проп `variant`.',
            en: 'Without opening the signature nobody knows what each `true` means, and flag combinations create invalid states. Prefer an options object, separate functions or a single `variant` union.',
          },
          difficulty: 1,
        },
        {
          id: 'derived-state',
          kind: 'single',
          prompt: {
            ru: 'Компонент копирует проп в `useState` и синхронизирует его в `useEffect`. Какой это антипаттерн и как исправить?',
            en: 'A component copies a prop into `useState` and syncs it in `useEffect`. Which anti-pattern is it, and how do you fix it?',
          },
          options: [
            { id: 'a', text: { ru: 'Производное состояние в state; вычислять значение при рендере', en: 'Derived state stored in state; compute the value during render' } },
            { id: 'b', text: { ru: 'Золотой молоток; перейти на Redux', en: 'Golden hammer; switch to Redux' } },
            { id: 'c', text: { ru: 'Поток лавы; удалить компонент', en: 'Lava flow; delete the component' } },
            { id: 'd', text: { ru: 'Это корректный паттерн', en: 'This is a correct pattern' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Два источника истины расходятся, а эффект добавляет лишний рендер. Значение, выводимое из пропсов, вычисляют во время рендера (при необходимости с `useMemo`). Перенос в Redux проблему двух источников не решает.',
            en: 'Two sources of truth drift, and the effect adds an extra render. A value derived from props is computed during render (with `useMemo` if needed). Moving it to Redux does not solve the two-sources problem.',
          },
          difficulty: 2,
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'switch-everywhere',
      kind: 'multiple',
      prompt: {
        ru: '`switch (widget.type)` повторяется в рендере, валидации и сериализации. Какие утверждения верны?',
        en: '`switch (widget.type)` repeats in rendering, validation and serialisation. Which statements are true?',
      },
      options: [
        { id: 'a', text: { ru: 'Это запах «операторы switch» и заодно нарушение DRY: знание о типах размазано', en: 'It is the Switch Statements smell and also a DRY violation: knowledge of types is scattered' } },
        { id: 'b', text: { ru: 'Добавление типа превращается в стрельбу дробью', en: 'Adding a type turns into Shotgun Surgery' } },
        { id: 'c', text: { ru: 'Лечится словарём обработчиков по типу (замена условного оператора полиморфизмом)', en: 'It is cured with a map of handlers per type (Replace Conditional with Polymorphism)' } },
        { id: 'd', text: { ru: 'Это пример закона Деметры', en: 'It is an example of the Law of Demeter' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Повторяющийся switch одновременно дублирует знание и заставляет править много мест при добавлении типа; словарь (или объект типа с методами) собирает знание в одном месте. К закону Деметры, который про цепочки обращений, это не относится.',
        en: 'A repeated switch both duplicates knowledge and forces many edits when a type is added; a map (or a type object with methods) puts the knowledge in one place. It is unrelated to the Law of Demeter, which is about call chains.',
      },
      difficulty: 2,
    },
    {
      id: 'principles-conflict',
      kind: 'single',
      prompt: {
        ru: 'Разработчик видит два похожих фрагмента и сразу выносит общую функцию с тремя флагами «на будущее». Какие принципы он нарушил прежде всего?',
        en: 'A developer sees two similar snippets and immediately extracts a shared function with three flags "for the future". Which principles did they break first of all?',
      },
      options: [
        { id: 'a', text: { ru: 'YAGNI и KISS, а флаги — антипаттерн булевых параметров', en: 'YAGNI and KISS, and the flags are the boolean parameter anti-pattern' } },
        { id: 'b', text: { ru: 'Закон Деметры', en: 'The Law of Demeter' } },
        { id: 'c', text: { ru: 'Композицию вместо наследования', en: 'Composition over inheritance' } },
        { id: 'd', text: { ru: 'Ничего: это и есть DRY', en: 'Nothing: that is DRY' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Флаги «на будущее» — догадка (YAGNI) и лишняя сложность (KISS), а два похожих фрагмента ещё не показали, что в них общее; это путь к неверной абстракции. DRY касается знания, а не внешнего сходства.',
        en: 'Flags "for the future" are a guess (YAGNI) and extra complexity (KISS), and two similar snippets have not yet shown what is shared; that leads to the wrong abstraction. DRY is about knowledge, not visual similarity.',
      },
      difficulty: 2,
    },
    {
      id: 'demeter-and-expert',
      kind: 'single',
      prompt: {
        ru: 'Как связаны рефакторинг «сокрытие делегата» (`cart.isFullyInStock()` вместо обхода `cart.getItems()`) и закон Деметры?',
        en: 'How are the Hide Delegate refactoring (`cart.isFullyInStock()` instead of walking `cart.getItems()`) and the Law of Demeter related?',
      },
      options: [
        { id: 'a', text: { ru: 'Сокрытие делегата убирает цепочку сообщений и отдаёт решение эксперту, то есть приводит код в соответствие с законом', en: 'Hide Delegate removes a message chain and gives the decision to the expert, bringing the code in line with the law' } },
        { id: 'b', text: { ru: 'Они противоречат друг другу', en: 'They contradict each other' } },
        { id: 'c', text: { ru: 'Связи нет', en: 'There is no relation' } },
        { id: 'd', text: { ru: 'Сокрытие делегата всегда создаёт запах «посредник»', en: 'Hide Delegate always creates the Middle Man smell' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Это основной рецепт против цепочек сообщений: вызывающий говорит объекту, что нужно, вместо навигации по его внутренностям. Посредник возникает лишь при перегибе, когда так скрывают каждый переход.',
        en: 'It is the main recipe against message chains: the caller tells the object what it needs instead of navigating its internals. Middle Man appears only when overdone, hiding every hop.',
      },
      difficulty: 2,
    },
  ],
};
