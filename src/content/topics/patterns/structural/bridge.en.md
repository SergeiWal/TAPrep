## The problem: two dimensions in one hierarchy

Bridge splits a large class, or a set of closely related classes, into two separate hierarchies — **abstraction** and **implementation** — which can vary independently. Refactoring.guru's example: shapes (`Circle`, `Square`) and colours (`Red`, `Blue`). With inheritance you get `RedCircle`, `BlueCircle`, `RedSquare`, `BlueSquare` — the number of classes is the *product* of the dimensions. Bridge makes it the *sum*.

## Classic OOP shape

Participants: the **Abstraction** holds a reference to an **Implementation** interface and delegates low-level work to it; **Refined Abstractions** extend the abstraction; **Concrete Implementations** implement platform-specific code.

```ts
interface Channel {                 // implementation side
  deliver(title: string, body: string): string;
}
class ToastChannel implements Channel { deliver(t: string, b: string) { return `toast[${t}]: ${b}`; } }
class EmailChannel implements Channel { deliver(t: string, b: string) { return `email to user: ${t} - ${b}`; } }

class Notification {                // abstraction side
  constructor(protected channel: Channel) {}
  send(message: string) { return this.channel.deliver('Info', message); }
}
class UrgentNotification extends Notification {   // refined abstraction
  send(message: string) { return this.channel.deliver('URGENT', message.toUpperCase()); }
}

new UrgentNotification(new EmailChannel()).send('server down');
```

Adding an SMS channel touches only the implementation side; adding a "digest" notification touches only the abstraction side. Neither multiplies the other.

## Bridge in JavaScript

The implementation is just **an object of functions passed in** — a dependency:

```js
const toast = { deliver: (title, body) => `toast[${title}]: ${body}` };
const email = { deliver: (title, body) => `email: ${title} - ${body}` };

const createNotifier = (channel) => ({
  info: (msg) => channel.deliver('Info', msg),
  urgent: (msg) => channel.deliver('URGENT', msg.toUpperCase()),
});

createNotifier(email).urgent('server down');
```

If this looks like plain dependency injection or Strategy, that is because the shapes are almost identical. The difference is intent: Bridge is a **structural decision made up front** to keep two dimensions independent; Strategy swaps an algorithm, often at runtime.

## On the frontend

| Abstraction | Implementation |
|---|---|
| Chart component API (`<LineChart data>`) | renderer: SVG, Canvas, WebGL |
| UI component (`Button`) | platform: DOM (react-dom), native (React Native) — React itself is a bridge between components and renderers |
| Storage service (`draftsStore`) | backend: `localStorage`, IndexedDB, memory |
| Data grid | data source: client-side array, server-side paging |
| Analytics API (`track(event)`) | vendor: GA, Amplitude, console in dev |

React's architecture is the clearest real-world bridge: the same component model works with `react-dom`, `react-native`, `react-three-fiber` and `ink` because the reconciler talks to a host-config interface.

## Bridge vs Adapter vs Strategy

| | Bridge | Adapter | Strategy |
|---|---|---|---|
| When | designed up front | applied later to fit existing code | when an algorithm varies |
| Purpose | two hierarchies vary independently | make incompatible interfaces work together | swap behaviour |
| Shape | abstraction holds an implementation | wrapper translates calls | context holds a strategy |

The pitfall is applying Bridge where only one dimension really varies: you get an extra layer of indirection for a variation that never happens.

## Interview questions

- What problem does Bridge solve, and why is it described as "product vs sum" of classes?
- What are the abstraction and the implementation in Bridge?
- How is React's renderer architecture an example of Bridge?
- How does Bridge differ from Adapter and Strategy?
