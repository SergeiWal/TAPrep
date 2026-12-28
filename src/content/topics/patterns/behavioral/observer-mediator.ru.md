## Наблюдатель

Наблюдатель (Observer) задаёт механизм подписки: **издатель** хранит список **подписчиков** и оповещает их при изменении состояния. Подписчики могут подключаться и отключаться во время работы, а издатель знает их только через маленький интерфейс (`update(data)`).

```ts
interface Subscriber<T> { update(value: T): void; }

class PriceTicker<T> {
  private subscribers = new Set<Subscriber<T>>();
  subscribe(s: Subscriber<T>) { this.subscribers.add(s); }
  unsubscribe(s: Subscriber<T>) { this.subscribers.delete(s); }
  protected notify(value: T) { this.subscribers.forEach((s) => s.update(value)); }
}
```

## Наблюдатель в JavaScript

Подписчики — просто колбэки, а `subscribe` возвращает **функцию отписки**. Эту идиому используют Redux (`store.subscribe`), RxJS (`subscription.unsubscribe()`), `useSyncExternalStore` и большинство библиотек событий:

```js
function createEmitter() {
  const listeners = new Map(); // событие -> Set колбэков
  return {
    on(event, cb) {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event).add(cb);
      return () => listeners.get(event)?.delete(cb);
    },
    emit(event, payload) {
      [...(listeners.get(event) ?? [])].forEach((cb) => cb(payload)); // копия: безопасно, если колбэк отпишется
    },
  };
}
```

Копирование списка перед обходом важно: колбэк, который во время `emit` отписывает себя (или другого слушателя), иначе изменил бы коллекцию посреди цикла.

DOM — это наблюдатель повсюду: `addEventListener` / `removeEventListener`. Observable из RxJS — наблюдатель со сверхспособностями: *поток* значений с завершением, ошибками и операторами.

Классическая ловушка — **утечки памяти**. Компонент, который подписывается в `useEffect`, но забывает вернуть функцию очистки, удерживает своё замыкание (и всё дерево, на которое оно ссылается) и получает обновления после размонтирования:

```js
useEffect(() => store.subscribe(onChange), [store]); // возвращённая отписка и есть очистка
```

## Посредник

Посредник (Mediator) уменьшает хаотичные зависимости между объектами: компоненты перестают общаться напрямую и **связываются только через посредника**. Пример refactoring.guru — диалог, где флажок, текстовые поля и кнопка иначе ссылались бы друг на друга; с посредником каждый компонент лишь сообщает диалогу о событии, а диалог решает, что должно измениться.

```js
function createCheckoutForm() {
  const state = { delivery: 'courier', address: '', canSubmit: false };
  const listeners = new Set();
  const recompute = () => {
    state.canSubmit = state.delivery === 'pickup' || state.address.trim() !== '';
    listeners.forEach((l) => l(state));
  };
  return {
    notify(sender, value) {        // компоненты сообщают, посредник координирует
      if (sender === 'delivery') state.delivery = value;
      if (sender === 'address') state.address = value;
      recompute();
    },
    subscribe: (l) => (listeners.add(l), () => listeners.delete(l)),
  };
}
```

Redux-стор — посредник для UI: компоненты диспатчат действия и читают выбранное состояние, но никогда не вызывают друг друга. Родительский компонент React, в который подняли состояние, — маленький посредник для детей. Глобальная шина событий между микрофронтендами — тоже посредник.

## Наблюдатель, Pub/Sub и посредник

| | Наблюдатель | Pub/Sub | Посредник |
|---|---|---|---|
| Кто кого знает | издатель напрямую хранит подписчиков | издатели и подписчики знают только канал или брокер | коллеги знают посредника, посредник — коллег |
| Логика в середине | нет | маршрутизация по теме | правила координации |
| Пример | `element.addEventListener` | шина событий с темами, каналы `postMessage` | контроллер формы, Redux-стор, чат-комната |

Ловушки: неявный поток (кто реагирует на это событие?), предположения о порядке подписчиков и посредник, разросшийся до божественного объекта.

## Что спрашивают на собеседовании

- Реализуйте минимальный эмиттер событий с `on`, `off` и `emit`. Зачем копировать слушателей перед оповещением?
- Как забытые подписки приводят к утечкам памяти в React и как это исправляет очистка в `useEffect`?
- Чем наблюдатель отличается от публикации/подписки?
- Почему Redux-стор можно считать посредником?
