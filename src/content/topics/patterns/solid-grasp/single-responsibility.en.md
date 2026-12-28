## The principle

The Single Responsibility Principle (SRP) is the "S" in SOLID. Robert C. Martin's final wording is: **a module should be responsible to one, and only one, actor**. An actor is a group of people who request changes: designers, the marketing team, the backend contract owners. The older wording, "a class should have only one reason to change", says the same: if two different people can ask you to change the same file for unrelated reasons, the file has two responsibilities.

SRP is not "a function should do one thing". A function that does one thing is about cohesion at a tiny scale. SRP is about **who causes the change** and therefore about which code changes together.

## A frontend violation

```jsx
function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  useEffect(() => {
    fetch(`/api/users/${userId}`)
      .then((r) => r.json())
      .then((dto) => setUser(dto));
  }, [userId]);

  if (!user) return <Spinner />;
  const fullName = `${user.first_name} ${user.last_name}`.trim();
  const joined = new Date(user.created_at).toLocaleDateString('en-GB');
  const canEdit = user.role === 'admin' || user.id === currentUserId;

  return (
    <section>
      <h2>{fullName}</h2>
      <p>Member since {joined}</p>
      {canEdit && <button>Edit</button>}
    </section>
  );
}
```

This component answers to at least four actors: the backend team (URL and DTO shape), the product owner (who may edit), the localisation team (date format) and the designers (markup). A change to the permission rules forces you to touch a file full of markup, and a markup change risks breaking the fetch.

## Splitting by reason to change

```js
// api/users.js — owned by the backend contract
export const fetchUser = (id) => fetch(`/api/users/${id}`).then((r) => r.json());

// model/user.js — domain rules, pure and testable
export const toUser = (dto) => ({
  id: dto.id,
  fullName: `${dto.first_name} ${dto.last_name}`.trim(),
  joinedAt: new Date(dto.created_at),
  role: dto.role,
});
export const canEditUser = (user, viewerId) => user.role === 'admin' || user.id === viewerId;

// hooks/useUser.js — data loading and state
export function useUser(id) { /* fetchUser + toUser + loading state */ }

// ui/UserProfileView.jsx — markup only
export function UserProfileView({ user, canEdit, formatDate }) { /* JSX */ }
```

Now each file has one owner. Permission rules are pure functions you can unit-test without rendering anything; the view can live in Storybook with fake data.

## How far to go

| Signal | Probably fine | Probably a violation |
|---|---|---|
| File size | Long but about one concern | Short but mixes fetch, rules and markup |
| Change history | Commits come from one kind of request | Unrelated features keep touching it |
| Tests | One kind of setup | Every test mocks network, store and dates |
| Naming | One clear noun | `Manager`, `Utils`, `Helper`, `And` in the name |

Over-applying SRP produces dozens of one-line files and indirection with no benefit. Split when two actors actually pull the code in different directions, not in advance. SRP at the module level is closely related to **high cohesion** from GRASP and to the "separation of concerns" idea.

## Interview questions

- Give Robert Martin's definition of SRP and explain what an "actor" is.
- Why is "a function should do one thing" not the same as SRP?
- How would you split a React component that fetches, transforms and renders data?
- What are the costs of applying SRP too aggressively?
