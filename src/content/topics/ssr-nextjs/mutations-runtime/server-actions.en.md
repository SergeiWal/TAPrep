## Server Functions and Server Actions

A **Server Function** is an async function marked with `'use server'` that runs on the server and can be called from the client. When it is used as a form `action` or called from a transition to mutate data, React and Next.js call it a **Server Action**.

```ts
// app/actions.ts
'use server';
import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';

export async function createPost(formData: FormData) {
  const session = await verifySession();
  const title = String(formData.get('title') ?? '').trim();
  if (!title) return { error: 'Title is required' };
  const post = await db.post.create({ data: { title, authorId: session.userId } });
  updateTag('posts');
  redirect(`/posts/${post.id}`);
}
```

The directive can be placed at the top of a file (every export becomes a Server Function) or at the top of an async function body inside a Server Component. Client Components import Server Functions from a `'use server'` file.

## How the call works

The build replaces the function in client code with a reference that has an id. Calling it sends a `POST` request to the current route with the serialized arguments; the server runs the function and returns a response in a **single round trip**: the serialized return value and, if the action revalidated data or redirected, the updated RSC payload. The UI updates without a separate fetch.

Arguments and return values must be serializable. Calls from one client are dispatched one after another, so do not use Server Actions for parallel data fetching — that is the job of Server Components.

## Forms and progressive enhancement

```tsx
export default function NewPost() {
  return (
    <form action={createPost}>
      <input name="title" />
      <button type="submit">Create</button>
    </form>
  );
}
```

A `<form action={serverFunction}>` rendered by a Server Component works **before JavaScript loads**: the browser submits a normal POST. After hydration React intercepts the submit and performs it without a page reload.

## Pending state, results and optimistic UI

| Hook | Purpose |
|---|---|
| `useActionState(action, initialState)` | Returns `[state, formAction, isPending]`; the action receives `(prevState, formData)` |
| `useFormStatus()` | `pending` of the parent `<form>`, for a submit button component |
| `useOptimistic(state, update)` | Shows the expected result immediately and rolls back if the action fails |

```tsx
'use client';
import { useActionState } from 'react';
import { signup } from './actions';

export function SignupForm() {
  const [state, formAction, isPending] = useActionState(signup, { errors: {} });
  return (
    <form action={formAction}>
      <input name="email" defaultValue={state.values?.email} />
      {state.errors.email && <p>{state.errors.email}</p>}
      <button disabled={isPending}>Sign up</button>
    </form>
  );
}
```

Return **expected** errors (validation, "email taken") as values and render them; let **unexpected** errors throw so the nearest `error.tsx` handles them.

## After the mutation

- `updateTag(tag)` or `revalidatePath(path)` — the page shows fresh data in the same response;
- `refresh()` — refresh the client router without invalidating tagged data;
- `redirect(url)` — navigate after success; it throws internally, so call it outside `try/catch`.

## Security

Every Server Function is a public HTTP endpoint. Next.js compares the `Origin` and `Host` headers to block cross-site requests, generates unguessable ids, encrypts values captured by inline functions and limits the request body (1 MB by default, `serverActions.bodySizeLimit`). None of this replaces your own checks: validate the input and verify authentication and authorization inside every action.

## Interview questions

- What is the difference between a Server Function and a Server Action?
- How does a form with a Server Action work before JavaScript loads?
- What does `useActionState` return, and what arguments does the action receive?
- How do you show fresh data after a mutation?
- Which security checks must every Server Action do itself?
