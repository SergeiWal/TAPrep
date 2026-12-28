## Проблема

Код, который вызывает `new ConcreteThing()`, привязан к этому конкретному классу. Когда набор типов растёт («нужны ещё SMS-уведомления», «и тёмная тема»), меняться приходится каждому месту, где создаются объекты. Оба фабричных паттерна переносят решение о том, **какой конкретный тип создать**, в одно место.

## Фабричный метод: классическая форма в ООП

Refactoring.guru описывает фабричный метод (Factory Method) так: суперкласс задаёт интерфейс создания объектов, а подклассы решают, какой класс инстанцировать. Участники: **Продукт** (интерфейс), **Конкретные продукты**, **Создатель** с абстрактным `createProduct()` и бизнес-логикой, использующей продукт, и **Конкретные создатели**, переопределяющие фабричный метод.

```ts
interface Notification { send(text: string): string; }
class Toast implements Notification { send(t: string) { return `toast: ${t}`; } }
class Banner implements Notification { send(t: string) { return `banner: ${t}`; } }

abstract class Notifier {
  protected abstract create(): Notification;   // фабричный метод
  notify(text: string) { return this.create().send(text); }  // логика, которая его использует
}
class ToastNotifier extends Notifier { create() { return new Toast(); } }
```

Главное здесь — **логика создателя** (`notify`) работает с любым продуктом, а подклассы меняют только шаг создания. Поэтому фабричный метод — частный случай шаблонного метода.

## Фабричный метод в JavaScript

Классы и подклассы не нужны. Фабрика — любая функция, возвращающая объект, а вариативность выражается параметром или словарём:

```js
const notificationFactories = {
  toast: (text) => ({ kind: 'toast', text, timeout: 3000 }),
  banner: (text) => ({ kind: 'banner', text, dismissible: true }),
};

function createNotification(type, text) {
  const factory = notificationFactories[type];
  if (!factory) throw new Error(`Unknown notification type: ${type}`);
  return factory(text);
}
```

Фабрики, которыми вы уже пользуетесь во фронтенде: `document.createElement(tag)`, `React.createElement(type, props)`, `createSlice`, `createStore`, `createBrowserRouter`. Фабричные функции к тому же дают приватность через замыкания, избавляют от проблем с привязкой `this` и не требуют `new`.

## Абстрактная фабрика

Абстрактная фабрика (Abstract Factory) создаёт **семейства связанных объектов**, не указывая их конкретных классов. Смысл — согласованность: продукты одного семейства рассчитаны на совместную работу.

```ts
interface UiKit { button(label: string): Button; input(placeholder: string): Input; }
class LightKit implements UiKit { /* светлые Button и Input */ }
class DarkKit implements UiKit { /* тёмные Button и Input */ }

function renderLogin(kit: UiKit) {
  return [kit.input('Email'), kit.button('Войти')];  // темы никогда не смешиваются
}
```

В JavaScript абстрактная фабрика — это просто **объект из фабричных функций**, выбранный один раз и переданный вниз, часто через контекст React или DI:

```js
const kits = {
  light: { button: (label) => ({ type: 'button', label, bg: '#fff' }), input: (p) => ({ type: 'input', p, bg: '#fff' }) },
  dark:  { button: (label) => ({ type: 'button', label, bg: '#111' }), input: (p) => ({ type: 'input', p, bg: '#111' }) },
};
const kit = kits[theme];          // одно решение
renderLogin(kit);                 // согласованное семейство везде
```

Реальные примеры: платформенные адаптеры (компоненты для веба и для React Native), семейства API-клиентов (REST и мок для тестов), дизайн-системы, поставляющие набор примитивов в одной теме.

## Сравнение

| | Фабричный метод | Абстрактная фабрика |
|---|---|---|
| Создаёт | один продукт | семейство связанных продуктов |
| Классическое ООП | подкласс переопределяет `create()` | объект, реализующий несколько `createX()` |
| Идиома JS | функция или словарь `тип → фабрика` | объект фабрик, выбранный один раз |
| Пример во фронтенде | `createNotification('toast')` | `kits[theme].button()` |
| Риск | огромный словарь без владельца | новый вид продукта меняет все семейства |

Главная ловушка абстрактной фабрики: чтобы добавить новый *вид продукта* (`checkbox`), нужно поменять каждое семейство. А новое *семейство* добавляется дёшево. Выбирайте её, когда семейства меняются чаще, чем виды продуктов.

## Что спрашивают на собеседовании

- Что фабричный метод позволяет решать подклассам и как он связан с шаблонным методом?
- Как выразить фабричный метод в JavaScript без классов?
- Какую проблему решает абстрактная фабрика, которую не решает одна фабрика?
- Почему в абстрактной фабрике дорого добавить новый вид продукта?
