import type { SectionDef } from '../../../types';

export const memory: SectionDef = {
  id: 'memory',
  title: { ru: 'Память и сборка мусора', en: 'Memory and garbage collection' },
  summary: {
    ru: 'Достижимость и mark-and-sweep, поколения в V8, типичные утечки и их поиск, WeakMap, WeakSet, WeakRef и FinalizationRegistry.',
    en: 'Reachability and mark-and-sweep, generations in V8, typical leaks and how to find them, WeakMap, WeakSet, WeakRef and FinalizationRegistry.',
  },
  articles: [
    {
      id: 'garbage-collection',
      title: { ru: 'Сборка мусора', en: 'Garbage collection' },
      summary: {
        ru: 'Корни и достижимость, почему подсчёт ссылок не справляется с циклами, mark-and-sweep, поколения, что можно контролировать.',
        en: 'Roots and reachability, why reference counting fails on cycles, mark-and-sweep, generations, what you can control.',
      },
      sources: [
        { title: 'MDN — Memory management', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Memory_management' },
        { title: 'javascript.info — Garbage collection', url: 'https://javascript.info/garbage-collection' },
        { title: 'V8 blog — Trash talk: the Orinoco garbage collector', url: 'https://v8.dev/blog/trash-talk' },
      ],
      quiz: [
        {
          id: 'reachable',
          kind: 'single',
          prompt: {
            ru: 'После выполнения кода какой объект может быть собран?\n\n```js\nlet a = { name: \'A\' };\nlet b = { name: \'B\', ref: a };\na = null;\n```',
            en: 'After this code runs, which object can be collected?\n\n```js\nlet a = { name: \'A\' };\nlet b = { name: \'B\', ref: a };\na = null;\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Объект A', en: 'Object A' } },
            { id: 'b', text: { ru: 'Объект B', en: 'Object B' } },
            { id: 'c', text: { ru: 'Ни один', en: 'Neither' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'B достижим через переменную `b`, а A — через свойство `b.ref`. Обнуление `a` убрало лишь одну из ссылок на A.',
            en: 'B is reachable through the variable `b`, and A through the property `b.ref`. Setting `a` to `null` removed only one of the references to A.',
          },
          difficulty: 1,
        },
        {
          id: 'cycle-collection',
          kind: 'single',
          prompt: {
            ru: 'Два объекта ссылаются друг на друга, и больше на них никто не ссылается. Что сделает современный движок?',
            en: 'Two objects reference each other and nothing else references them. What does a modern engine do?',
          },
          options: [
            { id: 'a', text: { ru: 'Может собрать оба: они недостижимы от корней', en: 'It can collect both: they are unreachable from the roots' } },
            { id: 'b', text: { ru: 'Никогда их не соберёт, потому что у каждого есть ссылка', en: 'It never collects them because each has a reference' } },
            { id: 'c', text: { ru: 'Бросит ошибку о циклической ссылке', en: 'It throws a circular reference error' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Трассирующий сборщик ищет объекты, достижимые от корней; недостижимый цикл — мусор. Утечка была бы при подсчёте ссылок, где у каждого объекта счётчик остаётся равным единице.',
            en: 'A tracing collector looks for objects reachable from the roots; an unreachable cycle is garbage. Reference counting would leak it, because each object\'s count stays at one.',
          },
          difficulty: 1,
        },
        {
          id: 'roots',
          kind: 'multiple',
          prompt: {
            ru: 'Что удерживает объект в памяти (делает его достижимым)?',
            en: 'What keeps an object in memory (makes it reachable)?',
          },
          options: [
            { id: 'a', text: { ru: 'Ссылка из замыкания активного `setInterval`', en: 'A reference from the closure of an active `setInterval`' } },
            { id: 'b', text: { ru: 'Ссылка из глобальной переменной', en: 'A reference from a global variable' } },
            { id: 'c', text: { ru: 'Ключ в `WeakMap`, на который больше никто не ссылается', en: 'A `WeakMap` key that nothing else references' } },
            { id: 'd', text: { ru: 'Обработчик события на элементе, который остаётся в документе', en: 'An event listener on an element that stays in the document' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Активные таймеры, глобальные переменные и обработчики на живых узлах — корни или достижимы от них. `WeakMap` держит ключи слабо и сама по себе объект не удерживает.',
            en: 'Active timers, globals and listeners on live nodes are roots or reachable from them. A `WeakMap` holds its keys weakly and does not keep an object alive on its own.',
          },
          difficulty: 2,
        },
        {
          id: 'null-assignment',
          kind: 'single',
          prompt: {
            ru: 'Когда присваивание `null` действительно помогает освободить память?',
            en: 'When does assigning `null` actually help free memory?',
          },
          options: [
            { id: 'a', text: { ru: 'Когда переменная долгоживущая (глобальная, на уровне модуля, в живом замыкании) и держит последнюю ссылку', en: 'When the variable is long-lived (global, module-level, in a live closure) and holds the last reference' } },
            { id: 'b', text: { ru: 'Всегда в конце любой функции', en: 'Always at the end of any function' } },
            { id: 'c', text: { ru: 'Оно сразу запускает сборку мусора', en: 'It triggers garbage collection immediately' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Локальная переменная и так перестаёт быть корнем после выхода из функции. `null` нужен для переменных, которые живут дольше, чем нужны их значения. Запустить сборку из стандартного JavaScript нельзя.',
            en: 'A local variable stops being a root anyway once the function returns. `null` matters for variables that outlive the need for their values. Standard JavaScript cannot trigger a collection.',
          },
          difficulty: 2,
        },
        {
          id: 'generational',
          kind: 'multiple',
          prompt: {
            ru: 'Что верно про сборщик мусора V8?',
            en: 'What is true about the V8 garbage collector?',
          },
          options: [
            { id: 'a', text: { ru: 'Новые объекты попадают в молодое поколение, которое собирается часто', en: 'New objects go to the young generation, which is collected often' } },
            { id: 'b', text: { ru: 'Часть работы выполняется во вспомогательных потоках', en: 'Part of the work runs on helper threads' } },
            { id: 'c', text: { ru: 'Объекты освобождаются сразу, как только становятся недостижимыми', en: 'Objects are freed the moment they become unreachable' } },
            { id: 'd', text: { ru: 'Пометку можно дробить на шаги, чтобы сократить паузы', en: 'Marking can be split into steps to shorten pauses' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'V8 делит кучу на поколения, использует инкрементальную, параллельную и конкурентную сборку. Освобождение происходит при очередной сборке, а не в момент потери последней ссылки.',
            en: 'V8 splits the heap into generations and uses incremental, parallel and concurrent collection. Memory is freed at the next collection, not at the moment the last reference disappears.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'mark-and-sweep',
          title: { ru: 'Симуляция mark-and-sweep', en: 'Simulate mark-and-sweep' },
          description: {
            ru: 'Напишите `collectGarbage(heap, roots)`. `heap` — объект «id → массив id, на которые ссылается объект», `roots` — массив id корней. Верните отсортированный массив id, которые недостижимы от корней (их соберёт mark-and-sweep). Циклы между недостижимыми объектами тоже должны собираться, а ссылки на отсутствующие в `heap` id — игнорироваться.',
            en: 'Write `collectGarbage(heap, roots)`. `heap` is an object "id → array of ids the object references", `roots` is an array of root ids. Return the sorted array of ids unreachable from the roots (the ones mark-and-sweep would free). Cycles among unreachable objects must be collected too, and references to ids missing from `heap` are ignored.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: `function collectGarbage(heap, roots) {
  const referenced = new Set(Object.values(heap).flat());
  return Object.keys(heap).filter((id) => !referenced.has(id) && !roots.includes(id)).sort();
}
`,
          solution: `function collectGarbage(heap, roots) {
  const marked = new Set();
  const stack = roots.filter((id) => id in heap);
  while (stack.length > 0) {
    const id = stack.pop();
    if (marked.has(id)) continue;
    marked.add(id);
    for (const ref of heap[id]) if (ref in heap && !marked.has(ref)) stack.push(ref);
  }
  return Object.keys(heap).filter((id) => !marked.has(id)).sort();
}
`,
          tests: `
test('keeps everything reachable from roots', () => {
  const heap = { window: ['app'], app: ['store', 'view'], store: [], view: ['store'], old: [] };
  expect(collectGarbage(heap, ['window'])).toEqual(['old']);
});

test('collects unreachable cycles', () => {
  const heap = { root: ['a'], a: [], x: ['y'], y: ['x'] };
  expect(collectGarbage(heap, ['root'])).toEqual(['x', 'y']);
});

test('handles cycles that include reachable objects', () => {
  const heap = { root: ['a'], a: ['b'], b: ['a'] };
  expect(collectGarbage(heap, ['root'])).toEqual([]);
});

test('ignores dangling references and multiple roots', () => {
  const heap = { r1: ['ghost'], r2: ['c'], c: [], lost: ['c'] };
  expect(collectGarbage(heap, ['r1', 'r2'])).toEqual(['lost']);
});
`,
          hints: [
            {
              ru: 'Фаза пометки — обход графа от корней (стек или рекурсия) с множеством помеченных; фаза очистки — всё непомеченное.',
              en: 'The mark phase is a graph traversal from the roots (a stack or recursion) with a set of marked ids; the sweep phase is everything unmarked.',
            },
          ],
        },
      ],
    },
    {
      id: 'memory-leaks',
      title: { ru: 'Утечки памяти', en: 'Memory leaks' },
      summary: {
        ru: 'Что такое утечка при сборке мусора, типичные источники в SPA, профилактика и поиск через снимки кучи.',
        en: 'What a leak is under garbage collection, typical sources in SPAs, prevention and finding leaks with heap snapshots.',
      },
      sources: [
        { title: 'Chrome DevTools — Fix memory problems', url: 'https://developer.chrome.com/docs/devtools/memory-problems' },
        { title: 'MDN — Memory management', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Memory_management' },
        { title: 'MDN — EventTarget.addEventListener: signal', url: 'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener#signal' },
      ],
      quiz: [
        {
          id: 'leak-definition',
          kind: 'single',
          prompt: {
            ru: 'Что такое утечка памяти в JavaScript?',
            en: 'What is a memory leak in JavaScript?',
          },
          options: [
            { id: 'a', text: { ru: 'Память, которая остаётся достижимой, хотя программе она больше не нужна', en: 'Memory that stays reachable although the program no longer needs it' } },
            { id: 'b', text: { ru: 'Ошибка сборщика мусора, который не освобождает недостижимые объекты', en: 'A garbage collector bug that fails to free unreachable objects' } },
            { id: 'c', text: { ru: 'Любой рост кучи во время работы приложения', en: 'Any growth of the heap while the application runs' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Сборщик освобождает недостижимое, и делает это правильно. Утечка — это забытая ссылка, которая держит ненужные данные достижимыми. Временный рост кучи, который потом возвращается к исходному уровню, — норма.',
            en: 'The collector frees what is unreachable and does it correctly. A leak is a forgotten reference that keeps unneeded data reachable. Temporary heap growth that returns to the baseline is normal.',
          },
          difficulty: 1,
        },
        {
          id: 'leak-sources',
          kind: 'multiple',
          prompt: {
            ru: 'Что из этого приводит к утечке при многократном монтировании и размонтировании компонента?',
            en: 'Which of these leak when a component is mounted and unmounted many times?',
          },
          options: [
            { id: 'a', text: { ru: '`window.addEventListener(\'resize\', handler)` без снятия', en: '`window.addEventListener(\'resize\', handler)` without removal' } },
            { id: 'b', text: { ru: '`setInterval` без `clearInterval`', en: '`setInterval` without `clearInterval`' } },
            { id: 'c', text: { ru: 'Локальная переменная с большим массивом внутри обработчика клика', en: 'A local variable holding a large array inside a click handler' } },
            { id: 'd', text: { ru: 'Запись в глобальную `Map` с ключом-идентификатором без удаления', en: 'An entry in a global `Map` keyed by an id that is never removed' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Обработчик на `window`, активный интервал и запись в глобальной `Map` достижимы от корней и держат свои замыкания и данные. Локальная переменная обработчика перестаёт быть достижимой после его завершения.',
            en: 'A listener on `window`, an active interval and an entry in a global `Map` are reachable from roots and keep their closures and data. A handler\'s local variable becomes unreachable once the handler returns.',
          },
          difficulty: 1,
        },
        {
          id: 'detached-dom',
          kind: 'single',
          prompt: {
            ru: 'Список удалён из DOM через `list.remove()`, но ссылка на него осталась в массиве `cachedNodes`. Что происходит?',
            en: 'A list was removed from the DOM with `list.remove()`, but a reference stays in the `cachedNodes` array. What happens?',
          },
          options: [
            { id: 'a', text: { ru: 'Узел и всё его поддерево остаются в памяти как отсоединённый DOM', en: 'The node and its whole subtree stay in memory as detached DOM' } },
            { id: 'b', text: { ru: 'Браузер освобождает узел, а в массиве остаётся `null`', en: 'The browser frees the node and the array holds `null`' } },
            { id: 'c', text: { ru: 'Освобождаются только дочерние узлы', en: 'Only the child nodes are freed' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Удаление из документа не уничтожает узел: пока на него ссылается массив, узел достижим, а через ссылки на детей — и всё поддерево. В снимке кучи такие узлы помечены как «Detached».',
            en: 'Removing a node from the document does not destroy it: while the array references it, it is reachable, and through child references so is the whole subtree. Heap snapshots mark such nodes as "Detached".',
          },
          difficulty: 2,
        },
        {
          id: 'find-retainer',
          kind: 'single',
          prompt: {
            ru: 'Как в Chrome DevTools понять, почему объект не освобождается?',
            en: 'How do you find out in Chrome DevTools why an object is not freed?',
          },
          options: [
            { id: 'a', text: { ru: 'Найти его в снимке кучи и посмотреть цепочку retainers до корня', en: 'Find it in a heap snapshot and read its retainers chain up to a root' } },
            { id: 'b', text: { ru: 'Посмотреть вкладку Network', en: 'Look at the Network tab' } },
            { id: 'c', text: { ru: 'Вызвать `gc()` из консоли и проверить, исчез ли объект', en: 'Call `gc()` from the console and check whether the object disappeared' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Retainers показывают, через какие ссылки объект достижим от корня, и приводят прямо к забытому обработчику или кэшу. `gc()` в обычном браузере недоступен, а Network к памяти отношения не имеет.',
            en: 'Retainers show the references through which the object is reachable from a root and lead straight to the forgotten listener or cache. `gc()` is not available in a regular browser, and Network has nothing to do with memory.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'cleanup-scope',
          title: { ru: 'Область с автоматической очисткой', en: 'A scope with automatic cleanup' },
          description: {
            ru: 'Напишите `createScope()`, возвращающую объект с методами `setInterval(fn, ms)`, `setTimeout(fn, ms)`, `listen(target, type, handler)` и `dispose()`. Первые три регистрируют таймеры и обработчики (`target` — любой `EventTarget`) и запоминают, как их убрать. `dispose()` очищает все таймеры, снимает все обработчики и делает дальнейшие регистрации безопасными (они сразу ничего не делают). У объекта есть геттер `size` — число активных ресурсов.',
            en: 'Write `createScope()` that returns an object with `setInterval(fn, ms)`, `setTimeout(fn, ms)`, `listen(target, type, handler)` and `dispose()`. The first three register timers and listeners (`target` is any `EventTarget`) and remember how to remove them. `dispose()` clears every timer, removes every listener and makes later registrations harmless (they do nothing). The object has a `size` getter — the number of active resources.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: `function createScope() {
  return {
    setInterval: (fn, ms) => setInterval(fn, ms),
    setTimeout: (fn, ms) => setTimeout(fn, ms),
    listen: (target, type, handler) => target.addEventListener(type, handler),
    dispose() {},
    get size() { return 0; },
  };
}
`,
          solution: `function createScope() {
  const disposers = new Set();
  let disposed = false;
  const track = (dispose) => {
    disposers.add(dispose);
    return () => {
      dispose();
      disposers.delete(dispose);
    };
  };
  return {
    setInterval(fn, ms) {
      if (disposed) return () => {};
      const id = setInterval(fn, ms);
      return track(() => clearInterval(id));
    },
    setTimeout(fn, ms) {
      if (disposed) return () => {};
      let release;
      const id = setTimeout(() => {
        release();
        fn();
      }, ms);
      release = track(() => clearTimeout(id));
      return release;
    },
    listen(target, type, handler) {
      if (disposed) return () => {};
      target.addEventListener(type, handler);
      return track(() => target.removeEventListener(type, handler));
    },
    dispose() {
      disposed = true;
      for (const dispose of disposers) dispose();
      disposers.clear();
    },
    get size() {
      return disposers.size;
    },
  };
}
`,
          tests: `
test('dispose stops intervals', async () => {
  const scope = createScope();
  const tick = fn();
  scope.setInterval(tick, 10);
  await sleep(35);
  scope.dispose();
  const calls = tick.calls.length;
  expect(calls).toBeGreaterThan(0);
  await sleep(35);
  expect(tick.calls.length).toBe(calls);
});

test('dispose removes listeners', () => {
  const scope = createScope();
  const target = new EventTarget();
  const handler = fn();
  scope.listen(target, 'ping', handler);
  target.dispatchEvent(new Event('ping'));
  scope.dispose();
  target.dispatchEvent(new Event('ping'));
  expect(handler).toHaveBeenCalledTimes(1);
});

test('tracks active resources, fired timeouts release themselves', async () => {
  const scope = createScope();
  scope.setTimeout(() => {}, 5);
  scope.listen(new EventTarget(), 'x', () => {});
  expect(scope.size).toBe(2);
  await sleep(20);
  expect(scope.size).toBe(1);
  scope.dispose();
  expect(scope.size).toBe(0);
});

test('registrations after dispose do nothing', async () => {
  const scope = createScope();
  scope.dispose();
  const late = fn();
  scope.setTimeout(late, 5);
  await sleep(20);
  expect(late).toHaveBeenCalledTimes(0);
  expect(scope.size).toBe(0);
});
`,
          hints: [
            {
              ru: 'Храните функции очистки в `Set`. Сработавший `setTimeout` должен сам удалить свою функцию очистки.',
              en: 'Keep cleanup functions in a `Set`. A `setTimeout` that has fired must remove its own cleanup function.',
            },
          ],
        },
      ],
    },
    {
      id: 'weak-references',
      title: { ru: 'WeakMap, WeakSet и WeakRef', en: 'WeakMap, WeakSet and WeakRef' },
      summary: {
        ru: 'Сильные и слабые ссылки, WeakMap против Map, приватные данные и метаданные, мемоизация по объекту, WeakRef и FinalizationRegistry.',
        en: 'Strong and weak references, WeakMap vs Map, private data and metadata, memoization by object, WeakRef and FinalizationRegistry.',
      },
      sources: [
        { title: 'MDN — WeakMap', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap' },
        { title: 'MDN — WeakRef', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakRef' },
        { title: 'javascript.info — WeakMap and WeakSet', url: 'https://javascript.info/weakmap-weakset' },
        { title: 'javascript.info — WeakRef and FinalizationRegistry', url: 'https://javascript.info/weakref-finalizationregistry' },
      ],
      quiz: [
        {
          id: 'weakmap-keys',
          kind: 'single',
          prompt: {
            ru: 'Что произойдёт при `new WeakMap().set(\'id\', 1)`?',
            en: 'What happens on `new WeakMap().set(\'id\', 1)`?',
          },
          options: [
            { id: 'a', text: { ru: '`TypeError`: ключ должен быть объектом', en: '`TypeError`: the key must be an object' } },
            { id: 'b', text: { ru: 'Запись добавится, строка станет ключом', en: 'The entry is added with the string as the key' } },
            { id: 'c', text: { ru: 'Запись добавится и сразу исчезнет', en: 'The entry is added and disappears at once' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Ключом `WeakMap` может быть только объект (или незарегистрированный символ). У примитива нет идентичности, которую можно «потерять», поэтому слабая ссылка на него бессмысленна.',
            en: 'A `WeakMap` key can only be an object (or a non-registered symbol). A primitive has no identity that could be "lost", so a weak reference to it makes no sense.',
          },
          difficulty: 1,
        },
        {
          id: 'weakmap-not-iterable',
          kind: 'single',
          prompt: {
            ru: 'Почему у `WeakMap` нет `size`, `keys()` и `forEach`?',
            en: 'Why does a `WeakMap` have no `size`, `keys()` or `forEach`?',
          },
          options: [
            { id: 'a', text: { ru: 'Результат зависел бы от того, когда сработал сборщик, — поведение стало бы недетерминированным', en: 'The result would depend on when the collector ran, making behaviour non-deterministic' } },
            { id: 'b', text: { ru: 'Ради производительности', en: 'For performance' } },
            { id: 'c', text: { ru: 'Их забыли добавить в стандарт', en: 'They were forgotten in the standard' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Записи `WeakMap` могут исчезнуть в любой момент после того, как ключ стал недостижим. Если бы их можно было перечислить или посчитать, программа видела бы работу сборщика мусора.',
            en: 'A `WeakMap` entry may vanish at any time after its key becomes unreachable. If entries could be listed or counted, the program would observe the garbage collector.',
          },
          difficulty: 2,
        },
        {
          id: 'weak-uses',
          kind: 'multiple',
          prompt: {
            ru: 'Где `WeakMap` или `WeakSet` подходят лучше обычных `Map`/`Set`?',
            en: 'Where do `WeakMap` or `WeakSet` fit better than plain `Map`/`Set`?',
          },
          options: [
            { id: 'a', text: { ru: 'Метаданные для DOM-узлов, которые могут быть удалены', en: 'Metadata for DOM nodes that may be removed' } },
            { id: 'b', text: { ru: 'Отметка посещённых объектов при обходе графа', en: 'Marking visited objects during a graph traversal' } },
            { id: 'c', text: { ru: 'Счётчик посещений страниц по URL', en: 'A page-visit counter keyed by URL' } },
            { id: 'd', text: { ru: 'Кэш результатов, вычисленных по объекту-аргументу', en: 'A cache of results computed from an object argument' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Во всех трёх случаях ключ — объект, и данные должны жить не дольше него. Ключ-строку (URL) `WeakMap` не примет, а счётчик нужно и перечислять.',
            en: 'In all three cases the key is an object and the data must not outlive it. A `WeakMap` does not accept a string (URL) key, and a counter also needs to be listed.',
          },
          difficulty: 1,
        },
        {
          id: 'weakref-guarantees',
          kind: 'multiple',
          prompt: {
            ru: 'Что верно про `WeakRef` и `FinalizationRegistry`?',
            en: 'What is true about `WeakRef` and `FinalizationRegistry`?',
          },
          options: [
            { id: 'a', text: { ru: '`deref()` возвращает `undefined` после того, как объект собран', en: '`deref()` returns `undefined` after the object is collected' } },
            { id: 'b', text: { ru: 'Колбэк финализации гарантированно вызывается сразу после сборки', en: 'The finalization callback is guaranteed to run right after collection' } },
            { id: 'c', text: { ru: 'Их стоит использовать только для оптимизаций вроде кэшей', en: 'They should be used only for optimisations such as caches' } },
            { id: 'd', text: { ru: 'Колбэк финализации может не вызваться никогда', en: 'The finalization callback may never run' } },
          ],
          correct: ['a', 'c', 'd'],
          explanation: {
            ru: '`deref()` отражает, собран ли объект. Время сборки и вызова колбэка не гарантировано, колбэк может и не вызваться (например, при закрытии страницы), поэтому логику, которая обязана выполниться, на них строить нельзя.',
            en: '`deref()` reflects whether the object was collected. The timing of collection and of the callback is not guaranteed, and the callback may never run (for example, when the page closes), so logic that must run cannot rely on them.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'metadata-store',
          title: { ru: 'Метаданные для чужих объектов', en: 'Metadata for foreign objects' },
          description: {
            ru: 'Напишите `createMetadataStore()`, возвращающую `{ set(obj, key, value), get(obj, key), has(obj) }`. Метаданные хранятся отдельно от объектов (сами объекты не меняются), не должны мешать сборке мусора объектов и потому хранятся в `WeakMap` (тесты проверяют исходный код). Для ключа-примитива `set` бросает `TypeError`. `get` для неизвестного объекта или ключа возвращает `undefined`.',
            en: 'Write `createMetadataStore()` that returns `{ set(obj, key, value), get(obj, key), has(obj) }`. Metadata is kept apart from the objects (the objects themselves are not changed), must not prevent the objects from being garbage-collected and is therefore stored in a `WeakMap` (the tests inspect the source). `set` throws a `TypeError` for a primitive key. `get` returns `undefined` for an unknown object or key.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: `function createMetadataStore() {
  const store = new Map();
  return {
    set(obj, key, value) { obj['__meta_' + key] = value; },
    get(obj, key) { return obj['__meta_' + key]; },
    has(obj) { return store.has(obj); },
  };
}
`,
          solution: `function createMetadataStore() {
  const store = new WeakMap();
  return {
    set(obj, key, value) {
      if (!store.has(obj)) store.set(obj, new Map());
      store.get(obj).set(key, value);
    },
    get(obj, key) {
      return store.get(obj)?.get(key);
    },
    has(obj) {
      return store.has(obj);
    },
  };
}
`,
          tests: `
test('uses a WeakMap', () => {
  expect(source).toMatch(/new WeakMap\\(/);
});

test('stores data per object without touching it', () => {
  const store = createMetadataStore();
  const node = { id: 1 };
  store.set(node, 'clicks', 3);
  expect(store.get(node, 'clicks')).toBe(3);
  expect(store.has(node)).toBe(true);
  expect(Reflect.ownKeys(node)).toEqual(['id']);
});

test('objects are independent', () => {
  const store = createMetadataStore();
  const a = {};
  const b = {};
  store.set(a, 'x', 1);
  expect(store.get(b, 'x')).toBeUndefined();
  expect(store.has(b)).toBe(false);
});

test('rejects primitive keys', () => {
  expect(() => createMetadataStore().set('id', 'x', 1)).toThrow(TypeError);
});
`,
          hints: [
            {
              ru: '`WeakMap` «объект → Map ключей». `WeakMap.prototype.set` сам бросит `TypeError` для примитива.',
              en: 'A `WeakMap` "object → Map of keys". `WeakMap.prototype.set` throws a `TypeError` for a primitive by itself.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'memoize-map-vs-weakmap',
      kind: 'single',
      prompt: {
        ru: 'Мемоизированный селектор кэширует результаты в `Map` с ключом — объектом состояния. Состояние меняется сотни раз. Чем это грозит и что исправит?',
        en: 'A memoized selector caches results in a `Map` keyed by the state object. The state changes hundreds of times. What is the risk and what fixes it?',
      },
      options: [
        { id: 'a', text: { ru: 'Все старые состояния остаются в памяти; поможет `WeakMap` или ограничение размера кэша', en: 'Every old state stays in memory; a `WeakMap` or a size-limited cache fixes it' } },
        { id: 'b', text: { ru: 'Ничем: сборщик сам удалит старые ключи из `Map`', en: 'No risk: the collector removes old keys from the `Map` by itself' } },
        { id: 'c', text: { ru: 'Селектор начнёт возвращать неверные результаты', en: 'The selector starts returning wrong results' } },
      ],
      correct: ['a'],
      explanation: {
        ru: '`Map` держит ключи сильно, поэтому каждое старое состояние достижимо через кэш — это утечка. `WeakMap` отпустит состояние, когда на него перестанут ссылаться, а LRU ограничит размер. Результаты при этом остаются верными.',
        en: 'A `Map` holds its keys strongly, so every old state is reachable through the cache — a leak. A `WeakMap` lets go of a state once nothing references it, and an LRU caps the size. The results themselves stay correct.',
      },
      difficulty: 2,
    },
    {
      id: 'closure-retains',
      kind: 'single',
      prompt: {
        ru: 'Что удерживает `bigData` в памяти?\n\n```js\nfunction init() {\n  const bigData = new Array(1e6).fill(0);\n  const len = bigData.length;\n  document.addEventListener(\'click\', () => console.log(bigData.length));\n  return len;\n}\ninit();\n```',
        en: 'What keeps `bigData` in memory?\n\n```js\nfunction init() {\n  const bigData = new Array(1e6).fill(0);\n  const len = bigData.length;\n  document.addEventListener(\'click\', () => console.log(bigData.length));\n  return len;\n}\ninit();\n```',
      },
      options: [
        { id: 'a', text: { ru: 'Замыкание обработчика на `document`, пока обработчик не снят', en: 'The closure of the listener on `document`, until the listener is removed' } },
        { id: 'b', text: { ru: 'Ничего: `init` завершилась, локальные переменные освобождены', en: 'Nothing: `init` returned, its locals are freed' } },
        { id: 'c', text: { ru: 'Переменная `len`', en: 'The `len` variable' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Обработчик на `document` достижим, а его замыкание ссылается на `bigData`. Пока обработчик не снят, массив живёт. `len` — число, оно ничего не удерживает. Если в обработчике нужен только размер, захватите `len`.',
        en: 'The listener on `document` is reachable, and its closure references `bigData`. Until the listener is removed, the array lives on. `len` is a number and retains nothing. If the handler needs only the size, capture `len` instead.',
      },
      difficulty: 2,
    },
    {
      id: 'weakset-brand',
      kind: 'multiple',
      prompt: {
        ru: 'Фабрика добавляет каждый созданный объект в `WeakSet` `created`, а функции проверяют `created.has(obj)`. Что верно?',
        en: 'A factory adds every object it creates to a `WeakSet` named `created`, and functions check `created.has(obj)`. What is true?',
      },
      options: [
        { id: 'a', text: { ru: 'Объект, похожий по форме, но созданный не фабрикой, проверку не пройдёт', en: 'An object of the same shape not created by the factory fails the check' } },
        { id: 'b', text: { ru: '`created` удерживает все созданные объекты навсегда', en: '`created` keeps every created object alive forever' } },
        { id: 'c', text: { ru: 'Проверку нельзя обмануть подменой прототипа', en: 'The check cannot be fooled by swapping the prototype' } },
        { id: 'd', text: { ru: 'Можно перечислить все созданные объекты', en: 'All created objects can be listed' } },
      ],
      correct: ['a', 'c'],
      explanation: {
        ru: '`WeakSet` хранит идентичность объектов, поэтому проверяет происхождение, а не форму или прототип. Объекты он держит слабо и перечислить их не позволяет.',
        en: 'A `WeakSet` records object identity, so it checks origin rather than shape or prototype. It holds objects weakly and does not allow listing them.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'lru-cache',
      title: { ru: 'LRU-кэш', en: 'LRU cache' },
      description: {
        ru: 'Напишите класс `LRUCache` с конструктором `(capacity)`. `get(key)` возвращает значение (или `undefined`) и делает ключ самым свежим. `set(key, value)` добавляет или обновляет значение, делает ключ самым свежим и, если размер превысил `capacity`, удаляет самый давно использованный ключ. Геттер `size` — число записей, `keys()` — массив ключей от самого старого к самому свежему. Обе операции должны работать за O(1).',
        en: 'Write an `LRUCache` class with a `(capacity)` constructor. `get(key)` returns the value (or `undefined`) and makes the key the most recent. `set(key, value)` adds or updates the value, makes the key the most recent and, if the size exceeds `capacity`, removes the least recently used key. The `size` getter is the number of entries, `keys()` is the array of keys from oldest to most recent. Both operations must be O(1).',
      },
      difficulty: 2,
      language: 'javascript',
      starter: `class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.items = new Map();
  }
  get(key) {
    return this.items.get(key);
  }
  set(key, value) {
    this.items.set(key, value);
  }
  get size() {
    return this.items.size;
  }
  keys() {
    return [...this.items.keys()];
  }
}
`,
      solution: `class LRUCache {
  #capacity;
  #items = new Map();

  constructor(capacity) {
    this.#capacity = capacity;
  }

  get(key) {
    if (!this.#items.has(key)) return undefined;
    const value = this.#items.get(key);
    this.#items.delete(key);
    this.#items.set(key, value);
    return value;
  }

  set(key, value) {
    if (this.#items.has(key)) this.#items.delete(key);
    this.#items.set(key, value);
    if (this.#items.size > this.#capacity) {
      const oldest = this.#items.keys().next().value;
      this.#items.delete(oldest);
    }
  }

  get size() {
    return this.#items.size;
  }

  keys() {
    return [...this.#items.keys()];
  }
}
`,
      tests: `
test('evicts the least recently used key', () => {
  const cache = new LRUCache(2);
  cache.set('a', 1);
  cache.set('b', 2);
  cache.set('c', 3);
  expect(cache.get('a')).toBeUndefined();
  expect(cache.keys()).toEqual(['b', 'c']);
  expect(cache.size).toBe(2);
});

test('get refreshes recency', () => {
  const cache = new LRUCache(2);
  cache.set('a', 1);
  cache.set('b', 2);
  expect(cache.get('a')).toBe(1);
  cache.set('c', 3);
  expect(cache.keys()).toEqual(['a', 'c']);
});

test('set on an existing key updates and refreshes it', () => {
  const cache = new LRUCache(2);
  cache.set('a', 1);
  cache.set('b', 2);
  cache.set('a', 10);
  cache.set('c', 3);
  expect(cache.get('a')).toBe(10);
  expect(cache.get('b')).toBeUndefined();
});

test('stores falsy values', () => {
  const cache = new LRUCache(3);
  cache.set('zero', 0);
  cache.set('empty', '');
  expect(cache.get('zero')).toBe(0);
  expect(cache.get('empty')).toBe('');
  expect(cache.keys()).toEqual(['zero', 'empty']);
});
`,
      hints: [
        {
          ru: '`Map` хранит порядок вставки: чтобы сделать ключ самым свежим, удалите его и вставьте заново; самый старый ключ — `map.keys().next().value`.',
          en: 'A `Map` keeps insertion order: to make a key the most recent, delete and re-insert it; the oldest key is `map.keys().next().value`.',
        },
      ],
    },
  ],
};
