## Цикл, который ведёт рендер

Фаза рендера — это цикл по fiber. Указатель уровня модуля `workInProgress` хранит следующий fiber для обработки. Каждая итерация вызывает `performUnitOfWork`, который обрабатывает один fiber и сдвигает указатель.

```js
function workLoopSync() {
  while (workInProgress !== null) {
    performUnitOfWork(workInProgress);
  }
}

function workLoopConcurrent() {
  while (workInProgress !== null && !shouldYield()) {
    performUnitOfWork(workInProgress);
  }
}
```

Единственное различие двух циклов — `shouldYield()`. Синхронный цикл (для обновлений в sync lane, например внутри `flushSync`) не останавливается. Конкурентный цикл после каждого fiber спрашивает Scheduler и отдаёт управление браузеру, когда квант времени исчерпан — по умолчанию это несколько миллисекунд. Позже Scheduler снова вызывает React, и цикл продолжается с того же `workInProgress`.

## beginWork: движение вниз

```js
function performUnitOfWork(unitOfWork) {
  const current = unitOfWork.alternate;
  const next = beginWork(current, unitOfWork, renderLanes);
  unitOfWork.memoizedProps = unitOfWork.pendingProps;
  if (next === null) {
    completeUnitOfWork(unitOfWork);
  } else {
    workInProgress = next;
  }
}
```

`beginWork` выполняет работу, специфичную для вида fiber, и возвращает его первого ребёнка:

- функциональный компонент вызывается (хуки привязаны к этому fiber), а возвращённые элементы сопоставляются с дочерними fiber;
- экземпляр классового компонента получает новые props и state, и вызывается его `render`;
- host-компонент (`div`) сопоставляет проп `children`;
- если для fiber и его поддерева ничего не изменилось (`lanes` и `childLanes` не содержат текущих lanes рендера, props — тот же объект, контекст не менялся), `beginWork` делает **bailout**: клонирует детей или возвращает `null`, пропуская всё поддерево.

## completeWork: движение вверх

Когда у fiber нет ребёнка (или дети уже готовы), `completeUnitOfWork` вызывает для него `completeWork`, затем переходит к соседу; если соседа нет — поднимается к родителю и завершает его.

```js
function completeUnitOfWork(unitOfWork) {
  let fiber = unitOfWork;
  do {
    completeWork(fiber.alternate, fiber, renderLanes);
    if (fiber.sibling !== null) {
      workInProgress = fiber.sibling;
      return;
    }
    fiber = fiber.return;
    workInProgress = fiber;
  } while (fiber !== null);
}
```

Для host-компонентов `completeWork` при монтировании создаёт DOM-узлы (`createInstance` с добавлением уже созданных дочерних узлов), а при обновлении вычисляет набор изменений. Ещё он поднимает `flags` в `subtreeFlags` родителя. В видимый документ пока ничего не вставляется: новое DOM-дерево строится вне экрана и вставляется в commit.

## Итоговый порядок

Для дерева `A → (B → (D), C)` цикл даёт:

```
begin A, begin B, begin D, complete D, complete B, begin C, complete C, complete A
```

Это обход в глубину: fiber начинается раньше детей и завершается после всех них. Сосед начинается только после того, как завершено поддерево предыдущего соседа.

| | beginWork | completeWork |
|---|---|---|
| Направление | Вниз, родитель раньше детей | Вверх, дети раньше родителя |
| Функциональные компоненты | Вызываются здесь (выполняются хуки) | Почти ничего |
| Host-компоненты | Сопоставление детей | Создание DOM-узлов или вычисление изменений |
| Возвращает | Первого ребёнка или `null` | — (цикл идёт к соседу или родителю) |

## Прерывание и перезапуск

Состояние цикла — один указатель, а у фазы рендера нет побочных эффектов, поэтому React может остановиться между fiber. Если во время рендера transition приходит более приоритетное обновление, React может выбросить частично построенное дерево workInProgress и начать заново со срочным обновлением. Поэтому компоненты могут вызываться чаще, чем происходят коммиты.

## Что спрашивают на собеседовании

- Что делает `shouldYield` и какой цикл его использует?
- Что возвращает `beginWork` и когда он делает bailout?
- Что происходит в `completeWork` для host-компонента?
- В каком порядке вызываются `begin` и `complete` для небольшого дерева?
- Почему React может бросить незаконченный рендер без видимых последствий?
