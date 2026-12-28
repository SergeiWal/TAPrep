import type { QuestionDef, TaskDef } from '../../types';

export const reactTopicQuiz: QuestionDef[] = [
  {
    id: 'click-to-paint',
    kind: 'single',
    prompt: {
      ru: 'Пользователь кликнул по кнопке, обработчик вызвал `setState`. В каком порядке произойдёт следующее?\n\n1. Вызов компонента\n2. Мутации DOM\n3. `useLayoutEffect`\n4. Отрисовка браузером',
      en: 'A user clicks a button and the handler calls `setState`. In what order do these happen?\n\n1. Calling the component\n2. DOM mutations\n3. `useLayoutEffect`\n4. Browser paint',
    },
    options: [
      { id: 'a', text: '1 → 2 → 3 → 4' },
      { id: 'b', text: '1 → 3 → 2 → 4' },
      { id: 'c', text: '2 → 1 → 3 → 4' },
      { id: 'd', text: '1 → 2 → 4 → 3' },
    ],
    correct: ['a'],
    explanation: {
      ru: 'Render вызывает компонент, commit мутирует DOM и синхронно выполняет layout-эффекты, и только потом браузер рисует кадр. Поэтому `useLayoutEffect` подходит для измерений без мерцания.',
      en: 'Render calls the component, the commit mutates the DOM and runs layout effects synchronously, and only then does the browser paint. That is why `useLayoutEffect` suits flicker-free measuring.',
    },
    difficulty: 2,
  },
  {
    id: 'hooks-on-fiber',
    kind: 'single',
    prompt: { ru: 'Что связывает Fiber и правила хуков?', en: 'What connects Fiber and the rules of hooks?' },
    options: [
      { id: 'a', text: { ru: 'Хуки хранятся связным списком в `memoizedState` fiber и сопоставляются по порядку вызова', en: "Hooks are stored as a linked list in the fiber's `memoizedState` and matched by call order" } },
      { id: 'b', text: { ru: 'Каждый хук создаёт собственный fiber', en: 'Every hook creates its own fiber' } },
      { id: 'c', text: { ru: 'Хуки хранятся в Map по имени переменной на fiber', en: 'Hooks are stored in a Map by variable name on the fiber' } },
    ],
    correct: ['a'],
    explanation: {
      ru: 'Fiber переживает рендеры и держит список хуков; без имён единственный способ найти ячейку — позиция. Поэтому порядок вызовов обязан быть одинаковым.',
      en: 'A fiber survives renders and holds the hooks list; without names the only way to find a slot is its position. That is why call order must stay the same.',
    },
    difficulty: 1,
  },
  {
    id: 'transition-lane-restart',
    kind: 'multiple',
    prompt: {
      ru: 'Во время фонового рендера `startTransition` пользователь печатает в поле. Что верно?',
      en: 'During a background `startTransition` render the user types into an input. What is true?',
    },
    options: [
      { id: 'a', text: { ru: 'Обновление поля получает более приоритетный lane', en: 'The input update gets a higher-priority lane' } },
      { id: 'b', text: { ru: 'React может выбросить незаконченное дерево workInProgress', en: 'React may discard the unfinished workInProgress tree' } },
      { id: 'c', text: { ru: 'Transition будет перерендерен поверх нового состояния', en: 'The transition will be re-rendered on top of the new state' } },
      { id: 'd', text: { ru: 'Частично отрендеренный transition уже виден в DOM', en: 'The partially rendered transition is already visible in the DOM' } },
    ],
    correct: ['a', 'b', 'c'],
    explanation: {
      ru: 'Незавершённый рендер не трогает DOM: изменения видны только после коммита. Поэтому React может бросить работу и повторить её после срочного обновления.',
      en: 'An unfinished render does not touch the DOM: changes are visible only after the commit. That is why React can drop the work and redo it after the urgent update.',
    },
    difficulty: 2,
  },
  {
    id: 'memo-context-compiler',
    kind: 'single',
    prompt: {
      ru: 'Включён React Compiler. Компонент читает `ThemeContext`, значение которого реально изменилось. Перерендерится ли компонент?',
      en: 'React Compiler is enabled. A component reads `ThemeContext`, whose value really changed. Will the component re-render?',
    },
    options: [
      { id: 'a', text: { ru: 'Да: компилятор мемоизирует значения, но не отменяет обновления контекста', en: 'Yes: the compiler memoizes values but does not cancel context updates' } },
      { id: 'b', text: { ru: 'Нет: компилятор кэширует весь компонент', en: 'No: the compiler caches the whole component' } },
      { id: 'c', text: { ru: 'Только если компонент обёрнут в `memo`', en: 'Only if the component is wrapped in `memo`' } },
    ],
    correct: ['a'],
    explanation: {
      ru: 'Компилятор пропускает пересчёт при неизменных входах, а значение контекста — вход. При его смене компонент рендерится, как и с ручным `memo`.',
      en: 'The compiler skips recomputation for unchanged inputs, and the context value is an input. When it changes the component renders, as with manual `memo`.',
    },
    difficulty: 2,
  },
  {
    id: 'suspense-vs-error',
    kind: 'single',
    prompt: {
      ru: 'Один компонент бросил во время рендера промис, а другой — `Error`. Кто обрабатывает каждый случай?',
      en: 'One component threw a promise during render and another threw an `Error`. Who handles each case?',
    },
    options: [
      { id: 'a', text: { ru: 'Промис — ближайший Suspense, ошибку — ближайший error boundary', en: 'The promise — the nearest Suspense, the error — the nearest error boundary' } },
      { id: 'b', text: { ru: 'Оба — ближайший error boundary', en: 'Both — the nearest error boundary' } },
      { id: 'c', text: { ru: 'Оба — ближайший Suspense', en: 'Both — the nearest Suspense' } },
    ],
    correct: ['a'],
    explanation: {
      ru: 'Брошенный thenable означает «ещё не готов» и ведёт к fallback Suspense с повтором после выполнения. Любое другое значение — ошибка рендера для error boundary.',
      en: 'A thrown thenable means "not ready yet" and leads to a Suspense fallback with a retry after it resolves. Any other value is a render error for an error boundary.',
    },
    difficulty: 1,
  },
  {
    id: 'state-preservation-cross',
    kind: 'multiple',
    prompt: {
      ru: 'Какие события приведут к потере состояния компонента `Editor`?',
      en: 'Which events cause `Editor` to lose its state?',
    },
    options: [
      { id: 'a', text: { ru: 'Смена его `key`', en: 'Changing its `key`' } },
      { id: 'b', text: { ru: 'Приостановка в Suspense при первом монтировании, до первого коммита', en: 'Suspending on first mount, before its first commit' } },
      { id: 'c', text: { ru: 'Перерендер родителя с новыми props', en: 'A parent re-render with new props' } },
      { id: 'd', text: { ru: 'Смена значения контекста, который он читает', en: 'A change of a context value it reads' } },
    ],
    correct: ['a', 'b'],
    explanation: {
      ru: 'Новый ключ — новая идентичность; компонент, приостановившийся до первого коммита, монтируется заново при повторе. Новые props и смена контекста только перерендеривают компонент, сохраняя состояние.',
      en: 'A new key is a new identity; a component that suspended before its first commit mounts again on retry. New props and a context change only re-render the component and keep its state.',
    },
    difficulty: 3,
  },
];

