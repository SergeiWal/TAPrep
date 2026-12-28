import type { SectionDef } from '../../../types';

export const hooks: SectionDef = {
  id: 'hooks',
  title: { ru: 'Хуки изнутри', en: 'Hooks internals' },
  summary: {
    ru: 'Хуки как связный список на fiber, обновления состояния и батчинг, эффекты, refs.',
    en: 'Hooks as a linked list on the fiber, state updates and batching, effects, refs.',
  },
  articles: [
    {
      id: 'hooks-linked-list',
      title: { ru: 'Хуки как связный список и правила хуков', en: 'Hooks as a linked list and the rules of hooks' },
      summary: {
        ru: 'Где хранится состояние хуков, диспетчеры mount и update и почему порядок вызовов неизменен.',
        en: 'Where hook state is stored, the mount and update dispatchers and why call order must not change.',
      },
      sources: [
        { title: 'react.dev — Rules of Hooks', url: 'https://react.dev/reference/rules/rules-of-hooks' },
        { title: 'jser.dev — How does useState() work internally in React', url: 'https://jser.dev/2023-06-19-how-does-usestate-work/' },
        { title: 'React source — ReactFiberHooks', url: 'https://github.com/facebook/react/blob/main/packages/react-reconciler/src/ReactFiberHooks.js' },
      ],
      quiz: [
        {
          id: 'storage',
          kind: 'single',
          prompt: { ru: 'Где хранится состояние `useState` функционального компонента?', en: 'Where is the `useState` state of a function component stored?' },
          options: [
            { id: 'a', text: { ru: 'В связном списке хуков на `fiber.memoizedState`', en: 'In the hooks linked list on `fiber.memoizedState`' } },
            { id: 'b', text: { ru: 'В замыкании функции компонента', en: 'In the closure of the component function' } },
            { id: 'c', text: { ru: 'В глобальном Map по имени переменной', en: 'In a global Map keyed by variable name' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Функция компонента вызывается заново, и её замыкание не переживает рендер. Имён переменных React не знает — только порядок вызовов.',
            en: 'The component function is called anew and its closure does not survive the render. React does not know variable names — only call order.',
          },
          difficulty: 1,
        },
        {
          id: 'why-order',
          kind: 'single',
          prompt: { ru: 'Почему хуки нельзя вызывать внутри условий?', en: 'Why can\'t hooks be called inside conditions?' },
          options: [
            { id: 'a', text: { ru: 'При обновлении React сопоставляет n-й вызов с n-м хуком в списке; пропуск сдвигает всё', en: 'On update React matches the n-th call with the n-th hook in the list; skipping one shifts everything' } },
            { id: 'b', text: { ru: 'Условия замедляют рендер', en: 'Conditions slow down rendering' } },
            { id: 'c', text: { ru: 'Так требует синтаксис JSX', en: 'JSX syntax requires it' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'У хуков нет идентификаторов, только позиция в списке. Если хук пропущен, следующие прочитают чужие ячейки. К скорости и JSX это отношения не имеет.',
            en: 'Hooks have no identifiers, only a position in the list. If one is skipped, the following ones read the wrong slots. Speed and JSX are unrelated.',
          },
          difficulty: 1,
        },
        {
          id: 'dispatchers',
          kind: 'multiple',
          prompt: { ru: 'Что верно про диспетчеры хуков?', en: 'What is true about hook dispatchers?' },
          options: [
            { id: 'a', text: { ru: 'На первом рендере `useState` создаёт новый объект хука', en: 'On the first render `useState` creates a new hook object' } },
            { id: 'b', text: { ru: 'На обновлении `useState` берёт следующий хук из списка прошлого рендера', en: 'On update `useState` takes the next hook from the previous render\'s list' } },
            { id: 'c', text: { ru: 'Вне рендера вызов хука бросает «Invalid hook call»', en: 'Outside rendering a hook call throws "Invalid hook call"' } },
            { id: 'd', text: { ru: 'Диспетчер выбирается один раз при загрузке модуля', en: 'The dispatcher is chosen once when the module loads' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: '`renderWithHooks` переключает диспетчер перед каждым вызовом компонента: mount или update в зависимости от наличия current fiber.',
            en: '`renderWithHooks` switches the dispatcher before every component call: mount or update depending on whether a current fiber exists.',
          },
          difficulty: 2,
        },
        {
          id: 'custom-hook-state',
          kind: 'single',
          prompt: { ru: 'Два компонента используют один кастомный хук `useToggle`. Общее ли у них состояние?', en: 'Two components use one custom hook `useToggle`. Do they share state?' },
          options: [
            { id: 'a', text: { ru: 'Нет: хуки внутри становятся элементами списка каждого компонента', en: 'No: the hooks inside become entries of each component\'s own list' } },
            { id: 'b', text: { ru: 'Да: хук — один модуль', en: 'Yes: the hook is one module' } },
            { id: 'c', text: { ru: 'Да, если хук объявлен вне компонентов', en: 'Yes, if the hook is declared outside components' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Кастомный хук — обычная функция; его `useState` записывается в fiber того компонента, который его вызвал. Разделяется логика, а не состояние.',
            en: 'A custom hook is a plain function; its `useState` is stored on the fiber of the calling component. Logic is shared, not state.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'hook-slots',
          title: { ru: 'Ячейки хуков: useMemo и useRef', en: 'Hook slots: useMemo and useRef' },
          description: {
            ru: "Напишите `createHookStore()`, имитирующий список хуков одного компонента. Верните объект:\n\n- `beginRender()` — начинает рендер, курсор на первую ячейку;\n- `useMemo(factory, deps)` — на первом рендере вызывает `factory`; дальше вызывает снова, только если какая-то зависимость изменилась по `Object.is` (или длина массива другая), иначе возвращает сохранённое значение;\n- `useRef(initial)` — возвращает один и тот же объект `{ current }` во всех рендерах;\n- `endRender()` — если число вызванных хуков отличается от прошлого рендера, бросает `Error` с текстом `'Hook count changed'`.\n\nЯчейки сопоставляются только по порядку вызова.",
            en: "Write `createHookStore()` that imitates one component's hook list. Return an object:\n\n- `beginRender()` — starts a render, the cursor at the first slot;\n- `useMemo(factory, deps)` — calls `factory` on the first render; later calls it again only if some dependency changed by `Object.is` (or the array length differs), otherwise returns the stored value;\n- `useRef(initial)` — returns the same `{ current }` object on every render;\n- `endRender()` — if the number of hooks called differs from the previous render, throws an `Error` with the text `'Hook count changed'`.\n\nSlots are matched by call order only.",
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function createHookStore() {\n  return {\n    beginRender() {},\n    useMemo(factory, deps) {\n      return factory();\n    },\n    useRef(initial) {\n      return { current: initial };\n    },\n    endRender() {},\n  };\n}\n',
          solution: `function createHookStore() {
  const slots = [];
  let cursor = 0;
  let previousCount = null;
  const changed = (a, b) => a.length !== b.length || a.some((dep, i) => !Object.is(dep, b[i]));
  return {
    beginRender() {
      cursor = 0;
    },
    useMemo(factory, deps) {
      const i = cursor++;
      const slot = slots[i];
      if (slot && !changed(slot.deps, deps)) return slot.value;
      slots[i] = { value: factory(), deps };
      return slots[i].value;
    },
    useRef(initial) {
      const i = cursor++;
      if (!slots[i]) slots[i] = { current: initial };
      return slots[i];
    },
    endRender() {
      if (previousCount !== null && previousCount !== cursor) throw new Error('Hook count changed');
      previousCount = cursor;
    },
  };
}
`,
          tests: `
test('useMemo recomputes only when deps change', () => {
  const store = createHookStore();
  const factory = fn((n) => n * 2);
  const render = (n) => {
    store.beginRender();
    const value = store.useMemo(() => factory(n), [n]);
    store.endRender();
    return value;
  };
  expect(render(1)).toBe(2);
  expect(render(1)).toBe(2);
  expect(factory).toHaveBeenCalledTimes(1);
  expect(render(3)).toBe(6);
  expect(factory).toHaveBeenCalledTimes(2);
});

test('deps are compared with Object.is', () => {
  const store = createHookStore();
  let calls = 0;
  const render = (dep) => {
    store.beginRender();
    store.useMemo(() => ++calls, [dep]);
    store.endRender();
  };
  render(NaN);
  render(NaN);
  expect(calls).toBe(1);
  render({});
  render({});
  expect(calls).toBe(3);
});

test('useRef keeps the same object', () => {
  const store = createHookStore();
  store.beginRender();
  const first = store.useRef(0);
  store.endRender();
  first.current = 5;
  store.beginRender();
  const second = store.useRef(0);
  store.endRender();
  expect(second).toBe(first);
  expect(second.current).toBe(5);
});

test('slots follow call order', () => {
  const store = createHookStore();
  store.beginRender();
  const ref = store.useRef('a');
  const memo = store.useMemo(() => 'm', []);
  store.endRender();
  store.beginRender();
  expect(store.useRef('x')).toBe(ref);
  expect(store.useMemo(() => 'other', [])).toBe(memo);
  store.endRender();
});

test('a changed hook count throws', () => {
  const store = createHookStore();
  store.beginRender();
  store.useRef(1);
  store.useRef(2);
  store.endRender();
  store.beginRender();
  store.useRef(1);
  expect(() => store.endRender()).toThrow('Hook count changed');
});
`,
          hints: [
            { ru: 'Храните массив ячеек и курсор, который `beginRender` сбрасывает в 0.', en: 'Keep an array of slots and a cursor that `beginRender` resets to 0.' },
          ],
        },
      ],
    },
    {
      id: 'state-updates-batching',
      title: { ru: 'Обновления состояния и батчинг', en: 'State updates and batching' },
      summary: {
        ru: 'Очередь обновлений, функции-обновители, ранний bailout, автоматический батчинг и flushSync.',
        en: 'The update queue, updater functions, eager bailout, automatic batching and flushSync.',
      },
      sources: [
        { title: 'react.dev — Queueing a Series of State Updates', url: 'https://react.dev/learn/queueing-a-series-of-state-updates' },
        { title: 'React 18 — Automatic batching', url: 'https://react.dev/blog/2022/03/29/react-v18#new-feature-automatic-batching' },
        { title: 'react.dev — flushSync', url: 'https://react.dev/reference/react-dom/flushSync' },
      ],
      quiz: [
        {
          id: 'mixed-queue',
          kind: 'single',
          prompt: {
            ru: 'Каким будет `n` в следующем рендере, если сейчас `n === 0`?\n\n```jsx\nsetN(n + 5);\nsetN((x) => x + 1);\nsetN(42);\nsetN((x) => x * 2);\n```',
            en: 'What is `n` in the next render if `n === 0` now?\n\n```jsx\nsetN(n + 5);\nsetN((x) => x + 1);\nsetN(42);\nsetN((x) => x * 2);\n```',
          },
          options: [
            { id: 'a', text: '84' },
            { id: 'b', text: '12' },
            { id: 'c', text: '42' },
            { id: 'd', text: '0' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Очередь применяется по порядку: 5 → 6 → 42 → 84. Значение заменяет состояние, функция получает результат предыдущего шага.',
            en: 'The queue is applied in order: 5 → 6 → 42 → 84. A value replaces the state, a function receives the previous step\'s result.',
          },
          difficulty: 2,
        },
        {
          id: 'auto-batching',
          kind: 'single',
          prompt: {
            ru: 'Сколько рендеров вызовет этот код в React 18+ с `createRoot`?\n\n```js\nsetTimeout(() => {\n  setA(1);\n  setB(2);\n}, 0);\n```',
            en: 'How many renders does this code cause in React 18+ with `createRoot`?\n\n```js\nsetTimeout(() => {\n  setA(1);\n  setB(2);\n}, 0);\n```',
          },
          options: [
            { id: 'a', text: '1' },
            { id: 'b', text: '2' },
            { id: 'c', text: '0' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'С React 18 батчинг автоматический и вне обработчиков событий. В React 17 этот код вызывал два рендера.',
            en: 'Since React 18 batching is automatic outside event handlers too. In React 17 this code caused two renders.',
          },
          difficulty: 1,
        },
        {
          id: 'flush-sync',
          kind: 'single',
          prompt: { ru: 'Зачем нужен `flushSync`?', en: 'What is `flushSync` for?' },
          options: [
            { id: 'a', text: { ru: 'Синхронно применить обновления, чтобы сразу прочитать обновлённый DOM', en: 'Apply updates synchronously so the updated DOM can be read right away' } },
            { id: 'b', text: { ru: 'Ускорить любые обновления', en: 'Make any update faster' } },
            { id: 'c', text: { ru: 'Отменить запланированные обновления', en: 'Cancel scheduled updates' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`flushSync` отключает батчинг для своего колбэка: рендер и коммит происходят до возврата. Это часто медленнее, а не быстрее.',
            en: '`flushSync` opts its callback out of batching: render and commit happen before it returns. That is often slower, not faster.',
          },
          difficulty: 1,
        },
        {
          id: 'same-value',
          kind: 'multiple',
          prompt: { ru: 'Что верно, если вызвать `setUser(user)` с тем же объектом?', en: 'What is true when calling `setUser(user)` with the same object?' },
          options: [
            { id: 'a', text: { ru: 'React сравнит по `Object.is` и может не рендерить вовсе', en: 'React compares with `Object.is` and may not render at all' } },
            { id: 'b', text: { ru: 'Дети не будут перерендерены из-за этого вызова', en: 'Children will not re-render because of this call' } },
            { id: 'c', text: { ru: 'Если объект был мутирован, изменения отобразятся', en: 'If the object was mutated, the changes will show' } },
            { id: 'd', text: { ru: 'React сделает глубокое сравнение полей', en: 'React does a deep field comparison' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Сравнение поверхностное (`Object.is`), поэтому мутированный объект с той же ссылкой выглядит неизменённым, и изменения не отобразятся.',
            en: 'The comparison is shallow (`Object.is`), so a mutated object with the same reference looks unchanged and the changes will not show.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'batched-store',
          title: { ru: 'Симуляция батчинга', en: 'Batching simulation' },
          description: {
            ru: 'Напишите `createBatchedStore(initial, onRender)`. Верните `{ getState, setState, batch }`:\n\n- `setState(action)` — `action` — значение или функция `prev => next`;\n- вне `batch` обновление применяется сразу, и если состояние изменилось по `Object.is`, вызывается `onRender(state)`;\n- `batch(fn)` вызывает `fn`; обновления внутри копятся и применяются по порядку в конце, после чего `onRender` вызывается **один раз**, если итог отличается от состояния до батча;\n- вложенный `batch` рендерит только в конце внешнего;\n- `getState()` внутри батча возвращает состояние до батча (снимок).',
            en: 'Write `createBatchedStore(initial, onRender)`. Return `{ getState, setState, batch }`:\n\n- `setState(action)` — `action` is a value or a function `prev => next`;\n- outside `batch` the update applies immediately, and if the state changed by `Object.is`, `onRender(state)` is called;\n- `batch(fn)` calls `fn`; updates inside are queued and applied in order at the end, then `onRender` is called **once** if the result differs from the state before the batch;\n- a nested `batch` renders only at the end of the outer one;\n- `getState()` inside a batch returns the state before the batch (a snapshot).',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function createBatchedStore(initial, onRender) {\n  let state = initial;\n  return {\n    getState: () => state,\n    setState(action) {\n      state = typeof action === \'function\' ? action(state) : action;\n      onRender(state);\n    },\n    batch(fn) {\n      fn();\n    },\n  };\n}\n',
          solution: `function createBatchedStore(initial, onRender) {
  let state = initial;
  let depth = 0;
  let queue = [];
  const apply = (prev, action) => (typeof action === 'function' ? action(prev) : action);
  return {
    getState: () => state,
    setState(action) {
      if (depth > 0) {
        queue.push(action);
        return;
      }
      const next = apply(state, action);
      if (!Object.is(next, state)) {
        state = next;
        onRender(state);
      }
    },
    batch(fn) {
      depth++;
      try {
        fn();
      } finally {
        depth--;
      }
      if (depth > 0) return;
      const before = state;
      const pending = queue;
      queue = [];
      state = pending.reduce(apply, state);
      if (!Object.is(before, state)) onRender(state);
    },
  };
}
`,
          tests: `
test('updates outside a batch render immediately', () => {
  const onRender = fn();
  const store = createBatchedStore(0, onRender);
  store.setState(1);
  store.setState((n) => n + 1);
  expect(store.getState()).toBe(2);
  expect(onRender).toHaveBeenCalledTimes(2);
});

test('a batch renders once with updaters applied in order', () => {
  const onRender = fn();
  const store = createBatchedStore(0, onRender);
  store.batch(() => {
    store.setState((n) => n + 1);
    store.setState((n) => n + 1);
    store.setState((n) => n * 10);
  });
  expect(store.getState()).toBe(20);
  expect(onRender).toHaveBeenCalledTimes(1);
  expect(onRender).toHaveBeenCalledWith(20);
});

test('state inside a batch is a snapshot', () => {
  const store = createBatchedStore(0, () => {});
  let seen;
  store.batch(() => {
    store.setState(5);
    seen = store.getState();
  });
  expect(seen).toBe(0);
  expect(store.getState()).toBe(5);
});

test('nested batches render once at the end', () => {
  const onRender = fn();
  const store = createBatchedStore('a', onRender);
  store.batch(() => {
    store.setState('b');
    store.batch(() => store.setState('c'));
    expect(onRender).toHaveBeenCalledTimes(0);
  });
  expect(onRender).toHaveBeenCalledTimes(1);
  expect(store.getState()).toBe('c');
});

test('no render when the value does not change', () => {
  const onRender = fn();
  const store = createBatchedStore(1, onRender);
  store.setState(1);
  store.batch(() => {
    store.setState(2);
    store.setState(1);
  });
  expect(onRender).toHaveBeenCalledTimes(0);
});
`,
          hints: [
            { ru: 'Счётчик глубины батча и массив отложенных действий; применяйте их `reduce` в конце внешнего батча.', en: 'A batch depth counter and an array of pending actions; `reduce` them at the end of the outer batch.' },
          ],
        },
      ],
    },
    {
      id: 'effects',
      title: { ru: 'Эффекты: useEffect, useLayoutEffect, useInsertionEffect', en: 'Effects: useEffect, useLayoutEffect, useInsertionEffect' },
      summary: {
        ru: 'Зависимости и очистка, три момента выполнения эффектов, двойной запуск в StrictMode и когда эффект не нужен.',
        en: 'Dependencies and cleanup, the three moments effects run, the StrictMode double run and when an effect is not needed.',
      },
      sources: [
        { title: 'react.dev — Synchronizing with Effects', url: 'https://react.dev/learn/synchronizing-with-effects' },
        { title: 'react.dev — You Might Not Need an Effect', url: 'https://react.dev/learn/you-might-not-need-an-effect' },
        { title: 'react.dev — useLayoutEffect', url: 'https://react.dev/reference/react/useLayoutEffect' },
        { title: 'react.dev — useInsertionEffect', url: 'https://react.dev/reference/react/useInsertionEffect' },
        { title: 'react.dev — useEffectEvent', url: 'https://react.dev/reference/react/useEffectEvent' },
      ],
      quiz: [
        {
          id: 'cleanup-values',
          kind: 'single',
          prompt: {
            ru: '`roomId` меняется с `"a"` на `"b"`. Что выведется?\n\n```jsx\nuseEffect(() => {\n  console.log("connect " + roomId);\n  return () => console.log("disconnect " + roomId);\n}, [roomId]);\n```',
            en: '`roomId` changes from `"a"` to `"b"`. What is printed?\n\n```jsx\nuseEffect(() => {\n  console.log("connect " + roomId);\n  return () => console.log("disconnect " + roomId);\n}, [roomId]);\n```',
          },
          options: [
            { id: 'a', text: '`disconnect a`, `connect b`' },
            { id: 'b', text: '`disconnect b`, `connect b`' },
            { id: 'c', text: '`connect b`, `disconnect a`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Сначала выполняется очистка прошлого эффекта, и её замыкание помнит `roomId` прошлого рендера — `"a"`. Затем setup с новым значением.',
            en: 'The previous effect\'s cleanup runs first, and its closure remembers the previous render\'s `roomId` — `"a"`. Then setup runs with the new value.',
          },
          difficulty: 2,
        },
        {
          id: 'which-hook',
          kind: 'single',
          prompt: { ru: 'Нужно измерить высоту элемента и спозиционировать подсказку без мерцания. Какой хук?', en: 'You need to measure an element and position a tooltip without flicker. Which hook?' },
          options: [
            { id: 'a', text: '`useLayoutEffect`' },
            { id: 'b', text: '`useEffect`' },
            { id: 'c', text: '`useInsertionEffect`' },
            { id: 'd', text: '`useMemo`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`useLayoutEffect` выполняется после мутаций DOM, но до отрисовки, и обновление состояния в нём отрендерится до показа кадра. `useEffect` может показать промежуточный кадр; `useInsertionEffect` не имеет доступа к refs.',
            en: '`useLayoutEffect` runs after DOM mutations but before paint, and a state update inside it renders before the frame is shown. `useEffect` may show an intermediate frame; `useInsertionEffect` has no access to refs.',
          },
          difficulty: 1,
        },
        {
          id: 'object-dep',
          kind: 'single',
          prompt: {
            ru: 'Почему эффект выполняется на каждом рендере?\n\n```jsx\nconst options = { serverUrl, roomId };\nuseEffect(() => {\n  const c = createConnection(options);\n  c.connect();\n  return () => c.disconnect();\n}, [options]);\n```',
            en: 'Why does the effect run on every render?\n\n```jsx\nconst options = { serverUrl, roomId };\nuseEffect(() => {\n  const c = createConnection(options);\n  c.connect();\n  return () => c.disconnect();\n}, [options]);\n```',
          },
          options: [
            { id: 'a', text: { ru: '`options` — новый объект на каждом рендере, `Object.is` возвращает `false`', en: '`options` is a new object every render, `Object.is` returns `false`' } },
            { id: 'b', text: { ru: 'React сравнивает объекты глубоко и находит различия', en: 'React compares objects deeply and finds differences' } },
            { id: 'c', text: { ru: 'Эффект с очисткой всегда выполняется на каждом рендере', en: 'An effect with a cleanup always runs every render' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Зависимости сравниваются по ссылке. Создайте объект внутри эффекта и укажите в зависимостях примитивы `serverUrl` и `roomId`.',
            en: 'Dependencies are compared by reference. Create the object inside the effect and list the primitives `serverUrl` and `roomId` as deps.',
          },
          difficulty: 1,
        },
        {
          id: 'not-needed',
          kind: 'multiple',
          prompt: { ru: 'В каких случаях эффект — неподходящий инструмент?', en: 'In which cases is an effect the wrong tool?' },
          options: [
            { id: 'a', text: { ru: 'Вычислить `fullName` из `firstName` и `lastName`', en: 'Compute `fullName` from `firstName` and `lastName`' } },
            { id: 'b', text: { ru: 'Отправить POST после клика по кнопке «Купить»', en: 'Send a POST after clicking a "Buy" button' } },
            { id: 'c', text: { ru: 'Подписаться на событие `resize` окна', en: 'Subscribe to the window `resize` event' } },
            { id: 'd', text: { ru: 'Сбросить состояние формы при смене `userId`', en: 'Reset form state when `userId` changes' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Производные данные считаются в рендере, реакция на действие — в обработчике, сброс — через `key`. Подписка на внешнее событие — как раз задача эффекта.',
            en: 'Derived data is computed in render, reacting to an action happens in the handler, a reset uses `key`. Subscribing to an external event is exactly an effect\'s job.',
          },
          difficulty: 2,
        },
        {
          id: 'strict-effects',
          kind: 'single',
          prompt: { ru: 'В разработке под StrictMode эффект подключения к чату открывает два соединения. Как правильно исправить?', en: 'In development under StrictMode a chat effect opens two connections. What is the correct fix?' },
          options: [
            { id: 'a', text: { ru: 'Вернуть очистку, которая закрывает соединение', en: 'Return a cleanup that closes the connection' } },
            { id: 'b', text: { ru: 'Хранить флаг «уже запущен» в ref и пропускать второй запуск', en: 'Keep an "already ran" flag in a ref and skip the second run' } },
            { id: 'c', text: { ru: 'Убрать StrictMode', en: 'Remove StrictMode' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'StrictMode показывает отсутствие очистки. С правильной очисткой цикл setup → cleanup → setup оставляет одно соединение. Флаг в ref прячет ошибку, которая проявится при реальном перемонтировании.',
            en: 'StrictMode reveals the missing cleanup. With a correct cleanup, setup → cleanup → setup leaves one connection. A ref flag hides a bug that shows up on a real remount.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'effect-runner',
          title: { ru: 'Планировщик эффектов', en: 'Effect scheduler' },
          description: {
            ru: 'Напишите `createEffectRunner()`, возвращающий `{ render(effects), unmount() }`. `effects` — массив `{ setup, deps }` одного компонента в порядке вызова хуков. На каждом `render`:\n\n- эффект нужно выполнить, если это первый рендер, `deps` равен `undefined` или какая-то зависимость изменилась по `Object.is` (или изменилась длина);\n- сначала по порядку вызываются **все** очистки эффектов, которые будут перезапущены (если прошлый setup вернул функцию), затем по порядку их новые `setup`;\n- значение, возвращённое `setup`, сохраняется как очистка, если это функция.\n\n`unmount()` вызывает по порядку все сохранённые очистки.',
            en: 'Write `createEffectRunner()` returning `{ render(effects), unmount() }`. `effects` is an array of `{ setup, deps }` of one component in hook call order. On every `render`:\n\n- an effect must run if it is the first render, `deps` is `undefined`, or some dependency changed by `Object.is` (or the length changed);\n- first **all** cleanups of the effects that will re-run are called in order (if the previous setup returned a function), then their new `setup`s in order;\n- the value returned by `setup` is stored as the cleanup if it is a function.\n\n`unmount()` calls all stored cleanups in order.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function createEffectRunner() {\n  return {\n    render(effects) {\n      effects.forEach((effect) => effect.setup());\n    },\n    unmount() {},\n  };\n}\n',
          solution: `function createEffectRunner() {
  let previous = null;
  let cleanups = [];
  const changed = (prev, next) =>
    next === undefined || prev === undefined || prev.length !== next.length || next.some((dep, i) => !Object.is(dep, prev[i]));
  return {
    render(effects) {
      const toRun = effects.map((effect, i) => previous === null || changed(previous[i]?.deps, effect.deps));
      toRun.forEach((run, i) => {
        if (run && typeof cleanups[i] === 'function') cleanups[i]();
      });
      toRun.forEach((run, i) => {
        if (run) {
          const result = effects[i].setup();
          cleanups[i] = typeof result === 'function' ? result : undefined;
        }
      });
      previous = effects;
    },
    unmount() {
      cleanups.forEach((cleanup) => typeof cleanup === 'function' && cleanup());
      cleanups = [];
    },
  };
}
`,
          tests: `
function effect(log, name, deps) {
  return {
    deps,
    setup: () => {
      log.push('setup ' + name);
      return () => log.push('cleanup ' + name);
    },
  };
}

test('runs on mount, skips when deps are equal', () => {
  const log = [];
  const runner = createEffectRunner();
  runner.render([effect(log, 'a', [1])]);
  runner.render([effect(log, 'a', [1])]);
  expect(log).toEqual(['setup a']);
});

test('cleanup before the new setup when deps change', () => {
  const log = [];
  const runner = createEffectRunner();
  runner.render([effect(log, 'a', [1])]);
  runner.render([effect(log, 'a', [2])]);
  expect(log).toEqual(['setup a', 'cleanup a', 'setup a']);
});

test('all cleanups run before all setups', () => {
  const log = [];
  const runner = createEffectRunner();
  runner.render([effect(log, 'a', [1]), effect(log, 'b', [1]), effect(log, 'c', [1])]);
  log.length = 0;
  runner.render([effect(log, 'a', [2]), effect(log, 'b', [1]), effect(log, 'c', [2])]);
  expect(log).toEqual(['cleanup a', 'cleanup c', 'setup a', 'setup c']);
});

test('undefined deps run every render, [] only once', () => {
  const log = [];
  const runner = createEffectRunner();
  runner.render([effect(log, 'always'), effect(log, 'once', [])]);
  runner.render([effect(log, 'always'), effect(log, 'once', [])]);
  expect(log).toEqual(['setup always', 'setup once', 'cleanup always', 'setup always']);
});

test('setup without cleanup and unmount', () => {
  const log = [];
  const runner = createEffectRunner();
  runner.render([{ deps: [], setup: () => log.push('plain') }, effect(log, 'x', [])]);
  runner.unmount();
  expect(log).toEqual(['plain', 'setup x', 'cleanup x']);
});
`,
          hints: [
            { ru: 'Сначала вычислите, какие эффекты перезапускаются, затем двумя проходами вызовите очистки и setup.', en: 'First compute which effects re-run, then call cleanups and setups in two passes.' },
          ],
        },
      ],
    },
    {
      id: 'refs',
      title: { ru: 'Refs и useImperativeHandle', en: 'Refs and useImperativeHandle' },
      summary: {
        ru: 'useRef против useState, DOM-refs, ref-колбэки с очисткой, ref как проп и императивный handle.',
        en: 'useRef versus useState, DOM refs, ref callbacks with cleanup, ref as a prop and imperative handles.',
      },
      sources: [
        { title: 'react.dev — Referencing Values with Refs', url: 'https://react.dev/learn/referencing-values-with-refs' },
        { title: 'react.dev — Manipulating the DOM with Refs', url: 'https://react.dev/learn/manipulating-the-dom-with-refs' },
        { title: 'react.dev — useImperativeHandle', url: 'https://react.dev/reference/react/useImperativeHandle' },
        { title: 'React 19 — ref as a prop', url: 'https://react.dev/blog/2024/12/05/react-19#ref-as-a-prop' },
      ],
      quiz: [
        {
          id: 'ref-render',
          kind: 'single',
          prompt: { ru: 'Что произойдёт при `ref.current = 5` в обработчике клика?', en: 'What happens on `ref.current = 5` in a click handler?' },
          options: [
            { id: 'a', text: { ru: 'Значение сохранится, рендера не будет', en: 'The value is stored, no render happens' } },
            { id: 'b', text: { ru: 'Компонент перерендерится', en: 'The component re-renders' } },
            { id: 'c', text: { ru: 'Ошибка: ref только для чтения', en: 'An error: refs are read-only' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Ref — изменяемая коробка, которую React не отслеживает. Для данных, влияющих на интерфейс, нужен state.',
            en: 'A ref is a mutable box React does not track. Data that affects the UI belongs in state.',
          },
          difficulty: 1,
        },
        {
          id: 'when-attached',
          kind: 'single',
          prompt: { ru: 'Когда React записывает DOM-узел в `ref.current`?', en: 'When does React write the DOM node into `ref.current`?' },
          options: [
            { id: 'a', text: { ru: 'В коммите, в подфазе layout, до `useLayoutEffect`', en: 'In the commit, in the layout sub-phase, before `useLayoutEffect`' } },
            { id: 'b', text: { ru: 'Во время рендера компонента', en: 'While the component renders' } },
            { id: 'c', text: { ru: 'После выполнения `useEffect`', en: 'After `useEffect` runs' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Во время рендера DOM-узла ещё может не быть. Refs привязываются в коммите, поэтому уже доступны и в layout-эффектах, и в обычных эффектах.',
            en: 'During render the DOM node may not exist yet. Refs are attached in the commit, so they are available in layout effects and regular effects.',
          },
          difficulty: 2,
        },
        {
          id: 'react19-refs',
          kind: 'multiple',
          prompt: { ru: 'Что изменилось в работе с refs в React 19?', en: 'What changed about refs in React 19?' },
          options: [
            { id: 'a', text: { ru: 'Функциональный компонент получает `ref` как обычный проп', en: 'A function component receives `ref` as a regular prop' } },
            { id: 'b', text: { ru: 'Ref-колбэк может вернуть функцию очистки', en: 'A ref callback may return a cleanup function' } },
            { id: 'c', text: { ru: '`useRef` теперь вызывает рендер при изменении', en: '`useRef` now triggers a render on change' } },
            { id: 'd', text: { ru: '`forwardRef` удалён из React', en: '`forwardRef` was removed from React' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: '`forwardRef` по-прежнему работает, его только планируют объявить устаревшим. `useRef` рендер не вызывает.',
            en: '`forwardRef` still works; it is only planned for deprecation. `useRef` does not trigger renders.',
          },
          difficulty: 2,
        },
        {
          id: 'imperative-handle',
          kind: 'single',
          prompt: { ru: 'Что получит родитель в `ref.current`, если ребёнок вызвал `useImperativeHandle(ref, () => ({ focus }))`?', en: 'What does the parent get in `ref.current` if the child calls `useImperativeHandle(ref, () => ({ focus }))`?' },
          options: [
            { id: 'a', text: { ru: 'Объект `{ focus }`', en: 'The object `{ focus }`' } },
            { id: 'b', text: { ru: 'DOM-узел ребёнка', en: 'The child\'s DOM node' } },
            { id: 'c', text: { ru: 'Экземпляр компонента', en: 'The component instance' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`useImperativeHandle` заменяет значение ref тем, что вернула функция. Так ребёнок открывает ограниченный API, а не весь узел.',
            en: '`useImperativeHandle` replaces the ref value with what the function returns. The child exposes a limited API instead of the whole node.',
          },
          difficulty: 1,
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'ref-vs-state-snapshot',
      kind: 'single',
      prompt: {
        ru: 'Что выведет `console.log` через секунду после клика, если за эту секунду был ещё один клик?\n\n```jsx\nconst [n, setN] = useState(0);\nconst ref = useRef(0);\nfunction onClick() {\n  setN(n + 1);\n  ref.current += 1;\n  setTimeout(() => console.log(n, ref.current), 1000);\n}\n```\n\n(Речь о первом таймере; до первого клика оба значения `0`.)',
        en: 'What does `console.log` print one second after the click, if there was one more click during that second?\n\n```jsx\nconst [n, setN] = useState(0);\nconst ref = useRef(0);\nfunction onClick() {\n  setN(n + 1);\n  ref.current += 1;\n  setTimeout(() => console.log(n, ref.current), 1000);\n}\n```\n\n(The first timer; both values are `0` before the first click.)',
      },
      options: [
        { id: 'a', text: '`0 2`' },
        { id: 'b', text: '`1 2`' },
        { id: 'c', text: '`0 1`' },
        { id: 'd', text: '`2 2`' },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Первый таймер замкнул `n` из рендера, где оно было `0`. Ref — один объект на все рендеры, и к моменту вывода второй клик довёл его до `2`.',
        en: 'The first timer closed over `n` from the render where it was `0`. A ref is one object for all renders, and by print time the second click made it `2`.',
      },
      difficulty: 3,
    },
    {
      id: 'effect-and-list',
      kind: 'single',
      prompt: { ru: 'Где React хранит эффекты компонента для фазы commit?', en: 'Where does React keep a component\'s effects for the commit phase?' },
      options: [
        { id: 'a', text: { ru: 'В объектах хуков и дополнительно в кольцевом списке на `fiber.updateQueue`', en: 'In the hook objects and also in a circular list on `fiber.updateQueue`' } },
        { id: 'b', text: { ru: 'В глобальном массиве всех эффектов приложения', en: 'In a global array of all app effects' } },
        { id: 'c', text: { ru: 'В `ref` компонента', en: 'In the component\'s `ref`' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Эффект — хук со своей ячейкой, а для быстрого обхода в commit они ещё связаны в список на `updateQueue`. Флаги `Passive`/`Update` на fiber говорят, что их нужно выполнить.',
        en: 'An effect is a hook with its own slot, and for fast traversal in the commit effects are also chained on `updateQueue`. The `Passive`/`Update` flags on the fiber say they must run.',
      },
      difficulty: 2,
    },
    {
      id: 'hooks-rules-scope',
      kind: 'multiple',
      prompt: { ru: 'Какие вызовы нарушают правила хуков?', en: 'Which calls break the rules of hooks?' },
      options: [
        { id: 'a', text: { ru: '`useState` внутри `if (isOpen)`', en: '`useState` inside `if (isOpen)`' } },
        { id: 'b', text: { ru: '`useEffect` после раннего `return null`', en: '`useEffect` after an early `return null`' } },
        { id: 'c', text: { ru: '`useRef` внутри кастомного хука `useTimer`', en: '`useRef` inside a custom hook `useTimer`' } },
        { id: 'd', text: { ru: '`use(promise)` внутри `if`', en: '`use(promise)` inside an `if`' } },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: 'Условный вызов и вызов после раннего выхода меняют число хуков между рендерами. Кастомные хуки — законное место для хуков, а `use` разрешено вызывать условно.',
        en: 'A conditional call and a call after an early return change the number of hooks between renders. Custom hooks are a legal place for hooks, and `use` may be called conditionally.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'mini-react',
      title: { ru: 'Свой маленький React с useState', en: 'Your own small React with useState' },
      description: {
        ru: "Напишите мини-React без DOM, который рендерит в строку.\n\n- `h(type, props, ...children)` возвращает `{ type, props: { ...props, children } }`, где `children` — плоский массив.\n- `createRoot()` возвращает `{ render(element), toString() }`. `toString()` отдаёт HTML последнего рендера.\n- Правила вывода: `null`, `undefined`, `true`, `false` ничего не выводят; строки и числа выводятся как текст; массивы — подряд; host-элемент (`type` — строка) выводится как `<type attr=\"value\">children</type>`, где атрибуты — только props со строковыми или числовыми значениями, кроме `children`, в порядке ключей; функция-компонент вызывается с `props`.\n- `useState(initial)` работает только во время рендера компонента. `initial` может быть функцией (вызывается один раз при монтировании). Сеттер принимает значение или функцию `prev => next`; если новое значение равно старому по `Object.is`, ничего не происходит, иначе корень **синхронно** перерендеривается.\n- Состояние принадлежит экземпляру компонента — его позиции в дереве и типу; несколько `useState` в одном компоненте различаются порядком вызова.",
        en: "Write a mini-React without a DOM that renders to a string.\n\n- `h(type, props, ...children)` returns `{ type, props: { ...props, children } }` where `children` is a flat array.\n- `createRoot()` returns `{ render(element), toString() }`. `toString()` gives the HTML of the last render.\n- Output rules: `null`, `undefined`, `true`, `false` output nothing; strings and numbers are text; arrays are output in sequence; a host element (`type` is a string) is `<type attr=\"value\">children</type>`, where attributes are only props with string or number values, except `children`, in key order; a function component is called with `props`.\n- `useState(initial)` works only while a component renders. `initial` may be a function (called once on mount). The setter takes a value or a function `prev => next`; if the new value equals the old one by `Object.is`, nothing happens, otherwise the root re-renders **synchronously**.\n- State belongs to a component instance — its position in the tree and its type; several `useState` calls in one component are told apart by call order.",
      },
      difficulty: 3,
      language: 'javascript',
      starter: `function h(type, props, ...children) {
  return { type, props: { ...(props || {}), children: children.flat() } };
}

function useState(initial) {
  // TODO: keep state per component instance and re-render on set
  const value = typeof initial === 'function' ? initial() : initial;
  return [value, () => {}];
}

function createRoot() {
  let html = '';
  function renderNode(node) {
    if (node == null || typeof node === 'boolean') return '';
    if (typeof node === 'string' || typeof node === 'number') return String(node);
    if (Array.isArray(node)) return node.map(renderNode).join('');
    if (typeof node.type === 'function') return renderNode(node.type(node.props));
    const { children, ...attrs } = node.props;
    const attrText = Object.entries(attrs)
      .filter(([, v]) => typeof v === 'string' || typeof v === 'number')
      .map(([k, v]) => ' ' + k + '="' + v + '"')
      .join('');
    return '<' + node.type + attrText + '>' + renderNode(children) + '</' + node.type + '>';
  }
  return {
    render(element) {
      html = renderNode(element);
    },
    toString: () => html,
  };
}
`,
      solution: `function h(type, props, ...children) {
  return { type, props: { ...(props || {}), children: children.flat() } };
}

let currentInstance = null;

function useState(initial) {
  const instance = currentInstance;
  if (!instance) throw new Error('useState must be called while a component renders');
  const index = instance.hookIndex++;
  if (!(index in instance.hooks)) {
    instance.hooks[index] = typeof initial === 'function' ? initial() : initial;
  }
  const setState = (action) => {
    const prev = instance.hooks[index];
    const next = typeof action === 'function' ? action(prev) : action;
    if (Object.is(prev, next)) return;
    instance.hooks[index] = next;
    instance.root.rerender();
  };
  return [instance.hooks[index], setState];
}

function createRoot() {
  let element = null;
  let html = '';
  const instances = new Map();
  const root = {
    render(el) {
      element = el;
      root.rerender();
    },
    rerender() {
      const seen = new Set();
      html = renderNode(element, '0', seen);
      for (const id of [...instances.keys()]) {
        if (!seen.has(id)) instances.delete(id);
      }
    },
    toString: () => html,
  };
  function renderNode(node, path, seen) {
    if (node == null || typeof node === 'boolean') return '';
    if (typeof node === 'string' || typeof node === 'number') return String(node);
    if (Array.isArray(node)) return node.map((child, i) => renderNode(child, path + '.' + i, seen)).join('');
    if (typeof node.type === 'function') {
      const id = path + ':' + (node.type.name || 'anonymous');
      seen.add(id);
      let instance = instances.get(id);
      if (!instance || instance.type !== node.type) {
        instance = { type: node.type, hooks: [], hookIndex: 0, root };
        instances.set(id, instance);
      }
      const parentInstance = currentInstance;
      currentInstance = instance;
      instance.hookIndex = 0;
      let output;
      try {
        output = node.type(node.props);
      } finally {
        currentInstance = parentInstance;
      }
      return renderNode(output, id, seen);
    }
    const { children, ...attrs } = node.props;
    const attrText = Object.entries(attrs)
      .filter(([, v]) => typeof v === 'string' || typeof v === 'number')
      .map(([k, v]) => ' ' + k + '="' + v + '"')
      .join('');
    return '<' + node.type + attrText + '>' + renderNode(children, path, seen) + '</' + node.type + '>';
  }
  return root;
}
`,
      tests: `
test('renders host elements, text and skips empty values', () => {
  const root = createRoot();
  root.render(h('div', { id: 'app', onClick: () => {} }, h('span', null, 'hi'), null, false, 42));
  expect(root.toString()).toBe('<div id="app"><span>hi</span>42</div>');
});

test('function components receive props and children', () => {
  const Card = ({ title, children }) => h('section', null, h('h2', null, title), children);
  const root = createRoot();
  root.render(h(Card, { title: 'T' }, h('p', null, 'body')));
  expect(root.toString()).toBe('<section><h2>T</h2><p>body</p></section>');
});

test('setState re-renders with the new value', () => {
  let setCount;
  function Counter() {
    const [count, set] = useState(0);
    setCount = set;
    return h('p', null, 'Count: ', count);
  }
  const root = createRoot();
  root.render(h(Counter, null));
  expect(root.toString()).toBe('<p>Count: 0</p>');
  setCount(5);
  expect(root.toString()).toBe('<p>Count: 5</p>');
});

test('updater functions apply in order', () => {
  let setCount;
  function Counter() {
    const [count, set] = useState(0);
    setCount = set;
    return h('b', null, count);
  }
  const root = createRoot();
  root.render(h(Counter, null));
  const first = setCount;
  first((c) => c + 1);
  first((c) => c + 1);
  setCount((c) => c * 10);
  expect(root.toString()).toBe('<b>20</b>');
});

test('several hooks keep their order', () => {
  const api = {};
  function Profile() {
    const [name, setName] = useState('Ann');
    const [age, setAge] = useState(30);
    api.setName = setName;
    api.setAge = setAge;
    return h('p', null, name, ' ', age);
  }
  const root = createRoot();
  root.render(h(Profile, null));
  api.setAge((a) => a + 1);
  api.setName('Bob');
  expect(root.toString()).toBe('<p>Bob 31</p>');
});

test('two instances keep separate state', () => {
  const setters = {};
  function Counter({ label }) {
    const [count, set] = useState(0);
    setters[label] = set;
    return h('li', null, label, '=', count);
  }
  const root = createRoot();
  root.render(h('ul', null, h(Counter, { label: 'a' }), h(Counter, { label: 'b' })));
  setters.b(7);
  expect(root.toString()).toBe('<ul><li>a=0</li><li>b=7</li></ul>');
  setters.a((c) => c + 1);
  expect(root.toString()).toBe('<ul><li>a=1</li><li>b=7</li></ul>');
});

test('lazy initializer runs once and equal values do not re-render', () => {
  const init = fn(() => 1);
  let renders = 0;
  let setValue;
  function Box() {
    renders++;
    const [value, set] = useState(init);
    setValue = set;
    return h('i', null, value);
  }
  const root = createRoot();
  root.render(h(Box, null));
  setValue(2);
  setValue(2);
  expect(init).toHaveBeenCalledTimes(1);
  expect(renders).toBe(2);
  expect(root.toString()).toBe('<i>2</i>');
});
`,
      hints: [
        { ru: 'Пока вызывается компонент, держите «текущий экземпляр» в переменной модуля; `useState` берёт ячейку `hooks[hookIndex++]`.', en: 'While a component is being called, keep the "current instance" in a module variable; `useState` takes slot `hooks[hookIndex++]`.' },
        { ru: 'Идентифицируйте экземпляр строкой пути в дереве плюс имя типа и храните экземпляры в `Map` внутри корня.', en: 'Identify an instance by its tree path plus the type name and keep instances in a `Map` inside the root.' },
      ],
    },
  ],
};
