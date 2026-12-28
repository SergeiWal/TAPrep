## Actions: асинхронные transitions со встроенным состоянием

В React 19 (стабильная версия с декабря 2024 года) функцию, которая выполняет изменение данных внутри transition, называют **Action**. Поскольку transitions теперь принимают асинхронные функции, React может отслеживать весь запрос:

- состояние ожидания начинается с запуском action и заканчивается с его завершением;
- ошибки, брошенные action, доходят до ближайшего error boundary;
- оптимистичные обновления (`useOptimistic`) показываются во время action и автоматически откатываются;
- формы отправляют actions нативно.

До React 19 тот же сценарий требовал ручных `isPending`, `error` и борьбы с гонками:

```jsx
// раньше
const [isPending, setIsPending] = useState(false);
async function handleSubmit() {
  setIsPending(true);
  const error = await updateName(name);
  setIsPending(false);
  if (error) setError(error);
}

// React 19
const [isPending, startTransition] = useTransition();
function handleSubmit() {
  startTransition(async () => {
    const error = await updateName(name);
    if (error) setError(error);
  });
}
```

## Формы принимают функции

`<form action={fn}>`, `<button formAction={fn}>` и `<input type="submit" formAction={fn}>` принимают функцию. При отправке React вызывает её в transition с `FormData` формы. После успешного action React **автоматически сбрасывает неконтролируемые поля**; `requestFormReset(form)` из `react-dom` сбрасывает форму вручную.

```jsx
function AddToCart({ productId }) {
  async function addToCart(formData) {
    await api.add(productId, Number(formData.get('qty')));
  }
  return (
    <form action={addToCart}>
      <input name="qty" defaultValue="1" />
      <button type="submit">Добавить</button>
    </form>
  );
}
```

## useActionState

`useActionState` оборачивает action и хранит его последний результат как состояние:

```jsx
const [state, formAction, isPending] = useActionState(action, initialState, permalink?);
```

- `action(previousState, payload)` получает прошлое состояние (сначала `initialState`) и полезную нагрузку (`FormData`, если используется как action формы) и возвращает следующее состояние, возможно асинхронно;
- `formAction` передают в `<form action>` или вызывают внутри transition;
- `isPending` равен `true`, пока выполняется любой вызов из очереди.

```jsx
function ChangeName() {
  const [error, submitAction, isPending] = useActionState(async (prev, formData) => {
    const error = await updateName(formData.get('name'));
    if (error) return error;
    redirect('/profile');
    return null;
  }, null);

  return (
    <form action={submitAction}>
      <input name="name" />
      <button disabled={isPending}>Сохранить</button>
      {error && <p>{error}</p>}
    </form>
  );
}
```

Вызовы **ставятся в очередь и выполняются друг за другом**: каждый получает состояние, вычисленное предыдущим. Это исключает гонку, когда медленный первый ответ перезаписывает быстрый второй, ценой отказа от параллельности. Необязательный `permalink` используется с Server Components для прогрессивного улучшения: если форму отправили до загрузки JavaScript, браузер перейдёт по этому URL.

## useFormStatus

`useFormStatus()` из `react-dom` читает статус **родительской** `<form>`, как если бы форма была провайдером контекста, поэтому кнопки дизайн-системы могут показывать спиннер без props:

```jsx
function SubmitButton() {
  const { pending, data, method, action } = useFormStatus();
  return <button disabled={pending}>{pending ? 'Сохранение…' : 'Сохранить'}</button>;
}
```

В компоненте, который сам рендерит `<form>`, хук ничего полезного не вернёт — статус видят только потомки.

| Инструмент | Что даёт | Область |
|---|---|---|
| `useTransition` с async-функцией | `isPending` | Любое обновление |
| `useActionState` | Состояние-результат, очередь вызовов, `isPending` | Один action |
| `useFormStatus` | `pending`, `data`, `method`, `action` | Ближайшая родительская форма |

## Что спрашивают на собеседовании

- Что такое Action в React 19 и что React берёт на себя?
- Какие аргументы получает action, переданный в `useActionState`?
- Как `useActionState` обрабатывает несколько отправок подряд?
- Почему `useFormStatus` нужно вызывать в дочернем компоненте формы?
- Что происходит с неконтролируемыми полями после успешного action формы?
