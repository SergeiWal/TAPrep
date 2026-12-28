## The principle

The Interface Segregation Principle (ISP): **clients should not be forced to depend on methods they do not use**. When a module depends on a large interface, it is coupled to every part of it: a change to a method it never calls can still force it to recompile, retest or re-render. Robert Martin derived the principle from a Xerox printer system where one huge `Job` class made every small change ripple through the whole codebase.

In TypeScript and React, "interface" means any contract: a TS `interface`, the props of a component, the shape of an object passed to a function, the API of a service.

## A frontend violation: passing the whole object

```tsx
interface User {
  id: string;
  name: string;
  avatarUrl: string;
  email: string;
  permissions: string[];
  billing: BillingInfo;
  preferences: Preferences;
}

function Avatar({ user }: { user: User }) {
  return <img src={user.avatarUrl} alt={user.name} />;
}
```

`Avatar` needs two strings but depends on the full `User`:

- you cannot render it in Storybook or a test without building a fake `User` with billing and preferences;
- you cannot reuse it for a comment author whose shape is `{ authorName, authorPic }`;
- with `React.memo`, it re-renders whenever any field of the user object changes identity.

## The fix: ask only for what you use

```tsx
type AvatarProps = { src: string; alt: string };

function Avatar({ src, alt }: AvatarProps) {
  return <img src={src} alt={alt} />;
}

// or derive the narrow type from the domain one
type AvatarUser = Pick<User, 'name' | 'avatarUrl'>;
```

The same applies to services. A component that only reads the cart should not receive the whole `CartService` with `checkout`, `applyCoupon` and `clear`:

```ts
interface CartReader { items(): CartItem[]; total(): number; }
interface CartWriter { add(item: CartItem): void; remove(id: string): void; }
interface CartCheckout { checkout(): Promise<Order>; }

// one implementation may satisfy all three
class CartService implements CartReader, CartWriter, CartCheckout { /* ... */ }
```

Each client depends on a **role interface** — the narrow view it needs — while the implementation can stay together.

## Fat vs role interfaces

| | Fat interface | Role interfaces |
|---|---|---|
| Test setup | big fakes | tiny fakes |
| Reuse | tied to one data shape | any object with the right fields |
| Change impact | any change touches all clients | only clients of the changed role |
| Risk | — | too many tiny types if overdone |

ISP is the client-side view of SRP: SRP splits the implementation by reason to change, ISP splits the contract by who uses it. It also enables DIP, because a narrow abstraction is easy for the high-level code to own. In GRASP terms it lowers coupling.

## Interview questions

- What problem does ISP solve and where did it come from?
- Why is passing a whole `user` object as a prop often an ISP violation?
- How does `Pick` or a role interface help in TypeScript?
- How are ISP and SRP related, and how do they differ?