export const reactTopicTasks: TaskDef[] = [
  {
    id: 'process-update-queue',
    title: { ru: 'Очередь обновлений с lanes', en: 'Update queue with lanes' },
    description: {
      ru: "Напишите `processUpdateQueue(baseState, queue, renderLanes)` — как React вычисляет состояние хука, когда часть обновлений имеет более низкий приоритет. `queue` — массив `{ lane, action }`, `action` — функция `state => state`. Обновление входит в рендер, если `(renderLanes & lane) === lane` (поэтому `lane === 0` входит всегда).\n\nИдите по очереди со `state = baseState`:\n\n- обновление не входит — пропустить; если это первое пропущенное, запомнить `newBaseState = state`; добавить обновление в `remaining`;\n- обновление входит — применить к `state`; если что-то уже пропущено, добавить в `remaining` его копию с `lane: 0` (чтобы следующий рендер применил его снова поверх пропущенных).\n\nЕсли ничего не пропущено, `newBaseState = state`. Верните `{ state, baseState: newBaseState, remaining }`.",
      en: "Write `processUpdateQueue(baseState, queue, renderLanes)` — how React computes a hook's state when some updates have lower priority. `queue` is an array of `{ lane, action }`, `action` is a function `state => state`. An update is included in the render if `(renderLanes & lane) === lane` (so `lane === 0` is always included).\n\nWalk the queue with `state = baseState`:\n\n- the update is not included — skip it; if it is the first skipped one, remember `newBaseState = state`; push the update to `remaining`;\n- the update is included — apply it to `state`; if something was skipped already, push a copy of it with `lane: 0` to `remaining` (so the next render applies it again on top of the skipped ones).\n\nIf nothing was skipped, `newBaseState = state`. Return `{ state, baseState: newBaseState, remaining }`.",
    },
    difficulty: 3,
    language: 'javascript',
    starter: 'function processUpdateQueue(baseState, queue, renderLanes) {\n  const state = queue.reduce((s, update) => update.action(s), baseState);\n  return { state, baseState: state, remaining: [] };\n}\n',
    solution: `function processUpdateQueue(baseState, queue, renderLanes) {
  let state = baseState;
  let newBaseState = null;
  const remaining = [];
  for (const update of queue) {
    const included = (renderLanes & update.lane) === update.lane;
    if (!included) {
      if (remaining.length === 0) newBaseState = state;
      remaining.push(update);
      continue;
    }
    if (remaining.length > 0) remaining.push({ lane: 0, action: update.action });
    state = update.action(state);
  }
  if (remaining.length === 0) newBaseState = state;
  return { state, baseState: newBaseState, remaining };
}
`,
    tests: `
const Sync = 0b10;
const Transition = 0b10000000;
const append = (letter) => (s) => s + letter;

test('all updates included', () => {
  const queue = [{ lane: Sync, action: append('B') }, { lane: Sync, action: append('C') }];
  expect(processUpdateQueue('A', queue, Sync)).toEqual({ state: 'ABC', baseState: 'ABC', remaining: [] });
});

test('a skipped transition keeps later updates for a rebase', () => {
  const d = append('D');
  const queue = [
    { lane: Sync, action: append('B') },
    { lane: Transition, action: append('C') },
    { lane: Sync, action: d },
  ];
  const first = processUpdateQueue('A', queue, Sync);
  expect(first.state).toBe('ABD');
  expect(first.baseState).toBe('AB');
  expect(first.remaining).toHaveLength(2);
  expect(first.remaining[0].lane).toBe(Transition);
  expect(first.remaining[1]).toEqual({ lane: 0, action: d });
});

test('the next render replays from the base state in order', () => {
  const queue = [
    { lane: Sync, action: append('B') },
    { lane: Transition, action: append('C') },
    { lane: Sync, action: append('D') },
  ];
  const first = processUpdateQueue('A', queue, Sync);
  const second = processUpdateQueue(first.baseState, first.remaining, Transition);
  expect(second).toEqual({ state: 'ABCD', baseState: 'ABCD', remaining: [] });
});

test('order is preserved, not priority', () => {
  const queue = [
    { lane: Transition, action: (s) => s * 10 },
    { lane: Sync, action: (s) => s + 1 },
  ];
  const first = processUpdateQueue(1, queue, Sync);
  expect(first.state).toBe(2);
  const second = processUpdateQueue(first.baseState, first.remaining, Transition);
  expect(second.state).toBe(11);
});
`,
    hints: [
      { ru: 'После первого пропуска каждое следующее обновление тоже попадает в `remaining`, даже если применено сейчас.', en: 'After the first skip every following update also goes to `remaining`, even if it is applied now.' },
    ],
  },
];
