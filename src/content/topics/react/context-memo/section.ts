import type { SectionDef } from '../../../types';

export const contextMemo: SectionDef = {
  id: 'context-memo',
  title: { ru: 'Контекст и мемоизация', en: 'Context and memoization' },
  summary: {
    ru: 'Цена контекста, memo, useMemo, useCallback, React Compiler и внешние сторы.',
    en: 'The cost of context, memo, useMemo, useCallback, React Compiler and external stores.',
  },
  articles: [
    {
      id: 'context',
      title: { ru: 'Context и цена перерендеров', en: 'Context and its re-render cost' },
      summary: {
        ru: 'Как изменение значения доходит до потребителей, почему memo не помогает и как снизить цену.',
        en: 'How a value change reaches consumers, why memo does not help and how to reduce the cost.',
      },
      sources: [
        { title: 'react.dev — Passing Data Deeply with Context', url: 'https://react.dev/learn/passing-data-deeply-with-context' },
        { title: 'react.dev — useContext', url: 'https://react.dev/reference/react/useContext' },
        { title: 'react.dev — Scaling Up with Reducer and Context', url: 'https://react.dev/learn/scaling-up-with-reducer-and-context' },
      ],
      quiz: [
        {
          id: 'memo-context',
          kind: 'single',
          prompt: { ru: 'Компонент обёрнут в `memo` и читает `ThemeContext`. Значение темы изменилось, props — нет. Что произойдёт?', en: 'A component is wrapped in `memo` and reads `ThemeContext`. The theme value changed, props did not. What happens?' },
          options: [
            { id: 'a', text: { ru: 'Компонент перерендерится', en: 'The component re-renders' } },
            { id: 'b', text: { ru: '`memo` пропустит рендер', en: '`memo` skips the render' } },
            { id: 'c', text: { ru: 'Перерендерится только при следующем изменении props', en: 'It re-renders only on the next props change' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Распространение контекста помечает fiber потребителя напрямую, минуя сравнение props. `memo` защищает только от рендера родителя.',
            en: 'Context propagation marks the consumer fiber directly, bypassing the props comparison. `memo` only protects against parent renders.',
          },
          difficulty: 1,
        },
        {
          id: 'literal-value',
          kind: 'single',
          prompt: {
            ru: 'Почему потребители этого провайдера рендерятся при каждом рендере `App`, даже если `user` не менялся?\n\n```jsx\n<AuthContext value={{ user, logout }}>{children}</AuthContext>\n```',
            en: 'Why do consumers of this provider re-render on every render of `App`, even when `user` did not change?\n\n```jsx\n<AuthContext value={{ user, logout }}>{children}</AuthContext>\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Объектный литерал — новое значение на каждом рендере, `Object.is` даёт `false`', en: 'The object literal is a new value every render, `Object.is` gives `false`' } },
            { id: 'b', text: { ru: 'Контекст всегда рендерит потребителей при рендере провайдера', en: 'Context always re-renders consumers when the provider renders' } },
            { id: 'c', text: { ru: '`children` пересоздаются', en: '`children` are recreated' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'React сравнивает значение провайдера через `Object.is`. С `useMemo` значение стабильно, и рендер провайдера сам по себе потребителей не затронет.',
            en: 'React compares the provider value with `Object.is`. With `useMemo` the value is stable, and a provider render alone does not touch consumers.',
          },
          difficulty: 1,
        },
        {
          id: 'split',
          kind: 'multiple',
          prompt: { ru: 'Какие приёмы уменьшают число лишних рендеров из-за контекста?', en: 'Which techniques reduce extra renders caused by context?' },
          options: [
            { id: 'a', text: { ru: 'Разделить state и dispatch на два контекста', en: 'Split state and dispatch into two contexts' } },
            { id: 'b', text: { ru: 'Мемоизировать значение провайдера', en: 'Memoize the provider value' } },
            { id: 'c', text: { ru: 'Передавать дерево провайдеру как `children`', en: 'Pass the tree to the provider as `children`' } },
            { id: 'd', text: { ru: 'Обернуть всех потребителей в `memo`', en: 'Wrap every consumer in `memo`' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Первые три приёма сокращают либо число смен значения, либо число затронутых компонентов. `memo` не останавливает обновление контекста у потребителя.',
            en: 'The first three reduce either the number of value changes or the number of affected components. `memo` does not stop a context update in a consumer.',
          },
          difficulty: 2,
        },
        {
          id: 'default-value',
          kind: 'single',
          prompt: { ru: 'Что вернёт `useContext(Ctx)`, если над компонентом нет провайдера `Ctx`?', en: 'What does `useContext(Ctx)` return if there is no `Ctx` provider above the component?' },
          options: [
            { id: 'a', text: { ru: 'Значение по умолчанию из `createContext(default)`', en: 'The default value from `createContext(default)`' } },
            { id: 'b', text: '`undefined`' },
            { id: 'c', text: { ru: 'Бросит ошибку', en: 'It throws' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Значение по умолчанию используется только при отсутствии провайдера. `undefined` будет, лишь если его и передали в `createContext()`.',
            en: 'The default is used only when there is no provider. You get `undefined` only if that is what was passed to `createContext()`.',
          },
          difficulty: 1,
        },
      ],
    },
    {
      id: 'memoization',
      title: { ru: 'memo, useMemo и useCallback', en: 'memo, useMemo and useCallback' },
      summary: {
        ru: 'Поверхностное сравнение, стабильность ссылок, когда мемоизация вредна и чем её заменить.',
        en: 'Shallow comparison, referential stability, when memoization hurts and what to use instead.',
      },
      sources: [
        { title: 'react.dev — memo', url: 'https://react.dev/reference/react/memo' },
        { title: 'react.dev — useMemo', url: 'https://react.dev/reference/react/useMemo' },
        { title: 'react.dev — useCallback', url: 'https://react.dev/reference/react/useCallback' },
      ],
      quiz: [
        {
          id: 'callback-without-memo',
          kind: 'single',
          prompt: { ru: 'Родитель передаёт `onClick={useCallback(fn, [])}` в `<Child />`, который не обёрнут в `memo`. Что это даёт?', en: 'A parent passes `onClick={useCallback(fn, [])}` to `<Child />`, which is not wrapped in `memo`. What does it give?' },
          options: [
            { id: 'a', text: { ru: 'Ничего: `Child` всё равно рендерится вместе с родителем', en: 'Nothing: `Child` still re-renders with the parent' } },
            { id: 'b', text: { ru: '`Child` перестанет перерендериваться', en: '`Child` stops re-rendering' } },
            { id: 'c', text: { ru: 'Обработчик станет быстрее', en: 'The handler becomes faster' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Без `memo` React не сравнивает props и рендерит потомков рекурсивно. Стабильная ссылка полезна для `memo`, зависимостей эффектов и других хуков.',
            en: 'Without `memo` React does not compare props and renders descendants recursively. A stable reference helps `memo`, effect dependencies and other hooks.',
          },
          difficulty: 1,
        },
        {
          id: 'shallow',
          kind: 'single',
          prompt: { ru: 'Равны ли по `shallowEqual` props `{ a: 1, style: { color: "red" } }` и `{ a: 1, style: { color: "red" } }` (разные объекты `style`)?', en: 'Are props `{ a: 1, style: { color: "red" } }` and `{ a: 1, style: { color: "red" } }` (different `style` objects) equal by `shallowEqual`?' },
          options: [
            { id: 'a', text: { ru: 'Нет', en: 'No' } },
            { id: 'b', text: { ru: 'Да', en: 'Yes' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Поверхностное сравнение проверяет значения ключей через `Object.is`; два разных объекта `style` не равны, даже с одинаковым содержимым.',
            en: 'Shallow comparison checks key values with `Object.is`; two different `style` objects are not equal even with the same contents.',
          },
          difficulty: 1,
        },
        {
          id: 'usememo-vs-usecallback',
          kind: 'single',
          prompt: { ru: 'Какое выражение эквивалентно `useCallback(fn, deps)`?', en: 'Which expression is equivalent to `useCallback(fn, deps)`?' },
          options: [
            { id: 'a', text: '`useMemo(() => fn, deps)`' },
            { id: 'b', text: '`useMemo(fn, deps)`' },
            { id: 'c', text: '`useRef(fn)`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`useMemo(fn, deps)` вызовет `fn` и закэширует результат. Чтобы закэшировать саму функцию, фабрика должна её вернуть.',
            en: '`useMemo(fn, deps)` would call `fn` and cache its result. To cache the function itself, the factory must return it.',
          },
          difficulty: 2,
        },
        {
          id: 'wasted',
          kind: 'multiple',
          prompt: { ru: 'Когда мемоизация, скорее всего, бесполезна?', en: 'When is memoization most likely useless?' },
          options: [
            { id: 'a', text: { ru: '`memo(Card)` получает `children` в виде нового JSX на каждом рендере', en: '`memo(Card)` receives `children` as new JSX every render' } },
            { id: 'b', text: { ru: '`useMemo` для `a + b`', en: '`useMemo` for `a + b`' } },
            { id: 'c', text: { ru: '`useMemo` для сортировки 10 000 строк, зависящей от фильтра', en: '`useMemo` for sorting 10,000 rows depending on a filter' } },
            { id: 'd', text: { ru: '`useCallback` для обработчика, передаваемого в `memo`-список', en: '`useCallback` for a handler passed to a `memo` list' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Новые `children` всегда проваливают сравнение, а `a + b` дешевле сравнения зависимостей. Дорогая сортировка и стабильный колбэк для `memo`-списка — реальные выигрыши.',
            en: 'New `children` always fail the comparison, and `a + b` is cheaper than comparing deps. An expensive sort and a stable callback for a `memo` list are real wins.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'shallow-equal',
          title: { ru: 'shallowEqual как в React', en: 'shallowEqual like React' },
          description: {
            ru: 'Напишите `shallowEqual(a, b)`: `true`, если `Object.is(a, b)`; иначе, если оба — не-null объекты с одинаковым числом собственных ключей и для каждого ключа `a` ключ есть в `b` и значения равны по `Object.is`. Во всех остальных случаях `false`.',
            en: 'Write `shallowEqual(a, b)`: `true` if `Object.is(a, b)`; otherwise, if both are non-null objects with the same number of own keys and for every key of `a` the key exists in `b` and the values are equal by `Object.is`. `false` in every other case.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function shallowEqual(a, b) {\n  return JSON.stringify(a) === JSON.stringify(b);\n}\n',
          solution: `function shallowEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || a === null || typeof b !== 'object' || b === null) return false;
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((key) => Object.prototype.hasOwnProperty.call(b, key) && Object.is(a[key], b[key]));
}
`,
          tests: `
test('same reference and primitives', () => {
  const o = { a: 1 };
  expect(shallowEqual(o, o)).toBe(true);
  expect(shallowEqual(NaN, NaN)).toBe(true);
  expect(shallowEqual(1, '1')).toBe(false);
  expect(shallowEqual(null, {})).toBe(false);
});

test('equal flat objects', () => {
  const fn1 = () => {};
  expect(shallowEqual({ a: 1, b: 'x', fn: fn1 }, { a: 1, b: 'x', fn: fn1 })).toBe(true);
});

test('nested objects compare by reference', () => {
  expect(shallowEqual({ style: { color: 'red' } }, { style: { color: 'red' } })).toBe(false);
});

test('different key sets', () => {
  expect(shallowEqual({ a: 1 }, { a: 1, b: 2 })).toBe(false);
  expect(shallowEqual({ a: undefined }, { b: undefined })).toBe(false);
});

test('uses Object.is for values', () => {
  expect(shallowEqual({ v: NaN }, { v: NaN })).toBe(true);
  expect(shallowEqual({ v: 0 }, { v: -0 })).toBe(false);
});
`,
          hints: [
            { ru: 'Проверка `hasOwnProperty` нужна, чтобы `{ a: undefined }` не совпал с `{ b: undefined }`.', en: 'The `hasOwnProperty` check stops `{ a: undefined }` from matching `{ b: undefined }`.' },
          ],
        },
        {
          id: 'memo-component',
          title: { ru: 'Свой memo', en: 'Your own memo' },
          description: {
            ru: 'Напишите `memoComponent(render, arePropsEqual)`. Верните функцию `(props) => output`, которая вызывает `render(props)` при первом вызове и затем только если props изменились; иначе возвращает прошлый результат. `arePropsEqual(prev, next)` необязателен; по умолчанию — поверхностное сравнение (ключи и `Object.is`), реализуйте его внутри.',
            en: 'Write `memoComponent(render, arePropsEqual)`. Return a function `(props) => output` that calls `render(props)` on the first call and later only when props changed; otherwise it returns the previous result. `arePropsEqual(prev, next)` is optional; the default is a shallow comparison (keys and `Object.is`) implemented inside.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function memoComponent(render, arePropsEqual) {\n  return (props) => render(props);\n}\n',
          solution: `function memoComponent(render, arePropsEqual) {
  const shallow = (a, b) => {
    const ka = Object.keys(a);
    const kb = Object.keys(b);
    return ka.length === kb.length && ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && Object.is(a[k], b[k]));
  };
  const equal = arePropsEqual ?? shallow;
  let hasResult = false;
  let prevProps;
  let prevOutput;
  return (props) => {
    if (hasResult && equal(prevProps, props)) return prevOutput;
    prevOutput = render(props);
    prevProps = props;
    hasResult = true;
    return prevOutput;
  };
}
`,
          tests: `
test('skips render with shallow-equal props', () => {
  const render = fn((p) => 'Hi ' + p.name);
  const Memo = memoComponent(render);
  expect(Memo({ name: 'Ann' })).toBe('Hi Ann');
  expect(Memo({ name: 'Ann' })).toBe('Hi Ann');
  expect(render).toHaveBeenCalledTimes(1);
});

test('re-renders when a prop changes', () => {
  const render = fn((p) => p.n * 2);
  const Memo = memoComponent(render);
  Memo({ n: 1 });
  expect(Memo({ n: 2 })).toBe(4);
  expect(render).toHaveBeenCalledTimes(2);
});

test('new object props break shallow equality', () => {
  const render = fn(() => 'x');
  const Memo = memoComponent(render);
  Memo({ style: { a: 1 } });
  Memo({ style: { a: 1 } });
  expect(render).toHaveBeenCalledTimes(2);
});

test('custom comparison', () => {
  const render = fn((p) => p.id);
  const Memo = memoComponent(render, (prev, next) => prev.id === next.id);
  Memo({ id: 1, extra: 'a' });
  expect(Memo({ id: 1, extra: 'b' })).toBe(1);
  expect(render).toHaveBeenCalledTimes(1);
});
`,
          hints: [
            { ru: 'Храните прошлые props и результат в замыкании.', en: 'Keep the previous props and output in the closure.' },
          ],
        },
      ],
    },
    {
      id: 'react-compiler',
      title: { ru: 'React Compiler', en: 'React Compiler' },
      summary: {
        ru: 'Автоматическая мемоизация на этапе сборки, правила, на которые опирается компилятор, и директивы.',
        en: 'Build-time automatic memoization, the rules the compiler relies on and its directives.',
      },
      sources: [
        { title: 'react.dev — React Compiler', url: 'https://react.dev/learn/react-compiler' },
        { title: 'React blog — React Compiler v1.0', url: 'https://react.dev/blog/2025/10/07/react-compiler-1' },
        { title: 'react.dev — Rules of React', url: 'https://react.dev/reference/rules' },
      ],
      quiz: [
        {
          id: 'when-runs',
          kind: 'single',
          prompt: { ru: 'Когда работает React Compiler?', en: 'When does React Compiler run?' },
          options: [
            { id: 'a', text: { ru: 'На этапе сборки, переписывая код компонентов', en: 'At build time, rewriting component code' } },
            { id: 'b', text: { ru: 'В браузере во время рендера', en: 'In the browser during rendering' } },
            { id: 'c', text: { ru: 'На сервере при каждом запросе', en: 'On the server on every request' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Это плагин сборки (Babel и интеграции). В рантайме остаётся только кэш `useMemoCache`, который использует сгенерированный код.',
            en: 'It is a build plugin (Babel and integrations). At runtime only the `useMemoCache` cache used by the generated code remains.',
          },
          difficulty: 1,
        },
        {
          id: 'violations',
          kind: 'single',
          prompt: { ru: 'Что делает компилятор с компонентом, который мутирует свои props?', en: 'What does the compiler do with a component that mutates its props?' },
          options: [
            { id: 'a', text: { ru: 'Пропускает его и оставляет без оптимизации', en: 'Skips it and leaves it unoptimised' } },
            { id: 'b', text: { ru: 'Компилирует с мемоизацией как обычно', en: 'Compiles it with memoization as usual' } },
            { id: 'c', text: { ru: 'Останавливает сборку с ошибкой', en: 'Fails the build with an error' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Мемоизация опирается на неизменяемость входных данных. Если безопасность нельзя доказать, компилятор отказывается от оптимизации, а ESLint-правила сообщают о нарушении.',
            en: 'Memoization relies on immutable inputs. When safety cannot be proven, the compiler skips the optimisation and ESLint rules report the violation.',
          },
          difficulty: 2,
        },
        {
          id: 'early-return',
          kind: 'multiple',
          prompt: { ru: 'Что компилятор умеет, а ручные `useMemo`/`useCallback` — нет?', en: 'What can the compiler do that manual `useMemo`/`useCallback` cannot?' },
          options: [
            { id: 'a', text: { ru: 'Мемоизировать значения после раннего `return`', en: 'Memoize values after an early `return`' } },
            { id: 'b', text: { ru: 'Кэшировать отдельные JSX-элементы', en: 'Cache individual JSX elements' } },
            { id: 'c', text: { ru: 'Мемоизировать компонент, который нарушает Rules of React', en: 'Memoize a component that breaks the Rules of React' } },
            { id: 'd', text: { ru: 'Пропускать рендер ребёнка без `memo`, передавая тот же элемент', en: 'Skip a child render without `memo` by passing the same element' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Хуки нельзя вызывать после раннего return, а компилятор вставляет проверки кэша где угодно. Нарушающие правила компоненты он как раз пропускает.',
            en: 'Hooks cannot be called after an early return, while the compiler inserts cache checks anywhere. Components that break the rules are exactly what it skips.',
          },
          difficulty: 2,
        },
        {
          id: 'use-no-memo',
          kind: 'single',
          prompt: { ru: 'Для чего директива `"use no memo"`?', en: 'What is the `"use no memo"` directive for?' },
          options: [
            { id: 'a', text: { ru: 'Временно исключить компонент или хук из компиляции', en: 'Temporarily exclude a component or hook from compilation' } },
            { id: 'b', text: { ru: 'Запретить React кэшировать `useMemo`', en: 'Forbid React from caching `useMemo`' } },
            { id: 'c', text: { ru: 'Отключить StrictMode для компонента', en: 'Disable StrictMode for a component' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Это аварийный выход на время исправления проблемного кода. Ручные `useMemo` и StrictMode директива не затрагивает.',
            en: 'It is an escape hatch while problematic code is being fixed. It does not affect manual `useMemo` or StrictMode.',
          },
          difficulty: 1,
        },
      ],
    },
    {
      id: 'external-stores',
      title: { ru: 'useSyncExternalStore и внешние сторы', en: 'useSyncExternalStore and external stores' },
      summary: {
        ru: 'Tearing при конкурентном рендеринге, аргументы useSyncExternalStore, кэширование снимка и селекторы.',
        en: 'Tearing in concurrent rendering, the arguments of useSyncExternalStore, snapshot caching and selectors.',
      },
      sources: [
        { title: 'react.dev — useSyncExternalStore', url: 'https://react.dev/reference/react/useSyncExternalStore' },
        { title: 'React 18 WG — What is tearing?', url: 'https://github.com/reactwg/react-18/discussions/69' },
      ],
      quiz: [
        {
          id: 'tearing',
          kind: 'single',
          prompt: { ru: 'Что такое tearing?', en: 'What is tearing?' },
          options: [
            { id: 'a', text: { ru: 'Разные части интерфейса в одном коммите показывают разные версии внешних данных', en: 'Different parts of the UI in one commit show different versions of external data' } },
            { id: 'b', text: { ru: 'Разрыв кадра при прокрутке', en: 'A frame tear while scrolling' } },
            { id: 'c', text: { ru: 'Утечка подписок при размонтировании', en: 'Leaking subscriptions on unmount' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'При прерываемом рендере внешний стор может измениться между компонентами одного рендера. `useSyncExternalStore` проверяет снимок перед коммитом и защищает от этого.',
            en: 'With interruptible rendering an external store may change between components of one render. `useSyncExternalStore` checks the snapshot before committing and prevents it.',
          },
          difficulty: 2,
        },
        {
          id: 'snapshot-cache',
          kind: 'single',
          prompt: {
            ru: 'Почему этот код вызывает ошибку бесконечного цикла?\n\n```js\nuseSyncExternalStore(store.subscribe, () => ({ count: store.count }));\n```',
            en: 'Why does this code cause an infinite loop error?\n\n```js\nuseSyncExternalStore(store.subscribe, () => ({ count: store.count }));\n```',
          },
          options: [
            { id: 'a', text: { ru: '`getSnapshot` каждый раз возвращает новый объект, и React считает, что стор изменился', en: '`getSnapshot` returns a new object each time, so React thinks the store changed' } },
            { id: 'b', text: { ru: 'Не передан `getServerSnapshot`', en: '`getServerSnapshot` is missing' } },
            { id: 'c', text: { ru: '`subscribe` не стрелочная функция', en: '`subscribe` is not an arrow function' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Снимки сравниваются через `Object.is`. Нужно вернуть уже существующее значение (`store.count` или неизменяемый объект состояния). `getServerSnapshot` нужен только для SSR.',
            en: 'Snapshots are compared with `Object.is`. Return an existing value (`store.count` or the immutable state object). `getServerSnapshot` matters only for SSR.',
          },
          difficulty: 2,
        },
        {
          id: 'args',
          kind: 'multiple',
          prompt: { ru: 'Что верно про аргументы `useSyncExternalStore`?', en: 'What is true about the arguments of `useSyncExternalStore`?' },
          options: [
            { id: 'a', text: { ru: '`subscribe` возвращает функцию отписки', en: '`subscribe` returns an unsubscribe function' } },
            { id: 'b', text: { ru: '`getSnapshot` вызывается во время рендера', en: '`getSnapshot` is called during render' } },
            { id: 'c', text: { ru: '`getServerSnapshot` используется при серверном рендеринге и гидрации', en: '`getServerSnapshot` is used during server rendering and hydration' } },
            { id: 'd', text: { ru: 'Новая функция `subscribe` на каждом рендере ничего не стоит', en: 'A new `subscribe` function every render costs nothing' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Если `subscribe` меняется, React отписывается и подписывается заново на каждом рендере, поэтому её объявляют вне компонента или мемоизируют.',
            en: 'If `subscribe` changes, React unsubscribes and resubscribes every render, so it is declared outside the component or memoized.',
          },
          difficulty: 2,
        },
        {
          id: 'sync-updates',
          kind: 'single',
          prompt: { ru: 'Можно ли сделать обновление внешнего стора неблокирующим через `startTransition`?', en: 'Can an external store update be made non-blocking with `startTransition`?' },
          options: [
            { id: 'a', text: { ru: 'Нет: при изменении стора во время рендера React перерендеривает синхронно', en: 'No: if the store changes during render, React re-renders synchronously' } },
            { id: 'b', text: { ru: 'Да, как и любое обновление', en: 'Yes, like any update' } },
            { id: 'c', text: { ru: 'Да, если `getSnapshot` мемоизирован', en: 'Yes, if `getSnapshot` is memoized' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Защита от tearing требует синхронного повторного рендера, поэтому transitions с внешним стором не дают неблокирующего поведения.',
            en: 'Preventing tearing requires a synchronous re-render, so transitions with an external store do not give non-blocking behaviour.',
          },
          difficulty: 3,
        },
      ],
      tasks: [
        {
          id: 'store-selector',
          title: { ru: 'Стор с подпиской на срез', en: 'Store with slice subscriptions' },
          description: {
            ru: 'Напишите `createStore(reducer, initial)` с методами `getState()`, `subscribe(listener)` (возвращает функцию отписки) и `dispatch(action)` (применяет редьюсер и вызывает всех слушателей). Затем `subscribeWithSelector(store, selector, listener, isEqual = Object.is)`: запоминает `selector(store.getState())` и после каждого изменения стора вызывает `listener(next, prev)` только если выбранное значение изменилось по `isEqual`. Возвращает функцию отписки.',
            en: 'Write `createStore(reducer, initial)` with `getState()`, `subscribe(listener)` (returns an unsubscribe function) and `dispatch(action)` (applies the reducer and calls every listener). Then `subscribeWithSelector(store, selector, listener, isEqual = Object.is)`: remembers `selector(store.getState())` and after every store change calls `listener(next, prev)` only if the selected value changed by `isEqual`. Returns an unsubscribe function.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function createStore(reducer, initial) {\n  let state = initial;\n  return {\n    getState: () => state,\n    subscribe(listener) {\n      return () => {};\n    },\n    dispatch(action) {\n      state = reducer(state, action);\n    },\n  };\n}\n\nfunction subscribeWithSelector(store, selector, listener, isEqual = Object.is) {\n  return store.subscribe(() => listener(selector(store.getState())));\n}\n',
          solution: `function createStore(reducer, initial) {
  let state = initial;
  const listeners = new Set();
  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    dispatch(action) {
      state = reducer(state, action);
      [...listeners].forEach((l) => l());
    },
  };
}

function subscribeWithSelector(store, selector, listener, isEqual = Object.is) {
  let current = selector(store.getState());
  return store.subscribe(() => {
    const next = selector(store.getState());
    if (isEqual(current, next)) return;
    const prev = current;
    current = next;
    listener(next, prev);
  });
}
`,
          tests: `
const reducer = (state, action) => {
  if (action.type === 'inc') return { ...state, count: state.count + 1 };
  if (action.type === 'rename') return { ...state, name: action.name };
  return state;
};

test('dispatch updates state and notifies', () => {
  const store = createStore(reducer, { count: 0, name: 'a' });
  const listener = fn();
  const unsubscribe = store.subscribe(listener);
  store.dispatch({ type: 'inc' });
  expect(store.getState().count).toBe(1);
  expect(listener).toHaveBeenCalledTimes(1);
  unsubscribe();
  store.dispatch({ type: 'inc' });
  expect(listener).toHaveBeenCalledTimes(1);
});

test('selector listener fires only for its slice', () => {
  const store = createStore(reducer, { count: 0, name: 'a' });
  const onCount = fn();
  subscribeWithSelector(store, (s) => s.count, onCount);
  store.dispatch({ type: 'rename', name: 'b' });
  expect(onCount).toHaveBeenCalledTimes(0);
  store.dispatch({ type: 'inc' });
  expect(onCount).toHaveBeenCalledWith(1, 0);
});

test('custom equality', () => {
  const store = createStore(reducer, { count: 0, name: 'a' });
  const onPair = fn();
  const sameName = (a, b) => a.name === b.name;
  subscribeWithSelector(store, (s) => ({ name: s.name }), onPair, sameName);
  store.dispatch({ type: 'inc' });
  expect(onPair).toHaveBeenCalledTimes(0);
  store.dispatch({ type: 'rename', name: 'z' });
  expect(onPair).toHaveBeenCalledTimes(1);
});

test('unsubscribe from a selector', () => {
  const store = createStore(reducer, { count: 0, name: 'a' });
  const onCount = fn();
  const off = subscribeWithSelector(store, (s) => s.count, onCount);
  off();
  store.dispatch({ type: 'inc' });
  expect(onCount).toHaveBeenCalledTimes(0);
});
`,
          hints: [
            { ru: 'В `subscribeWithSelector` храните последнее выбранное значение и сравнивайте с ним новое.', en: 'In `subscribeWithSelector` keep the last selected value and compare the new one with it.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'compiler-context',
      kind: 'single',
      prompt: { ru: 'Как React Compiler помогает с ловушкой `value={{ user, logout }}`?', en: 'How does React Compiler help with the `value={{ user, logout }}` trap?' },
      options: [
        { id: 'a', text: { ru: 'Мемоизирует объект, и он меняется только при смене `user` или `logout`', en: 'It memoizes the object, so it changes only when `user` or `logout` changes' } },
        { id: 'b', text: { ru: 'Добавляет селекторы к контексту', en: 'It adds selectors to context' } },
        { id: 'c', text: { ru: 'Никак: контекст компилятор не трогает', en: 'It does not: the compiler does not touch context' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Компилятор кэширует объектные литералы по их зависимостям, как ручной `useMemo`. Селекторов у контекста от этого не появляется: при реальной смене значения рендерятся все потребители.',
        en: 'The compiler caches object literals by their dependencies, like a manual `useMemo`. Context still has no selectors: on a real value change every consumer renders.',
      },
      difficulty: 2,
    },
    {
      id: 'choose-tool',
      kind: 'single',
      prompt: { ru: 'Сотни компонентов читают разные поля часто меняющегося стора. Что выбрать?', en: 'Hundreds of components read different fields of a frequently changing store. What should you choose?' },
      options: [
        { id: 'a', text: { ru: '`useSyncExternalStore` с селекторами', en: '`useSyncExternalStore` with selectors' } },
        { id: 'b', text: { ru: 'Один контекст со всем стором и `memo` на потребителях', en: 'One context with the whole store and `memo` on consumers' } },
        { id: 'c', text: { ru: 'Копировать стор в state через `useEffect` в каждом компоненте', en: 'Copy the store into state via `useEffect` in every component' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Селекторы перерендеривают только тех, чей срез изменился. Контекст обновит всех потребителей несмотря на `memo`, а копирование в эффекте даёт устаревший рендер и tearing.',
        en: 'Selectors re-render only those whose slice changed. Context updates every consumer despite `memo`, and copying in an effect gives a stale render and tearing.',
      },
      difficulty: 2,
    },
    {
      id: 'stable-identities',
      kind: 'multiple',
      prompt: { ru: 'Какие значения стабильны между рендерами без мемоизации?', en: 'Which values are stable across renders without memoization?' },
      options: [
        { id: 'a', text: { ru: 'Сеттер из `useState`', en: 'The setter from `useState`' } },
        { id: 'b', text: { ru: '`dispatch` из `useReducer`', en: '`dispatch` from `useReducer`' } },
        { id: 'c', text: { ru: 'Объект из `useRef`', en: 'The object from `useRef`' } },
        { id: 'd', text: { ru: 'Стрелочная функция, объявленная в теле компонента', en: 'An arrow function declared in the component body' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'React гарантирует стабильность сеттеров, `dispatch` и объекта ref, поэтому их можно не указывать в зависимостях. Функция в теле компонента создаётся заново каждый рендер.',
        en: 'React guarantees stable setters, `dispatch` and the ref object, so they can be omitted from deps. A function in the component body is recreated every render.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'context-rerenders',
      title: { ru: 'Кто перерендерится', en: 'Who re-renders' },
      description: {
        ru: "Напишите `whoRerenders(tree, changed, valueChanged)`. Узел дерева: `{ name, memo?, stable?, reads?, provider?, children? }`. Состояние изменилось в узле с именем `changed`. Правила:\n\n1. Узел `changed` рендерится.\n2. Когда узел рендерится, каждый его ребёнок тоже рендерится, если у ребёнка нет `memo: true` (props считаем равными) и нет `stable: true` (элемент создан выше и передан как `children`, тот же объект).\n3. Если у `changed` есть `provider: true` и `valueChanged === true`, любой потомок `changed` с `reads: true` рендерится независимо от правила 2.\n4. Узлы вне поддерева `changed` не рендерятся.\n\nВерните имена отрендеренных узлов в порядке обхода в глубину (родитель раньше детей).",
        en: "Write `whoRerenders(tree, changed, valueChanged)`. A tree node is `{ name, memo?, stable?, reads?, provider?, children? }`. State changed in the node named `changed`. Rules:\n\n1. The `changed` node renders.\n2. When a node renders, each child renders too unless the child has `memo: true` (props are assumed equal) or `stable: true` (the element was created above and passed as `children`, the same object).\n3. If `changed` has `provider: true` and `valueChanged === true`, every descendant of `changed` with `reads: true` renders regardless of rule 2.\n4. Nodes outside the `changed` subtree do not render.\n\nReturn the names of rendered nodes in depth-first order (parent before children).",
      },
      difficulty: 3,
      language: 'javascript',
      starter: 'function whoRerenders(tree, changed, valueChanged) {\n  return [changed];\n}\n',
      solution: `function whoRerenders(tree, changed, valueChanged) {
  const result = [];
  function visit(node, parentRendered, insideChangedProvider) {
    const isChanged = node.name === changed;
    const rendered =
      isChanged ||
      (parentRendered && !node.memo && !node.stable) ||
      (insideChangedProvider && Boolean(node.reads));
    if (rendered) result.push(node.name);
    const propagate = insideChangedProvider || (isChanged && Boolean(node.provider) && valueChanged === true);
    for (const child of node.children ?? []) visit(child, rendered, propagate);
  }
  visit(tree, false, false);
  return result;
}
`,
      tests: `
const tree = {
  name: 'App',
  children: [
    {
      name: 'Provider',
      provider: true,
      children: [
        { name: 'Header', children: [{ name: 'Logo' }] },
        { name: 'Sidebar', memo: true, children: [{ name: 'ThemeIcon', reads: true }, { name: 'Links' }] },
        { name: 'Page', stable: true, children: [{ name: 'Title', reads: true }] },
      ],
    },
    { name: 'Footer' },
  ],
};

test('plain state change renders the subtree except memo and stable children', () => {
  expect(whoRerenders(tree, 'Provider', false)).toEqual(['Provider', 'Header', 'Logo']);
});

test('a changed value also reaches consumers behind memo and stable elements', () => {
  expect(whoRerenders(tree, 'Provider', true)).toEqual(['Provider', 'Header', 'Logo', 'ThemeIcon', 'Title']);
});

test('ancestors and siblings do not render', () => {
  expect(whoRerenders(tree, 'Header', false)).toEqual(['Header', 'Logo']);
});

test('a non-provider change does not propagate to readers', () => {
  expect(whoRerenders(tree, 'Sidebar', true)).toEqual(['Sidebar', 'ThemeIcon', 'Links']);
});

test('a consumer re-render renders its children', () => {
  const t = {
    name: 'P',
    provider: true,
    children: [{ name: 'M', memo: true, children: [{ name: 'Reader', reads: true, children: [{ name: 'Leaf' }] }] }],
  };
  expect(whoRerenders(t, 'P', true)).toEqual(['P', 'Reader', 'Leaf']);
});
`,
      hints: [
        { ru: 'Передавайте вниз два флага: «родитель отрендерился» и «мы внутри провайдера, чьё значение изменилось».', en: 'Pass two flags down: "the parent rendered" and "we are inside the provider whose value changed".' },
      ],
    },
  ],
};
