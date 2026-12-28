## Two ways to refresh cached data

Cached data must eventually change. Next.js offers two kinds of revalidation:

| Kind | Trigger | Tools |
|---|---|---|
| Time-based | An interval passes | `cacheLife` (`revalidate`, `expire`), `fetch(url, { next: { revalidate } })`, segment `revalidate` |
| On-demand | Your code after a mutation or a webhook | `revalidateTag`, `updateTag`, `revalidatePath`, `refresh` |

## Stale-while-revalidate

Time-based revalidation and `revalidateTag` follow the same rule: a request that finds stale data **gets the stale data immediately** and triggers regeneration in the background. Fresh data is served to later requests. A request blocks only when there is no entry at all, or when it is past `expire`.

A timeline with `revalidate: 60`:

| Time | Event | Response |
|---|---|---|
| 0 s | First request, nothing cached | Generated, stored (MISS) |
| 30 s | Request | Cached (HIT) |
| 90 s | Request | Old value immediately (STALE), regeneration starts |
| 91 s | Regeneration finishes | Cache updated |
| 95 s | Request | New value (HIT) |

If regeneration throws, the last successful value keeps being served and the next request tries again.

## Tags

Tag cached data, then invalidate every entry with that tag at once, across all pages:

```ts
// Cache Components
async function getPost(slug: string) {
  'use cache';
  cacheLife('days');
  cacheTag('posts', `post-${slug}`);
  return db.post.findUnique({ where: { slug } });
}

// Previous model
fetch(url, { next: { tags: ['posts'] } });
```

## `revalidateTag`, `updateTag`, `revalidatePath`, `refresh`

In Next.js 16 the signatures and roles are:

| Function | Where | Effect |
|---|---|---|
| `revalidateTag(tag, profile)` | Server Functions, Route Handlers | Marks tagged entries stale; with `'max'` readers get stale content while it refreshes |
| `revalidateTag(tag, { expire: 0 })` | Same | Expires immediately: the next request blocks (for webhooks) |
| `updateTag(tag)` | Server Actions only | Expires and refreshes within the same request: the user sees their own write |
| `revalidatePath(path, type?)` | Server Functions, Route Handlers | Invalidates a page or layout path |
| `refresh()` | Server Actions only | Refreshes the client router without touching tagged data |

The single-argument `revalidateTag(tag)` is deprecated in Next.js 16. Choose the profile deliberately: `'max'` for a blog or catalogue where a short delay is fine, `updateTag` for a form where the user must see the change.

```ts
'use server';
import { updateTag } from 'next/cache';

export async function updateProfile(formData: FormData) {
  await db.user.update({ /* … */ });
  updateTag(`user-${userId}`); // read-your-own-writes
}
```

A webhook from a CMS cannot use `updateTag` (it is not a Server Action), so it calls a Route Handler:

```ts
export async function POST(request: Request) {
  const { tag, secret } = await request.json();
  if (secret !== process.env.REVALIDATE_SECRET) return new Response('Forbidden', { status: 403 });
  revalidateTag(tag, { expire: 0 });
  return Response.json({ revalidated: true });
}
```

## Things that surprise people

- **Revalidation is lazy.** `revalidateTag` marks data; regeneration happens when a page using the tag is next requested, not at the moment of the call.
- **Several instances.** Each self-hosted instance has its own in-memory cache. Tag invalidation must reach all of them: use a shared cache handler and the distributed tag coordination of your setup.
- **The client cache.** Server-side invalidation from a Route Handler does not refresh tabs that are already open. In a Server Action, `updateTag`, `revalidatePath` or a profile resolving to `expire: 0` also clears the client cache.
- **Development.** In `next dev` pages are rendered on every request, so time-based revalidation cannot be observed there.

## Interview questions

- Describe stale-while-revalidate with a timeline.
- What is the difference between `revalidateTag(tag, 'max')` and `updateTag(tag)`?
- Why can a webhook not call `updateTag`, and what does it call instead?
- When does regeneration actually happen after `revalidateTag`?
- What happens to an ISR page when regeneration fails?
