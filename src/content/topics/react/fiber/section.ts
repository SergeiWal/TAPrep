import type { SectionDef } from '../../../types';

const sources = {
  jserWorkLoop: { title: 'jser.dev — How does React traverse Fiber tree internally', url: 'https://jser.dev/react/2022/01/16/fiber-traversal-in-react/' },
  fiberArch: { title: 'acdlite — React Fiber Architecture', url: 'https://github.com/acdlite/react-fiber-architecture' },
  reactSource: { title: 'React source — ReactFiberWorkLoop', url: 'https://github.com/facebook/react/blob/main/packages/react-reconciler/src/ReactFiberWorkLoop.js' },
};

export const fiber: SectionDef = {
  id: 'fiber',
  title: { ru: 'Архитектура Fiber', en: 'Fiber architecture' },
  summary: {
    ru: 'Fiber-узлы, work loop, двойная буферизация деревьев, подфазы commit и lanes.',
    en: 'Fiber nodes, the work loop, double-buffered trees, commit sub-phases and lanes.',
  },
  articles: [
    {
      id: 'fiber-node',
      title: { ru: 'Fiber-узел и дерево', en: 'The fiber node and tree' },
      summary: {
        ru: 'Зачем React перешёл на Fiber, какие поля хранит fiber и почему дерево — связный список.',
        en: 'Why React moved to Fiber, which fields a fiber holds and why the tree is a linked list.',
      },
      sources: [sources.fiberArch, { title: 'React source — ReactFiber.js', url: 'https://github.com/facebook/react/blob/main/packages/react-reconciler/src/ReactFiber.js' }],
      quiz: [
        {
          id: 'why-fiber',
          kind: 'single',
          prompt: { ru: 'Какую главную проблему stack reconciler решает Fiber?', en: 'What main problem of the stack reconciler does Fiber solve?' },
          options: [
            { id: 'a', text: { ru: 'Рекурсивную работу нельзя было прервать, и большое обновление блокировало поток', en: 'Recursive work could not be interrupted, so a large update blocked the thread' } },
            { id: 'b', text: { ru: 'Медленное сравнение строк в атрибутах', en: 'Slow string comparison of attributes' } },
            { id: 'c', text: { ru: 'Отсутствие поддержки классовых компонентов', en: 'Lack of class component support' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Fiber переносит «кадры стека» в кучу, и работу можно делить на единицы, приостанавливать и приоритизировать. Классовые компоненты поддерживались и раньше.',
            en: 'Fiber moves "stack frames" to the heap, so work can be split into units, paused and prioritised. Class components were supported before too.',
          },
          difficulty: 1,
        },
        {
          id: 'children-links',
          kind: 'single',
          prompt: { ru: 'Как fiber связан со своими детьми?', en: 'How is a fiber linked to its children?' },
          options: [
            { id: 'a', text: { ru: 'Массив `children`', en: 'A `children` array' } },
            { id: 'b', text: { ru: '`child` указывает на первого ребёнка, дети связаны через `sibling`, обратно — `return`', en: '`child` points to the first child, children are chained by `sibling`, back via `return`' } },
            { id: 'c', text: { ru: 'Map по ключам', en: 'A Map by key' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Связный список позволяет обходить дерево итеративно и остановиться на любом узле. Map по ключам строится временно только во время reconciliation списка.',
            en: 'A linked list allows iterative traversal and stopping at any node. A key Map is built only temporarily while reconciling a list.',
          },
          difficulty: 1,
        },
        {
          id: 'element-vs-fiber',
          kind: 'multiple',
          prompt: { ru: 'Чем fiber отличается от React-элемента?', en: 'How does a fiber differ from a React element?' },
          options: [
            { id: 'a', text: { ru: 'Fiber изменяемый и живёт между рендерами', en: 'A fiber is mutable and lives across renders' } },
            { id: 'b', text: { ru: 'Fiber хранит состояние (`memoizedState`) и флаги эффектов', en: 'A fiber stores state (`memoizedState`) and effect flags' } },
            { id: 'c', text: { ru: 'Элемент создаётся заново на каждом рендере', en: 'An element is created anew on every render' } },
            { id: 'd', text: { ru: 'Элемент хранит ссылку на DOM-узел в `stateNode`', en: 'An element stores the DOM node in `stateNode`' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Элемент — неизменяемое описание `{ type, props, key }`. `stateNode` — поле fiber, а не элемента.',
            en: 'An element is an immutable description `{ type, props, key }`. `stateNode` is a fiber field, not an element field.',
          },
          difficulty: 2,
        },
        {
          id: 'subtree-flags',
          kind: 'single',
          prompt: { ru: 'Зачем нужно поле `subtreeFlags`?', en: 'What is `subtreeFlags` for?' },
          options: [
            { id: 'a', text: { ru: 'Чтобы commit пропускал поддеревья, где нет эффектов', en: 'So the commit can skip subtrees with no effects' } },
            { id: 'b', text: { ru: 'Чтобы хранить приоритеты детей', en: 'To store children priorities' } },
            { id: 'c', text: { ru: 'Чтобы помечать ключи детей', en: 'To mark children keys' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'При completeWork флаги детей поднимаются в `subtreeFlags` родителя. Приоритеты детей хранятся в `childLanes`.',
            en: 'During completeWork children flags bubble into the parent\'s `subtreeFlags`. Children priorities live in `childLanes`.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'work-loop',
      title: { ru: 'Work loop: beginWork и completeWork', en: 'The work loop: beginWork and completeWork' },
      summary: {
        ru: 'workLoopSync и workLoopConcurrent, обход в глубину, bailout и прерывание рендера.',
        en: 'workLoopSync and workLoopConcurrent, depth-first traversal, bailouts and interrupting a render.',
      },
      sources: [sources.jserWorkLoop, sources.reactSource],
      quiz: [
        {
          id: 'order',
          kind: 'single',
          prompt: {
            ru: 'Дерево: `A` с детьми `B` и `C`, у `B` ребёнок `D`. Какой `completeWork` выполнится первым?',
            en: 'Tree: `A` with children `B` and `C`, `B` has child `D`. Which `completeWork` runs first?',
          },
          options: [
            { id: 'a', text: 'A' },
            { id: 'b', text: 'B' },
            { id: 'c', text: 'C' },
            { id: 'd', text: 'D' },
          ],
          correct: ['d'],
          explanation: {
            ru: 'Обход идёт вниз через beginWork до листа `D`, у которого нет детей, — он завершается первым. Затем `B`, потом начинается `C`, и последним завершается `A`.',
            en: 'Traversal goes down via beginWork to the leaf `D`, which has no children, so it completes first. Then `B`, then `C` begins, and `A` completes last.',
          },
          difficulty: 1,
        },
        {
          id: 'should-yield',
          kind: 'single',
          prompt: { ru: 'Чем `workLoopConcurrent` отличается от `workLoopSync`?', en: 'How does `workLoopConcurrent` differ from `workLoopSync`?' },
          options: [
            { id: 'a', text: { ru: 'Проверяет `shouldYield()` после каждой единицы работы и может отдать управление браузеру', en: 'It checks `shouldYield()` after each unit and may yield to the browser' } },
            { id: 'b', text: { ru: 'Выполняет fiber параллельно в нескольких потоках', en: 'It processes fibers in parallel on several threads' } },
            { id: 'c', text: { ru: 'Пропускает фазу commit', en: 'It skips the commit phase' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Конкурентный рендеринг — это прерываемость на одном потоке, а не параллелизм. Commit выполняется в обоих случаях.',
            en: 'Concurrent rendering is interruptibility on one thread, not parallelism. The commit runs in both cases.',
          },
          difficulty: 1,
        },
        {
          id: 'complete-host',
          kind: 'multiple',
          prompt: { ru: 'Что делает `completeWork` для host-компонента?', en: 'What does `completeWork` do for a host component?' },
          options: [
            { id: 'a', text: { ru: 'При монтировании создаёт DOM-узел и добавляет в него готовые дочерние узлы', en: 'On mount, creates the DOM node and appends the finished child nodes' } },
            { id: 'b', text: { ru: 'При обновлении вычисляет набор изменённых props', en: 'On update, computes the set of changed props' } },
            { id: 'c', text: { ru: 'Поднимает флаги в `subtreeFlags` родителя', en: 'Bubbles flags into the parent\'s `subtreeFlags`' } },
            { id: 'd', text: { ru: 'Вставляет узел в видимый документ', en: 'Inserts the node into the visible document' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'В рендере дерево строится вне экрана. Вставка в документ — мутация, она выполняется в фазе commit.',
            en: 'In render the tree is built off-screen. Insertion into the document is a mutation done in the commit phase.',
          },
          difficulty: 2,
        },
        {
          id: 'bailout',
          kind: 'single',
          prompt: { ru: 'Когда `beginWork` может пропустить всё поддерево fiber?', en: 'When can `beginWork` skip a fiber\'s whole subtree?' },
          options: [
            { id: 'a', text: { ru: 'Props — тот же объект, контекст не менялся, а `lanes` и `childLanes` не пересекаются с lanes рендера', en: 'Props are the same object, context did not change, and `lanes` and `childLanes` do not intersect the render lanes' } },
            { id: 'b', text: { ru: 'Когда у fiber есть `key`', en: 'When the fiber has a `key`' } },
            { id: 'c', text: { ru: 'Когда компонент функциональный', en: 'When the component is a function' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Bailout требует отсутствия работы и на самом fiber, и в поддереве (`childLanes`). Ключ и вид компонента на это не влияют.',
            en: 'A bailout requires no work on the fiber itself and in its subtree (`childLanes`). The key and the component kind do not matter.',
          },
          difficulty: 3,
        },
      ],
      tasks: [
        {
          id: 'work-loop-order',
          title: { ru: 'Порядок work loop', en: 'Work loop order' },
          description: {
            ru: 'Напишите `workLoopOrder(tree)`. Дерево — объект `{ name, children? }`. Преобразуйте его в fiber со ссылками `child`, `sibling`, `return` и обойдите **итеративно** (без рекурсии), как `performUnitOfWork` + `completeUnitOfWork`. Верните массив строк `\'begin:X\'` и `\'complete:X\'` в порядке вызова.',
            en: 'Write `workLoopOrder(tree)`. A tree is an object `{ name, children? }`. Turn it into fibers with `child`, `sibling`, `return` links and traverse them **iteratively** (no recursion), like `performUnitOfWork` + `completeUnitOfWork`. Return an array of `\'begin:X\'` and `\'complete:X\'` strings in call order.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: "function workLoopOrder(tree) {\n  const log = [];\n  log.push('begin:' + tree.name);\n  return log;\n}\n",
          solution: `function workLoopOrder(tree) {
  function toFiber(node, parent) {
    const fiber = { name: node.name, child: null, sibling: null, return: parent };
    let prev = null;
    for (const childNode of node.children ?? []) {
      const childFiber = toFiber(childNode, fiber);
      if (prev) prev.sibling = childFiber;
      else fiber.child = childFiber;
      prev = childFiber;
    }
    return fiber;
  }
  const log = [];
  let wip = toFiber(tree, null);
  while (wip) {
    log.push('begin:' + wip.name);
    if (wip.child) {
      wip = wip.child;
      continue;
    }
    let fiber = wip;
    wip = null;
    while (fiber) {
      log.push('complete:' + fiber.name);
      if (fiber.sibling) {
        wip = fiber.sibling;
        break;
      }
      fiber = fiber.return;
    }
  }
  return log;
}
`,
          tests: `
test('a single node', () => {
  expect(workLoopOrder({ name: 'A' })).toEqual(['begin:A', 'complete:A']);
});

test('depth-first with siblings', () => {
  const tree = { name: 'A', children: [{ name: 'B', children: [{ name: 'D' }] }, { name: 'C' }] };
  expect(workLoopOrder(tree)).toEqual([
    'begin:A', 'begin:B', 'begin:D', 'complete:D', 'complete:B', 'begin:C', 'complete:C', 'complete:A',
  ]);
});

test('a deep chain completes bottom-up', () => {
  const tree = { name: 'A', children: [{ name: 'B', children: [{ name: 'C' }] }] };
  expect(workLoopOrder(tree)).toEqual(['begin:A', 'begin:B', 'begin:C', 'complete:C', 'complete:B', 'complete:A']);
});

test('three leaves', () => {
  const tree = { name: 'R', children: [{ name: 'x' }, { name: 'y' }, { name: 'z' }] };
  expect(workLoopOrder(tree)).toEqual([
    'begin:R', 'begin:x', 'complete:x', 'begin:y', 'complete:y', 'begin:z', 'complete:z', 'complete:R',
  ]);
});
`,
          hints: [
            { ru: 'После `complete` ищите `sibling`; если его нет, поднимайтесь по `return` и завершайте родителя.', en: 'After `complete` look for a `sibling`; if there is none, go up via `return` and complete the parent.' },
          ],
        },
      ],
    },
    {
      id: 'double-buffering-commit',
      title: { ru: 'Current и workInProgress, подфазы commit', en: 'Current and workInProgress trees, commit sub-phases' },
      summary: {
        ru: 'Двойная буферизация деревьев fiber, смена `root.current` и порядок подфаз commit.',
        en: 'Double-buffered fiber trees, swapping `root.current` and the order of commit sub-phases.',
      },
      sources: [
        sources.fiberArch,
        { title: 'jser.dev — How does React do the initial mount', url: 'https://jser.dev/2023-07-14-initial-mount/' },
        { title: 'React source — ReactFiberCommitWork', url: 'https://github.com/facebook/react/blob/main/packages/react-reconciler/src/ReactFiberCommitWork.js' },
      ],
      quiz: [
        {
          id: 'alternate',
          kind: 'single',
          prompt: { ru: 'Что хранит поле `alternate` у fiber?', en: 'What does a fiber\'s `alternate` field hold?' },
          options: [
            { id: 'a', text: { ru: 'Пару этого fiber в другом дереве (current ↔ workInProgress)', en: 'This fiber\'s counterpart in the other tree (current ↔ workInProgress)' } },
            { id: 'b', text: { ru: 'Запасной DOM-узел', en: 'A spare DOM node' } },
            { id: 'c', text: { ru: 'Предыдущего соседа', en: 'The previous sibling' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Через `alternate` React переиспользует fiber между рендерами. Запасных DOM-узлов нет: оба fiber ссылаются на один `stateNode`.',
            en: 'Through `alternate` React reuses fibers across renders. There are no spare DOM nodes: both fibers reference the same `stateNode`.',
          },
          difficulty: 1,
        },
        {
          id: 'swap-moment',
          kind: 'single',
          prompt: { ru: 'Когда выполняется `root.current = finishedWork`?', en: 'When does `root.current = finishedWork` happen?' },
          options: [
            { id: 'a', text: { ru: 'Между подфазами mutation и layout', en: 'Between the mutation and layout sub-phases' } },
            { id: 'b', text: { ru: 'В начале фазы render', en: 'At the start of the render phase' } },
            { id: 'c', text: { ru: 'После выполнения всех `useEffect`', en: 'After all `useEffect`s have run' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'После мутаций DOM соответствует новому дереву, поэтому layout-эффекты и `componentDidMount` уже видят его как текущее. Пассивные эффекты выполняются позже, после смены.',
            en: 'After mutations the DOM matches the new tree, so layout effects and `componentDidMount` already see it as current. Passive effects run later, after the swap.',
          },
          difficulty: 2,
        },
        {
          id: 'commit-sync',
          kind: 'single',
          prompt: { ru: 'Почему commit нельзя прервать, как render?', en: 'Why can\'t the commit be interrupted like render?' },
          options: [
            { id: 'a', text: { ru: 'Пользователь увидел бы наполовину обновлённый DOM', en: 'The user would see a half-updated DOM' } },
            { id: 'b', text: { ru: 'Scheduler не поддерживает паузы', en: 'The Scheduler does not support pauses' } },
            { id: 'c', text: { ru: 'Commit выполняется в Web Worker', en: 'The commit runs in a Web Worker' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Мутации видимы, поэтому применяются целиком за один синхронный проход. Scheduler умеет уступать — именно этим пользуется render.',
            en: 'Mutations are visible, so they are applied all at once in one synchronous pass. The Scheduler can yield — that is exactly what render uses.',
          },
          difficulty: 1,
        },
        {
          id: 'subphase-order',
          kind: 'multiple',
          prompt: { ru: 'Что выполняется до отрисовки браузером после коммита?', en: 'What runs before the browser paints after a commit?' },
          options: [
            { id: 'a', text: '`getSnapshotBeforeUpdate`' },
            { id: 'b', text: { ru: 'Setup `useLayoutEffect`', en: '`useLayoutEffect` setup' } },
            { id: 'c', text: { ru: 'Привязка refs', en: 'Attaching refs' } },
            { id: 'd', text: { ru: 'Setup `useEffect` для обновления из `setTimeout`', en: '`useEffect` setup for an update from `setTimeout`' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Before mutation, mutation и layout выполняются синхронно в commit. Пассивные эффекты для недискретных обновлений планируются отдельной задачей после отрисовки.',
            en: 'Before mutation, mutation and layout run synchronously in the commit. Passive effects for non-discrete updates are scheduled as a separate task after paint.',
          },
          difficulty: 3,
        },
      ],
    },
    {
      id: 'lanes',
      title: { ru: 'Lanes и приоритеты обновлений', en: 'Lanes and update priorities' },
      summary: {
        ru: 'Приоритеты как биты, откуда берётся lane обновления, выбор renderLanes и прерывание transition.',
        en: 'Priorities as bits, where an update\'s lane comes from, choosing renderLanes and interrupting a transition.',
      },
      sources: [
        { title: 'jser.dev — What are Lanes in React source code', url: 'https://jser.dev/react/2022/03/26/lanes-in-react/' },
        { title: 'React source — ReactFiberLane', url: 'https://github.com/facebook/react/blob/main/packages/react-reconciler/src/ReactFiberLane.js' },
      ],
      quiz: [
        {
          id: 'lowest-bit',
          kind: 'single',
          prompt: { ru: 'Чему равно `0b10100 & -0b10100`?', en: 'What is `0b10100 & -0b10100`?' },
          options: [
            { id: 'a', text: '0b100' },
            { id: 'b', text: '0b10000' },
            { id: 'c', text: '0b10100' },
            { id: 'd', text: '0' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`x & -x` оставляет только младший установленный бит: здесь это `0b100` (4). У lanes младший бит — наивысший приоритет.',
            en: '`x & -x` keeps only the lowest set bit: here `0b100` (4). For lanes the lowest bit is the highest priority.',
          },
          difficulty: 2,
        },
        {
          id: 'transition-lane',
          kind: 'single',
          prompt: { ru: 'Какой приоритет у обновления внутри `startTransition` по сравнению с обновлением в `onClick`?', en: 'How does an update inside `startTransition` compare in priority with one in `onClick`?' },
          options: [
            { id: 'a', text: { ru: 'Ниже: transition lane против sync lane', en: 'Lower: a transition lane versus the sync lane' } },
            { id: 'b', text: { ru: 'Выше', en: 'Higher' } },
            { id: 'c', text: { ru: 'Одинаковый', en: 'The same' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Клик — дискретное событие, его обновления получают SyncLane. Transition помечает обновление как несрочное и прерываемое.',
            en: 'A click is a discrete event and its updates get SyncLane. A transition marks an update as non-urgent and interruptible.',
          },
          difficulty: 1,
        },
        {
          id: 'interrupt',
          kind: 'single',
          prompt: { ru: 'Что делает React, если во время рендера transition приходит sync-обновление?', en: 'What does React do if a sync update arrives during a transition render?' },
          options: [
            { id: 'a', text: { ru: 'Выбрасывает незавершённое дерево, рендерит sync-обновление, потом перезапускает transition', en: 'Discards the unfinished tree, renders the sync update, then restarts the transition' } },
            { id: 'b', text: { ru: 'Дожидается конца transition, затем обрабатывает sync-обновление', en: 'Waits for the transition to finish, then processes the sync update' } },
            { id: 'c', text: { ru: 'Объединяет оба в один коммит без перезапуска', en: 'Merges both into one commit without restarting' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Срочная работа не ждёт несрочную. Брошенный рендер не имел побочных эффектов, поэтому его можно просто начать заново поверх нового состояния.',
            en: 'Urgent work does not wait for non-urgent work. The abandoned render had no side effects, so it can simply restart on top of the new state.',
          },
          difficulty: 2,
        },
        {
          id: 'bit-ops',
          kind: 'multiple',
          prompt: { ru: 'Какие выражения верны для масок lanes?', en: 'Which expressions are correct for lane masks?' },
          options: [
            { id: 'a', text: { ru: 'Объединение: `a | b`', en: 'Merge: `a | b`' } },
            { id: 'b', text: { ru: 'Удаление: `set & ~subset`', en: 'Remove: `set & ~subset`' } },
            { id: 'c', text: { ru: 'Пересечение есть: `(a & b) !== 0`', en: 'Intersect: `(a & b) !== 0`' } },
            { id: 'd', text: { ru: 'Удаление: `set ^ subset`', en: 'Remove: `set ^ subset`' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'XOR добавит биты `subset`, которых не было в `set`, поэтому для удаления нужен `& ~`.',
            en: 'XOR would add the `subset` bits that were not in `set`, so removal needs `& ~`.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'lane-helpers',
          title: { ru: 'Операции над lanes', en: 'Lane helpers' },
          description: {
            ru: 'Реализуйте четыре функции над битовыми масками lanes (младший бит — высший приоритет):\n\n- `getHighestPriorityLane(lanes)` — младший установленный бит или `0`;\n- `mergeLanes(a, b)`;\n- `removeLanes(set, subset)`;\n- `includesSomeLane(a, b)` — `true`, если есть общий бит.',
            en: 'Implement four functions over lane bitmasks (the lowest bit is the highest priority):\n\n- `getHighestPriorityLane(lanes)` — the lowest set bit or `0`;\n- `mergeLanes(a, b)`;\n- `removeLanes(set, subset)`;\n- `includesSomeLane(a, b)` — `true` if they share a bit.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function getHighestPriorityLane(lanes) {\n  return lanes;\n}\nfunction mergeLanes(a, b) {\n  return a + b;\n}\nfunction removeLanes(set, subset) {\n  return set ^ subset;\n}\nfunction includesSomeLane(a, b) {\n  return a === b;\n}\n',
          solution: 'function getHighestPriorityLane(lanes) {\n  return lanes & -lanes;\n}\nfunction mergeLanes(a, b) {\n  return a | b;\n}\nfunction removeLanes(set, subset) {\n  return set & ~subset;\n}\nfunction includesSomeLane(a, b) {\n  return (a & b) !== 0;\n}\n',
          tests: `
const Sync = 0b10, Default = 0b100000, Transition1 = 0b10000000, Transition2 = 0b100000000;

test('highest priority lane', () => {
  expect(getHighestPriorityLane(Default | Transition1 | Sync)).toBe(Sync);
  expect(getHighestPriorityLane(Transition2 | Transition1)).toBe(Transition1);
  expect(getHighestPriorityLane(0)).toBe(0);
});

test('merge is idempotent', () => {
  expect(mergeLanes(Sync, Sync)).toBe(Sync);
  expect(mergeLanes(Sync, Default)).toBe(Sync | Default);
});

test('remove does not add missing lanes', () => {
  expect(removeLanes(Sync | Default, Default)).toBe(Sync);
  expect(removeLanes(Sync, Default)).toBe(Sync);
});

test('includesSomeLane', () => {
  expect(includesSomeLane(Sync | Default, Default | Transition1)).toBe(true);
  expect(includesSomeLane(Sync, Transition1)).toBe(false);
});
`,
          hints: [
            { ru: 'В дополнительном коде `-x === ~x + 1`.', en: 'In two\'s complement `-x === ~x + 1`.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'where-interrupt',
      kind: 'single',
      prompt: { ru: 'Что делает возможным прерывание рендера в Fiber?', en: 'What makes interrupting a render possible in Fiber?' },
      options: [
        { id: 'a', text: { ru: 'Состояние обхода — один указатель `workInProgress`, а `current` остаётся нетронутым', en: 'The traversal state is one `workInProgress` pointer, and `current` stays untouched' } },
        { id: 'b', text: { ru: 'Fiber выполняется в отдельном потоке', en: 'Fiber runs on a separate thread' } },
        { id: 'c', text: { ru: 'DOM обновляется по одному узлу за кадр', en: 'The DOM is updated one node per frame' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Итеративный обход связного списка и двойная буферизация позволяют остановиться и продолжить или выбросить работу. DOM же обновляется целиком в синхронном commit.',
        en: 'Iterative traversal of a linked list plus double buffering let React stop and resume or discard work. The DOM is updated all at once in a synchronous commit.',
      },
      difficulty: 2,
    },
    {
      id: 'calls-vs-commits',
      kind: 'single',
      prompt: { ru: 'Почему компонент может вызваться больше раз, чем было коммитов, даже без StrictMode?', en: 'Why may a component be called more times than there were commits, even without StrictMode?' },
      options: [
        { id: 'a', text: { ru: 'Конкурентный рендер мог быть прерван срочным обновлением и перезапущен', en: 'A concurrent render may have been interrupted by an urgent update and restarted' } },
        { id: 'b', text: { ru: 'Commit всегда вызывает компонент повторно', en: 'The commit always calls the component again' } },
        { id: 'c', text: { ru: 'Каждый lane вызывает компонент отдельно в одном коммите', en: 'Each lane calls the component separately within one commit' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Работа над workInProgress может быть выброшена, и следующий рендер вызовет компонент снова. Commit компоненты не вызывает.',
        en: 'Work on workInProgress may be discarded, and the next render calls the component again. The commit does not call components.',
      },
      difficulty: 2,
    },
    {
      id: 'lanes-bailout',
      kind: 'multiple',
      prompt: { ru: 'Какие поля fiber участвуют в решении, пропустить ли поддерево?', en: 'Which fiber fields take part in deciding whether to skip a subtree?' },
      options: [
        { id: 'a', text: '`lanes`' },
        { id: 'b', text: '`childLanes`' },
        { id: 'c', text: '`memoizedProps`' },
        { id: 'd', text: '`index`' },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Bailout проверяет, есть ли работа на fiber (`lanes`) и под ним (`childLanes`) и изменились ли props по сравнению с `memoizedProps`. `index` — лишь позиция среди соседей.',
        en: 'A bailout checks for work on the fiber (`lanes`) and below it (`childLanes`) and whether props changed compared with `memoizedProps`. `index` is just the position among siblings.',
      },
      difficulty: 3,
    },
  ],
  tasks: [
    {
      id: 'interruptible-work-loop',
      title: { ru: 'Прерываемый work loop', en: 'Interruptible work loop' },
      description: {
        ru: 'Напишите `createWorkLoop(tree)` для дерева `{ name, children? }`. Верните объект с методами:\n\n- `performWork(budget)` — обрабатывает не более `budget` единиц работы и возвращает `true`, если всё дерево завершено, иначе `false`. Единица работы — один `begin` вместе с последующими `complete`, которые он вызвал (как один `performUnitOfWork`).\n- `log()` — массив `\'begin:X\'` / `\'complete:X\'` в порядке выполнения за все вызовы.\n\nСледующий вызов продолжает с того места, где остановился предыдущий. После завершения `performWork` возвращает `true` и ничего не добавляет.',
        en: 'Write `createWorkLoop(tree)` for a tree `{ name, children? }`. Return an object with:\n\n- `performWork(budget)` — processes at most `budget` units of work and returns `true` if the whole tree is complete, otherwise `false`. A unit is one `begin` together with the `complete`s it triggers (like one `performUnitOfWork`).\n- `log()` — the array of `\'begin:X\'` / `\'complete:X\'` in execution order across all calls.\n\nThe next call continues where the previous one stopped. After completion `performWork` returns `true` and adds nothing.',
      },
      difficulty: 3,
      language: 'javascript',
      starter: "function createWorkLoop(tree) {\n  const entries = [];\n  return {\n    performWork(budget) {\n      return true;\n    },\n    log: () => entries,\n  };\n}\n",
      solution: `function createWorkLoop(tree) {
  function toFiber(node, parent) {
    const fiber = { name: node.name, child: null, sibling: null, return: parent };
    let prev = null;
    for (const childNode of node.children ?? []) {
      const childFiber = toFiber(childNode, fiber);
      if (prev) prev.sibling = childFiber;
      else fiber.child = childFiber;
      prev = childFiber;
    }
    return fiber;
  }
  const entries = [];
  let wip = toFiber(tree, null);
  function performUnitOfWork(unit) {
    entries.push('begin:' + unit.name);
    if (unit.child) return unit.child;
    let fiber = unit;
    while (fiber) {
      entries.push('complete:' + fiber.name);
      if (fiber.sibling) return fiber.sibling;
      fiber = fiber.return;
    }
    return null;
  }
  return {
    performWork(budget) {
      let left = budget;
      while (wip && left > 0) {
        wip = performUnitOfWork(wip);
        left--;
      }
      return wip === null;
    },
    log: () => entries,
  };
}
`,
      tests: `
const tree = { name: 'A', children: [{ name: 'B', children: [{ name: 'D' }] }, { name: 'C' }] };
const full = ['begin:A', 'begin:B', 'begin:D', 'complete:D', 'complete:B', 'begin:C', 'complete:C', 'complete:A'];

test('stops after the budget', () => {
  const loop = createWorkLoop(tree);
  expect(loop.performWork(2)).toBe(false);
  expect(loop.log()).toEqual(['begin:A', 'begin:B']);
});

test('resumes where it stopped', () => {
  const loop = createWorkLoop(tree);
  loop.performWork(2);
  expect(loop.performWork(1)).toBe(false);
  expect(loop.log()).toEqual(['begin:A', 'begin:B', 'begin:D', 'complete:D', 'complete:B']);
  expect(loop.performWork(10)).toBe(true);
  expect(loop.log()).toEqual(full);
});

test('one unit at a time gives the same order', () => {
  const loop = createWorkLoop(tree);
  let calls = 0;
  while (!loop.performWork(1)) calls++;
  expect(calls).toBe(3);
  expect(loop.log()).toEqual(full);
});

test('done is stable', () => {
  const loop = createWorkLoop({ name: 'X' });
  expect(loop.performWork(5)).toBe(true);
  expect(loop.performWork(5)).toBe(true);
  expect(loop.log()).toEqual(['begin:X', 'complete:X']);
});
`,
      hints: [
        { ru: 'Храните `workInProgress` в замыкании; `performUnitOfWork` возвращает следующий fiber или `null`.', en: 'Keep `workInProgress` in the closure; `performUnitOfWork` returns the next fiber or `null`.' },
      ],
    },
  ],
};
