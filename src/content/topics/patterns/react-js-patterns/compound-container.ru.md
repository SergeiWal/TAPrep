## Составные компоненты

Составные компоненты (compound components) — набор компонентов, которые **работают вместе и делят неявное состояние**, а пользователь свободно комбинирует их в разметке. Нативная аналогия — `<select>` и `<option>` в HTML: `<option>` сам по себе ничего не значит, а `<select>` управляет выбором для всех.

```jsx
<Tabs defaultValue="profile">
  <Tabs.List>
    <Tabs.Tab value="profile">Профиль</Tabs.Tab>
    <Tabs.Tab value="billing">Оплата</Tabs.Tab>
  </Tabs.List>
  <Tabs.Panel value="profile"><ProfileForm /></Tabs.Panel>
  <Tabs.Panel value="billing"><BillingForm /></Tabs.Panel>
</Tabs>
```

Сравните с API на объекте конфигурации: `<Tabs items={[{ label, content }]} />`. Он прост, пока кому-то не понадобится иконка в одной вкладке, бейдж в другой или панель, отрисованная в другом месте, — и пропсы множатся (`renderTabLabel`, `tabClassName`, …). Составные компоненты дают **гибкую разметку** при маленьком API.

## Реализация через контекст

```jsx
const TabsContext = createContext(null);
const useTabs = () => {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error('Tabs.* must be used inside <Tabs>');
  return ctx;
};

function Tabs({ defaultValue, children }) {
  const [value, setValue] = useState(defaultValue);
  return <TabsContext.Provider value={{ value, setValue }}>{children}</TabsContext.Provider>;
}
Tabs.List = ({ children }) => <div role="tablist">{children}</div>;
Tabs.Tab = ({ value, children }) => {
  const tabs = useTabs();
  return (
    <button role="tab" aria-selected={tabs.value === value} onClick={() => tabs.setValue(value)}>
      {children}
    </button>
  );
};
Tabs.Panel = ({ value, children }) => (useTabs().value === value ? <div role="tabpanel">{children}</div> : null);
```

Старый приём — `React.Children.map` и `cloneElement`, чтобы внедрить пропсы в прямых детей, — ломается, как только ребёнка оборачивают в `<div>` или другой компонент; документация React относит `cloneElement` к редким и хрупким API. Контекст работает на любой глубине.

Headless-библиотеки UI (Radix UI, Headless UI, Reach UI, Ark UI) построены на этом паттерне: `<Dialog.Root>`, `<Dialog.Trigger>`, `<Dialog.Content>` берут на себя состояние, управление фокусом и ARIA, а разметка и стили остаются за вами.

## Контейнерные и презентационные компоненты

Статья Дэна Абрамова 2015 года «Presentational and Container Components» предложила делить компоненты по роли:

| | Презентационные («глупые») | Контейнерные («умные») |
|---|---|---|
| Забота | как всё выглядит | как всё работает |
| Данные | получают через пропсы | загружают, подписываются на сторы |
| Состояние | разве что состояние UI | состояние приложения, побочные эффекты |
| Знают о Redux и API | нет | да |
| Переиспользование, Storybook | легко | привязаны к экрану |

```jsx
// презентационный: чистая функция от пропсов
function UserList({ users, onSelect }) {
  return <ul>{users.map((u) => <li key={u.id} onClick={() => onSelect(u.id)}>{u.name}</li>)}</ul>;
}
// контейнер: данные и поведение
function UserListContainer() {
  const users = useSelector(selectUsers);
  const dispatch = useDispatch();
  return <UserList users={users} onSelect={(id) => dispatch(userSelected(id))} />;
}
```

В эпоху `connect` из Redux такое разделение было почти обязательным. В 2019 году Абрамов дописал примечание: он больше не советует делить компоненты так, потому что **хуки позволяют вынести логику без искусственного слоя компонентов**. Роль контейнера теперь играет кастомный хук (`useUsers()`).

Полезное ядро идеи осталось: держать чистый набор презентационных компонентов (дизайн-система, истории Storybook, простые тесты), а загрузку данных и доступ к стору — ближе к краям (страницы, корни фич, хуки), а не разбрасывать по листовым компонентам. Это пассивное представление из MVP в форме React.

## Что спрашивают на собеседовании

- Что такое составные компоненты и чем они лучше API с пропами-конфигурацией?
- Почему для общего состояния контекст предпочтительнее `Children.map` и `cloneElement`?
- Что такое разделение на контейнерные и презентационные компоненты и почему Абрамов позже назвал его необязательным?
- Какую часть этой идеи всё ещё стоит сохранять?
