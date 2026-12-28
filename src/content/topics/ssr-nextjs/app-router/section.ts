import type { SectionDef } from '../../../types';

export const appRouter: SectionDef = {
  id: 'app-router',
  title: { ru: 'App Router: маршрутизация', en: 'App Router: routing' },
  summary: {
    ru: 'Файловые конвенции, вложенные макеты, динамические сегменты, параллельные и перехватывающие маршруты, навигация и предзагрузка.',
    en: 'File conventions, nested layouts, dynamic segments, parallel and intercepting routes, navigation and prefetching.',
  },
  articles: [
    {
      id: 'file-conventions',
      title: { ru: 'Файловые конвенции и иерархия', en: 'File conventions and hierarchy' },
      summary: {
        ru: 'page, layout, loading, error, not-found, template и порядок, в котором Next.js их вкладывает.',
        en: 'page, layout, loading, error, not-found, template and the order in which Next.js nests them.',
      },
      sources: [
        { title: 'Next.js — Project Structure', url: 'https://nextjs.org/docs/app/getting-started/project-structure' },
        { title: 'Next.js — error.js', url: 'https://nextjs.org/docs/app/api-reference/file-conventions/error' },
        { title: 'Next.js — Layouts and Pages', url: 'https://nextjs.org/docs/app/getting-started/layouts-and-pages' },
      ],
      quiz: [
        {
          id: 'public-folder',
          kind: 'single',
          prompt: { ru: 'Какой файл делает папку в `app` публично доступным маршрутом?', en: 'Which file makes a folder in `app` a publicly accessible route?' },
          options: [
            { id: 'a', text: '`layout.tsx`' },
            { id: 'b', text: { ru: '`page.tsx` (или `route.ts`)', en: '`page.tsx` (or `route.ts`)' } },
            { id: 'c', text: '`loading.tsx`' },
            { id: 'd', text: '`index.tsx`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Сегмент становится доступен по URL только с `page` (интерфейс) или `route` (HTTP-обработчик). Макет без страницы ничего не публикует, а `index.tsx` — конвенция Pages Router.',
            en: 'A segment becomes reachable only with `page` (UI) or `route` (an HTTP handler). A layout without a page publishes nothing, and `index.tsx` is a Pages Router convention.',
          },
          difficulty: 1,
        },
        {
          id: 'hierarchy-order',
          kind: 'single',
          prompt: { ru: 'В каком порядке (снаружи внутрь) Next.js вкладывает специальные файлы одного сегмента?', en: 'In which order (outside in) does Next.js nest the special files of one segment?' },
          options: [
            { id: 'a', text: 'layout → template → error → loading → not-found → page' },
            { id: 'b', text: 'layout → loading → error → template → page' },
            { id: 'c', text: 'error → layout → loading → page' },
            { id: 'd', text: 'template → layout → not-found → error → page' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Макет снаружи, внутри шаблон, затем граница ошибок, граница Suspense из `loading` и граница not-found, а в центре — страница или вложенный сегмент. Поэтому `error.tsx` не ловит ошибки макета своего сегмента.',
            en: 'The layout is outermost, then the template, the error boundary, the Suspense boundary from `loading` and the not-found boundary, with the page or a nested segment in the centre. That is why `error.tsx` does not catch errors of its own layout.',
          },
          difficulty: 2,
        },
        {
          id: 'layout-error',
          kind: 'single',
          prompt: {
            ru: 'Ошибка брошена в `app/dashboard/layout.tsx`. В папке `app/dashboard` есть `error.tsx`, в `app` — нет. Что поймает ошибку?',
            en: 'An error is thrown in `app/dashboard/layout.tsx`. `app/dashboard` has an `error.tsx`, `app` does not. What catches the error?',
          },
          options: [
            { id: 'a', text: '`app/dashboard/error.tsx`' },
            { id: 'b', text: '`app/global-error.tsx`' },
            { id: 'c', text: '`app/dashboard/not-found.tsx`' },
            { id: 'd', text: { ru: 'Ничего, страница остаётся пустой', en: 'Nothing; the page stays blank' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Граница ошибок сегмента находится внутри его макета, поэтому ошибка макета уходит к границе родителя. У `app` нет `error.tsx`, значит дальше — `global-error.tsx`, который заменяет корневой макет.',
            en: 'The error boundary of a segment sits inside its layout, so a layout error goes to the boundary of the parent. `app` has no `error.tsx`, so the next one is `global-error.tsx`, which replaces the root layout.',
          },
          difficulty: 2,
        },
        {
          id: 'error-client',
          kind: 'single',
          prompt: { ru: 'Почему `error.tsx` обязан быть Client Component?', en: 'Why must `error.tsx` be a Client Component?' },
          options: [
            { id: 'a', text: { ru: 'Границы ошибок React работают на клиенте, а восстановление через `retry` требует интерактивности', en: 'React error boundaries work on the client, and recovery with `retry` requires interactivity' } },
            { id: 'b', text: { ru: 'Server Components не могут бросать ошибки', en: 'Server Components cannot throw errors' } },
            { id: 'c', text: { ru: 'Так быстрее грузится страница', en: 'It makes the page load faster' } },
            { id: 'd', text: { ru: 'Чтобы ошибка не попала в логи сервера', en: 'So the error does not reach the server logs' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Граница ошибок — механизм клиентского React, а кнопка повтора должна обрабатывать клик. Server Components ошибки бросают; они передаются на клиент с `digest`, который совпадает с записью в серверных логах.',
            en: 'An error boundary is a client React mechanism, and a retry button must handle a click. Server Components do throw; their errors reach the client with a `digest` that matches the server log entry.',
          },
          difficulty: 1,
        },
        {
          id: 'template-vs-layout',
          kind: 'multiple',
          prompt: { ru: 'Какие утверждения о `template.tsx` верны?', en: 'Which statements about `template.tsx` are true?' },
          options: [
            { id: 'a', text: { ru: 'Перемонтируется при навигации между соседними страницами', en: 'It remounts on navigation between sibling pages' } },
            { id: 'b', text: { ru: 'Его эффекты запускаются заново при каждой навигации', en: 'Its effects run again on every navigation' } },
            { id: 'c', text: { ru: 'Он заменяет корневой макет', en: 'It replaces the root layout' } },
            { id: 'd', text: { ru: 'Он находится внутри `layout` того же сегмента', en: 'It sits inside the `layout` of the same segment' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Шаблон получает новый ключ при каждой навигации, поэтому состояние сбрасывается и эффекты выполняются снова. Он вкладывается внутрь макета сегмента и не заменяет корневой макет — это делает только `global-error` при ошибке.',
            en: 'A template gets a new key on every navigation, so state resets and effects run again. It nests inside the segment layout and does not replace the root layout; only `global-error` does that on an error.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'find-error-boundary',
          title: { ru: 'Какая граница поймает ошибку', en: 'Which boundary catches the error' },
          description: {
            ru: 'Напишите `findErrorBoundary(segments, index, part)`. `segments` — массив сегментов маршрута от корня к листу; каждый сегмент — массив имён его специальных файлов, например `[\'layout\', \'error\', \'page\']`.\n\nОшибка брошена в файле `part` сегмента `index`. Верните индекс сегмента, чей `error` её поймает, или строку `\'global-error\'`, если такого нет.\n\n- `page`, `loading`, `not-found` находятся внутри границы ошибок своего сегмента — подходит `error` того же сегмента или выше.\n- `layout`, `template` и сам `error` находятся снаружи (или на уровне) границы своего сегмента — подходит только `error` родительских сегментов.',
            en: 'Write `findErrorBoundary(segments, index, part)`. `segments` is an array of route segments from the root to the leaf; each segment is an array of its special file names, such as `[\'layout\', \'error\', \'page\']`.\n\nAn error is thrown in the file `part` of segment `index`. Return the index of the segment whose `error` catches it, or the string `\'global-error\'` if there is none.\n\n- `page`, `loading`, `not-found` sit inside the error boundary of their segment, so the `error` of the same segment or above applies.\n- `layout`, `template` and `error` itself sit outside (or at) the boundary of their segment, so only the `error` of parent segments applies.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function findErrorBoundary(segments, index, part) {\n  // your code\n}\n',
          solution: String.raw`const INSIDE_OWN_BOUNDARY = new Set(['page', 'loading', 'not-found']);

function findErrorBoundary(segments, index, part) {
  const start = INSIDE_OWN_BOUNDARY.has(part) ? index : index - 1;
  for (let i = start; i >= 0; i--) {
    if (segments[i].includes('error')) return i;
  }
  return 'global-error';
}
`,
          tests: String.raw`const segments = [
  ['layout', 'error'],
  ['layout'],
  ['layout', 'template', 'error', 'loading', 'page'],
];

test('a page error is caught by the error file of its own segment', () => {
  expect(findErrorBoundary(segments, 2, 'page')).toBe(2);
  expect(findErrorBoundary(segments, 2, 'loading')).toBe(2);
});

test('a layout or template error goes to a parent boundary', () => {
  expect(findErrorBoundary(segments, 2, 'layout')).toBe(0);
  expect(findErrorBoundary(segments, 2, 'template')).toBe(0);
});

test('an error inside error.tsx bubbles to the parent boundary', () => {
  expect(findErrorBoundary(segments, 2, 'error')).toBe(0);
});

test('skips segments without an error file', () => {
  expect(findErrorBoundary(segments, 1, 'not-found')).toBe(0);
});

test('a root layout error reaches global-error', () => {
  expect(findErrorBoundary(segments, 0, 'layout')).toBe('global-error');
  expect(findErrorBoundary([['layout', 'page']], 0, 'page')).toBe('global-error');
});
`,
          hints: [
            {
              ru: 'Определите, с какого сегмента начинать поиск вверх: с текущего или с родителя.',
              en: 'Decide which segment the upward search starts from: the current one or the parent.',
            },
          ],
        },
      ],
    },
    {
      id: 'nested-layouts',
      title: { ru: 'Вложенные макеты и группы маршрутов', en: 'Nested layouts and route groups' },
      summary: {
        ru: 'Как макеты вкладываются, почему они сохраняются при навигации, чего не видят и как работают группы маршрутов.',
        en: 'How layouts nest, why they persist across navigation, what they cannot see and how route groups work.',
      },
      sources: [
        { title: 'Next.js — layout.js', url: 'https://nextjs.org/docs/app/api-reference/file-conventions/layout' },
        { title: 'Next.js — Route Groups', url: 'https://nextjs.org/docs/app/api-reference/file-conventions/route-groups' },
        { title: 'Next.js — template.js', url: 'https://nextjs.org/docs/app/api-reference/file-conventions/template' },
      ],
      quiz: [
        {
          id: 'layout-persist',
          kind: 'single',
          prompt: {
            ru: 'Пользователь переходит по `<Link>` с `/dashboard/a` на `/dashboard/b`. Что происходит с `app/dashboard/layout.tsx`, в котором есть поле ввода с текстом?',
            en: 'The user follows a `<Link>` from `/dashboard/a` to `/dashboard/b`. What happens to `app/dashboard/layout.tsx`, which contains an input with text?',
          },
          options: [
            { id: 'a', text: { ru: 'Макет перемонтируется, текст пропадает', en: 'The layout remounts and the text is lost' } },
            { id: 'b', text: { ru: 'Макет не перерисовывается, текст сохраняется', en: 'The layout is not re-rendered and the text is kept' } },
            { id: 'c', text: { ru: 'Страница полностью перезагружается', en: 'The page fully reloads' } },
            { id: 'd', text: { ru: 'Макет перерисовывается на сервере и заменяет DOM', en: 'The layout re-renders on the server and replaces the DOM' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Общий макет сохраняет экземпляр, состояние и DOM при клиентской навигации; меняется только часть ниже него. Перемонтирование при каждой навигации — свойство `template.tsx`.',
            en: 'A shared layout keeps its instance, state and DOM on client-side navigation; only the part below it changes. Remounting on every navigation is a property of `template.tsx`.',
          },
          difficulty: 1,
        },
        {
          id: 'layout-search-params',
          kind: 'single',
          prompt: { ru: 'Почему макет не получает проп `searchParams`?', en: 'Why does a layout not receive a `searchParams` prop?' },
          options: [
            { id: 'a', text: { ru: 'Макет не перерисовывается при навигации, и значение устарело бы', en: 'The layout is not re-rendered on navigation, so the value would go stale' } },
            { id: 'b', text: { ru: 'Query-параметры доступны только в Route Handlers', en: 'Query parameters are available only in Route Handlers' } },
            { id: 'c', text: { ru: 'Это ограничение Edge Runtime', en: 'It is an Edge Runtime limitation' } },
            { id: 'd', text: { ru: 'Макеты всегда статические и не читают запрос', en: 'Layouts are always static and never read the request' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Между соседними страницами макет сохраняется, поэтому прочитанный в нём query отставал бы от URL. Читайте `searchParams` в странице или `useSearchParams()` в клиентском компоненте. Макеты могут быть динамическими, например читать `cookies()`.',
            en: 'A layout persists between sibling pages, so a query read in it would lag behind the URL. Read `searchParams` in the page or `useSearchParams()` in a client component. Layouts can be dynamic, for example by reading `cookies()`.',
          },
          difficulty: 2,
        },
        {
          id: 'route-group-url',
          kind: 'single',
          prompt: { ru: 'Какой URL обслуживает файл `app/(shop)/cart/page.tsx`?', en: 'Which URL does `app/(shop)/cart/page.tsx` serve?' },
          options: [
            { id: 'a', text: '`/shop/cart`' },
            { id: 'b', text: '`/(shop)/cart`' },
            { id: 'c', text: '`/cart`' },
            { id: 'd', text: { ru: 'Никакой: группы приватны', en: 'None: groups are private' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Папка в скобках — группа маршрутов: она организует файлы и может иметь макет, но в URL не попадает. Приватными делает префикс `_`, а не скобки.',
            en: 'A folder in parentheses is a route group: it organises files and can have a layout, but it is not part of the URL. The `_` prefix makes a folder private, not parentheses.',
          },
          difficulty: 1,
        },
        {
          id: 'multiple-root-layouts',
          kind: 'single',
          prompt: {
            ru: 'У `(marketing)` и `(app)` свои корневые макеты с `<html>`, общего `app/layout.tsx` нет. Что произойдёт при переходе по `<Link>` из `/about` (marketing) в `/dashboard` (app)?',
            en: '`(marketing)` and `(app)` have their own root layouts with `<html>`, and there is no shared `app/layout.tsx`. What happens when a `<Link>` goes from `/about` (marketing) to `/dashboard` (app)?',
          },
          options: [
            { id: 'a', text: { ru: 'Обычная клиентская навигация', en: 'A normal client-side navigation' } },
            { id: 'b', text: { ru: 'Полная загрузка страницы', en: 'A full page load' } },
            { id: 'c', text: { ru: 'Ошибка сборки', en: 'A build error' } },
            { id: 'd', text: { ru: 'Отрендерится `default.tsx`', en: '`default.tsx` renders' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Разные корневые макеты — это разные документы, общего дерева для слияния нет, поэтому переход становится жёстким. Несколько корневых макетов в разных группах допустимы и ошибки сборки не дают.',
            en: 'Different root layouts are different documents with no shared tree to merge into, so the transition becomes a hard one. Multiple root layouts in different groups are allowed and do not fail the build.',
          },
          difficulty: 2,
        },
        {
          id: 'layout-page-data',
          kind: 'single',
          prompt: {
            ru: 'И макет, и страница вызывают `getUser()`, обёрнутую в `cache` из React. Сколько раз выполнится запрос в одном рендере?',
            en: 'Both a layout and a page call `getUser()` wrapped in React `cache`. How many times does the query run in one render?',
          },
          options: [
            { id: 'a', text: '`1`' },
            { id: 'b', text: '`2`' },
            { id: 'c', text: { ru: 'Зависит от порядка рендера', en: 'It depends on the render order' } },
            { id: 'd', text: '`0`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`cache` мемоизирует результат в пределах одного серверного рендера по аргументам, поэтому второй вызов получает тот же промис. Передать данные из макета в страницу пропсами нельзя — они рендерятся параллельно.',
            en: '`cache` memoizes the result by arguments within one server render, so the second call gets the same promise. Passing data from the layout to the page as props is impossible, since they render in parallel.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'resolve-layouts',
          title: { ru: 'Какие макеты оборачивают маршрут', en: 'Which layouts wrap a route' },
          description: {
            ru: 'Напишите `resolveLayouts(files, pathname)`. `files` — список путей вида `app/(shop)/cart/page.tsx`.\n\n1. Найдите файл `page` (расширения `.js`, `.jsx`, `.ts`, `.tsx`), чей путь совпадает с `pathname`. При сопоставлении префикс `app` и группы `(name)` не учитываются; `[x]` совпадает с одним сегментом, `[...x]` — с одним и более, `[[...x]]` — с нулём и более (catch-all всегда последний). Считайте, что подходит не больше одной страницы.\n2. Верните все файлы `layout` из папки страницы и её предков в файловой системе (включая группы), от корня к листу.\n3. Если страница не найдена — `null`.',
            en: 'Write `resolveLayouts(files, pathname)`. `files` is a list of paths like `app/(shop)/cart/page.tsx`.\n\n1. Find the `page` file (extensions `.js`, `.jsx`, `.ts`, `.tsx`) whose path matches `pathname`. Matching ignores the `app` prefix and `(name)` groups; `[x]` matches one segment, `[...x]` one or more, `[[...x]]` zero or more (a catch-all is always last). Assume at most one page matches.\n2. Return all `layout` files from the page folder and its file system ancestors (groups included), from the root to the leaf.\n3. If no page matches, return `null`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function resolveLayouts(files, pathname) {\n  // your code\n}\n',
          solution: String.raw`const isGroup = (segment) => /^\(.*\)$/.test(segment);
const dirOf = (file) => file.split('/').slice(0, -1);

function matchSegments(pattern, url) {
  if (pattern.length === 0) return url.length === 0;
  const [head, ...rest] = pattern;
  if (/^\[\[\.\.\..+\]\]$/.test(head)) return true;
  if (/^\[\.\.\..+\]$/.test(head)) return url.length > 0;
  if (url.length === 0) return false;
  if (/^\[.+\]$/.test(head) || head === url[0]) return matchSegments(rest, url.slice(1));
  return false;
}

function resolveLayouts(files, pathname) {
  const url = pathname.split('/').filter(Boolean);
  const page = files.find(
    (file) => /\/page\.(js|jsx|ts|tsx)$/.test(file) && matchSegments(dirOf(file).slice(1).filter((s) => !isGroup(s)), url),
  );
  if (!page) return null;
  const pageDir = dirOf(page);
  return files
    .filter((file) => /\/layout\.(js|jsx|ts|tsx)$/.test(file))
    .filter((file) => {
      const dir = dirOf(file);
      return dir.length <= pageDir.length && dir.every((segment, i) => segment === pageDir[i]);
    })
    .sort((a, b) => dirOf(a).length - dirOf(b).length);
}
`,
          tests: String.raw`const files = [
  'app/layout.tsx',
  'app/page.tsx',
  'app/(shop)/layout.tsx',
  'app/(shop)/cart/page.tsx',
  'app/(shop)/products/[id]/layout.tsx',
  'app/(shop)/products/[id]/page.tsx',
  'app/blog/layout.tsx',
  'app/blog/[...slug]/page.tsx',
  'app/docs/[[...path]]/page.js',
  'app/(marketing)/layout.tsx',
  'app/(marketing)/about/page.tsx',
];

test('the home page gets only the root layout', () => {
  expect(resolveLayouts(files, '/')).toEqual(['app/layout.tsx']);
});

test('groups are skipped in the URL but their layouts apply', () => {
  expect(resolveLayouts(files, '/cart')).toEqual(['app/layout.tsx', 'app/(shop)/layout.tsx']);
  expect(resolveLayouts(files, '/about')).toEqual(['app/layout.tsx', 'app/(marketing)/layout.tsx']);
});

test('dynamic segments match and their own layout is included', () => {
  expect(resolveLayouts(files, '/products/42')).toEqual([
    'app/layout.tsx',
    'app/(shop)/layout.tsx',
    'app/(shop)/products/[id]/layout.tsx',
  ]);
});

test('catch-all needs at least one segment, optional catch-all does not', () => {
  expect(resolveLayouts(files, '/blog/2026/hello')).toEqual(['app/layout.tsx', 'app/blog/layout.tsx']);
  expect(resolveLayouts(files, '/blog')).toBeNull();
  expect(resolveLayouts(files, '/docs')).toEqual(['app/layout.tsx']);
  expect(resolveLayouts(files, '/docs/a/b')).toEqual(['app/layout.tsx']);
});

test('returns null when nothing matches', () => {
  expect(resolveLayouts(files, '/products')).toBeNull();
  expect(resolveLayouts(files, '/missing/page')).toBeNull();
});
`,
          hints: [
            {
              ru: 'Сопоставляйте сегменты рекурсивно: голова шаблона против головы URL.',
              en: 'Match segments recursively: the head of the pattern against the head of the URL.',
            },
            {
              ru: 'Макет подходит, если его папка — префикс папки страницы в файловой системе.',
              en: 'A layout applies if its folder is a prefix of the page folder in the file system.',
            },
          ],
        },
      ],
    },
    {
      id: 'dynamic-routes',
      title: { ru: 'Динамические сегменты', en: 'Dynamic segments' },
      summary: {
        ru: '`[slug]`, `[...slug]`, `[[...slug]]`, приоритет совпадений, generateStaticParams и dynamicParams.',
        en: '`[slug]`, `[...slug]`, `[[...slug]]`, matching precedence, generateStaticParams and dynamicParams.',
      },
      sources: [
        { title: 'Next.js — Dynamic Segments', url: 'https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes' },
        { title: 'Next.js — generateStaticParams', url: 'https://nextjs.org/docs/app/api-reference/functions/generate-static-params' },
      ],
      quiz: [
        {
          id: 'optional-catch-all',
          kind: 'single',
          prompt: {
            ru: 'Какой маршрут совпадёт и с `/docs`, и с `/docs/a/b`?',
            en: 'Which route matches both `/docs` and `/docs/a/b`?',
          },
          options: [
            { id: 'a', text: '`app/docs/[slug]/page.tsx`' },
            { id: 'b', text: '`app/docs/[...slug]/page.tsx`' },
            { id: 'c', text: '`app/docs/[[...slug]]/page.tsx`' },
            { id: 'd', text: '`app/(docs)/page.tsx`' },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Необязательный catch-all совпадает с нулём и более сегментов. `[...slug]` требует хотя бы один сегмент, `[slug]` — ровно один, а группа `(docs)` обслуживает только `/`.',
            en: 'An optional catch-all matches zero or more segments. `[...slug]` requires at least one segment, `[slug]` exactly one, and the `(docs)` group serves only `/`.',
          },
          difficulty: 1,
        },
        {
          id: 'catch-all-params',
          kind: 'single',
          prompt: {
            ru: 'Что окажется в `params` для `app/shop/[...slug]/page.tsx` при URL `/shop/men/shoes`?',
            en: 'What is in `params` for `app/shop/[...slug]/page.tsx` at the URL `/shop/men/shoes`?',
          },
          options: [
            { id: 'a', text: "`{ slug: 'men/shoes' }`" },
            { id: 'b', text: "`{ slug: ['men', 'shoes'] }`" },
            { id: 'c', text: "`{ slug: 'shoes' }`" },
            { id: 'd', text: "`{ men: 'shoes' }`" },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Catch-all собирает все оставшиеся сегменты в массив строк. Строка с `/` или только последний сегмент — частые неверные ожидания.',
            en: 'A catch-all collects all remaining segments into an array of strings. A string with `/` or only the last segment are common wrong expectations.',
          },
          difficulty: 1,
        },
        {
          id: 'static-wins',
          kind: 'single',
          prompt: {
            ru: 'Есть `app/blog/new/page.tsx` и `app/blog/[slug]/page.tsx`. Что отрендерится для `/blog/new`?',
            en: 'There are `app/blog/new/page.tsx` and `app/blog/[slug]/page.tsx`. What renders for `/blog/new`?',
          },
          options: [
            { id: 'a', text: '`blog/new/page.tsx`' },
            { id: 'b', text: { ru: "`blog/[slug]/page.tsx` с `slug: 'new'`", en: "`blog/[slug]/page.tsx` with `slug: 'new'`" } },
            { id: 'c', text: { ru: 'Ошибка сборки из-за конфликта', en: 'A build error because of the conflict' } },
            { id: 'd', text: { ru: 'Зависит от порядка папок на диске', en: 'It depends on folder order on disk' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Статический сегмент конкретнее динамического и побеждает. Конфликтом это не считается — ошибка возникает, когда две страницы дают один и тот же путь, например через разные группы.',
            en: 'A static segment is more specific than a dynamic one and wins. This is not a conflict; an error occurs when two pages resolve to the same path, for example through different groups.',
          },
          difficulty: 1,
        },
        {
          id: 'dynamic-params-false',
          kind: 'single',
          prompt: {
            ru: '`generateStaticParams` вернул `[{ slug: \'a\' }, { slug: \'b\' }]`, и в сегменте задано `dynamicParams = false`. Что получит запрос `/blog/c`?',
            en: '`generateStaticParams` returned `[{ slug: \'a\' }, { slug: \'b\' }]`, and the segment sets `dynamicParams = false`. What does a request for `/blog/c` get?',
          },
          options: [
            { id: 'a', text: { ru: 'Страницу, отрендеренную по запросу', en: 'A page rendered on demand' } },
            { id: 'b', text: '404' },
            { id: 'c', text: { ru: 'Страницу для `a`', en: 'The page for `a`' } },
            { id: 'd', text: '500' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'С `dynamicParams = false` допустимы только перечисленные параметры, остальные дают 404. По умолчанию (`true`) неизвестный параметр рендерится по запросу.',
            en: 'With `dynamicParams = false` only the listed params are allowed and others return 404. By default (`true`) an unknown param is rendered on demand.',
          },
          difficulty: 2,
        },
        {
          id: 'params-promise',
          kind: 'multiple',
          prompt: { ru: 'Что верно о `params` в Next.js 16?', en: 'What is true about `params` in Next.js 16?' },
          options: [
            { id: 'a', text: { ru: 'Это промис, его нужно дождаться через `await` (или `use()` на клиенте)', en: 'It is a promise that must be awaited (or read with `use()` on the client)' } },
            { id: 'b', text: { ru: 'Синхронный доступ работает с предупреждением', en: 'Synchronous access works with a warning' } },
            { id: 'c', text: { ru: 'Типы можно взять из сгенерированных `PageProps<\'/route\'>`', en: 'Types can come from the generated `PageProps<\'/route\'>`' } },
            { id: 'd', text: { ru: 'В Client Component параметры доступны через `useParams()`', en: 'In a Client Component the params are available through `useParams()`' } },
          ],
          correct: ['a', 'c', 'd'],
          explanation: {
            ru: 'В Next.js 15 `params` стал промисом с временной синхронной совместимостью, а в 16 синхронный доступ удалён полностью. Типы генерирует `next typegen`, а клиентские компоненты читают параметры через `useParams()`.',
            en: 'In Next.js 15 `params` became a promise with temporary synchronous compatibility, and in 16 synchronous access is removed completely. `next typegen` generates the types, and client components read params with `useParams()`.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'match-route',
          title: { ru: 'Сопоставление пути с маршрутом App Router', en: 'Matching a path against an App Router route' },
          description: {
            ru: 'Напишите `matchRoute(pattern, pathname)`, которая возвращает объект параметров или `null`.\n\n- `pattern` — путь маршрута вроде `/shop/(sale)/[category]/[...slug]`; группы `(name)` игнорируются.\n- `[name]` — ровно один сегмент, строка.\n- `[...name]` — один и более оставшихся сегментов, массив.\n- `[[...name]]` — ноль и более оставшихся сегментов; если сегментов нет, ключа в результате нет.\n- Catch-all всегда последний сегмент шаблона.\n- Пустые сегменты (`//`, завершающий `/`) игнорируются; значения проходят через `decodeURIComponent`.\n- Статические сегменты сравниваются точно.',
            en: 'Write `matchRoute(pattern, pathname)` that returns a params object or `null`.\n\n- `pattern` is a route path such as `/shop/(sale)/[category]/[...slug]`; `(name)` groups are ignored.\n- `[name]` matches exactly one segment, as a string.\n- `[...name]` matches one or more remaining segments, as an array.\n- `[[...name]]` matches zero or more remaining segments; with none, the key is absent from the result.\n- A catch-all is always the last pattern segment.\n- Empty segments (`//`, a trailing `/`) are ignored; values go through `decodeURIComponent`.\n- Static segments compare exactly.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function matchRoute(pattern, pathname) {\n  // your code\n}\n',
          solution: String.raw`function matchRoute(pattern, pathname) {
  const patternSegments = pattern.split('/').filter((segment) => segment && !/^\(.*\)$/.test(segment));
  const urlSegments = pathname.split('/').filter(Boolean).map(decodeURIComponent);
  const params = {};
  for (let i = 0; i < patternSegments.length; i++) {
    const segment = patternSegments[i];
    const optional = /^\[\[\.\.\.(\w+)\]\]$/.exec(segment);
    if (optional) {
      const rest = urlSegments.slice(i);
      if (rest.length > 0) params[optional[1]] = rest;
      return params;
    }
    const catchAll = /^\[\.\.\.(\w+)\]$/.exec(segment);
    if (catchAll) {
      const rest = urlSegments.slice(i);
      if (rest.length === 0) return null;
      params[catchAll[1]] = rest;
      return params;
    }
    if (i >= urlSegments.length) return null;
    const dynamic = /^\[(\w+)\]$/.exec(segment);
    if (dynamic) params[dynamic[1]] = urlSegments[i];
    else if (segment !== urlSegments[i]) return null;
  }
  return patternSegments.length === urlSegments.length ? params : null;
}
`,
          tests: String.raw`test('static routes match exactly', () => {
  expect(matchRoute('/about', '/about')).toEqual({});
  expect(matchRoute('/about', '/about/team')).toBeNull();
  expect(matchRoute('/', '/')).toEqual({});
});

test('dynamic segments capture one segment', () => {
  expect(matchRoute('/blog/[slug]', '/blog/hello')).toEqual({ slug: 'hello' });
  expect(matchRoute('/blog/[slug]', '/blog')).toBeNull();
  expect(matchRoute('/users/[id]/posts/[postId]', '/users/7/posts/42/')).toEqual({ id: '7', postId: '42' });
});

test('catch-all captures one or more segments', () => {
  expect(matchRoute('/shop/[...slug]', '/shop/men/shoes')).toEqual({ slug: ['men', 'shoes'] });
  expect(matchRoute('/shop/[...slug]', '/shop')).toBeNull();
});

test('optional catch-all also matches zero segments', () => {
  expect(matchRoute('/docs/[[...path]]', '/docs')).toEqual({});
  expect(matchRoute('/docs/[[...path]]', '/docs/a/b/c')).toEqual({ path: ['a', 'b', 'c'] });
});

test('route groups are ignored and values are decoded', () => {
  expect(matchRoute('/(shop)/(sale)/[category]', '/caf%C3%A9')).toEqual({ category: 'café' });
  expect(matchRoute('/(marketing)/about', '/about')).toEqual({});
});
`,
          hints: [
            {
              ru: 'Сначала проверяйте `[[...x]]`, затем `[...x]`, затем `[x]`: иначе регулярка для `[x]` поймает catch-all.',
              en: 'Check `[[...x]]` first, then `[...x]`, then `[x]`; otherwise the `[x]` regex catches a catch-all.',
            },
          ],
        },
      ],
    },
    {
      id: 'parallel-intercepting-routes',
      title: { ru: 'Параллельные и перехватывающие маршруты', en: 'Parallel and intercepting routes' },
      summary: {
        ru: 'Слоты `@name`, `default.tsx`, префиксы `(.)` `(..)` `(...)` и паттерн модального окна.',
        en: '`@name` slots, `default.tsx`, the `(.)` `(..)` `(...)` prefixes and the modal pattern.',
      },
      sources: [
        { title: 'Next.js — Parallel Routes', url: 'https://nextjs.org/docs/app/api-reference/file-conventions/parallel-routes' },
        { title: 'Next.js — Intercepting Routes', url: 'https://nextjs.org/docs/app/api-reference/file-conventions/intercepting-routes' },
        { title: 'Next.js — default.js', url: 'https://nextjs.org/docs/app/api-reference/file-conventions/default' },
      ],
      quiz: [
        {
          id: 'slot-url',
          kind: 'single',
          prompt: { ru: 'Какой URL обслуживает `app/dashboard/@analytics/page.tsx`?', en: 'Which URL does `app/dashboard/@analytics/page.tsx` serve?' },
          options: [
            { id: 'a', text: '`/dashboard/analytics`' },
            { id: 'b', text: '`/dashboard/@analytics`' },
            { id: 'c', text: { ru: '`/dashboard`: слот передаётся макету пропсом `analytics`', en: '`/dashboard`: the slot is passed to the layout as the `analytics` prop' } },
            { id: 'd', text: { ru: 'Никакой, слоты недоступны напрямую и не рендерятся', en: 'None; slots are not reachable and never render' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Слот не является сегментом URL. Его страница рендерится на том же пути, что и `children`, и попадает в родительский макет пропсом с именем слота.',
            en: 'A slot is not a URL segment. Its page renders at the same path as `children` and reaches the parent layout as a prop named after the slot.',
          },
          difficulty: 1,
        },
        {
          id: 'unmatched-slot',
          kind: 'single',
          prompt: {
            ru: 'После обновления страницы у слота `@team` нет страницы для текущего URL. Что он покажет?',
            en: 'After a page refresh, the `@team` slot has no page for the current URL. What does it show?',
          },
          options: [
            { id: 'a', text: { ru: 'Последнюю активную страницу', en: 'Its last active page' } },
            { id: 'b', text: '`@team/default.tsx`' },
            { id: 'c', text: '`@team/loading.tsx`' },
            { id: 'd', text: { ru: 'Пустое место без ошибок, даже без `default.tsx`', en: 'An empty space without errors, even without `default.tsx`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'При жёсткой навигации прежнее состояние слота неизвестно, поэтому рендерится `default.tsx`. Последнюю активную страницу слот сохраняет только при мягкой навигации. В Next.js 16 без `default.tsx` падает сборка.',
            en: 'On a hard navigation the previous state of the slot is unknown, so `default.tsx` renders. A slot keeps its last active page only on soft navigation. In Next.js 16 a missing `default.tsx` fails the build.',
          },
          difficulty: 2,
        },
        {
          id: 'intercept-levels',
          kind: 'single',
          prompt: {
            ru: 'Папка `app/@modal/(.)photo/[id]` — какой маршрут она перехватывает?',
            en: 'The folder `app/@modal/(.)photo/[id]`: which route does it intercept?',
          },
          options: [
            { id: 'a', text: '`/@modal/photo/[id]`' },
            { id: 'b', text: '`/photo/[id]`' },
            { id: 'c', text: '`/modal/photo/[id]`' },
            { id: 'd', text: { ru: 'Маршрут уровнем выше корня — ошибка', en: 'A route above the root: an error' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Уровни перехвата считаются по сегментам маршрута, а слот `@modal` сегментом не является. Поэтому `(.)` относится к корню, и перехватывается `/photo/[id]`.',
            en: 'Interception levels count route segments, and the `@modal` slot is not a segment. So `(.)` refers to the root, and `/photo/[id]` is intercepted.',
          },
          difficulty: 2,
        },
        {
          id: 'modal-refresh',
          kind: 'single',
          prompt: {
            ru: 'Фото открыто в модальном окне через перехватывающий маршрут, URL — `/photo/1`. Пользователь обновляет страницу. Что он увидит?',
            en: 'A photo is open in a modal through an intercepting route, and the URL is `/photo/1`. The user refreshes the page. What do they see?',
          },
          options: [
            { id: 'a', text: { ru: 'То же модальное окно поверх ленты', en: 'The same modal over the feed' } },
            { id: 'b', text: { ru: 'Полную страницу `photo/[id]/page.tsx` без окна', en: 'The full `photo/[id]/page.tsx` page without the modal' } },
            { id: 'c', text: { ru: '404', en: '404' } },
            { id: 'd', text: { ru: 'Ленту без окна', en: 'The feed without the modal' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Перехват работает только при клиентской навигации. Прямой заход или обновление рендерят настоящий маршрут, а слот `@modal` откатывается к `default.tsx`.',
            en: 'Interception works only on client-side navigation. A direct visit or a refresh renders the real route, and the `@modal` slot falls back to `default.tsx`.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'intercepted-route',
          title: { ru: 'Какой маршрут перехватывается', en: 'Which route is intercepted' },
          description: {
            ru: 'Напишите `interceptedRoute(folder)`. `folder` — путь папки вида `app/feed/(..)photo/[id]`. Верните перехватываемый путь маршрута (`/photo/[id]`) или `null`, если в пути нет маркера перехвата.\n\n- Префикс `app` отбрасывается; группы `(name)` и слоты `@name` не являются сегментами.\n- Первый сегмент с маркером: `(.)name` — тот же уровень, `(..)name` — на один сегмент выше, `(..)(..)name` — на два (и так далее), `(...)name` — от корня; затем добавляется `name`.\n- Сегменты после маркера добавляются как есть (кроме групп и слотов).\n- Если подняться выше корня — бросьте `Error`.\n- Корень — это `/`.',
            en: 'Write `interceptedRoute(folder)`. `folder` is a folder path like `app/feed/(..)photo/[id]`. Return the intercepted route path (`/photo/[id]`), or `null` if the path has no interception marker.\n\n- The `app` prefix is dropped; `(name)` groups and `@name` slots are not segments.\n- The first segment with a marker: `(.)name` is the same level, `(..)name` one segment up, `(..)(..)name` two (and so on), `(...)name` from the root; then `name` is appended.\n- Segments after the marker are appended as is (except groups and slots).\n- Going above the root throws an `Error`.\n- The root is `/`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function interceptedRoute(folder) {\n  // your code\n}\n',
          solution: String.raw`function interceptedRoute(folder) {
  const parts = folder.split('/').filter(Boolean);
  if (parts[0] === 'app') parts.shift();
  const segments = [];
  let intercepted = false;
  for (const part of parts) {
    const marker = intercepted ? null : /^(\(\.\.\.\)|(?:\(\.\.\))+|\(\.\))(.+)$/.exec(part);
    if (marker) {
      intercepted = true;
      const [, prefix, name] = marker;
      if (prefix === '(...)') {
        segments.length = 0;
      } else if (prefix !== '(.)') {
        const levels = prefix.length / 4;
        if (levels > segments.length) throw new Error('Cannot intercept above the app root');
        segments.length -= levels;
      }
      segments.push(name);
      continue;
    }
    if (/^\(.*\)$/.test(part) || part.startsWith('@')) continue;
    segments.push(part);
  }
  return intercepted ? '/' + segments.join('/') : null;
}
`,
          tests: String.raw`test('(.) intercepts at the same level, ignoring slots', () => {
  expect(interceptedRoute('app/@modal/(.)photo/[id]')).toBe('/photo/[id]');
  expect(interceptedRoute('app/feed/@modal/(.)photo')).toBe('/feed/photo');
});

test('(..) goes one route segment up', () => {
  expect(interceptedRoute('app/feed/(..)photo/[id]')).toBe('/photo/[id]');
});

test('(..)(..) goes two segments up and groups do not count', () => {
  expect(interceptedRoute('app/shop/(catalog)/item/(..)(..)cart')).toBe('/cart');
  expect(interceptedRoute('app/a/b/c/(..)(..)x')).toBe('/a/x');
});

test('(...) starts from the root', () => {
  expect(interceptedRoute('app/deep/nested/(...)login')).toBe('/login');
});

test('returns null without a marker and throws above the root', () => {
  expect(interceptedRoute('app/(shop)/cart')).toBeNull();
  expect(() => interceptedRoute('app/(..)photo')).toThrow(Error);
});
`,
          hints: [
            {
              ru: 'Регулярка для маркера: `^(\\(\\.\\.\\.\\)|(?:\\(\\.\\.\\))+|\\(\\.\\))(.+)$`; число уровней — длина префикса из `(..)`, делённая на 4.',
              en: 'A regex for the marker: `^(\\(\\.\\.\\.\\)|(?:\\(\\.\\.\\))+|\\(\\.\\))(.+)$`; the number of levels is the length of the `(..)` prefix divided by 4.',
            },
          ],
        },
      ],
    },
    {
      id: 'navigation-prefetching',
      title: { ru: 'Навигация и предзагрузка', en: 'Navigation and prefetching' },
      summary: {
        ru: 'Link, useRouter, redirect, предзагрузка маршрутов, клиентский кэш, мягкая и жёсткая навигация.',
        en: 'Link, useRouter, redirect, route prefetching, the client cache, soft and hard navigation.',
      },
      sources: [
        { title: 'Next.js — Linking and Navigating', url: 'https://nextjs.org/docs/app/getting-started/linking-and-navigating' },
        { title: 'Next.js — Link component', url: 'https://nextjs.org/docs/app/api-reference/components/link' },
        { title: 'Next.js — useRouter', url: 'https://nextjs.org/docs/app/api-reference/functions/use-router' },
      ],
      quiz: [
        {
          id: 'what-fetched',
          kind: 'single',
          prompt: { ru: 'Что загружает роутер при переходе по `<Link>` внутри одного корневого макета?', en: 'What does the router fetch when following a `<Link>` within one root layout?' },
          options: [
            { id: 'a', text: { ru: 'HTML-документ новой страницы', en: 'The HTML document of the new page' } },
            { id: 'b', text: { ru: 'RSC payload нового маршрута (если его нет в клиентском кэше)', en: 'The RSC payload of the new route (unless it is in the client cache)' } },
            { id: 'c', text: { ru: 'Весь JavaScript приложения заново', en: 'All application JavaScript again' } },
            { id: 'd', text: { ru: 'Ничего: всё рендерится на клиенте', en: 'Nothing: everything renders on the client' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Мягкая навигация запрашивает RSC payload и вливает его в дерево; общие макеты сохраняются. HTML загружается при жёсткой навигации. Server Components нельзя отрендерить на клиенте.',
            en: 'Soft navigation requests the RSC payload and merges it into the tree; shared layouts are kept. HTML is fetched on a hard navigation. Server Components cannot render on the client.',
          },
          difficulty: 1,
        },
        {
          id: 'prefetch-dev',
          kind: 'single',
          prompt: { ru: 'Когда `<Link>` заранее загружает маршрут?', en: 'When does `<Link>` prefetch a route?' },
          options: [
            { id: 'a', text: { ru: 'В продакшене, когда ссылка попадает в область видимости', en: 'In production, when the link enters the viewport' } },
            { id: 'b', text: { ru: 'Только при наведении курсора, и в разработке тоже', en: 'Only on hover, in development too' } },
            { id: 'c', text: { ru: 'Сразу при загрузке страницы для всех ссылок, даже за пределами экрана', en: 'Immediately on page load for all links, even off screen' } },
            { id: 'd', text: { ru: 'Никогда без `prefetch={true}`', en: 'Never without `prefetch={true}`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Предзагрузка включена только в продакшене и срабатывает при появлении ссылки в области видимости. Без `prefetch={true}` динамический маршрут загружается частично (до состояния загрузки или App Shell), а не отключается полностью.',
            en: 'Prefetching is enabled only in production and fires when the link enters the viewport. Without `prefetch={true}` a dynamic route is prefetched partially (up to the loading state or the App Shell), not disabled.',
          },
          difficulty: 1,
        },
        {
          id: 'router-import',
          kind: 'single',
          prompt: {
            ru: 'Client Component в `app` вызывает `router.push`. Откуда импортировать `useRouter`?',
            en: 'A Client Component in `app` calls `router.push`. Where should `useRouter` be imported from?',
          },
          options: [
            { id: 'a', text: "`'next/router'`" },
            { id: 'b', text: "`'next/navigation'`" },
            { id: 'c', text: "`'next/link'`" },
            { id: 'd', text: "`'react-router'`" },
          ],
          correct: ['b'],
          explanation: {
            ru: 'В App Router хуки навигации (`useRouter`, `usePathname`, `useSearchParams`) импортируются из `next/navigation`. `next/router` относится к Pages Router и в `app` не работает.',
            en: 'In the App Router the navigation hooks (`useRouter`, `usePathname`, `useSearchParams`) come from `next/navigation`. `next/router` belongs to the Pages Router and does not work in `app`.',
          },
          difficulty: 1,
        },
        {
          id: 'search-params-suspense',
          kind: 'single',
          prompt: {
            ru: 'В статически пререндеренном маршруте клиентский компонент вызывает `useSearchParams()` без `<Suspense>` вокруг. К чему это приведёт?',
            en: 'In a statically prerendered route a client component calls `useSearchParams()` without `<Suspense>` around it. What does this cause?',
          },
          options: [
            { id: 'a', text: { ru: 'Маршрут станет полностью динамическим на сервере', en: 'The route becomes fully dynamic on the server' } },
            { id: 'b', text: { ru: 'Дерево клиентских компонентов до ближайшей границы Suspense будет отрендерено только на клиенте', en: 'The client component tree up to the nearest Suspense boundary is rendered only on the client' } },
            { id: 'c', text: { ru: 'Ничего: query известен при сборке', en: 'Nothing: the query is known at build time' } },
            { id: 'd', text: { ru: 'Ошибка гидрации на каждой странице', en: 'A hydration error on every page' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'При сборке query неизвестен, поэтому часть дерева до ближайшей границы откладывается до клиента. `<Suspense>` ограничивает эту часть, а остальное остаётся в статическом HTML.',
            en: 'The query is unknown at build time, so the part of the tree up to the nearest boundary is deferred to the client. `<Suspense>` limits that part, and the rest stays in the static HTML.',
          },
          difficulty: 3,
        },
        {
          id: 'invalidate-client-cache',
          kind: 'multiple',
          prompt: {
            ru: 'Что сбрасывает клиентский кэш маршрутов и заставляет получить свежие данные с сервера?',
            en: 'What invalidates the client route cache and makes the router get fresh data from the server?',
          },
          options: [
            { id: 'a', text: '`router.refresh()`' },
            { id: 'b', text: { ru: '`revalidatePath` в Server Action', en: '`revalidatePath` in a Server Action' } },
            { id: 'c', text: { ru: 'Повторный переход по той же `<Link>` в пределах времени `stale`', en: 'Following the same `<Link>` again within the `stale` time' } },
            { id: 'd', text: { ru: 'Полная перезагрузка страницы', en: 'A full page reload' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: '`router.refresh()`, функции ревалидации из Server Action и полная перезагрузка сбрасывают клиентский кэш. Повторный переход в пределах `stale` как раз берёт данные из кэша.',
            en: '`router.refresh()`, revalidation functions in a Server Action and a full reload invalidate the client cache. Navigating again within `stale` is exactly the case served from the cache.',
          },
          difficulty: 2,
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'modal-structure',
      kind: 'multiple',
      prompt: {
        ru: 'Какие файлы нужны для модального окна фото, которое открывается поверх ленты и имеет свою ссылку?',
        en: 'Which files are needed for a photo modal that opens over the feed and has its own URL?',
      },
      options: [
        { id: 'a', text: '`app/@modal/(.)photo/[id]/page.tsx`' },
        { id: 'b', text: '`app/@modal/default.tsx`' },
        { id: 'c', text: '`app/photo/[id]/page.tsx`' },
        { id: 'd', text: '`app/photo/[id]/template.tsx`' },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Перехватывающий маршрут в слоте рендерит окно при клике, `default.tsx` нужен слоту при обновлении страницы (и обязателен в Next.js 16), а обычная страница обслуживает прямой заход. Шаблон здесь не нужен.',
        en: 'The intercepting route in the slot renders the modal on click, `default.tsx` is needed by the slot on refresh (and required in Next.js 16), and the regular page serves a direct visit. A template is not needed.',
      },
      difficulty: 2,
    },
    {
      id: 'loading-scope',
      kind: 'single',
      prompt: {
        ru: 'В `app/dashboard` есть `layout.tsx` с меню и `loading.tsx`. Что видит пользователь при переходе на медленную `/dashboard/reports`?',
        en: '`app/dashboard` has a `layout.tsx` with a menu and a `loading.tsx`. What does the user see when navigating to a slow `/dashboard/reports`?',
      },
      options: [
        { id: 'a', text: { ru: 'Пустой экран до загрузки', en: 'A blank screen until it loads' } },
        { id: 'b', text: { ru: 'Меню из макета и заглушку `loading.tsx` вместо страницы', en: 'The menu from the layout and the `loading.tsx` fallback instead of the page' } },
        { id: 'c', text: { ru: 'Заглушку вместо всего, включая меню', en: 'The fallback instead of everything, including the menu' } },
        { id: 'd', text: { ru: 'Старую страницу до готовности новой без индикации', en: 'The old page until the new one is ready, with no indication' } },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Граница Suspense из `loading.tsx` находится внутри макета сегмента, поэтому меню остаётся на месте и интерактивным, а заглушка показывается на месте страницы. Благодаря предзагрузке макет и заглушка появляются мгновенно.',
        en: 'The Suspense boundary from `loading.tsx` sits inside the segment layout, so the menu stays in place and interactive while the fallback shows in place of the page. Thanks to prefetching, the layout and fallback appear instantly.',
      },
      difficulty: 2,
    },
    {
      id: 'precedence-mix',
      kind: 'single',
      prompt: {
        ru: 'Есть маршруты `/[lang]/about`, `/en/[page]` и `/[...all]`. Какой из них обслужит `/en/about`, если побеждает маршрут с более конкретным первым различающимся сегментом?',
        en: 'There are routes `/[lang]/about`, `/en/[page]` and `/[...all]`. Which one serves `/en/about` if the route with the more specific first differing segment wins?',
      },
      options: [
        { id: 'a', text: '`/[lang]/about`' },
        { id: 'b', text: '`/en/[page]`' },
        { id: 'c', text: '`/[...all]`' },
        { id: 'd', text: { ru: 'Ошибка неоднозначности', en: 'An ambiguity error' } },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Сравнение идёт слева направо: в первом сегменте статический `en` конкретнее динамического `[lang]` и catch-all, поэтому `/en/[page]` побеждает, хотя у `/[lang]/about` второй сегмент статический.',
        en: 'Comparison goes left to right: in the first segment the static `en` is more specific than the dynamic `[lang]` and the catch-all, so `/en/[page]` wins even though `/[lang]/about` has a static second segment.',
      },
      difficulty: 3,
    },
    {
      id: 'state-preservation',
      kind: 'multiple',
      prompt: {
        ru: 'В каких случаях клиентское состояние общего макета сохранится?',
        en: 'In which cases is the client state of a shared layout preserved?',
      },
      options: [
        { id: 'a', text: { ru: 'Переход по `<Link>` между соседними страницами', en: 'Following a `<Link>` between sibling pages' } },
        { id: 'b', text: '`router.refresh()`' },
        { id: 'c', text: { ru: 'Переход в маршрут с другим корневым макетом', en: 'Navigating to a route with a different root layout' } },
        { id: 'd', text: { ru: 'Обновление страницы кнопкой браузера', en: 'Reloading the page with the browser button' } },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: 'Мягкая навигация и `router.refresh()` вливают новый payload в существующее дерево, сохраняя состояние. Другой корневой макет и перезагрузка — жёсткая навигация, состояние теряется.',
        en: 'Soft navigation and `router.refresh()` merge a new payload into the existing tree, keeping state. A different root layout and a reload are hard navigations, and state is lost.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'find-route',
      title: { ru: 'Выбор маршрута с приоритетом', en: 'Choosing a route by precedence' },
      description: {
        ru: 'Напишите `findRoute(patterns, pathname)`, которая выбирает маршрут для пути и возвращает `{ pattern, params }` или `null`.\n\nСопоставление — как в `matchRoute` из статьи о динамических сегментах (группы игнорируются, `[x]`, `[...x]`, `[[...x]]`, `decodeURIComponent`); функцию нужно написать здесь же.\n\nЕсли подходят несколько шаблонов, сравните их сегменты (без групп) слева направо по рангу: статический `0` < `[x]` `1` < `[...x]` `2` < `[[...x]]` `3`; отсутствующий сегмент (шаблон короче) считается рангом `-1`. Побеждает шаблон с меньшим рангом в первом различающемся сегменте; при полном равенстве — первый в списке.',
        en: 'Write `findRoute(patterns, pathname)` that picks a route for the path and returns `{ pattern, params }` or `null`.\n\nMatching is the same as `matchRoute` from the dynamic segments article (groups ignored, `[x]`, `[...x]`, `[[...x]]`, `decodeURIComponent`); write that function here too.\n\nIf several patterns match, compare their segments (without groups) left to right by rank: static `0` < `[x]` `1` < `[...x]` `2` < `[[...x]]` `3`; a missing segment (a shorter pattern) counts as rank `-1`. The pattern with the lower rank at the first differing segment wins; on a full tie, the first in the list.',
      },
      difficulty: 3,
      language: 'javascript',
      starter: 'function findRoute(patterns, pathname) {\n  // your code\n}\n',
      solution: String.raw`const isGroupSegment = (segment) => /^\(.*\)$/.test(segment);
const routeSegments = (pattern) => pattern.split('/').filter((segment) => segment && !isGroupSegment(segment));

function matchRoute(pattern, pathname) {
  const patternSegments = routeSegments(pattern);
  const urlSegments = pathname.split('/').filter(Boolean).map(decodeURIComponent);
  const params = {};
  for (let i = 0; i < patternSegments.length; i++) {
    const segment = patternSegments[i];
    const optional = /^\[\[\.\.\.(\w+)\]\]$/.exec(segment);
    if (optional) {
      const rest = urlSegments.slice(i);
      if (rest.length > 0) params[optional[1]] = rest;
      return params;
    }
    const catchAll = /^\[\.\.\.(\w+)\]$/.exec(segment);
    if (catchAll) {
      const rest = urlSegments.slice(i);
      if (rest.length === 0) return null;
      params[catchAll[1]] = rest;
      return params;
    }
    if (i >= urlSegments.length) return null;
    const dynamic = /^\[(\w+)\]$/.exec(segment);
    if (dynamic) params[dynamic[1]] = urlSegments[i];
    else if (segment !== urlSegments[i]) return null;
  }
  return patternSegments.length === urlSegments.length ? params : null;
}

function segmentRank(segment) {
  if (segment.startsWith('[[...')) return 3;
  if (segment.startsWith('[...')) return 2;
  if (segment.startsWith('[')) return 1;
  return 0;
}

function compareRanks(a, b) {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = i < a.length ? a[i] : -1;
    const y = i < b.length ? b[i] : -1;
    if (x !== y) return x - y;
  }
  return 0;
}

function findRoute(patterns, pathname) {
  let best = null;
  for (const pattern of patterns) {
    const params = matchRoute(pattern, pathname);
    if (!params) continue;
    const rank = routeSegments(pattern).map(segmentRank);
    if (!best || compareRanks(rank, best.rank) < 0) best = { pattern, params, rank };
  }
  return best ? { pattern: best.pattern, params: best.params } : null;
}
`,
      tests: String.raw`const routes = ['/[...all]', '/blog/[slug]', '/blog/new', '/[lang]/about', '/en/[page]', '/docs/[[...path]]', '/docs'];

test('a static route beats a dynamic one', () => {
  expect(findRoute(routes, '/blog/new')).toEqual({ pattern: '/blog/new', params: {} });
  expect(findRoute(routes, '/blog/hello')).toEqual({ pattern: '/blog/[slug]', params: { slug: 'hello' } });
});

test('the first differing segment decides', () => {
  expect(findRoute(routes, '/en/about')).toEqual({ pattern: '/en/[page]', params: { page: 'about' } });
  expect(findRoute(routes, '/de/about')).toEqual({ pattern: '/[lang]/about', params: { lang: 'de' } });
});

test('a catch-all is the fallback', () => {
  expect(findRoute(routes, '/x/y/z')).toEqual({ pattern: '/[...all]', params: { all: ['x', 'y', 'z'] } });
});

test('a shorter static route beats an optional catch-all', () => {
  expect(findRoute(routes, '/docs')).toEqual({ pattern: '/docs', params: {} });
  expect(findRoute(routes, '/docs/a')).toEqual({ pattern: '/docs/[[...path]]', params: { path: ['a'] } });
});

test('returns null when nothing matches', () => {
  expect(findRoute(['/blog/[slug]'], '/about')).toBeNull();
});
`,
      hints: [
        {
          ru: 'Для каждого совпавшего шаблона посчитайте массив рангов его сегментов и сравнивайте массивы лексикографически.',
          en: 'For each matching pattern compute the array of segment ranks and compare the arrays lexicographically.',
        },
      ],
    },
  ],
};
