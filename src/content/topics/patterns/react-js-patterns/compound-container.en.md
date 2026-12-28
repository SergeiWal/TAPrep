## Compound components

Compound components are a set of components that **work together and share implicit state**, while the user composes them freely in markup. The HTML `<select>` and `<option>` are the native analogy: `<option>` means nothing alone, and `<select>` manages the selection for all of them.

```jsx
<Tabs defaultValue="profile">
  <Tabs.List>
    <Tabs.Tab value="profile">Profile</Tabs.Tab>
    <Tabs.Tab value="billing">Billing</Tabs.Tab>
  </Tabs.List>
  <Tabs.Panel value="profile"><ProfileForm /></Tabs.Panel>
  <Tabs.Panel value="billing"><BillingForm /></Tabs.Panel>
</Tabs>
```

Compare with a configuration-object API: `<Tabs items={[{ label, content }]} />`. It is simple until someone needs an icon in one tab, a badge in another, or a panel rendered elsewhere — then the props multiply (`renderTabLabel`, `tabClassName`, …). Compound components give **flexible markup** with a small API.

## Implementation with context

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

The older technique — `React.Children.map` plus `cloneElement` to inject props into direct children — breaks as soon as a child is wrapped in a `<div>` or another component, and the React docs list `cloneElement` as uncommon and fragile. Context works at any depth.

Headless UI libraries (Radix UI, Headless UI, Reach UI, Ark UI) are built on this pattern: `<Dialog.Root>`, `<Dialog.Trigger>`, `<Dialog.Content>` handle state, focus management and ARIA, while you own the markup and styles.

## Container and presentational components

Dan Abramov's 2015 article "Presentational and Container Components" proposed splitting components by role:

| | Presentational ("dumb") | Container ("smart") |
|---|---|---|
| Concern | how things look | how things work |
| Data | receives via props | fetches, subscribes to stores |
| State | UI state at most | app state, side effects |
| Knows about Redux/API | no | yes |
| Reuse / Storybook | easy | specific to a screen |

```jsx
// presentational: pure function of props
function UserList({ users, onSelect }) {
  return <ul>{users.map((u) => <li key={u.id} onClick={() => onSelect(u.id)}>{u.name}</li>)}</ul>;
}
// container: data and behaviour
function UserListContainer() {
  const users = useSelector(selectUsers);
  const dispatch = useDispatch();
  return <UserList users={users} onSelect={(id) => dispatch(userSelected(id))} />;
}
```

In the Redux `connect` era the split was almost mandatory. In 2019 Abramov added a note: he no longer suggests splitting components this way because **hooks let you extract the logic without an artificial component layer**. A custom hook (`useUsers()`) now plays the container's role.

What survives is the useful core: keep a clean set of presentational components (a design system, Storybook stories, easy tests), and keep data fetching and store access near the edges (pages, feature roots, hooks) instead of scattering it through leaf components. This is MVP's passive view in React form.

## Interview questions

- What are compound components, and what advantage do they have over a configuration-prop API?
- Why is context preferred over `Children.map` + `cloneElement` for sharing state?
- What is the container/presentational split, and why did Abramov later say it is no longer necessary?
- What part of the container/presentational idea is still worth keeping?
