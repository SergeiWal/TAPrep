## Three access disciplines

Stacks, queues and deques are defined by **which end** you add to and remove from, not by how they are stored.

| Structure | Add | Remove | Order | Typical use |
|---|---|---|---|---|
| Stack | top | top | LIFO, last in first out | call stack, undo, bracket matching, DFS |
| Queue | back | front | FIFO, first in first out | BFS, task queues, buffering, rate limiting |
| Deque | both ends | both ends | either | sliding-window maximum, work stealing, palindromes |

All core operations should be `O(1)`. Whether they are depends on the implementation.

## Stack

A JS array is a perfect stack: `push` and `pop` work on the end and are amortised `O(1)`.

```js
function isBalanced(text) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const char of text) {
    if (char === '(' || char === '[' || char === '{') stack.push(char);
    else if (char in pairs && stack.pop() !== pairs[char]) return false;
  }
  return stack.length === 0;
}
```

Stacks appear wherever work must be finished in reverse order of starting it. The runtime **call stack** is one: each call pushes a frame, each return pops it. That is why any recursion can be rewritten with an explicit stack, and why deep recursion ends with `RangeError: Maximum call stack size exceeded`. A **monotonic stack** (kept increasing or decreasing) solves "next greater element" problems in `O(n)`.

## Queue and the `shift` trap

The obvious JS queue is `push` + `shift`. It is correct but `shift` renumbers every remaining index, so it is `O(n)` and a BFS over a big graph turns quadratic. Three standard fixes:

1. **Head index**: keep an array and an integer `head`; dequeue reads `items[head++]` and occasionally compacts the array.
2. **Two stacks**: push to `inbox`; to dequeue, pop from `outbox`, refilling it by moving everything from `inbox` when it is empty.
3. **Ring buffer**: a fixed array with `head` and `tail` indexes that wrap modulo capacity.

```js
class Queue {
  #inbox = [];
  #outbox = [];
  enqueue(value) { this.#inbox.push(value); }
  dequeue() {
    if (this.#outbox.length === 0) {
      while (this.#inbox.length) this.#outbox.push(this.#inbox.pop());
    }
    return this.#outbox.pop();
  }
  get size() { return this.#inbox.length + this.#outbox.length; }
}
```

A single `dequeue` can move `n` items, but each item is moved from `inbox` to `outbox` once in its lifetime, so the total cost of `n` operations is `O(n)`: **amortised O(1)** per operation.

## Deque on a ring buffer

A ring buffer gives `O(1)` operations at both ends without moving elements:

```js
class Deque {
  constructor(capacity = 8) { this.buf = new Array(capacity); this.head = 0; this.length = 0; }
  #index(offset) { return (this.head + offset) % this.buf.length; }
  pushBack(value) { this.#growIfFull(); this.buf[this.#index(this.length++)] = value; }
  pushFront(value) {
    this.#growIfFull();
    this.head = (this.head - 1 + this.buf.length) % this.buf.length;
    this.buf[this.head] = value;
    this.length++;
  }
  popFront() {
    if (!this.length) return undefined;
    const value = this.buf[this.head];
    this.head = this.#index(1);
    this.length--;
    return value;
  }
  #growIfFull() {
    if (this.length < this.buf.length) return;
    const bigger = new Array(this.buf.length * 2);
    for (let i = 0; i < this.length; i++) bigger[i] = this.buf[this.#index(i)];
    this.buf = bigger;
    this.head = 0;
  }
}
```

Doubling on overflow keeps pushes amortised `O(1)`, exactly as in a dynamic array.

## Priority queue is a different thing

A priority queue removes the **smallest (or largest) key**, not the oldest item. It is usually a binary heap with `O(log n)` operations; it is covered with trees.

## Where they show up in frontend work

- The event loop's task queue and microtask queue are FIFO queues.
- Undo/redo is two stacks.
- Router history is a stack with a cursor.
- A sliding-window rate limiter keeps request timestamps in a queue and drops old ones from the front.

## Interview questions

- Implement a queue using two stacks and explain why `dequeue` is amortised `O(1)`.
- Why is `array.shift()` a bad choice for a BFS queue on a large graph?
- How do you check bracket balance, and what is the complexity?
- What is a monotonic stack and which problem does it solve?
- How does a ring buffer distinguish "full" from "empty"?
