import type { SectionDef } from '../../../types';

export const concurrent: SectionDef = {
  id: 'concurrent',
  title: { ru: 'Конкурентный рендеринг', en: 'Concurrent rendering' },
  summary: {
    ru: 'Transitions, useDeferredValue, Suspense и error boundaries.',
    en: 'Transitions, useDeferredValue, Suspense and error boundaries.',
  },
  articles: [
    {
      id: 'transitions',
      title: { ru: 'Transitions: useTransition и startTransition', en: 'Transitions: useTransition and startTransition' },
      summary: {
        ru: 'Несрочные прерываемые обновления, isPending, асинхронные Actions и ограничения transitions.',
        en: 'Non-urgent interruptible updates, isPending, async Actions and the limits of transitions.',
      },
      sources: [
        { title: 'react.dev — useTransition', url: 'https://react.dev/reference/react/useTransition' },
        { title: 'react.dev — startTransition', url: 'https://react.dev/reference/react/startTransition' },
        { title: 'React 18 — New concurrent features', url: 'https://react.dev/blog/2022/03/29/react-v18' },
      ],
      quiz: [
        {
          id: 'sync-call',
          kind: 'single',
          prompt: {
            ru: 'В каком порядке выведутся строки?\n\n```js\nconsole.log(1);\nstartTransition(() => {\n  console.log(2);\n  setTab("posts");\n});\nconsole.log(3);\n```',
            en: 'In what order are the lines printed?\n\n```js\nconsole.log(1);\nstartTransition(() => {\n  console.log(2);\n  setTab("posts");\n});\nconsole.log(3);\n```',
          },
          options: [
            { id: 'a', text: '`1 2 3`' },
            { id: 'b', text: '`1 3 2`' },
            { id: 'c', text: '`2 1 3`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Функция в `startTransition` вызывается сразу и синхронно; отложен только рендер с запланированными в ней обновлениями.',
            en: 'The function in `startTransition` is called immediately and synchronously; only the render with the updates it scheduled is deferred.',
          },
          difficulty: 1,
        },
        {
          id: 'controlled-input',
          kind: 'single',
          prompt: { ru: 'Почему нельзя писать `startTransition(() => setText(e.target.value))` для контролируемого поля?', en: 'Why not write `startTransition(() => setText(e.target.value))` for a controlled input?' },
          options: [
            { id: 'a', text: { ru: 'Значение поля должно обновляться синхронно, иначе ввод будет отставать и терять символы', en: 'The input value must update synchronously, otherwise typing lags and loses characters' } },
            { id: 'b', text: { ru: 'Transitions нельзя вызывать из обработчиков', en: 'Transitions cannot be called from handlers' } },
            { id: 'c', text: { ru: 'Это вызовет бесконечный цикл', en: 'It causes an infinite loop' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Прерываемое обновление может отставать от нажатий. Держите значение поля в срочном состоянии, а дорогую часть откладывайте через `useDeferredValue`.',
            en: 'An interruptible update can lag behind keystrokes. Keep the input value in urgent state and defer the expensive part with `useDeferredValue`.',
          },
          difficulty: 2,
        },
        {
          id: 'what-transition-gives',
          kind: 'multiple',
          prompt: { ru: 'Что дают transitions?', en: 'What do transitions give?' },
          options: [
            { id: 'a', text: { ru: 'Рендер можно прервать срочным обновлением', en: 'The render can be interrupted by an urgent update' } },
            { id: 'b', text: { ru: 'Уже показанное содержимое не заменяется fallback при приостановке', en: 'Already revealed content is not replaced by a fallback on suspend' } },
            { id: 'c', text: { ru: 'Флаг `isPending` для индикатора', en: 'An `isPending` flag for an indicator' } },
            { id: 'd', text: { ru: 'Медленный компонент начинает рендериться быстрее', en: 'A slow component starts rendering faster' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Transitions меняют приоритет и прерываемость, но не стоимость рендера самого компонента.',
            en: 'Transitions change priority and interruptibility, not the cost of rendering the component itself.',
          },
          difficulty: 1,
        },
        {
          id: 'after-await',
          kind: 'single',
          prompt: { ru: 'В async-функции внутри `startTransition` после `await` вызывается `setPage(2)`. Что рекомендует документация React 19?', en: 'In an async function inside `startTransition`, `setPage(2)` is called after `await`. What do the React 19 docs recommend?' },
          options: [
            { id: 'a', text: { ru: 'Обернуть обновление после `await` в ещё один `startTransition`', en: 'Wrap the update after `await` in another `startTransition`' } },
            { id: 'b', text: { ru: 'Ничего: всё после `await` автоматически остаётся в transition', en: 'Nothing: everything after `await` automatically stays in the transition' } },
            { id: 'c', text: { ru: 'Использовать `flushSync`', en: 'Use `flushSync`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'React пока не отслеживает асинхронный контекст через `await`, поэтому обновления после него нужно снова пометить как transition. `isPending` при этом остаётся `true` до завершения функции.',
            en: 'React cannot yet track the async context across `await`, so updates after it must be marked as a transition again. `isPending` stays `true` until the function settles.',
          },
          difficulty: 3,
        },
      ],
    },
    {
      id: 'deferred-value',
      title: { ru: 'useDeferredValue', en: 'useDeferredValue' },
      summary: {
        ru: 'Как часть интерфейса отстаёт от значения, зачем нужен memo, и чем это лучше debounce.',
        en: 'How part of the UI lags behind a value, why memo is needed, and how it beats debouncing.',
      },
      sources: [{ title: 'react.dev — useDeferredValue', url: 'https://react.dev/reference/react/useDeferredValue' }],
      quiz: [
        {
          id: 'urgent-render',
          kind: 'single',
          prompt: { ru: 'Что возвращает `useDeferredValue(query)` в срочном рендере, вызванном нажатием клавиши?', en: 'What does `useDeferredValue(query)` return in the urgent render caused by a keystroke?' },
          options: [
            { id: 'a', text: { ru: 'Прошлое значение `query`', en: 'The previous `query` value' } },
            { id: 'b', text: { ru: 'Новое значение `query`', en: 'The new `query` value' } },
            { id: 'c', text: '`undefined`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Срочный рендер получает старое значение, а новое приходит в фоновом прерываемом рендере.',
            en: 'The urgent render gets the old value, and the new one arrives in a background interruptible render.',
          },
          difficulty: 1,
        },
        {
          id: 'needs-memo',
          kind: 'single',
          prompt: { ru: 'Почему без `memo` на `SlowList` `useDeferredValue` не помогает?', en: 'Why does `useDeferredValue` not help without `memo` on `SlowList`?' },
          options: [
            { id: 'a', text: { ru: '`SlowList` всё равно перерендерится в срочном рендере вместе с родителем', en: '`SlowList` still re-renders in the urgent render together with the parent' } },
            { id: 'b', text: { ru: '`useDeferredValue` работает только с `memo`-компонентами и иначе бросает ошибку', en: '`useDeferredValue` works only with `memo` components and throws otherwise' } },
            { id: 'c', text: { ru: 'Без `memo` значение не откладывается', en: 'Without `memo` the value is not deferred' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Значение откладывается всегда, но выигрыш появляется, только если срочный рендер может пропустить дорогой компонент — для этого нужно сравнение props.',
            en: 'The value is always deferred, but the gain appears only if the urgent render can skip the expensive component — which needs a props comparison.',
          },
          difficulty: 2,
        },
        {
          id: 'vs-debounce',
          kind: 'multiple',
          prompt: { ru: 'Чем `useDeferredValue` отличается от debounce?', en: 'How does `useDeferredValue` differ from debouncing?' },
          options: [
            { id: 'a', text: { ru: 'Нет фиксированной задержки: на быстром устройстве обновление почти мгновенное', en: 'No fixed delay: on a fast device the update is almost instant' } },
            { id: 'b', text: { ru: 'Фоновый рендер прерываемый', en: 'The background render is interruptible' } },
            { id: 'c', text: { ru: 'Он уменьшает число сетевых запросов', en: 'It reduces the number of network requests' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: '`useDeferredValue` управляет работой рендера, а не числом запросов. Чтобы реже ходить в сеть, по-прежнему нужен debounce.',
            en: '`useDeferredValue` controls rendering work, not the number of requests. To hit the network less often you still need debouncing.',
          },
          difficulty: 2,
        },
        {
          id: 'stale-indicator',
          kind: 'single',
          prompt: { ru: 'Как понять, что показаны устаревшие результаты?', en: 'How can you tell that stale results are shown?' },
          options: [
            { id: 'a', text: '`query !== deferredQuery`' },
            { id: 'b', text: '`deferredQuery === undefined`' },
            { id: 'c', text: { ru: 'Через `isPending` из `useDeferredValue`', en: 'Via `isPending` from `useDeferredValue`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Пока фоновый рендер не закоммичен, отложенное значение отличается от текущего. `useDeferredValue` возвращает только значение, без `isPending`.',
            en: 'Until the background render commits, the deferred value differs from the current one. `useDeferredValue` returns only the value, no `isPending`.',
          },
          difficulty: 1,
        },
      ],
    },
    {
      id: 'suspense',
      title: { ru: 'Suspense и lazy', en: 'Suspense and lazy' },
      summary: {
        ru: 'Как компонент приостанавливает рендер, что включает Suspense, проектирование границ и связь с transitions.',
        en: 'How a component suspends, what activates Suspense, designing boundaries and the link with transitions.',
      },
      sources: [
        { title: 'react.dev — Suspense', url: 'https://react.dev/reference/react/Suspense' },
        { title: 'react.dev — lazy', url: 'https://react.dev/reference/react/lazy' },
        { title: 'jser.dev — How Suspense works internally in Concurrent Mode', url: 'https://jser.dev/react/2022/04/02/suspense-in-concurrent-mode-1-reconciling/' },
      ],
      quiz: [
        {
          id: 'effect-fetch',
          kind: 'single',
          prompt: { ru: 'Компонент загружает данные в `useEffect` и внутри `<Suspense>`. Покажется ли fallback?', en: 'A component fetches data in `useEffect` inside `<Suspense>`. Will the fallback show?' },
          options: [
            { id: 'a', text: { ru: 'Нет: эффект не приостанавливает рендер', en: 'No: an effect does not suspend rendering' } },
            { id: 'b', text: { ru: 'Да, пока промис не выполнится', en: 'Yes, until the promise resolves' } },
            { id: 'c', text: { ru: 'Только в StrictMode', en: 'Only in StrictMode' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Suspense срабатывает, когда компонент приостанавливается во время рендера. Эффект выполняется после коммита, компонент уже отрендерен.',
            en: 'Suspense activates when a component suspends during render. An effect runs after the commit, when the component has already rendered.',
          },
          difficulty: 1,
        },
        {
          id: 'together',
          kind: 'single',
          prompt: { ru: 'Внутри одной границы `Header` готов, а `Posts` приостановился. Что видит пользователь?', en: 'Inside one boundary `Header` is ready and `Posts` suspended. What does the user see?' },
          options: [
            { id: 'a', text: { ru: 'Только fallback границы', en: 'Only the boundary fallback' } },
            { id: 'b', text: { ru: '`Header` и fallback на месте `Posts`', en: '`Header` and a fallback in place of `Posts`' } },
            { id: 'c', text: { ru: 'Пустой экран', en: 'An empty screen' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Граница показывает содержимое целиком или fallback целиком. Чтобы показать `Header` раньше, оберните `Posts` во вложенную границу.',
            en: 'A boundary shows either all its content or its fallback. To show `Header` earlier, wrap `Posts` in a nested boundary.',
          },
          difficulty: 2,
        },
        {
          id: 'transition-keeps',
          kind: 'single',
          prompt: { ru: 'Навигация внутри `startTransition` приостановила уже показанную страницу. Что произойдёт?', en: 'Navigation inside `startTransition` suspended an already shown page. What happens?' },
          options: [
            { id: 'a', text: { ru: 'Старая страница остаётся на экране, пока данные не придут', en: 'The old page stays on screen until the data arrives' } },
            { id: 'b', text: { ru: 'Сразу показывается fallback ближайшей границы', en: 'The nearest boundary fallback shows immediately' } },
            { id: 'c', text: { ru: 'React бросает ошибку', en: 'React throws an error' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Transition не прячет показанное содержимое за fallback: React ждёт, а `isPending` позволяет показать индикатор.',
            en: 'A transition does not hide revealed content behind a fallback: React waits, and `isPending` lets you show an indicator.',
          },
          difficulty: 2,
        },
        {
          id: 'lazy-where',
          kind: 'multiple',
          prompt: { ru: 'Что верно про `lazy`?', en: 'What is true about `lazy`?' },
          options: [
            { id: 'a', text: { ru: 'Вызывается на уровне модуля', en: 'It is called at module level' } },
            { id: 'b', text: { ru: 'Загрузчик возвращает промис модуля с экспортом по умолчанию', en: 'The loader returns a promise of a module with a default export' } },
            { id: 'c', text: { ru: 'Пока код грузится, компонент приостанавливается', en: 'While the code loads, the component suspends' } },
            { id: 'd', text: { ru: 'Его удобно вызывать внутри компонента, чтобы загружать по условию', en: 'It is convenient to call inside a component to load conditionally' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: '`lazy` внутри компонента создаёт новый тип на каждом рендере, и поддерево теряет состояние. Условность достигается тем, рендерить ли ленивый компонент.',
            en: '`lazy` inside a component creates a new type every render, and the subtree loses state. Conditionality comes from whether you render the lazy component.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'suspense-resource',
          title: { ru: 'Ресурс для Suspense', en: 'A Suspense resource' },
          description: {
            ru: 'Напишите `createResource(loader)` — кэш, совместимый с Suspense. Метод `read(key)`:\n\n- при первом обращении вызывает `loader(key)` (возвращает промис), запоминает его и **бросает этот промис**;\n- пока промис в ожидании — бросает тот же промис, `loader` повторно не вызывается;\n- после выполнения возвращает значение;\n- после отклонения бросает причину отклонения.\n\nЗатем `renderWithSuspense(render, fallback)`: вызывает `render()` и возвращает результат; если брошен thenable (объект с методом `then`), возвращает `fallback`; другие ошибки пробрасывает дальше.',
            en: 'Write `createResource(loader)` — a Suspense-compatible cache. Its `read(key)`:\n\n- on first access calls `loader(key)` (returns a promise), stores it and **throws that promise**;\n- while the promise is pending, throws the same promise without calling `loader` again;\n- after it resolves, returns the value;\n- after it rejects, throws the rejection reason.\n\nThen `renderWithSuspense(render, fallback)`: calls `render()` and returns the result; if a thenable (an object with a `then` method) is thrown, returns `fallback`; rethrows other errors.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function createResource(loader) {\n  return {\n    read(key) {\n      return loader(key);\n    },\n  };\n}\n\nfunction renderWithSuspense(render, fallback) {\n  return render();\n}\n',
          solution: `function createResource(loader) {
  const cache = new Map();
  return {
    read(key) {
      let entry = cache.get(key);
      if (!entry) {
        entry = { status: 'pending', value: undefined, reason: undefined, promise: null };
        entry.promise = loader(key).then(
          (value) => {
            entry.status = 'fulfilled';
            entry.value = value;
          },
          (reason) => {
            entry.status = 'rejected';
            entry.reason = reason;
          },
        );
        cache.set(key, entry);
      }
      if (entry.status === 'fulfilled') return entry.value;
      if (entry.status === 'rejected') throw entry.reason;
      throw entry.promise;
    },
  };
}

function renderWithSuspense(render, fallback) {
  try {
    return render();
  } catch (thrown) {
    if (thrown && typeof thrown.then === 'function') return fallback;
    throw thrown;
  }
}
`,
          tests: `
test('first read suspends, then returns the value', async () => {
  const loader = fn((id) => Promise.resolve('user ' + id));
  const users = createResource(loader);
  let thrown;
  try {
    users.read(1);
  } catch (e) {
    thrown = e;
  }
  expect(typeof thrown.then).toBe('function');
  await thrown;
  expect(users.read(1)).toBe('user 1');
  expect(loader).toHaveBeenCalledTimes(1);
});

test('pending reads throw the same promise', () => {
  const loader = fn(() => new Promise(() => {}));
  const res = createResource(loader);
  let a, b;
  try { res.read('k'); } catch (e) { a = e; }
  try { res.read('k'); } catch (e) { b = e; }
  expect(a).toBe(b);
  expect(loader).toHaveBeenCalledTimes(1);
});

test('rejection is thrown as an error', async () => {
  const res = createResource(() => {
    const failed = Promise.reject(new Error('404'));
    failed.catch(() => {});
    return failed;
  });
  let pending;
  try { res.read('x'); } catch (e) { pending = e; }
  await pending;
  expect(() => res.read('x')).toThrow('404');
});

test('renderWithSuspense shows the fallback, then the content', async () => {
  const res = createResource((id) => Promise.resolve({ name: 'Ann', id }));
  const render = () => '<h1>' + res.read(7).name + '</h1>';
  expect(renderWithSuspense(render, 'Loading…')).toBe('Loading…');
  await sleep(0);
  expect(renderWithSuspense(render, 'Loading…')).toBe('<h1>Ann</h1>');
});

test('renderWithSuspense rethrows real errors', () => {
  expect(() => renderWithSuspense(() => { throw new Error('boom'); }, 'x')).toThrow('boom');
});
`,
          hints: [
            { ru: 'Храните в кэше запись `{ status, value, reason, promise }` и обновляйте её в `then`.', en: 'Store an entry `{ status, value, reason, promise }` in the cache and update it in `then`.' },
          ],
        },
      ],
    },
    {
      id: 'error-boundaries',
      title: { ru: 'Error boundaries', en: 'Error boundaries' },
      summary: {
        ru: 'Перехват ошибок рендера классовым компонентом, что не ловится, сброс границы и обработчики корня в React 19.',
        en: 'Catching render errors with a class component, what is not caught, resetting a boundary and root handlers in React 19.',
      },
      sources: [
        { title: 'react.dev — Catching rendering errors with an error boundary', url: 'https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary' },
        { title: 'react.dev — createRoot options', url: 'https://react.dev/reference/react-dom/client/createRoot#parameters' },
        { title: 'react-error-boundary', url: 'https://github.com/bvaughn/react-error-boundary' },
      ],
      quiz: [
        {
          id: 'not-caught',
          kind: 'multiple',
          prompt: { ru: 'Какие ошибки error boundary **не** поймает?', en: 'Which errors will an error boundary **not** catch?' },
          options: [
            { id: 'a', text: { ru: 'Ошибку в обработчике `onClick`', en: 'An error in an `onClick` handler' } },
            { id: 'b', text: { ru: 'Ошибку в колбэке `setTimeout`', en: 'An error in a `setTimeout` callback' } },
            { id: 'c', text: { ru: 'Ошибку при рендере дочернего компонента', en: 'An error while rendering a child component' } },
            { id: 'd', text: { ru: 'Ошибку в render самой границы', en: 'An error in the boundary\'s own render' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Граница ловит ошибки рендера, жизненного цикла и эффектов своего поддерева. Обработчики и асинхронный код выполняются вне рендера, а ошибка самой границы уходит к границе выше.',
            en: 'A boundary catches render, lifecycle and effect errors of its subtree. Handlers and async code run outside rendering, and the boundary\'s own error goes to the boundary above.',
          },
          difficulty: 2,
        },
        {
          id: 'methods',
          kind: 'single',
          prompt: { ru: 'Где правильно отправлять ошибку в сервис логирования?', en: 'Where is the right place to send an error to a logging service?' },
          options: [
            { id: 'a', text: '`componentDidCatch`' },
            { id: 'b', text: '`static getDerivedStateFromError`' },
            { id: 'c', text: '`render`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`getDerivedStateFromError` вызывается в фазе render и должен быть чистым — только вернуть состояние. Побочные эффекты — в `componentDidCatch`, который вызывается в commit.',
            en: '`getDerivedStateFromError` is called in the render phase and must be pure — just return state. Side effects belong in `componentDidCatch`, called in the commit.',
          },
          difficulty: 1,
        },
        {
          id: 'no-hook',
          kind: 'single',
          prompt: { ru: 'Можно ли написать error boundary функциональным компонентом на чистом React?', en: 'Can an error boundary be written as a function component in plain React?' },
          options: [
            { id: 'a', text: { ru: 'Нет: нужен классовый компонент с `getDerivedStateFromError` или `componentDidCatch`', en: 'No: it needs a class component with `getDerivedStateFromError` or `componentDidCatch`' } },
            { id: 'b', text: { ru: 'Да, через `useErrorBoundary` из `react`', en: 'Yes, with `useErrorBoundary` from `react`' } },
            { id: 'c', text: { ru: 'Да, через `try/catch` вокруг JSX', en: 'Yes, with `try/catch` around JSX' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`useErrorBoundary` — хук пакета `react-error-boundary`, который сам построен на классе. `try/catch` вокруг JSX не ловит ошибки рендера детей: они рендерятся позже, не внутри вашего вызова.',
            en: '`useErrorBoundary` is a hook from the `react-error-boundary` package, itself built on a class. `try/catch` around JSX does not catch child render errors: children render later, not inside your call.',
          },
          difficulty: 2,
        },
        {
          id: 'reset',
          kind: 'single',
          prompt: { ru: 'Как проще всего сбросить границу ошибок при переходе на другой маршрут?', en: 'What is the simplest way to reset an error boundary when the route changes?' },
          options: [
            { id: 'a', text: '`<ErrorBoundary key={pathname}>`' },
            { id: 'b', text: { ru: 'Вызвать `forceUpdate` у приложения', en: 'Call `forceUpdate` on the app' } },
            { id: 'c', text: { ru: 'Перезагрузить страницу', en: 'Reload the page' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Новый ключ перемонтирует границу с чистым состоянием. `forceUpdate` не сбрасывает состояние ошибки, а перезагрузка теряет всё приложение.',
            en: 'A new key remounts the boundary with clean state. `forceUpdate` does not clear the error state, and a reload loses the whole app.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'error-boundary-sim',
          title: { ru: 'Симуляция error boundary', en: 'Error boundary simulation' },
          description: {
            ru: 'Напишите `createErrorBoundary(renderChildren, renderFallback)`. Верните `{ render(), reset(), caught() }`:\n\n- `render()` вызывает `renderChildren()` и возвращает результат; если брошена ошибка, сохраняет её и возвращает `renderFallback(error)`;\n- пока ошибка сохранена, `render()` не вызывает `renderChildren` и сразу возвращает fallback;\n- thenable (объект с `then`) граница не ловит — пробрасывает дальше: это работа Suspense;\n- `reset()` очищает ошибку, следующий `render()` снова пробует детей;\n- `caught()` возвращает массив всех пойманных ошибок по порядку (как логи `componentDidCatch`).',
            en: 'Write `createErrorBoundary(renderChildren, renderFallback)`. Return `{ render(), reset(), caught() }`:\n\n- `render()` calls `renderChildren()` and returns the result; if an error is thrown, stores it and returns `renderFallback(error)`;\n- while an error is stored, `render()` does not call `renderChildren` and returns the fallback right away;\n- a thenable (an object with `then`) is not caught — it is rethrown: that is Suspense\'s job;\n- `reset()` clears the error, the next `render()` tries the children again;\n- `caught()` returns an array of all caught errors in order (like `componentDidCatch` logs).',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function createErrorBoundary(renderChildren, renderFallback) {\n  return {\n    render: () => renderChildren(),\n    reset() {},\n    caught: () => [],\n  };\n}\n',
          solution: `function createErrorBoundary(renderChildren, renderFallback) {
  let error = null;
  let hasError = false;
  const log = [];
  return {
    render() {
      if (hasError) return renderFallback(error);
      try {
        return renderChildren();
      } catch (thrown) {
        if (thrown && typeof thrown.then === 'function') throw thrown;
        error = thrown;
        hasError = true;
        log.push(thrown);
        return renderFallback(thrown);
      }
    },
    reset() {
      error = null;
      hasError = false;
    },
    caught: () => log,
  };
}
`,
          tests: `
test('renders children when nothing throws', () => {
  const b = createErrorBoundary(() => 'ok', () => 'fallback');
  expect(b.render()).toBe('ok');
});

test('shows the fallback with the error', () => {
  const b = createErrorBoundary(() => { throw new Error('broken'); }, (e) => 'Error: ' + e.message);
  expect(b.render()).toBe('Error: broken');
  expect(b.caught().map((e) => e.message)).toEqual(['broken']);
});

test('keeps the fallback until reset', () => {
  let fail = true;
  const children = fn(() => {
    if (fail) throw new Error('x');
    return 'recovered';
  });
  const b = createErrorBoundary(children, () => 'fallback');
  b.render();
  fail = false;
  expect(b.render()).toBe('fallback');
  expect(children).toHaveBeenCalledTimes(1);
  b.reset();
  expect(b.render()).toBe('recovered');
});

test('does not catch thenables', () => {
  const promise = new Promise(() => {});
  const b = createErrorBoundary(() => { throw promise; }, () => 'fallback');
  let thrown;
  try { b.render(); } catch (e) { thrown = e; }
  expect(thrown).toBe(promise);
  expect(b.caught()).toEqual([]);
});
`,
          hints: [
            { ru: 'Отдельный флаг `hasError` нужен, чтобы поймать даже `throw undefined`.', en: 'A separate `hasError` flag lets you catch even `throw undefined`.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'suspense-error-pair',
      kind: 'single',
      prompt: { ru: '`use(promise)` получил отклонённый промис. Кто покажет интерфейс?', en: '`use(promise)` received a rejected promise. Who shows the UI?' },
      options: [
        { id: 'a', text: { ru: 'Ближайший error boundary', en: 'The nearest error boundary' } },
        { id: 'b', text: { ru: 'Ближайший Suspense fallback', en: 'The nearest Suspense fallback' } },
        { id: 'c', text: { ru: 'React повторяет запрос автоматически', en: 'React retries the request automatically' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Ожидание обрабатывает Suspense, а отклонение превращается в ошибку рендера и уходит к error boundary. Поэтому их обычно ставят рядом.',
        en: 'Waiting is handled by Suspense, while a rejection becomes a render error and goes to an error boundary. That is why they are usually placed together.',
      },
      difficulty: 2,
    },
    {
      id: 'same-mechanism',
      kind: 'single',
      prompt: { ru: 'Что общего у `useTransition` и `useDeferredValue`?', en: 'What do `useTransition` and `useDeferredValue` have in common?' },
      options: [
        { id: 'a', text: { ru: 'Оба запускают фоновый прерываемый рендер с низким приоритетом', en: 'Both start a background interruptible low-priority render' } },
        { id: 'b', text: { ru: 'Оба откладывают обновление на фиксированное время', en: 'Both delay the update by a fixed time' } },
        { id: 'c', text: { ru: 'Оба возвращают `isPending`', en: 'Both return `isPending`' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Оба используют transition lanes. Фиксированной задержки нет, а `isPending` возвращает только `useTransition`.',
        en: 'Both use transition lanes. There is no fixed delay, and only `useTransition` returns `isPending`.',
      },
      difficulty: 1,
    },
    {
      id: 'fallback-cases',
      kind: 'multiple',
      prompt: { ru: 'В каких случаях пользователь увидит fallback Suspense?', en: 'In which cases does the user see a Suspense fallback?' },
      options: [
        { id: 'a', text: { ru: 'Первый показ компонента, который приостановился', en: 'The first appearance of a component that suspended' } },
        { id: 'b', text: { ru: 'Срочное обновление приостановило уже показанное содержимое', en: 'An urgent update suspended already revealed content' } },
        { id: 'c', text: { ru: 'Обновление в transition приостановило показанное содержимое', en: 'A transition update suspended revealed content' } },
        { id: 'd', text: { ru: 'Обновление через `useDeferredValue` приостановилось', en: 'An update via `useDeferredValue` suspended' } },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: 'Transitions (включая отложенные значения) оставляют показанное содержимое на экране. Fallback появляется при первом показе и при срочных обновлениях.',
        en: 'Transitions (including deferred values) keep revealed content on screen. A fallback appears on first reveal and for urgent updates.',
      },
      difficulty: 3,
    },
  ],
  tasks: [
    {
      id: 'priority-scheduler',
      title: { ru: 'Планировщик срочных и transition-обновлений', en: 'Scheduler for urgent and transition updates' },
      description: {
        ru: "Напишите `createScheduler(initialState, transitionCost)`. Методы:\n\n- `schedule(action, priority)` — `action` — функция `state => state`, `priority` — `'sync'` или `'transition'`;\n- `runStep()` — один шаг работы:\n  - если есть sync-обновления — применить **все** по порядку к закоммиченному состоянию, записать коммит `{ priority: 'sync', state }` и **сбросить прогресс** незавершённого transition в 0;\n  - иначе если есть transition-обновления — увеличить прогресс на 1; когда прогресс достиг `transitionCost`, применить все transition-обновления по порядку к закоммиченному состоянию, записать коммит `{ priority: 'transition', state }`, очистить очередь и прогресс;\n  - иначе ничего не делать;\n- `commits()` — массив коммитов;\n- `isPending()` — `true`, пока есть незакоммиченные transition-обновления.",
        en: "Write `createScheduler(initialState, transitionCost)`. Methods:\n\n- `schedule(action, priority)` — `action` is a function `state => state`, `priority` is `'sync'` or `'transition'`;\n- `runStep()` — one step of work:\n  - if there are sync updates, apply **all** of them in order to the committed state, record a commit `{ priority: 'sync', state }` and **reset the progress** of the unfinished transition to 0;\n  - otherwise, if there are transition updates, increase progress by 1; when progress reaches `transitionCost`, apply all transition updates in order to the committed state, record a commit `{ priority: 'transition', state }`, clear the queue and progress;\n  - otherwise do nothing;\n- `commits()` — the array of commits;\n- `isPending()` — `true` while there are uncommitted transition updates.",
      },
      difficulty: 3,
      language: 'javascript',
      starter: "function createScheduler(initialState, transitionCost) {\n  let state = initialState;\n  const log = [];\n  return {\n    schedule(action, priority) {\n      state = action(state);\n      log.push({ priority, state });\n    },\n    runStep() {},\n    commits: () => log,\n    isPending: () => false,\n  };\n}\n",
      solution: `function createScheduler(initialState, transitionCost) {
  let state = initialState;
  const log = [];
  let syncQueue = [];
  let transitionQueue = [];
  let progress = 0;
  return {
    schedule(action, priority) {
      if (priority === 'sync') syncQueue.push(action);
      else transitionQueue.push(action);
    },
    runStep() {
      if (syncQueue.length > 0) {
        state = syncQueue.reduce((s, action) => action(s), state);
        syncQueue = [];
        progress = 0;
        log.push({ priority: 'sync', state });
        return;
      }
      if (transitionQueue.length > 0) {
        progress++;
        if (progress >= transitionCost) {
          state = transitionQueue.reduce((s, action) => action(s), state);
          transitionQueue = [];
          progress = 0;
          log.push({ priority: 'transition', state });
        }
      }
    },
    commits: () => log,
    isPending: () => transitionQueue.length > 0,
  };
}
`,
      tests: `
const add = (n) => (s) => s + n;
const double = (s) => s * 2;

test('a transition commits after its cost', () => {
  const s = createScheduler(0, 3);
  s.schedule(add(10), 'transition');
  s.runStep();
  s.runStep();
  expect(s.commits()).toEqual([]);
  expect(s.isPending()).toBe(true);
  s.runStep();
  expect(s.commits()).toEqual([{ priority: 'transition', state: 10 }]);
  expect(s.isPending()).toBe(false);
});

test('sync work goes first and restarts the transition', () => {
  const s = createScheduler(1, 3);
  s.schedule(add(10), 'transition');
  s.runStep();
  s.runStep();
  s.schedule(double, 'sync');
  s.runStep();
  expect(s.commits()).toEqual([{ priority: 'sync', state: 2 }]);
  s.runStep();
  s.runStep();
  expect(s.commits()).toHaveLength(1);
  s.runStep();
  expect(s.commits()).toEqual([
    { priority: 'sync', state: 2 },
    { priority: 'transition', state: 12 },
  ]);
});

test('transitions are batched into one commit', () => {
  const s = createScheduler(0, 2);
  s.schedule(add(1), 'transition');
  s.runStep();
  s.schedule(add(2), 'transition');
  s.runStep();
  expect(s.commits()).toEqual([{ priority: 'transition', state: 3 }]);
});

test('all queued sync updates commit together', () => {
  const s = createScheduler(0, 5);
  s.schedule(add(1), 'sync');
  s.schedule(add(2), 'sync');
  s.runStep();
  s.runStep();
  expect(s.commits()).toEqual([{ priority: 'sync', state: 3 }]);
});
`,
      hints: [
        { ru: 'Две очереди и счётчик прогресса; sync-шаг обнуляет прогресс, но не очередь transition.', en: 'Two queues and a progress counter; a sync step resets the progress but not the transition queue.' },
      ],
    },
  ],
};
