import type { SectionDef } from '../../../types';

const H = 'https://www.typescriptlang.org/docs/handbook';

export const declarationsConfig: SectionDef = {
  id: 'declarations-config',
  title: { ru: 'Декларации и конфигурация', en: 'Declarations and configuration' },
  summary: {
    ru: 'Файлы .d.ts и ambient-объявления, слияние объявлений и расширение модулей, флаги строгости в tsconfig.',
    en: 'Declaration files and ambient declarations, declaration merging and module augmentation, strictness flags in tsconfig.',
  },
  articles: [
    {
      id: 'declaration-files',
      title: { ru: 'Файлы деклараций .d.ts', en: 'Declaration files' },
      summary: {
        ru: 'Что лежит в .d.ts, declare и ambient-модули, пакеты @types и как TypeScript находит типы библиотеки.',
        en: 'What goes into a .d.ts, declare and ambient modules, @types packages and how TypeScript finds a library’s types.',
      },
      sources: [
        { title: 'TypeScript Handbook — Declaration Files: Introduction', url: `${H}/declaration-files/introduction.html` },
        { title: 'TypeScript Handbook — Declaration Files: Do’s and Don’ts', url: `${H}/declaration-files/do-s-and-don-ts.html` },
        { title: 'TSConfig Reference — types', url: 'https://www.typescriptlang.org/tsconfig/#types' },
      ],
      quiz: [
        {
          id: 'declare-emit',
          kind: 'single',
          prompt: {
            ru: 'Что попадёт в JavaScript из `declare const __APP_VERSION__: string;`?',
            en: 'What reaches JavaScript from `declare const __APP_VERSION__: string;`?',
          },
          options: [
            { id: 'a', text: { ru: 'Ничего: `declare` только описывает существующее значение', en: 'Nothing: `declare` only describes an existing value' } },
            { id: 'b', text: '`const __APP_VERSION__ = undefined;`' },
            { id: 'c', text: '`var __APP_VERSION__;`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`declare` сообщает компилятору тип значения, которое определено в другом месте — например, подставляется сборщиком. Кода такое объявление не порождает.',
            en: '`declare` tells the compiler the type of a value defined elsewhere — for example, injected by the bundler. Such a declaration emits no code.',
          },
          difficulty: 1,
        },
        {
          id: 'script-vs-module',
          kind: 'single',
          prompt: {
            ru: 'В `globals.d.ts` было `interface Window { analytics: Analytics }`, и всё работало. После добавления `import type { Analytics } from "./analytics"` свойство пропало у `window`. Почему?',
            en: '`globals.d.ts` had `interface Window { analytics: Analytics }` and it worked. After adding `import type { Analytics } from "./analytics"` the property vanished from `window`. Why?',
          },
          options: [
            { id: 'a', text: { ru: 'Файл стал модулем, и интерфейс теперь локальный; нужен `declare global`', en: 'The file became a module and the interface is now local; it needs `declare global`' } },
            { id: 'b', text: { ru: '`import type` запрещён в `.d.ts`', en: '`import type` is not allowed in a `.d.ts`' } },
            { id: 'c', text: { ru: 'Интерфейсы в `.d.ts` не сливаются с глобальными', en: 'Interfaces in a `.d.ts` do not merge with globals' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Любой `import` или `export` верхнего уровня делает файл модулем. Объявления модуля не глобальны, поэтому `Window` больше не дополняется. `declare global { interface Window {...} }` возвращает расширение в глобальную область.',
            en: 'Any top-level `import` or `export` makes a file a module. A module’s declarations are not global, so `Window` is no longer augmented. `declare global { interface Window {...} }` brings the augmentation back to the global scope.',
          },
          difficulty: 2,
        },
        {
          id: 'shorthand-module',
          kind: 'single',
          prompt: {
            ru: 'Что даёт `declare module "untyped-package";` без тела?',
            en: 'What does `declare module "untyped-package";` without a body give?',
          },
          options: [
            { id: 'a', text: { ru: 'Импорт компилируется, все значения из модуля имеют тип `any`', en: 'The import compiles, and every value from the module is `any`' } },
            { id: 'b', text: { ru: 'Модуль считается пустым, любой именованный импорт — ошибка', en: 'The module is treated as empty, and any named import is an error' } },
            { id: 'c', text: { ru: 'TypeScript скачивает `@types/untyped-package`', en: 'TypeScript downloads `@types/untyped-package`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Это сокращённое ambient-объявление: оно снимает ошибку «Could not find a declaration file», но выключает проверку всего, что импортируется из модуля.',
            en: 'It is a shorthand ambient declaration: it silences "Could not find a declaration file" but turns off checking of everything imported from the module.',
          },
          difficulty: 1,
        },
        {
          id: 'types-default',
          kind: 'single',
          prompt: {
            ru: 'После обновления до TypeScript 6.0 перестали находиться глобальные `describe` и `process`, хотя `@types/jest` и `@types/node` установлены. В чём причина?',
            en: 'After upgrading to TypeScript 6.0, the globals `describe` and `process` are no longer found although `@types/jest` and `@types/node` are installed. Why?',
          },
          options: [
            { id: 'a', text: { ru: 'Опция `types` теперь по умолчанию `[]`; глобальные пакеты нужно перечислить: `"types": ["node", "jest"]`', en: 'The `types` option now defaults to `[]`; global packages must be listed: `"types": ["node", "jest"]`' } },
            { id: 'b', text: { ru: 'Пакеты `@types` больше не поддерживаются', en: '`@types` packages are no longer supported' } },
            { id: 'c', text: { ru: 'Нужно включить `skipLibCheck`', en: '`skipLibCheck` must be enabled' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В TypeScript 6.0 значение `types` по умолчанию изменилось на пустой список, и глобальные декларации из `@types` больше не подключаются автоматически. Типы импортируемых модулей это не затрагивает.',
            en: 'TypeScript 6.0 changed the default of `types` to an empty list, so global declarations from `@types` are no longer included automatically. Types of imported modules are not affected.',
          },
          difficulty: 2,
        },
        {
          id: 'dts-dos',
          kind: 'multiple',
          prompt: {
            ru: 'Что соответствует рекомендациям документации для `.d.ts`?',
            en: 'What follows the handbook’s recommendations for `.d.ts` files?',
          },
          options: [
            { id: 'a', text: { ru: 'Писать `string`, а не `String`', en: 'Write `string`, not `String`' } },
            { id: 'b', text: { ru: 'Колбэк с игнорируемым результатом типизировать как `() => void`', en: 'Type a callback whose result is ignored as `() => void`' } },
            { id: 'c', text: { ru: 'Колбэк с игнорируемым результатом типизировать как `() => any`', en: 'Type a callback whose result is ignored as `() => any`' } },
            { id: 'd', text: { ru: 'Делать все параметры колбэков необязательными на всякий случай', en: 'Make every callback parameter optional just in case' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Обёртки `String`/`Number` почти никогда не нужны. `void` запрещает случайно использовать результат, а `any` разрешает всё. Необязательные параметры колбэков не нужны: функции с меньшим числом параметров и так совместимы.',
            en: 'The `String`/`Number` wrappers are almost never needed. `void` prevents accidental use of the result, while `any` allows anything. Optional callback parameters are unnecessary: functions with fewer parameters are compatible anyway.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'module-augmentation',
      title: { ru: 'Слияние объявлений и расширение модулей', en: 'Declaration merging and module augmentation' },
      summary: {
        ru: 'Слияние интерфейсов и пространств имён, declare module для чужого пакета и declare global.',
        en: 'Merging interfaces and namespaces, declare module for a third-party package and declare global.',
      },
      sources: [
        { title: 'TypeScript Handbook — Declaration Merging', url: `${H}/declaration-merging.html` },
        { title: 'TypeScript Handbook — Module Augmentation', url: `${H}/declaration-merging.html#module-augmentation` },
      ],
      quiz: [
        {
          id: 'what-merges',
          kind: 'multiple',
          prompt: { ru: 'Какие пары объявлений с одним именем сливаются без ошибки?', en: 'Which pairs of same-named declarations merge without an error?' },
          options: [
            { id: 'a', text: '`interface` + `interface`' },
            { id: 'b', text: '`namespace` + `function`' },
            { id: 'c', text: '`type` + `type`' },
            { id: 'd', text: '`class` + `class`' },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Интерфейсы сливаются в один, пространство имён добавляет статические члены функции. Повторный `type` и повторный `class` — ошибки дубликата.',
            en: 'Interfaces merge into one, and a namespace adds static members to a function. A second `type` and a second `class` are duplicate errors.',
          },
          difficulty: 1,
        },
        {
          id: 'augment-in-script',
          kind: 'single',
          prompt: {
            ru: 'Что произойдёт, если `declare module "express" { interface Request { user?: User } }` написать в файле без `import`/`export`?',
            en: 'What happens if `declare module "express" { interface Request { user?: User } }` is written in a file with no `import`/`export`?',
          },
          options: [
            { id: 'a', text: { ru: 'Это объявит новый ambient-модуль, который заменит настоящие типы `express`', en: 'It declares a new ambient module that replaces the real `express` types' } },
            { id: 'b', text: { ru: 'Расширение сработает так же', en: 'The augmentation works the same' } },
            { id: 'c', text: { ru: 'Ошибка синтаксиса', en: 'A syntax error' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Расширением `declare module` становится только внутри модуля. В скрипте это ambient-объявление модуля целиком, и все остальные экспорты `express` пропадут.',
            en: '`declare module` is an augmentation only inside a module. In a script it is an ambient declaration of the whole module, and all other `express` exports disappear.',
          },
          difficulty: 3,
        },
        {
          id: 'global-var',
          kind: 'single',
          prompt: {
            ru: 'Почему глобальную переменную в `declare global` объявляют через `var`, а не `const`?',
            en: 'Why is a global variable in `declare global` declared with `var` rather than `const`?',
          },
          options: [
            { id: 'a', text: { ru: 'Только `var` становится свойством `globalThis`', en: 'Only `var` becomes a property of `globalThis`' } },
            { id: 'b', text: { ru: '`const` запрещён в `.d.ts`', en: '`const` is forbidden in a `.d.ts`' } },
            { id: 'c', text: { ru: 'Разницы нет, это традиция', en: 'There is no difference, it is tradition' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Глобальные `let` и `const` живут в отдельной области и не появляются в `globalThis`/`window`. С `var` работают и `__DEV__`, и `globalThis.__DEV__`.',
            en: 'Global `let` and `const` live in a separate scope and do not appear on `globalThis`/`window`. With `var`, both `__DEV__` and `globalThis.__DEV__` work.',
          },
          difficulty: 2,
        },
        {
          id: 'augment-limits',
          kind: 'single',
          prompt: {
            ru: 'Что нельзя сделать через расширение модуля?',
            en: 'What cannot be done through module augmentation?',
          },
          options: [
            { id: 'a', text: { ru: 'Добавить новый экспорт верхнего уровня, например новую функцию', en: 'Add a new top-level export, such as a new function' } },
            { id: 'b', text: { ru: 'Добавить свойство в экспортированный интерфейс', en: 'Add a property to an exported interface' } },
            { id: 'c', text: { ru: 'Добавить член в экспортированное пространство имён', en: 'Add a member to an exported namespace' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Расширение дополняет существующие сливающиеся объявления: интерфейсы и пространства имён. Новые объявления верхнего уровня в чужой модуль добавить нельзя.',
            en: 'Augmentation extends existing mergeable declarations: interfaces and namespaces. New top-level declarations cannot be added to someone else’s module.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'global-config',
          title: { ru: 'Глобальное расширение Window', en: 'A global Window augmentation' },
          description: {
            ru: 'Файл — модуль (`export {}`). Объявите `interface AppConfig { apiUrl: string; features: string[] }` и через `declare global` добавьте в `Window` необязательное свойство `__APP_CONFIG__?: AppConfig`.\n\nНапишите `readConfig(win: Window): AppConfig`: если конфигурации нет, бросьте `Error` с сообщением `App config is missing`; иначе верните **новый** объект, где у `apiUrl` удалены завершающие `/`, а `features` — копия массива.\n\nВ тестах вместо настоящего `window` передаются обычные объекты.',
            en: 'The file is a module (`export {}`). Declare `interface AppConfig { apiUrl: string; features: string[] }` and use `declare global` to add an optional `__APP_CONFIG__?: AppConfig` property to `Window`.\n\nWrite `readConfig(win: Window): AppConfig`: if there is no config, throw an `Error` with the message `App config is missing`; otherwise return a **new** object whose `apiUrl` has trailing `/` removed and whose `features` is a copy of the array.\n\nThe tests pass plain objects instead of the real `window`.',
          },
          difficulty: 2,
          language: 'typescript',
          starter: `interface AppConfig {
  apiUrl: string;
  features: string[];
}

function readConfig(win: any): AppConfig {
  return win.__APP_CONFIG__;
}
`,
          solution: `interface AppConfig {
  apiUrl: string;
  features: string[];
}

declare global {
  interface Window {
    __APP_CONFIG__?: AppConfig;
  }
}

export {};

function readConfig(win: Window): AppConfig {
  const config = win.__APP_CONFIG__;
  if (!config) throw new Error('App config is missing');
  return { apiUrl: config.apiUrl.replace(/\\/+$/, ''), features: [...config.features] };
}
`,
          tests: `
test('returns a normalized copy', () => {
  const input = { apiUrl: 'https://api.example.com//', features: ['beta'] };
  const config = readConfig({ __APP_CONFIG__: input });
  expect(config).toEqual({ apiUrl: 'https://api.example.com', features: ['beta'] });
  expect(config).not.toBe(input);
  expect(config.features).not.toBe(input.features);
});

test('throws when the config is missing', () => {
  expect(() => readConfig({})).toThrow('App config is missing');
});

test('augments Window from a module', () => {
  expect(source).toMatch(/declare\\s+global\\s*\\{[\\s\\S]*interface\\s+Window\\s*\\{[\\s\\S]*__APP_CONFIG__\\?\\s*:\\s*AppConfig/);
  expect(source).toMatch(/export\\s*\\{\\s*\\}|^\\s*import\\s/m);
  expect(source).toMatch(/readConfig\\s*\\(\\s*win\\s*:\\s*Window\\s*\\)/);
});
`,
          hints: [
            {
              ru: '`declare global` допустим только в модуле, поэтому в файле нужен `export {}`. Завершающие слэши убирает `replace(/\\/+$/, "")`.',
              en: '`declare global` is allowed only in a module, so the file needs `export {}`. `replace(/\\/+$/, "")` removes trailing slashes.',
            },
          ],
        },
      ],
    },
    {
      id: 'tsconfig-strictness',
      title: { ru: 'Строгость в tsconfig', en: 'Strictness in tsconfig' },
      summary: {
        ru: 'Что включает strict, флаги сверх него (noUncheckedIndexedAccess, exactOptionalPropertyTypes) и как переводить проект на строгий режим.',
        en: 'What strict enables, the flags beyond it (noUncheckedIndexedAccess, exactOptionalPropertyTypes) and how to migrate a project to strict mode.',
      },
      sources: [
        { title: 'TSConfig Reference — strict', url: 'https://www.typescriptlang.org/tsconfig/#strict' },
        { title: 'TypeScript 6.0 release notes', url: `${H}/release-notes/typescript-6-0.html` },
        { title: 'Total TypeScript — The TSConfig Cheat Sheet', url: 'https://www.totaltypescript.com/tsconfig-cheat-sheet' },
      ],
      quiz: [
        {
          id: 'strict-family',
          kind: 'multiple',
          prompt: { ru: 'Какие флаги включает `strict`?', en: 'Which flags does `strict` enable?' },
          options: [
            { id: 'a', text: '`strictNullChecks`' },
            { id: 'b', text: '`noImplicitAny`' },
            { id: 'c', text: '`useUnknownInCatchVariables`' },
            { id: 'd', text: '`noUncheckedIndexedAccess`' },
            { id: 'e', text: '`exactOptionalPropertyTypes`' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: '`noUncheckedIndexedAccess` и `exactOptionalPropertyTypes` в семейство `strict` не входят и включаются отдельно: они заметно меняют поведение привычного кода.',
            en: '`noUncheckedIndexedAccess` and `exactOptionalPropertyTypes` are not in the `strict` family and are enabled separately: they noticeably change how familiar code behaves.',
          },
          difficulty: 1,
        },
        {
          id: 'unchecked-index',
          kind: 'single',
          prompt: {
            ru: 'Какой тип у `x` при `noUncheckedIndexedAccess`?\n\n```ts\nconst items: string[] = load();\nconst x = items[0];\n```',
            en: 'What is the type of `x` under `noUncheckedIndexedAccess`?\n\n```ts\nconst items: string[] = load();\nconst x = items[0];\n```',
          },
          options: [
            { id: 'a', text: '`string | undefined`' },
            { id: 'b', text: '`string`' },
            { id: 'c', text: '`unknown`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Флаг добавляет `undefined` к доступу по индексу массива и индексной сигнатуре, потому что элемента может не быть. Без флага было бы `string`.',
            en: 'The flag adds `undefined` to array index access and index signatures, because the element may be missing. Without the flag it would be `string`.',
          },
          difficulty: 1,
        },
        {
          id: 'exact-optional',
          kind: 'single',
          prompt: {
            ru: 'Что запрещает `exactOptionalPropertyTypes` для `interface S { theme?: "dark" }`?',
            en: 'What does `exactOptionalPropertyTypes` forbid for `interface S { theme?: "dark" }`?',
          },
          options: [
            { id: 'a', text: { ru: 'Явно присваивать `theme: undefined`', en: 'Explicitly assigning `theme: undefined`' } },
            { id: 'b', text: { ru: 'Пропускать свойство `theme`', en: 'Omitting the `theme` property' } },
            { id: 'c', text: { ru: 'Читать `s.theme` без проверки', en: 'Reading `s.theme` without a check' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'С флагом `?` означает «свойства может не быть», но не «оно может быть `undefined`». Пропуск по-прежнему разрешён, а при чтении тип всё так же включает `undefined`.',
            en: 'With the flag, `?` means "the property may be absent", not "it may be `undefined`". Omitting it is still allowed, and reading still includes `undefined` in the type.',
          },
          difficulty: 2,
        },
        {
          id: 'expect-error',
          kind: 'single',
          prompt: {
            ru: 'Чем `// @ts-expect-error` лучше `// @ts-ignore` при миграции?',
            en: 'How is `// @ts-expect-error` better than `// @ts-ignore` during a migration?',
          },
          options: [
            { id: 'a', text: { ru: 'Он сам становится ошибкой, когда подавлять уже нечего', en: 'It becomes an error itself once there is nothing left to suppress' } },
            { id: 'b', text: { ru: 'Он подавляет ошибки во всём файле', en: 'It suppresses errors in the whole file' } },
            { id: 'c', text: { ru: 'Он исправляет ошибку автоматически', en: 'It fixes the error automatically' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Неиспользуемый `@ts-expect-error` даёт ошибку «Unused directive», поэтому подавления не переживают исправление кода. Весь файл отключает `@ts-nocheck`.',
            en: 'An unused `@ts-expect-error` reports "Unused directive", so suppressions do not outlive the fix. `@ts-nocheck` is what disables a whole file.',
          },
          difficulty: 1,
        },
        {
          id: 'strict-default',
          kind: 'single',
          prompt: {
            ru: 'Каково значение `strict` по умолчанию в TypeScript 6.0 и новее, если tsconfig его не указывает?',
            en: 'What is the default of `strict` in TypeScript 6.0 and later when tsconfig does not set it?',
          },
          options: [
            { id: 'a', text: '`true`' },
            { id: 'b', text: '`false`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'С TypeScript 6.0 `strict` включён по умолчанию. Старое поведение возвращает явное `"strict": false`.',
            en: 'Since TypeScript 6.0 `strict` is on by default. An explicit `"strict": false` restores the old behaviour.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'strict-tsconfig',
          title: { ru: 'Строгий tsconfig', en: 'A strict tsconfig' },
          description: {
            ru: 'Перепишите `tsconfig.json` так, чтобы в `compilerOptions`:\n\n- был включён `strict`, и ни один флаг семейства (`strictNullChecks`, `noImplicitAny`, `strictFunctionTypes`, `strictBindCallApply`, `strictPropertyInitialization`, `noImplicitThis`, `useUnknownInCatchVariables`, `strictBuiltinIteratorReturn`) не был отключён;\n- были включены `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` и `noImplicitOverride`;\n- сохранились `target: "es2022"` и `module: "esnext"`.\n\nФайл должен оставаться валидным JSON без комментариев.',
            en: 'Rewrite `tsconfig.json` so that `compilerOptions`:\n\n- enables `strict` and disables none of its family (`strictNullChecks`, `noImplicitAny`, `strictFunctionTypes`, `strictBindCallApply`, `strictPropertyInitialization`, `noImplicitThis`, `useUnknownInCatchVariables`, `strictBuiltinIteratorReturn`);\n- enables `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` and `noImplicitOverride`;\n- keeps `target: "es2022"` and `module: "esnext"`.\n\nThe file must stay valid JSON without comments.',
          },
          difficulty: 1,
          language: 'text',
          syntax: 'json',
          starter: `{
  "compilerOptions": {
    "target": "es2022",
    "module": "esnext",
    "strict": true,
    "strictNullChecks": false
  }
}
`,
          solution: `{
  "compilerOptions": {
    "target": "es2022",
    "module": "esnext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitOverride": true
  }
}
`,
          tests: `
const parse = () => JSON.parse(source);
const STRICT_FAMILY = [
  'strictNullChecks',
  'noImplicitAny',
  'strictFunctionTypes',
  'strictBindCallApply',
  'strictPropertyInitialization',
  'noImplicitThis',
  'useUnknownInCatchVariables',
  'strictBuiltinIteratorReturn',
];

test('is valid JSON with compilerOptions', () => {
  expect(parse().compilerOptions).toBeDefined();
});

test('strict is on and no strict flag is turned off', () => {
  const options = parse().compilerOptions;
  expect(options.strict).toBe(true);
  expect(STRICT_FAMILY.filter((flag) => options[flag] === false)).toEqual([]);
});

test('enables the extra safety flags', () => {
  const options = parse().compilerOptions;
  expect(options.noUncheckedIndexedAccess).toBe(true);
  expect(options.exactOptionalPropertyTypes).toBe(true);
  expect(options.noImplicitOverride).toBe(true);
});

test('keeps target and module', () => {
  const options = parse().compilerOptions;
  expect(options.target).toBe('es2022');
  expect(options.module).toBe('esnext');
});
`,
        },
        {
          id: 'safe-indexing',
          title: { ru: 'Безопасный доступ по индексу', en: 'Safe index access' },
          description: {
            ru: 'Код должен проходить проверку с `noUncheckedIndexedAccess`. Напишите:\n\n- `firstOr<T>(items: readonly T[], fallback: T): T` — первый элемент, а `fallback` только для пустого массива (элементы `0`, `""`, `undefined` возвращаются как есть);\n- `scoreOf(scores: Record<string, number>, name: string): number` — значение собственного свойства `name` или `0`, если его нет (унаследованные `toString` и т. п. не считаются).',
            en: 'The code must pass with `noUncheckedIndexedAccess`. Write:\n\n- `firstOr<T>(items: readonly T[], fallback: T): T` — the first element, with `fallback` only for an empty array (elements `0`, `""`, `undefined` are returned as is);\n- `scoreOf(scores: Record<string, number>, name: string): number` — the value of the own property `name`, or `0` if it is missing (inherited `toString` and the like do not count).',
          },
          difficulty: 1,
          language: 'typescript',
          starter: `function firstOr<T>(items: readonly T[], fallback: T): T {
  return items[0] || fallback;
}

function scoreOf(scores: Record<string, number>, name: string): number {
  return scores[name] ?? 0;
}
`,
          solution: `function firstOr<T>(items: readonly T[], fallback: T): T {
  return items.length > 0 ? (items[0] as T) : fallback;
}

function scoreOf(scores: Record<string, number>, name: string): number {
  return Object.hasOwn(scores, name) ? (scores[name] ?? 0) : 0;
}
`,
          tests: `
test('firstOr returns the first element', () => {
  expect(firstOr([3, 4], 9)).toBe(3);
  expect(firstOr([0], 9)).toBe(0);
  expect(firstOr([''], 'x')).toBe('');
  expect(firstOr([undefined], 'x')).toBeUndefined();
});

test('firstOr uses the fallback only for an empty array', () => {
  expect(firstOr([], 9)).toBe(9);
});

test('scoreOf reads own properties only', () => {
  const scores = { ann: 7, bob: 0 };
  expect(scoreOf(scores, 'ann')).toBe(7);
  expect(scoreOf(scores, 'bob')).toBe(0);
  expect(scoreOf(scores, 'eve')).toBe(0);
  expect(scoreOf(scores, 'toString')).toBe(0);
});
`,
          hints: [
            {
              ru: 'Проверяйте длину массива, а не истинность элемента. Для собственных свойств подходит `Object.hasOwn`.',
              en: 'Check the array length, not the element’s truthiness. `Object.hasOwn` checks own properties.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'augment-vs-global',
      kind: 'single',
      prompt: {
        ru: 'Нужно добавить свойство `user` в `Request` из пакета и `__DEV__` в глобальную область. Что верно?',
        en: 'You need to add a `user` property to a package’s `Request` and `__DEV__` to the global scope. What is right?',
      },
      options: [
        { id: 'a', text: { ru: 'Оба расширения — в файле-модуле: `declare module "pkg" {...}` и `declare global {...}`', en: 'Both augmentations in a module file: `declare module "pkg" {...}` and `declare global {...}`' } },
        { id: 'b', text: { ru: 'Оба — в файле-скрипте без `import`/`export`', en: 'Both in a script file without `import`/`export`' } },
        { id: 'c', text: { ru: 'Изменить `.d.ts` внутри `node_modules`', en: 'Edit the `.d.ts` inside `node_modules`' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'И расширение модуля, и `declare global` требуют модуля. В скрипте `declare module` заменил бы типы пакета, а правки в `node_modules` исчезнут при переустановке.',
        en: 'Both module augmentation and `declare global` require a module. In a script `declare module` would replace the package’s types, and edits in `node_modules` vanish on reinstall.',
      },
      difficulty: 2,
    },
    {
      id: 'skiplibcheck',
      kind: 'single',
      prompt: {
        ru: 'Какой побочный эффект у `skipLibCheck: true`?',
        en: 'What is the side effect of `skipLibCheck: true`?',
      },
      options: [
        { id: 'a', text: { ru: 'Не проверяются все `.d.ts`, включая собственные декларации проекта', en: 'No `.d.ts` file is checked, including the project’s own declarations' } },
        { id: 'b', text: { ru: 'Отключается проверка всего кода в `node_modules`, включая `.ts`', en: 'Checking of all code in `node_modules`, `.ts` included, is turned off' } },
        { id: 'c', text: { ru: 'Типы из `@types` перестают подключаться', en: 'Types from `@types` stop being included' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Флаг пропускает проверку файлов деклараций целиком, поэтому ошибка в вашем `global.d.ts` тоже останется незамеченной. Сами типы по-прежнему используются для проверки кода.',
        en: 'The flag skips checking declaration files entirely, so an error in your own `global.d.ts` also goes unnoticed. The types themselves are still used to check code.',
      },
      difficulty: 2,
    },
    {
      id: 'catch-and-index',
      kind: 'multiple',
      prompt: {
        ru: 'В проекте включили `strict` и `noUncheckedIndexedAccess`. Какие строки теперь требуют проверки перед использованием?',
        en: 'A project turned on `strict` and `noUncheckedIndexedAccess`. Which lines now need a check before use?',
      },
      options: [
        { id: 'a', text: '`catch (e) { log(e.message); }`' },
        { id: 'b', text: '`const first = list[0]; first.trim();` (`list: string[]`)' },
        { id: 'c', text: '`for (const item of list) item.trim();` (`list: string[]`)' },
        { id: 'd', text: '`const n: number = 1; n.toFixed();`' },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: '`e` в `catch` имеет тип `unknown`, а `list[0]` — `string | undefined`. Перебор `for...of` даёт элементы без `undefined`, а `n` и так `number`.',
        en: '`e` in `catch` is `unknown`, and `list[0]` is `string | undefined`. A `for...of` loop yields elements without `undefined`, and `n` is simply a `number`.',
      },
      difficulty: 2,
    },
  ],
};
