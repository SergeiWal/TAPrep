## Флаг `strict`

`strict` — зонтичный флаг: он включает семейство строгих проверок. По справочнику TSConfig это:

| Флаг | Что проверяет |
|---|---|
| `strictNullChecks` | `null` и `undefined` — отдельные типы, а не часть каждого типа |
| `noImplicitAny` | ошибка, если тип параметра или переменной выводится как `any` |
| `strictFunctionTypes` | контравариантная проверка параметров у типов функций |
| `strictBindCallApply` | типизированные `bind`, `call`, `apply` |
| `strictPropertyInitialization` | поля класса инициализированы в конструкторе |
| `noImplicitThis` | ошибка, если `this` неявно имеет тип `any` |
| `useUnknownInCatchVariables` | переменная в `catch` имеет тип `unknown` |
| `strictBuiltinIteratorReturn` | встроенные итераторы возвращают `undefined`, а не `any` |

Новые строгие флаги со временем добавляются в семейство, поэтому обновление TypeScript при `strict: true` может принести новые ошибки. Любой флаг можно отключить по отдельности: `"strict": true, "strictPropertyInitialization": false`.

С TypeScript 6.0 `strict` включён по умолчанию; чтобы вернуть старое поведение, нужно явно написать `"strict": false`.

## Самый важный: `strictNullChecks`

Без него `null` и `undefined` присваиваются любому типу, и компилятор пропускает главный источник ошибок в рантайме:

```ts
function len(s: string) { return s.length; }
len(null); // без strictNullChecks — ок, в рантайме TypeError
```

С ним `string` — только строки, а возможное отсутствие значения записывается явно: `string | null`, `name?: string`.

## Флаги сверх `strict`

Несколько полезных проверок в `strict` не входят и включаются отдельно:

**`noUncheckedIndexedAccess`** добавляет `undefined` к результату доступа по индексной сигнатуре и по индексу массива:

```ts
const scores: Record<string, number> = {};
const items: number[] = [1, 2];

const s = scores['ann'];  // number | undefined
const first = items[0];   // number | undefined
const [a] = items;        // number | undefined
for (const x of items) {} // x: number — перебор не затронут
```

Без флага `scores['ann']` имеет тип `number`, хотя ключа может не быть.

**`exactOptionalPropertyTypes`** различает «свойства нет» и «свойство равно `undefined»`:

```ts
interface Settings { theme?: 'dark' | 'light' }
const s: Settings = { theme: undefined }; // Error с флагом
```

Это важно, когда код проверяет наличие ключа через `in` или `Object.keys`: явный `undefined` и отсутствие ведут себя по-разному. Если `undefined` разрешён, его пишут явно: `theme?: 'dark' | 'light' | undefined`.

Ещё несколько флагов:

| Флаг | Что даёт |
|---|---|
| `noImplicitOverride` | метод, переопределяющий родительский, обязан иметь `override` |
| `noFallthroughCasesInSwitch` | ошибка при проваливании в следующий непустой `case` |
| `noImplicitReturns` | все ветки функции должны возвращать значение |
| `noPropertyAccessFromIndexSignature` | ключи из индексной сигнатуры читаются только через `obj['key']` |
| `noUnusedLocals`, `noUnusedParameters` | ошибки о неиспользуемом коде (часто отдают линтеру) |

## Перевод проекта на строгий режим

Включить `strict` в большом проекте сразу — значит получить тысячи ошибок. Рабочие стратегии:

1. **По флагам:** включить `strict: true` и временно отключить самые шумные флаги, затем включать их по одному. Обычно начинают с `noImplicitAny`, затем `strictNullChecks`.
2. **По файлам:** отдельный `tsconfig.strict.json` с `strict: true` и `include` только для уже исправленных папок, проверка которого запускается в CI.
3. **Не подавлять оптом:** `// @ts-expect-error` с причиной лучше `// @ts-ignore` — он сам сообщит, когда ошибка исчезнет.

| Подавление | Поведение |
|---|---|
| `// @ts-ignore` | скрывает ошибку на следующей строке, даже если её нет |
| `// @ts-expect-error` | скрывает ошибку, но сам становится ошибкой, если ошибки нет |
| `// @ts-nocheck` | отключает проверку всего файла |

## Что спрашивают на собеседовании

- Какие флаги включает `strict` и почему обновление TypeScript может добавить ошибок?
- Что меняет `noUncheckedIndexedAccess` и почему он не входит в `strict`?
- Чем `exactOptionalPropertyTypes` отличается от обычного `?`?
- Как перевести большой проект на `strict` постепенно?
