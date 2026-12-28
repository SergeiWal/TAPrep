## useRef: коробка, переживающая рендеры

`useRef(initial)` на каждом рендере возвращает один и тот же изменяемый объект `{ current: initial }`. Изменение `ref.current` не вызывает рендер, и React его не отслеживает.

```jsx
function Stopwatch() {
  const intervalRef = useRef(null);
  function start() {
    intervalRef.current = setInterval(tick, 10);
  }
  function stop() {
    clearInterval(intervalRef.current);
  }
}
```

Внутри это самый простой хук: при монтировании он кладёт `{ current }` в `hook.memoizedState`, при обновлении возвращает сохранённый объект.

| | `useState` | `useRef` |
|---|---|---|
| Изменение вызывает рендер | Да | Нет |
| Значение в текущем рендере | Снимок | Всегда последнее `current` |
| Чтение и запись во время рендера | Чтение | Избегать обоих (кроме ленивой инициализации) |
| Типичное содержимое | Данные, показанные в интерфейсе | Id таймеров, DOM-узлы, прошлые значения, экземпляры |

**Не читайте и не пишите `ref.current` во время рендера** (кроме однократной инициализации, когда там `null`). Рендер должен быть чистым, а чтение ref в рендере делает результат зависимым от того, об изменении чего React не знает.

## Refs на DOM-узлы

Объект ref, переданный host-элементу, сообщает React, что нужно записать DOM-узел в `ref.current` в подфазе layout коммита и вернуть `null`, когда узел удалён.

```jsx
const inputRef = useRef(null);
<input ref={inputRef} />;
// позже, в обработчике события или эффекте:
inputRef.current.focus();
```

## Ref-колбэки и очистка (React 19)

Вместо объекта можно передать функцию. React вызовет её с узлом после монтирования. Начиная с React 19 ref-колбэк может **вернуть функцию очистки**; React вызовет её при отвязке узла вместо вызова колбэка с `null`.

```jsx
<div
  ref={(node) => {
    const observer = new ResizeObserver(onResize);
    observer.observe(node);
    return () => observer.disconnect();
  }}
/>
```

Встроенный колбэк — новая функция на каждом рендере, поэтому React на каждом коммите отвязывает старый и привязывает новый. Для дешёвой работы это безвредно, для дорогой настройки стоит обернуть колбэк в `useCallback`.

## ref как проп

До React 19 функциональные компоненты не могли получить `ref` как проп, и их приходилось оборачивать в `forwardRef`. В React 19 `ref` — обычный проп функционального компонента:

```jsx
function MyInput({ placeholder, ref }) {
  return <input placeholder={placeholder} ref={ref} />;
}
<MyInput ref={inputRef} />;
```

`forwardRef` по-прежнему работает, но больше не нужен, и его планируют объявить устаревшим. У классовых компонентов `ref` по-прежнему указывает на экземпляр.

## useImperativeHandle: ограниченный API наружу

Иногда родителю нужно вызывать методы дочернего компонента, не получая весь DOM-узел. `useImperativeHandle(ref, createHandle, deps)` записывает в ref возвращённый вами объект:

```jsx
function VideoPlayer({ src, ref }) {
  const videoRef = useRef(null);
  useImperativeHandle(ref, () => ({
    play: () => videoRef.current.play(),
    pause: () => videoRef.current.pause(),
  }), []);
  return <video ref={videoRef} src={src} />;
}
```

Handle привязывается в подфазе layout, как и DOM-ref. Используйте императивные handle для того, что плохо выражается через props, — фокус, прокрутка, воспроизведение, измерения, — а не как замену потоку данных.

## Что спрашивают на собеседовании

- Чем `useRef` отличается от `useState`?
- Почему не стоит читать `ref.current` во время рендера?
- Когда React записывает DOM-ref и когда сбрасывает его?
- Что изменилось для refs в React 19 (ref как проп, очистка колбэка)?
- Когда уместен `useImperativeHandle`?
