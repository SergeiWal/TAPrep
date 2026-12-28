import type { SectionDef } from '../../../types';

const react19Post = { title: 'React blog — React v19', url: 'https://react.dev/blog/2024/12/05/react-19' };

export const react19: SectionDef = {
  id: 'react-19',
  title: { ru: 'React 19', en: 'React 19' },
  summary: {
    ru: 'Actions, useActionState, useOptimistic, use, ref как проп и другие изменения.',
    en: 'Actions, useActionState, useOptimistic, use, ref as a prop and other changes.',
  },
  articles: [
    {
      id: 'actions',
      title: { ru: 'Actions и useActionState', en: 'Actions and useActionState' },
      summary: {
        ru: 'Асинхронные transitions, функции в action формы, очередь useActionState и useFormStatus.',
        en: 'Async transitions, functions as form actions, the useActionState queue and useFormStatus.',
      },
      sources: [
        react19Post,
        { title: 'react.dev — useActionState', url: 'https://react.dev/reference/react/useActionState' },
        { title: 'react.dev — <form>', url: 'https://react.dev/reference/react-dom/components/form' },
        { title: 'react.dev — useFormStatus', url: 'https://react.dev/reference/react-dom/hooks/useFormStatus' },
      ],
      quiz: [
        {
          id: 'action-args',
          kind: 'single',
          prompt: { ru: 'Какие аргументы получает функция, переданная в `useActionState(fn, initial)` и использованная как action формы?', en: 'What arguments does the function passed to `useActionState(fn, initial)` and used as a form action receive?' },
          options: [
            { id: 'a', text: '`(previousState, formData)`' },
            { id: 'b', text: '`(formData)`' },
            { id: 'c', text: '`(event, previousState)`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Первым аргументом добавляется прошлое состояние (сначала `initial`), вторым — полезная нагрузка, для формы это `FormData`. Простой action формы без `useActionState` получает только `formData`.',
            en: 'The previous state (initially `initial`) is prepended, then the payload, which is `FormData` for a form. A plain form action without `useActionState` receives only `formData`.',
          },
          difficulty: 1,
        },
        {
          id: 'queue',
          kind: 'single',
          prompt: { ru: 'Пользователь дважды быстро отправил форму с `useActionState`. Как выполнятся вызовы?', en: 'A user quickly submits a `useActionState` form twice. How do the calls run?' },
          options: [
            { id: 'a', text: { ru: 'Последовательно: второй начнётся после первого и получит его результат как прошлое состояние', en: 'Sequentially: the second starts after the first and receives its result as previous state' } },
            { id: 'b', text: { ru: 'Параллельно, побеждает тот, кто ответит последним', en: 'In parallel, the last to respond wins' } },
            { id: 'c', text: { ru: 'Второй вызов отбрасывается', en: 'The second call is dropped' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Вызовы ставятся в очередь, поэтому гонки ответов нет. Цена — отсутствие параллельности.',
            en: 'Calls are queued, so there is no response race. The price is no parallelism.',
          },
          difficulty: 2,
        },
        {
          id: 'form-status',
          kind: 'single',
          prompt: { ru: 'Где нужно вызвать `useFormStatus`, чтобы получить `pending` формы?', en: 'Where must `useFormStatus` be called to get the form\'s `pending`?' },
          options: [
            { id: 'a', text: { ru: 'В компоненте, отрендеренном внутри `<form>`', en: 'In a component rendered inside the `<form>`' } },
            { id: 'b', text: { ru: 'В компоненте, который рендерит `<form>`', en: 'In the component that renders the `<form>`' } },
            { id: 'c', text: { ru: 'Где угодно в приложении', en: 'Anywhere in the app' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Хук читает статус ближайшей родительской формы, как контекст. Компонент, рендерящий саму форму, её родителем не является.',
            en: 'The hook reads the nearest parent form status, like context. The component rendering the form itself is not inside it.',
          },
          difficulty: 1,
        },
        {
          id: 'actions-features',
          kind: 'multiple',
          prompt: { ru: 'Что React 19 делает для Actions автоматически?', en: 'What does React 19 do for Actions automatically?' },
          options: [
            { id: 'a', text: { ru: 'Держит `isPending` до завершения async-функции', en: 'Keeps `isPending` until the async function settles' } },
            { id: 'b', text: { ru: 'Сбрасывает неконтролируемые поля формы после успешного action', en: 'Resets uncontrolled form fields after a successful action' } },
            { id: 'c', text: { ru: 'Откатывает оптимистичные обновления по окончании', en: 'Reverts optimistic updates when it ends' } },
            { id: 'd', text: { ru: 'Повторяет упавший запрос три раза', en: 'Retries a failed request three times' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Повторных попыток React не делает: ошибка action уходит в error boundary или возвращается как состояние.',
            en: 'React does not retry: an action error goes to an error boundary or is returned as state.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'action-state',
          title: { ru: 'Очередь useActionState', en: 'The useActionState queue' },
          description: {
            ru: 'Напишите `createActionState(action, initialState)`. Верните `{ dispatch(payload), getState(), isPending() }`:\n\n- `dispatch` ставит вызов в очередь и возвращает промис, который выполнится, когда **этот** вызов завершится;\n- вызовы выполняются строго по одному: `action(previousState, payload)` вызывается только после завершения предыдущего и получает его результат; `action` может быть синхронной или вернуть промис;\n- если `action` бросила ошибку или вернула отклонённый промис, состояние не меняется, промис этого `dispatch` отклоняется, а очередь продолжает работу;\n- `isPending()` — `true`, пока в очереди есть незавершённые вызовы.',
            en: 'Write `createActionState(action, initialState)`. Return `{ dispatch(payload), getState(), isPending() }`:\n\n- `dispatch` queues a call and returns a promise that settles when **that** call finishes;\n- calls run strictly one at a time: `action(previousState, payload)` is called only after the previous call finished and receives its result; `action` may be synchronous or return a promise;\n- if `action` throws or returns a rejected promise, the state is unchanged, that `dispatch` promise rejects, and the queue keeps going;\n- `isPending()` is `true` while the queue has unfinished calls.',
          },
          difficulty: 3,
          language: 'javascript',
          starter: 'function createActionState(action, initialState) {\n  let state = initialState;\n  return {\n    async dispatch(payload) {\n      state = await action(state, payload);\n    },\n    getState: () => state,\n    isPending: () => false,\n  };\n}\n',
          solution: `function createActionState(action, initialState) {
  let state = initialState;
  let pending = 0;
  let tail = Promise.resolve();
  return {
    dispatch(payload) {
      pending++;
      const run = tail.then(async () => {
        try {
          state = await action(state, payload);
          return state;
        } finally {
          pending--;
        }
      });
      tail = run.catch(() => {});
      return run;
    },
    getState: () => state,
    isPending: () => pending > 0,
  };
}
`,
          tests: `
test('calls run sequentially with the previous state', async () => {
  const seen = [];
  const store = createActionState(async (prev, payload) => {
    seen.push(prev);
    await sleep(payload.delay);
    return prev + payload.add;
  }, 0);
  const a = store.dispatch({ add: 1, delay: 30 });
  const b = store.dispatch({ add: 10, delay: 1 });
  await Promise.all([a, b]);
  expect(seen).toEqual([0, 1]);
  expect(store.getState()).toBe(11);
});

test('isPending tracks queued work', async () => {
  const store = createActionState(async (prev) => {
    await sleep(10);
    return prev + 1;
  }, 0);
  expect(store.isPending()).toBe(false);
  const done = store.dispatch();
  expect(store.isPending()).toBe(true);
  await done;
  expect(store.isPending()).toBe(false);
});

test('a failed call keeps the state and the queue going', async () => {
  const store = createActionState(async (prev, payload) => {
    if (payload === 'bad') throw new Error('rejected');
    return prev + payload;
  }, 'a');
  const bad = store.dispatch('bad');
  const good = store.dispatch('b');
  await expect(bad).rejects.toHaveProperty('message', 'rejected');
  await good;
  expect(store.getState()).toBe('ab');
});

test('synchronous actions work too', async () => {
  const store = createActionState((prev, n) => prev * n, 2);
  await store.dispatch(5);
  expect(store.getState()).toBe(10);
});
`,
          hints: [
            { ru: 'Храните «хвост» очереди как промис и прицепляйте каждый новый вызов к нему через `then`.', en: 'Keep the queue "tail" as a promise and chain every new call onto it with `then`.' },
          ],
        },
      ],
    },
    {
      id: 'use-optimistic',
      title: { ru: 'useOptimistic', en: 'useOptimistic' },
      summary: {
        ru: 'Оптимистичное состояние поверх базового на время action и автоматический откат.',
        en: 'Optimistic state on top of the base state for the duration of an action, and automatic revert.',
      },
      sources: [react19Post, { title: 'react.dev — useOptimistic', url: 'https://react.dev/reference/react/useOptimistic' }],
      quiz: [
        {
          id: 'no-action',
          kind: 'single',
          prompt: { ru: 'Что возвращает `useOptimistic(state)` в первом элементе, когда нет выполняющихся actions?', en: 'What does `useOptimistic(state)` return as the first element when no action is running?' },
          options: [
            { id: 'a', text: { ru: 'Значение `state`', en: 'The value of `state`' } },
            { id: 'b', text: { ru: 'Последнее оптимистичное значение', en: 'The last optimistic value' } },
            { id: 'c', text: '`null`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Оптимистичные значения живут только пока идёт action; без них хук просто отражает базовое состояние.',
            en: 'Optimistic values live only while an action runs; without them the hook just mirrors the base state.',
          },
          difficulty: 1,
        },
        {
          id: 'failure',
          kind: 'single',
          prompt: { ru: 'Запрос внутри action упал. Что нужно сделать с оптимистичным значением?', en: 'The request inside an action failed. What must be done with the optimistic value?' },
          options: [
            { id: 'a', text: { ru: 'Ничего: по окончании action React покажет базовое состояние', en: 'Nothing: when the action ends React shows the base state' } },
            { id: 'b', text: { ru: 'Вызвать `addOptimistic` с прошлым значением', en: 'Call `addOptimistic` with the previous value' } },
            { id: 'c', text: { ru: 'Перезагрузить компонент через `key`', en: 'Remount the component via `key`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Откат автоматический: оптимистичные обновления отбрасываются вместе с завершением transition. Ошибку показывают отдельно.',
            en: 'The revert is automatic: optimistic updates are dropped when the transition ends. The error is shown separately.',
          },
          difficulty: 1,
        },
        {
          id: 'vanish',
          kind: 'single',
          prompt: { ru: 'После успешной отправки оптимистичное сообщение исчезает из списка. Какая самая вероятная причина?', en: 'After a successful send the optimistic message disappears from the list. What is the most likely cause?' },
          options: [
            { id: 'a', text: { ru: 'Базовое состояние `messages` не обновили в рамках action', en: 'The base `messages` state was not updated within the action' } },
            { id: 'b', text: { ru: '`updateFn` не чистый', en: '`updateFn` is not pure' } },
            { id: 'c', text: { ru: 'Сообщение не имеет ключа', en: 'The message has no key' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'По окончании action показывается базовое состояние. Если в нём нет подтверждённого сообщения, исчезает и оптимистичное.',
            en: 'When the action ends the base state is shown. If it lacks the confirmed message, the optimistic one disappears too.',
          },
          difficulty: 2,
        },
        {
          id: 'where-call',
          kind: 'multiple',
          prompt: { ru: 'Где корректно вызывать `addOptimistic`?', en: 'Where is it correct to call `addOptimistic`?' },
          options: [
            { id: 'a', text: { ru: 'Внутри функции, переданной в `<form action>`', en: 'Inside a function passed to `<form action>`' } },
            { id: 'b', text: { ru: 'Внутри `startTransition(async () => …)`', en: 'Inside `startTransition(async () => …)`' } },
            { id: 'c', text: { ru: 'Прямо в теле компонента во время рендера', en: 'Directly in the component body during render' } },
            { id: 'd', text: { ru: 'В обработчике `onClick` вне transition', en: 'In an `onClick` handler outside a transition' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Оптимистичное значение привязано к action. Вне transition React предупредит, и значение сразу откатится; в рендере вызывать сеттеры нельзя.',
            en: 'An optimistic value is tied to an action. Outside a transition React warns and the value is reverted at once; setters must not be called during render.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'optimistic',
          title: { ru: 'Симуляция useOptimistic', en: 'useOptimistic simulation' },
          description: {
            ru: 'Напишите `createOptimistic(base, updateFn)`. `updateFn(state, value)` необязателен; без него оптимистичное значение заменяет состояние. Верните:\n\n- `getState()` — базовое состояние, к которому по порядку применены оптимистичные значения всех **выполняющихся** actions;\n- `setBase(value)` — меняет базовое состояние;\n- `runAction(fn)` — вызывает `fn(addOptimistic)` и возвращает её промис. `addOptimistic(value)` добавляет оптимистичное значение этого action. Когда промис `fn` выполнится или отклонится, значения этого action удаляются.',
            en: 'Write `createOptimistic(base, updateFn)`. `updateFn(state, value)` is optional; without it an optimistic value replaces the state. Return:\n\n- `getState()` — the base state with the optimistic values of all **running** actions applied in order;\n- `setBase(value)` — changes the base state;\n- `runAction(fn)` — calls `fn(addOptimistic)` and returns its promise. `addOptimistic(value)` adds an optimistic value for this action. When the `fn` promise resolves or rejects, this action\'s values are removed.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function createOptimistic(base, updateFn) {\n  let state = base;\n  return {\n    getState: () => state,\n    setBase(value) {\n      state = value;\n    },\n    runAction(fn) {\n      return fn((value) => {\n        state = updateFn ? updateFn(state, value) : value;\n      });\n    },\n  };\n}\n',
          solution: `function createOptimistic(base, updateFn) {
  let current = base;
  let pending = [];
  const apply = updateFn ?? ((_state, value) => value);
  return {
    getState: () => pending.reduce((state, entry) => apply(state, entry.value), current),
    setBase(value) {
      current = value;
    },
    runAction(fn) {
      const token = {};
      const add = (value) => pending.push({ token, value });
      const done = () => {
        pending = pending.filter((entry) => entry.token !== token);
      };
      return Promise.resolve()
        .then(() => fn(add))
        .finally(done);
    },
  };
}
`,
          tests: `
const appendFn = (list, item) => [...list, item + ' (sending)'];

test('optimistic values show while the action runs', async () => {
  const o = createOptimistic(['hi'], appendFn);
  let resolveSend;
  const action = o.runAction(async (add) => {
    add('yo');
    await new Promise((r) => (resolveSend = r));
  });
  await sleep(0);
  expect(o.getState()).toEqual(['hi', 'yo (sending)']);
  resolveSend();
  await action;
  expect(o.getState()).toEqual(['hi']);
});

test('confirmed base replaces the optimistic item', async () => {
  const o = createOptimistic(['hi'], appendFn);
  await o.runAction(async (add) => {
    add('yo');
    await sleep(5);
    o.setBase(['hi', 'yo']);
  });
  expect(o.getState()).toEqual(['hi', 'yo']);
});

test('a failing action reverts its values', async () => {
  const o = createOptimistic(false);
  const action = o.runAction(async (add) => {
    add(true);
    await sleep(5);
    throw new Error('network');
  });
  await sleep(0);
  expect(o.getState()).toBe(true);
  await expect(action).rejects.toHaveProperty('message', 'network');
  expect(o.getState()).toBe(false);
});

test('each action drops only its own values', async () => {
  const o = createOptimistic(0, (s, n) => s + n);
  const slow = o.runAction(async (add) => {
    add(10);
    await sleep(30);
  });
  const fast = o.runAction(async (add) => {
    add(1);
    await sleep(5);
  });
  await sleep(0);
  expect(o.getState()).toBe(11);
  await fast;
  expect(o.getState()).toBe(10);
  await slow;
  expect(o.getState()).toBe(0);
});
`,
          hints: [
            { ru: 'Помечайте каждое оптимистичное значение токеном его action и фильтруйте по токену в `finally`.', en: 'Tag each optimistic value with its action token and filter by the token in `finally`.' },
          ],
        },
      ],
    },
    {
      id: 'use-api',
      title: { ru: 'API use', en: 'The use API' },
      summary: {
        ru: 'Чтение промисов и контекста в рендере, условные вызовы, кэширование промисов и обработка ошибок.',
        en: 'Reading promises and context during render, conditional calls, caching promises and handling errors.',
      },
      sources: [react19Post, { title: 'react.dev — use', url: 'https://react.dev/reference/react/use' }],
      quiz: [
        {
          id: 'conditional',
          kind: 'single',
          prompt: { ru: 'Можно ли вызвать `use(ThemeContext)` внутри `if`?', en: 'Can `use(ThemeContext)` be called inside an `if`?' },
          options: [
            { id: 'a', text: { ru: 'Да', en: 'Yes' } },
            { id: 'b', text: { ru: 'Нет, как и любой хук', en: 'No, like any hook' } },
            { id: 'c', text: { ru: 'Только в Server Components', en: 'Only in Server Components' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`use` не занимает ячейку в списке хуков, поэтому условный вызов не сдвигает остальные хуки. `useContext` так вызывать нельзя.',
            en: '`use` does not occupy a slot in the hooks list, so a conditional call does not shift other hooks. `useContext` cannot be called that way.',
          },
          difficulty: 1,
        },
        {
          id: 'uncached',
          kind: 'single',
          prompt: {
            ru: 'Что не так с этим клиентским компонентом?\n\n```jsx\nfunction User({ id }) {\n  const user = use(fetch("/api/users/" + id).then((r) => r.json()));\n  return <p>{user.name}</p>;\n}\n```',
            en: 'What is wrong with this Client Component?\n\n```jsx\nfunction User({ id }) {\n  const user = use(fetch("/api/users/" + id).then((r) => r.json()));\n  return <p>{user.name}</p>;\n}\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Промис создаётся заново на каждом рендере, и компонент приостанавливается снова и снова', en: 'The promise is recreated every render, so the component suspends again and again' } },
            { id: 'b', text: { ru: '`use` не работает с `fetch`', en: '`use` does not work with `fetch`' } },
            { id: 'c', text: { ru: 'Нужно добавить `await`', en: '`await` must be added' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Промис для `use` должен быть стабильным: из кэша, библиотеки или Server Component. `await` в клиентском компоненте недоступен — компоненты не бывают async на клиенте.',
            en: 'The promise for `use` must be stable: from a cache, a library or a Server Component. `await` is unavailable — client components cannot be async.',
          },
          difficulty: 2,
        },
        {
          id: 'states',
          kind: 'multiple',
          prompt: { ru: 'Что верно про `use(promise)`?', en: 'What is true about `use(promise)`?' },
          options: [
            { id: 'a', text: { ru: 'Выполненный промис возвращает значение синхронно', en: 'A fulfilled promise returns its value synchronously' } },
            { id: 'b', text: { ru: 'Ожидающий промис приостанавливает компонент до ближайшего Suspense', en: 'A pending promise suspends the component up to the nearest Suspense' } },
            { id: 'c', text: { ru: 'Отклонённый промис уходит в ближайший error boundary', en: 'A rejected promise goes to the nearest error boundary' } },
            { id: 'd', text: { ru: 'Ошибку можно поймать, обернув `use` в `try/catch`', en: 'The error can be caught by wrapping `use` in `try/catch`' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: '`use` внутри `try/catch` не поддерживается. Используйте error boundary или `promise.catch` с запасным значением.',
            en: '`use` inside `try/catch` is not supported. Use an error boundary or `promise.catch` with a fallback value.',
          },
          difficulty: 2,
        },
        {
          id: 'server-pref',
          kind: 'single',
          prompt: { ru: 'Что рекомендует документация для получения данных в Server Component?', en: 'What do the docs recommend for getting data in a Server Component?' },
          options: [
            { id: 'a', text: { ru: '`async`/`await` прямо в компоненте', en: '`async`/`await` directly in the component' } },
            { id: 'b', text: '`use(promise)`' },
            { id: 'c', text: '`useEffect`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Server Components могут быть асинхронными. `use` полезен в клиентских компонентах, получающих промис от сервера; эффекты на сервере не выполняются.',
            en: 'Server Components can be async. `use` helps Client Components that receive a promise from the server; effects do not run on the server.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'use-promise',
          title: { ru: 'Свой use(promise)', en: 'Your own use(promise)' },
          description: {
            ru: "Напишите `use(promise)`, отслеживающий состояние прямо на объекте промиса, как React:\n\n- если `promise.status === 'fulfilled'` — вернуть `promise.value`;\n- если `'rejected'` — бросить `promise.reason`;\n- иначе, если статус ещё не задан, установить `status = 'pending'` и подписаться через `then`, который запишет `status`/`value` или `status`/`reason`;\n- в состоянии ожидания бросить сам промис.",
            en: "Write `use(promise)` that tracks the state on the promise object itself, like React:\n\n- if `promise.status === 'fulfilled'`, return `promise.value`;\n- if `'rejected'`, throw `promise.reason`;\n- otherwise, if the status is not set yet, set `status = 'pending'` and subscribe with `then`, which writes `status`/`value` or `status`/`reason`;\n- while pending, throw the promise itself.",
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function use(promise) {\n  throw promise;\n}\n',
          solution: `function use(promise) {
  if (promise.status === 'fulfilled') return promise.value;
  if (promise.status === 'rejected') throw promise.reason;
  if (promise.status !== 'pending') {
    promise.status = 'pending';
    promise.then(
      (value) => {
        promise.status = 'fulfilled';
        promise.value = value;
      },
      (reason) => {
        promise.status = 'rejected';
        promise.reason = reason;
      },
    );
  }
  throw promise;
}
`,
          tests: `
test('pending promise is thrown and marked', () => {
  const p = new Promise(() => {});
  let thrown;
  try { use(p); } catch (e) { thrown = e; }
  expect(thrown).toBe(p);
  expect(p.status).toBe('pending');
});

test('returns the value after it resolves', async () => {
  const p = Promise.resolve(42);
  try { use(p); } catch (e) {}
  await sleep(0);
  expect(p.status).toBe('fulfilled');
  expect(use(p)).toBe(42);
});

test('throws the reason after rejection', async () => {
  const p = Promise.reject(new Error('nope'));
  p.catch(() => {});
  try { use(p); } catch (e) {}
  await sleep(0);
  expect(() => use(p)).toThrow('nope');
});

test('an already tracked promise returns synchronously', () => {
  const p = Promise.resolve('x');
  p.status = 'fulfilled';
  p.value = 'cached';
  expect(use(p)).toBe('cached');
});
`,
          hints: [
            { ru: 'Подписывайтесь только один раз — когда `status` ещё не задан.', en: 'Subscribe only once — when `status` is not set yet.' },
          ],
        },
      ],
    },
    {
      id: 'react-19-changes',
      title: { ru: 'ref как проп и другие изменения React 19', en: 'Ref as a prop and other React 19 changes' },
      summary: {
        ru: 'ref как проп, очистка ref-колбэков, контекст как провайдер, метаданные документа, удалённые API и гидрация.',
        en: 'Ref as a prop, ref callback cleanup, context as a provider, document metadata, removed APIs and hydration.',
      },
      sources: [react19Post, { title: 'React 19 Upgrade Guide', url: 'https://react.dev/blog/2024/04/25/react-19-upgrade-guide' }],
      quiz: [
        {
          id: 'proptypes',
          kind: 'single',
          prompt: { ru: 'Что происходит с `propTypes` у функционального компонента в React 19?', en: 'What happens to `propTypes` on a function component in React 19?' },
          options: [
            { id: 'a', text: { ru: 'Они игнорируются: проверка удалена', en: 'They are ignored: the check was removed' } },
            { id: 'b', text: { ru: 'Проверяются только в разработке', en: 'They are checked only in development' } },
            { id: 'c', text: { ru: 'Вызывают ошибку компиляции', en: 'They cause a compile error' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В React 19 проверки `propTypes` удалены, а `defaultProps` у функциональных компонентов заменяют значения параметров по умолчанию. Для проверки типов используют TypeScript.',
            en: 'React 19 removed `propTypes` checks, and `defaultProps` on function components are replaced by default parameter values. TypeScript is used for type checking.',
          },
          difficulty: 1,
        },
        {
          id: 'title-hoist',
          kind: 'single',
          prompt: { ru: 'Компонент статьи рендерит `<title>{post.title}</title>` внутри `<article>`. Что сделает React 19?', en: 'An article component renders `<title>{post.title}</title>` inside `<article>`. What does React 19 do?' },
          options: [
            { id: 'a', text: { ru: 'Поднимет `<title>` в `<head>` документа', en: 'Hoists `<title>` into the document `<head>`' } },
            { id: 'b', text: { ru: 'Оставит его внутри `<article>`', en: 'Leaves it inside `<article>`' } },
            { id: 'c', text: { ru: 'Выдаст ошибку гидрации', en: 'Reports a hydration error' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Метаданные документа (`<title>`, `<meta>`, `<link>`) автоматически переносятся в `<head>`, в том числе при SSR.',
            en: 'Document metadata (`<title>`, `<meta>`, `<link>`) is moved to `<head>` automatically, including during SSR.',
          },
          difficulty: 1,
        },
        {
          id: 'removed',
          kind: 'multiple',
          prompt: { ru: 'Какие API удалены в React 19?', en: 'Which APIs were removed in React 19?' },
          options: [
            { id: 'a', text: '`ReactDOM.render`' },
            { id: 'b', text: { ru: 'Строковые refs', en: 'String refs' } },
            { id: 'c', text: '`findDOMNode`' },
            { id: 'd', text: '`forwardRef`' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: '`forwardRef` не удалён: он работает, но больше не нужен и будет объявлен устаревшим позже.',
            en: '`forwardRef` was not removed: it works but is no longer needed and will be deprecated later.',
          },
          difficulty: 2,
        },
        {
          id: 'ref-cleanup-type',
          kind: 'single',
          prompt: { ru: 'Почему `ref={(node) => (current = node)}` стал ошибкой типов в React 19?', en: 'Why did `ref={(node) => (current = node)}` become a type error in React 19?' },
          options: [
            { id: 'a', text: { ru: 'Возвращаемое значение ref-колбэка теперь трактуется как функция очистки', en: 'A ref callback\'s return value is now treated as a cleanup function' } },
            { id: 'b', text: { ru: 'Ref-колбэки удалены', en: 'Ref callbacks were removed' } },
            { id: 'c', text: { ru: 'Присваивание в стрелочной функции запрещено', en: 'Assignment in an arrow function is forbidden' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Неявный возврат отдаёт узел как «очистку». Типы требуют вернуть функцию или ничего, поэтому пишут тело в фигурных скобках.',
            en: 'The implicit return hands the node back as a "cleanup". The types require a function or nothing, so a block body is used.',
          },
          difficulty: 2,
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'tool-choice',
      kind: 'single',
      prompt: { ru: 'Кнопка «Лайк» должна сразу показать новое число лайков, а при ошибке вернуть старое. Что использовать?', en: 'A "Like" button must show the new like count immediately and revert on error. What should you use?' },
      options: [
        { id: 'a', text: { ru: '`useOptimistic` внутри action', en: '`useOptimistic` inside an action' } },
        { id: 'b', text: { ru: '`useFormStatus`', en: '`useFormStatus`' } },
        { id: 'c', text: { ru: '`use(promise)`', en: '`use(promise)`' } },
      ],
      correct: ['a'],
      explanation: {
        ru: '`useOptimistic` показывает ожидаемое значение на время action и сам откатывает его. `useFormStatus` даёт только статус формы, а `use` читает промис.',
        en: '`useOptimistic` shows the expected value during the action and reverts it automatically. `useFormStatus` only gives form status, and `use` reads a promise.',
      },
      difficulty: 1,
    },
    {
      id: 'pending-sources',
      kind: 'multiple',
      prompt: { ru: 'Откуда можно получить флаг ожидания для async-мутации в React 19?', en: 'Where can you get a pending flag for an async mutation in React 19?' },
      options: [
        { id: 'a', text: { ru: '`isPending` из `useTransition`', en: '`isPending` from `useTransition`' } },
        { id: 'b', text: { ru: 'Третий элемент `useActionState`', en: 'The third element of `useActionState`' } },
        { id: 'c', text: { ru: '`pending` из `useFormStatus` в дочернем компоненте формы', en: '`pending` from `useFormStatus` in a child of the form' } },
        { id: 'd', text: { ru: 'Второй элемент `useOptimistic`', en: 'The second element of `useOptimistic`' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Второй элемент `useOptimistic` — функция `addOptimistic`, а не флаг. Остальные три дают состояние ожидания на разных уровнях.',
        en: 'The second element of `useOptimistic` is the `addOptimistic` function, not a flag. The other three give pending state at different levels.',
      },
      difficulty: 2,
    },
    {
      id: 'use-vs-action',
      kind: 'single',
      prompt: { ru: 'Чем `use(promise)` отличается от `useActionState` по назначению?', en: 'How does `use(promise)` differ from `useActionState` in purpose?' },
      options: [
        { id: 'a', text: { ru: '`use` читает данные во время рендера, `useActionState` выполняет мутации по действию пользователя', en: '`use` reads data during render, `useActionState` performs mutations on user action' } },
        { id: 'b', text: { ru: 'Оба выполняют мутации, но `use` быстрее', en: 'Both perform mutations, but `use` is faster' } },
        { id: 'c', text: { ru: 'Это синонимы', en: 'They are synonyms' } },
      ],
      correct: ['a'],
      explanation: {
        ru: '`use` интегрирует чтение ресурса с Suspense, а `useActionState` — запуск action в transition с очередью и результатом.',
        en: '`use` integrates reading a resource with Suspense, while `useActionState` runs an action in a transition with a queue and a result.',
      },
      difficulty: 1,
    },
  ],
};
