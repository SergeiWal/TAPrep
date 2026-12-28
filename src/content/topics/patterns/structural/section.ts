import type { SectionDef } from '../../../types';

export const structural: SectionDef = {
  id: 'structural',
  title: { ru: 'Структурные паттерны', en: 'Structural patterns' },
  summary: {
    ru: 'Адаптер, фасад, мост, компоновщик, декоратор, заместитель и легковес: как собирать объекты в структуры в ООП и через функции высшего порядка, данные и `Proxy`.',
    en: 'Adapter, Facade, Bridge, Composite, Decorator, Proxy and Flyweight: assembling objects into structures in OOP and with higher-order functions, data and `Proxy`.',
  },
  articles: [
    {
      id: 'adapter-facade',
      title: { ru: 'Адаптер и фасад', en: 'Adapter and Facade' },
      summary: {
        ru: 'Подогнать чужой интерфейс под ожидаемый или упростить сложную подсистему: мапперы DTO и API-фасады.',
        en: 'Fit a foreign interface to the expected one, or simplify a complex subsystem: DTO mappers and API facades.',
      },
      sources: [
        { title: 'Refactoring.Guru — Adapter', url: 'https://refactoring.guru/design-patterns/adapter' },
        { title: 'Refactoring.Guru — Facade', url: 'https://refactoring.guru/design-patterns/facade' },
      ],
      quiz: [
        {
          id: 'goal-difference',
          kind: 'single',
          prompt: { ru: 'Чем адаптер отличается от фасада?', en: 'How does an Adapter differ from a Facade?' },
          options: [
            { id: 'a', text: { ru: 'Адаптер подгоняет объект под интерфейс, который клиент уже ожидает; фасад придумывает новый упрощённый интерфейс к подсистеме', en: 'An Adapter fits an object to an interface the client already expects; a Facade invents a new simplified interface to a subsystem' } },
            { id: 'b', text: { ru: 'Адаптер всегда оборачивает много объектов, фасад — один', en: 'An Adapter always wraps many objects, a Facade one' } },
            { id: 'c', text: { ru: 'Фасад добавляет поведение, сохраняя интерфейс', en: 'A Facade adds behaviour while keeping the interface' } },
            { id: 'd', text: { ru: 'Это одно и то же', en: 'They are the same' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Адаптер решает несовместимость с существующим контрактом, фасад — сложность. Обычно как раз фасад оборачивает много объектов; добавление поведения с тем же интерфейсом — декоратор.',
            en: 'An Adapter fixes incompatibility with an existing contract; a Facade fixes complexity. It is usually the Facade that wraps many objects; adding behaviour with the same interface is Decorator.',
          },
          difficulty: 1,
        },
        {
          id: 'dto-mapper',
          kind: 'single',
          prompt: {
            ru: 'Где лучше всего преобразовывать `{ user_id, first_name }` из ответа бэкенда в `{ id, firstName }`?',
            en: 'Where is the best place to convert `{ user_id, first_name }` from a backend response into `{ id, firstName }`?',
          },
          options: [
            { id: 'a', text: { ru: 'В функции-адаптере на границе API, один раз', en: 'In an adapter function at the API boundary, once' } },
            { id: 'b', text: { ru: 'В каждом компоненте, которому нужен пользователь', en: 'In every component that needs the user' } },
            { id: 'c', text: { ru: 'В CSS', en: 'In CSS' } },
            { id: 'd', text: { ru: 'Нигде: использовать DTO напрямую в разметке', en: 'Nowhere: use the DTO directly in markup' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Адаптер на границе изолирует UI от формы ответа: при переименовании поля меняется одна функция. Преобразование в каждом компоненте дублирует знание, а DTO в разметке связывает UI с контрактом бэкенда.',
            en: 'An adapter at the boundary isolates the UI from the response shape: renaming a field changes one function. Converting in each component duplicates knowledge, and DTOs in markup couple the UI to the backend contract.',
          },
          difficulty: 1,
        },
        {
          id: 'facade-examples',
          kind: 'multiple',
          prompt: { ru: 'Что из перечисленного — фасады?', en: 'Which of these are facades?' },
          options: [
            { id: 'a', text: { ru: 'Модуль `api.get(path)`, скрывающий токены, повторы и нормализацию ошибок', en: 'An `api.get(path)` module hiding tokens, retries and error normalisation' } },
            { id: 'b', text: { ru: 'jQuery поверх DOM API', en: 'jQuery over the DOM API' } },
            { id: 'c', text: { ru: 'Компонент `VideoPlayer` поверх `<video>` и аналитики', en: 'A `VideoPlayer` component over `<video>` and analytics' } },
            { id: 'd', text: { ru: '`memoize(fn)`', en: '`memoize(fn)`' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Все три упрощают работу со сложной подсистемой. `memoize` сохраняет интерфейс функции и добавляет кэш — это декоратор.',
            en: 'All three simplify working with a complex subsystem. `memoize` keeps the function\'s interface and adds caching — that is a Decorator.',
          },
          difficulty: 1,
        },
        {
          id: 'interface-change',
          kind: 'single',
          prompt: { ru: 'Какой из паттернов меняет интерфейс обёрнутого объекта на заранее заданный целевой?', en: 'Which pattern changes the wrapped object\'s interface into a predefined target one?' },
          options: [
            { id: 'a', text: { ru: 'Адаптер', en: 'Adapter' } },
            { id: 'b', text: { ru: 'Декоратор', en: 'Decorator' } },
            { id: 'c', text: { ru: 'Заместитель', en: 'Proxy' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Декоратор и заместитель сохраняют интерфейс объекта, чтобы клиент не заметил подмены. Адаптер существует именно для смены интерфейса.',
            en: 'Decorator and Proxy keep the object\'s interface so the client does not notice the substitution. Adapter exists precisely to change the interface.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'legacy-adapter',
          title: { ru: 'Адаптер старого клиента', en: 'Legacy client adapter' },
          description: {
            ru: 'Старый клиент имеет метод `legacy.fetchUsers(callback)`, который вызывает `callback(error, rows)`, где строка — `{ user_id, first_name, last_name, is_active }`. Напишите `createUserService(legacy)`, возвращающий объект с `async list()` → промис массива `{ id: String(user_id), fullName: "first last", active: Boolean(is_active) }`. Ошибка колбэка отклоняет промис.',
            en: 'A legacy client has `legacy.fetchUsers(callback)` which calls `callback(error, rows)`, where a row is `{ user_id, first_name, last_name, is_active }`. Write `createUserService(legacy)` returning an object with `async list()` → a promise of `{ id: String(user_id), fullName: "first last", active: Boolean(is_active) }` items. A callback error rejects the promise.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function createUserService(legacy) {\n  return {\n    async list() {\n      return [];\n    },\n  };\n}\n',
          solution:
            'function adaptUser(row) {\n  return {\n    id: String(row.user_id),\n    fullName: (row.first_name + " " + row.last_name).trim(),\n    active: Boolean(row.is_active),\n  };\n}\n\nfunction createUserService(legacy) {\n  return {\n    list() {\n      return new Promise((resolve, reject) => {\n        legacy.fetchUsers((error, rows) => {\n          if (error) reject(error);\n          else resolve(rows.map(adaptUser));\n        });\n      });\n    },\n  };\n}\n',
          tests: `
test('adapts rows into the UI model', async () => {
  const legacy = { fetchUsers: (cb) => cb(null, [{ user_id: 7, first_name: 'Ann', last_name: 'Lee', is_active: 1 }]) };
  expect(await createUserService(legacy).list()).toEqual([{ id: '7', fullName: 'Ann Lee', active: true }]);
});

test('works with an async callback', async () => {
  const legacy = { fetchUsers: (cb) => setTimeout(() => cb(null, [{ user_id: 1, first_name: 'Bo', last_name: '', is_active: 0 }]), 5) };
  expect(await createUserService(legacy).list()).toEqual([{ id: '1', fullName: 'Bo', active: false }]);
});

test('rejects on error', async () => {
  const legacy = { fetchUsers: (cb) => cb(new Error('down')) };
  await expect(createUserService(legacy).list()).rejects.toHaveProperty('message', 'down');
});
`,
          hints: [
            { ru: 'Оберните вызов с колбэком в `new Promise((resolve, reject) => ...)`.', en: 'Wrap the callback call in `new Promise((resolve, reject) => ...)`.' },
          ],
        },
      ],
    },
    {
      id: 'bridge',
      title: { ru: 'Мост', en: 'Bridge' },
      summary: {
        ru: 'Две независимые иерархии вместо их произведения: абстракция хранит реализацию.',
        en: 'Two independent hierarchies instead of their product: the abstraction holds an implementation.',
      },
      sources: [
        { title: 'Refactoring.Guru — Bridge', url: 'https://refactoring.guru/design-patterns/bridge' },
        { title: 'React — react-reconciler README', url: 'https://github.com/facebook/react/tree/main/packages/react-reconciler' },
      ],
      quiz: [
        {
          id: 'class-explosion',
          kind: 'single',
          prompt: {
            ru: 'Есть 3 вида уведомлений и 4 канала доставки. Сколько классов нужно при наследовании «каждый вид × каждый канал» и сколько с мостом (без базовых интерфейсов)?',
            en: 'There are 3 notification kinds and 4 delivery channels. How many classes does "every kind × every channel" inheritance need, and how many with Bridge (not counting base interfaces)?',
          },
          options: [
            { id: 'a', text: '12 / 7' },
            { id: 'b', text: '7 / 12' },
            { id: 'c', text: '12 / 12' },
            { id: 'd', text: '7 / 7' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Наследование даёт произведение измерений (3 × 4 = 12), мост — сумму (3 + 4 = 7), потому что виды и каналы развиваются в отдельных иерархиях.',
            en: 'Inheritance gives the product of the dimensions (3 × 4 = 12), Bridge gives the sum (3 + 4 = 7), because kinds and channels evolve in separate hierarchies.',
          },
          difficulty: 1,
        },
        {
          id: 'react-bridge',
          kind: 'single',
          prompt: { ru: 'Почему архитектуру React считают примером моста?', en: 'Why is React\'s architecture considered an example of Bridge?' },
          options: [
            { id: 'a', text: { ru: 'Модель компонентов (абстракция) работает с разными рендерерами (реализациями): DOM, Native, canvas', en: 'The component model (abstraction) works with different renderers (implementations): DOM, Native, canvas' } },
            { id: 'b', text: { ru: 'React использует наследование классов компонентов', en: 'React uses component class inheritance' } },
            { id: 'c', text: { ru: 'В React есть только один экземпляр стора', en: 'React has only one store instance' } },
            { id: 'd', text: { ru: 'JSX компилируется в вызовы функций', en: 'JSX compiles to function calls' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Reconciler общается с интерфейсом host config, поэтому одни и те же компоненты рисуются через `react-dom`, `react-native` или `ink`. Компиляция JSX и одиночки к мосту отношения не имеют.',
            en: 'The reconciler talks to a host-config interface, so the same components render through `react-dom`, `react-native` or `ink`. JSX compilation and singletons have nothing to do with Bridge.',
          },
          difficulty: 2,
        },
        {
          id: 'bridge-vs-strategy',
          kind: 'single',
          prompt: { ru: 'В чём главное отличие моста от стратегии, если формы кода почти совпадают?', en: 'What is the main difference between Bridge and Strategy if the code shapes nearly match?' },
          options: [
            { id: 'a', text: { ru: 'В намерении: мост — заранее принятое структурное решение о двух независимых измерениях, стратегия — подмена алгоритма', en: 'Intent: Bridge is an up-front structural decision about two independent dimensions; Strategy swaps an algorithm' } },
            { id: 'b', text: { ru: 'Стратегия всегда использует наследование', en: 'Strategy always uses inheritance' } },
            { id: 'c', text: { ru: 'Мост работает только с классами', en: 'Bridge only works with classes' } },
            { id: 'd', text: { ru: 'Отличий нет вообще', en: 'There is no difference at all' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Многие паттерны совпадают по форме («объект хранит другой объект и делегирует»), а различаются задачей. Стратегия может быть простой функцией, мост тоже реализуется без классов.',
            en: 'Many patterns share a shape ("an object holds another and delegates") and differ by purpose. Strategy can be a plain function, and Bridge can be implemented without classes too.',
          },
          difficulty: 2,
        },
        {
          id: 'bridge-examples',
          kind: 'multiple',
          prompt: { ru: 'Какие пары «абстракция — реализация» подходят для моста?', en: 'Which "abstraction — implementation" pairs suit Bridge?' },
          options: [
            { id: 'a', text: { ru: 'API графика — рендерер SVG/Canvas', en: 'Chart API — SVG/Canvas renderer' } },
            { id: 'b', text: { ru: 'Сервис черновиков — хранилище localStorage/IndexedDB', en: 'Drafts service — localStorage/IndexedDB storage' } },
            { id: 'c', text: { ru: 'API аналитики — вендор GA/Amplitude', en: 'Analytics API — GA/Amplitude vendor' } },
            { id: 'd', text: { ru: 'Кнопка — её текст', en: 'A button — its label text' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'В первых трёх парах обе стороны развиваются независимо и могут комбинироваться. Текст кнопки — просто данные (проп), а не иерархия реализаций.',
            en: 'In the first three pairs both sides evolve independently and can be combined. A button label is just data (a prop), not a hierarchy of implementations.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'bridge-notifier',
          title: { ru: 'Уведомления через мост', en: 'Notifications through a bridge' },
          description: {
            ru: 'Канал — объект с методом `deliver(title, body)`, возвращающим строку. Напишите `createNotifier(channel)` с методами `info(msg)` → `channel.deliver("Info", msg)` и `urgent(msg)` → `channel.deliver("URGENT", msg.toUpperCase())`, а также два канала: `toastChannel` (`deliver` → `"toast[<title>]: <body>"`) и `emailChannel` (`deliver` → `"email: <title> - <body>"`).',
            en: 'A channel is an object with `deliver(title, body)` returning a string. Write `createNotifier(channel)` with `info(msg)` → `channel.deliver("Info", msg)` and `urgent(msg)` → `channel.deliver("URGENT", msg.toUpperCase())`, plus two channels: `toastChannel` (`deliver` → `"toast[<title>]: <body>"`) and `emailChannel` (`deliver` → `"email: <title> - <body>"`).',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'const toastChannel = {};\nconst emailChannel = {};\n\nfunction createNotifier(channel) {\n  return {};\n}\n',
          solution:
            'const toastChannel = { deliver: (title, body) => "toast[" + title + "]: " + body };\nconst emailChannel = { deliver: (title, body) => "email: " + title + " - " + body };\n\nfunction createNotifier(channel) {\n  return {\n    info: (msg) => channel.deliver("Info", msg),\n    urgent: (msg) => channel.deliver("URGENT", msg.toUpperCase()),\n  };\n}\n',
          tests: `
test('kinds combine with channels', () => {
  expect(createNotifier(toastChannel).info('saved')).toBe('toast[Info]: saved');
  expect(createNotifier(emailChannel).urgent('down')).toBe('email: URGENT - DOWN');
  expect(createNotifier(toastChannel).urgent('x')).toBe('toast[URGENT]: X');
});

test('works with any channel', () => {
  const channel = { deliver: fn((t, b) => t + '|' + b) };
  expect(createNotifier(channel).info('hi')).toBe('Info|hi');
  expect(channel.deliver).toHaveBeenCalledWith('Info', 'hi');
});
`,
          hints: [
            { ru: 'Нотификатор не знает, какой канал ему дали, — только вызывает `deliver`.', en: 'The notifier does not know which channel it got — it only calls `deliver`.' },
          ],
        },
      ],
    },
    {
      id: 'composite',
      title: { ru: 'Компоновщик', en: 'Composite' },
      summary: {
        ru: 'Деревья, где лист и контейнер обрабатываются одинаково: классы, рекурсивные функции и рекурсивные компоненты.',
        en: 'Trees where leaves and containers are treated alike: classes, recursive functions and recursive components.',
      },
      sources: [
        { title: 'Refactoring.Guru — Composite', url: 'https://refactoring.guru/design-patterns/composite' },
        { title: 'Redux — Normalizing State Shape', url: 'https://redux.js.org/usage/structuring-reducers/normalizing-state-shape' },
      ],
      quiz: [
        {
          id: 'uniform',
          kind: 'single',
          prompt: { ru: 'Что даёт клиенту компоновщик?', en: 'What does Composite give the client?' },
          options: [
            { id: 'a', text: { ru: 'Одинаковое обращение с отдельным элементом и группой элементов', en: 'Uniform treatment of a single item and a group of items' } },
            { id: 'b', text: { ru: 'Гарантию единственного экземпляра дерева', en: 'A guarantee of a single tree instance' } },
            { id: 'c', text: { ru: 'Автоматическую нормализацию данных', en: 'Automatic data normalisation' } },
            { id: 'd', text: { ru: 'Ленивую загрузку узлов', en: 'Lazy loading of nodes' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Лист и контейнер реализуют один интерфейс, поэтому клиент вызывает `size()` или `render()` без проверок типа. Нормализация и ленивая загрузка — отдельные решения.',
            en: 'Leaf and container implement one interface, so the client calls `size()` or `render()` without type checks. Normalisation and lazy loading are separate decisions.',
          },
          difficulty: 1,
        },
        {
          id: 'sum-tree',
          kind: 'single',
          prompt: {
            ru: 'Что вернёт `total(tree)`?\n\n```js\nconst total = (n) => n.children ? n.children.reduce((s, c) => s + total(c), 0) : n.size;\nconst tree = { children: [{ size: 1 }, { children: [{ size: 2 }, { size: 3 }] }, { children: [] }] };\n```',
            en: 'What does `total(tree)` return?\n\n```js\nconst total = (n) => n.children ? n.children.reduce((s, c) => s + total(c), 0) : n.size;\nconst tree = { children: [{ size: 1 }, { children: [{ size: 2 }, { size: 3 }] }, { children: [] }] };\n```',
          },
          options: [
            { id: 'a', text: '6' },
            { id: 'b', text: '3' },
            { id: 'c', text: '`NaN`' },
            { id: 'd', text: '`undefined`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Рекурсия складывает 1 + (2 + 3) + 0: пустой контейнер даёт начальное значение `reduce`, то есть 0. `NaN` получился бы, если бы у пустого контейнера читали `size`.',
            en: 'The recursion adds 1 + (2 + 3) + 0: an empty container yields `reduce`\'s initial value, 0. `NaN` would appear only if `size` were read on the empty container.',
          },
          difficulty: 1,
        },
        {
          id: 'react-composite',
          kind: 'multiple',
          prompt: { ru: 'Где во фронтенде встречается компоновщик?', en: 'Where does Composite appear on the frontend?' },
          options: [
            { id: 'a', text: { ru: 'Дерево элементов React', en: 'The React element tree' } },
            { id: 'b', text: { ru: 'Рекурсивный компонент меню с подменю', en: 'A recursive menu component with submenus' } },
            { id: 'c', text: { ru: 'Вложенные группы полей формы с общей валидацией', en: 'Nested form field groups with shared validation' } },
            { id: 'd', text: { ru: 'Одиночный `setTimeout`', en: 'A single `setTimeout`' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Во всех трёх случаях узел-группа делегирует операцию детям и собирает результат. Таймер — не древовидная структура.',
            en: 'In all three cases a group node delegates the operation to its children and aggregates the result. A timer is not a tree structure.',
          },
          difficulty: 1,
        },
        {
          id: 'normalize',
          kind: 'single',
          prompt: { ru: 'Зачем в Redux дерево часто хранят нормализованным (`byId` + `childIds`)?', en: 'Why is a tree often stored normalised (`byId` + `childIds`) in Redux?' },
          options: [
            { id: 'a', text: { ru: 'Иммутабельное обновление глубокого узла не копирует весь путь, а поиск по id прямой', en: 'An immutable update of a deep node does not copy the whole path, and lookup by id is direct' } },
            { id: 'b', text: { ru: 'Redux запрещает вложенные объекты', en: 'Redux forbids nested objects' } },
            { id: 'c', text: { ru: 'Так дерево занимает меньше места в JSON', en: 'It makes the tree smaller in JSON' } },
            { id: 'd', text: { ru: 'Чтобы отключить рекурсию', en: 'To disable recursion' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Во вложенном дереве изменение листа требует копировать всех предков. В плоской структуре меняется одна запись, а родители держат только id. Redux вложенность не запрещает — это рекомендация.',
            en: 'In a nested tree, changing a leaf requires copying every ancestor. In a flat structure one record changes and parents hold only ids. Redux does not forbid nesting — it is a recommendation.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'composite-tree',
          title: { ru: 'Размер папки и путь к файлу', en: 'Folder size and file path' },
          description: {
            ru: 'Узел — либо файл `{ name, size }`, либо папка `{ name, children: [...] }`. Напишите `totalSize(node)` (сумма размеров всех файлов, пустая папка — `0`) и `findPath(node, name)` — массив имён от корня до первого узла с таким именем при обходе в глубину, или `null`.',
            en: 'A node is either a file `{ name, size }` or a folder `{ name, children: [...] }`. Write `totalSize(node)` (sum of all file sizes, an empty folder is `0`) and `findPath(node, name)` — an array of names from the root to the first node with that name in depth-first order, or `null`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function totalSize(node) {\n  return node.size;\n}\n\nfunction findPath(node, name) {\n  return null;\n}\n',
          solution:
            'function totalSize(node) {\n  if (!node.children) return node.size;\n  return node.children.reduce((sum, child) => sum + totalSize(child), 0);\n}\n\nfunction findPath(node, name, path = []) {\n  const here = [...path, node.name];\n  if (node.name === name) return here;\n  for (const child of node.children || []) {\n    const found = findPath(child, name, here);\n    if (found) return found;\n  }\n  return null;\n}\n',
          tests: `
const tree = {
  name: 'src',
  children: [
    { name: 'a.ts', size: 100 },
    { name: 'ui', children: [{ name: 'b.tsx', size: 50 }, { name: 'empty', children: [] }] },
    { name: 'c.ts', size: 7 },
  ],
};

test('sums nested sizes', () => {
  expect(totalSize(tree)).toBe(157);
  expect(totalSize({ name: 'x', children: [] })).toBe(0);
  expect(totalSize({ name: 'f', size: 3 })).toBe(3);
});

test('finds a path', () => {
  expect(findPath(tree, 'b.tsx')).toEqual(['src', 'ui', 'b.tsx']);
  expect(findPath(tree, 'src')).toEqual(['src']);
  expect(findPath(tree, 'empty')).toEqual(['src', 'ui', 'empty']);
});

test('returns null when missing', () => {
  expect(findPath(tree, 'nope')).toBeNull();
});
`,
          hints: [
            { ru: 'Различайте файл и папку по наличию `children`.', en: 'Tell a file from a folder by the presence of `children`.' },
          ],
        },
      ],
    },
    {
      id: 'decorator-proxy',
      title: { ru: 'Декоратор и заместитель', en: 'Decorator and Proxy' },
      summary: {
        ru: 'Обёртки с тем же интерфейсом: функции высшего порядка для поведения и `Proxy` для контроля доступа.',
        en: 'Wrappers with the same interface: higher-order functions for behaviour and `Proxy` for access control.',
      },
      sources: [
        { title: 'Refactoring.Guru — Decorator', url: 'https://refactoring.guru/design-patterns/decorator' },
        { title: 'Refactoring.Guru — Proxy', url: 'https://refactoring.guru/design-patterns/proxy' },
        { title: 'MDN — Proxy', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy' },
        { title: 'patterns.dev — Proxy Pattern', url: 'https://www.patterns.dev/vanilla/proxy-pattern' },
      ],
      quiz: [
        {
          id: 'common-trait',
          kind: 'single',
          prompt: { ru: 'Что общего у декоратора и заместителя?', en: 'What do Decorator and Proxy have in common?' },
          options: [
            { id: 'a', text: { ru: 'Оба сохраняют интерфейс обёрнутого объекта', en: 'Both keep the interface of the wrapped object' } },
            { id: 'b', text: { ru: 'Оба меняют интерфейс на целевой', en: 'Both change the interface into a target one' } },
            { id: 'c', text: { ru: 'Оба создают семейства объектов', en: 'Both create families of objects' } },
            { id: 'd', text: { ru: 'Оба запрещают прямой доступ к подсистеме', en: 'Both forbid direct access to the subsystem' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Клиент не видит разницы между оригиналом и обёрткой — в этом суть обоих паттернов. Смена интерфейса — адаптер, семейства — абстрактная фабрика.',
            en: 'The client cannot tell the original from the wrapper — that is the essence of both. Changing the interface is Adapter; families are Abstract Factory.',
          },
          difficulty: 1,
        },
        {
          id: 'order-matters',
          kind: 'single',
          prompt: {
            ru: 'Почему `retry(memoize(fetchUser), 3)` — плохой порядок?',
            en: 'Why is `retry(memoize(fetchUser), 3)` a bad order?',
          },
          options: [
            { id: 'a', text: { ru: '`memoize` закэширует отклонённый промис, и повторы получат ту же ошибку из кэша', en: '`memoize` caches the rejected promise, so retries get the same error from cache' } },
            { id: 'b', text: { ru: '`retry` не умеет работать с промисами', en: '`retry` cannot work with promises' } },
            { id: 'c', text: { ru: 'Декораторы нельзя комбинировать', en: 'Decorators cannot be combined' } },
            { id: 'd', text: { ru: 'Порядок декораторов ни на что не влияет', en: 'The order of decorators does not matter' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Внутренний декоратор видит вызов первым по пути к оригиналу. Если `memoize` внутри, неудачный результат кэшируется до повтора. `memoize(retry(fetchUser, 3))` кэширует только итог.',
            en: 'The inner decorator is closest to the original. With `memoize` inside, a failed result is cached before retrying. `memoize(retry(fetchUser, 3))` caches only the final result.',
          },
          difficulty: 2,
        },
        {
          id: 'proxy-traps',
          kind: 'multiple',
          prompt: { ru: 'Какие ловушки (traps) поддерживает встроенный `Proxy`?', en: 'Which traps does the built-in `Proxy` support?' },
          options: [
            { id: 'a', text: '`get`' },
            { id: 'b', text: '`set`' },
            { id: 'c', text: '`has`' },
            { id: 'd', text: '`render`' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: '`get`, `set`, `has`, `deleteProperty`, `apply`, `construct` и другие перехватывают базовые операции языка. `render` — не операция языка, такой ловушки нет.',
            en: '`get`, `set`, `has`, `deleteProperty`, `apply`, `construct` and others intercept fundamental language operations. `render` is not a language operation; there is no such trap.',
          },
          difficulty: 1,
        },
        {
          id: 'proxy-reactivity',
          kind: 'single',
          prompt: { ru: 'Как Vue 3 и MobX используют `Proxy`?', en: 'How do Vue 3 and MobX use `Proxy`?' },
          options: [
            { id: 'a', text: { ru: '`get` запоминает, кто прочитал свойство, `set` оповещает подписчиков', en: '`get` records who read a property, `set` notifies subscribers' } },
            { id: 'b', text: { ru: 'Для глубокого клонирования состояния', en: 'For deep cloning of state' } },
            { id: 'c', text: { ru: 'Для компиляции шаблонов', en: 'For compiling templates' } },
            { id: 'd', text: { ru: 'Для сериализации в JSON', en: 'For JSON serialisation' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Реактивность построена на перехвате чтения и записи: отслеживание зависимостей в `get` и запуск эффектов в `set`. Клонирование и компиляция шаблонов решаются другими средствами.',
            en: 'Reactivity is built on intercepting reads and writes: dependency tracking in `get` and triggering effects in `set`. Cloning and template compilation are handled by other means.',
          },
          difficulty: 2,
        },
        {
          id: 'which-one',
          kind: 'single',
          prompt: {
            ru: 'Обёртка создаёт тяжёлый объект редактора только при первом обращении к нему и проверяет права пользователя. Это скорее…',
            en: 'A wrapper creates a heavy editor object only on first access and checks the user\'s permissions. This is rather…',
          },
          options: [
            { id: 'a', text: { ru: 'Заместитель (виртуальный и защищающий)', en: 'A Proxy (virtual and protection)' } },
            { id: 'b', text: { ru: 'Декоратор', en: 'A Decorator' } },
            { id: 'c', text: { ru: 'Фасад', en: 'A Facade' } },
            { id: 'd', text: { ru: 'Легковес', en: 'A Flyweight' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Ленивое создание и контроль доступа, где обёртка управляет жизненным циклом объекта, — классические виды заместителя. Декоратор добавляет поведение и не управляет созданием.',
            en: 'Lazy creation and access control, with the wrapper managing the object\'s lifecycle, are classic Proxy kinds. A Decorator adds behaviour and does not manage creation.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'memoize-retry',
          title: { ru: 'Декораторы memoize и retry', en: 'memoize and retry decorators' },
          description: {
            ru: 'Напишите два декоратора. `memoize(fn, keyOf = (...args) => JSON.stringify(args))` кэширует результат по ключу и не вызывает `fn` повторно для того же ключа. `retry(fn, attempts)` возвращает async-функцию, которая вызывает `await fn(...args)` до `attempts` раз и возвращает первый успешный результат; если все попытки провалились, отклоняется последней ошибкой. Оба передают все аргументы.',
            en: 'Write two decorators. `memoize(fn, keyOf = (...args) => JSON.stringify(args))` caches the result by key and does not call `fn` again for the same key. `retry(fn, attempts)` returns an async function that calls `await fn(...args)` up to `attempts` times and returns the first successful result; if all attempts fail, it rejects with the last error. Both pass all arguments through.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function memoize(fn, keyOf) {\n  return fn;\n}\n\nfunction retry(fn, attempts) {\n  return fn;\n}\n',
          solution:
            'function memoize(fn, keyOf = (...args) => JSON.stringify(args)) {\n  const cache = new Map();\n  return (...args) => {\n    const key = keyOf(...args);\n    if (!cache.has(key)) cache.set(key, fn(...args));\n    return cache.get(key);\n  };\n}\n\nfunction retry(fn, attempts) {\n  return async (...args) => {\n    let lastError;\n    for (let i = 0; i < attempts; i++) {\n      try {\n        return await fn(...args);\n      } catch (error) {\n        lastError = error;\n      }\n    }\n    throw lastError;\n  };\n}\n',
          tests: `
test('memoize caches by arguments', () => {
  const add = fn((a, b) => a + b);
  const m = memoize(add);
  expect(m(1, 2)).toBe(3);
  expect(m(1, 2)).toBe(3);
  expect(m(2, 2)).toBe(4);
  expect(add).toHaveBeenCalledTimes(2);
});

test('memoize accepts a key function', () => {
  const load = fn((user) => user.name.toUpperCase());
  const m = memoize(load, (user) => user.id);
  m({ id: 1, name: 'a' });
  expect(m({ id: 1, name: 'other' })).toBe('A');
  expect(load).toHaveBeenCalledTimes(1);
});

test('retry succeeds after failures', async () => {
  let calls = 0;
  const flaky = async (x) => {
    calls++;
    if (calls < 3) throw new Error('fail ' + calls);
    return x * 2;
  };
  expect(await retry(flaky, 3)(21)).toBe(42);
  expect(calls).toBe(3);
});

test('retry rejects with the last error', async () => {
  const broken = fn(async () => { throw new Error('nope'); });
  await expect(retry(broken, 2)()).rejects.toHaveProperty('message', 'nope');
  expect(broken).toHaveBeenCalledTimes(2);
});
`,
          hints: [
            { ru: 'Для `memoize` используйте `Map` и проверку `has`, чтобы кэшировать и `undefined`.', en: 'For `memoize` use a `Map` and a `has` check so that `undefined` is cached too.' },
          ],
        },
        {
          id: 'validation-proxy',
          title: { ru: 'Валидирующий Proxy', en: 'Validating Proxy' },
          description: {
            ru: 'Напишите `createValidated(target, schema)` на встроенном `Proxy`. `schema` — объект `ключ → (value) => boolean`. Запись свойства, для которого есть проверка и она вернула `false`, бросает `TypeError` с текстом `Invalid value for <key>`, и значение не записывается. Свойства без проверки записываются свободно. Чтение работает как обычно, и изменения видны в `target`.',
            en: 'Write `createValidated(target, schema)` using the built-in `Proxy`. `schema` is an object `key → (value) => boolean`. Setting a property whose check exists and returns `false` throws a `TypeError` with the message `Invalid value for <key>`, and the value is not written. Properties without a check are written freely. Reads work as usual, and changes are visible on `target`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function createValidated(target, schema) {\n  return target;\n}\n',
          solution:
            'function createValidated(target, schema) {\n  return new Proxy(target, {\n    set(obj, key, value, receiver) {\n      const check = schema[key];\n      if (check && !check(value)) throw new TypeError("Invalid value for " + String(key));\n      return Reflect.set(obj, key, value, receiver);\n    },\n  });\n}\n',
          tests: `
const schema = { age: (v) => Number.isInteger(v) && v >= 0, email: (v) => typeof v === 'string' && v.includes('@') };

test('valid values are written', () => {
  const target = {};
  const user = createValidated(target, schema);
  user.age = 30;
  user.email = 'a@b.c';
  expect(user.age).toBe(30);
  expect(target.email).toBe('a@b.c');
});

test('invalid values throw and are not written', () => {
  const user = createValidated({ age: 1 }, schema);
  expect(() => { user.age = -5; }).toThrow(TypeError);
  expect(() => { user.email = 'nope'; }).toThrow('Invalid value for email');
  expect(user.age).toBe(1);
});

test('unchecked keys are free', () => {
  const user = createValidated({}, schema);
  user.nickname = 42;
  expect(user.nickname).toBe(42);
});

test('uses the built-in Proxy', () => {
  expect(source).toMatch(/new\\s+Proxy/);
});
`,
          hints: [
            { ru: 'В ловушке `set` вызовите `Reflect.set(obj, key, value, receiver)` после проверки.', en: 'In the `set` trap call `Reflect.set(obj, key, value, receiver)` after the check.' },
          ],
        },
      ],
    },
    {
      id: 'flyweight',
      title: { ru: 'Легковес', en: 'Flyweight' },
      summary: {
        ru: 'Разделение общего неизменяемого состояния между множеством объектов: иконки, глифы, виртуализация списков.',
        en: 'Sharing common immutable state between many objects: icons, glyphs, list virtualization.',
      },
      sources: [
        { title: 'Refactoring.Guru — Flyweight', url: 'https://refactoring.guru/design-patterns/flyweight' },
        { title: 'patterns.dev — Flyweight Pattern', url: 'https://www.patterns.dev/vanilla/flyweight-pattern' },
      ],
      quiz: [
        {
          id: 'intrinsic',
          kind: 'single',
          prompt: { ru: 'Что относится к внутреннему (intrinsic) состоянию маркера на карте?', en: 'What belongs to the intrinsic state of a map marker?' },
          options: [
            { id: 'a', text: { ru: 'Картинка иконки для данного вида маркера', en: 'The icon image for this marker kind' } },
            { id: 'b', text: { ru: 'Координаты маркера', en: 'The marker coordinates' } },
            { id: 'c', text: { ru: 'Подпись конкретной точки', en: 'The label of a particular point' } },
            { id: 'd', text: { ru: 'Признак «выбран пользователем»', en: 'The "selected by the user" flag' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Внутреннее состояние общее для многих объектов и не меняется — картинка вида маркера. Координаты, подпись и выделение уникальны для каждой точки, это внешнее состояние.',
            en: 'Intrinsic state is shared by many objects and does not change — the image of a marker kind. Coordinates, label and selection are unique per point; that is extrinsic state.',
          },
          difficulty: 1,
        },
        {
          id: 'immutable',
          kind: 'single',
          prompt: { ru: 'Почему легковес должен быть неизменяемым?', en: 'Why must a flyweight be immutable?' },
          options: [
            { id: 'a', text: { ru: 'Его разделяют многие контексты, и изменение затронет их всех', en: 'Many contexts share it, so a change would affect all of them' } },
            { id: 'b', text: { ru: 'Иначе его нельзя положить в `Map`', en: 'Otherwise it cannot be stored in a `Map`' } },
            { id: 'c', text: { ru: 'Этого требует сборщик мусора', en: 'The garbage collector requires it' } },
            { id: 'd', text: { ru: 'Не должен, это необязательно', en: 'It need not be; it is optional' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Один объект стоит за тысячами контекстов. Если один из них изменит общее состояние, поменяются все. `Map` и сборщик мусора к изменяемости равнодушны.',
            en: 'One object stands behind thousands of contexts. If one of them changes shared state, all of them change. `Map` and the garbage collector do not care about mutability.',
          },
          difficulty: 1,
        },
        {
          id: 'virtualization',
          kind: 'single',
          prompt: { ru: 'Как виртуализация списков (react-window) связана с легковесом?', en: 'How is list virtualization (react-window) related to Flyweight?' },
          options: [
            { id: 'a', text: { ru: 'Небольшой пул DOM-узлов строк переиспользуется для разных данных при прокрутке', en: 'A small pool of row DOM nodes is reused for different data while scrolling' } },
            { id: 'b', text: { ru: 'Все 100 000 строк создаются заранее и кэшируются', en: 'All 100,000 rows are created up front and cached' } },
            { id: 'c', text: { ru: 'Строки клонируются через `structuredClone`', en: 'Rows are cloned with `structuredClone`' } },
            { id: 'd', text: { ru: 'Связи нет', en: 'There is no relation' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Тяжёлая часть (DOM-узлы) разделяется, а данные строки передаются как внешнее состояние. Создание всех строк заранее — как раз то, чего виртуализация избегает.',
            en: 'The heavy part (DOM nodes) is shared, and row data is passed as extrinsic state. Creating all rows up front is exactly what virtualization avoids.',
          },
          difficulty: 2,
        },
        {
          id: 'vs-singleton',
          kind: 'multiple',
          prompt: { ru: 'Какие утверждения о легковесе верны?', en: 'Which statements about Flyweight are true?' },
          options: [
            { id: 'a', text: { ru: 'Фабрика легковесов хранит много общих экземпляров, по одному на ключ', en: 'A flyweight factory holds many shared instances, one per key' } },
            { id: 'b', text: { ru: 'Он меняет память на сложность кода', en: 'It trades memory for code complexity' } },
            { id: 'c', text: { ru: 'Применять стоит после измерений, показавших проблему памяти', en: 'It should be applied after measurements show a memory problem' } },
            { id: 'd', text: { ru: 'Это то же самое, что одиночка', en: 'It is the same as Singleton' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Одиночка — один экземпляр на приложение, легковес — пул неизменяемых экземпляров по ключам. Разделение состояния усложняет код, поэтому оправдано только при реальной проблеме памяти.',
            en: 'Singleton is one instance per app; Flyweight is a pool of immutable instances by key. Splitting state complicates code, so it is justified only by a real memory problem.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'flyweight-icons',
          title: { ru: 'Фабрика иконок-легковесов', en: 'Flyweight icon factory' },
          description: {
            ru: 'Напишите `createIconFactory(load)`. `get(name)` возвращает общий замороженный объект `{ name, svg: load(name) }`: для одного имени — тот же объект, `load` вызывается один раз на имя. `count()` возвращает число созданных легковесов. Затем `placeMarkers(points, factory)` для точек `{ x, y, kind }` возвращает контексты `{ x, y, icon }`, где `icon` — легковес из фабрики.',
            en: 'Write `createIconFactory(load)`. `get(name)` returns a shared frozen object `{ name, svg: load(name) }`: the same object for the same name, and `load` is called once per name. `count()` returns the number of flyweights created. Then `placeMarkers(points, factory)` for points `{ x, y, kind }` returns contexts `{ x, y, icon }`, where `icon` is the flyweight from the factory.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function createIconFactory(load) {\n  return {\n    get(name) {\n      return { name, svg: load(name) };\n    },\n    count() {\n      return 0;\n    },\n  };\n}\n\nfunction placeMarkers(points, factory) {\n  return [];\n}\n',
          solution:
            'function createIconFactory(load) {\n  const cache = new Map();\n  return {\n    get(name) {\n      if (!cache.has(name)) cache.set(name, Object.freeze({ name, svg: load(name) }));\n      return cache.get(name);\n    },\n    count() {\n      return cache.size;\n    },\n  };\n}\n\nfunction placeMarkers(points, factory) {\n  return points.map((p) => ({ x: p.x, y: p.y, icon: factory.get(p.kind) }));\n}\n',
          tests: `
test('shares one object per name', () => {
  const load = fn((name) => '<svg>' + name + '</svg>');
  const factory = createIconFactory(load);
  const a = factory.get('cafe');
  const b = factory.get('cafe');
  expect(a).toBe(b);
  expect(a.svg).toBe('<svg>cafe</svg>');
  expect(load).toHaveBeenCalledTimes(1);
});

test('flyweights are frozen', () => {
  const icon = createIconFactory(() => 'x').get('bar');
  expect(Object.isFrozen(icon)).toBe(true);
});

test('many markers, few icons', () => {
  const factory = createIconFactory((n) => n);
  const points = Array.from({ length: 1000 }, (_, i) => ({ x: i, y: -i, kind: ['cafe', 'bar', 'shop'][i % 3] }));
  const markers = placeMarkers(points, factory);
  expect(markers).toHaveLength(1000);
  expect(markers[4]).toEqual({ x: 4, y: -4, icon: factory.get('bar') });
  expect(markers[0].icon).toBe(markers[3].icon);
  expect(factory.count()).toBe(3);
});
`,
          hints: [
            { ru: 'Кэш `Map` по имени и `Object.freeze` для созданного объекта.', en: 'A `Map` cache by name and `Object.freeze` for the created object.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'wrapper-intent',
      kind: 'single',
      prompt: {
        ru: 'Есть функция `fetchOrders()`. Нужно: (1) отдавать UI заказы в форме `{ id, total }` вместо `{ order_id, sum }`; (2) логировать каждый вызов, не меняя сигнатуру. Какие паттерны подходят?',
        en: 'There is `fetchOrders()`. You need to (1) give the UI orders as `{ id, total }` instead of `{ order_id, sum }`; (2) log every call without changing the signature. Which patterns fit?',
      },
      options: [
        { id: 'a', text: { ru: '(1) адаптер, (2) декоратор', en: '(1) Adapter, (2) Decorator' } },
        { id: 'b', text: { ru: '(1) декоратор, (2) адаптер', en: '(1) Decorator, (2) Adapter' } },
        { id: 'c', text: { ru: '(1) фасад, (2) легковес', en: '(1) Facade, (2) Flyweight' } },
        { id: 'd', text: { ru: '(1) мост, (2) компоновщик', en: '(1) Bridge, (2) Composite' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Перевод формы данных под ожидаемый контракт — адаптер. Добавление поведения при том же интерфейсе — декоратор. Фасад упрощает подсистему, легковес экономит память.',
        en: 'Translating the data shape to the expected contract is Adapter. Adding behaviour with the same interface is Decorator. Facade simplifies a subsystem; Flyweight saves memory.',
      },
      difficulty: 1,
    },
    {
      id: 'same-interface',
      kind: 'multiple',
      prompt: { ru: 'Какие паттерны сохраняют интерфейс объекта, который оборачивают?', en: 'Which patterns keep the interface of the object they wrap?' },
      options: [
        { id: 'a', text: { ru: 'Декоратор', en: 'Decorator' } },
        { id: 'b', text: { ru: 'Заместитель', en: 'Proxy' } },
        { id: 'c', text: { ru: 'Адаптер', en: 'Adapter' } },
        { id: 'd', text: { ru: 'Фасад', en: 'Facade' } },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: 'Декоратор и заместитель прозрачны для клиента. Адаптер меняет интерфейс на целевой, фасад вводит новый упрощённый интерфейс.',
        en: 'Decorator and Proxy are transparent to the client. Adapter changes the interface to a target one; Facade introduces a new simplified interface.',
      },
      difficulty: 1,
    },
    {
      id: 'tree-of-wrappers',
      kind: 'single',
      prompt: {
        ru: 'Дерево меню рисуется рекурсивным компонентом, а каждая иконка пункта берётся из общего кэша по имени. Какие паттерны здесь сочетаются?',
        en: 'A menu tree is rendered by a recursive component, and each item icon comes from a shared cache by name. Which patterns combine here?',
      },
      options: [
        { id: 'a', text: { ru: 'Компоновщик и легковес', en: 'Composite and Flyweight' } },
        { id: 'b', text: { ru: 'Мост и адаптер', en: 'Bridge and Adapter' } },
        { id: 'c', text: { ru: 'Фасад и заместитель', en: 'Facade and Proxy' } },
        { id: 'd', text: { ru: 'Декоратор и мост', en: 'Decorator and Bridge' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Рекурсивное единообразное обращение к пунктам и подменю — компоновщик; общие неизменяемые иконки по ключу — легковес.',
        en: 'Recursive uniform treatment of items and submenus is Composite; shared immutable icons by key is Flyweight.',
      },
      difficulty: 1,
    },
  ],
};
