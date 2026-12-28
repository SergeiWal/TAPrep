## The pattern

Chain of Responsibility passes a request **along a chain of handlers**. Each handler decides either to process the request or to pass it to the next handler — and in many variants it may do some work *and* pass it on. The sender does not know which handler will finally deal with it.

## Classic OOP shape

Participants: the **Handler** interface with `setNext(handler)` and `handle(request)`; a **Base Handler** holding the next link; **Concrete Handlers**; the **Client** that assembles the chain.

```ts
abstract class Handler {
  private next: Handler | null = null;
  setNext(h: Handler) { this.next = h; return h; }
  handle(req: Request): string | null { return this.next ? this.next.handle(req) : null; }
}

class AuthCheck extends Handler {
  handle(req: Request) { return req.user ? super.handle(req) : 'Unauthorized'; }
}
class RateLimit extends Handler {
  handle(req: Request) { return req.count > 100 ? 'Too many requests' : super.handle(req); }
}

const chain = new AuthCheck();
chain.setNext(new RateLimit());
chain.handle({ user: 'ann', count: 5 }); // null — passed through every check
```

## Chain in JavaScript: an array of functions with `next`

The idiomatic form is a list of functions, each receiving the request and a `next` callback:

```js
function createChain(...handlers) {
  return function run(input) {
    const step = (i) => (i < handlers.length ? handlers[i](input, () => step(i + 1)) : null);
    return step(0);
  };
}

const required = (form, next) => (form.email ? next() : 'Email is required');
const format   = (form, next) => (/^\S+@\S+$/.test(form.email) ? next() : 'Email is invalid');
const banned   = (form, next) => (form.email.endsWith('@spam.io') ? 'Domain is blocked' : next());

const validate = createChain(required, format, banned);
validate({ email: '' });            // 'Email is required'
validate({ email: 'a@spam.io' });   // 'Domain is blocked'
validate({ email: 'a@b.c' });       // null — every handler passed it on
```

A handler can **stop** the chain (return without calling `next`), **continue** (call `next`) or **wrap** it (do something before and after `next()`). The last option is the "onion" model of Koa.

## Where you meet it on the frontend

| Mechanism | Handlers | Stopping |
|---|---|---|
| DOM event propagation | listeners on each ancestor during bubbling | `event.stopPropagation()` |
| Express / Koa middleware | `(req, res, next)` / `async (ctx, next)` | not calling `next` |
| Redux middleware | `store => next => action => …` | not calling `next(action)` |
| axios / fetch interceptors | request and response transformers | throwing / rejecting |
| Validation pipelines | rule functions | first failing rule returns an error |
| Error boundaries in React | nearest boundary up the tree handles the error | the boundary catches it |

DOM bubbling is a chain built from the tree: a click on a button is offered to the button, then its parent, then up to `document`. Event delegation relies on this — one listener on a list handles clicks of all its items.

## Design points

- **Order is behaviour.** Authentication must run before authorisation; a logger first sees everything, a logger last sees only what survived.
- **No guarantee of handling.** If nobody handles the request it falls off the end; decide what the default is (`null`, a 404, an error).
- **Debugging.** Long chains hide where a request was stopped; logging middleware and named handlers help.
- **Chain vs Decorator.** Structurally similar (each wraps the next), but a decorator always delegates and adds behaviour, while a chain handler may decide not to pass the request on.

## Interview questions

- What three things can a handler do with a request in Chain of Responsibility?
- How is DOM event bubbling an example of the pattern, and how do you stop it?
- Implement a validation chain where the first failing rule returns its message.
- How does Chain of Responsibility differ from Decorator?
