## Concurrency and parallelism

**Concurrency** is structuring a program as several tasks whose lifetimes overlap; **parallelism** is executing several things at the same instant on different cores. A single-threaded event loop is concurrent but not parallel. A multi-threaded server is both.

A **race condition** is a bug where the result depends on the timing or interleaving of concurrent operations. It needs three ingredients: shared state, at least one writer, and no coordination.

## Two classic shapes

**Read-modify-write.** `counter++` looks atomic but is three steps: read, add, write. Two threads can both read 5 and both write 6, losing an increment.

```
Thread A: read 5          add → 6   write 6
Thread B:      read 5  add → 6          write 6   // one increment lost
```

**Check-then-act.** The decision is based on a state that changes before the action runs:

```js
// two requests run this concurrently
if (account.balance >= amount) {   // both see balance 100, amount 80
  account.balance -= amount;       // both withdraw: balance -60
}
```

The same pattern appears as "create a user if the email is not taken", "book the seat if it is free", and file systems' time-of-check to time-of-use (TOCTOU) bugs.

## Tools for coordination

| Tool | Idea | Typical use |
|---|---|---|
| Mutex (lock) | one holder at a time enters the critical section | protect shared data structures |
| Read-write lock | many readers or one writer | read-mostly caches |
| Semaphore | at most N holders at a time | connection pools, concurrency limits |
| Atomic operations | hardware-level indivisible read-modify-write (`fetch_add`, compare-and-swap) | counters, lock-free structures |
| Optimistic concurrency | read a version, write only if it is unchanged, retry otherwise | databases, ETag + `If-Match`, CRDT-free collaborative edits |
| Message passing | no shared state: tasks own data and communicate by messages | actors, Go channels, Web Workers |

A **critical section** is the code that touches shared state and must not interleave. Locks make it mutually exclusive; the cost is waiting, and the risk is deadlock.

**Compare-and-swap (CAS)** is the primitive behind lock-free code: "set the value to `new` only if it still equals `expected`; tell me whether it worked". A retry loop around CAS implements an atomic increment without a lock. Optimistic concurrency in HTTP is the same idea at a higher level: `PUT` with `If-Match: "v7"` succeeds only if the resource is still version 7, otherwise the server answers `412 Precondition Failed` and the client re-reads.

## Deadlock

A deadlock is a set of tasks each waiting for a resource held by another. The four Coffman conditions must all hold:

1. **mutual exclusion**: resources cannot be shared;
2. **hold and wait**: a task holds one resource while waiting for another;
3. **no preemption**: resources cannot be taken away;
4. **circular wait**: A waits for B, B waits for A.

Break any one to prevent it. The most practical rule is a **global lock order**: always acquire lock X before lock Y. Others: acquire all locks at once, use timeouts (`tryLock`) and back off. A **livelock** is the polite version: tasks keep reacting to each other and make no progress. **Starvation** is a task that never gets the resource because others always win.

## In databases

Most race conditions in web applications are really database races between concurrent requests. The tools:

- **Atomic statements**: `UPDATE accounts SET balance = balance - 80 WHERE id = 1 AND balance >= 80` checks and acts in one statement.
- **Unique constraints**: the database rejects the second "same email" insert instead of the application checking first.
- **Row locks**: `SELECT … FOR UPDATE` inside a transaction.
- **Isolation levels**: read committed, repeatable read, serializable; higher levels prevent more anomalies at a cost.
- **Version columns** for optimistic locking.
- **Idempotency keys** so that a retried request does not apply twice.

## In JavaScript

Plain JavaScript on one thread cannot have two functions touching the same variable at the same instant: a synchronous block runs to completion. Data races on ordinary objects therefore do not exist. Logical races between `await` points do, and they are covered in the next article together with an async mutex. True shared memory exists only with `SharedArrayBuffer` between workers, where `Atomics` provides atomic operations and `Atomics.wait`/`notify` for locking.

## Interview questions

- What is a race condition? Show a read-modify-write and a check-then-act example.
- How do a mutex and a semaphore differ?
- What are the four conditions for a deadlock, and how does a lock order prevent it?
- What is compare-and-swap and how does optimistic concurrency use it?
- Two requests try to book the last seat at the same time. How do you make sure only one succeeds?
