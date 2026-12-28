## `'use client'` отмечает границу, а не компонент

Директива `'use client'` в начале файла объявляет **границу** между серверным и клиентским графами модулей. Файл и всё, что он импортирует, становятся частью клиентского бандла. Компонентам ниже границы своя директива не нужна.

```tsx
'use client';
import { useState } from 'react';
import { formatCount } from './format'; // тоже становится клиентским кодом

export function Counter({ initial }: { initial: number }) {
  const [count, setCount] = useState(initial);
  return <button onClick={() => setCount(count + 1)}>{formatCount(count)}</button>;
}
```

Добавляйте `'use client'`, когда компоненту нужны состояние, эффекты, обработчики событий, API браузера или библиотека, которая их использует. Опускайте границу как можно ниже по дереву: клиентский `SearchBar` внутри серверного `Header` лучше, чем весь макет в клиентском коде.

## Пропсы пересекают границу сериализации

Когда Server Component рендерит Client Component, пропсы едут внутри RSC payload. Они должны **сериализоваться средствами React**:

| Поддерживается | Не поддерживается |
|---|---|
| `string`, `number`, `bigint`, `boolean`, `null`, `undefined` | Функции (обработчики, колбэки) |
| Массивы, `Map`, `Set`, типизированные массивы, `ArrayBuffer` | Экземпляры классов, включая ваши модели |
| Простые объекты с сериализуемыми значениями | Объекты с прототипом `null` |
| `Date` | Символы, не зарегистрированные через `Symbol.for` |
| JSX-элементы (серверные и клиентские) | |
| Промисы (читаются через `use()` на клиенте) | |
| Server Functions (`'use server'`) | |

```tsx
// ❌ функция в пропсе из Server Component
<Counter initial={1} onChange={(n) => console.log(n)} />

// ✅ Server Function — сериализуемая ссылка
import { saveCount } from './actions'; // 'use server'
<Counter initial={1} onSave={saveCount} />
```

Server Function пересекает границу как ссылка (идентификатор), а не как код: её вызов в браузере отправляет запрос на сервер.

## Композиция: Server Components внутри Client Components

Client Component не может **импортировать** Server Component — импорт затянул бы его в клиентский бандл. Но может **получить** его как `children` или другой JSX-проп. Server Component сначала рендерится на сервере, а клиент получает его результат как готовый слот.

```tsx
// modal.tsx
'use client';
export function Modal({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return open ? <dialog open>{children}</dialog> : <button onClick={() => setOpen(true)}>Открыть</button>;
}

// page.tsx (сервер)
<Modal>
  <Cart /> {/* асинхронный Server Component, рендерится на сервере */}
</Modal>
```

## Провайдеры контекста и сторонние компоненты

В Server Components контекста React нет. Чтобы передать контекст, сделайте клиентский компонент-провайдер и отрендерите его из серверного макета, передав остальное дерево как `children`:

```tsx
'use client';
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return <ThemeContext.Provider value="dark">{children}</ThemeContext.Provider>;
}
```

Размещайте провайдеры как можно глубже, чтобы статические части макета оставались оптимизируемыми. Сторонний компонент, который использует хуки, но не содержит директивы, можно реэкспортировать из своего файла с `'use client'`.

## Правила чередования кратко

- Сервер → клиент: можно, пропсы должны быть сериализуемыми.
- Клиент → сервер через импорт: нельзя; серверный модуль станет клиентским кодом (и сломается, если использует серверные API).
- Клиент → сервер через `children`/пропсы: можно; серверный результат передаётся как слот.
- Server Functions можно импортировать в Client Components и вызывать как асинхронные функции.

## Что спрашивают на собеседовании

- Что именно отмечает `'use client'` и что происходит с импортами этого файла?
- Какие типы пропсов могут пересечь границу сервер–клиент, а какие нет?
- Как отрендерить Server Component внутри Client Component?
- Почему Server Function можно передать пропсом, а обычную функцию нельзя?
- Как использовать контекст React в макете App Router?
