## Generic interfaces and aliases

Type parameters are not limited to functions. A generic interface describes a whole family of types:

```ts
interface Box<T> {
  value: T;
  map<U>(fn: (value: T) => U): Box<U>;
}

type Result<T, E = Error> =
  | { ok: true; value: T }
  | { ok: false; error: E };
```

`Array<T>`, `Promise<T>`, `Map<K, V>` and `Set<T>` are standard generic interfaces. `string[]` is shorthand for `Array<string>`.

## Generic classes

A class declares its type parameter after its name, and it is available in every instance member:

```ts
class Stack<T> {
  private items: T[] = [];

  push(item: T): void {
    this.items.push(item);
  }

  pop(): T | undefined {
    return this.items.pop();
  }

  get size(): number {
    return this.items.length;
  }
}

const numbers = new Stack<number>();
numbers.push(1);
numbers.push('2'); // Error
```

The type argument is inferred from the constructor when it takes a `T`: `new Box(42)` gives `Box<number>`. When there is nothing to infer from, you get `unknown`, so empty containers get an explicit argument.

**Static members cannot see the class type parameter.** `static defaultValue: T` is an error: a static field exists once per class, while every instance has its own `T`.

## An event map

A common technique is to describe the set of events as an object "name → payload type" and build the API from that map:

```ts
type Events = {
  login: { userId: string };
  logout: undefined;
  error: Error;
};

class Emitter<TEvents extends Record<string, unknown>> {
  private handlers: { [K in keyof TEvents]?: Array<(payload: TEvents[K]) => void> } = {};

  on<K extends keyof TEvents>(event: K, handler: (payload: TEvents[K]) => void): () => void {
    (this.handlers[event] ??= []).push(handler);
    return () => this.off(event, handler);
  }

  off<K extends keyof TEvents>(event: K, handler: (payload: TEvents[K]) => void): void {
    this.handlers[event] = this.handlers[event]?.filter((h) => h !== handler);
  }

  emit<K extends keyof TEvents>(event: K, payload: TEvents[K]): void {
    this.handlers[event]?.forEach((h) => h(payload));
  }
}

const bus = new Emitter<Events>();
bus.on('login', ({ userId }) => console.log(userId)); // payload is inferred
bus.emit('login', { userId: 'u1' });
bus.emit('login', { id: 'u1' });   // Error
bus.emit('unknown', null);         // Error
```

The key part is the method parameter `K extends keyof TEvents`: it links the event name to the payload type in every call. If `on` took `event: keyof TEvents`, the handler type would become a union of all payload types.

## Constraints on class parameters

Class parameters take the same constraints and defaults as functions: `class Repository<T extends { id: string }>` guarantees that every entity has an `id`, and a `findById(id: string): T | undefined` method can rely on it.

## Interface, class or factory function

| Approach | When it fits |
|---|---|
| Generic interface | describing a contract implemented by different objects |
| Generic class | state plus methods, `instanceof`, inheritance |
| Factory `createX<T>()` with a closure | privacy without `#`, no `this` issues |

## Interview questions

- Why can't a static class member use the class type parameter?
- How is the type argument of `new Stack()` inferred, and what happens when there is nothing to infer from?
- How do you type an event emitter so that the payload type depends on the event name?
- Why does the `on` method need its own `K` parameter when the class already has `TEvents`?
